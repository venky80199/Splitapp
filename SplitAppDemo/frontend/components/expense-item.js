import { LitElement, html, css } from 'lit';
import { formatCurrency, formatRelativeDate, getCategoryIcon, getSplitTypeLabel } from '../utils/formatters.js';
import './shared/sp-badge.js';
import './shared/sp-avatar.js';

class ExpenseItem extends LitElement {
  static properties = {
    expense: { type: Object },
    currentUserId: { type: String },
    _deleting: { state: true },
  };

  static styles = css`
    :host {
      display: block;
    }

    .expense-row {
      display: grid;
      grid-template-columns: 1fr auto auto;
      align-items: center;
      gap: var(--space-4, 16px);
      padding: var(--space-4, 16px) var(--space-5, 20px);
      background: var(--color-surface, #ffffff);
      border-bottom: 1px solid var(--color-border, #e0e0e0);
      transition: background var(--transition, 150ms ease);
      cursor: default;
    }

    .expense-row:hover {
      background: var(--color-surface-raised, #f8f9fa);
    }

    .left {
      display: flex;
      align-items: center;
      gap: var(--space-3, 12px);
      min-width: 0;
    }

    .category-icon {
      font-size: 22px;
      line-height: 1;
      flex-shrink: 0;
      width: 36px;
      height: 36px;
      display: flex;
      align-items: center;
      justify-content: center;
      background: var(--color-surface-raised, #f8f9fa);
      border-radius: var(--radius-md, 8px);
      border: 1px solid var(--color-border, #e0e0e0);
    }

    .description-block {
      min-width: 0;
    }

    .description {
      font-size: var(--font-size-base, 15px);
      font-weight: 600;
      color: var(--color-text-primary, #212121);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .meta {
      display: flex;
      align-items: center;
      gap: var(--space-2, 8px);
      margin-top: 2px;
    }

    .date {
      font-size: var(--font-size-xs, 11px);
      color: var(--color-text-secondary, #757575);
    }

    .center {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: var(--space-1, 4px);
      min-width: 140px;
    }

    .payer-info {
      display: flex;
      align-items: center;
      gap: var(--space-2, 8px);
    }

    .payer-name {
      font-size: var(--font-size-sm, 13px);
      color: var(--color-text-secondary, #757575);
    }

    .you-label {
      font-size: var(--font-size-xs, 11px);
      font-weight: 600;
      color: var(--color-primary, #5c6bc0);
    }

    .right {
      display: flex;
      flex-direction: column;
      align-items: flex-end;
      gap: var(--space-2, 8px);
    }

    .amount {
      font-size: var(--font-size-lg, 17px);
      font-weight: 700;
      color: var(--color-text-primary, #212121);
    }

    .actions {
      display: flex;
      align-items: center;
      gap: var(--space-2, 8px);
    }

    .delete-btn {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 28px;
      height: 28px;
      border: none;
      background: transparent;
      color: var(--color-text-secondary, #757575);
      border-radius: var(--radius-sm, 4px);
      cursor: pointer;
      font-size: 14px;
      transition: background var(--transition, 150ms ease), color var(--transition, 150ms ease);
      padding: 0;
    }

    .delete-btn:hover {
      background: color-mix(in srgb, var(--color-danger, #f44336) 12%, transparent);
      color: var(--color-danger, #f44336);
    }

    .delete-btn:disabled {
      opacity: 0.4;
      cursor: not-allowed;
    }

    .notes {
      font-size: var(--font-size-xs, 11px);
      color: var(--color-text-secondary, #757575);
      font-style: italic;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      max-width: 180px;
    }
  `;

  constructor() {
    super();
    this.expense = null;
    this.currentUserId = 'u_001';
    this._deleting = false;
  }

  _handleDelete(e) {
    e.stopPropagation();
    if (!this.expense || this._deleting) return;
    this._deleting = true;
    this.dispatchEvent(new CustomEvent('expense-deleted', {
      detail: { expenseId: this.expense.sys_id, groupId: this.expense.group_id },
      bubbles: true,
      composed: true,
    }));
  }

  render() {
    const exp = this.expense;
    if (!exp) return html``;

    const isCurrentUserPayer = exp.payer_id === this.currentUserId;
    const payerName = exp.payer?.name || exp.payer_id || 'Unknown';
    const currency = exp.currency || 'USD';

    const settled = exp.status === 'settled';
    const statusVariant = settled ? 'success' : 'neutral';
    const statusLabel = settled ? 'Settled' : 'Unsettled';

    return html`
      <div class="expense-row">
        <div class="left">
          <div class="category-icon">${getCategoryIcon(exp.category)}</div>
          <div class="description-block">
            <div class="description" title="${exp.description}">${exp.description}</div>
            <div class="meta">
              <span class="date">${formatRelativeDate(exp.date)}</span>
              ${exp.notes ? html`<span class="notes" title="${exp.notes}">· ${exp.notes}</span>` : ''}
            </div>
          </div>
        </div>

        <div class="center">
          <div class="payer-info">
            <sp-avatar name="${payerName}" size="sm"></sp-avatar>
            <span class="payer-name">
              ${isCurrentUserPayer ? html`<span class="you-label">You</span>` : payerName}
              paid
            </span>
          </div>
          <sp-badge variant="primary">${getSplitTypeLabel(exp.split_type)}</sp-badge>
        </div>

        <div class="right">
          <span class="amount">${formatCurrency(exp.amount, currency)}</span>
          <div class="actions">
            <sp-badge variant="${statusVariant}">${statusLabel}</sp-badge>
            ${isCurrentUserPayer ? html`
              <button
                class="delete-btn"
                title="Delete expense"
                ?disabled=${this._deleting}
                @click=${this._handleDelete}
                aria-label="Delete expense"
              >
                ${this._deleting ? html`<span style="font-size:11px;">...</span>` : '🗑'}
              </button>
            ` : ''}
          </div>
        </div>
      </div>
    `;
  }
}

customElements.define('expense-item', ExpenseItem);
