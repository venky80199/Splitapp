const express = require('express');
const { users } = require('../data/seed');

const router = express.Router();

router.get('/me', (req, res) => {
  res.json({ data: req.currentUser });
});

router.get('/', (req, res) => {
  res.json({ data: Object.values(users) });
});

module.exports = router;
