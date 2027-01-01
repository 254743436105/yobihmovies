// Bera Tech Movies API proxy. The API key is server-side only.
import { send, fail, method } from "../http.js";
const BASE = "https://api.beratech.loc.cc";
const BACKUP = "https://hdhhdhdjdnn.vercel.app";
const SAFE = [
  /^\/api\/movies\/(home|search|top10|trending|genres|providers)$/,
  /^\/api\/movies\/(movie|detail|stream\/movie|play\/movie|download\/movie)\/\d+$/,
  /^\/api\/movies\/(stream|play|download)\/tv\/\d+\/\d+\/\d+$/,
  /^\/api\/movies\/lists\/[a-z0-9-]+$/i,
  /^\/api\/movies\/(discover|popular|top-rated|upcoming|now-playing)$/
];
const FILE = /^\/api\/movies\/(play|download)\/(movie\/\d+|tv\/\d+\/\d+\/\d+)$/;
function allowed(path) { return typeof path === "string" && SAFE.some(r => r.test(path)); }
function queryFrom(req) {
  try { return Object.fromEntries(new URL(req.url, "http://local").searchParams); } catch { return {}; }
}
async function upstream(path, params, key, timeout = 25000, range = "") {
  const qs = new URLSearchParams(params || {});
  const url = BASE + path + (qs.size ? "?" + qs : "");
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeout);
  try {
    let response = await fetch(url, { headers: { "x-api-key": key, "User-Agent": "YobihMovies/1.0", ...(range ? { Range: range } : {}) }, signal: controller.signal, redirect: "follow" });
    if (response.status === 403) {
      // Some CDN clients are rejected on the primary host; the documented backup
      // uses the same routes and key.
      const backupUrl = BACKUP + path + (qs.size ? "?" + qs : "");
      response = await fetch(backupUrl, { headers: { "x-api-key": key, "User-Agent": "YobihMovies/1.0", ...(range ? { Range: range } : {}) }, signal: controller.signal, redirect: "follow" });
    }
    return response;
  } finally { clearTimeout(timer); }
}
export default async function handler(req, res) {
  if (!method(req, res, ["GET"])) return;
  const key = process.env.BERA_API_KEY || "";
  if (!key) return send(res, 503, { success: false, code: "BERA_NOT_CONFIGURED", error: "BERA_API_KEY is not configured in Vercel." });
  const q = queryFrom(req);
  const path = String(q.endpoint || "");
  delete q.endpoint;
  const mode = q.mode || "";
  const isFile = mode === "play" || mode === "download";
  delete q.mode;
  if (!allowed(path) || (isFile && !FILE.test(path))) return fail(res, 400, "Unsupported BERA endpoint.");
  try {
    const response = await upstream(path, q, key, isFile ? 90000 : 25000, req.headers.range || "");
    if (!response.ok) {
      const raw = await response.text();
      let data; try { data = JSON.parse(raw); } catch { data = { error: raw.slice(0, 300) }; }
      const status = response.status === 401 ? 503 : response.status;
      return send(res, status, { success: false, code: response.status === 401 ? "BERA_KEY_INVALID" : "BERA_UPSTREAM", error: data.error || (response.status === 401 ? "BERA key is missing, invalid, or expired." : "BERA request failed."), upstreamStatus: response.status });
    }
    if (!isFile) {
      const raw = await response.text();
      res.status(response.status).setHeader("Content-Type", "application/json; charset=utf-8");
      res.setHeader("Cache-Control", /\/search|\/home|\/top10|\/trending/.test(path) ? "public, s-maxage=120, stale-while-revalidate=300" : "no-store");
      return res.end(raw);
    }
    res.status(response.status);
    const contentType = response.headers.get("content-type") || "video/mp4";
    res.setHeader("Content-Type", contentType);
    res.setHeader("Cache-Control", "private, no-store");
    const filename = (path.match(/movie\/(\d+)/) ? "yobih-movie-" + RegExp.$1 : "yobih-episode") + ".mp4";
    if (mode === "download") res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);
    else res.setHeader("Content-Disposition", "inline");
    for (const h of ["content-length", "content-range", "accept-ranges", "etag"]) { const v = response.headers.get(h); if (v) res.setHeader(h, v); }
    if (!response.body) return res.end();
    const reader = response.body.getReader();
    req.on?.("close", () => reader.cancel().catch(() => {}));
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      if (!res.write(Buffer.from(value))) await new Promise(resolve => res.once("drain", resolve));
    }
    return res.end();
  } catch (e) {
    return fail(res, 502, e?.name === "AbortError" ? "BERA request timed out. Try again." : "Could not connect to BERA API.");
  }
}
