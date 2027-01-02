// api/bera/movies/hls/[id].js - HARAKA, inajaribu njia 3 kwa pamoja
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
  async function tryOne(cand) {
    const url = new URL(`${BASE}/api/${cand}`);
    for (const [k, v] of Object.entries(q)) url.searchParams.set(k, String(v));
    url.searchParams.set("api_key", API_KEY);
    url.searchParams.set("apiKey", API_KEY);
    const r = await fetch(url.toString(), { headers: { "x-api-key": API_KEY, "User-Agent": "YobihMovies/1.0", "Accept": "*/*" }, redirect: "follow" });
    const buf = Buffer.from(await r.arrayBuffer());
    const txt = buf.toString("utf8").slice(0, 100);
    if (r.status === 200 && txt.trim().startsWith("#EXTM3U")) return buf;
    throw new Error("not m3u8");
  }
  try {
    const buf = await Promise.any(candidates.map(c => tryOne(c)));
    res.setHeader("Content-Type", "application/vnd.apple.mpegurl");
    res.setHeader("Cache-Control", "no-cache");
    return res.status(200).send(buf);
  } catch (e) {
    return res.status(404).json({ success: false, error: "Bera HLS 404", id, tried: candidates });
  }
}
