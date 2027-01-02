"use strict";
/* Yobih Movies — Beratech Complete Edition */
const BERATECH_BASE = "https://api.beratech.loc.cc";
const BERATECH_KEY = "BERA-WTKA9J"; // <-- BADILISHA HAPA NA KEY YAKO YA KWELI

const $ = s => document.querySelector(s);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

// MUHIMU: Tumia subjectId, SIO TMDB id
function getSubjectId(m) { return m.subjectId || m.subject_id || m.subjectID || m.subjectid || m.id; }
function getTitle(m) { return m.title || m.name || m.original_title || "Unknown"; }
function getPoster(m) { return m.poster || m.poster_path || m.image || m.thumbnail || m.cover || m.backdrop || ""; }
function getYear(m) { return String(m.year || m.release_date || m.releaseDate || m.first_air_date || "").slice(0, 4); }

async function bera(path) {
  const sep = path.includes("?") ? "&" : "?";
  const url = BERATECH_BASE + path + sep + "api_key=" + BERATECH_KEY;
  const res = await fetch(url, { headers: { "User-Agent": "YourApp/1.0" } });
  if (!res.ok) throw new Error("Beratech error " + res.status);
  return res.json();
}

function extractList(data) {
  if (Array.isArray(data)) return data;
  if (!data || typeof data !== "object") return [];
  for (const k of ["results", "items", "data", "movies", "list", "response", "home", "trending"]) {
    if (Array.isArray(data[k])) return data[k];
    if (data[k] && typeof data[k] === "object") { const inner = extractList(data[k]); if (inner.length) return inner; }
  }
  return [];
}

let currentMovies = [];

function renderMovies(list, el) {
  currentMovies = list;
  if (!list.length) { el.innerHTML = `<p class="notice">Hakuna matokeo. Jaribu jina lingine.</p>`; return; }
  el.innerHTML = `<div class="cards">${list.map((m, i) => {
    const title = getTitle(m);
    const poster = getPoster(m);
    const year = getYear(m);
    const type = m.type || m.mediaType || (m.is_series || m.seasons ? "Series" : "Movie");
    return `<div class="item">
      ${poster ? `<img src="${esc(poster)}" alt="" loading="lazy">` : `<div class="poster-fallback">${esc(title.slice(0,2).toUpperCase())}</div>`}
      <h4>${esc(title)}</h4>
      <p>${esc([year, type].filter(Boolean).join(" · "))}</p>
      <p>${esc(m.overview || m.description || "").slice(0, 90)}</p>
      <button class="playBtn" data-idx="${i}">▶ Play</button>
    </div>`;
  }).join("")}</div>`;
  el.querySelectorAll(".playBtn").forEach(btn => {
    btn.onclick = () => openPlayer(currentMovies[+btn.dataset.idx], 0, 0);
  });
}

async function searchMovies(q) {
  if (!q) return;
  const out = $("#results");
  out.innerHTML = `<p class="notice">⏳ Inatafuta ${esc(q)}...</p>`;
  try {
    let data = null;
    try { data = await bera(`/api/movies/search?q=${encodeURIComponent(q)}`); }
    catch (e) { data = await bera(`/api/search?q=${encodeURIComponent(q)}`); }
    renderMovies(extractList(data), out);
  } catch (e) {
    out.innerHTML = `<div class="error">Shida: ${esc(e.message)}<br><br><button onclick="searchMovies('${esc(q)}')">↻ Try again</button></div>`;
  }
}

async function loadHome() {
  const out = $("#results");
  out.innerHTML = `<p class="notice">⏳ Inapakia movies...</p>`;
  try {
    let data = null;
    const tries = ["/api/movies/home", "/api/movies/trending", "/api/movies/popular", "/api/movies", "/api/home"];
    for (const t of tries) { try { data = await bera(t); break; } catch (e) { continue; } }
    if (!data) throw new Error("Home haikupatikana");
    renderMovies(extractList(data), out);
  } catch (e) {
    out.innerHTML = `<div class="error">Shida kupakia home: ${esc(e.message)}<br><br><button onclick="loadHome()">↻ Try again</button></div>`;
  }
}

let currentMovie = null;

function openPlayer(movie, season = 0, episode = 0) {
  currentMovie = movie;
  const subjectId = getSubjectId(movie);
  const quality = $("#qualitySelect").value || "360";
  $("#playerWrap").style.display = "block";
  $("#playerTitle").textContent = getTitle(movie);
  $("#seasonInput").value = season;
  $("#episodeInput").value = episode;
  $("#playerStatus").textContent = "⏳ Inapakia... subjectId: " + subjectId;

  const videoUrl = `${BERATECH_BASE}/api/movies/hls/${subjectId}?season=${season}&episode=${episode}&quality=${quality}&api_key=${BERATECH_KEY}`;
  console.log("Playing:", videoUrl.replace(BERATECH_KEY, "HIDDEN"));

  const video = $("#videoPlayer");
  if (window.Hls && Hls.isSupported()) {
    if (window._hls) window._hls.destroy();
    const hls = new Hls();
    window._hls = hls;
    hls.loadSource(videoUrl);
    hls.attachMedia(video);
    hls.on(Hls.Events.MANIFEST_PARSED, () => video.play().catch(()=>{}));
    hls.on(Hls.Events.ERROR, (e, d) => {
      if (d.fatal) $("#playerStatus").textContent = "❌ Movie hii haikupatikana. Jaribu nyingine. (" + (d.details || "") + ")";
    });
  } else {
    video.src = videoUrl;
    video.play().catch(()=>{});
  }
  document.getElementById("playerWrap").scrollIntoView({ behavior: "smooth" });
}

document.addEventListener("DOMContentLoaded", () => {
  $("#searchBtn").onclick = () => searchMovies($("#searchInput").value.trim());
  $("#searchInput").addEventListener("keydown", e => { if (e.key === "Enter") searchMovies($("#searchInput").value.trim()); });
  $("#homeBtn").onclick = () => loadHome();
  $("#reloadBtn").onclick = () => { if (currentMovie) openPlayer(currentMovie, +$("#seasonInput").value, +$("#episodeInput").value); };
  $("#qualitySelect").onchange = () => { if (currentMovie) openPlayer(currentMovie, +$("#seasonInput").value, +$("#episodeInput").value); };
  $("#closePlayerBtn").onclick = () => {
    if (window._hls) window._hls.destroy();
    $("#videoPlayer").pause();
    $("#playerWrap").style.display = "none";
  };
  loadHome();
});
