// Small helpers for Vercel serverless functions.
export function send(res, status, body) {
  res.status(status).setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.end(JSON.stringify(body));
}

export function fail(res, status, message) {
  send(res, status, { ok: false, error: message });
}

export function body(req) {
  if (!req.body) return {};
  if (typeof req.body === "string") {
    try { return JSON.parse(req.body); } catch { return {}; }
  }
  return req.body;
}

export function method(req, res, allowed) {
  if (!allowed.includes(req.method)) {
    fail(res, 405, "Method not allowed.");
    return false;
  }
  return true;
}

export function handleError(res, err) {
  console.error(err);
  const msg = String(err?.message || err);
  if (/DATABASE_URL is not set/.test(msg)) {
    return fail(res, 503, "Backend is not set up yet. The owner must add DATABASE_URL in Vercel (see README).");
  }
  if (/placeholder password|DIRECT connection|pooler\.supabase/.test(msg)) {
    return fail(res, 503, msg);
  }
  if (/password authentication failed|28P01/i.test(msg) || err?.code === "28P01") {
    return fail(res, 503, "Database password is wrong. In Vercel, fix DATABASE_URL: use the Supabase Transaction pooler URL (port 6543) with your real database password, then Redeploy.");
  }
  if (/ECONNREFUSED|ETIMEDOUT|ENOTFOUND|EAI_AGAIN|Connection terminated|timeout expired/i.test(msg) || ["ECONNREFUSED","ETIMEDOUT","ENOTFOUND","EAI_AGAIN"].includes(err?.code)) {
    return fail(res, 503, "Cannot reach the database. In Vercel, set DATABASE_URL to the Supabase Transaction pooler URL (Supabase > Connect > Transaction pooler, aws-*.pooler.supabase.com, port 6543) — not the direct db.*.supabase.co URL — then Redeploy.");
  }
  if (/relation .* does not exist/.test(msg)) {
    return fail(res, 503, "Database tables are missing. Run schema.sql in Supabase SQL Editor (see README).");
  }
  return fail(res, 500, "Something went wrong. Please try again.");
}

export const cleanPhone = (v) => String(v || "").replace(/[^\d+]/g, "").slice(0, 20);
export const cleanText = (v, max = 200) => String(v || "").trim().slice(0, max);
export const isHttpUrl = (v) => /^https?:\/\/[^\s]+$/i.test(String(v || ""));
