import pg from 'pg';
const { Client } = pg;
// Hyperdrive owns the shared connection pool. Use a short-lived pg Client per query.
export function getPool(env) {
  if (!env.HYPERDRIVE?.connectionString) throw new Error('Cloudflare Hyperdrive binding HYPERDRIVE is not configured.');
  return {
    async query(...args) {
      const client = new Client({ connectionString: env.HYPERDRIVE.connectionString });
      await client.connect();
      try { return await client.query(...args); }
      finally { await client.end(); }
    }
  };
}
