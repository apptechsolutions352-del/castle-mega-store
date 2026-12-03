import { getPool } from '../../../_lib/db.js';
import { json, body, adminOnly } from '../../../_lib/auth.js';

export async function onRequestPatch(ctx) {
  const admin = await adminOnly(ctx);
  if (admin instanceof Response) return admin;

  const origin = ctx.request.headers.get('Origin');
  if (!origin || origin !== new URL(ctx.request.url).origin) {
    return json({ error: 'Staff account changes must come from this website.' }, 403);
  }
  if (!ctx.request.headers.get('Content-Type')?.toLowerCase().startsWith('application/json')) {
    return json({ error: 'Send the staff decision as JSON.' }, 415);
  }

  const { status } = await body(ctx.request);
  if (status !== 'active' && status !== 'rejected') {
    return json({ error: 'Choose approve or reject for this staff request.' }, 400);
  }

  try {
    const { rows } = await getPool(ctx.env).query(
      "UPDATE admins SET status=$1 WHERE id=$2 AND role='staff' RETURNING id,email,status,created_at",
      [status, ctx.params.id]
    );
    if (!rows[0]) return json({ error: 'Staff account not found.' }, 404);
    return json(rows[0]);
  } catch (error) {
    console.error(error);
    return json({ error: 'Could not update the staff account.' }, 500);
  }
}
