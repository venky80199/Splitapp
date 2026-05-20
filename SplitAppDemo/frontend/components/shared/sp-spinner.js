import { LitElement, html, css } from 'lit';

class SpSpinner extends LitElement {
  static properties = {
    size: { type: String },
  };

  static styles = css`
    :host {
      display: inline-flex;
      align-items: center;
      justify-content: center;
    }

    .spinner {
      border-radius: 50%;
      border-style: solid;
      border-color: var(--color-border, #e0e0e0);
      border-top-color: var(--color-primary, #5c6bc0);
      animation: spin 0.75s linear infinite;
      flex-shrink: 0;
    }

    .spinner.sm {
      width: 16px;
      height: 16px;
      border-width: 2px;
    }

    .spinner.md {
      width: 28px;
      height: 28px;
      border-width: 3px;
    }

    .spinner.lg {
      width: 44px;
      height: 44px;
      border-width: 4px;
    }

    @keyframes spin {
      to { transform: rotate(360deg); }
    }
  `;

  constructor() {
    super();
    this.size = 'md';
  }

  render() {
    const sizeClass = ['sm', 'md', 'lg'].includes(this.size) ? this.size : 'md';
    return html`<div class="spinner ${sizeClass}" role="status" aria-label="Loading"></div>`;
  }
}

customElements.define('sp-spinner', SpSpinner);
