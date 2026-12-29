import { query } from "../../lib/db.js";
import { verifyPassword, createSession, publicUser, tooManyAttempts, recordAttempt, clientIp } from "../../lib/auth.js";
import { send, fail, body, method, handleError, cleanPhone } from "../../lib/http.js";

export default async function handler(req, res) {
  if (!method(req, res, ["POST"])) return;
  try {
    const { phone, password } = body(req);
    const p = cleanPhone(phone);
    const ip = clientIp(req);
    if (await tooManyAttempts("user:" + p, ip)) return fail(res, 429, "Too many tries. Wait 15 minutes, then try again.");
    const { rows } = await query(
      "select id, phone, name, password_hash, premium_until from users where phone = $1", [p]
    );
    const user = rows[0];
    if (!user || !verifyPassword(String(password || ""), user.password_hash)) {
      await recordAttempt("user:" + p, ip);
      return fail(res, 401, "Wrong phone number or password.");
    }
    await createSession(res, { userId: user.id });
    send(res, 200, { ok: true, user: publicUser(user) });
  } catch (err) { handleError(res, err); }
}
