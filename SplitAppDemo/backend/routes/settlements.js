const express = require('express');
const { v4: uuidv4 } = require('uuid');
const { groups, members, expenses, shares, settlements, users } = require('../data/seed');
const { calculateGroupBalances, calculateMemberNetBalances } = require('../utils/balance-calculator');

const router = express.Router({ mergeParams: true });

function getMembership(groupId, userId) {
  return members.find((m) => m.group_id === groupId && m.member_id === userId);
}

router.get('/', (req, res, next) => {
  try {
    const { id } = req.params;
    if (!groups[id]) {
      return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Group not found' } });
    }
    if (!getMembership(id, req.currentUser.sys_id)) {
      return res.status(403).json({ error: { code: 'FORBIDDEN', message: 'You are not a member of this group' } });
    }

    const groupSettlements = settlements
      .filter((s) => s.group_id === id)
      .map((s) => ({ ...s, payer: users[s.payer_id], payee: users[s.payee_id] }));

    res.json({ data: groupSettlements });
  } catch (err) {
    next(err);
  }
});

router.post('/', (req, res, next) => {
  try {
    const { id } = req.params;
    if (!groups[id]) {
      return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Group not found' } });
    }
    if (!getMembership(id, req.currentUser.sys_id)) {
      return res.status(403).json({ error: { code: 'FORBIDDEN', message: 'You are not a member of this group' } });
    }

    const { payer_id, payee_id, amount, date, payment_method = '', notes = '' } = req.body;

    if (!payer_id) return res.status(400).json({ error: { code: 'VALIDATION_ERROR', message: 'payer_id is required' } });
    if (!payee_id) return res.status(400).json({ error: { code: 'VALIDATION_ERROR', message: 'payee_id is required' } });
    if (amount == null || isNaN(amount) || amount <= 0) return res.status(400).json({ error: { code: 'VALIDATION_ERROR', message: 'amount must be a positive number' } });
    if (!date) return res.status(400).json({ error: { code: 'VALIDATION_ERROR', message: 'date is required' } });
    if (payer_id === payee_id) return res.status(400).json({ error: { code: 'VALIDATION_ERROR', message: 'payer and payee cannot be the same person' } });
    if (!getMembership(id, payer_id)) return res.status(400).json({ error: { code: 'VALIDATION_ERROR', message: 'payer must be a member of the group' } });
    if (!getMembership(id, payee_id)) return res.status(400).json({ error: { code: 'VALIDATION_ERROR', message: 'payee must be a member of the group' } });

    const settleAmount = parseFloat(amount);

    const groupExpenses = expenses.filter((e) => e.group_id === id);
    const expenseMap = Object.fromEntries(groupExpenses.map((e) => [e.sys_id, e]));

    const pendingShares = shares
      .filter((s) => {
        const expense = expenseMap[s.expense_id];
        return (
          expense &&
          s.member_id === payer_id &&
          expense.payer_id === payee_id &&
          (s.status === 'unsettled' || s.status === 'partial')
        );
      })
      .sort((a, b) => {
        const dateA = expenseMap[a.expense_id].date;
        const dateB = expenseMap[b.expense_id].date;
        return dateA < dateB ? -1 : dateA > dateB ? 1 : 0;
      });

    const balances = calculateGroupBalances(id, expenses, shares, users, members);
    const outstanding = balances
      .filter((b) => b.debtor.sys_id === payer_id && b.creditor.sys_id === payee_id)
      .reduce((acc, b) => acc + b.amount, 0);

    const warnings = [];
    if (settleAmount > outstanding) {
      warnings.push(`Settlement amount ($${settleAmount}) exceeds outstanding balance ($${outstanding.toFixed(2)})`);
    }

    let remaining = settleAmount;
    let settledShareCount = 0;

    for (const share of pendingShares) {
      if (remaining <= 0) break;
      const shareRemaining = Math.round((share.amount - share.settled_amount) * 100) / 100;

      if (remaining >= shareRemaining) {
        share.settled_amount = share.amount;
        share.status = 'settled';
        remaining = Math.round((remaining - shareRemaining) * 100) / 100;
        settledShareCount++;
      } else {
        share.settled_amount = Math.round((share.settled_amount + remaining) * 100) / 100;
        share.status = 'partial';
        remaining = 0;
        settledShareCount++;
      }
    }

    const now = new Date().toISOString();
    const settlement = {
      sys_id: `st_${uuidv4()}`,
      group_id: id,
      payer_id,
      payee_id,
      amount: settleAmount,
      date,
      payment_method,
      notes,
      settled_share_count: settledShareCount,
      created_at: now,
    };
    settlements.push(settlement);

    const response = {
      ...settlement,
      payer: users[payer_id],
      payee: users[payee_id],
    };
    if (warnings.length) response.warnings = warnings;

    res.status(201).json({ data: response });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
