
// api/bera/movies/hls/[id].js - HLS pekee
export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  if (req.method === "OPTIONS") return res.status(200).end();

  const BASE = "https://api.beratech.loc.cc";
  const API_KEY = (process.env.BERA_API_KEY || "").trim();
  const id = req.query.id;

  if (!id) return res.status(400).json({ success: false, error: "missing id" });
  if (!API_KEY) return res.status(500).json({ success: false, error: "BERA_API_KEY missing" });

  const q = { ...req.query };
  delete q.id; delete q.path; delete q.api_key; delete q.apiKey; delete q.key;

  const candidates = [`movies/hls/${id}`, `movies/${id}/hls`, `hls/${id}`];

  try {
    for (const cand of candidates) {
      const url = new URL(`${BASE}/api/${cand}`);
      for (const [k, v] of Object.entries(q)) url.searchParams.set(k, String(v));
      url.searchParams.set("api_key", API_KEY);
      url.searchParams.set("apiKey", API_KEY);
      const r = await fetch(url.toString(), {
        headers: { "x-api-key": API_KEY, "User-Agent": "YobihMovies/1.0", "Accept": "*/*" },
        redirect: "follow",
      });
      const buf = Buffer.from(await r.arrayBuffer());
      const txt = buf.toString("utf8").slice(0, 100);
      if (r.status === 200 && txt.trim().startsWith("#EXTM3U")) {
        res.setHeader("Content-Type", "application/vnd.apple.mpegurl");
        res.setHeader("Cache-Control", "no-cache");
        return res.status(200).send(buf);
      }
      if (r.status !== 404) {
        res.setHeader("Content-Type", r.headers.get("content-type") || "application/json");
        return res.status(r.status).send(buf);
      }
    }
    return res.status(404).json({ success: false, error: "Bera HLS 404 kwa njia zote 3", id, tried: candidates });
  } catch (e) {
    return res.status(500).json({ success: false, error: e.message });
  }
}
