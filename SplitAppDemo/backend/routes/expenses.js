const express = require('express');
const { v4: uuidv4 } = require('uuid');
const { groups, members, expenses, shares, users } = require('../data/seed');
const { calculateShares } = require('../utils/split-calculator');

const router = express.Router({ mergeParams: true });

function getMembership(groupId, userId) {
  return members.find((m) => m.group_id === groupId && m.member_id === userId);
}

function requireGroupMember(req, res, groupId) {
  if (!groups[groupId]) {
    res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Group not found' } });
    return null;
  }
  const membership = getMembership(groupId, req.currentUser.sys_id);
  if (!membership) {
    res.status(403).json({ error: { code: 'FORBIDDEN', message: 'You are not a member of this group' } });
    return null;
  }
  return membership;
}

router.get('/', (req, res, next) => {
  try {
    const { id } = req.params;
    const membership = requireGroupMember(req, res, id);
    if (!membership) return;

    const groupExpenses = expenses.filter((e) => e.group_id === id).map((expense) => {
      const expenseShares = shares.filter((s) => s.expense_id === expense.sys_id);
      const totalSettled = expenseShares.reduce((acc, s) => acc + s.settled_amount, 0);
      const isFullySettled = expenseShares.every((s) => s.status === 'settled');
      return {
        ...expense,
        payer: users[expense.payer_id],
        shares_summary: {
          total_shares: expenseShares.length,
          settled_count: expenseShares.filter((s) => s.status === 'settled').length,
          total_settled: Math.round(totalSettled * 100) / 100,
          is_fully_settled: isFullySettled,
        },
      };
    });

    res.json({ data: groupExpenses });
  } catch (err) {
    next(err);
  }
});

router.post('/', (req, res, next) => {
  try {
    const { id } = req.params;
    const membership = requireGroupMember(req, res, id);
    if (!membership) return;

    const { description, amount, date, payer_id, split_type = 'equal', category = '', notes = '', shares: inputShares } = req.body;

    if (!description) return res.status(400).json({ error: { code: 'VALIDATION_ERROR', message: 'description is required' } });
    if (amount == null || isNaN(amount) || amount <= 0) return res.status(400).json({ error: { code: 'VALIDATION_ERROR', message: 'amount must be a positive number' } });
    if (!date) return res.status(400).json({ error: { code: 'VALIDATION_ERROR', message: 'date is required' } });
    if (!payer_id) return res.status(400).json({ error: { code: 'VALIDATION_ERROR', message: 'payer_id is required' } });
    if (!getMembership(id, payer_id)) return res.status(400).json({ error: { code: 'VALIDATION_ERROR', message: 'payer must be a member of the group' } });

    const groupMemberIds = members.filter((m) => m.group_id === id).map((m) => m.member_id);

    const now = new Date().toISOString();
    const expenseId = `e_${uuidv4()}`;
    const expense = {
      sys_id: expenseId,
      group_id: id,
      description,
      amount: parseFloat(amount),
      date,
      payer_id,
      split_type,
      category,
      notes,
      created_at: now,
      updated_at: now,
    };

    let calculatedShares;
    try {
      calculatedShares = calculateShares({ amount: expense.amount, split_type, shares: inputShares }, groupMemberIds);
    } catch (calcErr) {
      return res.status(400).json({ error: { code: 'VALIDATION_ERROR', message: calcErr.message } });
    }

    const newShares = calculatedShares.map(({ member_id, amount: shareAmount }) => ({
      sys_id: `s_${uuidv4()}`,
      expense_id: expenseId,
      member_id,
      amount: shareAmount,
      settled_amount: member_id === payer_id ? shareAmount : 0,
      status: member_id === payer_id ? 'settled' : 'unsettled',
    }));

    expenses.push(expense);
    shares.push(...newShares);

    res.status(201).json({ data: { ...expense, payer: users[payer_id], shares: newShares } });
  } catch (err) {
    next(err);
  }
});

router.get('/:expId', (req, res, next) => {
  try {
    const { id, expId } = req.params;
    const membership = requireGroupMember(req, res, id);
    if (!membership) return;

    const expense = expenses.find((e) => e.sys_id === expId && e.group_id === id);
    if (!expense) {
      return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Expense not found' } });
    }

    const expenseShares = shares.filter((s) => s.expense_id === expId).map((s) => ({ ...s, user: users[s.member_id] }));

    res.json({ data: { ...expense, payer: users[expense.payer_id], shares: expenseShares } });
  } catch (err) {
    next(err);
  }
});

router.put('/:expId', (req, res, next) => {
  try {
    const { id, expId } = req.params;
    const membership = requireGroupMember(req, res, id);
    if (!membership) return;

    const expenseIndex = expenses.findIndex((e) => e.sys_id === expId && e.group_id === id);
    if (expenseIndex === -1) {
      return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Expense not found' } });
    }

    const expense = expenses[expenseIndex];
    const isPayerOrAdmin = expense.payer_id === req.currentUser.sys_id || membership.role === 'admin';
    if (!isPayerOrAdmin) {
      return res.status(403).json({ error: { code: 'FORBIDDEN', message: 'Only the payer or an admin can update this expense' } });
    }

    const expenseShares = shares.filter((s) => s.expense_id === expId);
    const hasSettledShare = expenseShares.some((s) => s.status === 'settled' && s.member_id !== expense.payer_id);
    if (hasSettledShare) {
      return res.status(409).json({ error: { code: 'CONFLICT', message: 'Cannot update expense with settled shares' } });
    }

    const { description, amount, date, payer_id, split_type, category, notes } = req.body;
    if (description !== undefined) expense.description = description;
    if (amount !== undefined) expense.amount = parseFloat(amount);
    if (date !== undefined) expense.date = date;
    if (payer_id !== undefined) expense.payer_id = payer_id;
    if (split_type !== undefined) expense.split_type = split_type;
    if (category !== undefined) expense.category = category;
    if (notes !== undefined) expense.notes = notes;
    expense.updated_at = new Date().toISOString();

    res.json({ data: { ...expense, payer: users[expense.payer_id] } });
  } catch (err) {
    next(err);
  }
});

router.delete('/:expId', (req, res, next) => {
  try {
    const { id, expId } = req.params;
    const membership = requireGroupMember(req, res, id);
    if (!membership) return;

    const expenseIndex = expenses.findIndex((e) => e.sys_id === expId && e.group_id === id);
    if (expenseIndex === -1) {
      return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Expense not found' } });
    }

    const expense = expenses[expenseIndex];
    const isPayerOrAdmin = expense.payer_id === req.currentUser.sys_id || membership.role === 'admin';
    if (!isPayerOrAdmin) {
      return res.status(403).json({ error: { code: 'FORBIDDEN', message: 'Only the payer or an admin can delete this expense' } });
    }

    const expenseShares = shares.filter((s) => s.expense_id === expId);
    const hasSettledShare = expenseShares.some((s) => s.status === 'settled' && s.member_id !== expense.payer_id);
    if (hasSettledShare) {
      return res.status(409).json({ error: { code: 'CONFLICT', message: 'Cannot delete expense with settled shares' } });
    }

    expenses.splice(expenseIndex, 1);
    const shareIndicesToRemove = [];
    for (let i = shares.length - 1; i >= 0; i--) {
      if (shares[i].expense_id === expId) shareIndicesToRemove.push(i);
    }
    shareIndicesToRemove.forEach((i) => shares.splice(i, 1));

    res.json({ data: { message: 'Expense deleted successfully' } });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
