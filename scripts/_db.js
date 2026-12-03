import pg from 'pg';
import { readFile } from 'node:fs/promises';

const { Pool } = pg;

export async function createPool() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) throw new Error('Set DATABASE_URL in the local .env file.');

  const url = new URL(connectionString);
  if (!['postgres:', 'postgresql:'].includes(url.protocol)) {
    throw new Error('DATABASE_URL must use the postgres:// or postgresql:// scheme.');
  }

  const sslMode = url.searchParams.get('sslmode');
  if (sslMode && !['verify-full', 'require'].includes(sslMode)) {
    throw new Error('Use sslmode=verify-full or the provider default sslmode=require; insecure SSL modes are not allowed.');
  }
  if (url.searchParams.has('sslcert') || url.searchParams.has('sslkey')) {
    throw new Error('Client certificate authentication is not supported by this maintenance script.');
  }

  const urlRootCert = url.searchParams.get('sslrootcert');
  const envRootCert = process.env.PGSSLROOTCERT;
  if (urlRootCert && envRootCert && urlRootCert !== envRootCert) {
    throw new Error('Use only one CA certificate path: either PGSSLROOTCERT or sslrootcert in DATABASE_URL.');
  }
  url.searchParams.delete('sslmode');
  url.searchParams.delete('sslrootcert');

  const ssl = { rejectUnauthorized: true };
  const rootCert = envRootCert || urlRootCert;
  if (rootCert) {
    ssl.ca = await readFile(rootCert, 'utf8');
  }

  return new Pool({
    connectionString: url.toString(),
    ssl,
    connectionTimeoutMillis: 10000,
    application_name: 'castle-mega-store-maintenance'
  });
}
