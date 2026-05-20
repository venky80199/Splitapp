import { LitElement, html, css } from 'lit';
import { getInitials } from '../../utils/formatters.js';

/**
 * Generate a deterministic hsl color from a string.
 */
function nameToColor(name) {
  if (!name) return 'hsl(220, 40%, 55%)';
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
    hash |= 0;
  }
  const hue = Math.abs(hash) % 360;
  return `hsl(${hue}, 55%, 48%)`;
}

class SpAvatar extends LitElement {
  static properties = {
    name: { type: String },
    size: { type: String },
  };

  static styles = css`
    :host {
      display: inline-flex;
      flex-shrink: 0;
    }

    .avatar {
      display: flex;
      align-items: center;
      justify-content: center;
      border-radius: 50%;
      font-weight: 700;
      color: #ffffff;
      user-select: none;
      flex-shrink: 0;
      line-height: 1;
    }

    .avatar.sm {
      width: 28px;
      height: 28px;
      font-size: 11px;
    }

    .avatar.md {
      width: 36px;
      height: 36px;
      font-size: 14px;
    }

    .avatar.lg {
      width: 48px;
      height: 48px;
      font-size: 18px;
    }
  `;

  constructor() {
    super();
    this.name = '';
    this.size = 'md';
  }

  render() {
    const sizeClass = ['sm', 'md', 'lg'].includes(this.size) ? this.size : 'md';
    const initials = getInitials(this.name);
    const bgColor = nameToColor(this.name);

    return html`
      <div
        class="avatar ${sizeClass}"
        style="background-color: ${bgColor};"
        title="${this.name}"
        aria-label="${this.name}"
      >
        ${initials}
      </div>
    `;
  }
}

customElements.define('sp-avatar', SpAvatar);
