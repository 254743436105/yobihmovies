// BERA API proxy. Keep BERA_API_KEY on the server (Vercel Environment Variables).
// Supports catalogue JSON, playback resolution, byte-range media proxying and downloads.
import { send, fail, method } from "../http.js";

const BASE = (process.env.BERA_API_BASE || "https://api.beratech.loc.cc").replace(/\/+$/, "");
const ID = "[A-Za-z0-9_-]+";
const SAFE = [
  /^\/api\/movies\/(home|search|top10|trending|genres|providers)$/,
  new RegExp(`^/api/movies/(movie|detail|stream/movie|download/movie)/${ID}$`),
  new RegExp(`^/api/movies/play/${ID}$`),
  new RegExp(`^/api/movies/(stream|play|download)/tv/${ID}/\\d+/\\d+$`),
  /^\/api\/movies\/lists\/[a-z0-9-]+$/i,
  /^\/api\/movies\/(discover|popular|top-rated|upcoming|now-playing)$/
];
function isPlaybackPath(path, mode) {
  if (mode === "play") {
    return new RegExp(`^/api/movies/play/(?:${ID}|tv/${ID}/\\d+/\\d+)$`).test(path);
  }
  if (mode === "download") {
    return new RegExp(`^/api/movies/download/(?:movie/${ID}|tv/${ID}/\\d+/\\d+)$`).test(path);
  }
  return true;
}
const CATALOG_CACHE = /\/(home|search|top10|trending)(?:\?|$)/;

function queryFrom(req) {
  try { return Object.fromEntries(new URL(req.url, "http://local").searchParams); }
  catch { return {}; }
}
function allowed(path) { return typeof path === "string" && SAFE.some(r => r.test(path)); }
function safeExternalUrl(value) {
  try {
    const u = new URL(value);
    if (u.protocol !== "https:") return false;
    const h = u.hostname.toLowerCase();
    if (h === "localhost" || h.endsWith(".localhost") || h === "127.0.0.1" || h === "::1" || h.startsWith("10.") || h.startsWith("192.168.") || h.startsWith("169.254.") || /^172\.(1[6-9]|2\d|3[01])\./.test(h)) return false;
    return true;
  } catch { return false; }
}
function findMediaUrl(value, depth = 0) {
  if (!value || depth > 6) return "";
  if (typeof value === "string") return safeExternalUrl(value) && /\.(m3u8|mp4|mpd|webm)(?:[?#]|$)/i.test(value) ? value : "";
  if (Array.isArray(value)) {
    for (const item of value) { const found = findMediaUrl(item, depth + 1); if (found) return found; }
    return "";
  }
  if (typeof value === "object") {
    const preferred = ["url", "streamUrl", "stream_url", "playUrl", "play_url", "videoUrl", "video_url", "file", "link", "src", "hls", "m3u8", "mp4", "downloadUrl", "download_url"];
    for (const k of preferred) if (value[k]) {
      const found = findMediaUrl(value[k], depth + 1); if (found) return found;
    }
    for (const [k, v] of Object.entries(value)) if (!/poster|image|thumbnail|logo/i.test(k)) {
      const found = findMediaUrl(v, depth + 1); if (found) return found;
    }
  }
  return "";
}
async function requestBera(path, params, key, req, timeout = 45000) {
  const qs = new URLSearchParams();
  for (const [k, v] of Object.entries(params || {})) if (v != null && v !== "") qs.set(k, String(v));
  const url = BASE + path + (qs.size ? "?" + qs.toString() : "");
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeout);
  try {
    return await fetch(url, {
      method: req.method === "HEAD" ? "HEAD" : "GET",
      headers: { "x-api-key": key, "User-Agent": "YobihMovies/1.1", ...(req.headers.range ? { Range: req.headers.range } : {}) },
      signal: controller.signal,
      redirect: "follow"
    });
  } finally { clearTimeout(timer); }
}
function forwardHeaders(res, upstream) {
  for (const h of ["content-length", "content-range", "accept-ranges", "etag", "last-modified"]) {
    const v = upstream.headers.get(h); if (v) res.setHeader(h, v);
  }
}
async function pipeResponse(req, res, upstream, disposition = "inline") {
  res.status(upstream.status);
  res.setHeader("Content-Type", upstream.headers.get("content-type") || "application/octet-stream");
  res.setHeader("Cache-Control", "private, no-store");
  res.setHeader("Content-Disposition", disposition);
  forwardHeaders(res, upstream);
  if (req.method === "HEAD" || !upstream.body) return res.end();
  const reader = upstream.body.getReader();
  let closed = false;
  req.on?.("close", () => { closed = true; reader.cancel().catch(() => {}); });
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done || closed) break;
      if (!res.write(Buffer.from(value))) await new Promise(resolve => res.once("drain", resolve));
    }
  } catch { /* Client disconnected or paused. */ }
  return res.end();
}

export default async function handler(req, res) {
  if (!method(req, res, ["GET", "HEAD"])) return;
  const key = process.env.BERA_API_KEY || "";
  if (!key) return send(res, 503, { success: false, code: "BERA_NOT_CONFIGURED", error: "Add BERA_API_KEY in Vercel → Settings → Environment Variables, then redeploy." });
  const q = queryFrom(req);
  const path = String(q.endpoint || "").trim().replace(/\/+$/, "");
  const mode = String(q.mode || "json").trim().toLowerCase();
  delete q.endpoint; delete q.mode;
  if (!allowed(path)) return fail(res, 400, "Unsupported BERA endpoint.");
  if ((mode === "play" || mode === "download") && !isPlaybackPath(path, mode)) {
    return send(res, 400, {
      success: false,
      code: "BERA_PLAYBACK_ROUTE_NOT_ALLOWED",
      error: `Unsupported BERA ${mode} endpoint: ${path}. Expected a movie ID or a TV ID/season/episode route.`,
      receivedEndpoint: path
    });
  }
  if (!["json", "play", "download"].includes(mode)) return fail(res, 400, "Unsupported BERA request mode.");

  try {
    const upstream = await requestBera(path, q, key, req, mode === "json" ? 30000 : 90000);
    const type = (upstream.headers.get("content-type") || "").toLowerCase();
    if (!upstream.ok) {
      const raw = await upstream.text();
      let detail = {}; try { detail = JSON.parse(raw); } catch { detail = {}; }
      const status = upstream.status === 401 ? 503 : upstream.status;
      let message = detail.error || detail.message || "";
      if (!message && upstream.status === 502) message = "BERA's movie source returned 502 Bad Gateway. Retry shortly; this may be temporary on BERA's side.";
      if (!message) message = upstream.status === 401 ? "BERA rejected the API key. Check that it is active." : `BERA request failed (HTTP ${upstream.status}).`;
      // Never send an upstream HTML error page into the frontend/player.
      message = String(message).replace(/<script[\s\S]*?<\/script>/gi, " ").replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim().slice(0, 300);
      return send(res, status, { success: false, code: upstream.status === 401 ? "BERA_KEY_INVALID" : "BERA_UPSTREAM", error: message, upstreamStatus: upstream.status });
    }

    // The /play endpoint may return JSON containing a signed media URL rather than video bytes.
    // Preserve that JSON so the page can choose MP4, HLS, or another supported player.
    if (type.includes("json") || type.includes("text/")) {
      const raw = await upstream.text();
      let data; try { data = JSON.parse(raw); } catch { data = { success: false, error: "BERA returned text instead of a playable media response.", response: raw.slice(0, 250) }; }
      if (mode === "play" || mode === "download") {
        const mediaUrl = findMediaUrl(data);
        return send(res, 200, { success: !!mediaUrl, mediaUrl, data, error: mediaUrl ? "" : (data.error || data.message || "BERA did not return a direct media URL for this title.") });
      }
      res.status(upstream.status).setHeader("Content-Type", "application/json; charset=utf-8");
      res.setHeader("Cache-Control", CATALOG_CACHE.test(path) ? "public, s-maxage=90, stale-while-revalidate=180" : "no-store");
      return res.end(JSON.stringify(data));
    }

    if (mode === "json") return pipeResponse(req, res, upstream, "inline");
    const ext = mode === "download" ? "attachment; filename=\"yobih-download\"" : "inline";
    return pipeResponse(req, res, upstream, ext);
  } catch (e) {
    return fail(res, 502, e?.name === "AbortError" ? "BERA request timed out. Try again." : "Could not connect to BERA. Check the API base URL and deployment logs.");
  }
}
