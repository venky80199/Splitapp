import { LitElement, html, css } from 'lit';
import './shared/sp-modal.js';
import './shared/sp-button.js';
import './shared/sp-badge.js';
import './shared/sp-avatar.js';
import './shared/sp-field.js';

class ManageMembersModal extends LitElement {
  static properties = {
    open:          { type: Boolean },
    groupId:       { type: String },
    members:       { type: Array },
    allUsers:      { type: Array },
    currentUserId: { type: String },
    _selectedUserId:   { state: true },
    _confirmRemoveId:  { state: true },
    _addingInProgress: { state: true },
    _removingId:       { state: true },
  };

  static styles = css`
    :host { display: block; }

    .section-label {
      font-size: var(--font-size-xs, 11px);
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      color: var(--color-text-secondary, #757575);
      margin-bottom: var(--space-3, 12px);
    }

    /* ── Member list ── */
    .member-list {
      display: flex;
      flex-direction: column;
      gap: var(--space-1, 4px);
      margin-bottom: var(--space-6, 24px);
    }

    .member-row {
      display: flex;
      align-items: center;
      gap: var(--space-3, 12px);
      padding: var(--space-3, 12px);
      border-radius: var(--radius-md, 8px);
      transition: background var(--transition, 150ms ease);
    }

    .member-row:hover {
      background: var(--color-surface-raised, #f8f9fa);
    }

    .member-info {
      display: flex;
      align-items: center;
      gap: var(--space-3, 12px);
      flex: 1;
      min-width: 0;
    }

    .member-name {
      font-size: var(--font-size-sm, 13px);
      font-weight: 600;
      color: var(--color-text-primary, #212121);
    }

    .you-tag {
      font-size: var(--font-size-xs, 11px);
      color: var(--color-text-secondary, #757575);
      font-weight: 400;
    }

    .member-actions {
      display: flex;
      align-items: center;
      gap: var(--space-2, 8px);
      flex-shrink: 0;
    }

    .confirm-row {
      display: flex;
      align-items: center;
      gap: var(--space-2, 8px);
      font-size: var(--font-size-xs, 11px);
      color: var(--color-danger, #f44336);
      font-weight: 600;
    }

    .confirm-text {
      white-space: nowrap;
    }

    /* ── Add member section ── */
    .divider {
      height: 1px;
      background: var(--color-border, #e0e0e0);
      margin-bottom: var(--space-5, 20px);
    }

    .add-row {
      display: flex;
      gap: var(--space-3, 12px);
      align-items: flex-end;
    }

    .add-select-wrap {
      flex: 1;
    }

    select {
      width: 100%;
      padding: var(--space-3, 12px);
      background: var(--color-surface, #ffffff);
      border: 1.5px solid var(--color-border, #e0e0e0);
      border-radius: var(--radius-md, 8px);
      font-size: var(--font-size-base, 15px);
      color: var(--color-text-primary, #212121);
      font-family: var(--font-family, system-ui, sans-serif);
      box-sizing: border-box;
      transition: border-color var(--transition, 150ms ease);
      -webkit-appearance: none;
      appearance: none;
      cursor: pointer;
    }

    select:focus {
      outline: none;
      border-color: var(--color-primary, #5c6bc0);
      box-shadow: 0 0 0 3px color-mix(in srgb, var(--color-primary, #5c6bc0) 15%, transparent);
    }

    select:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }

    .no-users-text {
      font-size: var(--font-size-sm, 13px);
      color: var(--color-text-secondary, #757575);
      padding: var(--space-3, 12px);
      background: var(--color-surface-raised, #f8f9fa);
      border-radius: var(--radius-md, 8px);
      border: 1px solid var(--color-border, #e0e0e0);
      text-align: center;
    }

    .empty-members {
      text-align: center;
      padding: var(--space-6, 24px);
      color: var(--color-text-secondary, #757575);
      font-size: var(--font-size-sm, 13px);
    }
  `;

  constructor() {
    super();
    this.open = false;
    this.groupId = null;
    this.members = [];
    this.allUsers = [];
    this.currentUserId = '';
    this._selectedUserId = '';
    this._confirmRemoveId = null;
    this._addingInProgress = false;
    this._removingId = null;
  }

  updated(changed) {
    if (changed.has('open') && this.open) {
      this._confirmRemoveId = null;
      this._addingInProgress = false;
      this._removingId = null;
      this._selectedUserId = this._availableUsers()[0]?.sys_id ?? '';
    }
    if (changed.has('members') && this.open) {
      // Reset selected user when member list updates
      const avail = this._availableUsers();
      if (!avail.find(u => u.sys_id === this._selectedUserId)) {
        this._selectedUserId = avail[0]?.sys_id ?? '';
      }
      this._addingInProgress = false;
      this._removingId = null;
    }
  }

  _availableUsers() {
    const memberIds = new Set(this.members.map(m => m.member_id));
    return (this.allUsers || []).filter(u => !memberIds.has(u.sys_id));
  }

  _getUserFromMember(m) {
    return m.user || this.allUsers?.find(u => u.sys_id === m.member_id) || { name: m.member_id };
  }

  _adminCount() {
    return this.members.filter(m => m.role === 'admin').length;
  }

  _canRemove(m) {
    if (m.member_id === this.currentUserId) return false;
    if (m.role === 'admin' && this._adminCount() <= 1) return false;
    return true;
  }

  _handleClose() {
    this._confirmRemoveId = null;
    this.dispatchEvent(new CustomEvent('modal-closed', { bubbles: true, composed: true }));
  }

  _handleAddMember() {
    if (!this._selectedUserId || this._addingInProgress) return;
    this._addingInProgress = true;
    this.dispatchEvent(new CustomEvent('member-added', {
      detail: { groupId: this.groupId, userId: this._selectedUserId },
      bubbles: true,
      composed: true,
    }));
  }

  _handleRemoveConfirm(memberId) {
    this._removingId = memberId;
    this._confirmRemoveId = null;
    this.dispatchEvent(new CustomEvent('member-removed', {
      detail: { groupId: this.groupId, userId: memberId },
      bubbles: true,
      composed: true,
    }));
  }

  _renderMemberRow(m) {
    const user     = this._getUserFromMember(m);
    const isMe     = m.member_id === this.currentUserId;
    const canRemove = this._canRemove(m);
    const confirming = this._confirmRemoveId === m.member_id;
    const removing   = this._removingId === m.member_id;

    return html`
      <div class="member-row">
        <div class="member-info">
          <sp-avatar name="${user.name || m.member_id}" size="md"></sp-avatar>
          <div>
            <span class="member-name">${user.name || m.member_id}</span>
            ${isMe ? html`<span class="you-tag"> (You)</span>` : ''}
          </div>
          <sp-badge variant="${m.role === 'admin' ? 'primary' : 'neutral'}">
            ${m.role}
          </sp-badge>
        </div>

        <div class="member-actions">
          ${confirming ? html`
            <div class="confirm-row">
              <span class="confirm-text">Remove?</span>
              <sp-button
                variant="danger"
                size="sm"
                @click=${() => this._handleRemoveConfirm(m.member_id)}
              >Yes</sp-button>
              <sp-button
                variant="ghost"
                size="sm"
                @click=${() => { this._confirmRemoveId = null; }}
              >No</sp-button>
            </div>
          ` : canRemove ? html`
            <sp-button
              variant="ghost"
              size="sm"
              ?disabled=${removing}
              @click=${() => { this._confirmRemoveId = m.member_id; }}
            >${removing ? '…' : 'Remove'}</sp-button>
          ` : ''}
        </div>
      </div>
    `;
  }

  render() {
    const available = this._availableUsers();

    return html`
      <sp-modal
        .open=${this.open}
        title="Manage Members"
        size="md"
        @sp-close=${this._handleClose}
      >
        <!-- Current members -->
        <div class="section-label">Current Members (${this.members.length})</div>

        ${this.members.length === 0
          ? html`<div class="empty-members">No members yet.</div>`
          : html`
            <div class="member-list">
              ${this.members.map(m => this._renderMemberRow(m))}
            </div>
          `
        }

        <div class="divider"></div>

        <!-- Add member -->
        <div class="section-label">Add Member</div>

        ${available.length === 0
          ? html`<div class="no-users-text">All platform users are already in this group.</div>`
          : html`
            <div class="add-row">
              <div class="add-select-wrap">
                <select
                  .value=${this._selectedUserId}
                  ?disabled=${this._addingInProgress}
                  @change=${e => { this._selectedUserId = e.target.value; }}
                >
                  ${available.map(u => html`
                    <option value="${u.sys_id}" ?selected=${u.sys_id === this._selectedUserId}>
                      ${u.name} — ${u.email}
                    </option>
                  `)}
                </select>
              </div>
              <sp-button
                variant="primary"
                size="md"
                ?disabled=${!this._selectedUserId || this._addingInProgress}
                @click=${this._handleAddMember}
              >
                ${this._addingInProgress ? 'Adding…' : 'Add'}
              </sp-button>
            </div>
          `
        }

        <div slot="footer">
          <sp-button variant="ghost" @click=${this._handleClose}>Done</sp-button>
        </div>
      </sp-modal>
    `;
  }
}

customElements.define('manage-members-modal', ManageMembersModal);
