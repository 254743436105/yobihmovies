// api/[...path].js - COMPLETE - HLS inajaribu njia 3 za Bera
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

  const isHls = path.includes("hls");
  const query = {};
  for (const [k, v] of Object.entries(req.query)) {
    if (k === "path") continue;
    if (["key", "apikey", "api_key", "apiKey", "debug"].includes(k)) continue;
    if (v !== undefined && v !== null && v !== "") query[k] = String(v);
  }

  async function fetchBera(fullPath) {
    const url = new URL(`${BASE}/api/${fullPath}`);
    for (const [k, v] of Object.entries(query)) url.searchParams.set(k, v);
    url.searchParams.set("api_key", API_KEY);
    url.searchParams.set("apiKey", API_KEY);
    const r = await fetch(url.toString(), {
      headers: { "x-api-key": API_KEY, "User-Agent": "YobihMovies/1.0", "Accept": "*/*" },
      redirect: "follow",
    });
    const buf = Buffer.from(await r.arrayBuffer());
    return { status: r.status, buf, ct: r.headers.get("content-type") || "application/json", url: url.toString() };
  }

  try {
    // Kama sio HLS, fanya kama kawaida (list, search, detail)
    if (!isHls) {
      const out = await fetchBera(path);
      res.setHeader("Content-Type", out.ct);
      res.setHeader("Cache-Control", "no-cache");
      return res.status(out.status).send(out.buf);
    }

    // HLS: Jaribu njia 3
    // path = movies/hls/1749212037701322576
    const id = path.split("/").pop();
    const candidates = [
      `movies/hls/${id}`,
      `movies/${id}/hls`,
      `hls/${id}`,
    ];

    let last = null;
    for (const cand of candidates) {
      const out = await fetchBera(cand);
      last = { cand, status: out.status };
      const txt = out.buf.toString("utf8").slice(0, 100);
      // Kama imeanza na #EXTM3U, tumepata!
      if (out.status === 200 && txt.trim().startsWith("#EXTM3U")) {
        res.setHeader("Content-Type", "application/vnd.apple.mpegurl");
        res.setHeader("Cache-Control", "no-cache");
        return res.status(200).send(out.buf);
      }
      // Kama sio 404, rudisha hicho hicho (huenda ni error ya kweli)
      if (out.status !== 404) {
        res.setHeader("Content-Type", out.ct);
        return res.status(out.status).send(out.buf);
      }
    }
    // Zote 404 - tuambie tumelijaribu nini
    return res.status(404).json({
      success: false,
      error: "Bera HLS 404 kwa njia zote 3",
      id,
      tried: candidates,
      last,
      hint: "Tuma hii JSON kwa Bera support, wakuambie njia sahihi ya HLS"
    });
  } catch (e) {
    return res.status(500).json({ success: false, error: e.message });
  }
}
