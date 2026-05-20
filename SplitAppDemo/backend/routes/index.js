const express = require('express');
const usersRouter = require('./users');
const groupsRouter = require('./groups');
const expensesRouter = require('./expenses');
const balancesRouter = require('./balances');
const settlementsRouter = require('./settlements');

const router = express.Router();

router.use('/users', usersRouter);
router.use('/groups', groupsRouter);
router.use('/groups/:id/expenses', expensesRouter);
router.use('/groups/:id/settlements', settlementsRouter);
router.use('/', balancesRouter);

module.exports = router;
