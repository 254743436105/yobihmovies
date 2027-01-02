// api/bera/[...path].js
// Proxy kamili ya BERA TECH - inatuma api_key PEKEE kama direct iliyofanya kazi

export default async function handler(req, res) {
  // CORS - ili Home iweze kuita proxy kutoka browser
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, x-api-key, Authorization");

  if (req.method === "OPTIONS") {
    return res.status(200).end();
  }

  const BASE = (process.env.BERA_API_BASE || "https://beratech.loc.cc").replace(/\/$/, "");
  const API_KEY = (process.env.BERA_API_KEY || "").trim();

  if (!API_KEY) {
    return res.status(500).json({ success: false, error: "BERA_API_KEY missing in Vercel" });
  }

  // Chukua path baada ya /api/bera/  ->  movies/search, movies/list, n.k
  const parts = Array.isArray(req.query.path) ? req.query.path : [req.query.path].filter(Boolean);
  const path = parts.join("/");

  if (!path) {
    return res.status(400).json({ success: false, error: "No bera path" });
  }

  // Jenga URL: https://beratech.loc.cc/api/<path>
  const url = new URL(`${BASE}/api/${path}`);

  // Kopi query zote ZA ASILI - isipokuwa zile za key
  // Tunaziondoa key / apikey / api_key za zamani ili zisichanganye beratech
  for (const [k, v] of Object.entries(req.query)) {
    if (k === "path") continue;
    if (["key", "apikey", "api_key", "apiKey", "debug"].includes(k)) continue;
    if (v !== undefined && v !== null && v !== "") {
      url.searchParams.set(k, String(v));
    }
  }

  // Tuma api_key PEKEE - kama direct test iliyofanya kazi
  url.searchParams.set("api_key", API_KEY);

  try {
    const r = await fetch(url.toString(), {
      method: req.method === "POST" ? "POST" : "GET",
      headers: {
        "x-api-key": API_KEY,
        "Accept": "application/json",
      },
    });

    const text = await r.text();

    // Rudisha kama ilivyotoka beratech, bila kuibadilisha
    res.setHeader("Content-Type", "application/json");
    return res.status(r.status).send(text);

  } catch (e) {
    return res.status(500).json({ success: false, error: "Proxy failed: " + e.message });
  }
}
