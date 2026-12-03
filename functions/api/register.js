import bcrypt from 'bcryptjs';
import { getPool } from '../_lib/db.js';
import { json, body } from '../_lib/auth.js';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAX_PASSWORD_BYTES = 72;

export async function onRequestPost(ctx) {
  const origin = ctx.request.headers.get('Origin');
  if (!origin || origin !== new URL(ctx.request.url).origin) {
    return json({ error: 'Registration must be submitted from this website.' }, 403);
  }
  if (!ctx.request.headers.get('Content-Type')?.toLowerCase().startsWith('application/json')) {
    return json({ error: 'Send registration details as JSON.' }, 415);
  }

  const data = await body(ctx.request);
  const email = String(data.email || '').trim().toLowerCase();
  const password = typeof data.password === 'string' ? data.password : '';
  const turnstileToken = typeof data.turnstileToken === 'string' ? data.turnstileToken : '';

  if (email.length > 254 || !EMAIL_PATTERN.test(email)) {
    return json({ error: 'Enter a valid email address (maximum 254 characters).' }, 400);
  }
  if (password.length < 14 || new TextEncoder().encode(password).length > MAX_PASSWORD_BYTES) {
    return json({ error: 'Use a unique password of at least 14 characters and no more than 72 UTF-8 bytes.' }, 400);
  }
  if (!ctx.env.TURNSTILE_SECRET_KEY || !ctx.env.TURNSTILE_SITE_KEY) {
    return json({ error: 'Staff registration is not configured yet. Please try again later.' }, 503);
  }
  if (!turnstileToken || turnstileToken.length > 2048) {
    return json({ error: 'Complete the anti-spam check and try again.' }, 400);
  }

  let verification;
  try {
    const response = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        secret: ctx.env.TURNSTILE_SECRET_KEY,
        response: turnstileToken,
        ...(ctx.request.headers.get('CF-Connecting-IP')
          ? { remoteip: ctx.request.headers.get('CF-Connecting-IP') }
          : {})
      })
    });
    if (!response.ok) {
      console.error('Turnstile verification endpoint returned HTTP', response.status);
      return json({ error: 'Could not verify the anti-spam check. Please try again.' }, 503);
    }
    verification = await response.json();
  } catch (error) {
    console.error('Turnstile verification request failed.', error);
    return json({ error: 'Could not verify the anti-spam check. Please try again.' }, 503);
  }

  if (
    !verification.success ||
    verification.hostname !== new URL(ctx.request.url).hostname ||
    verification.action !== 'staff_registration'
  ) {
    return json({ error: 'The anti-spam check failed. Please try again.' }, 400);
  }

  try {
    const passwordHash = await bcrypt.hash(password, 12);
    const { rows } = await getPool(ctx.env).query(
      "INSERT INTO admins(email,password_hash,role,status) VALUES($1,$2,'staff','pending') ON CONFLICT(email) DO NOTHING RETURNING id",
      [email, passwordHash]
    );
    if (!rows[0]) {
      return json({ error: 'An account already exists for that email address.' }, 409);
    }
    return json({
      ok: true,
      message: 'Your request was submitted. An administrator must approve it before you can sign in.'
    }, 202);
  } catch (error) {
    console.error(error);
    return json({ error: 'Could not submit the staff registration.' }, 500);
  }
}
