function calculateGroupBalances(groupId, expenses, shares, users, members) {
  const groupExpenses = expenses.filter((e) => e.group_id === groupId);
  const expenseMap = Object.fromEntries(groupExpenses.map((e) => [e.sys_id, e]));

  const debts = {};

  for (const share of shares) {
    const expense = expenseMap[share.expense_id];
    if (!expense) continue;
    if (share.status === 'settled') continue;

    const debtor = share.member_id;
    const creditor = expense.payer_id;
    if (debtor === creditor) continue;

    const outstanding = Math.round((share.amount - share.settled_amount) * 100) / 100;
    if (outstanding <= 0) continue;

    if (!debts[debtor]) debts[debtor] = {};
    debts[debtor][creditor] = Math.round(((debts[debtor][creditor] || 0) + outstanding) * 100) / 100;
  }

  const debtorIds = Object.keys(debts);
  for (const a of debtorIds) {
    for (const b of Object.keys(debts[a] || {})) {
      if (debts[b] && debts[b][a]) {
        const aOwesB = debts[a][b];
        const bOwesA = debts[b][a];
        if (aOwesB > bOwesA) {
          debts[a][b] = Math.round((aOwesB - bOwesA) * 100) / 100;
          delete debts[b][a];
        } else if (bOwesA > aOwesB) {
          debts[b][a] = Math.round((bOwesA - aOwesB) * 100) / 100;
          delete debts[a][b];
        } else {
          delete debts[a][b];
          delete debts[b][a];
        }
      }
    }
  }

  const result = [];
  for (const debtorId of Object.keys(debts)) {
    for (const creditorId of Object.keys(debts[debtorId])) {
      const amount = debts[debtorId][creditorId];
      if (amount > 0) {
        result.push({
          debtor: users[debtorId],
          creditor: users[creditorId],
          amount,
        });
      }
    }
  }

  return result.sort((a, b) => b.amount - a.amount);
}

function calculateMemberNetBalances(groupId, balances, userId) {
  let net = 0;
  for (const b of balances) {
    if (b.creditor.sys_id === userId) net = Math.round((net + b.amount) * 100) / 100;
    if (b.debtor.sys_id === userId) net = Math.round((net - b.amount) * 100) / 100;
  }
  return net;
}

module.exports = { calculateGroupBalances, calculateMemberNetBalances };
