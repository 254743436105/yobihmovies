import { query } from "../../lib/db.js";
import { getSession } from "../../lib/auth.js";
import { send, fail, method, handleError } from "../../lib/http.js";
import { readSettings } from "../settings.js";

// Admin-only data: premium users, payment claims, creator submissions.
// Ordinary users can never read this — it requires the admin session cookie.
export default async function handler(req, res) {
  if (!method(req, res, ["GET"])) return;
  try {
    const admin = await getSession(req, true);
    if (!admin) return fail(res, 401, "Admin login required.");
    const [users, claims, creators, settings] = await Promise.all([
      query(`select id, phone, name, premium_until, created_at,
                    (premium_until is not null and premium_until > now()) as premium
               from users order by created_at desc limit 500`),
      query(`select c.id, c.mpesa_code, c.amount_kes, c.status, c.created_at,
                    u.phone, u.name
               from payment_claims c join users u on u.id = c.user_id
              order by (c.status = 'pending') desc, c.created_at desc limit 200`),
      query(`select id, title, creator, genre, description, video_url as url,
                    poster_url as poster, status, created_at
               from creator_movies
              order by (status = 'pending') desc, created_at desc limit 200`),
      readSettings(),
    ]);
    send(res, 200, {
      ok: true,
      settings,
      users: users.rows,
      claims: claims.rows,
      creators: creators.rows,
      counts: {
        users: users.rows.length,
        premium: users.rows.filter((u) => u.premium).length,
        pendingClaims: claims.rows.filter((c) => c.status === "pending").length,
        pendingCreators: creators.rows.filter((c) => c.status === "pending").length,
      },
    });
  } catch (err) { handleError(res, err); }
}
