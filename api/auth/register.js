import { query } from "../../lib/db.js";
import { hashPassword, createSession, publicUser } from "../../lib/auth.js";
import { send, fail, body, method, handleError, cleanPhone, cleanText } from "../../lib/http.js";

export default async function handler(req, res) {
  if (!method(req, res, ["POST"])) return;
  try {
    const { phone, name, password } = body(req);
    const p = cleanPhone(phone);
    if (p.replace(/\D/g, "").length < 9) return fail(res, 400, "Enter a valid phone number.");
    if (!password || String(password).length < 6) return fail(res, 400, "Password must be at least 6 characters.");
    const { rows } = await query(
      `insert into users (phone, name, password_hash) values ($1,$2,$3)
       on conflict (phone) do nothing
       returning id, phone, name, premium_until`,
      [p, cleanText(name, 80), hashPassword(String(password))]
    );
    if (!rows[0]) return fail(res, 409, "That phone number is already registered. Please log in.");
    await createSession(res, { userId: rows[0].id });
    send(res, 201, { ok: true, user: publicUser(rows[0]) });
  } catch (err) { handleError(res, err); }
}
