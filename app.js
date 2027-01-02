// app.js - COMPLETE - Search fix + Fast play
const grid = document.getElementById("grid");
const searchInput = document.getElementById("searchInput");
const searchBtn = document.getElementById("searchBtn");
const playerWrap = document.getElementById("playerWrap");
const player = document.getElementById("player");
const playerTitle = document.getElementById("playerTitle");
const playerInfo = document.getElementById("playerInfo");
const episodeWrap = document.getElementById("episodeWrap");
const qualitySelect = document.getElementById("quality");
const seasonSelect = document.getElementById("season");
const episodeSelect = document.getElementById("episode");
const playBtn = document.getElementById("playBtn");
let currentId = "", currentType = "movie", currentTitle = "", hls = null;

async function api(path) {
  const r = await fetch("/api/bera/" + path);
  const t = await r.text();
  try { return JSON.parse(t); } catch { return { _raw: t }; }
}
function findVal(obj, keys) {
  if (!obj || typeof obj !== "object") return "";
  for (const k of keys) { if (obj[k] !== undefined && obj[k] !== null && obj[k] !== "") return obj[k]; }
  for (const v of Object.values(obj)) { if (v && typeof v === "object") { const f = findVal(v, keys); if (f) return f; } }
  return "";
}
function getId(item) { return findVal(item, ["subjectId", "id", "tmdbId", "tmdb_id", "movieId"]) || ""; }
function getType(item) {
  const t = String(findVal(item, ["mediaType", "media_type", "type", "kind"]) || "movie").toLowerCase();
  return t.includes("tv") || t.includes("series") || t.includes("show") ? "tv" : "movie";
}
function getTitle(item) { return findVal(item, ["title", "name", "original_title", "originalTitle", "label"]) || "Untitled"; }
function getPoster(item) {
  let p = findVal(item, ["poster", "posterPath", "poster_path", "posterUrl", "poster_url", "image", "cover", "thumbnail", "thumb", "backdrop", "backdrop_path"]);
  if (!p) return "";
  if (p.startsWith("/")) return "https://image.tmdb.org/t/p/w500" + p;
  return p;
}
function getDesc(item) { return findVal(item, ["overview", "description", "plot", "synopsis", "summary"]) || ""; }
function getList(data) {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data.results)) return data.results;
  if (Array.isArray(data.data)) return data.data;
  if (Array.isArray(data.items)) return data.items;
  if (data.data && Array.isArray(data.data.results)) return data.data.results;
  if (data.data && Array.isArray(data.data.items)) return data.data.items;
  if (data.result && Array.isArray(data.result)) return data.result;
  return [];
}
function render(list) {
  if (!list || !list.length) { grid.innerHTML = "<p>Hakuna matokeo.</p>"; return; }
  grid.innerHTML = list.map((item) => {
    const id = getId(item);
    const type = getType(item);
    const poster = getPoster(item);
    const title = getTitle(item).replace(/"/g, "").replace(/'/g, "");
    return `<div class="card" onclick="openDetail('${id}','${type}','${title}')">${poster ? `<img src="${poster}" alt="" loading="lazy">` : `<div class="no-poster">${title}</div>`}<p>${title}</p><small>${type.toUpperCase()}</small></div>`;
  }).join("");
}
async function loadHome() {
  grid.innerHTML = "<p>Loading...</p>";
  const data = await api("movies/list?kind=popular&page=1");
  render(getList(data));
}
async function doSearch() {
  const q = searchInput.value.trim().toLowerCase();
  if (!q) return loadHome();
  grid.innerHTML = "<p>Searching '" + q + "'...</p>";
  try {
    let all = [];
    for (let p = 1; p <= 5; p++) {
      const d1 = await api("movies/list?kind=popular&page=" + p);
      all = all.concat(getList(d1));
      const d2 = await api("movies/list?kind=trending&page=" + p);
      all = all.concat(getList(d2));
    }
    const seen = new Set();
    all = all.filter(it => { const id = getId(it); if (seen.has(id)) return false; seen.add(id); return true; });
    const filtered = all.filter(it => getTitle(it).toLowerCase().includes(q));
    if (filtered.length) {
      render(filtered);
    } else {
      const d = await api("movies/search?query=" + encodeURIComponent(q));
      const
