import { query } from "../db.js";
import { getSession } from "../auth.js";
import { send, fail, body, method, handleError, cleanText } from "../http.js";
import { readSettings } from "./settings.js";
import {
  darajaConfig, normalizePhone, initiateStk, queryStk, parseCallback, verifyCallback,
} from "../daraja.js";

// M-Pesa STK Push Premium payments (Daraja).
//  POST /api/payments/stk       logged-in member: sends PIN prompt to phone
//  GET  /api/payments/status?id= member polls their payment until paid/failed
//  POST /api/payments/callback  Safaricom callback (no login; verified inside)
// Manual till + code claim (/api/claims) stays as fallback when Daraja is
// not configured. Credentials live only in Vercel env vars (see lib/daraja.js).

let tableReady = false;
export async function ensureStkTable() {
  if (tableReady) return;
  await query(`create table if not exists stk_payments (
    id uuid primary key default gen_random_uuid(),
    user_id uuid not null references users(id) on delete cascade,
    phone text not null,
    amount_kes numeric not null,
    premium_days int not null default 30,
    merchant_request_id text not null default '',
    checkout_request_id text unique not null,
    mpesa_receipt text not null default '',
    status text not null default 'pending'
      check (status in ('pending','paid','failed','cancelled')),
    result_code int,
    result_desc text not null default '',
    last_checked_at timestamptz,
    created_at timestamptz not null default now(),
    completed_at timestamptz
  )`);
  await query(`create index if not exists stk_user_idx on stk_payments (user_id, created_at desc)`);
  tableReady = true;
}

function callbackUrlFor(req, cfg) {
  if (cfg.callbackUrl) return cfg.callbackUrl;
  const host = String(req.headers["x-forwarded-host"] || req.headers.host || "").split(",")[0].trim();
  const proto = String(req.headers["x-forwarded-proto"] || "https").split(",")[0].trim();
  let url = `${proto}://${host}/api/payments/callback`;
  if (cfg.callbackSecret) url += `?key=${encodeURIComponent(cfg.callbackSecret)}`;
  return url;
}

async function grantPremium(userId, days) {
  await query(
    `update users set premium_until =
       greatest(coalesce(premium_until, now()), now()) + ($1 || ' days')::interval
     where id = $2`,
    [String(Math.max(1, Math.min(366, Number(days) || 30))), userId]
  );
}

// pending -> paid exactly once; duplicate callbacks/queries never double-grant.
async function markPaid(row, receipt, resultDesc) {
  const { rows } = await query(
    `update stk_payments set status = 'paid', mpesa_receipt = $1, result_code = 0,
       result_desc = $2, completed_at = now()
     where id = $3 and status = 'pending' returning user_id, premium_days`,
    [receipt || "", cleanText(resultDesc, 200), row.id]
  );
  if (rows[0]) await grantPremium(rows[0].user_id, rows[0].premium_days);
  return !!rows[0];
}

async function markFailed(row, resultCode, resultDesc) {
  const cancelled = Number(resultCode) === 1032; // user cancelled the prompt
  await query(
    `update stk_payments set status = $1, result_code = $2, result_desc = $3, completed_at = now()
     where id = $4 and status = 'pending'`,
    [cancelled ? "cancelled" : "failed", resultCode ?? null, cleanText(resultDesc, 200), row.id]
  );
}

export async function stkHandler(req, res) {
  if (!method(req, res, ["POST"])) return;
  try {
    const session = await getSession(req, false);
    if (!session) return fail(res, 401, "Please log in first.");
    const cfg = darajaConfig();
    if (!cfg.configured) {
      return fail(res, 503, "STK Push is not set up yet. Please pay the till and send your M-Pesa code instead.");
    }
    const settings = await readSettings();
    const amount = Math.round(Number(settings.premium_price_kes));
    if (!amount || amount < 1) {
      return fail(res, 503, "Premium price is not set yet. Yobih Developer must set it in the admin panel.");
    }
    const days = Math.max(1, Math.min(366, Number(settings.premium_days) || 30));
    const phone = normalizePhone(body(req).phone || session.phone);
    if (!phone) return fail(res, 400, "Enter a valid Safaricom number, e.g. 0712345678.");

    await ensureStkTable();
    // One live prompt at a time; cap prompts per hour to stop PIN spam.
    const { rows: recent } = await query(
      `select id, status, created_at from stk_payments
        where user_id = $1 and created_at > now() - interval '1 hour'
        order by created_at desc`,
      [session.user_id]
    );
    const live = recent.find((r) => r.status === "pending" && Date.now() - new Date(r.created_at) < 120000);
    if (live) {
      return send(res, 200, { ok: true, paymentId: live.id, alreadyPending: true,
        message: "A prompt was already sent. Check your phone and enter your M-Pesa PIN." });
    }
    if (recent.length >= 10) return fail(res, 429, "Too many payment prompts. Please wait an hour and try again.");

    const stk = await initiateStk(cfg, {
      phone, amount,
      callbackUrl: callbackUrlFor(req, cfg),
      accountReference: "YOBIH",
    });
    const { rows } = await query(
      `insert into stk_payments (user_id, phone, amount_kes, premium_days, merchant_request_id, checkout_request_id)
       values ($1,$2,$3,$4,$5,$6) returning id`,
      [session.user_id, phone, amount, days, stk.merchantRequestId, stk.checkoutRequestId]
    );
    // CheckoutRequestID stays server-side; the member polls with our payment id.
    send(res, 201, { ok: true, paymentId: rows[0].id, amount, days, phone,
      message: stk.customerMessage });
  } catch (err) {
    if (/Daraja|M-Pesa/.test(String(err?.message || ""))) return fail(res, 502, err.message);
    handleError(res, err);
  }
}

export async function statusHandler(req, res) {
  if (!method(req, res, ["GET"])) return;
  try {
    const session = await getSession(req, false);
    if (!session) return fail(res, 401, "Please log in first.");
    await ensureStkTable();
    const id = cleanText(req.query?.id, 60);
    const { rows } = await query(
      `select * from stk_payments where id = $1 and user_id = $2`, [id, session.user_id]
    );
    const row = rows[0];
    if (!row) return fail(res, 404, "Payment not found.");

    // Callback slow or missed? Ask Daraja directly (throttled to every 15s).
    if (row.status === "pending") {
      const ageMs = Date.now() - new Date(row.created_at);
      const sinceCheck = row.last_checked_at ? Date.now() - new Date(row.last_checked_at) : Infinity;
      const cfg = darajaConfig();
      if (cfg.configured && ageMs > 20000 && sinceCheck > 15000) {
        await query(`update stk_payments set last_checked_at = now() where id = $1`, [row.id]);
        try {
          const q = await queryStk(cfg, row.checkout_request_id);
          if (q.state === "paid") { await markPaid(row, row.mpesa_receipt, q.resultDesc); row.status = "paid"; }
          else if (q.state === "failed") {
            await markFailed(row, q.resultCode, q.resultDesc);
            row.status = Number(q.resultCode) === 1032 ? "cancelled" : "failed";
            row.result_desc = q.resultDesc;
          }
        } catch (err) { console.error("STK query failed", err); }
      }
      if (row.status === "pending" && ageMs > 5 * 60 * 1000) {
        await markFailed(row, 1037, "Prompt timed out. Please try again.");
        row.status = "failed";
        row.result_desc = "Prompt timed out. Please try again.";
      }
    }
    send(res, 200, { ok: true, payment: {
      id: row.id, status: row.status, amount: Number(row.amount_kes), days: row.premium_days,
      receipt: row.mpesa_receipt || "", message: row.result_desc || "",
    }});
  } catch (err) { handleError(res, err); }
}

export async function callbackHandler(req, res) {
  // Safaricom expects this acknowledgement shape; always answer 200.
  const ack = () => send(res, 200, { ResultCode: 0, ResultDesc: "Accepted" });
  if (req.method !== "POST") return ack();
  try {
    const cfg = darajaConfig();
    if (cfg.callbackSecret && String(req.query?.key || "") !== cfg.callbackSecret) {
      console.error("STK callback rejected: bad secret");
      return ack();
    }
    const cb = parseCallback(body(req));
    if (!cb) return ack();
    await ensureStkTable();
    const { rows } = await query(
      `select * from stk_payments where checkout_request_id = $1`, [cb.checkoutRequestId]
    );
    const row = rows[0];
    if (!row || row.status !== "pending") return ack(); // unknown or already settled
    if (cb.resultCode !== 0) {
      await markFailed(row, cb.resultCode, cb.resultDesc || "Payment not completed.");
      return ack();
    }
    const verdict = verifyCallback(row, cb);
    if (!verdict.ok) {
      console.error("STK callback not activated:", verdict.reason);
      await markFailed(row, cb.resultCode, `Verification failed: ${verdict.reason}`);
      return ack();
    }
    await markPaid(row, cb.receipt, cb.resultDesc || "Success");
    return ack();
  } catch (err) {
    console.error("STK callback error", err);
    return ack();
  }
}
