import bcrypt from 'bcryptjs';
import { pool, initDatabase } from './pool.js';

async function seed() {
  await initDatabase();

  const passwordHash = await bcrypt.hash('Admin@1234', 10);
  const userHash = await bcrypt.hash('User@1234', 10);
  const ownerHash = await bcrypt.hash('Owner@1234', 10);

  const users = [
    {
      name: 'System Administrator Primary',
      email: 'admin@roxiler.com',
      passwordHash,
      address: '100 Corporate Plaza, Suite 500, San Francisco, CA',
      role: 'admin',
    },
    {
      name: 'Alexandria Johnson Store Owner',
      email: 'owner1@roxiler.com',
      passwordHash: ownerHash,
      address: '245 Market Street, Downtown, San Francisco, CA',
      role: 'owner',
    },
    {
      name: 'Benjamin Franklin Store Owner',
      email: 'owner2@roxiler.com',
      passwordHash: ownerHash,
      address: '890 Oak Avenue, Westside District, Austin, TX',
      role: 'owner',
    },
    {
      name: 'Catherine Elizabeth Normal User',
      email: 'user1@roxiler.com',
      passwordHash: userHash,
      address: '42 Maple Drive, Springfield, IL',
      role: 'user',
    },
    {
      name: 'Daniel Christopher Normal User',
      email: 'user2@roxiler.com',
      passwordHash: userHash,
      address: '718 Pinecrest Lane, Seattle, WA',
      role: 'user',
    },
  ];

  const userIds = {};
  for (const u of users) {
    const { rows } = await pool.query(
      `INSERT INTO users (name, email, password_hash, address, role)
       VALUES ($1, $2, $3, $4, $5)
       ON CONFLICT (email) DO UPDATE SET name = EXCLUDED.name
       RETURNING id, email`,
      [u.name, u.email, u.passwordHash, u.address, u.role]
    );
    userIds[rows[0].email] = rows[0].id;
  }

  const stores = [
    {
      name: 'Fresh Harvest Organic Grocers',
      email: 'contact@freshharvest.com',
      address: '245 Market Street, Downtown, San Francisco, CA',
      ownerId: userIds['owner1@roxiler.com'],
    },
    {
      name: 'Urban Tech Electronics Hub',
      email: 'hello@urbantechhub.com',
      address: '890 Oak Avenue, Westside District, Austin, TX',
      ownerId: userIds['owner2@roxiler.com'],
    },
    {
      name: 'Golden Crust Artisan Bakery',
      email: 'orders@goldencrust.com',
      address: '152 Baker Street, Midtown, Chicago, IL',
      ownerId: null,
    },
  ];

  const storeIds = {};
  for (const s of stores) {
    const { rows } = await pool.query(
      `INSERT INTO stores (name, email, address, owner_id)
       VALUES ($1, $2, $3, $4)
       ON CONFLICT (email) DO UPDATE SET name = EXCLUDED.name
       RETURNING id, email`,
      [s.name, s.email, s.address, s.ownerId]
    );
    storeIds[rows[0].email] = rows[0].id;
  }

  const sampleRatings = [
    { user: 'user1@roxiler.com', store: 'contact@freshharvest.com', rating: 5 },
    { user: 'user2@roxiler.com', store: 'contact@freshharvest.com', rating: 4 },
    { user: 'user1@roxiler.com', store: 'hello@urbantechhub.com', rating: 4 },
    { user: 'user2@roxiler.com', store: 'orders@goldencrust.com', rating: 5 },
  ];

  for (const r of sampleRatings) {
    await pool.query(
      `INSERT INTO ratings (user_id, store_id, rating)
       VALUES ($1, $2, $3)
       ON CONFLICT (user_id, store_id) DO NOTHING`,
      [userIds[r.user], storeIds[r.store], r.rating]
    );
  }

  console.log('Database seeded successfully.');
  await pool.end();
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
