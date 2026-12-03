import { Router } from 'express';
import { pool } from '../db/pool.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { buildOrderClause, validateRating } from '../utils/validators.js';

const router = Router();
router.use(authenticate);

router.get('/', async (req, res, next) => {
  try {
    const { name, address, search, sortBy, sortOrder } = req.query;
    const values = [req.user.id];
    const conditions = [];

    if (search?.trim()) {
      values.push(`%${search.trim()}%`);
      conditions.push(`(s.name ILIKE $${values.length} OR s.address ILIKE $${values.length})`);
    }
    if (name?.trim()) {
      values.push(`%${name.trim()}%`);
      conditions.push(`s.name ILIKE $${values.length}`);
    }
    if (address?.trim()) {
      values.push(`%${address.trim()}%`);
      conditions.push(`s.address ILIKE $${values.length}`);
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
    const orderClause = buildOrderClause(
      sortBy,
      sortOrder,
      {
        name: 's.name',
        address: 's.address',
        overall_rating: 'COALESCE(AVG(all_r.rating), 0)',
        user_rating: 'COALESCE(ur.rating, 0)',
        created_at: 's.created_at',
      },
      's.name'
    );

    const query = `
      SELECT
        s.id,
        s.name,
        s.email,
        s.address,
        COALESCE(ROUND(AVG(all_r.rating), 2)::float, 0) AS overall_rating,
        COUNT(all_r.id)::int AS rating_count,
        ur.rating AS user_rating
      FROM stores s
      LEFT JOIN ratings all_r ON all_r.store_id = s.id
      LEFT JOIN ratings ur ON ur.store_id = s.id AND ur.user_id = $1
      ${whereClause}
      GROUP BY s.id, ur.rating
      ORDER BY ${orderClause}
    `;

    const { rows } = await pool.query(query, values);
    return res.json({ stores: rows });
  } catch (err) {
    return next(err);
  }
});

router.post('/:id/rating', authorize('user'), async (req, res, next) => {
  try {
    const storeId = Number(req.params.id);
    const { rating } = req.body;

    const ratingError = validateRating(rating);
    if (ratingError) {
      return res.status(400).json({ message: ratingError });
    }

    const storeRes = await pool.query('SELECT id FROM stores WHERE id = $1', [storeId]);
    if (storeRes.rows.length === 0) {
      return res.status(404).json({ message: 'Store not found.' });
    }

    await pool.query(
      `INSERT INTO ratings (user_id, store_id, rating)
       VALUES ($1, $2, $3)
       ON CONFLICT (user_id, store_id)
       DO UPDATE SET rating = EXCLUDED.rating, updated_at = NOW()`,
      [req.user.id, storeId, Number(rating)]
    );

    const avgRes = await pool.query(
      `SELECT
        COALESCE(ROUND(AVG(rating), 2)::float, 0) AS overall_rating,
        COUNT(*)::int AS rating_count
       FROM ratings WHERE store_id = $1`,
      [storeId]
    );

    return res.json({
      message: 'Rating saved successfully.',
      user_rating: Number(rating),
      overall_rating: avgRes.rows[0].overall_rating,
      rating_count: avgRes.rows[0].rating_count,
    });
  } catch (err) {
    return next(err);
  }
});

export default router;
