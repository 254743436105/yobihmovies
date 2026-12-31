import { query } from "../db.js";
import { getSession } from "../auth.js";
import { send, fail, body, method, handleError, cleanText } from "../http.js";
import { darajaConfig } from "../daraja.js";

const KEYS = ["till_number", "till_name", "premium_price_kes", "premium_days", "whatsapp_number"];

export async function readSettings() {
  const { rows } = await query("select key, value from settings where key = any($1)", [KEYS]);
  const out = { till_number: "", till_name: "", premium_price_kes: "", premium_days: "30", whatsapp_number: "" };
  for (const r of rows) out[r.key] = r.value;
  return out;
}

export default async function handler(req, res) {
  if (!method(req, res, ["GET", "PUT"])) return;
  try {
    if (req.method === "GET") {
      // stk_enabled tells the Premium page to offer the M-Pesa PIN prompt.
      // It is computed from env vars, never stored or editable by users.
      const stkEnabled = darajaConfig().configured;
      try {
        return send(res, 200, { ok: true, settings: { ...(await readSettings()), stk_enabled: stkEnabled } });
      } catch (err) {
        // Never break the Premium page because the DB is down: serve defaults.
        console.error(err);
        return send(res, 200, { ok: true, backendWarning: String(err?.message || err),
          settings: { till_number: "", till_name: "", premium_price_kes: "", premium_days: "30", whatsapp_number: "", stk_enabled: stkEnabled } });
      }
    }
    // PUT = admin only (till settings)
    const admin = await getSession(req, true);
    if (!admin) return fail(res, 401, "Admin login required.");
    const b = body(req);
    for (const key of KEYS) {
      if (b[key] === undefined) continue;
      const value = cleanText(b[key], 120);
      await query(
        `insert into settings (key, value) values ($1,$2)
         on conflict (key) do update set value = excluded.value, updated_at = now()`,
        [key, value]
      );
    }
    send(res, 200, { ok: true, settings: await readSettings() });
  } catch (err) { handleError(res, err); }
}
