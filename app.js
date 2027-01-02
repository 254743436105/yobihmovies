"use strict";
/* Yobih Movies — Beratech via /api/proxy (key iko Vercel tu) */
const $ = s => document.querySelector(s);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
function getSubjectId(m) { return m.subjectId || m.subject_id || m.subjectID || m.subjectid || m.id; }
function getTitle(m) { return m.title || m.name || m.original_title || "Unknown"; }
function getPoster(m) { return m.poster || m.poster_path || m.image || m.thumbnail || m.cover || m.backdrop || ""; }
function getYear(m) { return String(m.year || m.release_date || m.releaseDate || m.first_air_date || "").slice(0, 4); }

async function bera(params) {
  const res = await fetch("/api/proxy?" + new URLSearchParams(params));
  const text = await res.text();
  let data; try { data = JSON.parse(text); } catch { data = { result: text }; }
  if (!res.ok) throw new Error(data.error || data.message || ("Error " + res.status));
  return data.result ?? data;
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
let currentMovie = null;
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
  try { const data = await bera({ bera: "search", q }); renderMovies(extractList(data), out); }
  catch (e) { out.innerHTML = `<div class="error">Shida: ${esc(e.message)}<br><br><button onclick="searchMovies('${esc(q)}')">↻ Try again</button></div>`; }
}
async function loadHome() {
  const out = $("#results");
  out.innerHTML = `<p class="notice">⏳ Inapakia movies...</p>`;
  try { const data = await bera({ bera: "search", q: "Avengers" }); renderMovies(extractList(data), out); }
  catch (e) { out.innerHTML = `<div class="error">Shida: ${esc(e.message)}<br><br><button onclick="loadHome()">↻ Try again</button></div>`; }
}
function openPlayer(movie, season = 0, episode = 0) {
  currentMovie = movie;
  const subjectId = getSubjectId(movie);
  const quality = $("#qualitySelect").value || "360";
  const isTv = season > 0 || episode > 0 || movie.is_series || movie.seasons || movie.type === "tv";
  $("#playerWrap").style.display = "block";
  $("#playerTitle").textContent = getTitle(movie);
  $("#seasonInput").value = season;
  $("#episodeInput").value = episode;
  $("#playerStatus").textContent = "⏳ Inapakia... subjectId: " + subjectId;
  let videoUrl = `/api/proxy?bera=play&type=${isTv ? "tv" : "movie"}&id=${encodeURIComponent(subjectId)}&quality=${quality}`;
  if (isTv) videoUrl += `&s=${season}&e=${episode}`;
  const video = $("#videoPlayer");
  if (window._hls) { window._hls.destroy(); window._hls = null; }
  video.src = videoUrl;
  video.play().catch(() => { $("#playerStatus").textContent = "Bonyeza Play ▶"; });
  video.onerror = () => { $("#playerStatus").textContent = "❌ Movie hii haikupatikana. Jaribu nyingine."; };
  video.onplaying = () => { $("#playerStatus").textContent = "▶ Inacheza — " + getTitle(movie); };
  document.getElementById("playerWrap").scrollIntoView({ behavior: "smooth" });
}
document.addEventListener("DOMContentLoaded", () => {
  $("#searchBtn").onclick = () => searchMovies($("#searchInput").value.trim());
  $("#searchInput").addEventListener("keydown", e => { if (e.key === "Enter") searchMovies($("#searchInput").value.trim()); });
  $("#homeBtn").onclick = () => loadHome();
  $("#reloadBtn").onclick = () => { if (currentMovie) openPlayer(currentMovie, +$("#seasonInput").value, +$("#episodeInput").value); };
  $("#qualitySelect").onchange = () => { if (currentMovie) openPlayer(currentMovie, +$("#seasonInput").value, +$("#episodeInput").value); };
  $("#closePlayerBtn").onclick = () => { $("#videoPlayer").pause(); $("#videoPlayer").removeAttribute("src"); $("#playerWrap").style.display = "none"; };
  loadHome();
});
