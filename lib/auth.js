// Yobih Movies — password hashing (scrypt) + hashed session tokens.
// Passwords are never stored in plain text. Session cookies hold a random
// token; only its SHA-256 hash is stored in the database.
import crypto from "node:crypto";
import { query } from "./db.js";

export function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(password, salt, 64).toString("hex");
  return `scrypt$${salt}$${hash}`;
}

export function verifyPassword(password, stored) {
  try {
    const [, salt, hash] = String(stored || "").split("$");
    if (!salt || !hash) return false;
    const candidate = crypto.scryptSync(password, salt, 64);
    const expected = Buffer.from(hash, "hex");
    return candidate.length === expected.length && crypto.timingSafeEqual(candidate, expected);
  } catch {
    return false;
  }
}

export function safeEqual(a, b) {
  const ba = Buffer.from(String(a || ""));
  const bb = Buffer.from(String(b || ""));
  if (ba.length !== bb.length || ba.length === 0) return false;
  return crypto.timingSafeEqual(ba, bb);
}

const sha256 = (v) => crypto.createHash("sha256").update(v).digest("hex");

export async function createSession(res, { userId = null, isAdmin = false, days = 30 }) {
  const token = crypto.randomBytes(32).toString("hex");
  const expires = new Date(Date.now() + days * 24 * 60 * 60 * 1000);
  await query(
    "insert into sessions (token_hash, user_id, is_admin, expires_at) values ($1,$2,$3,$4)",
    [sha256(token), userId, isAdmin, expires]
  );
  const name = isAdmin ? "yobih_admin" : "yobih_session";
  res.setHeader(
    "Set-Cookie",
    `${name}=${token}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${days * 24 * 60 * 60}`
  );
  return token;
}

export function parseCookies(req) {
  const out = {};
  for (const part of String(req.headers.cookie || "").split(";")) {
    const i = part.indexOf("=");
    if (i > 0) out[part.slice(0, i).trim()] = decodeURIComponent(part.slice(i + 1).trim());
  }
  return out;
}

export async function getSession(req, admin = false) {
  const cookies = parseCookies(req);
  const token = cookies[admin ? "yobih_admin" : "yobih_session"];
  if (!token) return null;
  const { rows } = await query(
    `select s.id, s.user_id, s.is_admin, s.expires_at,
            u.phone, u.name, u.premium_until
       from sessions s left join users u on u.id = s.user_id
      where s.token_hash = $1 and s.is_admin = $2 and s.expires_at > now()`,
    [sha256(token), admin]
  );
  return rows[0] || null;
}

export async function destroySession(req, res, admin = false) {
  const cookies = parseCookies(req);
  const token = cookies[admin ? "yobih_admin" : "yobih_session"];
  if (token) await query("delete from sessions where token_hash = $1", [sha256(token)]);
  const name = admin ? "yobih_admin" : "yobih_session";
  res.setHeader("Set-Cookie", `${name}=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0`);
}

export function publicUser(row) {
  if (!row) return null;
  const premiumUntil = row.premium_until ? new Date(row.premium_until) : null;
  return {
    id: row.user_id || row.id,
    phone: row.phone,
    name: row.name || "",
    premium: !!(premiumUntil && premiumUntil > new Date()),
    premiumUntil: premiumUntil ? premiumUntil.toISOString() : null,
  };
}

// Simple DB-backed rate limit for login attempts (per identifier + IP).
export async function tooManyAttempts(identifier, ip, limit = 10, minutes = 15) {
  const { rows } = await query(
    `select count(*)::int as n from login_attempts
      where identifier = $1 and ip = $2 and created_at > now() - ($3 || ' minutes')::interval`,
    [identifier, ip || "", String(minutes)]
  );
  return rows[0].n >= limit;
}

export async function recordAttempt(identifier, ip) {
  await query("insert into login_attempts (identifier, ip) values ($1,$2)", [identifier, ip || ""]);
}

export function clientIp(req) {
  return String(req.headers["x-forwarded-for"] || "").split(",")[0].trim() || req.socket?.remoteAddress || "";
}
