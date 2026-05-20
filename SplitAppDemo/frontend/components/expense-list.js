import { LitElement, html, css } from 'lit';
import './shared/sp-spinner.js';
import './shared/sp-empty-state.js';
import './shared/sp-button.js';
import './expense-item.js';

class ExpenseList extends LitElement {
  static properties = {
    expenses: { type: Array },
    loading: { type: Boolean },
    currentUserId: { type: String },
  };

  static styles = css`
    :host {
      display: block;
    }

    .expense-list-wrapper {
      background: var(--color-surface, #ffffff);
      border-radius: var(--radius-lg, 12px);
      border: 1px solid var(--color-border, #e0e0e0);
      overflow: hidden;
      box-shadow: var(--shadow-sm, 0 1px 3px rgba(0,0,0,0.08));
    }

    .list-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: var(--space-4, 16px) var(--space-5, 20px);
      border-bottom: 1px solid var(--color-border, #e0e0e0);
      background: var(--color-surface, #ffffff);
    }

    .section-title {
      font-size: var(--font-size-base, 15px);
      font-weight: 700;
      color: var(--color-text-primary, #212121);
      display: flex;
      align-items: center;
      gap: var(--space-2, 8px);
    }

    .count-badge {
      font-size: var(--font-size-xs, 11px);
      font-weight: 600;
      color: var(--color-text-secondary, #757575);
      background: var(--color-surface-raised, #f8f9fa);
      border: 1px solid var(--color-border, #e0e0e0);
      border-radius: var(--radius-full, 9999px);
      padding: 2px 8px;
    }

    .loading-state {
      display: flex;
      align-items: center;
      justify-content: center;
      padding: var(--space-10, 40px);
    }

    .expenses-scroll {
      max-height: 480px;
      overflow-y: auto;
    }

    .expenses-scroll::-webkit-scrollbar {
      width: 6px;
    }

    .expenses-scroll::-webkit-scrollbar-track {
      background: transparent;
    }

    .expenses-scroll::-webkit-scrollbar-thumb {
      background: var(--color-border, #e0e0e0);
      border-radius: 3px;
    }
  `;

  constructor() {
    super();
    this.expenses = [];
    this.loading = false;
    this.currentUserId = 'u_001';
  }

  _handleAddExpense() {
    this.dispatchEvent(new CustomEvent('add-expense-requested', {
      bubbles: true,
      composed: true,
    }));
  }

  _handleExpenseDeleted(e) {
    e.stopPropagation();
    this.dispatchEvent(new CustomEvent('expense-deleted', {
      detail: e.detail,
      bubbles: true,
      composed: true,
    }));
  }

  render() {
    return html`
      <div class="expense-list-wrapper">
        <div class="list-header">
          <div class="section-title">
            <span>💳</span>
            <span>Expenses</span>
            ${!this.loading && this.expenses.length > 0
              ? html`<span class="count-badge">${this.expenses.length}</span>`
              : ''}
          </div>
          <sp-button variant="primary" size="sm" @click=${this._handleAddExpense}>
            + Add Expense
          </sp-button>
        </div>

        ${this.loading
          ? html`
            <div class="loading-state">
              <sp-spinner size="md"></sp-spinner>
            </div>
          `
          : this.expenses.length === 0
            ? html`
              <sp-empty-state
                icon="💸"
                title="No expenses yet"
                message="Add the first expense to get started"
              ></sp-empty-state>
            `
            : html`
              <div class="expenses-scroll">
                ${this.expenses.map(expense => html`
                  <expense-item
                    .expense=${expense}
                    .currentUserId=${this.currentUserId}
                    @expense-deleted=${this._handleExpenseDeleted}
                  ></expense-item>
                `)}
              </div>
            `
        }
      </div>
    `;
  }
}

customElements.define('expense-list', ExpenseList);
