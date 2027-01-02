// app.js - Bera Movies - search -> detail -> play (kama Docs)
const grid = document.getElementById("grid");
const searchInput = document.getElementById("searchInput");
const searchBtn = document.getElementById("searchBtn");
const playerWrap = document.getElementById("playerWrap");
const player = document.getElementById("player");
const playerTitle = document.getElementById("playerTitle");
const playerInfo = document.getElementById("playerInfo");
const episodeWrap = document.getElementById("episodeWrap");

async function api(path) {
  const r = await fetch("/api/bera/" + path);
  const t = await r.text();
  try { return JSON.parse(t); } catch { return { success: false, error: t }; }
}

function getId(item) {
  return item.subjectId || item.id || item.tmdbId || item.tmdb_id;
}
function getType(item) {
  return (item.mediaType || item.media_type || item.type || "movie").toLowerCase().includes("tv") ? "tv" : "movie";
}
function getPoster(item) {
  return item.poster || item.posterPath || item.poster_path || item.image || "";
}
function getTitle(item) {
  return item.title || item.name || "Untitled";
}

function render(list) {
  if (!list || !list.length) {
    grid.innerHTML = "<p>Hakuna matokeo.</p>";
    return;
  }
  grid.innerHTML = list.map((item, i) => {
    const id = getId(item);
    const type = getType(item);
    const poster = getPoster(item);
    const title = getTitle(item).replace(/"/g, "");
    return `
      <div class="card" onclick="openDetail('${id}','${type}')">
        ${poster ? `<img src="${poster}" alt="${title}" loading="lazy">` : `<div class="no-poster">${title}</div>`}
        <p>${title}</p>
        <small>${type.toUpperCase()}</small>
      </div>`;
  }).join("");
}

async function loadHome() {
  grid.innerHTML = "<p>Loading...</p>";
  const data = await api("movies/list?kind=popular&page=1");
  const list = data.results || data.data || data.items || [];
  render(list);
}

async function doSearch() {
  const q = searchInput.value.trim();
  if (!q) return loadHome();
  grid.innerHTML = "<p>Searching...</p>";
  const data = await api("movies/search?q=" + encodeURIComponent(q) + "&page=1");
  const list = data.results || data.data || data.items || [];
  render(list);
}

async function openDetail(id, type) {
  playerInfo.textContent = "Loading detail...";
  episodeWrap.innerHTML = "";
  playerWrap.style.display = "block";
  window.scrollTo({ top: 0, behavior: "smooth" });

  if (type === "tv") {
    const data = await api(`movies/tv/${id}`);
    const d = data.result || data.data || data;
    playerTitle.textContent = getTitle(d);
    playerInfo.textContent = (d.overview || d.description || "").slice(0, 300);
    // Chukua season 1 episodes
    const season = await api(`movies/tv/${id}/season/1`);
    const eps = season.episodes || season.result?.episodes || season.data?.episodes || [];
    if (eps.length) {
      episodeWrap.innerHTML = "<h3>Episodes - Season 1</h3>" + eps.map(ep => {
        const epNum = ep.episode_number || ep.episode || ep.number || 1;
        return `<button onclick="playTV('${id}',1,${epNum})">E${epNum} ${ep.name || ep.title || ""}</button>`;
      }).join("");
    } else {
      episodeWrap.innerHTML = `<button onclick="playTV('${id}',1,1)">Play S1 E1</button>`;
    }
    playTV(id, 1, 1);
  } else {
    const data = await api(`movies/movie/${id}`);
    const d = data.result || data.data || data;
    playerTitle.textContent = getTitle(d);
    playerInfo.textContent = (d.overview || d.description || "").slice(0, 300);
    playMovie(id);
  }
}

function playMovie(id) {
  // Docs: GET /api/movies/play/:id
  player.src = `/api/bera/movies/play/${id}`;
  player.play().catch(() => {});
  playerInfo.textContent += " - Playing movie...";
}

function playTV(id, season, episode) {
  // Docs: GET /api/movies/play/tv/:id/:season/:episode
  player.src = `/api/bera/movies/play/tv/${id}/${season}/${episode}`;
  player.play().catch(() => {});
  playerInfo.textContent = `Playing S${season} E${episode}`;
}

searchBtn.addEventListener("click", doSearch);
searchInput.addEventListener("keydown", e => { if (e.key === "Enter") doSearch(); });

loadHome();
