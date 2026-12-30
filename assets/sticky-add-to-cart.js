import { Component } from '@theme/component';
import { ThemeEvents, QuantitySelectorUpdateEvent } from '@theme/events';
import { morph } from '@theme/morph';
import { StandardEvents, ProductSelectEvent, CartLinesUpdateEvent, CartErrorEvent } from '@shopify/events';

const atcDebug = (...details) => console.log('[ATC DEBUG]', ...details);
const atcDebugError = (...details) => console.error('[ATC DEBUG]', ...details);

/**
 * @typedef {Object} ProductVariant
 * @property {string|number} [id] - Variant ID
 * @property {string} [title] - Variant title
 * @property {string} [name] - Variant name
 * @property {boolean} [available] - Whether variant is available
 * @property {Object} [featured_media] - Featured media object
 * @property {Object} [featured_media.preview_image] - Preview image data
 * @property {string} [featured_media.preview_image.src] - Image source URL
 * @property {string} [featured_media.alt] - Alt text for the image
 */

/**
 * @typedef {Object} StickyAddToCartRefs
 * @property {HTMLElement} stickyBar - The floating bar container
 * @property {HTMLButtonElement} addToCartButton - Sticky bar's button
 * @property {HTMLElement} quantityDisplay - Quantity display container
 * @property {HTMLElement} quantityNumber - Quantity number element
 * @property {HTMLImageElement} productImage - Product image element
 */

/**
 * A custom element that manages the always-available sticky add-to-cart bar.
 *
 * @extends {Component<StickyAddToCartRefs>}
 */
class StickyAddToCartComponent extends Component {
  requiredRefs = ['stickyBar', 'addToCartButton', 'quantityDisplay', 'quantityNumber'];

  /** @type {IntersectionObserver | null} */
  #buyButtonsIntersectionObserver = null;

  /** @type {IntersectionObserver | null} */
  #mainBottomObserver = null;

  /** @type {number | undefined} */
  #resetTimeout;

  /** @type {boolean} */
  #isSubmitting = false;

  /** @type {boolean} */
  #isStuck = false;

  /** @type {AbortController} */
  #abortController = new AbortController();

  /** @type {boolean} */
  #hiddenByBottom = false;

  /** @type {number} */
  #currentQuantity = 1;

  connectedCallback() {
    super.connectedCallback();
    this.#setupIntersectionObserver();
    atcDebug('Sticky add-to-cart click handler registered', {
      productId: this.dataset.productId,
      productFormFound: Boolean(this.#getProductForm()),
      sharedSubmitHandlerFound: typeof this.#getProductForm()?.handleStickyAddToCart === 'function',
    });

    const { signal } = this.#abortController;
    const target = this.closest('.shopify-section');
    target?.addEventListener(StandardEvents.productSelect, this.#handleProductSelect, { signal });

    document.addEventListener(StandardEvents.cartLinesUpdate, this.#handleCartAddComplete, { signal });
    document.addEventListener(StandardEvents.cartError, this.#handleCartAddComplete, { signal });
    document.addEventListener(ThemeEvents.quantitySelectorUpdate, this.#handleQuantityUpdate, { signal });

    this.#getInitialQuantity();

    customElements.whenDefined('shopify-chat').then(() => {
      if (signal.aborted) return;
      if (this.#isStuck && this.#isChatActive()) this.#hideStickyBar();
    });

  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this.#buyButtonsIntersectionObserver?.disconnect();
    this.#mainBottomObserver?.disconnect();
    this.#abortController.abort();
    if (this.#resetTimeout) clearTimeout(this.#resetTimeout);
  }

  /** Sets up observers that preserve the theme's existing sticky bar visibility behavior. */
  #setupIntersectionObserver() {
    const productForm = this.#getProductForm();
    const buyButtonsBlock = productForm?.closest('.buy-buttons-block');
    const footer = document.querySelector('footer') ?? document.querySelector('[class*="footer-group"]');
    if (!productForm || !buyButtonsBlock || !footer) return;

    this.#buyButtonsIntersectionObserver = new IntersectionObserver((entries) => {
      const [entry] = entries;
      if (!entry) return;

      if (!entry.isIntersecting && !this.#isStuck) {
        const rect = entry.target.getBoundingClientRect();
        if ((rect.bottom < 0 || rect.top < 0) && !this.#isChatActive()) this.#showStickyBar();
      } else if (entry.isIntersecting && this.#isStuck) {
        this.#hiddenByBottom = false;
        this.#hideStickyBar();
      }
    });

    this.#mainBottomObserver = new IntersectionObserver(
      (entries) => {
        const [entry] = entries;
        if (!entry) return;

        if (entry.isIntersecting && this.#isStuck) {
          this.#hiddenByBottom = true;
          this.#hideStickyBar();
        } else if (!entry.isIntersecting && this.#hiddenByBottom) {
          const rect = buyButtonsBlock.getBoundingClientRect();
          if ((rect.bottom < 0 || rect.top < 0) && !this.#isChatActive()) {
            this.#hiddenByBottom = false;
            this.#showStickyBar();
          }
        }
      },
      { rootMargin: '200px 0px 0px 0px' }
    );

    this.#buyButtonsIntersectionObserver.observe(buyButtonsBlock);
    this.#mainBottomObserver.observe(footer);
  }

  // Public action handlers
  /**
   * Handles the add to cart button click in the sticky bar
   */
  handleAddToCartClick = (event) => {
    const stickyButton = this.refs.addToCartButton;
    const productForm = this.#getProductForm();
    const form = productForm?.querySelector('form');
    const submitHandlerFound = typeof productForm?.handleStickyAddToCart === 'function';

    atcDebug('Sticky button clicked; click handler executed', {
      defaultPrevented: event?.defaultPrevented,
      productId: this.dataset.productId,
      productFormFound: Boolean(productForm),
      sharedSubmitHandlerFound: submitHandlerFound,
      formFound: Boolean(form),
      stickyButtonDisabled: stickyButton.disabled,
      requestInProgress: productForm?.dataset.cartRequestInProgress === 'true',
    });

    if (
      this.#isSubmitting ||
      !productForm ||
      !form ||
      !submitHandlerFound ||
      stickyButton.disabled ||
      this.dataset.variantAvailable !== 'true' ||
      productForm?.dataset.cartRequestInProgress === 'true' ||
      !form.reportValidity()
    ) {
      atcDebug('Sticky click stopped before shared product form submission', {
        productFormFound: Boolean(productForm),
        sharedSubmitHandlerFound: submitHandlerFound,
        formFound: Boolean(form),
        stickyButtonDisabled: stickyButton.disabled,
        variantAvailable: this.dataset.variantAvailable === 'true',
        requestInProgress: productForm?.dataset.cartRequestInProgress === 'true',
        validity: form?.checkValidity(),
      });
      return;
    }

    const quantityValidation = productForm.refs.quantitySelector?.canAddToCart?.();
    if (quantityValidation && !quantityValidation.canAdd) {
      atcDebug('Sticky click blocked by quantity validation', quantityValidation);
      productForm.handleStickyAddToCart(stickyButton);
      return;
    }

    this.#isSubmitting = true;
    this.#updateButtonText();

    atcDebug('Sticky click invoking shared product form submission', {
      productId: productForm.dataset.productId,
      selectedVariantId: productForm.refs.variantId?.value,
      selectedVariantTitle: this.querySelector('.sticky-add-to-cart__variant')?.textContent?.trim(),
      quantity: productForm.refs.quantitySelector?.getValue?.() ?? 1,
    });
    try {
      const accepted = productForm.handleStickyAddToCart(stickyButton);
      atcDebug('Shared product form submission method returned', { accepted });
      if (!accepted) {
        this.#isSubmitting = false;
        this.#updateButtonText();
      }
    } catch (error) {
      atcDebugError('Shared product form submission method threw', error);
      this.#isSubmitting = false;
      this.#updateButtonText();
    }
  };

  /**
   * Handles product select events (variant selected and updated)
   * @param {ProductSelectEvent} event - The product select event
   */
  #handleProductSelect = (event) => {
    if (!(event.target instanceof Element) || event.target.closest('product-card')) return;

    // Update variant ID from the event detail (variant:selected part)
    const { variantId } = event.detail ?? {};
    if (variantId) {
      this.dataset.currentVariantId = variantId;
    }

    // Wait for the promise to resolve with variant update data
    event.promise
      .then(({ detail }) => {
        if (!detail?.html) return;

        const { html, productId, resource: variant } = detail;

        if (productId && productId !== this.dataset.productId) return;

        // Get the new sticky add to cart HTML from the server response
        const newStickyAddToCart = /** @type {HTMLElement | null} */ (html.querySelector('sticky-add-to-cart'));
        if (!newStickyAddToCart) return;

        const newStickyBar = newStickyAddToCart.querySelector('[ref="stickyBar"]');
        if (!newStickyBar) return;

        // Store current visibility state before morphing
        const currentStuck = this.refs.stickyBar.getAttribute('data-stuck') || 'false';
        const variantAvailable = newStickyAddToCart.dataset.variantAvailable;

        // Morph the entire sticky bar content
        morph(this.refs.stickyBar, newStickyBar, { childrenOnly: true });

        // Restore visibility state after morphing
        this.refs.stickyBar.setAttribute('data-stuck', currentStuck);
        this.dataset.variantAvailable = variantAvailable;

        // Update the dataset attributes with new variant info
        if (variant && variant.id) {
          this.dataset.currentVariantId = variant.id;
        }

        if (variant == null) {
          this.#handleVariantUnavailable();
        }
        // Preserve request state while the server-rendered bar is morphed.
        this.#updateButtonText();
      })
      .catch((error) => {
        if (error?.name !== 'AbortError') console.warn('[sticky-add-to-cart] Event promise rejected:', error);
      });
  };

  /**
   * Updates the variant title based on selected options when the variant is unavailable
   */
  #handleVariantUnavailable = () => {
    this.dataset.currentVariantId = '';
    const variantTitleElement = this.querySelector('.sticky-add-to-cart__variant');
    const productId = this.dataset.productId;
    const variantPicker = this.closest('.shopify-section')?.querySelector(
      `variant-picker[data-product-id="${productId}"]`
    );
    if (!variantTitleElement || !variantPicker) return;

    const selectedOptions = Array.from(variantPicker.querySelectorAll('input:checked'))
      .map((option) => /** @type {HTMLInputElement} */ (option).value)
      .filter((value) => value !== '')
      .join(' / ');
    if (!selectedOptions) return;
    variantTitleElement.textContent = selectedOptions;
  };

  /**
   * Handles cart add complete (success or error) - resets puppet flag
   * @param {CartLinesUpdateEvent | CartErrorEvent} event - The cart event
   */
  #handleCartAddComplete = (event) => {
    if (event.target !== this.#getProductForm()) return;

    atcDebug('Sticky observed product form cart event', {
      type: event.type,
      hasPromise: 'promise' in event,
      productId: this.dataset.productId,
    });

    if ('promise' in event && event.promise instanceof Promise) {
      event.promise
        .then(({ detail }) => {
          atcDebug('Sticky cart event promise settled', { detail });
          this.#finishAddToCart(detail?.didError !== true);
        })
        .catch((error) => {
          atcDebugError('Sticky cart event promise rejected', error);
          this.#finishAddToCart(false);
        });
    } else {
      atcDebugError('Sticky observed CartErrorEvent without a promise', event);
      this.#finishAddToCart(false);
    }
  };

  #finishAddToCart = (didSucceed) => {
    const wasStickySubmit = this.#isSubmitting;
    this.#isSubmitting = false;

    if (wasStickySubmit && didSucceed) {
      const button = this.refs.addToCartButton;
      button.dataset.added = 'true';
      if (this.#resetTimeout) clearTimeout(this.#resetTimeout);
      this.#resetTimeout = setTimeout(() => button.removeAttribute('data-added'), 800);
    }

    this.#updateButtonText();
    setTimeout(() => this.#updateButtonText(), 0);
  };

  /**
   * Handles quantity selector update events
   * @param {QuantitySelectorUpdateEvent} event - The quantity update event
   */
  #handleQuantityUpdate = (event) => {
    // Only respond to product page quantity selector updates, not cart drawer
    if (event.detail.cartLine) return;

    this.#currentQuantity = event.detail.quantity;
    this.#updateButtonText();
  };

  #showStickyBar() {
    this.#isStuck = true;
    this.refs.stickyBar.dataset.stuck = 'true';
  }

  #hideStickyBar() {
    this.#isStuck = false;
    this.refs.stickyBar.dataset.stuck = 'false';
  }

  #isChatActive() {
    return Boolean(customElements.get('shopify-chat') && document.querySelector('shopify-chat'));
  }

  // Helper methods
  /**
   * Gets the product form element
   * @returns {HTMLElement | null}
   */
  #getProductForm() {
    const productId = this.dataset.productId;
    if (!productId) return null;

    const sectionElement = this.closest('.shopify-section');
    if (!sectionElement) return null;

    return sectionElement.querySelector(`product-form-component[data-product-id="${productId}"]`);
  }

  /**
   * Gets the initial quantity from the data attribute
   */
  #getInitialQuantity() {
    this.#currentQuantity = parseInt(this.dataset.initialQuantity || '1') || 1;
    this.#updateButtonText();
  }

  /**
   * Updates the button text to include quantity
   */
  #updateButtonText() {
    const { addToCartButton, quantityDisplay, quantityNumber } = this.refs;
    const productForm = this.#getProductForm();
    const available = this.dataset.variantAvailable === 'true';
    const isRequestInProgress = this.#isSubmitting || productForm?.dataset.cartRequestInProgress === 'true';

    addToCartButton.disabled = !available || isRequestInProgress;
    addToCartButton.setAttribute('aria-busy', String(isRequestInProgress));

    // Update the quantity number
    quantityNumber.textContent = this.#currentQuantity.toString();

    // Show/hide the quantity display based on availability and quantity
    if (available && this.#currentQuantity > 1) {
      quantityDisplay.style.display = 'inline';
    } else {
      quantityDisplay.style.display = 'none';
    }
  }
}

if (!customElements.get('sticky-add-to-cart')) {
  customElements.define('sticky-add-to-cart', StickyAddToCartComponent);
}
