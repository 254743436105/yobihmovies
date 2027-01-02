import { send, fail, method } from "../http.js";
const BASE = (process.env.BERA_API_BASE || "https://api.beratech.loc.cc").replace(/\/+$/, "");
const API_KEY = process.env.BERA_API_KEY || "";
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
function getPath(req) {
  const qPath = req.query?.path || req.query?.p;
  if (typeof qPath === "string" && qPath.startsWith("/api/")) return qPath.replace(/\/+$/, "");
  const route = String(req.query?.route || "");
  if (route.startsWith("bera/")) return ("/api/" + route.slice(5)).replace(/\/+$/, "");
  try {
    const pathname = new URL(req.url, "https://localhost").pathname.replace(/\/+$/, "");
    if (pathname.startsWith("/api/bera/")) return ("/api/" + pathname.slice(10)).replace(/\/+$/, "");
    if (pathname.startsWith("/api/")) return pathname;
  } catch {}
  return "/api/bera";
}
function isSafe(path) {
  if (path.includes("..") || path.includes("\\") || path.includes("//")) return false;
  return SAFE.some((pattern) => pattern.test(path));
}
function getUpstreamUrl(req, path) {
  const incoming = new URL(req.url, "https://localhost");
  const target = new URL(BASE + path);
  incoming.searchParams.forEach((value, key) => {
    if (["apikey", "api_key", "key", "route", "path", "p", "bera", "debug"].includes(key.toLowerCase())) return;
    target.searchParams.append(key, value);
  });
  return target;
}
export default async function bera(req, res) {
  if (!method(req, res, ["GET", "HEAD", "OPTIONS"])) return;
  if (req.method === "OPTIONS") {
    res.setHeader("Access-Control-Allow-Origin", "*");
    res.setHeader("Access-Control-Allow-Methods", "GET, HEAD, OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Range, Content-Type, x-api-key, Authorization");
    return res.status(204).end();
  }
  // DEBUG - fungua /api/bera/movies/search?q=Avengers&debug=1
  if (req.query?.debug === "1") {
    return res.status(200).json({
      hasKey: !!API_KEY,
      keyLength: API_KEY.length,
      keyStart: API_KEY.slice(0, 4),
      keyEnd: API_KEY.slice(-4),
      base: BASE,
      hasSpace: API_KEY.includes(" ") || API_KEY.includes("\n")
    });
  }
  try {
    const path = getPath(req);
    if (!isSafe(path)) return fail(res, 404, "Unsupported BERA endpoint: " + path);
    if (!API_KEY) return fail(res, 500, "BERA_API_KEY is missing on server");
    const target = getUpstreamUrl(req, path);
    target.searchParams.set("key", API_KEY);
    target.searchParams.set("apikey", API_KEY);
    target.searchParams.set("api_key", API_KEY);
    const headers = {
      Accept: req.headers.accept || "*/*",
      "User-Agent": req.headers["user-agent"] || "YobihMovies",
      "x-api-key": API_KEY,
      "X-API-KEY": API_KEY,
      "Authorization": "Bearer " + API_KEY,
      "apikey": API_KEY
    };
    if (req.headers.range) headers.Range = req.headers.range;
    const upstream = await fetch(target.toString(), { method: req.method, headers, redirect: "follow" });
    const contentType = upstream.headers.get("content-type") || "";
    res.setHeader("Access-Control-Allow-Origin", "*");
    res.setHeader("Access-Control-Expose-Headers", "Content-Length, Content-Range, Accept-Ranges");
    if (upstream.status === 404) return fail(res, 404, "BERA endpoint or media not found");
    if (upstream.status >= 500) return fail(res, upstream.status, "BERA upstream server error");
    if (contentType.includes("application/json")) {
      const data = await upstream.json();
      res.setHeader("Content-Type", "application/json");
      return res.status(upstream.status).json(data);
    }
    if (!upstream.body) return fail(res, 502, "BERA returned an empty response");
    res.statusCode = upstream.status;
    ["content-type", "content-length", "content-range", "accept-ranges", "cache-control"].forEach((header) => {
      const value = upstream.headers.get(header);
      if (value) res.setHeader(header, value);
    });
    if (req.method === "HEAD") return res.end();
    const reader = upstream.body.getReader();
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      res.write(Buffer.from(value));
    }
    return res.end();
  } catch (error) {
    console.error("BERA handler error:", error);
    return fail(res, 502, "Unable to connect to BERA API");
  }
}
