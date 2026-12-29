import { query } from "../../lib/db.js";
import { getSession } from "../../lib/auth.js";
import { send, fail, body, method, handleError } from "../../lib/http.js";
import { readSettings } from "../settings.js";

// Admin actions (admin session required):
//  { action: "approveClaim" | "rejectClaim", id }
//  { action: "grantPremium" | "revokePremium", userId, days? }
//  { action: "approveCreator" | "rejectCreator" | "deleteCreator", id }
export default async function handler(req, res) {
  if (!method(req, res, ["POST"])) return;
  try {
    const admin = await getSession(req, true);
    if (!admin) return fail(res, 401, "Admin login required.");
    const { action, id, userId, days } = body(req);

    if (action === "approveClaim" || action === "rejectClaim") {
      const { rows } = await query(
        `update payment_claims set status = $1, reviewed_at = now()
          where id = $2 and status = 'pending' returning user_id`,
        [action === "approveClaim" ? "approved" : "rejected", id]
      );
      if (!rows[0]) return fail(res, 404, "That payment claim was not found or already reviewed.");
      if (action === "approveClaim") {
        const settings = await readSettings();
        const grantDays = Math.max(1, Math.min(366, Number(days || settings.premium_days || 30)));
        await query(
          `update users set premium_until =
             greatest(coalesce(premium_until, now()), now()) + ($1 || ' days')::interval
           where id = $2`,
          [String(grantDays), rows[0].user_id]
        );
      }
      return send(res, 200, { ok: true });
    }

    if (action === "grantPremium" || action === "revokePremium") {
      if (action === "revokePremium") {
        await query("update users set premium_until = null where id = $1", [userId]);
      } else {
        const grantDays = Math.max(1, Math.min(366, Number(days || 30)));
        await query(
          `update users set premium_until =
             greatest(coalesce(premium_until, now()), now()) + ($1 || ' days')::interval
           where id = $2`,
          [String(grantDays), userId]
        );
      }
      return send(res, 200, { ok: true });
    }

    if (["approveCreator", "rejectCreator", "deleteCreator"].includes(action)) {
      if (action === "deleteCreator") {
        await query("delete from creator_movies where id = $1", [id]);
      } else {
        await query("update creator_movies set status = $1 where id = $2",
          [action === "approveCreator" ? "approved" : "rejected", id]);
      }
      return send(res, 200, { ok: true });
    }

    return fail(res, 400, "Unknown action.");
  } catch (err) { handleError(res, err); }
}
