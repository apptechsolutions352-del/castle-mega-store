import { readFile } from 'node:fs/promises';
import { createPool } from './_db.js';

const pool = await createPool();
try { for (const file of ['001_init.sql','002_add_stock.sql','003_add_staff_role.sql','004_add_account_status.sql']) await pool.query(await readFile(new URL(`../migrations/${file}`, import.meta.url), 'utf8')); console.log('Castle Mega Store database migrations completed.'); }
finally { await pool.end(); }
