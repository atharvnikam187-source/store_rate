const jwt = require('jsonwebtoken');
const { pool } = require('../config/db');

const ROLES = { ADMIN: 'ADMIN', USER: 'USER', OWNER: 'OWNER' };

function signToken(user) {
  return jwt.sign(
    { id: user.id, role: user.role, email: user.email },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
}

/** Verifies the Bearer token and re-loads the user from the DB. */
async function authenticate(req, res, next) {
  try {
    const header = req.headers.authorization || '';
    if (!header.startsWith('Bearer ')) {
      return res.status(401).json({ message: 'You are not logged in.' });
    }

    const payload = jwt.verify(header.slice(7), process.env.JWT_SECRET);

    // Re-reading the user means a deleted or role-changed account
    // loses access immediately instead of waiting for token expiry.
    const [rows] = await pool.query(
      'SELECT id, name, email, address, role FROM users WHERE id = ? LIMIT 1',
      [payload.id]
    );
    if (!rows.length) {
      return res.status(401).json({ message: 'This account no longer exists.' });
    }

    req.user = rows[0];
    next();
  } catch (err) {
    return res.status(401).json({ message: 'Session expired. Please log in again.' });
  }
}

/** Route guard: authorize('ADMIN') or authorize('ADMIN', 'OWNER'). */
function authorize(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res
        .status(403)
        .json({ message: 'You do not have permission to do that.' });
    }
    next();
  };
}

module.exports = { ROLES, signToken, authenticate, authorize };
