const express = require('express');
const { groups, members, expenses, shares, users } = require('../data/seed');
const { calculateGroupBalances, calculateMemberNetBalances } = require('../utils/balance-calculator');

const router = express.Router({ mergeParams: true });

function getMembership(groupId, userId) {
  return members.find((m) => m.group_id === groupId && m.member_id === userId);
}

router.get('/groups/:id/balances', (req, res, next) => {
  try {
    const { id } = req.params;
    if (!groups[id]) {
      return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Group not found' } });
    }
    if (!getMembership(id, req.currentUser.sys_id)) {
      return res.status(403).json({ error: { code: 'FORBIDDEN', message: 'You are not a member of this group' } });
    }

    const balances = calculateGroupBalances(id, expenses, shares, users, members);
    const memberNetBalances = members
      .filter((m) => m.group_id === id)
      .map((m) => ({
        user: users[m.member_id],
        role: m.role,
        net_balance: calculateMemberNetBalances(id, balances, m.member_id),
      }));

    res.json({ data: { balances, member_net_balances: memberNetBalances } });
  } catch (err) {
    next(err);
  }
});

router.get('/dashboard/balances', (req, res, next) => {
  try {
    const userId = req.currentUser.sys_id;
    const userGroupIds = members.filter((m) => m.member_id === userId).map((m) => m.group_id);

    let totalOwed = 0;
    let totalOwes = 0;
    const groupSummaries = [];

    for (const gid of userGroupIds) {
      const group = groups[gid];
      if (!group) continue;

      const balances = calculateGroupBalances(gid, expenses, shares, users, members);
      const net = calculateMemberNetBalances(gid, balances, userId);

      if (net > 0) totalOwed = Math.round((totalOwed + net) * 100) / 100;
      if (net < 0) totalOwes = Math.round((totalOwes + Math.abs(net)) * 100) / 100;

      const owedToUser = balances.filter((b) => b.creditor.sys_id === userId);
      const owedByUser = balances.filter((b) => b.debtor.sys_id === userId);

      groupSummaries.push({
        group,
        net_balance: net,
        owed_to_you: owedToUser,
        you_owe: owedByUser,
      });
    }

    res.json({
      data: {
        user: req.currentUser,
        total_owed: totalOwed,
        total_owes: totalOwes,
        net: Math.round((totalOwed - totalOwes) * 100) / 100,
        groups: groupSummaries,
      },
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
