import { json } from '../../_lib/auth.js';

export function onRequestGet({ env }) {
  if (!env.TURNSTILE_SITE_KEY) {
    return json({ error: 'Staff registration is not configured yet.' }, 503);
  }
  return json({ siteKey: env.TURNSTILE_SITE_KEY });
}
