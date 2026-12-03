import { Router } from 'express';
import { pool } from '../db/pool.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { buildOrderClause } from '../utils/validators.js';

const router = Router();
router.use(authenticate, authorize('owner'));

router.get('/dashboard', async (req, res, next) => {
  try {
    const { sortBy, sortOrder } = req.query;
    const storeRes = await pool.query(
      `SELECT
        s.id,
        s.name,
        s.email,
        s.address,
        COALESCE(ROUND(AVG(r.rating), 2)::float, 0) AS average_rating,
        COUNT(r.id)::int AS total_ratings
       FROM stores s
       LEFT JOIN ratings r ON r.store_id = s.id
       WHERE s.owner_id = $1
       GROUP BY s.id`,
      [req.user.id]
    );

    if (storeRes.rows.length === 0) {
      return res.json({ stores: [], raters: [] });
    }

    const storeIds = storeRes.rows.map((s) => s.id);
    const orderClause = buildOrderClause(
      sortBy,
      sortOrder,
      {
        name: 'u.name',
        email: 'u.email',
        rating: 'r.rating',
        store_name: 's.name',
        updated_at: 'r.updated_at',
      },
      'r.updated_at'
    );

    const ratersRes = await pool.query(
      `SELECT
        r.id,
        u.id AS user_id,
        u.name,
        u.email,
        u.address,
        s.name AS store_name,
        r.rating,
        r.created_at,
        r.updated_at
       FROM ratings r
       JOIN users u ON u.id = r.user_id
       JOIN stores s ON s.id = r.store_id
       WHERE r.store_id = ANY($1::int[])
       ORDER BY ${orderClause}`,
      [storeIds]
    );

    return res.json({
      stores: storeRes.rows,
      raters: ratersRes.rows,
    });
  } catch (err) {
    return next(err);
  }
});

export default router;
