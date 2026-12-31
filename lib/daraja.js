// Yobih Movies — Safaricom Daraja (M-Pesa STK Push) client.
// Yobih Developer. Credentials come ONLY from Vercel Environment Variables:
//   DARAJA_CONSUMER_KEY, DARAJA_CONSUMER_SECRET, DARAJA_SHORTCODE,
//   DARAJA_PASSKEY, and optionally DARAJA_CALLBACK_URL, DARAJA_ENV
//   ("sandbox" | "production"), DARAJA_TRANSACTION_TYPE
//   ("CustomerBuyGoodsOnline" for a till, "CustomerPayBillOnline" for paybill),
//   DARAJA_CALLBACK_SECRET (extra shared secret checked on the callback).
// Never hardcode any of these in code or commit them to GitHub.

export function darajaConfig(env = process.env) {
  const cfg = {
    consumerKey: String(env.DARAJA_CONSUMER_KEY || "").trim(),
    consumerSecret: String(env.DARAJA_CONSUMER_SECRET || "").trim(),
    shortcode: String(env.DARAJA_SHORTCODE || "").trim(),
    passkey: String(env.DARAJA_PASSKEY || "").trim(),
    callbackUrl: String(env.DARAJA_CALLBACK_URL || "").trim(),
    callbackSecret: String(env.DARAJA_CALLBACK_SECRET || "").trim(),
    env: String(env.DARAJA_ENV || "production").trim().toLowerCase() === "sandbox" ? "sandbox" : "production",
    transactionType: String(env.DARAJA_TRANSACTION_TYPE || "CustomerBuyGoodsOnline").trim(),
  };
  cfg.baseUrl = cfg.env === "sandbox" ? "https://sandbox.safaricom.co.ke" : "https://api.safaricom.co.ke";
  cfg.configured = !!(cfg.consumerKey && cfg.consumerSecret && cfg.shortcode && cfg.passkey);
  return cfg;
}

// Status safe to show the owner in admin (never the secret values).
export function darajaStatus(env = process.env) {
  const cfg = darajaConfig(env);
  return {
    configured: cfg.configured,
    env: cfg.env,
    transactionType: cfg.transactionType,
    shortcodeSet: !!cfg.shortcode,
    shortcodeLast3: cfg.shortcode ? cfg.shortcode.slice(-3) : "",
    consumerKeySet: !!cfg.consumerKey,
    consumerSecretSet: !!cfg.consumerSecret,
    passkeySet: !!cfg.passkey,
    callbackUrlSet: !!cfg.callbackUrl,
    callbackSecretSet: !!cfg.callbackSecret,
  };
}

// 0712345678 / 0112345678 / +254712345678 / 254712345678 -> 254712345678
export function normalizePhone(v) {
  let d = String(v || "").replace(/[^\d]/g, "");
  if (d.startsWith("0") && d.length === 10) d = "254" + d.slice(1);
  if (d.length === 9 && /^[17]/.test(d)) d = "254" + d;
  return /^254[17]\d{8}$/.test(d) ? d : "";
}

// Daraja timestamps are Kenya time (EAT, UTC+3): YYYYMMDDHHmmss.
export function darajaTimestamp(date = new Date()) {
  const eat = new Date(date.getTime() + 3 * 60 * 60 * 1000);
  const p = (n) => String(n).padStart(2, "0");
  return `${eat.getUTCFullYear()}${p(eat.getUTCMonth() + 1)}${p(eat.getUTCDate())}` +
    `${p(eat.getUTCHours())}${p(eat.getUTCMinutes())}${p(eat.getUTCSeconds())}`;
}

export function stkPassword(cfg, timestamp) {
  return Buffer.from(`${cfg.shortcode}${cfg.passkey}${timestamp}`).toString("base64");
}

let tokenCache = { value: "", expiresAt: 0, key: "" };

export async function darajaToken(cfg, fetchImpl = fetch) {
  const cacheKey = `${cfg.env}:${cfg.consumerKey}`;
  if (tokenCache.value && tokenCache.key === cacheKey && tokenCache.expiresAt > Date.now() + 30000) {
    return tokenCache.value;
  }
  const basic = Buffer.from(`${cfg.consumerKey}:${cfg.consumerSecret}`).toString("base64");
  const res = await fetchImpl(`${cfg.baseUrl}/oauth/v1/generate?grant_type=client_credentials`, {
    headers: { Authorization: `Basic ${basic}` },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.access_token) {
    throw new Error(`Daraja login failed (${res.status}). Check DARAJA_CONSUMER_KEY / DARAJA_CONSUMER_SECRET and DARAJA_ENV in Vercel.`);
  }
  const ttlMs = Math.max(60, Number(data.expires_in) || 3599) * 1000;
  tokenCache = { value: data.access_token, expiresAt: Date.now() + ttlMs, key: cacheKey };
  return tokenCache.value;
}

async function darajaPost(cfg, path, payload, fetchImpl = fetch) {
  const token = await darajaToken(cfg, fetchImpl);
  const res = await fetchImpl(`${cfg.baseUrl}${path}`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const data = await res.json().catch(() => ({}));
  return { status: res.status, ok: res.ok, data };
}

// Sends the PIN prompt to the customer's phone.
export async function initiateStk(cfg, { phone, amount, callbackUrl, accountReference }, fetchImpl = fetch) {
  const timestamp = darajaTimestamp();
  const payload = {
    BusinessShortCode: cfg.shortcode,
    Password: stkPassword(cfg, timestamp),
    Timestamp: timestamp,
    TransactionType: cfg.transactionType,
    Amount: Math.round(Number(amount)),
    PartyA: phone,
    PartyB: cfg.shortcode,
    PhoneNumber: phone,
    CallBackURL: callbackUrl,
    AccountReference: String(accountReference || "YOBIH").slice(0, 12),
    TransactionDesc: "Yobih Premium",
  };
  const { status, data } = await darajaPost(cfg, "/mpesa/stkpush/v1/processrequest", payload, fetchImpl);
  if (String(data.ResponseCode) !== "0" || !data.CheckoutRequestID) {
    throw new Error(data.errorMessage || data.ResponseDescription || data.CustomerMessage ||
      `M-Pesa could not send the prompt (${status}). Please try again.`);
  }
  return {
    merchantRequestId: data.MerchantRequestID || "",
    checkoutRequestId: data.CheckoutRequestID,
    customerMessage: data.CustomerMessage || "Check your phone and enter your M-Pesa PIN.",
  };
}

// Asks Daraja for the final state (used when the callback is slow/missed).
// Returns { state: "paid" | "failed" | "pending", resultCode, resultDesc }.
export async function queryStk(cfg, checkoutRequestId, fetchImpl = fetch) {
  const timestamp = darajaTimestamp();
  const { data } = await darajaPost(cfg, "/mpesa/stkpushquery/v1/query", {
    BusinessShortCode: cfg.shortcode,
    Password: stkPassword(cfg, timestamp),
    Timestamp: timestamp,
    CheckoutRequestID: checkoutRequestId,
  }, fetchImpl);
  const code = data.ResultCode === undefined ? "" : String(data.ResultCode);
  if (code === "0") return { state: "paid", resultCode: 0, resultDesc: data.ResultDesc || "Success" };
  // 500.001.1001 = "The transaction is being processed" — still pending.
  if (String(data.errorCode || "") === "500.001.1001" || /being processed/i.test(data.errorMessage || "")) {
    return { state: "pending", resultCode: null, resultDesc: "Processing" };
  }
  if (code !== "") return { state: "failed", resultCode: Number(code), resultDesc: data.ResultDesc || "Payment failed" };
  return { state: "pending", resultCode: null, resultDesc: data.errorMessage || "Processing" };
}

// Normalises the Daraja callback body into a flat object (or null).
export function parseCallback(bodyJson) {
  const cb = bodyJson?.Body?.stkCallback;
  if (!cb || !cb.CheckoutRequestID) return null;
  const meta = {};
  for (const item of cb.CallbackMetadata?.Item || []) meta[item.Name] = item.Value;
  return {
    merchantRequestId: cb.MerchantRequestID || "",
    checkoutRequestId: cb.CheckoutRequestID,
    resultCode: Number(cb.ResultCode),
    resultDesc: String(cb.ResultDesc || ""),
    amount: meta.Amount === undefined ? null : Number(meta.Amount),
    receipt: meta.MpesaReceiptNumber ? String(meta.MpesaReceiptNumber) : "",
    phone: meta.PhoneNumber ? normalizePhone(String(meta.PhoneNumber)) : "",
    transactionDate: meta.TransactionDate ? String(meta.TransactionDate) : "",
  };
}

// Pure decision: may this callback activate Premium for this payment row?
// Amount and phone must match what we sent; the amount in an STK prompt is
// fixed by us, so a mismatch means the callback is not for this payment.
export function verifyCallback(row, cb) {
  if (!row || !cb) return { ok: false, reason: "unknown payment" };
  if (row.checkout_request_id !== cb.checkoutRequestId) return { ok: false, reason: "checkout id mismatch" };
  if (cb.resultCode !== 0) return { ok: false, reason: "payment not completed" };
  if (cb.amount === null || Math.round(cb.amount) !== Math.round(Number(row.amount_kes))) {
    return { ok: false, reason: "amount mismatch" };
  }
  if (!cb.phone || cb.phone !== row.phone) return { ok: false, reason: "phone mismatch" };
  return { ok: true, reason: "" };
}
