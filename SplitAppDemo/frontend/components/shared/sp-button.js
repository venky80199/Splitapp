import { LitElement, html, css } from 'lit';

class SpButton extends LitElement {
  static properties = {
    variant:  { type: String },  // 'primary' | 'ghost' | 'danger' | 'outline'
    size:     { type: String },  // 'sm' | 'md'
    disabled: { type: Boolean },
    type:     { type: String },  // 'button' | 'submit'
  };

  static styles = css`
    :host {
      display: inline-flex;
    }

    :host([hidden]) {
      display: none;
    }

    button {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: var(--space-2, 8px);
      border: none;
      border-radius: var(--radius-md, 8px);
      font-family: var(--font-family, system-ui, sans-serif);
      font-weight: 600;
      cursor: pointer;
      transition: all var(--transition, 150ms ease);
      white-space: nowrap;
      text-decoration: none;
      outline-offset: 2px;
    }

    button:focus-visible {
      outline: 2px solid var(--color-primary, #5c6bc0);
    }

    /* Sizes */
    button.size--sm {
      padding: var(--space-2, 8px) var(--space-3, 12px);
      font-size: var(--font-size-xs, 11px);
    }

    button.size--md {
      padding: var(--space-3, 12px) var(--space-5, 20px);
      font-size: var(--font-size-sm, 13px);
    }

    /* Primary */
    button.variant--primary {
      background: var(--color-primary, #5c6bc0);
      color: var(--color-text-on-primary, #ffffff);
    }

    button.variant--primary:hover:not(:disabled) {
      background: var(--color-primary-dark, #26418f);
      transform: translateY(-1px);
      box-shadow: var(--shadow-sm, 0 1px 3px rgba(0,0,0,0.08));
    }

    button.variant--primary:active:not(:disabled) {
      transform: translateY(0);
    }

    /* Ghost */
    button.variant--ghost {
      background: transparent;
      color: var(--color-text-secondary, #757575);
      border: 1.5px solid var(--color-border, #e0e0e0);
    }

    button.variant--ghost:hover:not(:disabled) {
      background: var(--color-surface-raised, #f8f9fa);
      border-color: var(--color-text-secondary, #757575);
      color: var(--color-text-primary, #212121);
    }

    /* Outline (primary color border) */
    button.variant--outline {
      background: transparent;
      color: var(--color-primary, #5c6bc0);
      border: 1.5px solid var(--color-primary, #5c6bc0);
    }

    button.variant--outline:hover:not(:disabled) {
      background: var(--color-primary, #5c6bc0);
      color: var(--color-text-on-primary, #ffffff);
      transform: translateY(-1px);
    }

    /* Danger */
    button.variant--danger {
      background: var(--color-danger, #f44336);
      color: #ffffff;
    }

    button.variant--danger:hover:not(:disabled) {
      background: #c62828;
      transform: translateY(-1px);
    }

    /* Disabled state — applies to all variants */
    button:disabled {
      opacity: 0.5;
      cursor: not-allowed;
      transform: none !important;
      box-shadow: none !important;
    }
  `;

  constructor() {
    super();
    this.variant = 'primary';
    this.size = 'md';
    this.disabled = false;
    this.type = 'button';
  }

  render() {
    const variant = ['primary', 'ghost', 'outline', 'danger'].includes(this.variant)
      ? this.variant : 'primary';
    const size = ['sm', 'md'].includes(this.size) ? this.size : 'md';

    return html`
      <button
        class="variant--${variant} size--${size}"
        type="${this.type}"
        ?disabled=${this.disabled}
      >
        <slot></slot>
      </button>
    `;
  }
}

customElements.define('sp-button', SpButton);
