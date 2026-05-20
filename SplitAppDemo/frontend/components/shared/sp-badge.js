import { LitElement, html, css } from 'lit';

class SpBadge extends LitElement {
  static properties = {
    variant: { type: String },
  };

  static styles = css`
    :host {
      display: inline-flex;
    }

    .badge {
      display: inline-flex;
      align-items: center;
      padding: 2px 10px;
      border-radius: var(--radius-full, 9999px);
      font-size: var(--font-size-xs, 11px);
      font-weight: 600;
      line-height: 1.6;
      letter-spacing: 0.02em;
      white-space: nowrap;
      user-select: none;
    }

    .badge.success {
      background-color: color-mix(in srgb, var(--color-success, #4caf50) 15%, transparent);
      color: var(--color-success, #4caf50);
    }

    .badge.warning {
      background-color: color-mix(in srgb, var(--color-warning, #ff9800) 15%, transparent);
      color: var(--color-warning, #ff9800);
    }

    .badge.danger {
      background-color: color-mix(in srgb, var(--color-danger, #f44336) 15%, transparent);
      color: var(--color-danger, #f44336);
    }

    .badge.neutral {
      background-color: color-mix(in srgb, var(--color-text-secondary, #757575) 12%, transparent);
      color: var(--color-text-secondary, #757575);
    }

    .badge.primary {
      background-color: color-mix(in srgb, var(--color-primary, #5c6bc0) 15%, transparent);
      color: var(--color-primary, #5c6bc0);
    }
  `;

  constructor() {
    super();
    this.variant = 'neutral';
  }

  render() {
    const validVariants = ['success', 'warning', 'danger', 'neutral', 'primary'];
    const variantClass = validVariants.includes(this.variant) ? this.variant : 'neutral';
    return html`
      <span class="badge ${variantClass}">
        <slot></slot>
      </span>
    `;
  }
}

customElements.define('sp-badge', SpBadge);
