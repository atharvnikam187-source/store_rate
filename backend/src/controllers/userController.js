const bcrypt = require('bcryptjs');
const { pool } = require('../config/db');
const { asyncHandler } = require('../middleware/errorHandler');

const SORTABLE = { name: 'u.name', email: 'u.email', address: 'u.address', role: 'u.role' };

/**
 * GET /api/users  (ADMIN only)
 * Filters: name, email, address, role   Sorting: any column above
 * A Store Owner row also carries the average rating of the store they own.
 */
exports.listUsers = asyncHandler(async (req, res) => {
  const { name, email, address, role, sortBy = 'name', order = 'asc' } = req.query;

  const where = [];
  const params = [];
  if (name) { where.push('u.name LIKE ?'); params.push(`%${name}%`); }
  if (email) { where.push('u.email LIKE ?'); params.push(`%${email}%`); }
  if (address) { where.push('u.address LIKE ?'); params.push(`%${address}%`); }
  if (role) { where.push('u.role = ?'); params.push(role); }

  const column = SORTABLE[sortBy] || SORTABLE.name;
  const direction = String(order).toLowerCase() === 'desc' ? 'DESC' : 'ASC';

  const [rows] = await pool.query(
    `SELECT u.id, u.name, u.email, u.address, u.role,
            ROUND(AVG(r.rating), 2) AS owner_rating,
            COUNT(r.id)             AS owner_rating_count
       FROM users u
       LEFT JOIN stores  s ON s.owner_id = u.id
       LEFT JOIN ratings r ON r.store_id = s.id
       ${where.length ? `WHERE ${where.join(' AND ')}` : ''}
      GROUP BY u.id
      ORDER BY ${column} ${direction}`,
    params
  );

  res.json({ users: rows });
});

/** GET /api/users/:id  (ADMIN only) - full detail of one user. */
exports.getUser = asyncHandler(async (req, res) => {
  const [rows] = await pool.query(
    `SELECT u.id, u.name, u.email, u.address, u.role,
            ROUND(AVG(r.rating), 2) AS owner_rating,
            COUNT(r.id)             AS owner_rating_count
       FROM users u
       LEFT JOIN stores  s ON s.owner_id = u.id
       LEFT JOIN ratings r ON r.store_id = s.id
      WHERE u.id = ?
      GROUP BY u.id`,
    [req.params.id]
  );

  if (!rows.length) return res.status(404).json({ message: 'User not found.' });
  res.json({ user: rows[0] });
});

/** POST /api/users  (ADMIN only) - create a normal user, admin or store owner. */
exports.createUser = asyncHandler(async (req, res) => {
  const { name, email, password, address, role = 'USER' } = req.body;

  const [existing] = await pool.query('SELECT id FROM users WHERE email = ?', [email]);
  if (existing.length) {
    return res.status(409).json({ message: 'That email is already registered.' });
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const [result] = await pool.query(
    'INSERT INTO users (name, email, password_hash, address, role) VALUES (?, ?, ?, ?, ?)',
    [name, email, passwordHash, address || null, role]
  );

  res.status(201).json({
    user: { id: result.insertId, name, email, address, role },
  });
});

/** GET /api/users/owners  (ADMIN only) - dropdown source when creating a store. */
exports.listOwners = asyncHandler(async (req, res) => {
  const [rows] = await pool.query(
    `SELECT id, name, email FROM users WHERE role = 'OWNER' ORDER BY name ASC`
  );
  res.json({ owners: rows });
});
