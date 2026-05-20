import { LitElement, html, css } from 'lit';
import { formatCurrency } from '../utils/formatters.js';
import './shared/sp-spinner.js';
import './shared/sp-avatar.js';
import './shared/sp-button.js';

class BalanceSummary extends LitElement {
  static properties = {
    balances: { type: Array },
    loading: { type: Boolean },
    members: { type: Array },
    currency: { type: String },
  };

  static styles = css`
    :host {
      display: block;
    }

    .balance-wrapper {
      background: var(--color-surface, #ffffff);
      border-radius: var(--radius-lg, 12px);
      border: 1px solid var(--color-border, #e0e0e0);
      overflow: hidden;
      box-shadow: var(--shadow-sm, 0 1px 3px rgba(0,0,0,0.08));
      margin-bottom: var(--space-5, 20px);
    }

    .section-header {
      display: flex;
      align-items: center;
      padding: var(--space-4, 16px) var(--space-5, 20px);
      border-bottom: 1px solid var(--color-border, #e0e0e0);
    }

    .section-title {
      font-size: var(--font-size-base, 15px);
      font-weight: 700;
      color: var(--color-text-primary, #212121);
      display: flex;
      align-items: center;
      gap: var(--space-2, 8px);
    }

    .loading-state {
      display: flex;
      align-items: center;
      justify-content: center;
      padding: var(--space-8, 32px);
    }

    .all-settled {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: var(--space-2, 8px);
      padding: var(--space-5, 20px) var(--space-5, 20px);
      color: var(--color-success, #4caf50);
      font-size: var(--font-size-sm, 13px);
      font-weight: 600;
      background: color-mix(in srgb, var(--color-success, #4caf50) 8%, transparent);
    }

    .balance-cards {
      display: flex;
      flex-direction: column;
      gap: 0;
    }

    .balance-card {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: var(--space-4, 16px) var(--space-5, 20px);
      border-bottom: 1px solid var(--color-border, #e0e0e0);
      transition: background var(--transition, 150ms ease);
    }

    .balance-card:last-child {
      border-bottom: none;
    }

    .balance-card:hover {
      background: var(--color-surface-raised, #f8f9fa);
    }

    .parties {
      display: flex;
      align-items: center;
      gap: var(--space-3, 12px);
      flex: 1;
      min-width: 0;
    }

    .party {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: var(--space-1, 4px);
      min-width: 60px;
    }

    .party-name {
      font-size: var(--font-size-xs, 11px);
      font-weight: 600;
      color: var(--color-text-secondary, #757575);
      text-align: center;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      max-width: 80px;
    }

    .arrow {
      display: flex;
      align-items: center;
      color: var(--color-text-secondary, #757575);
      font-size: 18px;
      flex-shrink: 0;
      padding: 0 var(--space-1, 4px);
    }

    .balance-right {
      display: flex;
      flex-direction: column;
      align-items: flex-end;
      gap: var(--space-2, 8px);
    }

    .owe-amount {
      font-size: var(--font-size-lg, 17px);
      font-weight: 700;
      color: var(--color-danger, #f44336);
    }

  `;

  constructor() {
    super();
    this.balances = [];
    this.loading = false;
    this.members = [];
    this.currency = 'USD';
  }

  _handleSettle(balance) {
    const debtorId = balance.debtor?.sys_id || balance.debtor_id;
    const creditorId = balance.creditor?.sys_id || balance.creditor_id;
    this.dispatchEvent(new CustomEvent('settle-requested', {
      detail: {
        debtorId,
        creditorId,
        amount: balance.amount,
        debtorName: balance.debtor?.name || debtorId,
        creditorName: balance.creditor?.name || creditorId,
      },
      bubbles: true,
      composed: true,
    }));
  }

  render() {
    return html`
      <div class="balance-wrapper">
        <div class="section-header">
          <div class="section-title">
            <span>⚖️</span>
            <span>Outstanding Balances</span>
          </div>
        </div>

        ${this.loading
          ? html`
            <div class="loading-state">
              <sp-spinner size="md"></sp-spinner>
            </div>
          `
          : !this.balances || this.balances.length === 0
            ? html`
              <div class="all-settled">
                <span>✅</span>
                <span>All settled up! Everyone is even.</span>
              </div>
            `
            : html`
              <div class="balance-cards">
                ${this.balances.map(balance => html`
                  <div class="balance-card">
                    <div class="parties">
                      <div class="party">
                        <sp-avatar name="${balance.debtor?.name || balance.debtor_id || '?'}" size="md"></sp-avatar>
                        <span class="party-name">${balance.debtor?.name || balance.debtor_id || 'Unknown'}</span>
                      </div>
                      <div class="arrow">→</div>
                      <div class="party">
                        <sp-avatar name="${balance.creditor?.name || balance.creditor_id || '?'}" size="md"></sp-avatar>
                        <span class="party-name">${balance.creditor?.name || balance.creditor_id || 'Unknown'}</span>
                      </div>
                    </div>

                    <div class="balance-right">
                      <span class="owe-amount">${formatCurrency(balance.amount, this.currency)}</span>
                      <sp-button
                        variant="outline"
                        size="sm"
                        @click=${() => this._handleSettle(balance)}
                      >Settle Up</sp-button>
                    </div>
                  </div>
                `)}
              </div>
            `
        }
      </div>
    `;
  }
}

customElements.define('balance-summary', BalanceSummary);
