import 'dotenv/config';
import { defineConfig } from 'drizzle-kit';

// Prefer direct (unpooled) connection string for migrations; fall back to DATABASE_URL.
const migrationUrl = (process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL || '').trim();

export default defineConfig({
  schema: './src/db/schema.ts',
  out: './drizzle',
  dialect: 'postgresql',
  dbCredentials: {
    url: migrationUrl,
  },
  strict: true,
  verbose: true,
});
