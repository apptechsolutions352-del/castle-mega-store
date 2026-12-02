import { getPool } from '../_lib/db.js';
import { json } from '../_lib/auth.js';
export async function onRequestGet({ env }) {
  try { const { rows } = await getPool(env).query('SELECT * FROM products WHERE active=true ORDER BY created_at DESC'); return json(rows); }
  catch (e) { console.error(e); return json({ error:'Could not load products.' }, 500); }
}
