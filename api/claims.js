import { query } from "../lib/db.js";
import { getSession } from "../lib/auth.js";
import { send, fail, body, method, handleError, cleanText } from "../lib/http.js";

// Payment claims: a logged-in member who paid the till submits the M-Pesa
// code; the admin approves it in the admin panel to activate Premium.
export default async function handler(req, res) {
  if (!method(req, res, ["GET", "POST"])) return;
  try {
    const session = await getSession(req, false);
    if (!session) return fail(res, 401, "Please log in first.");
    if (req.method === "GET") {
      const { rows } = await query(
        `select id, mpesa_code, amount_kes, status, created_at, reviewed_at
           from payment_claims where user_id = $1 order by created_at desc limit 20`,
        [session.user_id]
      );
      return send(res, 200, { ok: true, claims: rows });
    }
    const b = body(req);
    const code = cleanText(b.mpesaCode, 40).toUpperCase();
    if (code.length < 6) return fail(res, 400, "Enter the M-Pesa confirmation code from your payment message.");
    const amount = Number(b.amount) > 0 ? Number(b.amount) : null;
    const { rows } = await query(
      `insert into payment_claims (user_id, mpesa_code, amount_kes)
       values ($1,$2,$3) returning id, mpesa_code, amount_kes, status, created_at`,
      [session.user_id, code, amount]
    );
    send(res, 201, { ok: true, claim: rows[0] });
  } catch (err) { handleError(res, err); }
}
