const { pool } = require('../config/db');
const { asyncHandler } = require('../middleware/errorHandler');

/**
 * PUT /api/ratings/:storeId   (USER only)
 *
 * Submit *or* modify a rating. Because (user_id, store_id) is UNIQUE,
 * a single INSERT ... ON DUPLICATE KEY UPDATE handles both cases
 * atomically - no "check then write" race condition.
 */
exports.upsertRating = asyncHandler(async (req, res) => {
  const { rating } = req.body;
  const storeId = req.params.storeId;

  const [store] = await pool.query('SELECT id FROM stores WHERE id = ?', [storeId]);
  if (!store.length) return res.status(404).json({ message: 'Store not found.' });

  await pool.query(
    `INSERT INTO ratings (user_id, store_id, rating)
     VALUES (?, ?, ?)
     ON DUPLICATE KEY UPDATE rating = VALUES(rating)`,
    [req.user.id, storeId, rating]
  );

  const [[fresh]] = await pool.query(
    `SELECT ROUND(AVG(rating), 2) AS average_rating, COUNT(*) AS total_ratings
       FROM ratings WHERE store_id = ?`,
    [storeId]
  );

  res.json({
    message: 'Thanks! Your rating has been saved.',
    storeId: Number(storeId),
    myRating: rating,
    ...fresh,
  });
});

/** DELETE /api/ratings/:storeId  (USER only) - remove my rating. */
exports.deleteRating = asyncHandler(async (req, res) => {
  await pool.query('DELETE FROM ratings WHERE user_id = ? AND store_id = ?', [
    req.user.id,
    req.params.storeId,
  ]);
  res.json({ message: 'Your rating has been removed.' });
});
