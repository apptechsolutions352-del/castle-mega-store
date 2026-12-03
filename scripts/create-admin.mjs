import bcrypt from 'bcryptjs';
import { createPool } from './_db.js';
import { prompt, promptSecret } from './_prompt.js';

const email = (process.argv[2] || await prompt('Admin email: ')).trim().toLowerCase();
if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error('Enter a valid admin email address.');

const password = await promptSecret('Admin password (input is hidden): ');
const confirmation = await promptSecret('Confirm password: ');
if (password !== confirmation) throw new Error('Passwords do not match.');
if (password.length < 14) throw new Error('Use a unique admin password of at least 14 characters; 20 or more is recommended.');
if (new TextEncoder().encode(password).length > 72) throw new Error('Admin passwords must be no more than 72 UTF-8 bytes.');

const pool = await createPool();
try {
  const hash = await bcrypt.hash(password, 12);
  const { rows } = await pool.query(
    "INSERT INTO admins(email,password_hash,role) VALUES($1,$2,'admin') ON CONFLICT(email) DO NOTHING RETURNING email",
    [email, hash]
  );
  if (!rows[0]) throw new Error('An admin with this email already exists. No account or password was changed.');
  console.log(`Admin account created for ${rows[0].email}`);
} finally { await pool.end(); }
