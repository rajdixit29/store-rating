require('dotenv').config();

const { Client } = require('pg');
const bcrypt = require('bcryptjs');
const { randomUUID } = require('crypto');

const client = new Client({
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5432'),
  user: process.env.DB_USERNAME || 'postgres',
  password: process.env.DB_PASSWORD,
  database: process.env.DB_DATABASE || 'store_rating',
});

async function seed() {
  await client.connect();

  const email = 'admin@example.com';

  const existing = await client.query(
    'SELECT id FROM users WHERE email = $1',
    [email]
  );

  if (existing.rows.length > 0) {
    console.log('✅ Admin already exists:', email);
    await client.end();
    return;
  }

  const password = await bcrypt.hash('Admin@123!', 12);

  await client.query(
    `INSERT INTO users
    (id, name, email, password, address, role, "createdAt", "updatedAt")
    VALUES
    ($1, $2, $3, $4, $5, $6, NOW(), NOW())`,
    [
      randomUUID(),
      'System Administrator Account',
      email,
      password,
      '1 Platform Admin Street, Tech City',
      'admin',
    ]
  );

  console.log('✅ Admin created successfully!');
  console.log('Email    : admin@example.com');
  console.log('Password : Admin@123!');

  await client.end();
}

seed().catch(async (err) => {
  console.error('❌ Seed failed:', err);
  try {
    await client.end();
  } catch {}
  process.exit(1);
});