import { neon } from '@neondatabase/serverless';
import { drizzle } from 'drizzle-orm/neon-http';
import * as schema from './schema.ts';

function isValidPostgresUrl(url: string): boolean {
  if (!url || /YOUR_NEON|PLACEHOLDER/i.test(url)) {
    return false;
  }
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'postgres:' || parsed.protocol === 'postgresql:';
  } catch {
    return false;
  }
}

const rawDatabaseUrl = (process.env.DATABASE_URL ?? '').trim();

export const isDatabaseConfigured = isValidPostgresUrl(rawDatabaseUrl);

export const sqlClient = isDatabaseConfigured ? neon(rawDatabaseUrl) : null;

export const db = sqlClient ? drizzle(sqlClient, { schema }) : null;

export class DatabaseUnavailableError extends Error {
  constructor(
    message = 'Neon PostgreSQL is not configured. Set a valid DATABASE_URL in your backend environment.'
  ) {
    super(message);
    this.name = 'DatabaseUnavailableError';
  }
}

export function requireDb() {
  if (!db) {
    throw new DatabaseUnavailableError();
  }
  return db;
}

export async function testDatabaseConnection(): Promise<boolean> {
  if (!sqlClient) return false;
  const rows = await sqlClient`select 1 as ok`;
  return Array.isArray(rows) && rows.length > 0;
}
