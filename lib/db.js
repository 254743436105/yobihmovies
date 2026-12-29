// Yobih Movies — Postgres access (Supabase or any Postgres) via DATABASE_URL.
// No secrets are hardcoded. Set DATABASE_URL in Vercel > Settings > Environment Variables.
import pg from "pg";

const { Pool } = pg;
let pool;

export function db() {
  if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL is not set. Add it in Vercel Environment Variables (see README).");
  }
  if (!pool) {
    const url = process.env.DATABASE_URL;
    const needsSsl = /supabase|sslmode=require|neon\.tech|render\.com/i.test(url);
    pool = new Pool({
      connectionString: url,
      ssl: needsSsl ? { rejectUnauthorized: false } : undefined,
      max: 3,
    });
  }
  return pool;
}

export async function query(text, params) {
  return db().query(text, params);
}
