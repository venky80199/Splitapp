import { LitElement, html, css } from 'lit';

class SpEmptyState extends LitElement {
  static properties = {
    icon: { type: String },
    title: { type: String },
    message: { type: String },
  };

  static styles = css`
    :host {
      display: flex;
      width: 100%;
    }

    .empty-state {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: var(--space-12, 48px) var(--space-6, 24px);
      text-align: center;
      width: 100%;
    }

    .icon {
      font-size: 48px;
      line-height: 1;
      margin-bottom: var(--space-4, 16px);
      opacity: 0.85;
    }

    .title {
      font-size: var(--font-size-lg, 17px);
      font-weight: 600;
      color: var(--color-text-primary, #212121);
      margin-bottom: var(--space-2, 8px);
    }

    .message {
      font-size: var(--font-size-sm, 13px);
      color: var(--color-text-secondary, #757575);
      max-width: 320px;
      line-height: 1.5;
    }

    .slot-content {
      margin-top: var(--space-5, 20px);
    }
  `;

  constructor() {
    super();
    this.icon = '📭';
    this.title = 'Nothing here yet';
    this.message = '';
  }

  render() {
    return html`
      <div class="empty-state">
        <div class="icon">${this.icon}</div>
        <div class="title">${this.title}</div>
        ${this.message ? html`<div class="message">${this.message}</div>` : ''}
        <div class="slot-content">
          <slot></slot>
        </div>
      </div>
    `;
  }
}

customElements.define('sp-empty-state', SpEmptyState);
