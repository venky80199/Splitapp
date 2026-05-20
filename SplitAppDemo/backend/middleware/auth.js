const { users } = require('../data/seed');

function authMiddleware(req, res, next) {
  const userId = req.headers['x-user-id'] || req.query.userId || 'u_001';

  const user = users[userId];
  if (!user) {
    return res.status(401).json({ error: { code: 'UNAUTHORIZED', message: `User '${userId}' not found` } });
  }

  req.currentUser = user;
  next();
}

module.exports = authMiddleware;
