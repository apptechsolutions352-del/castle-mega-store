import bcrypt from 'bcryptjs';
import { getPool } from '../../_lib/db.js';
import { json, body, adminOnly } from '../../_lib/auth.js';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAX_PASSWORD_BYTES = 72;

export async function onRequestGet(ctx) {
  const admin = await adminOnly(ctx);
  if (admin instanceof Response) return admin;

  try {
    const { rows } = await getPool(ctx.env).query(
      "SELECT id,email,status,created_at FROM admins WHERE role='staff' ORDER BY CASE status WHEN 'pending' THEN 0 WHEN 'active' THEN 1 ELSE 2 END, created_at ASC"
    );
    return json(rows);
  } catch (error) {
    console.error(error);
    return json({ error: 'Could not load staff accounts.' }, 500);
  }
}

export async function onRequestPost(ctx) {
  const admin = await adminOnly(ctx);
  if (admin instanceof Response) return admin;

  const origin = ctx.request.headers.get('Origin');
  if (!origin || origin !== new URL(ctx.request.url).origin) {
    return json({ error: 'Staff account changes must come from this website.' }, 403);
  }

  if (!ctx.request.headers.get('Content-Type')?.toLowerCase().startsWith('application/json')) {
    return json({ error: 'Send staff details as JSON.' }, 415);
  }

  const data = await body(ctx.request);
  const email = String(data.email || '').trim().toLowerCase();
  const password = typeof data.password === 'string' ? data.password : '';

  if (email.length > 254 || !EMAIL_PATTERN.test(email)) {
    return json({ error: 'Enter a valid email address (maximum 254 characters).' }, 400);
  }
  if (password.length < 14 || new TextEncoder().encode(password).length > MAX_PASSWORD_BYTES) {
    return json({ error: 'Use a unique password of at least 14 characters and no more than 72 UTF-8 bytes.' }, 400);
  }

  try {
    const passwordHash = await bcrypt.hash(password, 12);
    const { rows } = await getPool(ctx.env).query(
      "INSERT INTO admins(email,password_hash,role) VALUES($1,$2,'staff') ON CONFLICT(email) DO NOTHING RETURNING id,email,created_at",
      [email, passwordHash]
    );
    if (!rows[0]) return json({ error: 'An account already exists with that email.' }, 409);
    return json(rows[0], 201);
  } catch (error) {
    console.error(error);
    return json({ error: 'Could not create the staff account.' }, 500);
  }
}
