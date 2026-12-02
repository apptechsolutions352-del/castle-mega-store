import pg from 'pg';
import bcrypt from 'bcryptjs';
const { Pool } = pg;
const { DATABASE_URL, ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;
if (!DATABASE_URL || !ADMIN_EMAIL || !ADMIN_PASSWORD) throw new Error('Set DATABASE_URL, ADMIN_EMAIL and ADMIN_PASSWORD before running this script.');
if (ADMIN_PASSWORD.length < 14) throw new Error('Use an admin password of at least 14 characters.');
const pool = new Pool({ connectionString: DATABASE_URL, ssl: { rejectUnauthorized: false } });
try {
  const hash = await bcrypt.hash(ADMIN_PASSWORD, 12);
  await pool.query('INSERT INTO admins(email,password_hash) VALUES($1,$2) ON CONFLICT(email) DO UPDATE SET password_hash=EXCLUDED.password_hash', [ADMIN_EMAIL.trim().toLowerCase(), hash]);
  console.log(`Admin account configured for ${ADMIN_EMAIL.trim().toLowerCase()}`);
} finally { await pool.end(); }
