
// BERA API proxy for YobihMovies.
// Keep BERA_API_KEY on Vercel Environment Variables.

import { send, fail, method } from "../http.js";

const BASE = (process.env.BERA_API_BASE || "https://api.beratech.loc.cc").replace(/\/+$/, "");
const ID = "[A-Za-z0-9_-]+";

const SAFE = [
  /^\/api\/movies\/(home|search|top10|trending|genres|providers)$/,
  new RegExp(`^/api/movies/(movie|detail|stream/movie|download/movie)/${ID}$`),
  new RegExp(`^/api/movies/play/(?:${ID}|movie/${ID})$`),
  new RegExp(`^/api/movies/(stream|play|download)/tv/${ID}/\\d+/\\d+$`),
  /^\/api\/movies\/lists\/[a-z0-9-]+$/i,
  /^\/api\/movies\/(discover|popular|top-rated|upcoming|now-playing)$/
];

function allowed(path) {
  return typeof path === "string" && SAFE.some(r => r.test(path));
}

function isPlaybackPath(path, mode) {
  if (mode === "play") {
    return new RegExp(`^/api/movies/play/(?:${ID}|movie/${ID}|tv/${ID}/\\d+/\\d+)$`).test(path);
  }

  if (mode === "download") {
    return new RegExp(`^/api/movies/download/(?:movie/${ID}|tv/${ID}/\\d+/\\d+)$`).test(path);
  }

  return true;
}

function queryFrom(req) {
  try {
    return Object.fromEntries(new URL(req.url, "http://local").searchParams);
  } catch {
    return {};
  }
}

function safeExternalUrl(value) {
  try {
    const u = new URL(value);
    if (u.protocol !== "https:") return false;

    const h = u.hostname.toLowerCase();

    if (
      h === "localhost" ||
      h.endsWith(".localhost") ||
      h === "127.0.0.1" ||
      h === "::1" ||
      h.startsWith("10.") ||
      h.startsWith("192.168.") ||
      h.startsWith("169.254.") ||
      /^172\.(1[6-9]|2\d|3[01])\./.test(h)
    ) return false;

    return true;
  } catch {
    return false;
  }
}

function findMediaUrl(value, depth = 0) {
  if (!value || depth > 8) return "";

  if (typeof value === "string") {
    const v = value.trim();

    if (
      safeExternalUrl(v) &&
      /\.(m3u8|mp4|mpd|webm)(?:[?#]|$)/i.test(v)
    ) return v;

    return "";
  }

  if (Array.isArray(value)) {
    for (const item of value) {
      const found = findMediaUrl(item, depth + 1);
      if (found) return found;
    }
    return "";
  }

  if (typeof value === "object") {
    const preferred = [
      "url",
      "streamUrl",
      "stream_url",
      "playUrl",
      "play_url",
      "videoUrl",
      "video_url",
      "file",
      "link",
      "src",
      "hls",
      "m3u8",
      "mp4",
      "downloadUrl",
      "download_url",
      "source",
      "sources",
      "stream",
      "playback",
      "result"
    ];

    for (const key of preferred) {
      if (value[key]) {
        const found = findMediaUrl(value[key], depth + 1);
        if (found) return found;
      }
    }

    for (const [key, child] of Object.entries(value)) {
      if (!/poster|image|thumbnail|logo/i.test(key)) {
        const found = findMediaUrl(child, depth + 1);
        if (found) return found;
      }
    }
  }

  return "";
}

async function requestBera(path, params, key, req, timeout = 45000) {
  const qs = new URLSearchParams();

  for (const [k, v] of Object.entries(params || {})) {
    if (v != null && v !== "") qs.set(k, String(v));
  }

  const url = BASE + path + (qs.size ? "?" + qs.toString() : "");

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeout);

  try {
    return await fetch(url, {
      method: req.method === "HEAD" ? "HEAD" : "GET",
      headers: {
        "x-api-key": key,
        "User-Agent": "YobihMovies/1.2",
        ...(req.headers.range ? { Range: req.headers.range } : {})
      },
      signal: controller.signal,
      redirect: "follow"
    });
  } finally {
    clearTimeout(timer);
  }
}

function forwardHeaders(res, upstream) {
  for (const h of [
    "content-length",
    "content-range",
    "accept-ranges",
    "etag",
    "last-modified"
  ]) {
    const v = upstream.headers.get(h);
    if (v) res.setHeader(h, v);
  }
}

async function pipeResponse(req, res, upstream, disposition = "inline") {
  res.status(upstream.status);
  res.setHeader(
    "Content-Type",
    upstream.headers.get("content-type") || "application/octet-stream"
  );
  res.setHeader("Cache-Control", "private, no-store");
  res.setHeader("Content-Disposition", disposition);

  forwardHeaders(res, upstream);

  if (req.method === "HEAD" || !upstream.body) return res.end();

  const reader = upstream.body.getReader();
  let closed = false;

  req.on?.("close", () => {
    closed = true;
    reader.cancel().catch(() => {});
  });

  try {
    for (;;) {
      const { done, value } = await reader.read();

      if (done || closed) break;

      if (!res.write(Buffer.from(value))) {
        await new Promise(resolve => res.once("drain", resolve));
      }
    }
  } catch {
    // Client disconnected.
  }

  return res.end();
}

export default async function handler(req, res) {
  if (!method(req, res, ["GET", "HEAD"])) return;

  const key = process.env.BERA_API_KEY || "";

  if (!key) {
    return send(res, 503, {
      success: false,
      code: "BERA_NOT_CONFIGURED",
      error: "Add BERA_API_KEY in Vercel Environment Variables and redeploy."
    });
  }

  const q = queryFrom(req);
  const path = String(q.endpoint || "").trim().replace(/\/+$/, "");
  const mode = String(q.mode || "json").trim().toLowerCase();

  delete q.endpoint;
  delete q.mode;

  if (!allowed(path)) {
    return fail(res, 400, "Unsupported BERA endpoint.");
  }

  if (
    (mode === "play" || mode === "download") &&
    !isPlaybackPath(path, mode)
  ) {
    return send(res, 400, {
      success: false,
      code: "BERA_PLAYBACK_ROUTE_NOT_ALLOWED",
      error: `Unsupported BERA ${mode} endpoint: ${path}.`,
      receivedEndpoint: path
    });
  }

  if (!["json", "play", "download"].includes(mode)) {
    return fail(res, 400, "Unsupported BERA request mode.");
  }

  try {
    const upstream = await requestBera(
      path,
      q,
      key,
      req,
      mode === "json" ? 30000 : 90000
    );

    const type = (upstream.headers.get("content-type") || "").toLowerCase();

    if (!upstream.ok) {
      const raw = await upstream.text();
      let detail = {};

      try {
        detail = JSON.parse(raw);
      } catch {
        detail = {};
      }

      let message = detail.error || detail.message || "";

      if (!message && upstream.status === 502) {
        message = "BERA movie source returned 502 Bad Gateway. Retry later.";
      }

      if (!message) {
        message = upstream.status === 401
          ? "BERA rejected the API key. Check that it is active."
          : `BERA request failed (HTTP ${upstream.status}).`;
      }

      return send(res, upstream.status === 401 ? 503 : upstream.status, {
        success: false,
        code: upstream.status === 401 ? "BERA_KEY_INVALID" : "BERA_UPSTREAM",
        error: String(message).replace(/<[^>]*>/g, " ").slice(0, 300),
        upstreamStatus: upstream.status
      });
    }

    if (type.includes("json") || type.includes("text/")) {
      const raw = await upstream.text();
      let data;

      try {
        data = JSON.parse(raw);
      } catch {
        data = {
          success: false,
          error: "BERA returned text instead of JSON.",
          response: raw.slice(0, 250)
        };
      }

      if (mode === "play" || mode === "download") {
        const mediaUrl = findMediaUrl(data);

        return send(res, 200, {
          success: !!mediaUrl,
          mediaUrl,
          data,
          error: mediaUrl
            ? ""
            : (data.error || data.message || "BERA did not return a direct media URL.")
        });
      }

      res.status(upstream.status);
      res.setHeader("Content-Type", "application/json; charset=utf-8");
      res.setHeader("Cache-Control", "no-store");

      return res.end(JSON.stringify(data));
    }

    if (mode === "json") {
      return pipeResponse(req, res, upstream, "inline");
    }

    const disposition = mode === "download"
      ? 'attachment; filename="yobih-download"'
      : "inline";

    return pipeResponse(req, res, upstream, disposition);

  } catch (e) {
    return fail(
      res,
      502,
      e?.name === "AbortError"
        ? "BERA request timed out. Try again."
        : "Could not connect to BERA. Check API base URL and deployment logs."
    );
  }
}
