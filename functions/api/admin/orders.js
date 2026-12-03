import { getPool } from '../../_lib/db.js';
import { json, staffOrAdmin } from '../../_lib/auth.js';
export async function onRequestGet(ctx){const a=await staffOrAdmin(ctx);if(a instanceof Response)return a;try{const {rows}=await getPool(ctx.env).query('SELECT * FROM orders ORDER BY created_at DESC LIMIT 200');return json(rows);}catch(e){console.error(e);return json({error:'Could not load orders.'},500);}}
