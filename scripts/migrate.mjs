import pg from 'pg';
import { readFile } from 'node:fs/promises';
const { Pool } = pg;
if (!process.env.DATABASE_URL) throw new Error('Set DATABASE_URL to your Neon connection string.');
const pool = new Pool({ connectionString: process.env.DATABASE_URL, ssl: { rejectUnauthorized: false } });
try { for (const file of ['001_init.sql','002_add_stock.sql']) await pool.query(await readFile(new URL(`../migrations/${file}`, import.meta.url), 'utf8')); console.log('Castle Mega Store database migrations completed.'); }
finally { await pool.end(); }
