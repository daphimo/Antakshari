class CartExitRecovery extends HTMLElement {
  connectedCallback() {
    this.prompt = this.querySelector('[data-cart-recovery]');
    this.dismissButton = this.querySelector('[data-cart-recovery-dismiss]');
    if (!this.prompt || !this.dismissButton) return;

    this.dismissButton.addEventListener('click', this.dismiss);
    this.onPointerLeave = this.handlePointerLeave.bind(this);
    document.addEventListener('mouseout', this.onPointerLeave);

    // Touch devices have no reliable pointer exit event. Offer the prompt after
    // a quiet period on the cart page, and only once per browser session.
    this.idleTimer = window.setTimeout(this.show, 45000);
    ['touchstart', 'keydown', 'scroll'].forEach((eventName) => {
      document.addEventListener(eventName, this.resetIdleTimer, { passive: true });
    });
  }

  disconnectedCallback() {
    document.removeEventListener('mouseout', this.onPointerLeave);
    ['touchstart', 'keydown', 'scroll'].forEach((eventName) => {
      document.removeEventListener(eventName, this.resetIdleTimer);
    });
    window.clearTimeout(this.idleTimer);
    this.dismissButton?.removeEventListener('click', this.dismiss);
  }

  resetIdleTimer = () => {
    window.clearTimeout(this.idleTimer);
    this.idleTimer = window.setTimeout(this.show, 45000);
  };

  handlePointerLeave(event) {
    if (event.relatedTarget || event.clientY > 0) return;
    this.show();
  }

  show = () => {
    let alreadyShown = false;
    try {
      alreadyShown = sessionStorage.getItem('cart-recovery-prompt-shown') === 'true';
      if (!alreadyShown) sessionStorage.setItem('cart-recovery-prompt-shown', 'true');
    } catch {
      // Continue without persistence if browser storage is unavailable.
    }

    if (alreadyShown) return;
    this.prompt.hidden = false;
  };

  dismiss = () => {
    this.prompt.hidden = true;
  };
}

if (!customElements.get('cart-exit-recovery')) {
  customElements.define('cart-exit-recovery', CartExitRecovery);
}
