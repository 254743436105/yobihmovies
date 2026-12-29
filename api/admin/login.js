import { createSession, safeEqual, tooManyAttempts, recordAttempt, clientIp } from "../../lib/auth.js";
import { send, fail, body, method, handleError } from "../../lib/http.js";

// Admin login: password comes ONLY from the ADMIN_PASSWORD environment
// variable on Vercel. It is never in the code or the database.
export default async function handler(req, res) {
  if (!method(req, res, ["POST"])) return;
  try {
    if (!process.env.ADMIN_PASSWORD) {
      return fail(res, 503, "Admin is not set up yet. Add ADMIN_PASSWORD in Vercel Environment Variables (see README).");
    }
    const ip = clientIp(req);
    if (await tooManyAttempts("admin", ip, 8, 15)) {
      return fail(res, 429, "Too many tries. Wait 15 minutes, then try again.");
    }
    const { password } = body(req);
    if (!safeEqual(password, process.env.ADMIN_PASSWORD)) {
      await recordAttempt("admin", ip);
      return fail(res, 401, "Wrong admin password.");
    }
    await createSession(res, { isAdmin: true, days: 7 });
    send(res, 200, { ok: true });
  } catch (err) { handleError(res, err); }
}
