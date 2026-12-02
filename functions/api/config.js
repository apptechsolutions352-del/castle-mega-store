import { json } from '../_lib/auth.js';
export function onRequestGet({ env }) { return json({ whatsappNumber: env.WHATSAPP_NUMBER || '260000000000' }); }
