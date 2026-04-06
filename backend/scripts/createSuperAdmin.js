import bcrypt from 'bcryptjs';
import pg from 'pg';
import dotenv from 'dotenv';
dotenv.config();

const { Pool } = pg;
const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT) || 5433,
  database: process.env.DB_NAME || 'gymtrainer_db',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'admin123',
});

const email = 'superadmin@gymtrainer.com';
const password = 'D4n3r&2026*.';

const hash = await bcrypt.hash(password, 10);
await pool.query(
  `INSERT INTO users (name, email, password, role)
   VALUES ('Super Admin', $1, $2, 'superadmin')
   ON CONFLICT (email) DO UPDATE SET password = $2`,
  [email, hash]
);
console.log(`✅ SuperAdmin creado: ${email} / ${password}`);
await pool.end();
