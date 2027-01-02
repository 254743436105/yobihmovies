// api/[...path].js - COMPLETE - Proxy BERA JSON + HLS
export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, x-api-key");
  if (req.method === "OPTIONS") return res.status(200).end();

  const BASE = "https://api.beratech.loc.cc";
  const API_KEY = (process.env.BERA_API_KEY || "").trim();
  if (!API_KEY) return res.status(500).json({ success: false, error: "BERA_API_KEY missing" });

  let parts = Array.isArray(req.query.path) ? req.query.path : [req.query.path].filter(Boolean);
  if (parts[0] === "bera") parts = parts.slice(1);
  let path = parts.join("/");
  if (!path || path === "movies") path = "movies/list";

  const url = new URL(`${BASE}/api/${path}`);
  for (const [k, v] of Object.entries(req.query)) {
    if (k === "path") continue;
    if (["key", "apikey", "api_key", "apiKey", "debug"].includes(k)) continue;
    if (v !== undefined && v !== null && v !== "") url.searchParams.set(k, String(v));
  }
  if (path.includes("hls")) {
    url.searchParams.set("api_key", API_KEY);
    url.searchParams.set("apiKey", API_KEY);
  }

  try {
    const r = await fetch(url.toString(), {
      headers: { "x-api-key": API_KEY, "User-Agent": "YobihMovies/1.0", "Accept": "*/*" },
      redirect: "follow",
    });
    const buf = Buffer.from(await r.arrayBuffer());
    const ct = r.headers.get("content-type") || "application/json";
    res.setHeader("Content-Type", ct);
    res.setHeader("Cache-Control", "no-cache");
    return res.status(r.status).send(buf);
  } catch (e) {
    return res.status(500).json({ success: false, error: e.message });
  }
}
