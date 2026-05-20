import { LitElement, html, css } from 'lit';

class SpField extends LitElement {
  static properties = {
    label:    { type: String },
    error:    { type: String },
    hint:     { type: String },
    required: { type: Boolean },
  };

  static styles = css`
    :host {
      display: flex;
      flex-direction: column;
    }

    .label {
      display: block;
      font-size: var(--font-size-sm, 13px);
      font-weight: 600;
      color: var(--color-text-primary, #212121);
      margin-bottom: var(--space-2, 8px);
      user-select: none;
    }

    .required-mark {
      color: var(--color-danger, #f44336);
      margin-left: 2px;
    }

    /* Style all direct slotted form controls */
    ::slotted(input),
    ::slotted(select),
    ::slotted(textarea) {
      width: 100%;
      padding: var(--space-3, 12px);
      background: var(--color-surface, #ffffff);
      border: 1.5px solid var(--color-border, #e0e0e0);
      border-radius: var(--radius-md, 8px);
      font-size: var(--font-size-base, 15px);
      color: var(--color-text-primary, #212121);
      font-family: var(--font-family, system-ui, sans-serif);
      box-sizing: border-box;
      transition: border-color var(--transition, 150ms ease), box-shadow var(--transition, 150ms ease);
      -webkit-appearance: none;
      appearance: none;
    }

    ::slotted(input:focus),
    ::slotted(select:focus),
    ::slotted(textarea:focus) {
      outline: none;
      border-color: var(--color-primary, #5c6bc0);
      box-shadow: 0 0 0 3px color-mix(in srgb, var(--color-primary, #5c6bc0) 15%, transparent);
    }

    /* Error state applied via .error class on the input */
    ::slotted(.has-error) {
      border-color: var(--color-danger, #f44336) !important;
    }

    ::slotted(textarea) {
      resize: vertical;
      min-height: 80px;
      line-height: 1.5;
    }

    .error-text {
      font-size: var(--font-size-xs, 11px);
      color: var(--color-danger, #f44336);
      margin-top: var(--space-1, 4px);
      font-weight: 500;
    }

    .hint-text {
      font-size: var(--font-size-xs, 11px);
      color: var(--color-text-secondary, #757575);
      margin-top: var(--space-1, 4px);
    }
  `;

  constructor() {
    super();
    this.label = '';
    this.error = '';
    this.hint = '';
    this.required = false;
  }

  render() {
    return html`
      ${this.label ? html`
        <label class="label">
          ${this.label}
          ${this.required ? html`<span class="required-mark" aria-hidden="true">*</span>` : ''}
        </label>
      ` : ''}

      <slot></slot>

      ${this.error
        ? html`<div class="error-text" role="alert">${this.error}</div>`
        : this.hint
          ? html`<div class="hint-text">${this.hint}</div>`
          : ''
      }
    `;
  }
}

customElements.define('sp-field', SpField);
