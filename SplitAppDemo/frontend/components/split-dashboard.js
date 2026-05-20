import { LitElement, html, css } from 'lit';
import ApiClient from '../services/api-client.js';
import './group-sidebar.js';
import './expense-list.js';
import './balance-summary.js';
import './settlement-modal.js';
import './add-expense-modal.js';
import './manage-members-modal.js';
import './shared/sp-spinner.js';
import './shared/sp-button.js';

class SplitDashboard extends LitElement {
  static properties = {
    baseUrl: { type: String, attribute: 'base-url' },
    userId: { type: String, attribute: 'user-id' },
    groups: { state: true },
    selectedGroupId: { state: true },
    selectedGroup: { state: true },
    members: { state: true },
    expenses: { state: true },
    balances: { state: true },
    loading: { state: true },
    error: { state: true },
    showAddExpense:     { state: true },
    showSettlement:     { state: true },
    settlementTarget:   { state: true },
    showManageMembers:  { state: true },
    allUsers:           { state: true },
  };

  static styles = css`
    :host {
      display: block;
      height: 100vh;
      overflow: hidden;

      --color-primary: #5c6bc0;
      --color-primary-light: #8e99f3;
      --color-primary-dark: #26418f;
      --color-success: #4caf50;
      --color-danger: #f44336;
      --color-warning: #ff9800;

      --color-bg: #f0f2f5;
      --color-surface: #ffffff;
      --color-surface-raised: #f8f9fa;
      --color-border: #e0e0e0;

      --color-text-primary: #212121;
      --color-text-secondary: #757575;
      --color-text-on-primary: #ffffff;

      --space-1: 4px;
      --space-2: 8px;
      --space-3: 12px;
      --space-4: 16px;
      --space-5: 20px;
      --space-6: 24px;
      --space-8: 32px;
      --space-10: 40px;
      --space-12: 48px;

      --radius-sm: 4px;
      --radius-md: 8px;
      --radius-lg: 12px;
      --radius-full: 9999px;

      --shadow-sm: 0 1px 3px rgba(0,0,0,0.08);
      --shadow-md: 0 4px 12px rgba(0,0,0,0.12);
      --shadow-lg: 0 8px 24px rgba(0,0,0,0.16);

      --font-family: system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
      --font-size-xs: 11px;
      --font-size-sm: 13px;
      --font-size-base: 15px;
      --font-size-lg: 17px;
      --font-size-xl: 20px;
      --font-size-2xl: 24px;

      --transition: 150ms ease;
    }

    @media (prefers-color-scheme: dark) {
      :host {
        --color-bg: #0f1117;
        --color-surface: #1a1d27;
        --color-surface-raised: #21253a;
        --color-border: #2d3148;
        --color-text-primary: #e8eaf0;
        --color-text-secondary: #9196b0;
        --shadow-sm: 0 1px 3px rgba(0,0,0,0.3);
        --shadow-md: 0 4px 12px rgba(0,0,0,0.4);
      }
    }

    .dashboard {
      display: grid;
      grid-template-columns: 280px 1fr;
      height: 100vh;
      background: var(--color-bg, #f0f2f5);
      font-family: var(--font-family, system-ui, sans-serif);
      overflow: hidden;
    }

    group-sidebar {
      height: 100vh;
      overflow: hidden;
    }

    .content {
      display: flex;
      flex-direction: column;
      height: 100vh;
      overflow: hidden;
    }

    .error-banner {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: var(--space-3, 12px) var(--space-5, 20px);
      background: color-mix(in srgb, var(--color-danger, #f44336) 12%, transparent);
      border-bottom: 1px solid color-mix(in srgb, var(--color-danger, #f44336) 30%, transparent);
      color: var(--color-danger, #f44336);
      font-size: var(--font-size-sm, 13px);
      font-weight: 500;
      flex-shrink: 0;
    }

    .error-banner-text {
      display: flex;
      align-items: center;
      gap: var(--space-2, 8px);
    }

    .dismiss-btn {
      background: transparent;
      border: none;
      color: var(--color-danger, #f44336);
      cursor: pointer;
      font-size: 16px;
      padding: 0;
      font-family: var(--font-family, system-ui, sans-serif);
      display: flex;
      align-items: center;
      justify-content: center;
      width: 24px;
      height: 24px;
      border-radius: var(--radius-sm, 4px);
      transition: background var(--transition, 150ms ease);
    }

    .dismiss-btn:hover {
      background: color-mix(in srgb, var(--color-danger, #f44336) 12%, transparent);
    }

    .group-header {
      display: flex;
      align-items: center;
      gap: var(--space-3, 12px);
      padding: var(--space-5, 20px) var(--space-6, 24px);
      background: var(--color-surface, #ffffff);
      border-bottom: 1px solid var(--color-border, #e0e0e0);
      flex-shrink: 0;
    }

    .group-title {
      font-size: var(--font-size-xl, 20px);
      font-weight: 800;
      color: var(--color-text-primary, #212121);
      letter-spacing: -0.02em;
      margin: 0;
    }

    .member-count {
      font-size: var(--font-size-sm, 13px);
      font-weight: 600;
      color: var(--color-text-secondary, #757575);
      background: var(--color-surface-raised, #f8f9fa);
      border: 1px solid var(--color-border, #e0e0e0);
      border-radius: var(--radius-full, 9999px);
      padding: 3px 10px;
    }

    .group-description {
      font-size: var(--font-size-sm, 13px);
      color: var(--color-text-secondary, #757575);
    }

    .header-actions {
      margin-left: auto;
      display: flex;
      align-items: center;
      gap: var(--space-2, 8px);
    }

    .content-scroll {
      flex: 1;
      overflow-y: auto;
      padding: var(--space-5, 20px) var(--space-6, 24px);
      display: flex;
      flex-direction: column;
      gap: var(--space-5, 20px);
    }

    .content-scroll::-webkit-scrollbar {
      width: 6px;
    }

    .content-scroll::-webkit-scrollbar-track {
      background: transparent;
    }

    .content-scroll::-webkit-scrollbar-thumb {
      background: var(--color-border, #e0e0e0);
      border-radius: 3px;
    }

    .no-group-selected {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      flex: 1;
      gap: var(--space-4, 16px);
      color: var(--color-text-secondary, #757575);
      text-align: center;
      padding: var(--space-8, 32px);
    }

    .no-group-icon {
      font-size: 56px;
      opacity: 0.5;
    }

    .no-group-title {
      font-size: var(--font-size-xl, 20px);
      font-weight: 700;
      color: var(--color-text-primary, #212121);
    }

    .no-group-message {
      font-size: var(--font-size-sm, 13px);
      max-width: 320px;
      line-height: 1.6;
    }

    .create-first-btn {
      padding: var(--space-3, 12px) var(--space-6, 24px);
      background: var(--color-primary, #5c6bc0);
      color: var(--color-text-on-primary, #ffffff);
      border: none;
      border-radius: var(--radius-md, 8px);
      font-size: var(--font-size-base, 15px);
      font-weight: 600;
      cursor: pointer;
      transition: all var(--transition, 150ms ease);
      font-family: var(--font-family, system-ui, sans-serif);
      margin-top: var(--space-2, 8px);
    }

    .create-first-btn:hover {
      background: var(--color-primary-dark, #26418f);
      transform: translateY(-1px);
    }

    .currency-tag {
      font-size: var(--font-size-xs, 11px);
      font-weight: 700;
      color: var(--color-text-secondary, #757575);
      background: var(--color-surface-raised, #f8f9fa);
      border: 1px solid var(--color-border, #e0e0e0);
      border-radius: var(--radius-sm, 4px);
      padding: 2px 6px;
      margin-left: var(--space-1, 4px);
    }
  `;

  constructor() {
    super();
    this.baseUrl = 'http://localhost:3001';
    this.userId = 'u_001';
    this.groups = [];
    this.selectedGroupId = null;
    this.selectedGroup = null;
    this.members = [];
    this.expenses = [];
    this.balances = [];
    this.loading = { groups: false, expenses: false, balances: false };
    this.error = null;
    this.showAddExpense    = false;
    this.showSettlement    = false;
    this.settlementTarget  = null;
    this.showManageMembers = false;
    this.allUsers          = [];
    this.api = null;
  }

  connectedCallback() {
    super.connectedCallback();
    this.api = new ApiClient(this.baseUrl, this.userId);
    this.loadGroups();
    this.loadAllUsers();
  }

  async loadAllUsers() {
    try {
      const res = await this.api.getUsers();
      this.allUsers = res?.data || res || [];
    } catch (_) {}
  }

  updated(changed) {
    if (changed.has('selectedGroupId') && this.selectedGroupId) {
      this.loadGroupDetail(this.selectedGroupId);
    }
  }

  async loadGroups() {
    this.loading = { ...this.loading, groups: true };
    this.error = null;
    try {
      const res = await this.api.getGroups();
      const groups = res?.data || res || [];
      this.groups = groups;
      if (groups.length > 0 && !this.selectedGroupId) {
        this.selectedGroupId = groups[0].sys_id;
      }
    } catch (err) {
      this.error = `Failed to load groups: ${err.message}`;
    } finally {
      this.loading = { ...this.loading, groups: false };
    }
  }

  async loadGroupDetail(id) {
    this.loading = { ...this.loading, expenses: true, balances: true };

    // Find selected group from existing list
    const found = this.groups.find(g => g.sys_id === id);
    if (found) this.selectedGroup = found;

    try {
      const [membersRes, expensesRes, balancesRes] = await Promise.allSettled([
        this.api.getMembers(id),
        this.api.getExpenses(id),
        this.api.getBalances(id),
      ]);

      if (membersRes.status === 'fulfilled') {
        this.members = membersRes.value?.data || membersRes.value || [];
      } else {
        console.error('Members fetch failed:', membersRes.reason);
        this.members = [];
      }

      if (expensesRes.status === 'fulfilled') {
        this.expenses = expensesRes.value?.data || expensesRes.value || [];
      } else {
        console.error('Expenses fetch failed:', expensesRes.reason);
        this.expenses = [];
      }

      if (balancesRes.status === 'fulfilled') {
        const balData = balancesRes.value?.data;
        this.balances = balData?.balances || balData || [];
      } else {
        console.error('Balances fetch failed:', balancesRes.reason);
        this.balances = [];
      }
    } catch (err) {
      this.error = `Failed to load group details: ${err.message}`;
    } finally {
      this.loading = { ...this.loading, expenses: false, balances: false };
    }
  }

  async handleExpenseAdded(e) {
    e.stopPropagation();
    const { groupId, ...data } = e.detail;
    this.showAddExpense = false;
    this.loading = { ...this.loading, expenses: true };
    try {
      await this.api.createExpense(groupId || this.selectedGroupId, data);
      const [expRes, balRes] = await Promise.allSettled([
        this.api.getExpenses(this.selectedGroupId),
        this.api.getBalances(this.selectedGroupId),
      ]);
      if (expRes.status === 'fulfilled') {
        this.expenses = expRes.value?.data || expRes.value || [];
      }
      if (balRes.status === 'fulfilled') {
        const balData = balRes.value?.data;
        this.balances = balData?.balances || balData || [];
      }
      // Refresh groups to update expense count
      this.loadGroups();
    } catch (err) {
      this.error = `Failed to add expense: ${err.message}`;
    } finally {
      this.loading = { ...this.loading, expenses: false };
    }
  }

  async handleExpenseDeleted(e) {
    e.stopPropagation();
    const { expenseId, groupId } = e.detail;
    this.loading = { ...this.loading, expenses: true };
    try {
      await this.api.deleteExpense(groupId || this.selectedGroupId, expenseId);
      const [expRes, balRes] = await Promise.allSettled([
        this.api.getExpenses(this.selectedGroupId),
        this.api.getBalances(this.selectedGroupId),
      ]);
      if (expRes.status === 'fulfilled') {
        this.expenses = expRes.value?.data || expRes.value || [];
      }
      if (balRes.status === 'fulfilled') {
        const balData = balRes.value?.data;
        this.balances = balData?.balances || balData || [];
      }
    } catch (err) {
      this.error = `Failed to delete expense: ${err.message}`;
    } finally {
      this.loading = { ...this.loading, expenses: false };
    }
  }

  async handleSettlementRecorded(e) {
    e.stopPropagation();
    const data = e.detail;
    this.showSettlement = false;
    this.settlementTarget = null;
    this.loading = { ...this.loading, balances: true };
    try {
      await this.api.createSettlement(data.groupId || this.selectedGroupId, {
        payer_id: data.payer_id,
        payee_id: data.payee_id,
        amount: data.amount,
        date: data.date,
        payment_method: data.payment_method,
        notes: data.notes,
      });
      const [expRes, balRes] = await Promise.allSettled([
        this.api.getExpenses(this.selectedGroupId),
        this.api.getBalances(this.selectedGroupId),
      ]);
      if (expRes.status === 'fulfilled') {
        this.expenses = expRes.value?.data || expRes.value || [];
      }
      if (balRes.status === 'fulfilled') {
        const balData = balRes.value?.data;
        this.balances = balData?.balances || balData || [];
      }
    } catch (err) {
      this.error = `Failed to record settlement: ${err.message}`;
    } finally {
      this.loading = { ...this.loading, balances: false };
    }
  }

  async handleCreateGroup() {
    const name = window.prompt('Enter group name:');
    if (!name || !name.trim()) return;

    const description = window.prompt('Enter a description (optional):') || '';
    const currency = window.prompt('Enter currency code (e.g. USD, EUR):', 'USD') || 'USD';

    try {
      const res = await this.api.createGroup({
        name: name.trim(),
        description: description.trim(),
        currency: currency.trim().toUpperCase(),
      });
      await this.loadGroups();
      const newGroup = res?.data || res;
      if (newGroup?.sys_id) {
        this.selectedGroupId = newGroup.sys_id;
      }
    } catch (err) {
      this.error = `Failed to create group: ${err.message}`;
    }
  }

  async handleArchiveGroup(e) {
    const { groupId } = e.detail;
    const group = this.groups.find(g => g.sys_id === groupId);
    if (!group) return;
    if (!window.confirm(`Remove "${group.name}"? This cannot be undone.`)) return;
    try {
      await this.api.deleteGroup(groupId);
      const wasSelected = this.selectedGroupId === groupId;
      await this.loadGroups();
      if (wasSelected) {
        this.selectedGroupId = this.groups[0]?.sys_id ?? null;
        this.expenses = [];
        this.balances = [];
        this.members = [];
      }
    } catch (err) {
      this.error = `Failed to remove group: ${err.message}`;
    }
  }

  async handleMemberAdded(e) {
    const { groupId, userId } = e.detail;
    try {
      await this.api.addMember(groupId, userId);
      const res = await this.api.getMembers(groupId);
      this.members = res?.data || res || [];
      // refresh group list so member_count updates
      this.loadGroups();
    } catch (err) {
      this.error = `Failed to add member: ${err.message}`;
      // reset modal add-in-progress by forcing members re-assign
      this.members = [...this.members];
    }
  }

  async handleMemberRemoved(e) {
    const { groupId, userId } = e.detail;
    try {
      await this.api.removeMember(groupId, userId);
      const [membersRes, balRes] = await Promise.allSettled([
        this.api.getMembers(groupId),
        this.api.getBalances(groupId),
      ]);
      if (membersRes.status === 'fulfilled') this.members = membersRes.value?.data || [];
      if (balRes.status === 'fulfilled') {
        const d = balRes.value?.data;
        this.balances = d?.balances || d || [];
      }
      this.loadGroups();
    } catch (err) {
      this.error = `Failed to remove member: ${err.message}`;
      this.members = [...this.members];
    }
  }

  _handleGroupSelected(e) {
    const { groupId } = e.detail;
    if (groupId !== this.selectedGroupId) {
      this.selectedGroupId = groupId;
      // Reset group details until loaded
      this.expenses = [];
      this.balances = [];
      this.members = [];
    }
  }

  _handleSettleRequested(e) {
    this.settlementTarget = e.detail;
    this.showSettlement = true;
  }

  _dismissError() {
    this.error = null;
  }

  render() {
    const currency = this.selectedGroup?.currency || 'USD';

    return html`
      <div class="dashboard">
        <group-sidebar
          .groups=${this.groups}
          .selectedGroupId=${this.selectedGroupId}
          .loading=${this.loading.groups}
          @group-selected=${this._handleGroupSelected}
          @create-group-requested=${this.handleCreateGroup}
          @archive-group-requested=${this.handleArchiveGroup}
        ></group-sidebar>

        <div class="content">
          ${this.error ? html`
            <div class="error-banner" role="alert">
              <div class="error-banner-text">
                <span>⚠</span>
                <span>${this.error}</span>
              </div>
              <button class="dismiss-btn" @click=${this._dismissError} aria-label="Dismiss error">✕</button>
            </div>
          ` : ''}

          ${this.selectedGroupId && this.selectedGroup
            ? html`
              <header class="group-header">
                <h1 class="group-title">${this.selectedGroup.name}</h1>
                ${this.selectedGroup.currency
                  ? html`<span class="currency-tag">${this.selectedGroup.currency}</span>`
                  : ''}
                <span class="member-count">
                  ${this.members.length > 0
                    ? `${this.members.length} member${this.members.length !== 1 ? 's' : ''}`
                    : `${this.selectedGroup.member_count || 0} member${(this.selectedGroup.member_count || 0) !== 1 ? 's' : ''}`
                  }
                </span>
                <div class="header-actions">
                  ${this.selectedGroup.description
                    ? html`<span class="group-description">${this.selectedGroup.description}</span>`
                    : ''}
                  <sp-button
                    variant="outline"
                    size="sm"
                    @click=${() => { this.showManageMembers = true; }}
                  >👥 Members</sp-button>
                </div>
              </header>

              <div class="content-scroll">
                <balance-summary
                  .balances=${this.balances}
                  .loading=${this.loading.balances}
                  .members=${this.members}
                  .currency=${currency}
                  @settle-requested=${this._handleSettleRequested}
                ></balance-summary>

                <expense-list
                  .expenses=${this.expenses}
                  .loading=${this.loading.expenses}
                  .currentUserId=${this.userId}
                  @add-expense-requested=${() => { this.showAddExpense = true; }}
                  @expense-deleted=${this.handleExpenseDeleted}
                ></expense-list>
              </div>
            `
            : !this.loading.groups
              ? html`
                <div class="no-group-selected">
                  <div class="no-group-icon">✂️</div>
                  <div class="no-group-title">Welcome to SplitApp</div>
                  <div class="no-group-message">
                    Select a group from the sidebar or create your first group to start splitting expenses.
                  </div>
                  <button class="create-first-btn" @click=${this.handleCreateGroup}>
                    Create Your First Group
                  </button>
                </div>
              `
              : html`
                <div class="no-group-selected">
                  <sp-spinner size="lg"></sp-spinner>
                </div>
              `
          }
        </div>

        <add-expense-modal
          .open=${this.showAddExpense}
          .groupId=${this.selectedGroupId}
          .members=${this.members}
          .currentUserId=${this.userId}
          @expense-added=${this.handleExpenseAdded}
          @modal-closed=${() => { this.showAddExpense = false; }}
        ></add-expense-modal>

        <settlement-modal
          .open=${this.showSettlement}
          .groupId=${this.selectedGroupId}
          .debtorId=${this.settlementTarget?.debtorId || null}
          .creditorId=${this.settlementTarget?.creditorId || null}
          .maxAmount=${this.settlementTarget?.amount || 0}
          .members=${this.members}
          @settlement-recorded=${this.handleSettlementRecorded}
          @modal-closed=${() => { this.showSettlement = false; this.settlementTarget = null; }}
        ></settlement-modal>

        <manage-members-modal
          .open=${this.showManageMembers}
          .groupId=${this.selectedGroupId}
          .members=${this.members}
          .allUsers=${this.allUsers}
          .currentUserId=${this.userId}
          @member-added=${this.handleMemberAdded}
          @member-removed=${this.handleMemberRemoved}
          @modal-closed=${() => { this.showManageMembers = false; }}
        ></manage-members-modal>
      </div>
    `;
  }
}

customElements.define('split-dashboard', SplitDashboard);
