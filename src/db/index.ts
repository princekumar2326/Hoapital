import { drizzle } from 'drizzle-orm/netlify-db';
import { sql } from 'drizzle-orm';
import * as schema from './schema.ts';

// Netlify Database (managed Postgres). Connection details are injected by the
// Netlify platform automatically — no connection string is needed.
export const db = drizzle({ schema });

export const isDatabaseConfigured = true;

export class DatabaseUnavailableError extends Error {
  constructor(message = 'The database is currently unavailable.') {
    super(message);
    this.name = 'DatabaseUnavailableError';
  }
}

export function requireDb() {
  return db;
}

export async function testDatabaseConnection(): Promise<boolean> {
  const result = await db.execute(sql`select 1 as ok`);
  return Array.isArray(result.rows) && result.rows.length > 0;
}
