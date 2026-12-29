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
    if (/YOUR[-_ ]?(DB[-_ ]?)?PASSWORD|\[YOUR/i.test(url)) {
      throw new Error("DATABASE_URL still contains the placeholder password. Replace it with your real Supabase database password in Vercel.");
    }
    if (/db\.[a-z0-9]+\.supabase\.co/i.test(url)) {
      throw new Error("DATABASE_URL uses the Supabase DIRECT connection (db.*.supabase.co), which Vercel cannot reach. Use the Transaction pooler URL instead: Supabase > Connect > Transaction pooler (aws-*.pooler.supabase.com, port 6543), with your real database password.");
    }
    const needsSsl = /supabase|sslmode=require|neon\.tech|render\.com/i.test(url);
    pool = new Pool({
      connectionString: url,
      ssl: needsSsl ? { rejectUnauthorized: false } : undefined,
      max: 3,
      connectionTimeoutMillis: 8000,
      idleTimeoutMillis: 10000,
    });
  }
  return pool;
}

export async function query(text, params) {
  return db().query(text, params);
}
