
import { send, fail, method } from "../http.js";

const BASE = (
  process.env.BERA_API_BASE || "https://api.beratech.loc.cc"
).replace(/\/+$/, "");

const API_KEY = process.env.BERA_API_KEY || "";
const SEGMENT_HOST = "https://seg.beratech.loc.cc";

const SAFE = [
  /^\/api\/movies\/home$/,
  /^\/api\/movies\/search$/,
  /^\/api\/movies\/top10$/,
  /^\/api\/movies\/trending$/,
  /^\/api\/movies\/genres$/,
  /^\/api\/movies\/providers$/,
  /^\/api\/movies\/detail\/[A-Za-z0-9_-]+$/,
  /^\/api\/movies\/movie\/[A-Za-z0-9_-]+$/,
  /^\/api\/movies\/download\/[A-Za-z0-9_-]+$/,
  /^\/api\/movies\/download\/movie\/[A-Za-z0-9_-]+$/,
  /^\/api\/movies\/download\/tv\/[A-Za-z0-9_-]+\/\d+\/\d+$/,
  /^\/api\/movies\/stream\/movie\/[A-Za-z0-9_-]+$/,
  /^\/api\/movies\/stream\/tv\/[A-Za-z0-9_-]+\/\d+\/\d+$/,
  /^\/api\/movies\/play\/[A-Za-z0-9_-]+$/,
  /^\/api\/movies\/hls\/[A-Za-z0-9_./-]+$/,
  /^\/api\/sports\/[A-Za-z0-9_./-]+$/,
  /^\/api\/tv\/[A-Za-z0-9_./-]+$/,
  /^\/api\/novels\/[A-Za-z0-9_./-]+$/
];

function getPath(url) {
  const pathname = url.pathname.replace(/\/+$/, "");
  return pathname.startsWith("/api/") ? pathname : `/api${pathname}`;
}

function isSafe(path) {
  if (path.includes("..") || path.includes("\\") || path.includes("//")) {
    return false;
  }

  return SAFE.some((pattern) => pattern.test(path));
}

function getUpstreamUrl(req, path) {
  const incoming = new URL(req.url);
  const target = new URL(BASE + path);

  incoming.searchParams.forEach((value, key) => {
    if (key.toLowerCase() !== "apikey" &&
        key.toLowerCase() !== "api_key") {
      target.searchParams.append(key, value);
    }
  });

  return target;
}

function isPlaylist(contentType, path) {
  return (
    path.endsWith(".m3u8") ||
    contentType.includes("mpegurl")
  );
}

export default async function bera(req, res) {
  if (!method(req, res, ["GET", "HEAD", "OPTIONS"])) return;

  if (req.method === "OPTIONS") {
    res.setHeader("Access-Control-Allow-Origin", "*");
    res.setHeader("Access-Control-Allow-Methods", "GET, HEAD, OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Range, Content-Type");
    return res.status(204).end();
  }

  try {
    const incoming = new URL(req.url, "https://localhost");
    const path = getPath(incoming);

    if (!isSafe(path)) {
      return fail(res, 404, "Unsupported BERA endpoint");
    }

    if (!API_KEY) {
      return fail(res, 500, "BERA_API_KEY is missing on server");
    }

    const target = getUpstreamUrl(req, path);

    target.searchParams.set("key", API_KEY);

    const headers = {
      Accept: req.headers.accept || "*/*",
      "User-Agent": req.headers["user-agent"] || "YobihMovies"
    };

    if (req.headers.range) {
      headers.Range = req.headers.range;
    }

    const upstream = await fetch(target.toString(), {
      method: req.method,
      headers,
      redirect: "follow"
    });

    const contentType =
      upstream.headers.get("content-type") || "";

    res.setHeader("Access-Control-Allow-Origin", "*");
    res.setHeader("Access-Control-Expose-Headers",
      "Content-Length, Content-Range, Accept-Ranges");

    if (upstream.status === 404) {
      return fail(res, 404, "BERA endpoint or media not found");
    }

    if (upstream.status >= 500) {
      return fail(
        res,
        upstream.status,
        "BERA upstream server error"
      );
    }

    if (contentType.includes("application/json")) {
      const data = await upstream.json();

      res.setHeader("Content-Type", "application/json");
      return res.status(upstream.status).json(data);
    }

    if (!upstream.body) {
      return fail(res, 502, "BERA returned an empty response");
    }

    res.statusCode = upstream.status;

    [
      "content-type",
      "content-length",
      "content-range",
      "accept-ranges",
      "cache-control"
    ].forEach((header) => {
      const value = upstream.headers.get(header);
      if (value) res.setHeader(header, value);
    });

    if (isPlaylist(contentType, path)) {
      res.setHeader(
        "X-YobihMovies-HLS",
        "Playlist forwarded; segment URLs depend on BERA response"
      );
    }

    if (req.method === "HEAD") {
      return res.end();
    }

    const reader = upstream.body.getReader();

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      res.write(Buffer.from(value));
    }

    return res.end();

  } catch (error) {
    console.error("BERA handler error:", error);

    return fail(
      res,
      502,
      "Unable to connect to BERA API"
    );
  }
}
