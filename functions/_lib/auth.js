import { SignJWT, jwtVerify } from 'jose';
import { getPool } from './db.js';
const COOKIE = 'castle_admin_session';
function secret(env) {
  if (!env.JWT_SECRET || String(env.JWT_SECRET).length < 32) throw new Error('JWT_SECRET must be at least 32 characters.');
  return new TextEncoder().encode(env.JWT_SECRET);
}
export async function createSession(env, admin) {
  return new SignJWT({ email: admin.email })
    .setProtectedHeader({ alg: 'HS256' }).setSubject(String(admin.id))
    .setIssuedAt().setExpirationTime('8h').sign(secret(env));
}
export async function verifySession(request, env) {
  const raw = request.headers.get('Cookie') || '';
  const token = raw.split(';').map(x => x.trim()).find(x => x.startsWith(COOKIE + '='))?.slice(COOKIE.length + 1);
  if (!token) return null;
  try { const { payload } = await jwtVerify(decodeURIComponent(token), secret(env)); return { id: payload.sub, email: payload.email }; }
  catch { return null; }
}
export function sessionCookie(token) { return `${COOKIE}=${encodeURIComponent(token)}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=28800`; }
export function clearSessionCookie() { return `${COOKIE}=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0`; }
export function json(data, status=200, headers={}) { return new Response(JSON.stringify(data), { status, headers: { 'Content-Type':'application/json; charset=utf-8', 'Cache-Control':'no-store', ...headers } }); }
export async function body(request) { try { return await request.json(); } catch { return {}; } }
export async function adminOnly(context) {
  const admin = await verifySession(context.request, context.env);
  if (!admin) return json({ error: 'Please sign in as the store administrator.' }, 401);
  try {
    const { rows } = await getPool(context.env).query('SELECT id,email FROM admins WHERE id=$1', [admin.id]);
    if (!rows[0]) return json({ error: 'Please sign in as the store administrator.' }, 401);
    return { id: String(rows[0].id), email: rows[0].email };
  } catch (error) {
    console.error(error);
    return json({ error: 'Could not verify the administrator session.' }, 503);
  }
}
