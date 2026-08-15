const { pool } = require('../config/db');
const { asyncHandler } = require('../middleware/errorHandler');

const SORTABLE = {
  name: 's.name',
  email: 's.email',
  address: 's.address',
  rating: 'average_rating',
};

/**
 * GET /api/stores
 * Used by BOTH the admin list and the normal-user store list.
 * The logged-in user's own rating is joined in with a correlated LEFT JOIN,
 * so the frontend gets everything it needs in a single round trip.
 */
exports.listStores = asyncHandler(async (req, res) => {
  const { name, email, address, sortBy = 'name', order = 'asc' } = req.query;

  const where = [];
  const params = [req.user.id]; // first ? is the my-rating join

  if (name) { where.push('s.name LIKE ?'); params.push(`%${name}%`); }
  if (email) { where.push('s.email LIKE ?'); params.push(`%${email}%`); }
  if (address) { where.push('s.address LIKE ?'); params.push(`%${address}%`); }

  const column = SORTABLE[sortBy] || SORTABLE.name;
  const direction = String(order).toLowerCase() === 'desc' ? 'DESC' : 'ASC';

  const [rows] = await pool.query(
    `SELECT s.id, s.name, s.email, s.address, s.owner_id,
            owner.name              AS owner_name,
            ROUND(AVG(r.rating), 2) AS average_rating,
            COUNT(r.id)             AS total_ratings,
            mine.rating             AS my_rating
       FROM stores s
       LEFT JOIN ratings r     ON r.store_id = s.id
       LEFT JOIN users   owner ON owner.id   = s.owner_id
       LEFT JOIN ratings mine  ON mine.store_id = s.id AND mine.user_id = ?
       ${where.length ? `WHERE ${where.join(' AND ')}` : ''}
      GROUP BY s.id
      ORDER BY ${column} ${direction}`,
    params
  );

  res.json({ stores: rows });
});

/** POST /api/stores  (ADMIN only) */
exports.createStore = asyncHandler(async (req, res) => {
  const { name, email, address, ownerId } = req.body;

  const [existing] = await pool.query('SELECT id FROM stores WHERE email = ?', [email]);
  if (existing.length) {
    return res.status(409).json({ message: 'A store with that email already exists.' });
  }

  if (ownerId) {
    const [owner] = await pool.query(
      `SELECT id FROM users WHERE id = ? AND role = 'OWNER'`,
      [ownerId]
    );
    if (!owner.length) {
      return res.status(400).json({ message: 'Selected owner is not a Store Owner account.' });
    }
  }

  const [result] = await pool.query(
    'INSERT INTO stores (name, email, address, owner_id) VALUES (?, ?, ?, ?)',
    [name, email, address || null, ownerId || null]
  );

  res.status(201).json({
    store: { id: result.insertId, name, email, address, owner_id: ownerId || null },
  });
});

/**
 * GET /api/stores/my-store  (OWNER only)
 * The Store Owner dashboard: average rating + everyone who rated them.
 */
exports.myStore = asyncHandler(async (req, res) => {
  const [stores] = await pool.query(
    `SELECT s.id, s.name, s.email, s.address,
            ROUND(AVG(r.rating), 2) AS average_rating,
            COUNT(r.id)             AS total_ratings
       FROM stores s
       LEFT JOIN ratings r ON r.store_id = s.id
      WHERE s.owner_id = ?
      GROUP BY s.id`,
    [req.user.id]
  );

  if (!stores.length) {
    return res.status(404).json({ message: 'No store is linked to your account yet.' });
  }

  const store = stores[0];

  const [raters] = await pool.query(
    `SELECT u.id, u.name, u.email, u.address, r.rating, r.updated_at
       FROM ratings r
       JOIN users u ON u.id = r.user_id
      WHERE r.store_id = ?
      ORDER BY r.updated_at DESC`,
    [store.id]
  );

  // Rating distribution (how many 1s, 2s ... 5s) for the dashboard chart.
  const [dist] = await pool.query(
    `SELECT rating, COUNT(*) AS count
       FROM ratings WHERE store_id = ? GROUP BY rating`,
    [store.id]
  );
  const distribution = [1, 2, 3, 4, 5].map((star) => ({
    star,
    count: dist.find((d) => Number(d.rating) === star)?.count || 0,
  }));

  res.json({ store, raters, distribution });
});
