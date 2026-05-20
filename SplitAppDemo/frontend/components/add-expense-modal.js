import { LitElement, html, css } from 'lit';
import './shared/sp-modal.js';
import './shared/sp-button.js';
import './shared/sp-field.js';

class AddExpenseModal extends LitElement {
  static properties = {
    open:           { type: Boolean },
    groupId:        { type: String },
    members:        { type: Array },
    currentUserId:  { type: String },
    _description:   { state: true },
    _amount:        { state: true },
    _date:          { state: true },
    _payerId:       { state: true },
    _splitType:     { state: true },
    _category:      { state: true },
    _notes:         { state: true },
    _exactShares:   { state: true },
    _percentShares: { state: true },
    _errors:        { state: true },
    _submitting:    { state: true },
  };

  static styles = css`
    :host {
      display: block;
    }

    .form-row {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: var(--space-4, 16px);
    }

    .form-stack {
      display: flex;
      flex-direction: column;
      gap: var(--space-4, 16px);
    }

    .info-box {
      padding: var(--space-3, 12px) var(--space-4, 16px);
      background: color-mix(in srgb, var(--color-primary, #5c6bc0) 8%, transparent);
      border: 1px solid color-mix(in srgb, var(--color-primary, #5c6bc0) 25%, transparent);
      border-radius: var(--radius-md, 8px);
      font-size: var(--font-size-sm, 13px);
      color: var(--color-primary, #5c6bc0);
      font-weight: 500;
    }

    .shares-grid {
      display: flex;
      flex-direction: column;
      gap: var(--space-2, 8px);
      padding: var(--space-3, 12px);
      background: var(--color-surface-raised, #f8f9fa);
      border-radius: var(--radius-md, 8px);
      border: 1px solid var(--color-border, #e0e0e0);
    }

    .share-row {
      display: flex;
      align-items: center;
      gap: var(--space-3, 12px);
    }

    .share-member-name {
      flex: 1;
      font-size: var(--font-size-sm, 13px);
      color: var(--color-text-primary, #212121);
      font-weight: 500;
    }

    .share-input {
      width: 100px;
      padding: var(--space-2, 8px) var(--space-3, 12px);
      background: var(--color-surface, #ffffff);
      border: 1.5px solid var(--color-border, #e0e0e0);
      border-radius: var(--radius-md, 8px);
      font-size: var(--font-size-sm, 13px);
      color: var(--color-text-primary, #212121);
      font-family: var(--font-family, system-ui, sans-serif);
      box-sizing: border-box;
      -webkit-appearance: none;
    }

    .share-input:focus {
      outline: none;
      border-color: var(--color-primary, #5c6bc0);
    }

    .share-unit {
      font-size: var(--font-size-sm, 13px);
      color: var(--color-text-secondary, #757575);
      width: 20px;
    }

    .percent-total {
      display: flex;
      justify-content: flex-end;
      font-size: var(--font-size-xs, 11px);
      font-weight: 600;
      padding-top: var(--space-2, 8px);
      border-top: 1px solid var(--color-border, #e0e0e0);
      margin-top: var(--space-1, 4px);
    }

    .percent-total.valid   { color: var(--color-success, #4caf50); }
    .percent-total.invalid { color: var(--color-danger,  #f44336); }

    .shares-error {
      font-size: var(--font-size-xs, 11px);
      color: var(--color-danger, #f44336);
      font-weight: 500;
    }

    .char-count {
      font-size: var(--font-size-xs, 11px);
      color: var(--color-text-secondary, #757575);
      text-align: right;
      margin-top: 4px;
    }
  `;

  constructor() {
    super();
    this.open = false;
    this.groupId = null;
    this.members = [];
    this.currentUserId = 'u_001';
    this._resetForm();
  }

  _todayStr() {
    return new Date().toISOString().slice(0, 10);
  }

  _resetForm() {
    this._description   = '';
    this._amount        = '';
    this._date          = this._todayStr();
    this._payerId       = this.currentUserId || '';
    this._splitType     = 'equal';
    this._category      = 'other';
    this._notes         = '';
    this._exactShares   = {};
    this._percentShares = {};
    this._errors        = {};
    this._submitting    = false;
  }

  updated(changed) {
    if (changed.has('open') && this.open) {
      this._resetForm();
      this._payerId = this.currentUserId || (this.members[0]?.sys_id ?? '');
      this._initShareInputs();
    }
    if (changed.has('members') && this.open) {
      this._initShareInputs();
    }
    if (changed.has('currentUserId') && this.open) {
      this._payerId = this.currentUserId;
    }
  }

  _initShareInputs() {
    if (!this.members?.length) return;
    const exact = {};
    const pct   = {};
    this.members.forEach(m => {
      const id = this._getMemberId(m);
      exact[id] = '';
      pct[id]   = '';
    });
    this._exactShares   = exact;
    this._percentShares = pct;
  }

  _getMemberId(m)   { return m.sys_id || m.user?.sys_id || m.user_id || ''; }
  _getMemberName(m) { return m.name  || m.user?.name  || m.user_id || 'Unknown'; }

  _calcPercentTotal() {
    return Object.values(this._percentShares)
      .reduce((s, v) => s + (parseFloat(v) || 0), 0);
  }

  _validate() {
    const errors = {};
    if (!this._description.trim()) errors.description = 'Description is required';

    const amt = parseFloat(this._amount);
    if (!this._amount || isNaN(amt) || amt <= 0) errors.amount = 'Enter a valid positive amount';
    if (!this._date)    errors.date  = 'Date is required';
    if (!this._payerId) errors.payer = 'Select a payer';

    if (this._splitType === 'exact') {
      const total  = Object.values(this._exactShares).reduce((s, v) => s + (parseFloat(v) || 0), 0);
      const amtNum = parseFloat(this._amount) || 0;
      if (Math.abs(total - amtNum) > 0.01) {
        errors.shares = `Exact amounts must sum to ${this._amount} (currently ${total.toFixed(2)})`;
      }
    } else if (this._splitType === 'percentage') {
      const total = this._calcPercentTotal();
      if (Math.abs(total - 100) > 0.01) {
        errors.shares = `Percentages must sum to 100% (currently ${total.toFixed(1)}%)`;
      }
    }

    this._errors = errors;
    return Object.keys(errors).length === 0;
  }

  _buildShares() {
    const amt          = parseFloat(this._amount) || 0;
    const validMembers = this.members.filter(m => this._getMemberId(m));

    if (this._splitType === 'equal') {
      const share = validMembers.length > 0 ? amt / validMembers.length : 0;
      return validMembers.map(m => ({
        member_id: this._getMemberId(m),
        amount:    parseFloat(share.toFixed(2)),
      }));
    }

    if (this._splitType === 'exact') {
      return validMembers.map(m => ({
        member_id: this._getMemberId(m),
        amount:    parseFloat(this._exactShares[this._getMemberId(m)]) || 0,
      }));
    }

    if (this._splitType === 'percentage') {
      return validMembers.map(m => {
        const pct = parseFloat(this._percentShares[this._getMemberId(m)]) || 0;
        return {
          member_id:  this._getMemberId(m),
          amount:     parseFloat(((pct / 100) * amt).toFixed(2)),
          percentage: pct,
        };
      });
    }

    return validMembers.map(m => ({
      member_id: this._getMemberId(m),
      amount:    parseFloat((amt / validMembers.length).toFixed(2)),
    }));
  }

  _handleSubmit() {
    if (!this._validate()) return;
    this._submitting = true;
    this.dispatchEvent(new CustomEvent('expense-added', {
      detail: {
        groupId:     this.groupId,
        description: this._description.trim(),
        amount:      parseFloat(this._amount),
        date:        this._date,
        payer_id:    this._payerId,
        split_type:  this._splitType,
        category:    this._category,
        notes:       this._notes.trim(),
        shares:      this._buildShares(),
      },
      bubbles: true,
      composed: true,
    }));
  }

  _handleClose() {
    this.dispatchEvent(new CustomEvent('modal-closed', { bubbles: true, composed: true }));
  }

  _renderSplitDetails() {
    const memberCount = this.members?.length || 0;

    if (this._splitType === 'equal') {
      const perPerson = this._amount && !isNaN(parseFloat(this._amount)) && memberCount > 0
        ? ` (${(parseFloat(this._amount) / memberCount).toFixed(2)} each)` : '';
      return html`
        <div class="info-box">
          Split equally among all ${memberCount} member${memberCount !== 1 ? 's' : ''}${perPerson}
        </div>
      `;
    }

    if (this._splitType === 'exact') {
      const totalEntered = Object.values(this._exactShares)
        .reduce((s, v) => s + (parseFloat(v) || 0), 0);
      const remaining = (parseFloat(this._amount) || 0) - totalEntered;

      return html`
        <div class="shares-grid">
          ${(this.members || []).map((m, idx) => {
            const id     = this._getMemberId(m);
            const isLast = idx === this.members.length - 1;
            return html`
              <div class="share-row">
                <span class="share-member-name">${this._getMemberName(m)}</span>
                <input
                  type="number"
                  class="share-input"
                  step="0.01" min="0"
                  placeholder="${isLast && remaining > 0 ? remaining.toFixed(2) : '0.00'}"
                  .value=${this._exactShares[id] || ''}
                  @input=${e => {
                    this._exactShares = { ...this._exactShares, [id]: e.target.value };
                    this._errors = { ...this._errors, shares: null };
                  }}
                />
                <span class="share-unit">$</span>
              </div>
            `;
          })}
          ${this._errors.shares ? html`<div class="shares-error">${this._errors.shares}</div>` : ''}
        </div>
      `;
    }

    if (this._splitType === 'percentage') {
      const total   = this._calcPercentTotal();
      const isValid = Math.abs(total - 100) < 0.01;
      return html`
        <div class="shares-grid">
          ${(this.members || []).map(m => {
            const id = this._getMemberId(m);
            return html`
              <div class="share-row">
                <span class="share-member-name">${this._getMemberName(m)}</span>
                <input
                  type="number"
                  class="share-input"
                  step="0.1" min="0" max="100"
                  placeholder="0"
                  .value=${this._percentShares[id] || ''}
                  @input=${e => {
                    this._percentShares = { ...this._percentShares, [id]: e.target.value };
                    this._errors = { ...this._errors, shares: null };
                  }}
                />
                <span class="share-unit">%</span>
              </div>
            `;
          })}
          <div class="percent-total ${isValid ? 'valid' : 'invalid'}">
            Total: ${total.toFixed(1)}% ${isValid ? '✓' : '(must equal 100%)'}
          </div>
          ${this._errors.shares ? html`<div class="shares-error">${this._errors.shares}</div>` : ''}
        </div>
      `;
    }

    return html``;
  }

  render() {
    return html`
      <sp-modal
        .open=${this.open}
        title="Add Expense"
        size="lg"
        @sp-close=${this._handleClose}
      >
        <div class="form-stack">
          <sp-field label="Description" ?required=${true} .error=${this._errors.description || ''}>
            <input
              type="text"
              class="${this._errors.description ? 'has-error' : ''}"
              placeholder="e.g. Dinner at Olive Garden"
              maxlength="200"
              .value=${this._description}
              @input=${e => { this._description = e.target.value; this._errors = { ...this._errors, description: null }; }}
            />
          </sp-field>

          <div class="form-row">
            <sp-field label="Amount" ?required=${true} .error=${this._errors.amount || ''}>
              <input
                type="number"
                class="${this._errors.amount ? 'has-error' : ''}"
                step="0.01" min="0.01"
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
          </div>

          <div class="form-row">
            <sp-field label="Paid by" ?required=${true} .error=${this._errors.payer || ''}>
              <select
                class="${this._errors.payer ? 'has-error' : ''}"
                .value=${this._payerId}
                @change=${e => { this._payerId = e.target.value; this._errors = { ...this._errors, payer: null }; }}
              >
                ${(this.members || []).map(m => {
                  const id = this._getMemberId(m);
                  return html`
                    <option value="${id}" ?selected=${id === this._payerId}>
                      ${this._getMemberName(m)}${id === this.currentUserId ? ' (You)' : ''}
                    </option>
                  `;
                })}
              </select>
            </sp-field>

            <sp-field label="Category">
              <select
                .value=${this._category}
                @change=${e => { this._category = e.target.value; }}
              >
                <option value="food_and_drink">🍔 Food & Drink</option>
                <option value="travel">✈️ Travel</option>
                <option value="utilities">💡 Utilities</option>
                <option value="entertainment">🎬 Entertainment</option>
                <option value="other">📦 Other</option>
              </select>
            </sp-field>
          </div>

          <sp-field label="Split Type">
            <select
              .value=${this._splitType}
              @change=${e => { this._splitType = e.target.value; this._errors = { ...this._errors, shares: null }; }}
            >
              <option value="equal">Equal — split evenly</option>
              <option value="exact">Exact — specify each amount</option>
              <option value="percentage">Percentage — by % share</option>
            </select>
          </sp-field>

          ${this._renderSplitDetails()}

          <sp-field label="Notes (optional)" hint="${this._notes.length}/500">
            <textarea
              placeholder="Any additional details..."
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
            ${this._submitting ? 'Adding…' : 'Add Expense'}
          </sp-button>
        </div>
      </sp-modal>
    `;
  }
}

customElements.define('add-expense-modal', AddExpenseModal);
