import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { pool } from '../db/pool.js';
import { authenticate, authorize } from '../middleware/auth.js';
import {
  buildOrderClause,
  collectValidationErrors,
  validateAddress,
  validateEmail,
  validateName,
  validatePassword,
} from '../utils/validators.js';

const router = Router();
router.use(authenticate, authorize('admin'));

const ALLOWED_ROLES = ['admin', 'user', 'owner'];

router.get('/stats', async (_req, res, next) => {
  try {
    const [usersRes, storesRes, ratingsRes] = await Promise.all([
      pool.query('SELECT COUNT(*)::int AS count FROM users'),
      pool.query('SELECT COUNT(*)::int AS count FROM stores'),
      pool.query('SELECT COUNT(*)::int AS count FROM ratings'),
    ]);

    return res.json({
      totalUsers: usersRes.rows[0].count,
      totalStores: storesRes.rows[0].count,
      totalRatings: ratingsRes.rows[0].count,
    });
  } catch (err) {
    return next(err);
  }
});

router.get('/users', async (req, res, next) => {
  try {
    const { name, email, address, role, sortBy, sortOrder } = req.query;
    const conditions = [];
    const values = [];

    if (name?.trim()) {
      values.push(`%${name.trim()}%`);
      conditions.push(`u.name ILIKE $${values.length}`);
    }
    if (email?.trim()) {
      values.push(`%${email.trim()}%`);
      conditions.push(`u.email ILIKE $${values.length}`);
    }
    if (address?.trim()) {
      values.push(`%${address.trim()}%`);
      conditions.push(`u.address ILIKE $${values.length}`);
    }
    if (role?.trim() && ALLOWED_ROLES.includes(role.trim())) {
      values.push(role.trim());
      conditions.push(`u.role = $${values.length}`);
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
    const orderClause = buildOrderClause(
      sortBy,
      sortOrder,
      {
        name: 'u.name',
        email: 'u.email',
        address: 'u.address',
        role: 'u.role',
        created_at: 'u.created_at',
      },
      'u.created_at'
    );

    const query = `
      SELECT
        u.id,
        u.name,
        u.email,
        u.address,
        u.role,
        u.created_at,
        ROUND(AVG(r.rating), 2)::float AS rating
      FROM users u
      LEFT JOIN stores s ON s.owner_id = u.id
      LEFT JOIN ratings r ON r.store_id = s.id
      ${whereClause}
      GROUP BY u.id
      ORDER BY ${orderClause}
    `;

    const { rows } = await pool.query(query, values);
    return res.json({ users: rows });
  } catch (err) {
    return next(err);
  }
});

router.get('/users/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    const { rows } = await pool.query(
      `SELECT
        u.id,
        u.name,
        u.email,
        u.address,
        u.role,
        u.created_at,
        s.id AS store_id,
        s.name AS store_name,
        ROUND(AVG(r.rating), 2)::float AS rating,
        COUNT(r.id)::int AS rating_count
      FROM users u
      LEFT JOIN stores s ON s.owner_id = u.id
      LEFT JOIN ratings r ON r.store_id = s.id
      WHERE u.id = $1
      GROUP BY u.id, s.id`,
      [id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ message: 'User not found.' });
    }

    return res.json({ user: rows[0] });
  } catch (err) {
    return next(err);
  }
});

router.post('/users', async (req, res, next) => {
  try {
    const { name, email, password, address, role = 'user' } = req.body;
    const errors = collectValidationErrors({
      name: validateName(name),
      email: validateEmail(email),
      password: validatePassword(password),
      address: validateAddress(address),
      role: ALLOWED_ROLES.includes(role) ? null : 'Role must be admin, user, or owner.',
    });

    if (errors) {
      return res.status(400).json({ message: 'Validation failed.', errors });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const existing = await pool.query('SELECT id FROM users WHERE email = $1', [normalizedEmail]);
    if (existing.rows.length > 0) {
      return res.status(409).json({ message: 'A user with this email already exists.' });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const { rows } = await pool.query(
      `INSERT INTO users (name, email, password_hash, address, role)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, name, email, address, role, created_at`,
      [name.trim(), normalizedEmail, passwordHash, address.trim(), role]
    );

    return res.status(201).json({ user: rows[0] });
  } catch (err) {
    return next(err);
  }
});

router.get('/stores', async (req, res, next) => {
  try {
    const { name, email, address, sortBy, sortOrder } = req.query;
    const conditions = [];
    const values = [];

    if (name?.trim()) {
      values.push(`%${name.trim()}%`);
      conditions.push(`s.name ILIKE $${values.length}`);
    }
    if (email?.trim()) {
      values.push(`%${email.trim()}%`);
      conditions.push(`s.email ILIKE $${values.length}`);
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
        email: 's.email',
        address: 's.address',
        rating: 'COALESCE(AVG(r.rating), 0)',
        created_at: 's.created_at',
      },
      's.created_at'
    );

    const query = `
      SELECT
        s.id,
        s.name,
        s.email,
        s.address,
        s.owner_id,
        u.name AS owner_name,
        COALESCE(ROUND(AVG(r.rating), 2)::float, 0) AS rating,
        COUNT(r.id)::int AS rating_count,
        s.created_at
      FROM stores s
      LEFT JOIN users u ON u.id = s.owner_id
      LEFT JOIN ratings r ON r.store_id = s.id
      ${whereClause}
      GROUP BY s.id, u.name
      ORDER BY ${orderClause}
    `;

    const { rows } = await pool.query(query, values);
    return res.json({ stores: rows });
  } catch (err) {
    return next(err);
  }
});

router.post('/stores', async (req, res, next) => {
  try {
    const { name, email, address, ownerId } = req.body;
    const errors = collectValidationErrors({
      name: validateName(name),
      email: validateEmail(email),
      address: validateAddress(address),
    });

    if (errors) {
      return res.status(400).json({ message: 'Validation failed.', errors });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const existing = await pool.query('SELECT id FROM stores WHERE email = $1', [normalizedEmail]);
    if (existing.rows.length > 0) {
      return res.status(409).json({ message: 'A store with this email already exists.' });
    }

    let resolvedOwnerId = null;
    if (ownerId !== undefined && ownerId !== null && ownerId !== '') {
      const ownerRes = await pool.query('SELECT id, role FROM users WHERE id = $1', [ownerId]);
      if (ownerRes.rows.length === 0) {
        return res.status(404).json({ message: 'Selected store owner does not exist.' });
      }
      if (ownerRes.rows[0].role !== 'owner') {
        return res.status(400).json({ message: 'Selected user must have the Store Owner role.' });
      }
      resolvedOwnerId = ownerRes.rows[0].id;
    }

    const { rows } = await pool.query(
      `INSERT INTO stores (name, email, address, owner_id)
       VALUES ($1, $2, $3, $4)
       RETURNING id, name, email, address, owner_id, created_at`,
      [name.trim(), normalizedEmail, address.trim(), resolvedOwnerId]
    );

    return res.status(201).json({ store: rows[0] });
  } catch (err) {
    return next(err);
  }
});

export default router;
