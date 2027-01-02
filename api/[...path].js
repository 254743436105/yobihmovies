// api/[...path].js - COMPLETE - Paste tu, usibadilishe chochote
export default async function handler(req, res) {
  // Inachukua link yako kiotomatiki kutoka Vercel Env, usiandike mwenyewe
  const BERA_BASE = process.env.BERA_API_URL || process.env.BERA_BASE_URL || process.env.BERA_API || "https://bera-api.vercel.app";

  let path = req.query.path;
  if (Array.isArray(path)) path = path.join("/");
  else if (!path) path = "";

  const queryString = req.url.split("?")[1] || "";
  const target = BERA_BASE.replace(/\/$/, "") + "/" + path + (queryString ? "?" + queryString : "");

  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") {
    res.status(200).end();
    return;
  }

  try {
    const r = await fetch(target, {
      method: req.method,
      headers: { "Content-Type": "application/json" },
      body: req.method === "POST" && req.body ? JSON.stringify(req.body) : undefined
    });
    const text = await r.text();
    res.setHeader("Content-Type", "application/json");
    res.status(r.status).send(text);
  } catch (e) {
    res.status(500).json({ error: e.message, target });
  }
}
