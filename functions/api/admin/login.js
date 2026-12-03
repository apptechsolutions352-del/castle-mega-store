import bcrypt from 'bcryptjs';
import { getPool } from '../../_lib/db.js';
import { json, body, createSession, sessionCookie, clearSessionCookie } from '../../_lib/auth.js';
export async function onRequestPost({ request, env }) {
  try {
    const data=await body(request); const email=String(data.email||'').trim().toLowerCase();
    if(!email||!data.password)return json({error:'Enter your email and password.'},400);
    const {rows}=await getPool(env).query('SELECT id,email,password_hash,role,status FROM admins WHERE email=$1',[email]); const admin=rows[0];
    if(!admin||!await bcrypt.compare(String(data.password),admin.password_hash))return json({error:'Incorrect email or password.'},401);
    if (admin.status !== 'active') {
      return json({ error: admin.status === 'pending' ? 'Your staff request is awaiting administrator approval.' : 'This account is not active. Contact a store administrator.' }, 403);
    }
    const token=await createSession(env,admin);
    return json({ok:true,email:admin.email,role:admin.role},200,{ 'Set-Cookie':sessionCookie(token) });
  } catch(e){console.error(e);return json({error:'Sign-in failed.'},500);}
}
export function onRequestDelete(){return json({ok:true},200,{'Set-Cookie':clearSessionCookie()});}
