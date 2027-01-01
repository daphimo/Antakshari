(() => {
  const ELEMENT_NAME = 'festive-split-hero';

  if (customElements.get(ELEMENT_NAME)) return;

  class FestiveSplitHero extends HTMLElement {
    connectedCallback() {
      if (this._splide || this._initializing) return;
      this._initializing = true;
      this._attempts = 0;
      this._onBlockSelect = (event) => {
        if (!window.Shopify?.designMode || !this._splide) return;
        const selected = this.querySelector(`.festive-split-hero__slide[data-block-id="${event.detail?.blockId}"]`);
        if (!selected) return;
        const slides = [...this.querySelectorAll('.festive-split-hero__slide')];
        this._splide.go(slides.indexOf(selected));
      };
      document.addEventListener('shopify:block:select', this._onBlockSelect);
      this._initializeWhenReady();
    }

    disconnectedCallback() {
      this._observer?.disconnect();
      this._splide?.destroy(true);
      if (this._onBlockSelect) document.removeEventListener('shopify:block:select', this._onBlockSelect);
      this._splide = null;
      this._initializing = false;
    }

    _initializeWhenReady() {
      const slider = this.querySelector('[data-fsh-slider]');
      if (!slider) {
        this._initializing = false;
        return;
      }

      if (typeof window.Splide !== 'function') {
        this._attempts += 1;
        if (this._attempts < 40) {
          window.setTimeout(() => this._initializeWhenReady(), 100);
        } else {
          this._initializing = false;
        }
        return;
      }

      const slides = [...slider.querySelectorAll('.splide__slide')];
      if (slides.length < 2) {
        this._initializing = false;
        return;
      }

      const pagination = this.querySelector('[data-fsh-pagination]');
      const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const autoplayEnabled = this.dataset.autoplay === 'true' && !reducedMotion;
      const interval = Number(this.dataset.interval) || 6000;
      const controls = pagination ? this._buildPagination(pagination, slides.length) : [];

      const splide = new window.Splide(slider, {
        type: 'fade',
        rewind: true,
        arrows: false,
        pagination: false,
        drag: true,
        keyboard: 'focused',
        speed: reducedMotion ? 0 : 650,
        rewindSpeed: reducedMotion ? 0 : 650,
        autoplay: autoplayEnabled,
        interval,
        pauseOnHover: true,
        pauseOnFocus: true,
        resetProgress: true,
        live: false,
      });

      controls.forEach((button, index) => {
        button.addEventListener('click', () => splide.go(index));
      });

      const updateActiveControl = (index) => {
        controls.forEach((button, buttonIndex) => {
          const active = buttonIndex === index;
          button.classList.toggle('is-active', active);
          button.setAttribute('aria-current', active ? 'true' : 'false');
          button.style.setProperty('--fsh-progress', '100');
          const progress = button.querySelector('.festive-split-hero__pagination-progress');
          if (progress) progress.style.strokeDashoffset = '100';
        });
      };

      splide.on('mounted', () => {
        updateActiveControl(splide.index);
        if (window.Shopify?.designMode) slider.style.visibility = 'visible';
      });
      splide.on('move', (newIndex) => updateActiveControl(newIndex));
      splide.on('autoplay:playing', (rate) => {
        const active = controls[splide.index]?.querySelector('.festive-split-hero__pagination-progress');
        if (active) active.style.strokeDashoffset = String(Math.max(0, 100 - rate * 100));
      });

      splide.mount();
      this._splide = splide;
      this._initializing = false;

      if (autoplayEnabled && 'IntersectionObserver' in window) {
        this._observer = new IntersectionObserver(([entry]) => {
          const autoplay = this._splide?.Components?.Autoplay;
          if (!autoplay) return;
          if (entry.isIntersecting) autoplay.play();
          else autoplay.pause();
        }, { rootMargin: '80px 0px' });
        this._observer.observe(this);
      }
    }

    _buildPagination(container, count) {
      container.replaceChildren();
      return Array.from({ length: count }, (_, index) => {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'festive-split-hero__pagination-button';
        button.setAttribute('aria-label', `Go to slide ${index + 1} of ${count}`);
        button.setAttribute('aria-current', 'false');
        button.innerHTML = '<svg class="festive-split-hero__pagination-ring" viewBox="0 0 40 40" aria-hidden="true" focusable="false"><circle class="festive-split-hero__pagination-track" cx="20" cy="20" r="16"/><circle class="festive-split-hero__pagination-progress" cx="20" cy="20" r="16" pathLength="100"/></svg>';
        container.append(button);
        return button;
      });
    }
  }

  customElements.define(ELEMENT_NAME, FestiveSplitHero);
})();
