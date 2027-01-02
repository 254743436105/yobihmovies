// app.js - Bera Movies - FIX ID: tmdbId kwanza
const grid = document.getElementById("grid");
const searchInput = document.getElementById("searchInput");
const searchBtn = document.getElementById("searchBtn");
const playerWrap = document.getElementById("playerWrap");
const player = document.getElementById("player");
const playerTitle = document.getElementById("playerTitle");
const playerInfo = document.getElementById("playerInfo");
const episodeWrap = document.getElementById("episodeWrap");
const debugEl = document.getElementById("debug");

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

// MUHIMU: tmdbId KWANZA, ndio Bera inayotaka kwa detail/play
function getId(item) {
  return findVal(item, ["tmdbId", "tmdb_id", "tmdb", "subjectId", "id", "movieId", "detailId"]) || "";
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
  if (debugEl) debugEl.textContent = "SAMPLE: " + JSON.stringify(list[0]).slice(0, 800);
  grid.innerHTML = list.map((item) => {
    const id = getId(item);
    const type = getType(item);
    const poster = getPoster(item);
    const title = getTitle(item).replace(/"/g, "");
    return `
      <div class="card" onclick="openDetail('${id}','${type}')">
        ${poster ? `<img src="${poster}" alt="" loading="lazy">` : `<div class="no-poster">${title}</div>`}
        <p>${title}</p>
        <small>${type.toUpperCase()} • ${id}</small>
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

function extractVideoUrl(data, raw) {
  if (typeof data === "string" && data.startsWith("http")) return data;
  if (raw && raw.trim().startsWith("http")) return raw.trim();
  const sources = findVal(data, ["sources", "streams", "files"]);
  if (Array.isArray(sources) && sources.length) {
    return sources[0].file || sources[0].url || sources[0].src || sources[0].link || "";
  }
  let u = findVal(data, ["url", "videoUrl", "video_url", "streamUrl", "stream_url", "playUrl", "play_url", "file", "src", "link", "video", "stream"]);
  if (u && String(u).startsWith("http")) return u;
  if (raw && raw.includes('src="http')) {
    const m = raw.match(/src="(https:[^"]+)"/);
    if (m) return m[1];
  }
  return "";
}

async function playUrl(urlPath, label) {
  playerInfo.textContent = "Loading " + label + "...";
  const r = await fetch(urlPath);
  const raw = await r.text();
  let data = null;
  try { data = JSON.parse(raw); } catch {}
  if (debugEl) debugEl.textContent = "PLAY RAW (" + urlPath + "): " + raw.slice(0, 800);
  if (raw.includes("NOT_FOUND") || raw.includes("could not be found")) {
    playerInfo.textContent = "Play ya kwanza imekataa, najaribu njia nyingine...";
    return;
  }
  let videoUrl = data ? extractVideoUrl(data, raw) : "";
  if (!videoUrl) videoUrl = urlPath;
  player.src = videoUrl;
  player.load();
  player.play().catch(() => {
    playerInfo.textContent = "Bonyeza Play kwenye video. Link: " + videoUrl;
  });
}

async function openDetail(id, type) {
  playerInfo.textContent = "Loading detail...";
  episodeWrap.innerHTML = "";
  playerWrap.style.display = "block";
  window.scrollTo({ top: 0, behavior: "smooth" });
  if (type === "tv") {
    const data = await api(`movies/tv/${id}`);
    playerTitle.textContent = getTitle(data);
    playerInfo.textContent = getDesc(data).slice(0, 300);
    const season = await api(`movies/tv/${id}/season/1`);
    const eps = getList(season);
    if (eps.length) {
      episodeWrap.innerHTML = "<h3>Episodes - Season 1</h3>" + eps.map(ep => {
        const epNum = findVal(ep, ["episode_number", "episode", "number"]) || 1;
        return `<button onclick="playTV('${id}',1,${epNum})">E${epNum} ${getTitle(ep)}</button>`;
      }).join("");
    } else {
      episodeWrap.innerHTML = `<button onclick="playTV('${id}',1,1)">Play S1 E1</button>`;
    }
    playTV(id, 1, 1);
  } else {
    const data = await api(`movies/movie/${id}`);
    playerTitle.textContent = getTitle(data);
    playerInfo.textContent = getDesc(data).slice(0, 300);
    playMovie(id);
  }
}

function playMovie(id) {
  playUrl(`/api/bera/movies/play/${id}`, "movie");
}
function playTV(id, season, episode) {
  playUrl(`/api/bera/movies/play/tv/${id}/${season}/${episode}`, `S${season} E${episode}`);
}

searchBtn.addEventListener("click", doSearch);
searchInput.addEventListener("keydown", e => { if (e.key === "Enter") doSearch(); });
loadHome();
