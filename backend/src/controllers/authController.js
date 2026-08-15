const bcrypt = require('bcryptjs');
const { pool } = require('../config/db');
const { signToken } = require('../middleware/auth');
const { asyncHandler } = require('../middleware/errorHandler');

const SALT_ROUNDS = 10;

const publicUser = (u) => ({
  id: u.id,
  name: u.name,
  email: u.email,
  address: u.address,
  role: u.role,
});

/** POST /api/auth/register - public signup, always creates a Normal User. */
exports.register = asyncHandler(async (req, res) => {
  const { name, email, address, password } = req.body;

  const [existing] = await pool.query('SELECT id FROM users WHERE email = ?', [email]);
  if (existing.length) {
    return res.status(409).json({ message: 'That email is already registered.' });
  }

  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
  const [result] = await pool.query(
    'INSERT INTO users (name, email, password_hash, address, role) VALUES (?, ?, ?, ?, ?)',
    [name, email, passwordHash, address || null, 'USER']
  );

  const user = { id: result.insertId, name, email, address, role: 'USER' };
  res.status(201).json({ token: signToken(user), user: publicUser(user) });
});

/** POST /api/auth/login - single login endpoint for all three roles. */
exports.login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const [rows] = await pool.query('SELECT * FROM users WHERE email = ? LIMIT 1', [email]);
  const user = rows[0];

  // Same message for "no such user" and "wrong password" so an attacker
  // cannot use the login form to discover which emails exist.
  if (!user || !(await bcrypt.compare(password, user.password_hash))) {
    return res.status(401).json({ message: 'Incorrect email or password.' });
  }

  res.json({ token: signToken(user), user: publicUser(user) });
});

/** GET /api/auth/me - who am I (used to restore a session on refresh). */
exports.me = asyncHandler(async (req, res) => {
  res.json({ user: publicUser(req.user) });
});

/** PATCH /api/auth/password - any logged-in user updates their own password. */
exports.updatePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;

  const [rows] = await pool.query('SELECT password_hash FROM users WHERE id = ?', [
    req.user.id,
  ]);
  const ok = await bcrypt.compare(currentPassword, rows[0].password_hash);
  if (!ok) {
    return res.status(400).json({ message: 'Your current password is incorrect.' });
  }

  const hash = await bcrypt.hash(newPassword, SALT_ROUNDS);
  await pool.query('UPDATE users SET password_hash = ? WHERE id = ?', [hash, req.user.id]);

  res.json({ message: 'Password updated successfully.' });
});
