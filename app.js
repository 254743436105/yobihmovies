// app.js - COMPLETE - YobihMovies - FINAL HARAKA + Download
let grid, searchInput, searchBtn, playerWrap, player, playerTitle, playerInfo, episodeWrap, qualitySelect, seasonSelect, episodeSelect, playBtn, downloadBtn;
let currentId = "", currentType = "movie", currentTitle = "", hls = null;

function init() {
  grid = document.getElementById("grid");
  searchInput = document.getElementById("searchInput");
  searchBtn = document.getElementById("searchBtn");
  playerWrap = document.getElementById("playerWrap");
  player = document.getElementById("player");
  playerTitle = document.getElementById("playerTitle");
  playerInfo = document.getElementById("playerInfo");
  episodeWrap = document.getElementById("episodeWrap");
  qualitySelect = document.getElementById("quality");
  seasonSelect = document.getElementById("season");
  episodeSelect = document.getElementById("episode");
  playBtn = document.getElementById("playBtn");
  downloadBtn = document.getElementById("downloadBtn");
  if (!grid) { document.body.innerHTML += "<p style='color:red'>grid ID haikupatikana kwenye index.html</p>"; return; }
  if (playBtn) playBtn.addEventListener("click", playCurrent);
  if (downloadBtn) downloadBtn.addEventListener("click", downloadCurrent);
  if (qualitySelect) qualitySelect.addEventListener("change", playCurrent);
  if (seasonSelect) seasonSelect.addEventListener("change", playCurrent);
  if (episodeSelect) episodeSelect.addEventListener("change", playCurrent);
  if (searchBtn) searchBtn.addEventListener("click", function(e) { if (e) e.preventDefault(); doSearch(); });
  if (searchInput) {
    searchInput.addEventListener("keydown", function(e) { if (e.key === "Enter") { e.preventDefault(); doSearch(); } });
    const form = searchInput.closest("form");
    if (form) form.addEventListener("submit", function(e) { e.preventDefault(); doSearch(); });
  }
  loadHome();
}

async function api(path) {
  const r = await fetch("/api/bera/" + path);
  const t = await r.text();
  try { return JSON.parse(t); } catch (e) { return { _raw: t }; }
}

function findVal(obj, keys) {
  if (!obj || typeof obj !== "object") return "";
  for (const k of keys) { if (obj[k] !== undefined && obj[k] !== null && obj[k] !== "") return obj[k]; }
  for (const v of Object.values(obj)) { if (v && typeof v === "object") { const f = findVal(v, keys); if (f) return f; } }
  return "";
}

function getId(item) { return findVal(item, ["subjectId", "id", "tmdbId", "tmdb_id", "movieId"]) || ""; }

function getType(item) {
  const t = String(findVal(item, ["mediaType", "media_type", "type", "kind", "subjectType"]) || "movie").toLowerCase();
  return t.includes("tv") || t.includes("series") || t.includes("show") ? "tv" : "movie";
}

function getTitle(item) { return findVal(item, ["title", "name", "original_title", "originalTitle", "label"]) || "Untitled"; }

function getPoster(item) {
  let p = findVal(item, ["cover", "poster", "posterPath", "poster_path", "posterUrl", "poster_url", "image", "thumbnail", "thumb", "backdrop", "backdrop_path"]);
  if (!p) return "";
  if (p.startsWith("/")) return "https://image.tmdb.org/t/p/w500" + p;
  return p;
}

function getDesc(item) { return findVal(item, ["overview", "description", "plot", "synopsis", "summary"]) || ""; }

function getList(data) {
  if (!data) return [];
  if (Array.isArray(data)) return data;
  if (Array.isArray(data.results)) return data.results;
  if (Array.isArray(data.data)) return data.data;
  if (Array.isArray(data.items)) return data.items;
  if (data.data && Array.isArray(data.data.results)) return data.data.results;
  if (data.data && Array.isArray(data.data.items)) return data.data.items;
  if (Array.isArray(data.result)) return data.result;
  return [];
}

function render(list) {
  if (!list || !list.length) { grid.innerHTML = "<p>Hakuna matokeo.</p>"; return; }
  grid.innerHTML = list.map(function(item) {
    const id = String(getId(item)).replace(/'/g, "");
    const type = getType(item);
    const poster = getPoster(item);
    const title = getTitle(item).replace(/"/g, "").replace(/'/g, "");
    return '<div class="card" onclick="openDetail(\'' + id + '\',\'' + type + '\',\'' + title + '\')">' + (poster ? '<img src="' + poster + '" alt="" loading="lazy">' : '<div class="no-poster">' + title + '</div>') + '<p>' + title + '</p><small>' + type.toUpperCase() + '</small></div>';
  }).join("");
}

async function loadHome() {
  grid.innerHTML = "<p>Loading...</p>";
  try {
    const data = await api("movies/list?kind=popular&page=1");
    const list = getList(data);
    if (!list.length) grid.innerHTML = "<p>API imerudisha tupu.</p>";
    else render(list);
  } catch (e) { grid.innerHTML = "<p style='color:red'>Load error: " + e.message + "</p>"; }
}

async function doSearch() {
  const q = searchInput.value.trim().toLowerCase();
  if (!q) return loadHome();
  grid.innerHTML = "<p>Searching '" + q + "'...</p>";
  try {
    const results = await Promise.all([
      api("movies/search?query=" + encodeURIComponent(q) + "&page=1"),
      api("movies/search?query=" + encodeURIComponent(q) + "&page=2"),
      api("movies/search?query=" + encodeURIComponent(q) + "&page=3")
    ]);
    let all = [];
    results.forEach(function(d) { all = all.concat(getList(d)); });
    if (!all.length) {
      const d1 = await api("movies/list?kind=popular&page=1");
      all = getList(d1);
    }
    const seen = new Set();
    all = all.filter(function(it) { const id = getId(it); if (seen.has(id)) return false; seen.add(id); return true; });
    const filtered = all.filter(function(it) { return getTitle(it).toLowerCase().includes(q); });
    if (filtered.length) render(filtered);
    else {
      if (all.length) grid.innerHTML = "<p>Hakuna '" + q + "' kwenye " + all.length + " movies za kwanza. Jaribu: Ghost, Jagun, Bank</p>";
      else grid.innerHTML = "<p>Hakuna matokeo ya: " + q + "</p>";
    }
  } catch (e) { grid.innerHTML = "<p>Search error: " + e.message + "</p>"; }
}

function buildHlsUrl() {
  const quality = qualitySelect ? qualitySelect.value : "360";
  if (currentType === "tv") {
    const s = seasonSelect ? seasonSelect.value : "1";
    const e = episodeSelect ? episodeSelect.value : "1";
    return "/api/bera/movies/hls/" + currentId + "?season=" + s + "&episode=" + e + "&quality=" + quality;
  }
  return "/api/bera/movies/hls/" + currentId + "?season=0&episode=0&quality=" + quality;
}

async function playCurrent() {
  const url = buildHlsUrl();
  playerTitle.textContent = currentTitle || "Playing...";
  playerInfo.textContent = "Loading... tafadhali subiri kidogo...";
  if (hls) { hls.destroy(); hls = null; }
  if (window.Hls && Hls.isSupported()) {
    hls = new Hls({ maxBufferLength: 10, maxMaxBufferLength: 30, lowLatencyMode: true });
    hls.loadSource(url);
    hls.attachMedia(player);
    hls.on(Hls.Events.MANIFEST_PARSED, function() { playerInfo.textContent = "Playing - " + currentTitle; player.play().catch(function() {}); });
    hls.on(Hls.Events.ERROR, function(ev, data) { if (data.fatal) playerInfo.textContent = "HLS Error: " + data.details; });
  } else if (player.canPlayType("application/vnd.apple.mpegurl")) {
    player.src = url; player.play().catch(function() {});
  } else { playerInfo.textContent = "Browser haisupport HLS. Tumia Chrome."; }
}

async function downloadCurrent() {
  if (!currentId) return;
  const url = buildHlsUrl();
  const info = document.getElementById("downloadInfo");
  if (info) info.textContent = "Inaandaa download...";
  const a = document.createElement("a");
  a.href = url;
  a.download = (currentTitle || "movie") + ".m3u8";
  a.target = "_blank";
  document.body.appendChild(a);
  a.click();
  a.remove();
  if (info) info.textContent = "Download imeanza. Kama ni .m3u8, icheze na VLC / MX Player.";
}

async function openDetail(id, type, title) {
  currentId = id; currentType = type; currentTitle = title || "";
  playerTitle.textContent = currentTitle;
  playerInfo.textContent = "Loading...";
  episodeWrap.innerHTML = "";
  playerWrap.style.display = "block";
  window.scrollTo({ top: 0, behavior: "smooth" });
  if (type === "tv") {
    const tvC = document.getElementById("tvControls"); if (tvC) tvC.style.display = "flex";
    const data = await api("movies/tv/" + id);
    const realId = findVal(data, ["subjectId", "id"]);
    if (realId && String(realId) !== String(id)) currentId = String(realId);
    const d = getDesc(data); if (d) playerInfo.textContent = d.slice(0, 300);
    const season = await api("movies/tv/" + id + "/season/1");
    const eps = getList(season);
    if (eps.length) {
      episodeWrap.innerHTML = "<h3>Episodes - Season 1</h3>" + eps.map(function(ep) {
        const epNum = findVal(ep, ["episode_number", "episode", "number"]) || 1;
        return '<button onclick="setEpisode(' + epNum + ')">E' + epNum + ' ' + getTitle(ep) + '</button>';
      }).join("");
    }
    playCurrent();
  } else {
    const tvC = document.getElementById("tvControls"); if (tvC) tvC.style.display = "none";
    const data = await api("movies/movie/" + id);
    const realId = findVal(data, ["subjectId", "id"]);
    if (realId && String(realId) !== String(id)) currentId = String(realId);
    const d = getDesc(data); if (d) playerInfo.textContent = d.slice(0, 300);
    playCurrent();
  }
}

function setEpisode(n) { if (episodeSelect) episodeSelect.value = String(n); playCurrent(); }

window.openDetail = openDetail;
window.setEpisode = setEpisode;
window.playCurrent = playCurrent;
window.downloadCurrent = downloadCurrent;
document.addEventListener("DOMContentLoaded", init);
if (document.readyState !== "loading") init();
