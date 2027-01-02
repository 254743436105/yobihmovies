// app.js - COMPLETE - HLS inatumia subjectId kutoka Detail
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

let currentId = "";
let currentType = "movie";
let currentTitle = "";
let hls = null;

async function api(path) {
  const r = await fetch("/api/bera/" + path);
  const t = await r.text();
  try { return JSON.parse(t); } catch { return { _raw: t }; }
}
function findVal(obj, keys) {
  if (!obj || typeof obj !== "object") return "";
  for (const k of keys) {
    if (obj[k] !== undefined && obj[k] !== null && obj[k] !== "") return obj[k];
  }
  for (const v of Object.values(obj)) {
    if (v && typeof v === "object") {
      const f = findVal(v, keys);
      if (f) return f;
    }
  }
  return "";
}
function getId(item) {
  return findVal(item, ["subjectId", "id", "tmdbId", "tmdb_id", "movieId"]) || "";
}
function getType(item) {
  const t = String(findVal(item, ["mediaType", "media_type", "type", "kind"]) || "movie").toLowerCase();
  return t.includes("tv") || t.includes("series") || t.includes("show") ? "tv" : "movie";
}
function getTitle(item) {
  return findVal(item, ["title", "name", "original_title", "originalTitle", "label"]) || "Untitled";
}
function getPoster(item) {
  let p = findVal(item, ["poster", "posterPath", "poster_path", "posterUrl", "poster_url", "image", "cover", "thumbnail", "thumb", "backdrop", "backdrop_path"]);
  if (!p) return "";
  if (p.startsWith("/")) return "https://image.tmdb.org/t/p/w500" + p;
  return p;
}
function getDesc(item) {
  return findVal(item, ["overview", "description", "plot", "synopsis", "summary"]) || "";
}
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
    return `
      <div class="card" onclick="openDetail('${id}','${type}','${title}')">
        ${poster ? `<img src="${poster}" alt="" loading="lazy">` : `<div class="no-poster">${title}</div>`}
        <p>${title}</p>
        <small>${type.toUpperCase()}</small>
      </div>`;
  }).join("");
}
async function loadHome() {
  grid.innerHTML = "<p>Loading...</p>";
  const data = await api("movies/list?kind=popular&page=1");
  render(getList(data));
}
async function doSearch() {
  const q = searchInput.value.trim();
  if (!q) return loadHome();
  grid.innerHTML = "<p>Searching...</p>";
  const data = await api("movies/search?q=" + encodeURIComponent(q) + "&page=1");
  render(getList(data));
}
function buildHlsUrl() {
  const quality = qualitySelect.value || "360";
  if (currentType === "tv") {
    const s = seasonSelect.value || "1";
    const e = episodeSelect.value || "1";
    return `/api/bera/movies/hls/${currentId}?season=${s}&episode=${e}&quality=${quality}`;
  }
  return `/api/bera/movies/hls/${currentId}?season=0&episode=0&quality=${quality}`;
}
async function playCurrent() {
  const url = buildHlsUrl();
  playerTitle.textContent = currentTitle || "Playing...";
  playerInfo.textContent = "Loading HLS: " + url;
  if (hls) { hls.destroy(); hls = null; }
  try {
    const check = await fetch(url);
    const txt = await check.text();
    if (!txt.trim().startsWith("#EXTM3U")) {
      playerInfo.textContent = "Bera 404 - ID hii haina HLS: " + currentId + " | " + txt.slice(0, 120);
      return;
    }
  } catch (e) {
    playerInfo.textContent = "Fetch error: " + e.message;
    return;
  }
  if (window.Hls && Hls.isSupported()) {
    hls = new Hls();
    hls.loadSource(url);
    hls.attachMedia(player);
    hls.on(Hls.Events.MANIFEST_PARSED, () => player.play().catch(() => {}));
    hls.on(Hls.Events.ERROR, (ev, data) => {
      if (data.fatal) playerInfo.textContent = "HLS Error: " + data.type + " - " + data.details;
    });
  } else if (player.canPlayType("application/vnd.apple.mpegurl")) {
    player.src = url;
    player.play().catch(() => {});
  } else {
    playerInfo.textContent = "Browser haisupport HLS. Tumia Chrome.";
  }
}
async function openDetail(id, type, title) {
  currentId = id;
  currentType = type;
  currentTitle = title || "";
  playerTitle.textContent = currentTitle;
  playerInfo.textContent = "Loading detail... ID: " + id;
  episodeWrap.innerHTML = "";
  playerWrap.style.display = "block";
  window.scrollTo({ top: 0, behavior: "smooth" });

  if (type === "tv") {
    document.getElementById("tvControls").style.display = "flex";
    const data = await api(`movies/tv/${id}`);
    // MUHIMU: Kama detail inarudisha subjectId tofauti, tumia hiyo kwa HLS
    const realId = findVal(data, ["subjectId", "id"]);
    if (realId && String(realId) !== String(id)) {
      playerInfo.textContent = "Detail ID tofauti: " + id + " -> " + realId;
      currentId = String(realId);
    }
    const d = getDesc(data);
    if (d) playerInfo.textContent = d.slice(0, 300);
    const season = await api(`movies/tv/${id}/season/1`);
    const eps = getList(season);
    if (eps.length) {
      episodeWrap.innerHTML = "<h3>Episodes - Season 1</h3>" + eps.map(ep => {
        const epNum = findVal(ep, ["episode_number", "episode", "number"]) || 1;
        return `<button onclick="setEpisode(${epNum})">E${epNum} ${getTitle(ep)}</button>`;
      }).join("");
    }
    playCurrent();
  } else {
    document.getElementById("tvControls").style.display = "none";
    const data = await api(`movies/movie/${id}`);
    const realId = findVal(data, ["subjectId", "id"]);
    if (realId && String(realId) !== String(id)) {
      playerInfo.textContent = "Detail ID tofauti: " + id + " -> " + realId;
      currentId = String(realId);
    }
    const d = getDesc(data);
    if (d) playerInfo.textContent = d.slice(0, 300);
    playCurrent();
  }
}
function setEpisode(n) {
  episodeSelect.value = String(n);
  playCurrent();
}
playBtn.addEventListener("click", playCurrent);
qualitySelect.addEventListener("change", playCurrent);
seasonSelect.addEventListener("change", playCurrent);
episodeSelect.addEventListener("change", playCurrent);
searchBtn.addEventListener("click", doSearch);
searchInput.addEventListener("keydown", e => { if (e.key === "Enter") doSearch(); });
loadHome();
