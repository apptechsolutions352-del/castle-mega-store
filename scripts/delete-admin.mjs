import { createPool } from './_db.js';
import { prompt } from './_prompt.js';

const email = (process.argv[2] || await prompt('Admin email to remove: ')).trim().toLowerCase();
if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error('Enter a valid admin email address.');

const confirmation = (await prompt(`Type "${email}" to confirm removal of this admin account: `)).toLowerCase();
if (confirmation !== email) throw new Error('Confirmation did not match; no account was removed.');

const pool = await createPool();
const client = await pool.connect();
let transactionStarted = false;
try {
  await client.query('BEGIN');
  transactionStarted = true;
  await client.query('LOCK TABLE admins IN EXCLUSIVE MODE');

  const { rows: admins } = await client.query("SELECT id,email FROM admins WHERE role='admin' ORDER BY id");
  const target = admins.find(admin => admin.email.toLowerCase() === email);
  if (!target) throw new Error('No admin account exists for that email.');
  if (admins.length <= 1) throw new Error('The last admin account cannot be removed.');

  await client.query("DELETE FROM admins WHERE id=$1 AND role='admin'", [target.id]);
  await client.query('COMMIT');
  transactionStarted = false;
  console.log(`Admin account removed for ${target.email}`);
} catch (error) {
  if (transactionStarted) await client.query('ROLLBACK');
  throw error;
} finally {
  client.release();
  await pool.end();
}
