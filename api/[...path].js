// api/[...path].js - Proxy ya BERA
export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, x-api-key");
  if (req.method === "OPTIONS") return res.status(200).end();

  const BASE = (process.env.BERA_API_BASE || "https://beratech.loc.cc").replace(/\/$/, "");
  const API_KEY = (process.env.BERA_API_KEY || "").trim();

  if (!API_KEY) {
    return res.status(500).json({ success: false, error: "BERA_API_KEY missing" });
  }

  // path inakuja kama ["bera","movies","search"] kwa sababu file iko api/[...path].js
  let parts = Array.isArray(req.query.path) ? req.query.path : [req.query.path].filter(Boolean);

  // TOA "bera" ya mwanzo - ndio iliyokuwa inaharibu URL
  if (parts[0] === "bera") parts = parts.slice(1);

  let path = parts.join("/");

  // Home inaita /api/bera peke yake - mpe default ya movies/list
  if (!path || path === "movies") path = "movies/list";

  const url = new URL(`${BASE}/api/${path}`);

  for (const [k, v] of Object.entries(req.query)) {
    if (k === "path") continue;
    if (["key", "apikey", "api_key", "apiKey", "debug"].includes(k)) continue;
    if (v !== undefined && v !== null && v !== "") url.searchParams.set(k, String(v));
  }

  url.searchParams.set("api_key", API_KEY); // PEKEE

  try {
    const r = await fetch(url.toString(), {
      headers: { "x-api-key": API_KEY, "Accept": "application/json" },
    });
    const text = await r.text();
    res.setHeader("Content-Type", "application/json");
    return res.status(r.status).send(text);
  } catch (e) {
    return res.status(500).json({ success: false, error: e.message });
  }
}
