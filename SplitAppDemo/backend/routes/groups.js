const express = require('express');
const { v4: uuidv4 } = require('uuid');
const { groups, members, expenses, users } = require('../data/seed');

const router = express.Router();

function getMembership(groupId, userId) {
  return members.find((m) => m.group_id === groupId && m.member_id === userId);
}

function requireMember(req, res, groupId) {
  const membership = getMembership(groupId, req.currentUser.sys_id);
  if (!membership) {
    res.status(403).json({ error: { code: 'FORBIDDEN', message: 'You are not a member of this group' } });
    return null;
  }
  return membership;
}

router.get('/', (req, res, next) => {
  try {
    const userId = req.currentUser.sys_id;
    const includeArchived = req.query.include_archived === 'true';
    const userGroupIds = members.filter((m) => m.member_id === userId).map((m) => m.group_id);

    const result = userGroupIds.map((gid) => {
      const group = groups[gid];
      if (!group) return null;
      if (!includeArchived && group.status === 'archived') return null;
      const memberCount = members.filter((m) => m.group_id === gid).length;
      const expenseCount = expenses.filter((e) => e.group_id === gid).length;
      return { ...group, member_count: memberCount, expense_count: expenseCount };
    }).filter(Boolean);

    res.json({ data: result });
  } catch (err) {
    next(err);
  }
});

router.post('/', (req, res, next) => {
  try {
    const { name, description = '', currency = 'USD' } = req.body;
    if (!name) {
      return res.status(400).json({ error: { code: 'VALIDATION_ERROR', message: 'name is required' } });
    }

    const now = new Date().toISOString();
    const groupId = `g_${uuidv4()}`;
    const group = {
      sys_id: groupId,
      name,
      description,
      currency,
      status: 'active',
      created_by: req.currentUser.sys_id,
      created_at: now,
      updated_at: now,
    };
    groups[groupId] = group;

    const membership = {
      sys_id: `m_${uuidv4()}`,
      group_id: groupId,
      member_id: req.currentUser.sys_id,
      role: 'admin',
      joined_at: now,
    };
    members.push(membership);

    res.status(201).json({ data: group });
  } catch (err) {
    next(err);
  }
});

router.get('/:id', (req, res, next) => {
  try {
    const { id } = req.params;
    const group = groups[id];
    if (!group) {
      return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Group not found' } });
    }

    const membership = requireMember(req, res, id);
    if (!membership) return;

    const groupMembers = members
      .filter((m) => m.group_id === id)
      .map((m) => ({ ...m, user: users[m.member_id] }));

    res.json({ data: { ...group, members: groupMembers } });
  } catch (err) {
    next(err);
  }
});

router.put('/:id', (req, res, next) => {
  try {
    const { id } = req.params;
    const group = groups[id];
    if (!group) {
      return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Group not found' } });
    }

    const membership = requireMember(req, res, id);
    if (!membership) return;

    if (membership.role !== 'admin') {
      return res.status(403).json({ error: { code: 'FORBIDDEN', message: 'Only admins can update the group' } });
    }

    const { name, description, status } = req.body;
    if (name !== undefined) group.name = name;
    if (description !== undefined) group.description = description;
    if (status !== undefined) group.status = status;
    group.updated_at = new Date().toISOString();

    res.json({ data: group });
  } catch (err) {
    next(err);
  }
});

router.get('/:id/members', (req, res, next) => {
  try {
    const { id } = req.params;
    if (!groups[id]) {
      return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Group not found' } });
    }

    const membership = requireMember(req, res, id);
    if (!membership) return;

    const groupMembers = members
      .filter((m) => m.group_id === id)
      .map((m) => ({ ...m, user: users[m.member_id] }));

    res.json({ data: groupMembers });
  } catch (err) {
    next(err);
  }
});

router.post('/:id/members', (req, res, next) => {
  try {
    const { id } = req.params;
    if (!groups[id]) {
      return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Group not found' } });
    }

    const membership = requireMember(req, res, id);
    if (!membership) return;

    if (membership.role !== 'admin') {
      return res.status(403).json({ error: { code: 'FORBIDDEN', message: 'Only admins can add members' } });
    }

    const { member_id, role = 'member' } = req.body;
    if (!member_id) {
      return res.status(400).json({ error: { code: 'VALIDATION_ERROR', message: 'member_id is required' } });
    }
    if (!users[member_id]) {
      return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'User not found' } });
    }
    if (getMembership(id, member_id)) {
      return res.status(409).json({ error: { code: 'CONFLICT', message: 'User is already a member of this group' } });
    }

    const newMember = {
      sys_id: `m_${uuidv4()}`,
      group_id: id,
      member_id,
      role,
      joined_at: new Date().toISOString(),
    };
    members.push(newMember);

    res.status(201).json({ data: { ...newMember, user: users[member_id] } });
  } catch (err) {
    next(err);
  }
});

router.delete('/:id', (req, res, next) => {
  try {
    const { id } = req.params;
    const group = groups[id];
    if (!group) {
      return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Group not found' } });
    }

    const membership = requireMember(req, res, id);
    if (!membership) return;

    if (membership.role !== 'admin') {
      return res.status(403).json({ error: { code: 'FORBIDDEN', message: 'Only admins can delete a group' } });
    }

    delete groups[id];
    const idx = members.findIndex((m) => m.group_id === id);
    while (idx !== -1) {
      members.splice(idx, 1);
      const next = members.findIndex((m) => m.group_id === id);
      if (next === -1) break;
    }

    res.json({ data: { message: 'Group deleted successfully' } });
  } catch (err) {
    next(err);
  }
});

router.delete('/:id/members/:uid', (req, res, next) => {
  try {
    const { id, uid } = req.params;
    if (!groups[id]) {
      return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Group not found' } });
    }

    const membership = requireMember(req, res, id);
    if (!membership) return;

    if (membership.role !== 'admin') {
      return res.status(403).json({ error: { code: 'FORBIDDEN', message: 'Only admins can remove members' } });
    }

    const targetIndex = members.findIndex((m) => m.group_id === id && m.member_id === uid);
    if (targetIndex === -1) {
      return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Member not found in this group' } });
    }

    members.splice(targetIndex, 1);
    res.json({ data: { message: 'Member removed successfully' } });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
