import { LitElement, html, css } from 'lit';
import './shared/sp-spinner.js';

class GroupSidebar extends LitElement {
  static properties = {
    groups:          { type: Array },
    selectedGroupId: { type: String },
    loading:         { type: Boolean },
    _menuOpenId:     { state: true },
  };

  static styles = css`
    :host {
      display: flex;
      flex-direction: column;
      width: 280px;
      min-width: 280px;
      background: var(--color-surface, #ffffff);
      border-right: 1px solid var(--color-border, #e0e0e0);
      height: 100%;
      overflow: hidden;
    }

    .sidebar-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: var(--space-5, 20px) var(--space-4, 16px) var(--space-4, 16px);
      border-bottom: 1px solid var(--color-border, #e0e0e0);
      flex-shrink: 0;
    }

    .sidebar-title {
      font-size: var(--font-size-sm, 13px);
      font-weight: 700;
      color: var(--color-text-secondary, #757575);
      text-transform: uppercase;
      letter-spacing: 0.08em;
    }

    .new-group-btn {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 30px;
      height: 30px;
      background: var(--color-primary, #5c6bc0);
      color: var(--color-text-on-primary, #ffffff);
      border: none;
      border-radius: var(--radius-md, 8px);
      font-size: 18px;
      font-weight: 400;
      cursor: pointer;
      transition: background var(--transition, 150ms ease), transform var(--transition, 150ms ease);
      line-height: 1;
      padding: 0;
      font-family: var(--font-family, system-ui, sans-serif);
    }

    .new-group-btn:hover {
      background: var(--color-primary-dark, #26418f);
      transform: scale(1.08);
    }

    .new-group-btn:active {
      transform: scale(0.96);
    }

    .loading-state {
      display: flex;
      align-items: center;
      justify-content: center;
      padding: var(--space-8, 32px);
    }

    .group-list {
      flex: 1;
      overflow-y: auto;
      padding: var(--space-2, 8px) 0;
    }

    .group-list::-webkit-scrollbar {
      width: 4px;
    }

    .group-list::-webkit-scrollbar-track {
      background: transparent;
    }

    .group-list::-webkit-scrollbar-thumb {
      background: var(--color-border, #e0e0e0);
      border-radius: 2px;
    }

    .group-item {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: var(--space-3, 12px) var(--space-4, 16px);
      cursor: pointer;
      border-radius: var(--radius-md, 8px);
      margin: 2px var(--space-2, 8px);
      transition: background var(--transition, 150ms ease);
      user-select: none;
      gap: var(--space-3, 12px);
    }

    .group-item:hover {
      background: var(--color-surface-raised, #f8f9fa);
    }

    .group-item.active {
      background: color-mix(in srgb, var(--color-primary, #5c6bc0) 12%, transparent);
    }

    .group-item.active .group-name {
      color: var(--color-primary, #5c6bc0);
      font-weight: 700;
    }

    .group-left {
      display: flex;
      align-items: center;
      gap: var(--space-3, 12px);
      min-width: 0;
      flex: 1;
    }

    .group-icon {
      width: 38px;
      height: 38px;
      border-radius: var(--radius-md, 8px);
      background: color-mix(in srgb, var(--color-primary, #5c6bc0) 12%, transparent);
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 18px;
      flex-shrink: 0;
      color: var(--color-primary, #5c6bc0);
      font-weight: 700;
    }

    .group-info {
      min-width: 0;
    }

    .group-name {
      font-size: var(--font-size-sm, 13px);
      font-weight: 600;
      color: var(--color-text-primary, #212121);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .group-stats {
      font-size: var(--font-size-xs, 11px);
      color: var(--color-text-secondary, #757575);
      margin-top: 1px;
      display: flex;
      align-items: center;
      gap: var(--space-2, 8px);
    }

    .stat-dot {
      display: inline-block;
      width: 3px;
      height: 3px;
      background: var(--color-border, #e0e0e0);
      border-radius: 50%;
    }

    .active-indicator {
      width: 6px;
      height: 6px;
      border-radius: 50%;
      background: var(--color-primary, #5c6bc0);
      flex-shrink: 0;
      opacity: 0;
    }

    .group-item.active .active-indicator {
      opacity: 1;
    }

    .empty-groups {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: var(--space-10, 40px) var(--space-4, 16px);
      text-align: center;
      gap: var(--space-2, 8px);
    }

    .empty-icon {
      font-size: 36px;
      opacity: 0.6;
    }

    .empty-text {
      font-size: var(--font-size-sm, 13px);
      color: var(--color-text-secondary, #757575);
    }

    .app-branding {
      display: flex;
      align-items: center;
      gap: var(--space-3, 12px);
      padding: var(--space-4, 16px);
      border-bottom: 1px solid var(--color-border, #e0e0e0);
      flex-shrink: 0;
    }

    .app-logo {
      width: 36px;
      height: 36px;
      background: var(--color-primary, #5c6bc0);
      border-radius: var(--radius-md, 8px);
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 18px;
      color: white;
    }

    .app-name {
      font-size: var(--font-size-base, 15px);
      font-weight: 800;
      color: var(--color-text-primary, #212121);
      letter-spacing: -0.02em;
    }

    .app-tagline {
      font-size: var(--font-size-xs, 11px);
      color: var(--color-text-secondary, #757575);
    }

    /* ── Three-dot menu ── */
    .group-right {
      display: flex;
      align-items: center;
      gap: var(--space-1, 4px);
      flex-shrink: 0;
    }

    .menu-wrap {
      position: relative;
    }

    .menu-btn {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 26px;
      height: 26px;
      border: none;
      background: transparent;
      border-radius: var(--radius-sm, 4px);
      cursor: pointer;
      font-size: 16px;
      color: var(--color-text-secondary, #757575);
      opacity: 0;
      transition: opacity var(--transition, 150ms ease), background var(--transition, 150ms ease);
      padding: 0;
      line-height: 1;
      font-family: var(--font-family, system-ui, sans-serif);
    }

    .group-item:hover .menu-btn,
    .group-item.active .menu-btn,
    .menu-btn.open {
      opacity: 1;
    }

    .menu-btn:hover {
      background: var(--color-border, #e0e0e0);
      color: var(--color-text-primary, #212121);
    }

    .dropdown {
      position: absolute;
      right: 0;
      top: calc(100% + 4px);
      background: var(--color-surface, #ffffff);
      border: 1px solid var(--color-border, #e0e0e0);
      border-radius: var(--radius-md, 8px);
      box-shadow: var(--shadow-md, 0 4px 12px rgba(0,0,0,0.12));
      min-width: 160px;
      z-index: 100;
      overflow: hidden;
      animation: dd-in 120ms ease;
    }

    @keyframes dd-in {
      from { opacity: 0; transform: translateY(-6px); }
      to   { opacity: 1; transform: translateY(0); }
    }

    .dropdown-item {
      display: flex;
      align-items: center;
      gap: var(--space-2, 8px);
      width: 100%;
      padding: var(--space-3, 12px) var(--space-4, 16px);
      border: none;
      background: transparent;
      text-align: left;
      font-size: var(--font-size-sm, 13px);
      font-weight: 500;
      color: var(--color-text-primary, #212121);
      cursor: pointer;
      transition: background var(--transition, 150ms ease);
      font-family: var(--font-family, system-ui, sans-serif);
    }

    .dropdown-item:hover {
      background: var(--color-surface-raised, #f8f9fa);
    }

    .dropdown-item.danger {
      color: var(--color-danger, #f44336);
    }

    .dropdown-item.danger:hover {
      background: color-mix(in srgb, var(--color-danger, #f44336) 8%, transparent);
    }
  `;

  constructor() {
    super();
    this.groups = [];
    this.selectedGroupId = null;
    this.loading = false;
    this._menuOpenId = null;
    this._boundCloseMenu = null;
  }

  connectedCallback() {
    super.connectedCallback();
    this._boundCloseMenu = (e) => {
      if (!e.composedPath().includes(this)) {
        this._menuOpenId = null;
      }
    };
    document.addEventListener('click', this._boundCloseMenu);
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    document.removeEventListener('click', this._boundCloseMenu);
  }

  _handleGroupClick(groupId) {
    this.dispatchEvent(new CustomEvent('group-selected', {
      detail: { groupId },
      bubbles: true,
      composed: true,
    }));
  }

  _handleCreateGroup() {
    this.dispatchEvent(new CustomEvent('create-group-requested', {
      bubbles: true,
      composed: true,
    }));
  }

  _toggleMenu(e, groupId) {
    e.stopPropagation();
    this._menuOpenId = this._menuOpenId === groupId ? null : groupId;
  }

  _handleArchive(e, groupId) {
    e.stopPropagation();
    this._menuOpenId = null;
    this.dispatchEvent(new CustomEvent('archive-group-requested', {
      detail: { groupId },
      bubbles: true,
      composed: true,
    }));
  }

  _getGroupInitial(name) {
    return name ? name.charAt(0).toUpperCase() : '?';
  }

  render() {
    return html`
      <div class="app-branding">
        <div class="app-logo">✂</div>
        <div>
          <div class="app-name">SplitApp</div>
          <div class="app-tagline">Expense splitting made easy</div>
        </div>
      </div>

      <div class="sidebar-header">
        <span class="sidebar-title">My Groups</span>
        <button
          class="new-group-btn"
          title="Create new group"
          @click=${this._handleCreateGroup}
          aria-label="Create new group"
        >+</button>
      </div>

      ${this.loading
        ? html`
          <div class="loading-state">
            <sp-spinner size="md"></sp-spinner>
          </div>
        `
        : !this.groups || this.groups.length === 0
          ? html`
            <div class="empty-groups">
              <div class="empty-icon">👥</div>
              <div class="empty-text">No groups yet. Create one to get started!</div>
            </div>
          `
          : html`
            <div class="group-list" role="list">
              ${this.groups.map(group => html`
                <div
                  class="group-item ${this.selectedGroupId === group.sys_id ? 'active' : ''}"
                  role="listitem"
                  tabindex="0"
                  @click=${() => this._handleGroupClick(group.sys_id)}
                  @keydown=${(e) => e.key === 'Enter' && this._handleGroupClick(group.sys_id)}
                  aria-selected="${this.selectedGroupId === group.sys_id}"
                >
                  <div class="group-left">
                    <div class="group-icon">${this._getGroupInitial(group.name)}</div>
                    <div class="group-info">
                      <div class="group-name">${group.name}</div>
                      <div class="group-stats">
                        <span>${group.member_count || 0} member${(group.member_count || 0) !== 1 ? 's' : ''}</span>
                        ${group.expense_count !== undefined ? html`
                          <span class="stat-dot"></span>
                          <span>${group.expense_count} expense${(group.expense_count || 0) !== 1 ? 's' : ''}</span>
                        ` : ''}
                      </div>
                    </div>
                  </div>

                  <div class="group-right">
                    <div class="menu-wrap">
                      <button
                        class="menu-btn ${this._menuOpenId === group.sys_id ? 'open' : ''}"
                        title="Group options"
                        aria-label="Group options"
                        @click=${(e) => this._toggleMenu(e, group.sys_id)}
                      >⋯</button>

                      ${this._menuOpenId === group.sys_id ? html`
                        <div class="dropdown">
                          <button
                            class="dropdown-item danger"
                            @click=${(e) => this._handleArchive(e, group.sys_id)}
                          >🗃 Remove Group</button>
                        </div>
                      ` : ''}
                    </div>
                  </div>
                </div>
              `)}
            </div>
          `
      }
    `;
  }
}

customElements.define('group-sidebar', GroupSidebar);
