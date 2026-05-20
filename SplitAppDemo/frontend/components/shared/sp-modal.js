import { LitElement, html, css } from 'lit';

class SpModal extends LitElement {
  static properties = {
    open:  { type: Boolean },
    title: { type: String },
    size:  { type: String }, // 'sm' | 'md' | 'lg'
  };

  static styles = css`
    :host {
      display: block;
    }

    .backdrop {
      position: fixed;
      inset: 0;
      background: rgba(0, 0, 0, 0.45);
      z-index: 1000;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: var(--space-4, 16px);
      animation: sp-fade-in 150ms ease;
    }

    @keyframes sp-fade-in {
      from { opacity: 0; }
      to   { opacity: 1; }
    }

    .modal {
      background: var(--color-surface, #ffffff);
      border-radius: var(--radius-lg, 12px);
      box-shadow: var(--shadow-lg, 0 8px 24px rgba(0,0,0,0.16));
      width: 100%;
      max-height: 90vh;
      display: flex;
      flex-direction: column;
      overflow: hidden;
      animation: sp-slide-up 200ms ease;
    }

    .modal--sm { max-width: 380px; }
    .modal--md { max-width: 440px; }
    .modal--lg { max-width: 560px; }

    @keyframes sp-slide-up {
      from { opacity: 0; transform: translateY(16px); }
      to   { opacity: 1; transform: translateY(0); }
    }

    .modal-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: var(--space-5, 20px) var(--space-6, 24px);
      border-bottom: 1px solid var(--color-border, #e0e0e0);
      background: var(--color-surface, #ffffff);
      flex-shrink: 0;
    }

    .modal-title {
      font-size: var(--font-size-lg, 17px);
      font-weight: 700;
      color: var(--color-text-primary, #212121);
    }

    .close-btn {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 32px;
      height: 32px;
      background: transparent;
      border: none;
      border-radius: var(--radius-md, 8px);
      cursor: pointer;
      font-size: 18px;
      color: var(--color-text-secondary, #757575);
      transition: background var(--transition, 150ms ease);
      padding: 0;
      font-family: var(--font-family, system-ui, sans-serif);
      flex-shrink: 0;
    }

    .close-btn:hover {
      background: var(--color-surface-raised, #f8f9fa);
      color: var(--color-text-primary, #212121);
    }

    .modal-body {
      flex: 1;
      overflow-y: auto;
      padding: var(--space-6, 24px);
    }

    .modal-body::-webkit-scrollbar { width: 6px; }
    .modal-body::-webkit-scrollbar-track { background: transparent; }
    .modal-body::-webkit-scrollbar-thumb {
      background: var(--color-border, #e0e0e0);
      border-radius: 3px;
    }

    .modal-footer {
      display: flex;
      align-items: center;
      justify-content: flex-end;
      gap: var(--space-3, 12px);
      padding: var(--space-4, 16px) var(--space-6, 24px);
      border-top: 1px solid var(--color-border, #e0e0e0);
      background: var(--color-surface, #ffffff);
      flex-shrink: 0;
    }
  `;

  constructor() {
    super();
    this.open = false;
    this.title = '';
    this.size = 'md';
  }

  _close() {
    this.dispatchEvent(new CustomEvent('sp-close', { bubbles: true, composed: true }));
  }

  _handleBackdropClick(e) {
    if (e.target === e.currentTarget) this._close();
  }

  render() {
    if (!this.open) return html``;

    const sizeClass = ['sm', 'md', 'lg'].includes(this.size) ? this.size : 'md';

    return html`
      <div
        class="backdrop"
        @click=${this._handleBackdropClick}
        role="dialog"
        aria-modal="true"
        aria-label="${this.title}"
      >
        <div class="modal modal--${sizeClass}">
          <div class="modal-header">
            <span class="modal-title">${this.title}</span>
            <button class="close-btn" @click=${this._close} aria-label="Close">✕</button>
          </div>

          <div class="modal-body">
            <slot></slot>
          </div>

          <div class="modal-footer">
            <slot name="footer"></slot>
          </div>
        </div>
      </div>
    `;
  }
}

customElements.define('sp-modal', SpModal);
