import { LitElement, html, css } from 'lit';
import { formatCurrency } from '../utils/formatters.js';
import './shared/sp-modal.js';
import './shared/sp-button.js';
import './shared/sp-field.js';
import './shared/sp-avatar.js';

class SettlementModal extends LitElement {
  static properties = {
    open:           { type: Boolean },
    groupId:        { type: String },
    debtorId:       { type: String },
    creditorId:     { type: String },
    maxAmount:      { type: Number },
    members:        { type: Array },
    _amount:        { state: true },
    _date:          { state: true },
    _paymentMethod: { state: true },
    _notes:         { state: true },
    _errors:        { state: true },
    _submitting:    { state: true },
  };

  static styles = css`
    :host {
      display: block;
    }

    .form-stack {
      display: flex;
      flex-direction: column;
      gap: var(--space-4, 16px);
    }

    .settlement-parties {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: var(--space-5, 20px);
      padding: var(--space-5, 20px);
      background: var(--color-surface-raised, #f8f9fa);
      border-radius: var(--radius-md, 8px);
      border: 1px solid var(--color-border, #e0e0e0);
    }

    .party-info {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: var(--space-2, 8px);
    }

    .party-name {
      font-size: var(--font-size-sm, 13px);
      font-weight: 600;
      color: var(--color-text-primary, #212121);
    }

    .party-label {
      font-size: var(--font-size-xs, 11px);
      color: var(--color-text-secondary, #757575);
    }

    .arrow-icon {
      font-size: 24px;
      color: var(--color-primary, #5c6bc0);
      flex-shrink: 0;
    }

    .max-hint {
      font-size: var(--font-size-xs, 11px);
      color: var(--color-text-secondary, #757575);
      margin-top: 4px;
    }
  `;

  constructor() {
    super();
    this.open = false;
    this.groupId = null;
    this.debtorId = null;
    this.creditorId = null;
    this.maxAmount = 0;
    this.members = [];
    this._amount = '';
    this._date = this._todayStr();
    this._paymentMethod = 'bank_transfer';
    this._notes = '';
    this._errors = {};
    this._submitting = false;
  }

  _todayStr() {
    return new Date().toISOString().slice(0, 10);
  }

  updated(changed) {
    if (changed.has('open') && this.open) {
      this._amount        = this.maxAmount != null ? String(this.maxAmount) : '';
      this._date          = this._todayStr();
      this._paymentMethod = 'bank_transfer';
      this._notes         = '';
      this._errors        = {};
      this._submitting    = false;
    }
    if (changed.has('maxAmount') && this.open) {
      this._amount = this.maxAmount != null ? String(this.maxAmount) : '';
    }
  }

  _getMemberName(id) {
    if (!id || !this.members) return id || 'Unknown';
    const m = this.members.find(m =>
      (m.sys_id || m.user?.sys_id || m.user_id) === id
    );
    return m?.name || m?.user?.name || id;
  }

  _validate() {
    const errors = {};
    const amt = parseFloat(this._amount);
    if (!this._amount || isNaN(amt) || amt <= 0) {
      errors.amount = 'Enter a valid positive amount';
    } else if (this.maxAmount && amt > this.maxAmount) {
      errors.amount = `Amount cannot exceed ${formatCurrency(this.maxAmount)}`;
    }
    if (!this._date) errors.date = 'Date is required';
    this._errors = errors;
    return Object.keys(errors).length === 0;
  }

  _handleSubmit() {
    if (!this._validate()) return;
    this._submitting = true;
    this.dispatchEvent(new CustomEvent('settlement-recorded', {
      detail: {
        groupId:        this.groupId,
        payer_id:       this.debtorId,
        payee_id:       this.creditorId,
        amount:         parseFloat(this._amount),
        date:           this._date,
        payment_method: this._paymentMethod,
        notes:          this._notes,
      },
      bubbles: true,
      composed: true,
    }));
  }

  _handleClose() {
    this.dispatchEvent(new CustomEvent('modal-closed', { bubbles: true, composed: true }));
  }

  render() {
    const debtorName   = this._getMemberName(this.debtorId);
    const creditorName = this._getMemberName(this.creditorId);

    return html`
      <sp-modal
        .open=${this.open}
        title="Record Settlement"
        size="sm"
        @sp-close=${this._handleClose}
      >
        <div class="form-stack">
          <div class="settlement-parties">
            <div class="party-info">
              <sp-avatar name="${debtorName}" size="lg"></sp-avatar>
              <span class="party-name">${debtorName}</span>
              <span class="party-label">Pays</span>
            </div>
            <div class="arrow-icon">→</div>
            <div class="party-info">
              <sp-avatar name="${creditorName}" size="lg"></sp-avatar>
              <span class="party-name">${creditorName}</span>
              <span class="party-label">Receives</span>
            </div>
          </div>

          <sp-field
            label="Amount"
            ?required=${true}
            .error=${this._errors.amount || ''}
            .hint=${this.maxAmount ? `Max: ${formatCurrency(this.maxAmount)}` : ''}
          >
            <input
              type="number"
              class="${this._errors.amount ? 'has-error' : ''}"
              step="0.01" min="0.01"
              max="${this.maxAmount}"
              placeholder="0.00"
              .value=${this._amount}
              @input=${e => { this._amount = e.target.value; this._errors = { ...this._errors, amount: null }; }}
            />
          </sp-field>

          <sp-field label="Date" ?required=${true} .error=${this._errors.date || ''}>
            <input
              type="date"
              class="${this._errors.date ? 'has-error' : ''}"
              .value=${this._date}
              @input=${e => { this._date = e.target.value; this._errors = { ...this._errors, date: null }; }}
            />
          </sp-field>

          <sp-field label="Payment Method">
            <select
              .value=${this._paymentMethod}
              @change=${e => { this._paymentMethod = e.target.value; }}
            >
              <option value="bank_transfer">Bank Transfer</option>
              <option value="cash">Cash</option>
              <option value="upi">UPI</option>
              <option value="other">Other</option>
            </select>
          </sp-field>

          <sp-field label="Notes (optional)">
            <textarea
              placeholder="Add a note..."
              maxlength="500"
              .value=${this._notes}
              @input=${e => { this._notes = e.target.value; }}
            ></textarea>
          </sp-field>
        </div>

        <div slot="footer">
          <sp-button variant="ghost" @click=${this._handleClose}>Cancel</sp-button>
          <sp-button
            variant="primary"
            ?disabled=${this._submitting}
            @click=${this._handleSubmit}
          >
            ${this._submitting ? 'Recording…' : 'Record Payment'}
          </sp-button>
        </div>
      </sp-modal>
    `;
  }
}

customElements.define('settlement-modal', SettlementModal);
