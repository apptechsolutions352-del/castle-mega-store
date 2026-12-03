import { authenticatedUser, json } from '../../_lib/auth.js';

export async function onRequestGet(ctx) {
  const user = await authenticatedUser(ctx);
  if (user instanceof Response) return user;
  return json({ email: user.email, role: user.role });
}
