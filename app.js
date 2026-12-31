"use strict";
/* Yobih Movies — Yobih Developer API edition. Endpoint paths/params verified from Dev's
   signed-in Yobih Developer dashboard on 2026-12-27. */
/* API calls go through /api/proxy — the owner key is server-side only. */

/* Catalog helpers: E(name, path, params, method) */
const E = (name, path, params, method) => ({ name, path, params: params || [], method: method || "GET" });
const list = (prefix, names, params) => names.trim().split(/\s+/).map(n =>
  E(n.replace(/-/g, " ").replace(/\b\w/g, c => c.toUpperCase()), prefix + n, params));
const pairs = (spec, params) => spec.trim().split(/\s+/).map(s => {
  const i = s.indexOf(":"); const name = s.slice(0, i), path = s.slice(i + 1);
  return E(name.replace(/-/g, " ").replace(/\b\w/g, c => c.toUpperCase()), path, params);
});

const CATEGORIES = [
 { name: "AI Chat", icon: "🤖", count: 36, endpoints: list("/api/ai/",
   "supremeai gpt claude mistral gemini deepseek venice groq cohere llama mixtral phi qwen falcon vicuna openchat wizard zephyr codellama starcoder dolphin nous openhermes neural solar yi tinyllama orca command nemotron internlm chatglm wormgpt blackbox darkgpt replit", ["q"]) },
 { name: "AI Tools", icon: "🧠", count: 15, endpoints: [
   E("Translate", "/api/ai-tools/translate", ["text", "to"]), E("Grammar", "/api/ai-tools/grammar", ["text"]),
   E("Summarize", "/api/ai-tools/summarize", ["text"], "POST"), E("Paraphrase", "/api/ai-tools/paraphrase", ["text"], "POST"),
   E("Keywords", "/api/ai-tools/keywords", ["text"], "POST"), E("Sentiment", "/api/ai-tools/sentiment", ["text"], "POST"),
   E("Prompt Enhance", "/api/ai-tools/prompt-enhance", ["prompt"]), E("Grammar Fix", "/api/ai-tools/grammar-fix", ["text"]),
   E("Code Explain", "/api/ai-tools/code-explain", ["code"]), E("Code Fix", "/api/ai-tools/code-fix", ["code"]),
   E("Code Generate", "/api/ai-tools/code-generate", ["prompt", "language"]), E("Email Draft", "/api/ai-tools/email-draft", ["prompt", "tone"]),
   E("Story Generate", "/api/ai-tools/story-generate", ["prompt"]), E("Poem Generate", "/api/ai-tools/poem-generate", ["prompt"]),
   E("Essay Generate", "/api/ai-tools/essay-generate", ["prompt"]) ] },
 { name: "AI Image", icon: "🖼️", count: 7, endpoints: [
   E("Dog", "/api/ai-image/dog", ["breed"]), E("Cat", "/api/ai-image/cat", ["breed"]),
   E("Bird", "/api/ai-image/bird", ["species"]), E("Animal", "/api/ai-image/animal", ["species"]),
   E("Anime", "/api/ai-image/anime", ["character"]), E("Random", "/api/ai-image/random"),
   E("Random Animal", "/api/ai-image/random-animal") ] },
 { name: "Music & Media", icon: "🎵", count: 16, endpoints: [
   E("Music Search", "/api/search", ["q"]), E("Download MP3", "/api/download/mp3", ["url"]),
   E("Download MP4", "/api/download/mp4", ["url"]), E("YT MP3", "/api/download/ytmp3", ["url"]),
   E("YT MP4", "/api/download/ytmp4", ["url"]), E("Spotify DL", "/api/spotifydl", ["url"]),
   E("SoundCloud DL", "/api/soundcloud", ["url"]), E("Lyrics", "/api/download/lyrics", ["q", "artist"]),
   E("YouTube Info", "/api/youtube-info", ["url"]), E("YouTube Play", "/api/youtube-play", ["url"]),
   E("YouTube MP3", "/api/youtube-mp3", ["url"]), E("YouTube MP4", "/api/youtube-mp4", ["url"]),
   E("YouTube Search", "/api/download/youtube/search", ["q"]), E("Spotify Search", "/api/spotify/search", ["q"]),
   E("Shazam Search", "/api/shazam/search", ["q"]), E("YouTube MP3 Download", "/api/download/youtube/mp3", ["url"]) ] },
 { name: "Social Downloaders", icon: "📱", count: 19, endpoints: pairs(
   "tiktok:/api/tiktok tiktok-dl:/api/tiktokdl instagram:/api/instagram instagram-dl:/api/instagramdl facebook:/api/facebook facebook-dl:/api/facebookdl twitter:/api/twitter twitter-dl:/api/twitterdl youtube:/api/youtube youtube-dl:/api/youtubedl threads:/api/threads pinterest:/api/pinterest pinterest-dl:/api/pinterestdl reddit:/api/reddit snapchat:/api/snapchat spotify:/api/spotify soundcloud:/api/soundcloud mediafire:/api/mediafire capcut:/api/capcut", ["url"]) },
 { name: "Spotify", icon: "🎧", count: 8, endpoints: [
   E("Search", "/api/spotify/search", ["q"]), E("Track", "/api/spotify/track", ["url"]),
   E("Album", "/api/spotify/album", ["url"]), E("Playlist", "/api/spotify/playlist", ["url"]),
   E("Artist", "/api/spotify/artist", ["url"]), E("Download", "/api/spotify/download", ["url"]),
   E("Lyrics", "/api/download/lyrics", ["q", "artist"]), E("Audio Features", "/api/spotify/audio-features", ["url"]) ] },
 { name: "Shazam", icon: "🎤", count: 3, endpoints: [
   E("Search", "/api/shazam/search", ["q"]), E("Top", "/api/shazam/top", ["genre"]),
   E("Recognize", "/api/shazam/recognize", ["url"]) ] },
 { name: "Ephoto360", icon: 108, iconEmoji: "✨", count: 108, note: "108 effects. Full slug list is in the docs — enter an effect slug + your text.", endpoints: [
   E("Effect Runner (slug + text)", "/api/ephoto/{slug}", ["slug", "text"]) ] },
 { name: "PhotoFunia", iconEmoji: "🖌️", count: 342, note: "342 effects across 19 categories. Full slug list is in the docs — enter an effect slug + your text.", endpoints: [
   E("Effect Runner (slug + text)", "/api/photofunia/{slug}", ["slug", "text"]) ] },
 { name: "Profile Lookup", icon: "🔎", count: 10, endpoints: list("/api/stalker/",
   "tiktok instagram twitter facebook youtube spotify github telegram reddit soundcloud", ["username"]) },
 { name: "Anime", icon: "🌸", count: 34, endpoints: list("/api/anime/",
   "waifu neko shinobu megumin bully cuddle cry hug awoo kiss lick pat slap smug bonk yeet blush wave highfive handhold nom bite glomp slap2 kill kick happy wink poke dance cringe angry shrug sleepy") },
 { name: "Fun", icon: "😂", count: 39, endpoints: list("/api/fun/",
   "jokes quotes pickup-lines facts dare truth trivia riddles word-games motivation advice would-you-rather never-have-i-ever compliments roasts poems stories tongue-twisters language-quiz word-chain number-facts space-facts history-facts animal-facts science-facts random-animal-fact dog-facts cat-facts bird-facts fish-facts insect-facts reptile-facts mammal-facts amphibian-facts plant-facts food-facts drink-facts human-facts geo-facts") },
 { name: "URL Shortener", icon: "🔗", count: 9, endpoints: list("/api/url/",
   "tinyurl isgd osdb vgd cuttly rebrandly bitly imgur-upload imgbb-upload", ["url"]) },
 { name: "Tools", icon: "🛠️", count: 23, endpoints: [
   E("QR Code", "/api/tools/qrcode", ["text"]), E("Dictionary", "/api/tools/dictionary", ["word"]),
   E("Weather", "/api/tools/weather", ["city"]), E("Password", "/api/tools/password", ["length"]),
   E("UUID", "/api/tools/uuid"), E("Lorem", "/api/tools/lorem", ["paragraphs"]),
   E("Base64", "/api/tools/base64", ["text"]), E("URL Encode", "/api/tools/urlencode", ["text"]),
   E("Hash", "/api/tools/hash", ["text", "algorithm"]), E("Word Count", "/api/tools/wordcount", ["text"]),
   E("Reverse", "/api/tools/reverse", ["text"]), E("Uppercase", "/api/tools/uppercase", ["text"]),
   E("Lowercase", "/api/tools/lowercase", ["text"]), E("Word Frequency", "/api/tools/wordfreq", ["text"]),
   E("Char Count", "/api/tools/charcount", ["text"]), E("Country", "/api/tools/country", ["code"]),
   E("Currency", "/api/tools/currency", ["from", "to"]), E("Timezone", "/api/tools/timezone", ["city"]),
   E("Color", "/api/tools/color", ["hex"]), E("YouTube Thumbnail", "/api/tools/youtube-thumb", ["url"]),
   E("Pinterest", "/api/tools/pinterest", ["url"]), E("Timestamp", "/api/tools/timestamp", ["date"]),
   E("Unit Convert", "/api/tools/unit-convert", ["value", "from", "to"]) ] },
 { name: "Security", icon: "🛡️", count: 38, endpoints: [
   ...list("/api/security/", "ip-lookup reverse-ip geoip blacklist-check asn-lookup bgp-status", ["ip"]),
   ...list("/api/security/", "domain-info dns-lookup whois ssl-check ssl-info subdomain robots sitemap spam-check reputation threat-intel", ["domain"]),
   ...list("/api/security/", "http-headers headers redirect-check cms-detect tech-stack security-headers mixed-content cookie-check bot-check firewall-check vuln-scan sql-inject-test xss-test csrf-check cors-check clickjacking-check mime-check", ["url"]),
   E("Port Scan", "/api/security/port-scan", ["host", "port"]), E("Ping", "/api/security/ping", ["host"]),
   E("Cert Info", "/api/security/cert-info", ["domain"]), E("CVE Lookup", "/api/security/cve-lookup", ["id"]) ] },
 { name: "Sports", icon: "⚽", count: 38, endpoints: [
   E("Live Matches", "/api/sports/live", ["sport"]),
   E("Search Team", "/api/sports/search/team", ["q"]), E("Search Player", "/api/sports/search/player", ["q"]),
   E("Search League", "/api/sports/search/league", ["q"]), E("Search Venue", "/api/sports/search/venue", ["q"]),
   E("Search Events", "/api/sports/search/events", ["q"]), E("Leagues", "/api/sports/leagues"),
   E("League Details", "/api/sports/league/details", ["id"]), E("League Seasons", "/api/sports/league/seasons", ["id"]),
   E("League Teams", "/api/sports/league/teams", ["id"]), E("League Table", "/api/sports/league/table", ["id", "season"]),
   E("League Fixtures", "/api/sports/league/fixtures", ["league", "type"]),
   E("League Standings", "/api/sports/league/standings", ["league"]),
   E("League Scorers", "/api/sports/league/scorers", ["league"]),
   E("Leagues by Country", "/api/sports/leagues/country", ["country", "sport"]),
   E("Teams by Country", "/api/sports/teams/country", ["country", "sport"]),
   E("Team Details", "/api/sports/team/details", ["id"]), E("Team Players", "/api/sports/team/players", ["id"]),
   E("Team Next Matches", "/api/sports/team/next", ["id"]), E("Team Last Matches", "/api/sports/team/last", ["id"]),
   E("Team Equipment", "/api/sports/team/equipment", ["id"]), E("Player Details", "/api/sports/player/details", ["id"]),
   E("Event Details", "/api/sports/event/details", ["id"]), E("Event Lineup", "/api/sports/event/lineup", ["id"]),
   E("Event Stats", "/api/sports/event/stats", ["id"]), E("Event Highlights", "/api/sports/event/highlights", ["id"]),
   E("Events by Day", "/api/sports/events/day", ["date", "sport"]),
   E("Events by Round", "/api/sports/events/round", ["id", "round", "season"]),
   E("Venue", "/api/sports/venue", ["id"]), E("Sports News", "/api/sports/news", ["limit"]),
   E("Upcoming Top Fixtures", "/api/sports/bet"),
   E("GoalNivo Matches", "/api/sports/goalnivo/matches", ["date"]),
   E("GoalNivo Highlights", "/api/sports/goalnivo/highlights", ["limit"]),
   E("GoalNivo News", "/api/sports/goalnivo/news", ["limit"]),
   E("GoalNivo Match", "/api/sports/goalnivo/match", ["id"]),
   E("GoalNivo Highlight", "/api/sports/goalnivo/highlight", ["id"]),
   E("GoalNivo Highlight Video", "/api/sports/goalnivo/highlight/video", ["id", "quality", "format"]),
   E("GoalNivo News Detail", "/api/sports/goalnivo/news/detail", ["slug"]) ] },
 { name: "Search", icon: "🔍", count: 12, endpoints: list("/api/search/",
   "images videos web news wikipedia github npm spotify youtube tiktok pinterest wallpaper", ["q"]) },
 { name: "Movie & TV", icon: "🎬", count: 16, endpoints: [
   E("Movie Search", "/api/movie/search", ["q"]), E("Movie Details", "/api/movie/info", ["id"]),
   E("TV Details", "/api/tvshow/info", ["id"]), E("TV Search", "/api/tvshow/search", ["q"]),
   E("TV Schedule", "/api/tvshow/schedule", ["country"]), E("TV Episodes", "/api/tvshow/episodes", ["id", "season"]),
   E("Credits", "/api/movie/credits", ["id"]), E("Similar", "/api/movie/similar", ["id"]),
   E("Top Rated", "/api/movie/top-rated"), E("Popular", "/api/movie/popular"),
   E("Upcoming", "/api/movie/upcoming"), E("Now Playing", "/api/movie/now-playing"),
   E("Trending", "/api/movie/trending"), E("Trailer", "/api/movie/trailer", ["id"]),
   E("Genres", "/api/movie/genres"), E("Discover", "/api/movie/discover", ["genre", "year", "sort"]) ] },
 { name: "Text Effects", icon: "🔤", count: 111, note: "Effect list loads live (/api/textpro/list).", endpoints: [
   E("List Effects", "/api/textpro/list"), E("Generate", "/api/textpro/generate", ["effect", "text"]),
   E("Effect by Name", "/api/textpro/{effect}", ["effect", "text"]) ] },
 { name: "Converter", icon: "🔄", count: 6, endpoints: [
   E("Sticker", "/api/converter/sticker", ["imageUrl"], "POST"),
   E("Sticker Video", "/api/converter/sticker-video", ["videoUrl"], "POST"),
   E("To Image", "/api/converter/toimage", ["videoUrl"], "POST"),
   E("To Video", "/api/converter/tovideo", ["imageUrl"], "POST"),
   E("To GIF", "/api/converter/togif", ["videoUrl"], "POST"),
   E("Remove BG", "/api/converter/removedbg", ["imageUrl"], "POST") ] },
 { name: "Audio Effects", icon: "🎚️", count: 26, endpoints: [
   ...list("/api/audio-effects/", "bass treble robot echo nightcore 8d reverb flanger vaporwave pitch slowed reverse distortion phaser tremolo compressor limiter highpass lowpass bandpass notch wahwah chorus clarity warmth", ["url"]),
   E("Speed", "/api/audio-effects/speed", ["url", "rate"]) ] },
 { name: "Economy", icon: "💹", count: 10, endpoints: [
   E("Forex", "/api/economy/forex", ["base"]), E("Crypto", "/api/economy/crypto", ["symbol"]),
   E("Stocks", "/api/economy/stocks", ["symbol"]), E("Gold", "/api/economy/gold"),
   E("Silver", "/api/economy/silver"), E("Oil", "/api/economy/oil", ["grade"]),
   E("GDP", "/api/economy/gdp", ["country"]), E("Inflation", "/api/economy/inflation", ["country"]),
   E("Unemployment", "/api/economy/unemployment", ["country"]),
   E("Interest Rates", "/api/economy/interest-rates", ["country"]) ] },
 { name: "Quran", icon: "📖", count: 4, endpoints: [
   E("Search", "/api/quran/search", ["q"]), E("Surah", "/api/quran/surah", ["number"]),
   E("Verse", "/api/quran/verse", ["surah", "verse"]), E("Random", "/api/quran/random") ] },
 { name: "Food & Drinks", icon: "🍔", count: 7, endpoints: [
   E("Food Search", "/api/food/search", ["q"]), E("Food by Ingredient", "/api/food/ingredient", ["ingredient"]),
   E("Random Food", "/api/food/random"), E("Food Category", "/api/food/category", ["name"]),
   E("Drinks Search", "/api/drinks/search", ["q"]), E("Random Drink", "/api/drinks/random"),
   E("Drinks by Ingredient", "/api/drinks/ingredient", ["ingredient"]) ] },
 { name: "Pokemon", icon: "⚡", count: 4, endpoints: [
   E("By Name", "/api/pokemon", ["name"]), E("Random", "/api/pokemon/random"),
   E("By Type", "/api/pokemon/type", ["type"]), E("By ID", "/api/pokemon/id", ["id"]) ] },
 { name: "NASA", icon: "🚀", count: 2, endpoints: [
   E("Picture of the Day", "/api/nasa/apod"), E("Mars Rover", "/api/nasa/mars-rover", ["camera"]) ] }
];
CATEGORIES.forEach(c => { c.icon = c.iconEmoji || c.icon; delete c.iconEmoji; });

/* ---------- Server-side key (owner only) ----------
   Users never enter a key. If the owner key is missing/expired the proxy
   returns a clear 503 and we show a banner; Dev renews it in Vercel. */
const $ = s => document.querySelector(s);
let keyState = "unknown";
function junexError(reason, message) { const e = new Error(message); e.reason = reason; return e; }
function namedJunexError(status, serverMsg) {
  const extra = serverMsg ? " (" + serverMsg + ")" : "";
  if (status === 503) return junexError("key-rejected", serverMsg || "Service is being renewed by the owner. Please try again later.");
  if (status === 429) return junexError("rate-limit", "Limit reached (429)" + extra + ". Wait a moment, then try again.");
  if (status >= 500) return junexError("service-down", "Service is down right now (HTTP " + status + ")" + extra + ". Try again later.");
  return junexError("service-error", "Service returned an error (HTTP " + status + ")" + extra + ". Try again.");
}
function showKeyBanner(kind, html) {
  const b = $("#keyBanner"); if (!b) return;
  b.className = "key-banner " + kind; b.innerHTML = html;
}
function hideKeyBanner() { const b = $("#keyBanner"); if (b) { b.className = "key-banner hidden"; b.innerHTML = ""; } }
function refreshKeyStatus() {}
async function checkSavedKey() {
  try { await junex(E("Status", "/api/tools/uuid"), {}); keyState = "ok"; hideKeyBanner(); }
  catch (e) {
    if (e.reason === "key-rejected") { keyState = "rejected";
      showKeyBanner("bad", "⚠️ <strong>Movies/Music/Sports service is being renewed.</strong> Classics and Creators still play in full. Please try again later.");
    }
  }
}

/* Named loading + slow notice with retry after ~6s (no endless skeleton). */
function startLoading(out, label, retryFn) {
  out.innerHTML = `<p class="muted">⏳ ${label}…</p><div class="cards">${"<div class=\"item skel\"></div>".repeat(6)}</div>`;
  const timer = setTimeout(() => {
    if (!out.isConnected) return;
    const d = document.createElement("div");
    d.className = "notice slow-notice";
    d.innerHTML = `Yobih Developer is taking a while to respond (${label}). You can wait or ` +
      `<button type="button" class="slowRetry">↻ Try again</button>`;
    out.appendChild(d);
    const b = d.querySelector(".slowRetry");
    if (b && retryFn) b.onclick = retryFn;
  }, 6000);
  return () => clearTimeout(timer);
}
function errorHtml(e, retryId) {
  return `<div class="error"><strong>Shida:</strong> ${esc(e.message)}<br><br>` +
    `<button type="button" id="${retryId}">↻ Try again</button></div>`;
}

/* ---------- Yobih Developer fetch ---------- */
const _apiCache=new Map(),_apiInflight=new Map();
function _cacheable(path){return /^\/api\/(movie|tvshow|sports|search|spotify\/search|shazam\/search|download\/youtube\/(mp3|mp4))/.test(path);}
function _freshMs(path){
  if(path.includes("/sports/live")) return 30000;
  if(path.includes("goalnivo/highlights")) return 60000;
  if(path.includes("/sports/news")) return 300000;
  if(path.includes("/sports/search/")) return 300000;
  if(path==="/api/movie/genres") return 86400000;
  if(/^\/api\/movie\/(trending|popular|top-rated|now-playing|upcoming|discover)$/.test(path)) return 1800000;
  if(/^\/api\/download\/youtube\/(mp3|mp4)$/.test(path)) return 1500000;
  return 600000;
}
function _staleMs(path){ return path.includes("/sports/live") ? 300000 : 86400000; }
function _storeCache(ck,v){
  const o={t:Date.now(),v}; _apiCache.set(ck,o);
  try{const str=JSON.stringify(o); if(str.length<300000) localStorage.setItem("ym-api-"+ck,str);}catch(e){}
  return v;
}
function _readCache(ck){
  const hit=_apiCache.get(ck); if(hit) return hit;
  try{
    const raw=localStorage.getItem("ym-api-"+ck)||sessionStorage.getItem("ym-api-"+ck);
    if(raw){const o=JSON.parse(raw); if(o&&o.v!==undefined){_apiCache.set(ck,o); return o;}}
  }catch(e){}
  return null;
}
async function junex(ep, values, opts) {
  const _ck=ep.path+"|"+JSON.stringify(values||{});
  if(_cacheable(ep.path)&&(!ep.method||ep.method==="GET")){
    const hit=_readCache(_ck), age=hit?Date.now()-hit.t:Infinity;
    if(hit&&age<_freshMs(ep.path)&&!(opts&&opts.force)) return hit.v;
    if(_apiInflight.has(_ck)){
      if(hit&&age<_staleMs(ep.path)) return hit.v; // instant stale, refresh already running
      return _apiInflight.get(_ck);
    }
    const job=_junexRaw(ep,values).then(v=>_storeCache(_ck,v)).finally(()=>_apiInflight.delete(_ck));
    _apiInflight.set(_ck,job);
    if(hit&&age<_staleMs(ep.path)&&!(opts&&opts.force)){ job.catch(()=>{}); return hit.v; } // stale-while-revalidate: never wait on repeat visits
    return job;
  }
  try{return await _junexRaw(ep,values);}catch(e){
    if(e&&(e.reason==="service-down"||e.reason==="timeout"||e.reason==="network")){
      await new Promise(r=>setTimeout(r,800));
      return _junexRaw(ep,values);
    } throw e;
  }
}
function prefetchJunex(ep,values){
  try{ junex(ep,values||{}).catch(()=>{}); }catch(e){}
}
async function _junexRaw(ep, values) {
  let path = ep.path;
  const params = { ...values };
  ["slug", "effect"].forEach(p => {
    if (path.includes("{" + p + "}")) {
      path = path.replace("{" + p + "}", encodeURIComponent(params[p] || ""));
      delete params[p];
    }
  });
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), path==="/api/download/youtube/mp4" ? 115000 : path.startsWith("/api/sports/") ? 30000 : 60000);
  let res;
  try {
    // Always POST: the live proxy only accepts POST for lookups (GET returns
    // HTTP 405). Client-side cache above still makes repeat taps instant.
    if (window.__ymEarly) delete window.__ymEarly[path+"|"+JSON.stringify(params)];
    res = await fetch("/api/proxy", { method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ path, params, method: ep.method }), signal: ctrl.signal });
  } catch (e) {
    if (e && e.name === "AbortError")
      throw junexError("timeout", "Service took too long (timeout) for " + ep.name + ". Try again.");
    throw junexError("network", "No connection for " + ep.name + ". Check your internet, then try again.");
  } finally { clearTimeout(timer); }
  const text = await res.text();
  let data; try { data = JSON.parse(text); } catch { data = text; }
  if (!res.ok || (data && data.success === false)) {
    const msg = (data && (data.error || data.message)) || "";
    const err = namedJunexError(res.ok ? 502 : res.status, msg);
    if (err.reason === "key-rejected") { keyState = "rejected";
      showKeyBanner("bad", "⚠️ <strong>Movies/Music/Sports service is being renewed.</strong> Classics and Creators still play in full."); }
    throw err;
  }
  if (keyState !== "ok") { keyState = "ok"; hideKeyBanner(); }
  const result = (data && typeof data === "object" && "result" in data) ? data.result : data;
  if (typeof result === "string" && /^\s*<(?:!doctype|html)/i.test(result))
    throw junexError("service-error", ep.name + " is not available right now. Try another option.");
  if (result && result.base64 && result.contentType)
    return "data:" + result.contentType + ";base64," + result.base64;
  return result;
}

/* ---------- Result rendering ---------- */
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const URL_RE = /https?:\/\/[^\s"'<>]+/g;
function youtubeIdFrom(value) {
  const v = String(value || "");
  const m = v.match(/(?:yobih-video:|youtube(?:-nocookie)?\.com\/(?:watch\?[^\s]*v=|shorts\/|embed\/|live\/)|youtu\.be\/|img\.youtube\.com\/vi\/)([\w-]{6,20})/i);
  return m ? m[1] : "";
}
function trailerIdFrom(data) {
  if (!data || typeof data !== "object") return youtubeIdFrom(data);
  const official = data.officialTrailer || (Array.isArray(data.trailers) ? data.trailers[0] : null);
  const candidates = [official, data, ...(Array.isArray(data.trailers) ? data.trailers : []),
    ...(Array.isArray(data.teasers) ? data.teasers : [])].filter(Boolean);
  for (const c of candidates) {
    if (c && typeof c === "object") {
      if (c.key && (!c.site || /youtube/i.test(c.site)) && /^[\w-]{6,20}$/.test(c.key)) return c.key;
      const id = youtubeIdFrom(c.url || c.link || c.thumbnail || c.youtube_id || c.youtubeId || "");
      if (id) return id;
    }
  }
  for (const u of findUrls(data)) { const id = youtubeIdFrom(u); if (id) return id; }
  return "";
}
/* Native player (Dev's choice 2026-12-31): NO YouTube logo by default.
   Trailers/music video resolve to a direct MP4 via the verified
   /api/download/youtube/mp4 route and play in our own <video>.
   Fast InnerTube extraction is primary (~0.2-0.7s measured 2026-12-31; Junex 22-43s is fallback), still preloaded on
   card view (top cards, staggered, max 2 at once), on hover/touch
   intent, and cached client+server ~25min — a warmed tap is instant.
   YouTube embed is ONLY an explicit user-tapped fallback if native fails. */
function youtubeEmbedHtml(vid,title,autoplay){
  return `<p class="muted songStatus">\u25b6 ${esc(title&&/trailer/i.test(title)?"Trailer":"Playing")} \u2014 inside Yobih Movies</p>
    <div class="trailer-embed-wrap native-player" data-vid="${esc(vid)}" data-title="${esc(title||"Video")}" data-autoplay="${autoplay?1:0}"
      style="position:relative;background:#000;border-radius:12px;overflow:hidden;aspect-ratio:16/9">
      <img src="https://i.ytimg.com/vi/${esc(vid)}/hqdefault.jpg" alt="" loading="lazy"
        style="width:100%;height:100%;object-fit:cover;display:block;opacity:.85">
      <button type="button" class="nativePlayBtn" aria-label="Play"
        style="position:absolute;inset:0;width:100%;height:100%;background:rgba(0,0,0,.25);border:0;color:#fff;font-size:54px;cursor:pointer">\u25b6</button>
      <p class="nativeStatus" style="position:absolute;left:0;right:0;bottom:8px;margin:0;text-align:center;color:#fff;font-size:13px;text-shadow:0 1px 4px #000"></p>
    </div>`;
}
function fastEmbedHtml(vid,title){
  const src="https://www.youtube-nocookie.com/embed/"+encodeURIComponent(vid)+"?autoplay=1&playsinline=1&rel=0";
  return `<iframe class="classic-embed trailer-embed" src="${src}" title="${esc(title||"Video")}"
    allow="autoplay; fullscreen; picture-in-picture; encrypted-media" allowfullscreen
    referrerpolicy="strict-origin-when-cross-origin"
    style="width:100%;height:100%;border:0;display:block"></iframe>`;
}
const _nativeCache=new Map(); let _nativeActive=0,_nativeForeground=0; const _nativeQueue=[]; const _nativeQueued=new Map();
function _nativePump(){
  /* Preloads: max 1, and never while a tapped (foreground) video waits —
     preloads were blocking Watch video taps behind 20-40s extractions. */
  while(_nativeActive<3&&!_nativeForeground&&_nativeQueue.length){
    const job=_nativeQueue.shift(); _nativeActive++;
    job().finally(()=>{_nativeActive--; _nativePump();});
  }
}
function resolveNativeVideo(vid,foreground,force){
  if(force){ _nativeCache.delete(vid);
    try{sessionStorage.removeItem("ym-native-"+vid);}catch(e){}
    const ck="/api/download/youtube/mp4|"+JSON.stringify({url:"https://www.youtube.com/watch?v="+vid});
    _apiCache.delete(ck); try{localStorage.removeItem("ym-api-"+ck);}catch(e){} }
  if(_nativeCache.has(vid)){ if(foreground&&_nativeQueued.has(vid)) _nativeQueued.get(vid)(); return _nativeCache.get(vid); }
  try{
    const saved=JSON.parse(sessionStorage.getItem("ym-native-"+vid)||"null");
    if(saved&&saved.url&&Date.now()-saved.t<1500000){
      const j=Promise.resolve(saved); _nativeCache.set(vid,j); return j;
    }
  }catch(e){}
  const run=async(resolve,reject)=>{
      try{
        const data=await junex(E("MP4","/api/download/youtube/mp4",["url"]),
          {url:"https://www.youtube.com/watch?v="+vid},force?{force:true}:undefined);
        const url=(data&&(data.videoUrl||data.downloadUrl||data.url))||
          findUrls(data).find(u=>/\.mp4(\?|$)/i.test(u))||"";
        if(!url) throw new Error("no mp4");
        const out={url,audioUrl:(data&&data.audioUrl)||"",videoOnly:!!(data&&data.videoOnly)};
        try{sessionStorage.setItem("ym-native-"+vid,JSON.stringify({...out,t:Date.now()}));}catch(e){}
        resolve(out);
      }catch(e){ reject(e); }
  };
  const job=new Promise((resolve,reject)=>{
    if(foreground){ _nativeForeground++; run(resolve,reject).finally(()=>{_nativeForeground--;_nativePump();}); }
    else { let started=false; const start=()=>{ if(started)return; started=true; _nativeQueued.delete(vid);
        _nativeForeground++; run(resolve,reject).finally(()=>{_nativeForeground--;_nativePump();}); };
      _nativeQueued.set(vid,start);
      _nativeQueue.push(()=>{ if(started)return; started=true; _nativeQueued.delete(vid); return run(resolve,reject); }); _nativePump(); }
  });
  _nativeCache.set(vid,job);
  job.catch(()=>_nativeCache.delete(vid));
  return job;
}
function prefetchNativeVideo(vid){ if(vid) resolveNativeVideo(vid).catch(()=>{}); }
async function mountNativePlayer(box){
  if(!box||box.dataset.mounted) return; box.dataset.mounted="1";
  const vid=box.dataset.vid, title=box.dataset.title||"Video";
  const gen=String(Date.now())+Math.random(); box.dataset.gen=gen;
  const posterHtml=box.innerHTML;
  const t0=Date.now();
  let note="Preparing player";
  const tick=setInterval(()=>{ const sec=Math.round((Date.now()-t0)/1000);
    const status=box.querySelector(".nativeStatus");
    if(status) status.textContent="\u23f3 "+note+"\u2026 "+sec+"s (first time only, then instant)";
    const btn=box.querySelector(".nativePlayBtn");
    if(sec>=8&&box.dataset.gen===gen&&!box.querySelector(".nativeFastBtn")&&btn){
      btn.insertAdjacentHTML("afterend",'<div style="position:absolute;left:0;right:0;bottom:34px;text-align:center"><button type="button" class="nativeFastBtn">\u25b6 Fast player instead</button></div>');
    } },500);
  const alive=()=>box.dataset.gen===gen&&document.contains(box);
  /* Auto-retry native up to 3 times (fresh extraction each retry)
     BEFORE ever showing "Player could not start" — extraction is
     flaky cold (Dune: Part Three failed first tap, worked on retry). */
  for(let attempt=1;attempt<=3;attempt++){
    if(!alive()){ clearInterval(tick); return; }
    if(attempt>1){ note="Retrying automatically ("+attempt+"/3)";
      box.innerHTML=posterHtml;
      const b=box.querySelector(".nativePlayBtn"); if(b) b.textContent="\u23f3"; }
    try{
      const media=await resolveNativeVideo(vid,true,attempt>1);
      const url=typeof media==="string"?media:media.url;
      if(!alive()){ clearInterval(tick); return; }
      box.innerHTML=`<video controls autoplay playsinline preload="auto" src="${esc(url)}"
        style="width:100%;height:100%;display:block;background:#000"></video>`+
        (media&&media.videoOnly&&media.audioUrl?`<audio preload="auto" src="${esc(media.audioUrl)}" style="display:none"></audio>`:"");
      const v=box.querySelector("video");
      const au=box.querySelector("audio");
      if(au){ /* video-only + audio-only streams: keep them in sync */
        const sync=()=>{ if(Math.abs(au.currentTime-v.currentTime)>0.35) au.currentTime=v.currentTime; };
        v.addEventListener("play",()=>{ sync(); au.play().catch(()=>{}); });
        v.addEventListener("pause",()=>au.pause());
        v.addEventListener("seeking",sync);
        v.addEventListener("seeked",()=>{ sync(); if(!v.paused) au.play().catch(()=>{}); });
        v.addEventListener("timeupdate",sync);
        v.addEventListener("ratechange",()=>{ au.playbackRate=v.playbackRate; });
        v.addEventListener("volumechange",()=>{ au.volume=v.volume; au.muted=v.muted; });
        v.addEventListener("ended",()=>au.pause());
      }
      await new Promise((resolve,reject)=>{
        const to=setTimeout(()=>reject(new Error("video timeout")),25000);
        v.addEventListener("canplay",()=>{clearTimeout(to);resolve();},{once:true});
        v.addEventListener("error",()=>{clearTimeout(to);reject(new Error("video error"));},{once:true});
        v.play().catch(()=>{ v.muted=true; v.play().catch(()=>{}); });
      });
      clearInterval(tick);
      v.addEventListener("error",()=>{
        if(v.currentTime>2) return; // mid-playback hiccup: leave controls to user
        _nativeCache.delete(vid);
        try{sessionStorage.removeItem("ym-native-"+vid);}catch(e){}
        delete box.dataset.mounted; box.innerHTML=posterHtml; mountNativePlayer(box);
      },{once:true});
      return;
    }catch(e){ /* fall through to next auto-retry */ }
  }
  clearInterval(tick);
  if(!alive()) return;
  box.innerHTML=`<div style="color:#fff;text-align:center;padding:24px 12px">
    <p>Player could not start.</p>
    <button type="button" class="nativeRetryBtn">\u21bb Try again</button>
    <button type="button" class="nativeFastBtn">\u25b6 Fast player</button></div>`;
}
document.addEventListener("click",e=>{
  const play=e.target.closest&&e.target.closest(".nativePlayBtn");
  if(play){ mountNativePlayer(play.closest(".native-player")); return; }
  const retry=e.target.closest&&e.target.closest(".nativeRetryBtn");
  if(retry){ const box=retry.closest(".native-player"); if(box){delete box.dataset.mounted;
    box.innerHTML=youtubeEmbedHtml(box.dataset.vid,box.dataset.title,true)
      .replace(/^<p[^>]*>.*?<\/p>/,""); mountNativePlayer(box.querySelector(".native-player")||box);} return; }
  const fast=e.target.closest&&e.target.closest(".nativeFastBtn");
  if(fast){ const box=fast.closest(".native-player");
    if(box){ box.dataset.gen="fast"; box.innerHTML=fastEmbedHtml(box.dataset.vid,box.dataset.title); } }
});
/* Auto-mount autoplay native players as soon as they enter the page. */
new MutationObserver(muts=>{
  for(const m of muts) for(const n of m.addedNodes){
    if(n.nodeType!==1) continue;
    const boxes=n.classList&&n.classList.contains("native-player")?[n]
      :[...(n.querySelectorAll?n.querySelectorAll(".native-player"):[])];
    boxes.forEach(b=>{ if(b.dataset.autoplay==="1") mountNativePlayer(b); });
  }
}).observe(document.documentElement,{childList:true,subtree:true});
/* Premium gate: Hollywood/Bollywood Movies & TV trailers + downloads are
   Premium-only. Classics, Local Creators and Free Films stay free in full. */
async function premiumGate(action) {
  if (window.YobihPremium && window.YobihPremium.requirePremium)
    return window.YobihPremium.requirePremium(action);
  notice("Premium is required for Hollywood/Bollywood trailers and downloads.");
  const b = document.querySelector("#premiumBtn"); if (b) b.click();
  return false;
}
function premiumLockedTrailerHtml(vid, title) {
  return `<div class="premium-locked"><button type="button" class="premiumTrailerBtn" data-vid="${esc(vid)}" data-title="${esc(title || "Trailer")}">♛ Premium — Watch trailer</button>
    <p class="muted">Premium required for Hollywood/Bollywood trailers. Classics &amp; Creators play full free.</p></div>`;
}
const trailerCache = new Map();
function trailerKey(item,title){ return String(((item&&item.mediaType)||"")+"-"+((item&&item.id)||title||"")).toLowerCase(); }
function resolveTrailer(item,title){
  const key=trailerKey(item,title);
  if(trailerCache.has(key)) return trailerCache.get(key);
  const job=(async()=>{
    let vid=trailerIdFrom(item);
    const isTv=currentTab==="tv"||item.mediaType==="tv"||item.premiered||item.network||item.summary;
    if(!vid&&!isTv&&item.id!=null&&/^\d+$/.test(String(item.id))){
      try{ vid=trailerIdFrom(await junex(E("Trailer","/api/movie/trailer",["id"]),{id:String(item.id)})); }catch(e){}
    }
    if(!vid){
      let data; try{data=await junex(E("Search","/api/search",["q"]),{q:(title+" official trailer").trim()});}catch(e){data=await junex(E("Search","/api/search",["q"]),{q:title.trim()});}
      const hits=(data&&(data.items||data.results||data.videos))||(Array.isArray(data)?data:[]);
      for(const hit of hits){ vid=youtubeIdFrom(hit&&(hit.url||hit.link||""))||(hit&&typeof hit.id==="string"&&/^[\w-]{6,20}$/.test(hit.id)?hit.id:"")||(hit&&hit.videoId)||""; if(vid)break; }
    }
    if(!vid) throw new Error("No trailer found for this title. Try another title.");
    try{ sessionStorage.setItem("ym-trailer-"+key,vid); }catch(e){}
    return vid;
  })();
  trailerCache.set(key,job);
  job.catch(()=>trailerCache.delete(key));
  return job;
}
function prefetchTrailer(idx){
  const entry=saveRegistry[idx]; if(!entry) return;
  if (window.YobihPremium && window.YobihPremium.isPremium) {
    window.YobihPremium.isPremium().then(ok => { if (ok) prefetchTrailerNow(idx); }).catch(()=>{});
    return;
  }
  prefetchTrailerNow(idx);
}
function prefetchTrailerNow(idx){
  const entry=saveRegistry[idx]; if(!entry) return;
  const key=trailerKey(entry.item,entry.title);
  try{ const saved=sessionStorage.getItem("ym-trailer-"+key); if(saved&&!trailerCache.has(key)) trailerCache.set(key,Promise.resolve(saved)); }catch(e){}
  resolveTrailer(entry.item,entry.title).then(vid=>prefetchNativeVideo(vid)).catch(()=>{});
}
function mediaHtml(url) {
  const ytId = youtubeIdFrom(url);
  if (ytId && (currentTab === "movies" || currentTab === "tv" ||
      (currentEp && /^\/api\/(movie|tvshow)\//.test(currentEp.path))))
    return premiumLockedTrailerHtml(ytId, "Trailer") +
    `<button type="button" class="dlBtn saveUrlBtn" data-url="yobih-video:${esc(ytId)}" data-kind="link">\u2b07 Save trailer to Downloads</button>`;
  if (ytId) return youtubeEmbedHtml(ytId, "Trailer", false) +
    `<button type="button" class="dlBtn saveUrlBtn" data-url="yobih-video:${esc(ytId)}" data-kind="link">\u2b07 Save trailer to Downloads</button>`;
  const u = url.split("?")[0].toLowerCase();
  if (/\.(png|jpe?g|gif|webp|svg)$/.test(u)) return `<img src="${esc(url)}" alt="result" loading="lazy" decoding="async">`;
  if (/\.(mp3|m4a|ogg|wav)$/.test(u)) return `<audio controls src="${esc(url)}"></audio><a class="dl" href="${esc(url)}" download target="_blank" rel="noopener">⬇ Download audio</a><button type="button" class="dlBtn saveUrlBtn" data-url="${esc(url)}" data-kind="file">⬇ Save to Downloads</button>`;
  if (/\.(mp4|webm|mov)$/.test(u)) return `<video controls src="${esc(url)}"></video><a class="dl" href="${esc(url)}" download target="_blank" rel="noopener">⬇ Download video</a><button type="button" class="dlBtn saveUrlBtn" data-url="${esc(url)}" data-kind="file">⬇ Save to Downloads</button>`;
  return `<a class="dl" href="${esc(url)}" target="_blank" rel="noopener">🔗 Open / Download</a><button type="button" class="dlBtn saveUrlBtn" data-url="${esc(url)}" data-kind="link">⬇ Save link to Downloads</button>`;
}
function findUrls(v, out) {
  out = out || [];
  if (typeof v === "string") { (v.match(URL_RE) || []).forEach(u => out.push(u)); }
  else if (Array.isArray(v)) v.forEach(x => findUrls(x, out));
  else if (v && typeof v === "object") Object.values(v).forEach(x => findUrls(x, out));
  return [...new Set(out)];
}
const saveRegistry = [];
function cardHtml(item) {
  if (!item || typeof item !== "object") return `<div class="item"><p>${esc(item)}</p></div>`;
  const home = item.homeTeam || item.home || item.strHomeTeam || "";
  const away = item.awayTeam || item.away || item.strAwayTeam || "";
  const title = item.show || item.player || item.title || item.name || item.track || item.strEvent ||
    (home && away ? home + " vs " + away : "") || item.team || item.league || "";
  const imgRaw = item.poster || item.image || item.thumbnail || item.thumb || item.cover || item.artwork || item.strThumb || "";
  const img = String(imgRaw).replace("image.tmdb.org/t/p/w500/","image.tmdb.org/t/p/w185/")
    .replace("image.tmdb.org/t/p/w780/","image.tmdb.org/t/p/w342/")
    .replace("image.tmdb.org/t/p/w1280/","image.tmdb.org/t/p/w342/")
    .replace("image.tmdb.org/t/p/original/","image.tmdb.org/t/p/w342/");
  const score = (item.homeScore != null && item.awayScore != null) ? item.homeScore + " - " + item.awayScore
    : (item.score != null ? String(item.score) : "");
  const sub = [score, item.show ? item.name : "", item.season != null && item.episode != null ? "S" + item.season + " E" + item.episode : "",
    item.year || item.release_date || item.date || item.airdate || item.kickoff || item.time,
    item.rating || item.vote_average, item.artist || item.channel || item.author,
    item.team && item.player ? item.team : "", item.league || item.country || item.status,
    item.goals != null ? "⚽ " + item.goals : "",
    (item.assists != null ? "🅰️ " + item.assists : (item.totalAssists != null ? "🅰️ " + item.totalAssists : "")),
    item.points != null ? item.points + " pts" : ""].filter(Boolean).join(" · ");
  const urls = findUrls(item).filter(u => u !== img);
  const saveIdx = saveRegistry.push({ item, title, img, urls }) - 1;
  const directTrailerId = trailerIdFrom(item);
  const isTrailerItem = !!(directTrailerId && (item.key || /trailer|teaser/i.test(item.type || "") ||
    urls.some(u => youtubeIdFrom(u))));
  const looksTitle = !isTrailerItem && title && !item.player && !item.homeTeam &&
    (item.poster || item.backdrop || item.overview || item.mediaType || item.releaseDate ||
     item.release_date || item.premiered || item.first_air_date || item.summary || item.show || item.network);
  const media = isTrailerItem ? premiumLockedTrailerHtml(directTrailerId, title || item.name || "Trailer")
    : urls.filter(u => !youtubeIdFrom(u)).slice(0, 2).map(mediaHtml).join("");
  const year = String(item.year || item.release_date || item.releaseDate || item.first_air_date || item.premiered || "").slice(0,4);
  const favs = (()=>{try{return JSON.parse(localStorage.getItem("yobih_favs_v1")||"[]")}catch(e){return[]}})();
  const isFav = favs.includes(title);
  if (looksTitle) return `<div class="item movie-card autoTrailerCard" data-save="${saveIdx}" role="button" tabindex="0" aria-label="Play trailer for ${esc(title)}" title="Tap to play trailer">
    <div class="poster-wrap">${img ? `<img src="${esc(img)}" alt="" width="185" height="278" loading="lazy" decoding="async" fetchpriority="low">` : `<div class="poster-fallback">${esc(title.slice(0,2).toUpperCase())}</div>`}
      <button type="button" class="poster-icon favBtn${isFav?" fav-on":""}" data-title="${esc(title)}" aria-label="Favourite">${isFav?"♥":"♡"}</button>
      <button type="button" class="poster-icon poster-dl saveCardBtn" data-save="${saveIdx}" aria-label="Download">⬇</button>
      <span class="poster-premium" title="Premium required">♛</span>
      <button type="button" class="poster-play watchTrailerBtn" data-save="${saveIdx}" aria-label="Premium: play trailer">▶</button>
    </div>
    <h4>${esc(title)}</h4>${(year||item.mediaType) ? `<p class="movie-year">${esc([year,item.mediaType==="tv"?"TV show":item.mediaType==="movie"?"Movie":""].filter(Boolean).join(" · "))}</p>` : ""}
    <p class="tap-trailer">♛ Premium — trailer + download</p><div class="trailerSlot"></div></div>`;
  const sportsCard = !!(item.sport || (home && away) || (item.league && item.country) ||
    item.snippet || item.badge || item.leagueSlug || item.player || item.strPlayer ||
    item.strTeam || item.strEvent || (item.team && (item.name || item.position)) ||
    (item.name && (item.league || item.nationality || item.position)));
  return `<div class="item">${img ? `<img src="${esc(img)}" alt="" width="185" height="278" loading="lazy" decoding="async" fetchpriority="low">` : ""}
    ${title ? `<h4>${esc(title)}</h4>` : ""}${sub ? `<p>${esc(sub)}</p>` : ""}
    ${item.snippet ? `<p>${esc(String(item.snippet).slice(0, 220))}</p>` : ""}
    ${sportsCard ? "" : media}
    ${title && !sportsCard ? `<button type="button" class="dlBtn saveCardBtn" data-save="${saveIdx}">⬇ Download / Save</button>` : ""}</div>`;
}
function renderResult(el, data) {
  let html = "";
  const trailerId = (data && typeof data === "object" && (data.officialTrailer || Array.isArray(data.trailers)))
    ? trailerIdFrom(data) : "";
  if (trailerId) {
    const choices = [...(Array.isArray(data.trailers) ? data.trailers : []),
      ...(Array.isArray(data.teasers) ? data.teasers : [])]
      .map(t => ({ id: trailerIdFrom(t), name: t.name || t.type || "Trailer" }))
      .filter((t, i, a) => t.id && a.findIndex(x => x.id === t.id) === i).slice(0, 8);
    html += `<div class="trailerPlayerWrap">${premiumLockedTrailerHtml(trailerId, data.title || "Trailer")}
      ${choices.length > 1 ? `<div class="chips">${choices.map((c, i) =>
        `<button type="button" class="chip trailerChoiceBtn${i === 0 ? " active" : ""}" data-vid="${esc(c.id)}" data-title="${esc(c.name)}">${esc(c.name)}</button>`).join("")}</div>` : ""}
      </div>`;
    el.innerHTML = html;
    return;
  }
  const arrKeys = ["movies","results","items","data","matches","tracks","songs","events","fixtures","standings","table","leagues","teams","players","scorers","news","highlights","articles","response"];
  let arr = Array.isArray(data) ? data : null;
  if (!arr && data && typeof data === "object") {
    for (const k of arrKeys) { if (Array.isArray(data[k])) { arr = data[k]; break; } }
    if (!arr) for (const v of Object.values(data)) { if (Array.isArray(v) && v.length) { arr = v; break; } }
  }
  if (Array.isArray(arr) && !arr.length) {
    html += `<p class="notice">No results right now — try again later or change league/country.</p>`;
  } else if (Array.isArray(arr) && arr.length) {
    html += `<div class="cards">${arr.slice(0, 12).map(cardHtml).join("")}</div>` + (arr.length>12?`<div style="text-align:center;margin-top:14px"><button type="button" class="showMoreBtn">Show more (${arr.length-12})</button></div>`:"");
    el._moreArr=arr; el._moreShown=12;
  } else if (typeof data === "string") {
    const urls = findUrls(data);
    html += urls.length && data.trim().startsWith("http") ? mediaHtml(urls[0])
      : `<p>${esc(data).replace(/\n/g, "<br>")}</p>`;
  } else if (data && typeof data === "object") {
    const text = data.text || data.reply || data.response || data.answer || data.lyrics || data.description || data.overview;
    if (text) html += `<p>${esc(text).replace(/\n/g, "<br>")}</p>`;
    const urls = findUrls(data);
    html += urls.slice(0, 6).map(mediaHtml).join("");
  }
  el.innerHTML = html;
  const moreBtn=el.querySelector(".showMoreBtn");
  if(moreBtn) moreBtn.onclick=()=>{const grid=el.querySelector(".cards");const next=el._moreArr.slice(el._moreShown,el._moreShown+12);grid.insertAdjacentHTML("beforeend",next.map(cardHtml).join(""));el._moreShown+=next.length;if(el._moreShown>=el._moreArr.length)moreBtn.remove();else moreBtn.textContent=`Show more (${el._moreArr.length-el._moreShown})`;};
  // Prefetch trailer IDs for visible title cards so tap plays instantly.
  const posterImgs=[...el.querySelectorAll(".poster-wrap img")].slice(0,12);
  posterImgs.forEach((im,i)=>{ if(i<3){im.loading="eager"; im.fetchPriority="high";} });
  const cards=[...el.querySelectorAll(".autoTrailerCard")].slice(0,4);
  const warm=()=>cards.forEach((c,i)=>setTimeout(()=>prefetchTrailer(+c.dataset.save),i*1200));
  if("requestIdleCallback" in window) requestIdleCallback(warm,{timeout:1500}); else setTimeout(warm,300);
}

/* ---------- Runner ---------- */
let currentEp = null;
function openRunner(catName, ep, opts) {
  opts = opts || {};
  currentEp = ep;
  const r = $("#runner");
  r.classList.remove("hidden");
  const fields = ep.params.map(p => `
    <div class="field"><label for="f-${p}">${esc(p)}</label>
    ${p === "effect" && catName === "Text Effects"
      ? `<select id="f-${p}"><option value="">Loading effects…</option></select>`
      : `<input id="f-${p}" placeholder="${esc(p)}">`}</div>`).join("");
  const clean = catName === "Movie & TV";
  r.innerHTML = clean
    ? `<div style="display:none">${fields}<button id="runBtn" type="button">▶ Run</button></div><div id="runResult" class="result"><div class="cards">${"<div class=\"item skel\"></div>".repeat(12)}</div></div>`
    : `<h2>${esc(catName)} — ${esc(ep.name)}</h2><p class="muted">${ep.method} ${esc(ep.path)}</p>${fields}<button id="runBtn" type="button">▶ Run</button><div id="runResult" class="result"></div>`;
  if (!opts.noScroll) r.scrollIntoView({ behavior: "smooth" });
  if (catName === "Text Effects" && ep.params.includes("effect")) loadTextEffects();
  $("#runBtn").onclick = runCurrent;
  // Every Movies/TV chip loads automatically on tap — no Run tap needed.
  // Chips that need input get a sensible starting value the user can change + Run.
  if (catName === "Movie & TV") {
    const defaults = { "/api/movie/search": { q: "Avengers" }, "/api/tvshow/search": { q: "Breaking Bad" },
      "/api/movie/info": { id: "299534" }, "/api/movie/trailer": { id: "299534" },
      "/api/movie/credits": { id: "299534" }, "/api/movie/similar": { id: "299534" } };
    const d = Object.assign({}, defaults[ep.path] || {}, opts.values || {});
    Object.entries(d).forEach(([k, v]) => { const el = document.getElementById("f-" + k); if (el && !el.value) el.value = v; });
    if (ep.path === "/api/tvshow/info" || ep.path === "/api/tvshow/episodes") autoTvRunner(ep);
    else runCurrent();
  }
}
async function autoTvRunner(ep) {
  // TV Details/Episodes need an ID: find one automatically, then load.
  const out = $("#runResult"), btn = $("#runBtn");
  const stop = startLoading(out, "Loading " + ep.name + " from Yobih Developer", () => autoTvRunner(ep));
  btn.disabled = true; btn.textContent = "\u23f3 Loading\u2026";
  try {
    const found = await junex(E("TV Search", "/api/tvshow/search", ["q"]), { q: "Breaking Bad" });
    const arr = (found && (found.results || found.items || found.data)) || (Array.isArray(found) ? found : []);
    const first = arr.find(x => x && x.id != null);
    if (!first) throw new Error("No TV show found to load. Use TV Search first.");
    const idEl = document.getElementById("f-id"); if (idEl) idEl.value = String(first.id);
    const seasonEl = document.getElementById("f-season"); if (seasonEl && !seasonEl.value) seasonEl.value = "1";
    stop(); await runCurrent();
  } catch (e) {
    stop(); out.innerHTML = errorHtml(e, "retryBtn");
    const rb = $("#retryBtn"); if (rb) rb.onclick = () => autoTvRunner(ep);
  } finally { btn.disabled = false; btn.textContent = "\u25b6 Run"; }
}
async function loadTextEffects() {
  const sel = $("#f-effect"); if (!sel) return;
  try {
    const data = await junex(E("List", "/api/textpro/list"), {});
    const names = (Array.isArray(data) ? data : data.effects || data.list || [])
      .map(x => typeof x === "string" ? x : x.name || x.effect || x.slug).filter(Boolean);
    sel.innerHTML = names.length
      ? names.map(n => `<option value="${esc(n)}">${esc(n)}</option>`).join("")
      : `<option value="">No effects returned</option>`;
  } catch (e) {
    sel.outerHTML = `<input id="f-effect" placeholder="effect name">`;
  }
}
async function runCurrent() {
  const ep = currentEp, out = $("#runResult"), btn = $("#runBtn");
  const values = {};
  ep.params.forEach(p => { const el = document.getElementById("f-" + p); values[p] = el ? el.value.trim() : ""; });
  btn.disabled = true; btn.textContent = "⏳ Loading…";
  const stop = startLoading(out, "Loading " + ep.name + " from Yobih Developer", runCurrent);
  try {
    const data = await junex(ep, values);
    stop(); renderResult(out, data);
  } catch (e) {
    stop(); out.innerHTML = errorHtml(e, "retryBtn");
    $("#retryBtn").onclick = runCurrent;
  } finally { btn.disabled = false; btn.textContent = "▶ Run"; }
}

/* ---------- Main tabs ---------- */
const cat = n => CATEGORIES.find(c => c.name === n);
const pick = (catName, names) => names.map(n => [catName, cat(catName).endpoints.find(e => e.name === n)]).filter(x => x[1]);
const TABS = {
  movies: { title: "🎬 Movies", note: "Trending — tap a movie and the trailer plays here inside Yobih Movies.",
    tools: pick("Movie & TV", ["Trending", "Popular", "Top Rated", "Now Playing", "Upcoming", "Genres", "Discover"]) },
  tv: { title: "📺 TV Live", note: "Watch free live TV channels in-page, search series, see details, episodes and today\u2019s TV schedule.",
    tools: pick("Movie & TV", ["TV Search", "TV Schedule", "TV Details", "TV Episodes"]) },
  music: { title: "Music", note: "Search songs, play, download and read lyrics.",
    tools: [...pick("Music & Media", ["Lyrics", "Download MP3", "Download MP4", "YouTube MP3 Download", "YouTube Play"]),
            ...pick("Spotify", ["Download"]), ...pick("Shazam", ["Top", "Recognize"])] },
  sports: { title: "⚽ Sports", note: "Live scores, fixtures, standings, scorers and sports news — all inside Yobih Movies.",
    tools: [] },
  ai: { title: "🤖 AI Chat", note: "36 AI models — pick one and ask anything. Plus AI tools & images in All Tools.",
    tools: CATEGORIES[0].endpoints.map(e => ["AI Chat", e]) }
};
/* ---------- Music search & play (real Yobih Developer routes only) ----------
   Verified from Yobih Developer's dashboard bundle: the old guessed search routes do not exist. Real routes:
   /api/search, /api/download/youtube/search, /api/spotify/search,
   /api/shazam/search, /api/spotify/download, /api/download/youtube/mp3. */
const MUSIC_SOURCES = {
  youtube: { label: "YouTube", path: "/api/search" },
  ytsearch: { label: "YT Search", path: "/api/download/youtube/search" },
  spotify: { label: "Spotify", path: "/api/spotify/search" },
  shazam: { label: "Shazam", path: "/api/shazam/search" }
};
let musicSource = "youtube";
const MUSIC_CATEGORIES = [
  ["🔥 Bongo Flava", "Bongo Flava latest songs Diamond Platnumz Harmonize"],
  ["🇰🇪 Urban Tone", "Arbantone Urban Tone Kenya latest songs"],
  ["🙏 Gospel", "Kenyan gospel songs latest"],
  ["🎤 Gengetone", "Gengetone Kenya latest songs"],
  ["🌍 Afrobeats", "Afrobeats latest songs"],
  ["🎹 Amapiano", "Amapiano latest songs"],
  ["🎧 Hip Hop", "Kenyan hip hop latest songs"],
  ["💚 Reggae", "Reggae songs"],
  ["🎶 R&B", "R&B love songs"],
  ["🕰️ Oldies", "Kenyan oldies Rhumba songs"]
];
let musicCategory = 0;
let musicSongs = [];

function songList(data) {
  if (!data) return [];
  if (Array.isArray(data)) return data;
  if (data.tracks && Array.isArray(data.tracks.items)) return data.tracks.items; // Spotify
  if (data.tracks && Array.isArray(data.tracks.hits)) return data.tracks.hits;   // Shazam
  if (Array.isArray(data.hits)) return data.hits;                               // Shazam
  for (const k of ["results", "items", "data", "songs", "videos", "tracks", "result"]) {
    if (Array.isArray(data[k])) return data[k];
    if (data[k] && typeof data[k] === "object") { const inner = songList(data[k]); if (inner.length) return inner; }
  }
  return [];
}
function normalizeSong(raw) {
  const it = (raw && raw.track && typeof raw.track === "object") ? raw.track : (raw || {}); // Shazam hit
  const artists = Array.isArray(it.artists)
    ? it.artists.map(a => typeof a === "string" ? a : a && a.name).filter(Boolean).join(", ")
    : "";
  const albumImg = it.album && Array.isArray(it.album.images) && it.album.images[0] && it.album.images[0].url;
  const thumb = Array.isArray(it.thumbnails) && it.thumbnails[0]
    ? (typeof it.thumbnails[0] === "string" ? it.thumbnails[0] : it.thumbnails[0].url) : "";
  const vid = it.videoId || (typeof it.id === "string" && /^[\w-]{6,20}$/.test(it.id) ? it.id : "") ||
    (it.id && typeof it.id === "object" ? it.id.videoId : "");
  const url = (it.external_urls && it.external_urls.spotify) || it.url || it.link || it.permalink ||
    (vid ? "https://www.youtube.com/watch?v=" + vid : "");
  return {
    title: it.title || it.name || it.track || "Unknown title",
    artist: artists || it.artist || it.subtitle || it.channel || it.author || it.uploader || "",
    image: albumImg || thumb || it.thumbnail || it.image || it.cover || it.artwork ||
      (it.images && (it.images.coverart || it.images.background)) || "",
    url,
    videoId: vid || "",
    preview: it.preview_url || it.preview || "",
    audio: it.audio || it.stream || it.mp3 || it.download || "",
    duration: it.duration || (it.duration_ms ? Math.round(it.duration_ms / 1000) + "s" : "")
  };
}
const normalizeSongs = data => songList(data).map(normalizeSong).filter(s => s.title);

function audioUrlFrom(data) {
  if (data && typeof data === "object") {
    const direct = data.audioUrl || data.downloadUrl || data.url || "";
    if (/^https?:\/\//.test(direct)) return direct;
  }
  if (typeof data === "string") {
    if (data.startsWith("data:audio/")) return data; // binary MP3 via proxy
    if (/^https?:\/\//.test(data.trim())) return data.trim();
  }
  const urls = findUrls(data);
  return urls.find(u => /\.(mp3|m4a|ogg|wav)(\?|$)/i.test(u)) ||
    urls.find(u => /download|audio|stream|mp3/i.test(u) && !/youtube\.com\/watch|spotify\.com\/track/i.test(u)) || "";
}
const MP3_JSON_ROUTES = ["/api/download/youtube/mp3"]; // only live-verified working route
const MP3_STREAM_ROUTES = ["/download/yta", "/download/mp3"];
function streamUrl(path, url) {
  return "/api/proxy?stream=1&p=" + encodeURIComponent(path) + "&url=" + encodeURIComponent(url);
}
async function mp3For(url) {
  const routes = /spotify\.com/i.test(url)
    ? ["/api/spotify/download", "/api/spotifydl", "/api/download/mp3"]
    : MP3_JSON_ROUTES;
  // Race all routes in parallel — first real audio URL wins (faster start).
  const attempts = routes.map(path => (async () => {
    const data = await junex(E("MP3", path, ["url"]), { url });
    const audio = audioUrlFrom(data);
    if (!audio) throw new Error("no audio");
    return audio;
  })());
  try { return await Promise.any(attempts); } catch (e) { return ""; }
}
function audioCandidates(song, resolved) {
  const out = [];
  const push = u => { if (u && !out.includes(u)) out.push(u); };
  push(song.preview); push(song.audio); push(resolved);
  if (song.url && !/spotify\.com/i.test(song.url))
    MP3_STREAM_ROUTES.forEach(p => push(streamUrl(p, song.url)));
  return out;
}
const audioCache=new Map();
function resolveAudioCached(song){const k=((song.title||"")+"|"+(song.artist||"")+"|"+(song.url||"")).toLowerCase(); if(audioCache.has(k))return audioCache.get(k); const j=resolveAudio(song); audioCache.set(k,j); j.catch(()=>audioCache.delete(k)); return j;}
function prefetchAudio(i){const song=musicSongs[i]; if(song) resolveAudioCached(song).catch(()=>{});}
async function resolveAudio(song) {
  let audio = song.preview || song.audio || "";
  if (!audio && song.url) audio = await mp3For(song.url);
  if (!audio) { // search-by-title fallback on YouTube, then extract MP3
    const found = normalizeSongs(await junex(E("Search", "/api/search", ["q"]),
      { q: (song.title + " " + song.artist).trim() }));
    for (const hit of found.slice(0, 3)) {
      audio = hit.audio || hit.preview || (hit.url ? await mp3For(hit.url) : "");
      if (audio) break;
    }
  }
  return audio;
}
async function playSong(i, btn, slot) {
  /* AUDIO ONLY (Dev 2026-12-31): Play never opens a video player.
     MP3 extraction ~5s cold, preloaded for top rows + on touch intent
     and cached, so a warmed tap starts sound immediately. */
  const song = musicSongs[i];
  btn.disabled = true; btn.textContent = "⏳";
  document.querySelectorAll("audio,video").forEach(a => { try { a.pause(); } catch(e){} });
  slot.innerHTML = `<p class="muted songStatus">🎧 ${esc(song.title)} — audio only</p>
    <audio controls preload="auto" playsinline style="width:100%"></audio><div class="songDlSlot"></div>`;
  const player = slot.querySelector("audio");
  const status = slot.querySelector(".songStatus");
  try {
    const resolved = await Promise.race([resolveAudioCached(song).catch(() => ""),
      new Promise(r => setTimeout(() => r(""), 20000))]);
    const candidates = audioCandidates(song, resolved)
      .filter(u => !/youtube\.com|youtu\.be/i.test(u));
    if (!candidates.length) throw new Error("No audio found for this song. Try another song.");
    let played = "";
    for (const audio of candidates) {
      try {
        player.src = audio;
        await Promise.race([player.play(),
          new Promise((_, rej) => setTimeout(() => rej(new Error("slow")), 6000))]);
        if (player.readyState >= 2 || !player.paused) { played = audio; break; }
      } catch (e) { player.removeAttribute("src"); player.load(); }
    }
    if (!played) throw new Error("Audio could not play for this song. Try Download, or another song.");
    slot.querySelector(".songDlSlot").innerHTML =
      `<a class="dl" href="${esc(played)}" download target="_blank" rel="noopener">⬇ Download MP3</a>`;
    if (status) status.textContent = "▶ Now playing (audio) — " + song.title;
    btn.textContent = "▶";
  } catch (e) {
    slot.innerHTML = `<div class="error">${esc(e.message)}</div>`;
    btn.textContent = "▶";
  } finally { btn.disabled = false; }
}

function youtubeIdOf(song) {
  if (song.videoId) return song.videoId;
  const m = String(song.url || "").match(/(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/)|youtu\.be\/)([\w-]{6,20})/);
  return m ? m[1] : "";
}
const songVideoCache = new Map();
function songVideoKey(song){ return ((song.title||"")+"|"+(song.artist||"")).toLowerCase(); }
function resolveSongVideo(song){
  const direct=youtubeIdOf(song); if(direct) return Promise.resolve(direct);
  const key=songVideoKey(song);
  if(songVideoCache.has(key)) return songVideoCache.get(key);
  try{ const saved=sessionStorage.getItem("ym-songvid-"+key); if(saved){ const j=Promise.resolve(saved); songVideoCache.set(key,j); return j; } }catch(e){}
  const job=(async()=>{
    const found=normalizeSongs(await junex(E("Search","/api/search",["q"]),{q:(song.title+" "+song.artist).trim()}));
    const hit=found.find(h=>youtubeIdOf(h));
    const vid=hit?youtubeIdOf(hit):"";
    if(!vid) throw new Error("No video found for this song. Try Play for audio.");
    try{ sessionStorage.setItem("ym-songvid-"+key,vid); }catch(e){}
    return vid;
  })();
  songVideoCache.set(key,job); job.catch(()=>songVideoCache.delete(key));
  return job;
}
function prefetchSongVideo(i){ const song=musicSongs[i]; if(song) resolveSongVideo(song).then(vid=>prefetchNativeVideo(vid)).catch(()=>{}); }
async function watchVideo(i, btn, slot) {
  const song = musicSongs[i];
  document.querySelectorAll("audio,video").forEach(a => { try { a.pause(); } catch(e){} });
  try {
    const vid = await resolveSongVideo(song); // instant for YouTube results / cached
    slot.innerHTML = youtubeEmbedHtml(vid, song.title, true);
    btn.textContent = "▣ Watch again";
  } catch (e) {
    slot.innerHTML = `<div class="error">${esc(e.message)}</div>`;
    btn.textContent = "▣ Watch video";
  } finally { btn.disabled = false; }
}

function cleanSongTitle(t) {
  return String(t || "")
    .replace(/\[[^\]]*\]|\([^)]*(official|video|audio|lyrics?|hd|4k|remix|visualizer)[^)]*\)/gi, " ")
    .replace(/\b(official\s*(music\s*)?(video|audio)|lyrics?\s*video|full\s*song)\b/gi, " ")
    .replace(/\s+/g, " ").replace(/[\s\-|]+$/, "").trim();
}
async function showLyrics(i, btn, slot) {
  const song = musicSongs[i];
  btn.disabled = true; btn.textContent = "\u23f3 Finding lyrics\u2026";
  slot.innerHTML = `<p class="muted songStatus">\u23f3 Finding lyrics\u2026</p>`;
  try {
    let title = cleanSongTitle(song.title), artist = cleanSongTitle(song.artist);
    const dash = title.split(/\s+[-\u2013]\s+/);
    if (dash.length >= 2) { if (!artist || /official|vevo|records|music/i.test(artist)) artist = dash[0].trim(); title = dash.slice(1).join(" - ").trim(); }
    const attempts = [
      { q: title, artist },
      { q: (title + " " + artist).trim() },
      { q: cleanSongTitle(song.title) }
    ].filter((a, idx, arr) => a.q && arr.findIndex(x => x.q === a.q && (x.artist||"") === (a.artist||"")) === idx);
    let data = null, lastErr = null;
    for (const params of attempts) {
      try {
        const d = await junex(E("Lyrics", "/api/download/lyrics", ["q", "artist"]), params);
        const text = typeof d === "string" ? d : (d && (d.lyrics || d.text));
        if (text && text.trim().length > 20) { data = { text, title: d.title || title, artist: d.artist || d.author || artist }; break; }
      } catch (e) { lastErr = e; }
    }
    if (!data) throw new Error("No lyrics found for this song. Try another song.");
    slot.innerHTML = `<p class="muted songStatus">\ud83c\udfa4 Lyrics \u2014 ${esc([data.title, data.artist].filter(Boolean).join(" \u00b7 "))}</p>
      <div class="lyricsText" style="white-space:pre-wrap;text-align:left;max-height:420px;overflow:auto">${esc(data.text)}</div>`;
    btn.textContent = "\ud83c\udfa4 Lyrics again";
  } catch (e) {
    slot.innerHTML = `<div class="error">${esc(e.message)}</div>`;
    btn.textContent = "\ud83c\udfa4 Lyrics";
  } finally { btn.disabled = false; }
}
function renderSongs(el, songs, note) {
  musicSongs = songs;
  const initials = t => { const w=String(t||"?").replace(/[^A-Za-z0-9 ]/g," ").trim().split(/\s+/).filter(Boolean); return ((w[0]||"?")[0]+((w[1]||"")[0]||"")).toUpperCase(); };
  const favs = (()=>{try{return JSON.parse(localStorage.getItem("yobih_favs_v1")||"[]")}catch(e){return[]}})();
  el.innerHTML = (note ? `<p class="notice">${esc(note)}</p>` : "") +
    `<div class="song-rows">${songs.map((s, i) => `
      <div class="song-row item">
        <div class="song-main">
          <div class="song-tile">${esc(initials(s.title))}</div>
          <div class="song-meta"><h4>${esc(s.title)}</h4><p>${esc(s.duration || s.artist || "")}</p></div>
          <button type="button" class="song-icon favBtn${favs.includes(s.title)?" fav-on":""}" data-title="${esc(s.title)}" aria-label="Favourite">${favs.includes(s.title)?"♥":"♡"}</button>
          <button type="button" class="song-icon songDlBtn" data-i="${i}" aria-label="Download">⬇</button>
          <button type="button" class="song-play playBtn" data-i="${i}" aria-label="Play">▶</button>
        </div>
        <div class="song-sub-actions">
          <button type="button" class="watchBtn" data-i="${i}">▣ Watch video</button>
          <button type="button" class="lyricsBtn" data-i="${i}">🎤 Lyrics</button>
        </div>
        <div class="playSlot"></div><div class="lyricsSlot"></div>
      </div>`).join("")}</div>`;
  el.querySelectorAll(".playBtn").forEach(btn => {
    const warm=()=>{prefetchAudio(+btn.dataset.i);};
    btn.addEventListener("pointerdown",warm,{passive:true}); btn.addEventListener("touchstart",warm,{passive:true}); btn.addEventListener("mouseenter",warm);
    btn.onclick = () => playSong(+btn.dataset.i, btn, btn.closest(".item").querySelector(".playSlot"));
  });
  el.querySelectorAll(".watchBtn").forEach(btn => {
    const warm = () => prefetchSongVideo(+btn.dataset.i);
    btn.addEventListener("pointerdown", warm, { passive: true });
    btn.addEventListener("touchstart", warm, { passive: true });
    btn.addEventListener("mouseenter", warm);
    btn.onclick = () => watchVideo(+btn.dataset.i, btn, btn.closest(".item").querySelector(".playSlot"));
  });
  // Idle-prefetch first 3 visible rows (limited) so first taps are instant
  const warmTop=()=>{ for(let k=0;k<Math.min(3,songs.length);k++){ setTimeout(()=>prefetchAudio(k),k*1200); }
    for(let k=0;k<Math.min(2,songs.length);k++){ setTimeout(()=>prefetchSongVideo(k),2500+k*4000); } };
  if("requestIdleCallback" in window) requestIdleCallback(warmTop,{timeout:1200}); else setTimeout(warmTop,250);
  el.querySelectorAll(".lyricsBtn").forEach(btn =>
    btn.onclick = () => showLyrics(+btn.dataset.i, btn, btn.closest(".item").querySelector(".lyricsSlot")));
  el.querySelectorAll(".songDlBtn").forEach(btn =>
    btn.onclick = () => downloadSong(+btn.dataset.i, btn, btn.closest(".item").querySelector(".playSlot")));
}
async function searchMusic(q) {
  const out = $("#musicResults"), btn = $("#musicSearchBtn");
  if (!q) { out.innerHTML = `<p class="muted">Type a song or artist name first.</p>`; return; }
  btn.disabled = true; btn.textContent = "⏳ Searching…";
  const stop = startLoading(out, "Searching songs on " + MUSIC_SOURCES[musicSource].label, () => searchMusic(q));
  try {
    let songs = [], firstError = null;
    try {
      songs = normalizeSongs(await junex(
        E("Search", MUSIC_SOURCES[musicSource].path, ["q"]), { q }));
    } catch (e) { firstError = e; }
    if (!songs.length) {
      for (const path of ["/api/download/youtube/search","/api/search","/api/spotify/search","/api/shazam/search"]) {
        if (path === MUSIC_SOURCES[musicSource].path) continue;
        try { const alt = normalizeSongs(await junex(E("Search", path, ["q"]), { q }));
          if (alt.length) { stop(); renderSongs(out, alt, ""); return; } } catch(e) { firstError = firstError || e; }
      }
      if (firstError && !songs.length) { /* fall through to no-results */ }
    }
    if (!songs.length) {
      stop();
      out.innerHTML = `<p class="notice">No results for “${esc(q)}” — try another name.</p>`;
      return;
    }
    stop(); renderSongs(out, songs, "");
  } catch (e) {
    stop(); out.innerHTML = errorHtml(e, "musicRetry");
    const r = $("#musicRetry"); if (r) r.onclick = () => searchMusic(q);
  } finally { btn.disabled = false; btn.textContent = "Search"; }
}
function renderMusicTab(t) {
  $("#view-main").innerHTML = `<div class="hero music-hero"><h2>${t.title}</h2><p class="muted">${t.note}</p></div>
    <div class="chips music-mode"><span class="chip active" id="musicModeSearch">Search</span><span class="chip" id="musicModeLyrics">Lyrics</span></div>
    <div class="music-search-row">
      <span class="music-search-ico">⌕</span>
      <input id="musicQuery" type="search" placeholder="Search song or artist">
      <button id="musicSearchBtn" type="button">Search</button>
    </div>
    <div class="chips scroll-chips" id="musicSources">${Object.entries(MUSIC_SOURCES).map(([k, s]) =>
      `<span class="chip${k === musicSource ? " active" : ""}" data-src="${k}">${s.label}</span>`).join("")}</div>
    <div class="chips scroll-chips" id="musicCategories">${MUSIC_CATEGORIES.map(([label], i) =>
      `<span class="chip${i === musicCategory ? " active" : ""}" data-cat="${i}">${label}</span>`).join("")}</div>
    <div id="musicResults" class="result"></div>`;
  $("#musicSources").querySelectorAll(".chip").forEach(ch => ch.onclick = () => {
    musicSource = ch.dataset.src;
    $("#musicSources").querySelectorAll(".chip").forEach(x =>
      x.classList.toggle("active", x.dataset.src === musicSource));
    const q=$("#musicQuery").value.trim(); if(q) searchMusic(q);
  });
  $("#musicCategories").querySelectorAll(".chip").forEach(ch => ch.onclick = () => {
    musicCategory = +ch.dataset.cat;
    $("#musicCategories").querySelectorAll(".chip").forEach(x =>
      x.classList.toggle("active", +x.dataset.cat === musicCategory));
    $("#musicQuery").value = "";
    searchMusic(MUSIC_CATEGORIES[musicCategory][1]);
  });
  const go = () => searchMusic($("#musicQuery").value.trim());
  $("#musicSearchBtn").onclick = go;
  $("#musicQuery").addEventListener("keydown", e => { if (e.key === "Enter") go(); });
  $("#musicModeLyrics").onclick = () => { $("#musicModeLyrics").classList.add("active"); $("#musicModeSearch").classList.remove("active"); $("#musicQuery").focus(); $("#musicQuery").placeholder="Search song for lyrics"; };
  $("#musicModeSearch").onclick = () => { $("#musicModeSearch").classList.add("active"); $("#musicModeLyrics").classList.remove("active"); $("#musicQuery").placeholder="Search song or artist"; };
  searchMusic(MUSIC_CATEGORIES[musicCategory][1]);
}

/* ---------- Sports tab (real Yobih Developer routes only) ----------
   Verified from the hosted Yobih Movies Space / Yobih Developer dashboard bundle:
   league codes epl/laliga/bundesliga/seriea/ligue1/ucl. Yobih Developer has NO
   assists/transfers/injuries/countries endpoints — Assists reuses the
   scorers payload, Transfers/Injuries use Yobih Developer news search, Countries lists
   leagues by country. All labeled honestly in the UI. */
const SPORTS_LEAGUES = [["epl","EPL"],["laliga","La Liga"],["bundesliga","Bundesliga"],
  ["seriea","Serie A"],["ligue1","Ligue 1"],["ucl","Champions League"]];
const SPORTS_COUNTRIES = ["England","Kenya","Spain","Germany","Italy","France"];
const SPORTS_VIEWS = [
  { id:"live", label:"Live", run:() => ["/api/sports/live", { sport:"Soccer" }] },
  { id:"fixtures", label:"Fixtures", league:true, run:l => ["/api/sports/league/fixtures", { league:l, type:"upcoming" }] },
  { id:"results", label:"Results", run:() => ["/api/sports/live", { sport:"Soccer" }] },
  { id:"standings", label:"Standings", league:true, run:l => ["/api/sports/league/standings", { league:l }] },
  { id:"scorers", label:"Top Scorers", league:true, run:l => ["/api/sports/league/scorers", { league:l }] },
  { id:"transfers", label:"Transfers", run:() => ["/api/sports/news", { limit:"30" }] },
  { id:"injuries", label:"Injuries", run:() => ["/api/sports/news", { limit:"30" }] },
  { id:"leagues", label:"Leagues", run:() => ["/api/sports/leagues", {}] },
  { id:"nchi", label:"Countries", country:true, run:(l,c) => ["/api/sports/leagues/country", { country:c, sport:"Soccer" }] },
  { id:"habari", label:"News", run:() => ["/api/sports/news", { limit:"20" }] },
  { id:"highlights", label:"Highlights", run:() => ["/api/sports/goalnivo/highlights", { limit:"50" }] }
];
const SPORTS_SEARCH = { all:["All Sports",""], team:["Team","/api/sports/search/team"],
  player:["Player","/api/sports/search/player"], events:["Match","/api/sports/search/events"],
  league:["League","/api/sports/search/league"], news:["News","/api/sports/news"],
  highlights:["Highlights","/api/sports/goalnivo/highlights"] };
let sportsView = "live", sportsLeague = "epl", sportsCountry = "England", sportsKind = "all";


function sportsList(data, key) {
  if (Array.isArray(data)) return data;
  if (data && Array.isArray(data[key])) return data[key];
  return [];
}

/* ALL displayed times are Kenya time (Africa/Nairobi, EAT = UTC+3),
   explicitly — never the device timezone, never raw UTC. Provider
   date+time fields with no offset are UTC, so they are parsed as UTC
   first, then shown in EAT: 19:30 UTC -> 22:30 EAT. */
const KE_TZ = "Africa/Nairobi";
function keFmt(d, opts) {
  return new Intl.DateTimeFormat("en-GB", Object.assign(
    { timeZone: KE_TZ, hourCycle: "h23" }, opts)).format(d);
}
function keTimeLabel(d) { return keFmt(d, { hour: "2-digit", minute: "2-digit" }) + " EAT"; }
function keDateTimeLabel(d) {
  return keFmt(d, { weekday: "short", day: "numeric", month: "short" }) + " · " + keTimeLabel(d);
}
function keDateLabel(d) {
  return keFmt(d, { weekday: "long", day: "numeric", month: "long", year: "numeric" });
}
function keYmd(offsetDays) {
  const d = new Date(Date.now() + (offsetDays || 0) * 864e5);
  return new Intl.DateTimeFormat("en-CA", { timeZone: KE_TZ,
    year: "numeric", month: "2-digit", day: "2-digit" }).format(d);
}
/* Parse a provider date/time into a real instant. ISO with Z/offset is
   honoured; naive "2026-12-30" + "19:30(:00)" is UTC. */
function parseProviderDateTime(iso, date, time) {
  const tryParse = v => { const t = Date.parse(v); return isNaN(t) ? null : new Date(t); };
  if (iso) {
    const v = String(iso).trim();
    if (/[zZ]$|[+-]\d{2}:?\d{2}$/.test(v)) return tryParse(v);
    const m = v.match(/^(\d{4}-\d{2}-\d{2})[T ](\d{2}:\d{2}(?::\d{2})?)/);
    if (m) return tryParse(m[1] + "T" + m[2] + "Z");
    if (/^\d{4}-\d{2}-\d{2}$/.test(v) && time) return parseProviderDateTime(null, v, time);
    return tryParse(v);
  }
  if (date && time) {
    const dm = String(date).match(/\d{4}-\d{2}-\d{2}/);
    const tm = String(time).match(/(\d{1,2}):(\d{2})(?::(\d{2}))?/);
    if (dm && tm) return tryParse(dm[0] + "T" + tm[1].padStart(2, "0") + ":" + tm[2] +
      ":" + (tm[3] || "00") + "Z");
  }
  return null;
}
function matchDateTime(m) {
  return m ? parseProviderDateTime(m.kickoff || m.datetime || m.dateTime, m.date, m.time) : null;
}
let sportsLiveTimer = null;
function stopSportsLiveRefresh() { if (sportsLiveTimer) { clearInterval(sportsLiveTimer); sportsLiveTimer = null; } }
/* Match identity/status: providers disagree on names ("Man Utd" vs
   "Manchester United", "Nott'm Forest" vs "Nottingham Forest") and ESPN
   pre-match rows already carry 0-0 scores. Normalise aliases for dedupe
   and never label a not-started fixture "Full time". */
const SP_TEAM_ALIASES = {
  manutd: "manchesterunited", manunited: "manchesterunited",
  nottmforest: "nottinghamforest", nottforest: "nottinghamforest",
  forest: "nottinghamforest", spurs: "tottenhamhotspur",
  tottenham: "tottenhamhotspur", wolves: "wolverhamptonwanderers",
  brighton: "brightonandhovealbion", brightonhovealbion: "brightonandhovealbion",
  westham: "westhamunited", newcastle: "newcastleunited",
  leeds: "leedsunited", sheffieldutd: "sheffieldunited",
  sheffieldunitedfc: "sheffieldunited", inter: "internazionale",
  intermilan: "internazionale", psg: "parissaintgermain",
  paris: "parissaintgermain", atleti: "atleticomadrid",
  athleticclub: "athleticbilbao", bayern: "bayernmunich",
  dortmund: "borussiadortmund", bvb: "borussiadortmund",
  afcbournemouth: "bournemouth", bournemouthafc: "bournemouth",
  crystalpalacefc: "crystalpalace", mancity: "manchestercity",
  manchestercityfc: "manchestercity", arsenalfc: "arsenal",
  liverpoolfc: "liverpool", chelseafc: "chelsea"
};
function spNormTeam(name) {
  let n = String(name || "").toLowerCase().normalize("NFD")
    .replace(/[̀-ͯ]/g, "").replace(/&/g, "and")
    .replace(/[^a-z0-9]/g, "")
    .replace(/^(afc|fc)(?=[a-z]{3,})/, "")
    .replace(/(footballclub|fc|cf|afc|sc|ac)$/, "");
  return SP_TEAM_ALIASES[n] || n;
}
function spMatchKey(m) {
  return [spNormTeam(m.homeTeam || m.home || m.strHomeTeam),
    spNormTeam(m.awayTeam || m.away || m.strAwayTeam)].join("|");
}
/* Some providers (ESPN Club Friendly especially) leave a match marked
   "scheduled" long after kickoff and never publish a live clock. If
   kickoff passed within 150 minutes and the match is not finished /
   cancelled / postponed, treat it as in play with an ESTIMATED minute
   (labelled "est."), so it moves from Coming up into Live. */
function spInferredMinute(m) {
  const status = String(m.status || m.strStatus || "").toLowerCase();
  if (String(m.state || "").toLowerCase() === "post" ||
      /finished|full.?time|^ft$|ended|complete|cancel|postpon|abandon|suspend/.test(status))
    return null;
  const dt = matchDateTime(m); if (!dt) return null;
  const age = (Date.now() - dt.getTime()) / 6e4;
  if (age < 0 || age > 150) return null;
  if (age <= 45) return "~" + Math.max(1, Math.floor(age)) + "' est.";
  if (age < 60) return "HT est.";
  return "~" + Math.min(90, Math.floor(age - 15)) + "' est.";
}
function spMatchState(m) {
  const st = String(m.state || "").toLowerCase();
  const status = String(m.status || m.strStatus || "").toLowerCase();
  if (st === "in" || /live|inplay|in_play|playing|1h|2h|half|extra|penalt/.test(status) &&
      !/notstart|scheduled|finished|full|post/.test(status)) return "live";
  if (st === "post" || /finished|full.?time|^ft$|post|ended|complete|cancel|postpon/.test(status)) return "finished";
  if (spInferredMinute(m)) return "live";
  if (st === "pre" || /notstart|not started|scheduled|upcoming|pre/.test(status)) return "pre";
  const dt = matchDateTime(m);
  if (dt && dt.getTime() > Date.now()) return "pre";
  if (dt && dt.getTime() < Date.now() - 3 * 36e5) return "finished";
  return "unknown";
}
function spDedupeMatches(rows) {
  const entries = [];
  const rank = x => (spMatchState(x) === "live" ? 3 : spMatchState(x) === "finished" ? 2 : 1) +
    (x.homeBadge ? .2 : 0) + (x.awayBadge ? .1 : 0) + (x.scorers && x.scorers.length ? .2 : 0);
  (rows || []).forEach(m => {
    if (!m || !(m.homeTeam || m.home || m.strHomeTeam) ||
        !(m.awayTeam || m.away || m.strAwayTeam)) return;
    const dt = matchDateTime(m), pair = spMatchKey(m);
    /* Same normalised pair = same match when kickoffs are missing or close.
       Providers disagree on timezone/name variants ("AFC Bournemouth" vs
       "Bournemouth"), which used to leave duplicates in Coming up. */
    const hit = entries.find(e => e.pair === pair &&
      (!e.dt || !dt || Math.abs(e.dt - dt) <= 18 * 36e5));
    if (!hit) { entries.push({ pair, dt, m }); return; }
    const prev = hit.m;
    hit.m = rank(m) > rank(prev) ? Object.assign({}, prev, m)
      : Object.assign({}, m, prev);
    if (!hit.dt && dt) hit.dt = dt;
  });
  return entries.map(e => e.m);
}
function spMatchCard(m, live) {
  const home = m.homeTeam || m.home || m.strHomeTeam || "Home";
  const away = m.awayTeam || m.away || m.strAwayTeam || "Away";
  const hs = m.homeScore ?? m.home_score ?? m.scoreHome;
  const as = m.awayScore ?? m.away_score ?? m.scoreAway;
  const hasScore = hs != null && hs !== "" && as != null && as !== "";
  const _mdt = matchDateTime(m);
  const when = _mdt ? keDateTimeLabel(_mdt)
    : [m.date, m.time].filter(Boolean).join(" · ");
  const inferred = live && m._inferred ? spInferredMinute(m) : null;
  const minute = inferred || m.progress || m.minute || m.elapsed || (live ? m.status : "") || "";
  const badge = (u, name) => u ? `<img class="sp-team-badge" src="${esc(u)}" alt="" loading="lazy" decoding="async">`
    : `<span class="sp-team-badge sp-initials">${esc(String(name).slice(0,2).toUpperCase())}</span>`;
  const state = live ? "live" : spMatchState(m);
  const centre = state === "live"
    ? `<div class="sp-score">${esc(hasScore && !inferred ? hs : "-")}<span>:</span>${esc(hasScore && !inferred ? as : "-")}</div>
       <div class="sp-live-badge"><i></i>${esc(minute || "LIVE")}</div>`
    : state === "finished" && hasScore
      ? `<div class="sp-score">${esc(hs)}<span>:</span>${esc(as)}</div><div class="sp-when">${esc(/^(aet|pen)/i.test(m.statusDetail || "") ? m.statusDetail : "Full time")}</div>`
      : `<div class="sp-vs">VS</div>${when ? `<div class="sp-when">${esc(when)}</div>` : ""}`;
  return `<div class="sp-match${live ? " is-live" : ""}">
    ${m.league || m.competition ? `<div class="sp-league">${esc(m.league || m.competition)}${m.matchRound ? " · " + esc(m.matchRound) : ""}</div>` : ""}
    <div class="sp-teams"><div class="sp-team home">${badge(m.homeBadge, home)}<span>${esc(home)}</span></div>
    <div class="sp-centre">${centre}</div>
    <div class="sp-team away">${badge(m.awayBadge, away)}<span>${esc(away)}</span></div></div>
    ${m.scorers && m.scorers.length ? `<div class="sp-scorers">⚽ ${m.scorers.map(esc).join(" · ")}</div>` : ""}
    ${m.cards && m.cards.length ? `<div class="sp-cards">${m.cards.map(esc).join(" · ")}</div>` : ""}
    ${m.subs && m.subs.length ? `<div class="sp-subs">🔁 ${m.subs.map(esc).join(" · ")}</div>` : ""}
    ${m.kickoffLabel ? `<div class="sp-venue">🕐 Kickoff ${esc(m.kickoffLabel)}${m.venue ? " · 📍 " + esc(m.venue) : ""}</div>`
      : m.venue ? `<div class="sp-venue">📍 ${esc(m.venue)}</div>` : ""}
    ${m.espnId ? `<button type="button" class="sp-details-btn" data-espn="${esc(m.espnId)}" data-slug="${esc(m.espnSlug || "all")}" data-home="${esc(home)}" data-away="${esc(away)}" aria-expanded="false">📋 Lineups · Stats · Events</button>
    <div class="sp-details" hidden></div>`
      : live ? `<div class="sp-venue">Lineups/stats unavailable for this match</div>` : ""}</div>`;
}
function spNewsCard(n) {
  const body = String(n.description || n.snippet || "");
  return `<article class="sp-news">
    ${n.cover || n.image || n.thumbnail ? `<img src="${esc(n.cover || n.image || n.thumbnail)}" alt="" loading="lazy" decoding="async">` : ""}
    <div class="sp-news-body"><h4>${esc(n.title || "Sports news")}</h4>
    ${(() => { const raw = n.published || n.date; if (!raw) return "";
      const d = /\d{1,2}:\d{2}/.test(String(raw)) ? parseProviderDateTime(raw) : null;
      return `<p class="sp-date">${esc(d ? keDateTimeLabel(d) : String(raw).slice(0, 10))}</p>`; })()}
    ${body ? `<p>${esc(body.slice(0, 220))}${body.length > 220 ? "…" : ""}</p>
    ${body.length > 220 ? `<details class="sp-read"><summary>Read more here</summary><p>${esc(body)}</p></details>` : ""}` : ""}
    </div></article>`;
}

/* Expandable match details (kila kitu): ESPN summary carries lineups
   (formation/starters/bench), boxscore stats (possession/shots/corners/
   fouls/offsides/cards/saves/passes...) and key events (goals/cards/
   subs). Fetched lazily on tap, cached briefly, honest unavailable. */
const spDetailsCache = new Map();
const SP_STAT_ROWS = [
  ["possessionPct","Possession","%"],["totalShots","Shots"],["shotsOnTarget","Shots on target"],
  ["wonCorners","Corners"],["foulsCommitted","Fouls"],["offsides","Offsides"],
  ["yellowCards","Yellow cards"],["redCards","Red cards"],["saves","Saves"],
  ["totalPasses","Passes"],["accuratePasses","Accurate passes"],["passPct","Pass accuracy","pct"],
  ["totalCrosses","Crosses"],["accurateCrosses","Accurate crosses"],
  ["totalTackles","Tackles"],["effectiveTackles","Tackles won"],["interceptions","Interceptions"],
  ["totalClearance","Clearances"],["blockedShots","Blocked shots"],["totalLongBalls","Long balls"]];
function spStatVal(v, kind) {
  if (v == null || v === "") return "-";
  const n = parseFloat(v);
  if (isNaN(n)) return String(v);
  if (kind === "%") return (Math.round(n * 10) / 10) + "%";
  if (kind === "pct") return Math.round(n <= 1 ? n * 100 : n) + "%";
  return String(Math.round(n * 10) / 10).replace(/\.0$/, "");
}
function spLineupHtml(r) {
  const roster = (r && r.roster) || [];
  if (!roster.length) return "";
  const place = x => parseInt(x.formationPlace, 10) || 99;
  const row = x => {
    const a = x.athlete || {};
    const subIn = x.subbedIn === true || (x.subbedIn && x.subbedIn.didSub);
    const subOut = x.subbedOut === true || (x.subbedOut && x.subbedOut.didSub);
    return `<div class="sp-player"><span class="sp-jersey">${esc(x.jersey || a.jersey || "-")}</span>
      <span class="sp-pname">${esc(a.displayName || a.shortName || "Player")}${subIn ? " 🔁⬆" : ""}${subOut ? " 🔁⬇" : ""}</span>
      <span class="sp-ppos">${esc((x.position || a.position || {}).abbreviation || "")}</span></div>`;
  };
  const starters = roster.filter(x => x.starter).sort((a,b) => place(a) - place(b));
  const bench = roster.filter(x => !x.starter);
  return `<div class="sp-lineup"><h5>${esc((r.team || {}).displayName || "Team")}${r.formation ? " · " + esc(r.formation) : ""}</h5>
    ${starters.length ? starters.map(row).join("") : `<p class="sp-none">Starting XI not published yet.</p>`}
    ${bench.length ? `<h6>Substitutes</h6>${bench.map(row).join("")}` : ""}</div>`;
}
function spMatchDetailsHtml(data) {
  const rosters = data.rosters || [];
  const teams = ((data.boxscore || {}).teams) || [];
  const statOf = (t, name) => {
    const hit = ((t || {}).statistics || []).find(x => x.name === name);
    return hit ? hit.displayValue : null;
  };
  const homeT = teams.find(t => t.homeAway === "home") || teams[0];
  const awayT = teams.find(t => t.homeAway === "away") || teams[1];
  const statRows = SP_STAT_ROWS.filter(([name]) =>
    statOf(homeT, name) != null || statOf(awayT, name) != null)
    .filter(([name]) => name !== "possessionPct" ||
      parseFloat(statOf(homeT, name)) > 0 || parseFloat(statOf(awayT, name)) > 0);
  const events = (data.keyEvents || []).filter(x => {
    const t = ((x.type || {}).text || "");
    return x.scoringPlay || /card|substitution|penalty|var|goal/i.test(t);
  });
  const evIcon = x => {
    const t = ((x.type || {}).text || "").toLowerCase();
    if (x.scoringPlay || t.includes("goal")) return "⚽";
    if (t.includes("yellow")) return "🟨";
    if (t.includes("red card")) return "🟥";
    if (t.includes("substitution")) return "🔁";
    if (t.includes("penalty")) return "⚽";
    return "•";
  };
  const evText = x => {
    const who = (x.participants || []).map(p => (p.athlete || {}).displayName).filter(Boolean);
    const t = ((x.type || {}).text || "");
    if (/substitution/i.test(t) && who.length >= 2) return who[0] + " on, " + who[1] + " off";
    if (x.scoringPlay && who.length) return who[0] + (who[1] ? " (assist " + who[1] + ")" : "") +
      (/penalty/i.test(t) ? " (pen)" : /own/i.test(t) ? " (OG)" : "");
    return who[0] ? who[0] + " — " + t : (x.shortText || t);
  };
  const lineups = rosters.map(spLineupHtml).filter(Boolean).join("");
  return `
    ${statRows.length ? `<h4 class="sp-det-h">📊 Match stats</h4>
      <div class="sp-stats">${statRows.map(([name, label, kind]) =>
        `<div class="sp-stat"><span>${esc(spStatVal(statOf(homeT, name), kind))}</span>
         <small>${esc(label)}</small><span>${esc(spStatVal(statOf(awayT, name), kind))}</span></div>`).join("")}</div>`
      : `<p class="sp-none">Match stats not available yet — they appear after kickoff.</p>`}
    ${events.length ? `<h4 class="sp-det-h">⏱ Events — goals, cards, subs</h4>
      <div class="sp-events">${events.map(x =>
        `<div class="sp-event"><span class="sp-ev-min">${esc((x.clock || {}).displayValue || "")}</span>
         <span>${evIcon(x)} ${esc(evText(x))}${x.team && x.team.displayName ? ` <small>(${esc(x.team.displayName)})</small>` : ""}</span></div>`).join("")}</div>` : ""}
    <h4 class="sp-det-h">👥 Lineups</h4>
    ${lineups ? `<div class="sp-lineups">${lineups}</div>`
      : `<p class="sp-none">Lineups not published yet — usually about 1 hour before kickoff.</p>`}`;
}
function spBindMatchDetails(holder) {
  holder.querySelectorAll(".sp-details-btn").forEach(btn => {
    btn.onclick = async () => {
      const panel = btn.nextElementSibling;
      if (!panel) return;
      const open = panel.hidden;
      panel.hidden = !open;
      btn.setAttribute("aria-expanded", String(open));
      if (!open) return;
      const key = btn.dataset.espn;
      const cached = spDetailsCache.get(key);
      if (cached && Date.now() - cached.at < 45000) { panel.innerHTML = cached.html; return; }
      panel.innerHTML = `<p class="sp-none">Loading lineups, stats and events…</p>`;
      try {
        const res = await fetch("https://site.api.espn.com/apis/site/v2/sports/soccer/" +
          encodeURIComponent(btn.dataset.slug || "all") + "/summary?event=" +
          encodeURIComponent(key), { cache: "no-store" });
        if (!res.ok) throw new Error("summary " + res.status);
        const data = await res.json();
        const html = spMatchDetailsHtml(data);
        spDetailsCache.set(key, { at: Date.now(), html });
        panel.innerHTML = html;
      } catch (e) {
        panel.innerHTML = `<p class="sp-none">Lineups/stats unavailable for this match right now. Tap again to retry.</p>`;
      }
    };
  });
}

/* Highlights: freshest first (provider createdAt), Kenya date shown,
   searchable by team/player words. Search pulls a bigger fresh batch
   and filters titles; every card plays inside Yobih Movies. */
function spNormText(v) {
  return String(v || "").toLowerCase().normalize("NFD")
    .replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim();
}
function spQueryHit(text, q) {
  const hay = " " + spNormText(text) + " ";
  return spNormText(q).split(" ").filter(w => w.length > 1)
    .every(w => hay.includes(w));
}
function spHighlightDate(h) {
  const raw = h.createdAt || h.published || h.date || h.created_at;
  const d = raw ? parseProviderDateTime(raw) : null;
  return d ? keDateTimeLabel(d) : "";
}
function spSortHighlights(rows) {
  const seen = new Set();
  return (rows || []).filter(h => h && (h.title || h.videoUrl))
    .filter(h => { const k = String(h.id || h.title); if (seen.has(k)) return false; seen.add(k); return true; })
    .sort((a, b) => (Date.parse(b.createdAt || b.published || b.date || 0) || 0) -
                    (Date.parse(a.createdAt || a.published || a.date || 0) || 0));
}
function spHighlightCard(h) {
  const when = spHighlightDate(h);
  return `<article class="sp-news sp-highlight">
    ${h.videoUrl ? `<video controls preload="none" playsinline ${h.thumbnail ? `poster="${esc(h.thumbnail)}"` : ""} src="${esc(h.videoUrl)}"></video>`
      : (h.thumbnail ? `<img src="${esc(h.thumbnail)}" alt="" loading="lazy" decoding="async">` : "")}
    <div class="sp-news-body"><h4>${esc(h.title || "Highlight")}</h4>
    <p class="sp-date">${when ? "🕐 " + esc(when) + " · " : ""}${h.duration ? "⏱ " + esc(h.duration) + " · " : ""}${h.views != null ? "👁 " + esc(h.views) + " views" : ""}</p>
    ${h.videoUrl ? `<p class="sp-date">▶ Plays here inside Yobih Movies</p>` : ""}</div></article>`;
}
async function spFetchHighlights(limit, force) {
  const data = await junex(E("Highlights", "/api/sports/goalnivo/highlights", ["limit"]),
    { limit: String(limit || 50) }, force ? { force: true } : undefined);
  return spSortHighlights(sportsList(data, "highlights"));
}
function spHighlightsHtml(rows, q) {
  if (!rows.length) return `<p class="notice">${q
    ? `No highlights found for “${esc(q)}” yet. New highlights appear after matches — try a team name like Arsenal.`
    : "No highlights right now. Tap ↻ Refresh for the latest."}</p>`;
  return `<p class="sp-hl-count">${rows.length} highlight(s)${q ? ` for “${esc(q)}”` : ""} · newest first · Kenya time</p>
    <div class="sp-news-list">${rows.map(spHighlightCard).join("")}</div>`;
}
function renderSportsResult(holder, view, data) {
  if (view.id === "live") {
    const rows = sportsList(data, "events");
    const updated = keTimeLabel(new Date());
    holder.innerHTML = `<div class="sp-live-head"><div>
        <strong><span class="sp-dot"></span>Live scores</strong>
        <small>${rows.length ? rows.length + " match(es) playing now" : "No matches playing right now"} · updated ${updated} (Kenya time) · auto-refresh 45s${data.inferred ? " · minutes marked est. are estimated from kickoff" : ""}</small></div>
        <button type="button" id="sportsLiveRefresh">↻ Refresh</button></div>
      ${rows.length ? `<div class="sp-list">${rows.map(m => spMatchCard(m, true)).join("")}</div>`
        : `<div class="sp-empty">⚽<p>No live matches right now.</p><small>This page checks again automatically every 45 seconds.</small></div>`}
      ${data.upcoming && data.upcoming.length ? `<h3 class="sp-day">🕐 Coming up — kickoff times (Kenya time, EAT)</h3>
        <div class="sp-list">${data.upcoming.map(m => spMatchCard(m, false)).join("")}</div>` : ""}`;
    const rb = holder.querySelector("#sportsLiveRefresh");
    if (rb) rb.onclick = () => loadSports(true);
    spBindMatchDetails(holder);
    return;
  }
  if (view.id === "results") {
    const rows = sportsList(data, "results");
    const dateYmd = data.date || spResultsDate || spResultsDefaultDate();
    holder.innerHTML = `<div class="sp-hl-head"><div><strong>🏁 Full-time results</strong>
        <small>Final score · scorers · cards · lineups · stats — Kenya date &amp; time (EAT)</small></div>
        <button type="button" id="spResRefresh">↻ Refresh</button></div>
      <div class="chips scroll-chips" id="spResLeagues">${SP_RESULTS_LEAGUES.map(([slug, label]) =>
        `<span class="chip${slug === spResultsLeague ? " active" : ""}" data-res-league="${slug}">${label}</span>`).join("")}</div>
      <div class="row sp-res-dates">
        <button type="button" class="ghost" id="spResPrev">‹ Prev day</button>
        <input id="spResDate" type="date" value="${esc(dateYmd)}" max="${esc(keYmd(0))}" aria-label="Results date (Kenya)">
        <button type="button" class="ghost" id="spResYesterday">Yesterday</button>
        <button type="button" class="ghost" id="spResToday">Today</button>
        <button type="button" class="ghost" id="spResNext">Next day ›</button>
      </div>
      <div class="row sp-search-row sp-hl-search">
        <input id="spResQuery" type="search" placeholder="Search results — team, league or scorer, e.g. Arsenal"
          autocomplete="off" value="${esc(spResultsQuery)}">
        <button id="spResSearchBtn" type="button">🔍 Search results</button>
      </div>
      <div id="spResList">${spResultsListHtml(rows, spResultsQuery, dateYmd)}</div>`;
    const list = holder.querySelector("#spResList");
    const runSearch = () => {
      spResultsQuery = holder.querySelector("#spResQuery").value.trim();
      list.innerHTML = spResultsListHtml(rows, spResultsQuery, dateYmd);
      spBindMatchDetails(list);
    };
    holder.querySelector("#spResSearchBtn").onclick = runSearch;
    holder.querySelector("#spResQuery").addEventListener("keydown", e => { if (e.key === "Enter") runSearch(); });
    holder.querySelectorAll("[data-res-league]").forEach(ch => ch.onclick = () => {
      spResultsLeague = ch.dataset.resLeague; loadSports(); });
    const goDate = ymd => { if (ymd && ymd <= keYmd(0)) { spResultsDate = ymd; loadSports(); } };
    holder.querySelector("#spResDate").onchange = e => goDate(e.target.value);
    holder.querySelector("#spResPrev").onclick = () => goDate(spYmdShift(dateYmd, -1));
    holder.querySelector("#spResNext").onclick = () => goDate(spYmdShift(dateYmd, 1));
    holder.querySelector("#spResYesterday").onclick = () => goDate(keYmd(-1));
    holder.querySelector("#spResToday").onclick = () => goDate(keYmd(0));
    holder.querySelector("#spResRefresh").onclick = () => loadSports();
    spBindMatchDetails(holder);
    return;
  }
  if (view.id === "scorers") {
    const rows = sportsList(data, "scorers").slice(0, 20);
    const medal = ["🥇","🥈","🥉"];
    holder.innerHTML = rows.length ? `<div class="sp-list">${rows.map((r,i) => `<div class="sp-row">
      <div class="sp-pos">${medal[i] || esc(r.rank ?? i+1)}</div>
      <div class="sp-row-main"><strong>${esc(r.player || r.name || "Player")}</strong>
      <small>${esc(r.team || "")}${r.assists != null ? " · " + esc(r.assists) + " assists" : ""}</small></div>
      ${r.goals != null ? `<div class="sp-goals">${esc(r.goals)}<small>goals</small></div>` : ""}</div>`).join("")}</div>`
      : `<p class="notice">No scorers returned right now. Try another league.</p>`;
    return;
  }
  if (view.id === "standings") {
    const rows = sportsList(data, "standings").slice().sort((a,b) =>
      (a.rank ?? 999) - (b.rank ?? 999) || (b.points||0)-(a.points||0) || (b.goalDifference||0)-(a.goalDifference||0));
    holder.innerHTML = rows.length ? `<div class="sp-table">
      <div class="sp-trow sp-thead"><span>#</span><span class="sp-tteam">Team</span><span>P</span><span>W</span><span>D</span><span>L</span><span>GD</span><span>Pts</span></div>
      ${rows.map((r,i) => `<div class="sp-trow${i < 4 ? " zone-top" : ""}${i >= rows.length - 3 && rows.length > 6 ? " zone-drop" : ""}">
        <span class="sp-tpos">${esc(r.rank ?? i+1)}</span><span class="sp-tteam">${r.badge ? `<img class="sp-mini-badge" src="${esc(r.badge)}" alt="" loading="lazy" decoding="async">` : ""}${esc(r.team || "Team")}</span>
        <span>${esc(r.played ?? "-")}</span><span>${esc(r.wins ?? "-")}</span><span>${esc(r.draws ?? "-")}</span>
        <span>${esc(r.losses ?? "-")}</span><span>${r.goalDifference != null ? (r.goalDifference>0?"+":"") + esc(r.goalDifference) : "-"}</span>
        <span class="sp-pts">${esc(r.points ?? "-")}</span></div>`).join("")}</div>`
      : `<p class="notice">No standings returned right now. Try another league.</p>`;
    return;
  }
  if (view.id === "habari" || view.id === "transfers" || view.id === "injuries") {
    let rows = sportsList(data, "news").length ? sportsList(data, "news") : sportsList(data, "results");
    let head = "";
    if (view.id !== "habari") {
      const kw = view.id === "transfers" ? /transfer|sign|deal|move|bid|contract|loan/i
        : /injur|fitness|ruled out|sidelined|recover|hamstring|knock/i;
      const hit = rows.filter(n => kw.test((n.title || "") + " " + (n.description || n.snippet || "")));
      head = `<h3 class="sp-section">${view.id === "transfers" ? "🔁 Transfer news" : "🩹 Injury news"}</h3>`;
      if (hit.length) rows = hit;
      else head += `<p class="notice">No ${view.id} stories in the latest feed — showing latest sports news instead.</p>`;
    }
    holder.innerHTML = rows.length ? head + `<div class="sp-news-list">${rows.map(spNewsCard).join("")}</div>`
      : `<p class="notice">No stories right now. Try again later.</p>`;
    return;
  }
  if (view.id === "highlights") {
    const rows = spSortHighlights(sportsList(data, "highlights"));
    holder.innerHTML = `<div class="sp-hl-head"><div><strong>🎬 Latest highlights</strong>
        <small>Updated ${keTimeLabel(new Date())} (Kenya time) · newest first</small></div>
        <button type="button" id="spHlRefresh">↻ Refresh</button></div>
      <div class="row sp-search-row sp-hl-search">
        <input id="spHlQuery" type="search" placeholder="Search highlights, e.g. Arsenal" autocomplete="off">
        <button id="spHlSearchBtn" type="button">🔍 Search highlights</button>
      </div>
      <div id="spHlResults">${spHighlightsHtml(rows, "")}</div>`;
    const results = holder.querySelector("#spHlResults");
    const runHlSearch = async () => {
      const q = holder.querySelector("#spHlQuery").value.trim();
      if (!q) { results.innerHTML = spHighlightsHtml(rows, ""); return; }
      results.innerHTML = `<p class="muted">⏳ Searching highlights for “${esc(q)}”…</p>`;
      try {
        let pool = rows;
        let hit = pool.filter(h => spQueryHit(h.title, q));
        if (!hit.length) { pool = await spFetchHighlights(100, true);
          hit = pool.filter(h => spQueryHit(h.title, q)); }
        results.innerHTML = spHighlightsHtml(hit, q);
      } catch (e) {
        const hit = rows.filter(h => spQueryHit(h.title, q));
        results.innerHTML = hit.length ? spHighlightsHtml(hit, q)
          : `<p class="notice">Could not search highlights right now. Try again.</p>`;
      }
    };
    holder.querySelector("#spHlSearchBtn").onclick = runHlSearch;
    holder.querySelector("#spHlQuery").addEventListener("keydown", e => { if (e.key === "Enter") runHlSearch(); });
    holder.querySelector("#spHlRefresh").onclick = async (ev) => {
      ev.target.disabled = true; ev.target.textContent = "⏳ Refreshing…";
      try { const fresh = await spFetchHighlights(50, true);
        renderSportsResult(holder, view, { highlights: fresh }); }
      catch (e) { ev.target.disabled = false; ev.target.textContent = "↻ Refresh";
        results.innerHTML = `<p class="notice">Refresh failed — showing the highlights already loaded.</p>` + spHighlightsHtml(rows, ""); }
    };
    return;
  }
  if (view.id === "leagues" || view.id === "nchi") {
    const rows = sportsList(data, "leagues");
    holder.innerHTML = rows.length ? `<div class="sp-leagues">${rows.map(l => `<div class="sp-league-card">
      <div><h4>${esc(l.name || "League")}</h4>
      <p>${esc(l.country || sportsCountry || "")}${l.alternate ? " · " + esc(l.alternate) : ""}</p></div>
      <button type="button" class="viewLeagueBtn" data-code="${esc(l.code || "")}" data-id="${esc(l.id || "")}" data-name="${esc(l.name || "League")}">View ›</button></div>`).join("")}</div>`
      : `<p class="notice">No leagues listed right now. Try another country.</p>`;
    holder.querySelectorAll(".viewLeagueBtn").forEach(b => b.onclick = () =>
      openLeagueView({ code: b.dataset.code, id: b.dataset.id, name: b.dataset.name }));
    return;
  }
  if (view.id === "fixtures") {
    const rawRows = sportsList(data, "events").length ? sportsList(data, "events") : sportsList(data, "fixtures");
    const rows = spDedupeMatches(rawRows)
      .filter(m => spMatchState(m) !== "finished")
      .sort((a, b) => (matchDateTime(a) || 0) - (matchDateTime(b) || 0));
    if (!rows.length) { holder.innerHTML = `<p class="notice">No upcoming fixtures listed for this league right now.</p>`; return; }
    const groups = {};
    rows.forEach(m => { const dt = matchDateTime(m);
      const d = dt ? keDateLabel(dt) : (m.date || "Upcoming");
      (groups[d] = groups[d] || []).push(m); });
    holder.innerHTML = Object.entries(groups).map(([d, ms]) =>
      `<h3 class="sp-day">📅 ${esc(d)}</h3><div class="sp-list">${ms.map(m => spMatchCard(m, false)).join("")}</div>`).join("");
    spBindMatchDetails(holder);
    return;
  }
  renderResult(holder, data);
}
/* League view INSIDE the site — never external, no download.
   Coded leagues (epl/laliga/bundesliga/seriea/ligue1/ucl) have standings/
   fixtures/scorers routes; other leagues open their Teams list by id. */
async function openLeagueView(league, section) {
  const out = $("#sportsResults"); if (!out) return;
  stopSportsLiveRefresh();
  const coded = ["epl","laliga","bundesliga","seriea","ligue1","ucl"].includes(league.code);
  section = section || (coded ? "standings" : "teams");
  const sections = coded ? [["standings","Standings"],["fixtures","Fixtures"],["results","Results"],["scorers","Top Scorers"]]
    : [["teams","Teams"]];
  out.innerHTML = `<button type="button" id="leagueBackBtn">← Back to leagues</button>
    <h3>${esc(league.name)}</h3>
    <div class="chips">${sections.map(([id,label]) =>
      `<span class="chip${id === section ? " active" : ""}" data-sec="${id}">${label}</span>`).join("")}</div>
    <div id="leagueViewBody" class="result"></div>`;
  out.querySelector("#leagueBackBtn").onclick = () => loadSports();
  out.querySelectorAll("[data-sec]").forEach(ch => ch.onclick = () => openLeagueView(league, ch.dataset.sec));
  const body = out.querySelector("#leagueViewBody");
  const stop = startLoading(body, "Loading " + league.name, () => openLeagueView(league, section));
  try {
    if (section === "teams") {
      const data = await junex(E("League Teams", "/api/sports/league/teams", ["id"]), { id: league.id });
      stop();
      const rows = sportsList(data, "teams");
      body.innerHTML = rows.length ? `<div class="sp-list">${rows.map((t,i) => `<div class="sp-row">
        ${t.badge ? `<img class="sp-badge" src="${esc(t.badge)}" alt="" loading="lazy" decoding="async">` : `<div class="sp-badge sp-badge-empty">⚽</div>`}
        <div class="sp-row-main"><strong>${esc(t.name || "Team")}</strong>${t.country ? `<small>${esc(t.country)}</small>` : ""}</div>
        <button type="button" class="sp-view-btn" data-team="${i}">View ›</button></div>`).join("")}</div>`
        : `<p class="notice">No teams listed for this league right now.</p>`;
      body.querySelectorAll("[data-team]").forEach(b => b.onclick = () => openTeamView(rows[+b.dataset.team]));
      return;
    }
    if (section === "results") {
      const slug = { epl: "eng.1", laliga: "esp.1", bundesliga: "ger.1",
        seriea: "ita.1", ligue1: "fra.1", ucl: "uefa.champions" }[league.code];
      let dateYmd = spResultsDate || spResultsDefaultDate();
      let rows = await spFetchResults(dateYmd, slug);
      if (!rows.length && dateYmd === keYmd(0)) {
        dateYmd = keYmd(-1); rows = await spFetchResults(dateYmd, slug);
      }
      stop();
      body.innerHTML = `<h3 class="sp-day">🏁 ${esc(league.name)} full-time results — ` +
        `${esc(keDateLabel(new Date(dateYmd + "T12:00:00Z")))} (Kenya)</h3>` +
        (rows.length ? `<div class="sp-list">${rows.map(m => spMatchCard(m, false)).join("")}</div>`
          : `<p class="notice">No full-time ${esc(league.name)} results on this date. ` +
            `Open Sports → Results to pick another date or league.</p>`);
      spBindMatchDetails(body);
      return;
    }
    const routes = { standings: ["/api/sports/league/standings", { league: league.code }],
      fixtures: ["/api/sports/league/fixtures", { league: league.code, type: "upcoming" }],
      scorers: ["/api/sports/league/scorers", { league: league.code }] };
    const [path, params] = routes[section];
    const data = await junex(E(section, path, Object.keys(params)), params);
    stop();
    renderSportsResult(body, { id: section }, data);
  } catch (e) {
    stop();
    body.innerHTML = errorHtml(e, "leagueRetry");
    const r = body.querySelector("#leagueRetry"); if (r) r.onclick = () => openLeagueView(league, section);
  }
}

/* ALL live matches: Junex live alone returns few/none (GoalNivo), so merge
   Junex live + Junex events-by-day (today/yesterday) + 6 league fixtures
   in-play + ESPN all-soccer scoreboard (yesterday/today/tomorrow, state=in)
   which carries minute, scorers, cards, subs, venue, kickoff. Dedupe by
   team pair, sort by minute then league. Upcoming today shown below. */
function spIsInPlay(m) {
  const st = String(m.status || m.state || "").toLowerCase();
  if (/live|inplay|in_play|playing|1h|2h|ht|half|extra|penalt/.test(st) &&
      !/notstart|scheduled|finished|full|post/.test(st)) return true;
  const prog = String(m.progress || "");
  return /^\d+'/.test(prog) && prog !== "0'" && !/scheduled|notstart/i.test(st);
}
function spMinuteNum(m) {
  const t = String(m.progress || m.minute || m.elapsed || "");
  const n = parseInt(t.replace(/^~/, ""), 10);
  return isNaN(n) ? (/HT/.test(t) ? 45 : 0) : n;
}
function spKickoffLabel(iso, date, time) {
  const d = parseProviderDateTime(iso, date, time);
  if (d) return keDateTimeLabel(d);
  return [date, time].filter(Boolean).join(" ");
}
function spNormKey(m) { return spMatchKey(m); }
const SP_ESPN_LEAGUES = ["eng.1","eng.2","esp.1","ger.1","ita.1","fra.1","ned.1",
  "por.1","sco.1","tur.1","bel.1","aut.1","sui.1","gre.1","usa.1","mex.1",
  "bra.1","arg.1","col.1","chi.1","uefa.champions","uefa.europa",
  "uefa.europa.conf","caf.champions","afc.champions","ken.1","rsa.1","nga.1",
  "gha.1","ind.1","jpn.1","aus.1","chn.1","club.friendly"];
async function spEspnDay(offset, slug, ymdStr) {
  const ymd = (ymdStr || keYmd(offset)).replace(/-/g, "");
  const res = await fetch("https://site.api.espn.com/apis/site/v2/sports/soccer/" +
    (slug || "all") + "/scoreboard?dates=" + ymd + "&limit=1000",
    { cache: "no-store" });
  if (!res.ok) throw new Error("scoreboard " + res.status);
  const data = await res.json();
  const leagueName = ((data.leagues || [])[0] || {}).name || "";
  return (data.events || []).map(e => {
    const c = (e.competitions || [])[0] || {};
    const comps = c.competitors || [];
    const home = comps.find(x => x.homeAway === "home") || comps[0] || {};
    const away = comps.find(x => x.homeAway === "away") || comps[1] || {};
    const teamName = x => (x.team && (x.team.displayName || x.team.name)) || "";
    const details = c.details || [];
    const who = x => ((x.athletesInvolved || [])[0] || {}).shortName ||
      ((x.athletesInvolved || [])[0] || {}).displayName || "";
    const scorers = details.filter(x => x.scoringPlay && who(x)).map(x =>
      who(x) + " " + ((x.clock || {}).displayValue || "") +
      (x.penaltyKick ? " (pen)" : x.ownGoal ? " (OG)" : ""));
    const cards = details.filter(x => (x.yellowCard || x.redCard) && who(x)).map(x =>
      (x.redCard ? "🟥 " : "🟨 ") + who(x) + " " + ((x.clock || {}).displayValue || ""));
    const subs = details.filter(x => /substitution/i.test((x.type || {}).text || "")).map(x => {
      const a = x.athletesInvolved || [];
      return ((a[0] || {}).shortName || "") + " ↔ " + ((a[1] || {}).shortName || "") +
        " " + ((x.clock || {}).displayValue || "");
    }).filter(x => x.trim() !== "↔");
    const st = ((e.status || {}).type || {});
    return { id: "espn-" + e.id, espnId: String(e.id), espnSlug: slug || "all", homeTeam: teamName(home), awayTeam: teamName(away),
      homeScore: home.score, awayScore: away.score,
      homeBadge: home.team && home.team.logo, awayBadge: away.team && away.team.logo,
      league: c.altGameNote || (slug && slug !== "all" ? leagueName : ""),
      venue: c.venue && c.venue.fullName,
      progress: (e.status || {}).displayClock || "", status: st.name || "",
      statusDetail: st.shortDetail || st.detail || "",
      state: st.state || "", kickoff: e.date,
      kickoffLabel: spKickoffLabel(e.date), scorers, cards, subs, _espn: true };
  });
}
async function loadSportsLiveMerged() {
  const iso = off => keYmd(off);
  const jobs = [
    junex(E("Live Matches", "/api/sports/live", ["sport"]), { sport: "Soccer" })
      .then(d => sportsList(d, "events")),
    junex(E("Events by Day", "/api/sports/events/day", ["date","sport"]),
      { date: iso(0), sport: "Soccer" }).then(d => sportsList(d, "events")),
    junex(E("Events by Day", "/api/sports/events/day", ["date","sport"]),
      { date: iso(-1), sport: "Soccer" }).then(d => sportsList(d, "events")),
    ...SPORTS_LEAGUES.map(([code]) =>
      junex(E("League Fixtures", "/api/sports/league/fixtures", ["league","type"]),
        { league: code, type: "upcoming" }).then(d => sportsList(d, "events"))),
    spEspnDay(-1), spEspnDay(0), spEspnDay(1),
    /* "all" can omit leagues on busy days; pull the main leagues too */
    ...SP_ESPN_LEAGUES.map(slug => spEspnDay(0, slug))
  ];
  const settled = await Promise.allSettled(jobs);
  const all = [];
  settled.forEach(r => { if (r.status === "fulfilled" && Array.isArray(r.value)) all.push(...r.value); });
  const liveByKey = new Map(), upcomingByKey = new Map();
  const now = Date.now();
  all.forEach(m => {
    if (!m || !(m.homeTeam || m.home) || !(m.awayTeam || m.away)) return;
    m.kickoffLabel = m.kickoffLabel || spKickoffLabel(m.kickoff, m.date, m.time);
    const key = spNormKey(m);
    const inferredMin = spInferredMinute(m);
    const inPlay = (m._espn ? m.state === "in" : spIsInPlay(m)) || !!inferredMin;
    if (inPlay && inferredMin && !(m._espn ? m.state === "in" : spIsInPlay(m))) {
      m = Object.assign({}, m, { _inferred: true, progress: inferredMin });
    }
    if (inPlay) {
      const prev = liveByKey.get(key);
      /* prefer the record with scorers/minute (ESPN) */
      if (!prev || (prev._inferred && !m._inferred) ||
          (m.scorers && m.scorers.length) || (!prev.progress && m.progress))
        liveByKey.set(key, Object.assign({}, prev || {}, m,
          { scorers: (m.scorers && m.scorers.length ? m.scorers : (prev || {}).scorers) || [],
            cards: (m.cards && m.cards.length ? m.cards : (prev || {}).cards) || [],
            subs: (m.subs && m.subs.length ? m.subs : (prev || {}).subs) || [],
            espnId: m.espnId || (prev || {}).espnId,
            espnSlug: m.espnSlug || (prev || {}).espnSlug }));
    } else {
      const _dt = matchDateTime(m); const ko = _dt ? _dt.getTime() : NaN;
      if (!isNaN(ko) && !m.kickoff) m.kickoff = _dt.toISOString();
      const isPre = m._espn ? m.state === "pre"
        : /notstart|scheduled|upcoming/i.test(String(m.status || m.state || ""));
      if (isPre && !isNaN(ko) && ko > now - 36e5 && ko < now + 36 * 36e5) {
        const prev = upcomingByKey.get(key);
        if (!prev || m._espn || (m.homeBadge && !prev.homeBadge))
          upcomingByKey.set(key, Object.assign({}, prev || {}, m, { espnId: m.espnId || (prev || {}).espnId, espnSlug: m.espnSlug || (prev || {}).espnSlug }));
      }
    }
  });
  const live = [...liveByKey.values()].sort((a, b) =>
    spMinuteNum(b) - spMinuteNum(a) || String(a.league||"").localeCompare(String(b.league||"")));
  const upcoming = [...upcomingByKey.values()]
    .filter(m => !liveByKey.has(spNormKey(m)))
    .sort((a, b) => Date.parse(a.kickoff) - Date.parse(b.kickoff)).slice(0, 30);
  return { events: live, upcoming,
    inferred: live.filter(m => m._inferred).length };
}
/* Results / full time — every league (EPL, La Liga, Bundesliga, Champions
   League, Championship na zote): finished matches with final score,
   scorers, cards and subs on the card, plus Lineups · Stats · Events on
   tap. League filter chips + Kenya-date picker + team/league search.
   ESPN scoreboards carry state=post + details; neighbouring days are
   fetched and filtered to the chosen KENYA date so a 22:30 EAT kickoff
   never lands on the wrong day. */
const SP_RESULTS_LEAGUES = [["all","All leagues"],["eng.1","EPL"],["eng.2","Championship"],
  ["esp.1","La Liga"],["ger.1","Bundesliga"],["ita.1","Serie A"],["fra.1","Ligue 1"],
  ["uefa.champions","Champions League"],["uefa.europa","Europa League"],
  ["uefa.europa.conf","Conference League"],["ned.1","Eredivisie"],["por.1","Portugal"],
  ["sco.1","Scotland"],["tur.1","Turkey"],["bel.1","Belgium"],["ken.1","Kenya"],
  ["rsa.1","South Africa"],["usa.1","MLS"],["mex.1","Mexico"],["bra.1","Brazil"],
  ["arg.1","Argentina"],["caf.champions","CAF Champions"],["club.friendly","Club Friendly"]];
let spResultsLeague = "all", spResultsDate = null, spResultsQuery = "";
function spYmdShift(ymd, days) {
  const d = new Date(ymd + "T12:00:00Z");
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}
function spKenyaYmdOf(d) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: KE_TZ,
    year: "numeric", month: "2-digit", day: "2-digit" }).format(d);
}
function spResultsDefaultDate() {
  /* Morning in Kenya: last night's full-time results are the useful page. */
  const hour = parseInt(keFmt(new Date(), { hour: "2-digit" }), 10);
  return hour < 12 ? keYmd(-1) : keYmd(0);
}
async function spFetchResults(dateYmd, slug) {
  const jobs = slug && slug !== "all"
    ? [-1, 0, 1].map(off => spEspnDay(null, slug, spYmdShift(dateYmd, off)))
    : [-1, 0, 1].map(off => spEspnDay(null, "all", spYmdShift(dateYmd, off)))
        .concat(SP_ESPN_LEAGUES.map(s => spEspnDay(null, s, dateYmd)));
  const settled = await Promise.allSettled(jobs);
  const all = [];
  settled.forEach(r => { if (r.status === "fulfilled" && Array.isArray(r.value)) all.push(...r.value); });
  const finished = all.filter(m => {
    if (!m || !m.homeTeam || !m.awayTeam) return false;
    if (!(m.state === "post" || spMatchState(m) === "finished")) return false;
    const dt = matchDateTime(m);
    return dt && spKenyaYmdOf(dt) === dateYmd;
  }).sort((a, b) =>
    ((b.scorers || []).length + (b.cards || []).length) -
    ((a.scorers || []).length + (a.cards || []).length));
  return spDedupeMatches(finished)
    .sort((a, b) => (matchDateTime(b) || 0) - (matchDateTime(a) || 0));
}
async function loadSportsResults() {
  if (!spResultsDate) spResultsDate = spResultsDefaultDate();
  const rows = await spFetchResults(spResultsDate, spResultsLeague);
  return { results: rows, date: spResultsDate, league: spResultsLeague };
}
function spResultsListHtml(rows, q, dateYmd) {
  const hit = q ? rows.filter(m => spQueryHit(
    [m.homeTeam, m.awayTeam, m.league, (m.scorers || []).join(" ")].join(" "), q)) : rows;
  if (!hit.length) return `<p class="notice">${q
    ? `No full-time results found for “${esc(q)}” on this date. Try another team or date.`
    : `No full-time results for ${esc(keDateLabel(new Date(dateYmd + "T12:00:00Z")))} yet. ` +
      `Matches still playing are in Live — or pick Yesterday / another league.`}</p>`;
  const groups = {};
  hit.forEach(m => { const k = m.league || "Football"; (groups[k] = groups[k] || []).push(m); });
  return `<p class="sp-hl-count">${hit.length} full-time result(s)${q ? ` for “${esc(q)}”` : ""} · ` +
    `${esc(keDateLabel(new Date(dateYmd + "T12:00:00Z")))} · Kenya time (EAT)</p>` +
    Object.entries(groups).map(([league, ms]) =>
      `<h3 class="sp-day">🏆 ${esc(league)}</h3><div class="sp-list">${ms.map(m => spMatchCard(m, false)).join("")}</div>`).join("");
}
async function loadSports(silent) {
  const out = $("#sportsResults"); if (!out) return;
  const view = SPORTS_VIEWS.find(v => v.id === sportsView);
  const [path, params] = view.run(sportsLeague, sportsCountry);
  if (view.id !== "live") stopSportsLiveRefresh();
  const stop = silent ? () => {} : startLoading(out, "Loading Sports: " + view.label, loadSports);
  try {
    const data = view.id === "live" ? await loadSportsLiveMerged()
      : view.id === "results" ? await loadSportsResults()
      : await junex(E(view.label, path, Object.keys(params)), params,
          view.id === "highlights" ? { force: true } : undefined);
    stop();
    out.innerHTML = view.note ? `<p class="notice">${esc(view.note)}</p>` : "";
    const holder = document.createElement("div");
    renderSportsResult(holder, view, data);
    out.appendChild(holder);
    if (!holder.textContent.trim()) out.innerHTML += `<p class="notice">No results yet.</p>`;
    if (view.id === "live" && currentTab === "sports" && !sportsLiveTimer)
      sportsLiveTimer = setInterval(() => {
        if (currentTab !== "sports" || sportsView !== "live" || document.hidden) { stopSportsLiveRefresh(); return; }
        loadSports(true);
      }, 45000);
  } catch (e) {
    stop();
    if (/no upcoming .*matches found|no .*fixtures/i.test(e.message || ""))
      out.innerHTML = `<p class="notice">No upcoming fixtures listed for this league right now. Check Standings or Top Scorers, or try another league.</p>`;
    else if (view.country && /no leagues found/i.test(e.message || ""))
      out.innerHTML = `<p class="notice">No leagues listed for ${esc(sportsCountry)} yet. Try England, Spain, Germany, Italy or France.</p>`;
    else { out.innerHTML = errorHtml(e, "sportsRetry");
      const r = $("#sportsRetry"); if (r) r.onclick = loadSports; }
  }
}
const SP_PLACEHOLDERS = { all:"Search all Sports — team, player, match, league, news, highlights",
  team:"Search a team, e.g. Arsenal", player:"Search a player, e.g. Messi",
  events:"Search a match, e.g. Arsenal vs Chelsea", league:"Search a league, e.g. Premier League",
  news:"Search sports news, e.g. Arsenal", highlights:"Search highlights, e.g. Arsenal" };
function spInitials(name){ return esc(String(name||"?").trim().split(/\s+/).slice(0,2).map(w=>w[0]).join("").toUpperCase()); }
function spPersonCard(item, kind, i) {
  const name = item.name || item.player || item.team || "Result";
  const meta = kind === "player"
    ? [item.team, item.league, item.position, item.nationality && item.nationality !== item.team ? item.nationality : ""]
    : [item.league, item.country && item.country !== name ? item.country : "", item.sport];
  const img = item.badge || item.image || item.thumbnail || item.cutout || "";
  return `<div class="sp-row sp-result-card">
    ${img ? `<img class="sp-badge" src="${esc(img)}" alt="" loading="lazy" decoding="async">`
      : `<div class="sp-badge sp-badge-empty sp-initials">${spInitials(name)}</div>`}
    <div class="sp-row-main"><strong>${esc(name)}</strong>
    ${meta.filter(Boolean).length ? `<small>${esc(meta.filter(Boolean).join(" · "))}</small>` : ""}</div>
    <button type="button" class="sp-view-btn" data-sp-view="${i}">View ›</button></div>`;
}
function openPlayerView(player, back) {
  const out = $("#sportsResults"); if (!out) return;
  stopSportsLiveRefresh();
  const name = player.name || player.player || "Player";
  const facts = [["Team", player.team], ["League", player.league], ["Position", player.position],
    ["Nationality", player.nationality && player.nationality !== player.team ? player.nationality : ""],
    ["Shirt number", player.number], ["Date of birth", player.dateBorn], ["Sport", player.sport]]
    .filter(([,v]) => v);
  out.innerHTML = `<button type="button" id="spBackBtn">← Back</button>
    <div class="sp-profile">
      <div class="sp-badge sp-badge-empty sp-initials sp-profile-badge">${spInitials(name)}</div>
      <h3>${esc(name)}</h3>
      ${player.team ? `<p class="muted">${esc(player.team)}${player.league ? " · " + esc(player.league) : ""}</p>` : ""}
      <div class="sp-facts">${facts.map(([k,v]) => `<div><small>${esc(k)}</small><strong>${esc(v)}</strong></div>`).join("")}</div>
      ${player.team ? `<button type="button" id="spPlayerTeamBtn">View ${esc(player.team)} ›</button>` : ""}
    </div>`;
  out.querySelector("#spBackBtn").onclick = back || (() => loadSports());
  const tb = out.querySelector("#spPlayerTeamBtn");
  if (tb) tb.onclick = async () => {
    tb.disabled = true; tb.textContent = "⏳ Loading…";
    try {
      const data = await junex(E("Search Team", "/api/sports/search/team", ["q"]), { q: player.team });
      const rows = sportsList(data, "results");
      openTeamView(rows[0] || data, () => openPlayerView(player, back));
    } catch (e) { tb.disabled = false; tb.textContent = "View " + player.team + " ›"; }
  };
}
async function openTeamView(team, back) {
  const out = $("#sportsResults"); if (!out) return;
  stopSportsLiveRefresh();
  const name = team.name || team.team || "Team";
  out.innerHTML = `<button type="button" id="spBackBtn">← Back</button>
    <div class="sp-profile">
      ${team.badge ? `<img class="sp-profile-badge" src="${esc(team.badge)}" alt="">`
        : `<div class="sp-badge sp-badge-empty sp-initials sp-profile-badge">${spInitials(name)}</div>`}
      <h3>${esc(name)}</h3>
      <p class="muted">${esc([team.league, team.country && team.country !== name ? team.country : ""].filter(Boolean).join(" · "))}</p>
    </div><div id="spTeamBody" class="result"></div>`;
  out.querySelector("#spBackBtn").onclick = back || (() => loadSports());
  const body = out.querySelector("#spTeamBody");
  if (!team.id) { body.innerHTML = `<p class="notice">No squad or fixtures listed for this team right now.</p>`; return; }
  const stop = startLoading(body, "Loading " + name, () => openTeamView(team, back));
  const get = (label, path) => junex(E(label, path, ["id"]), { id: String(team.id) }).catch(() => null);
  const [playersData, nextData, lastData] = await Promise.all([
    get("Team Players", "/api/sports/team/players"),
    get("Team Next Matches", "/api/sports/team/next"),
    get("Team Last Matches", "/api/sports/team/last")]);
  stop();
  const players = sportsList(playersData, "players");
  const next = spDedupeMatches(sportsList(nextData, "events")).filter(m => spMatchState(m) !== "finished"),
    last = spDedupeMatches(sportsList(lastData, "events"));
  body.innerHTML =
    (next.length ? `<h3 class="sp-section">📅 Next matches</h3><div class="sp-list">${next.slice(0,5).map(m => spMatchCard(m,false)).join("")}</div>` : "") +
    (last.length ? `<h3 class="sp-section">🏁 Recent results</h3><div class="sp-list">${last.slice(0,5).map(m => spMatchCard(m,false)).join("")}</div>` : "") +
    (players.length ? `<h3 class="sp-section">👥 Squad</h3><div class="sp-list">${players.map((pl,i) => `<div class="sp-row">
      <div class="sp-pos">${esc(pl.number || "•")}</div>
      <div class="sp-row-main"><strong>${esc(pl.name || "Player")}</strong>
      <small>${esc([pl.position, pl.nationality].filter(Boolean).join(" · "))}</small></div>
      <button type="button" class="sp-view-btn" data-squad="${i}">View ›</button></div>`).join("")}</div>` : "") +
    (!players.length && !next.length && !last.length
      ? `<p class="notice">No squad or fixtures listed for this team right now.</p>` : "");
  body.querySelectorAll("[data-squad]").forEach(b => b.onclick = () =>
    openPlayerView({ ...players[+b.dataset.squad], team: name, league: team.league },
      () => openTeamView(team, back)));
}
function openMatchView(m, back) {
  const out = $("#sportsResults"); if (!out) return;
  stopSportsLiveRefresh();
  const _mdt = matchDateTime(m);
  const facts = [["League", m.league], ["Round", m.matchRound], ["Season", m.season],
    ["Date (Kenya)", _mdt ? keDateLabel(_mdt) : m.date],
    ["Kick-off (Kenya time)", _mdt ? keTimeLabel(_mdt) : m.time],
    ["Venue", m.venue], ["Status", m.status]]
    .filter(([,v]) => v);
  out.innerHTML = `<button type="button" id="spBackBtn">← Back</button>
    <div class="sp-list">${spMatchCard(m, /live|half|progress/i.test(m.status || ""))}</div>
    <div class="sp-facts sp-match-facts">${facts.map(([k,v]) => `<div><small>${esc(k)}</small><strong>${esc(v)}</strong></div>`).join("")}</div>
    <p class="notice">Live scores update in the Live tab. Live match video needs paid broadcast rights, so Yobih Movies shows scores, fixtures and highlights.</p>`;
  out.querySelector("#spBackBtn").onclick = back || (() => loadSports());
}
/* Global Sports search: one button covers EVERY category — teams,
   players, matches, leagues, news and highlights — grouped with
   in-site View actions. Single-category chips search just that one. */
async function spSearchAll(q) {
  const jobs = {
    teams: junex(E("Search Team", "/api/sports/search/team", ["q"]), { q })
      .then(d => { let r = sportsList(d, "results"); if (!r.length && d && d.name) r = [d]; return r; }),
    players: junex(E("Search Player", "/api/sports/search/player", ["q"]), { q })
      .then(d => { let r = sportsList(d, "results"); if (!r.length && d && d.name) r = [d]; return r; }),
    matches: junex(E("Search Match", "/api/sports/search/events", ["q"]), { q })
      .then(d => spDedupeMatches(sportsList(d, "events"))),
    leagues: junex(E("Search League", "/api/sports/search/league", ["q"]), { q })
      .then(d => sportsList(d, "results").length ? sportsList(d, "results") : sportsList(d, "leagues")),
    news: junex(E("Sports News", "/api/sports/news", ["limit"]), { limit: "50" })
      .then(d => sportsList(d, "news").filter(n =>
        spQueryHit((n.title || "") + " " + (n.description || n.snippet || ""), q))),
    highlights: spFetchHighlights(100, false)
      .then(rows => rows.filter(h => spQueryHit(h.title, q)))
  };
  const settled = await Promise.allSettled(Object.values(jobs));
  const out = {};
  Object.keys(jobs).forEach((k, idx) =>
    out[k] = settled[idx].status === "fulfilled" ? settled[idx].value : []);
  return out;
}
function spLeagueCards(rows) {
  return `<div class="sp-leagues">${rows.map((l, i) => `<div class="sp-league-card">
    <div><h4>${esc(l.name || "League")}</h4>
    <p>${esc([l.country, l.alternate].filter(Boolean).join(" · "))}</p></div>
    <button type="button" class="sp-league-view" data-league-idx="${i}">View ›</button></div>`).join("")}</div>`;
}
function spBindLeagueCards(holder, rows) {
  holder.querySelectorAll(".sp-league-view").forEach(b => b.onclick = () => {
    const l = rows[+b.dataset.leagueIdx];
    openLeagueView({ code: l.code || "", id: l.id || "", name: l.name || "League" });
  });
}
async function searchSports(q) {
  const out = $("#sportsResults");
  const [label, path] = SPORTS_SEARCH[sportsKind];
  if (!q) { out.innerHTML = `<p class="muted">Type a name first, then tap Search.</p>`; return; }
  stopSportsLiveRefresh();
  const back = () => searchSports(q);
  const stop = startLoading(out, "Searching " + label + ": " + q, () => searchSports(q));
  try {
    if (sportsKind === "all") {
      const r = await spSearchAll(q);
      stop();
      const total = r.teams.length + r.players.length + r.matches.length +
        r.leagues.length + r.news.length + r.highlights.length;
      if (!total) {
        out.innerHTML = `<p class="notice">Nothing in Sports for “${esc(q)}” — no team, player, match, league, news or highlight. Check the spelling and try again.</p>`;
        return;
      }
      out.innerHTML = `<h3 class="sp-section">🔍 All Sports results for “${esc(q)}”</h3>` +
        (r.teams.length ? `<h3 class="sp-section">🛡️ Teams</h3><div class="sp-list">${r.teams.slice(0, 8).map((t, i) => spPersonCard(t, "team", i)).join("")}</div>` : "") +
        (r.players.length ? `<h3 class="sp-section">👤 Players</h3><div class="sp-list">${r.players.slice(0, 8).map((t, i) => spPersonCard(t, "player", 100 + i)).join("")}</div>` : "") +
        (r.matches.length ? `<h3 class="sp-section">⚽ Matches</h3><div class="sp-list">${r.matches.slice(0, 8).map(m =>
          `<div class="sp-match-wrap">${spMatchCard(m, /live|half/i.test(m.status || ""))}
           <button type="button" class="sp-view-btn sp-match-view">View match ›</button></div>`).join("")}</div>` : "") +
        (r.leagues.length ? `<h3 class="sp-section">🏆 Leagues</h3>` + spLeagueCards(r.leagues.slice(0, 8)) : "") +
        (r.highlights.length ? `<h3 class="sp-section">🎬 Highlights</h3>` + spHighlightsHtml(r.highlights.slice(0, 10), q) : "") +
        (r.news.length ? `<h3 class="sp-section">📰 News</h3><div class="sp-news-list">${r.news.slice(0, 10).map(spNewsCard).join("")}</div>` : "");
      out.querySelectorAll("[data-sp-view]").forEach(b => b.onclick = () => {
        const idx = +b.dataset.spView;
        if (idx >= 100) openPlayerView(r.players[idx - 100], back);
        else openTeamView(r.teams[idx], back);
      });
      out.querySelectorAll(".sp-match-view").forEach((b, i) => b.onclick = () => openMatchView(r.matches[i], back));
      spBindLeagueCards(out, r.leagues.slice(0, 8));
      spBindMatchDetails(out);
      return;
    }
    if (sportsKind === "highlights") {
      let rows = (await spFetchHighlights(100, true)).filter(h => spQueryHit(h.title, q));
      stop();
      out.innerHTML = `<h3 class="sp-section">🎬 Highlights for “${esc(q)}”</h3>` + spHighlightsHtml(rows, q);
      return;
    }
    if (sportsKind === "news") {
      const data = await junex(E("Sports News", "/api/sports/news", ["limit"]), { limit: "50" });
      stop();
      const rows = sportsList(data, "news").filter(n =>
        spQueryHit((n.title || "") + " " + (n.description || n.snippet || ""), q));
      out.innerHTML = rows.length
        ? `<h3 class="sp-section">📰 News for “${esc(q)}”</h3><div class="sp-news-list">${rows.map(spNewsCard).join("")}</div>`
        : `<p class="notice">No sports news found for “${esc(q)}”. Try a team or player name.</p>`;
      return;
    }
    if (sportsKind === "league") {
      const data = await junex(E("Search League", path, ["q"]), { q });
      stop();
      const rows = sportsList(data, "results").length ? sportsList(data, "results") : sportsList(data, "leagues");
      out.innerHTML = rows.length
        ? `<h3 class="sp-section">🏆 Leagues for “${esc(q)}”</h3>` + spLeagueCards(rows)
        : `<p class="notice">No league found for “${esc(q)}”. Check the spelling and try again.</p>`;
      spBindLeagueCards(out, rows);
      return;
    }
    const data = await junex(E("Search " + label, path, ["q"]), { q });
    stop();
    if (sportsKind === "events") {
      const rows = spDedupeMatches(sportsList(data, "events"));
      out.innerHTML = rows.length
        ? `<h3 class="sp-section">⚽ Matches for “${esc(q)}”</h3><div class="sp-list">${rows.map(m =>
            `<div class="sp-match-wrap">${spMatchCard(m, /live|half/i.test(m.status || ""))}
             <button type="button" class="sp-view-btn sp-match-view">View match ›</button></div>`).join("")}</div>`
        : `<p class="notice">No match found for “${esc(q)}”. Check the spelling and try again.</p>`;
      out.querySelectorAll(".sp-match-view").forEach((b,i) => b.onclick = () => openMatchView(rows[i], back));
      spBindMatchDetails(out);
      return;
    }
    let rows = sportsList(data, "results");
    if (!rows.length && data && data.name) rows = [data];
    if (rows.length && data && data.name && String(rows[0].id) === String(data.id))
      rows[0] = { ...data, ...rows[0], badge: rows[0].badge || data.badge,
        league: rows[0].league || data.league, team: rows[0].team || data.team,
        nationality: rows[0].nationality || data.nationality, sport: rows[0].sport || data.sport };
    out.innerHTML = rows.length
      ? `<h3 class="sp-section">${sportsKind === "player" ? "👤 Players" : "🛡️ Teams"} for “${esc(q)}”</h3>
         <div class="sp-list">${rows.map((r,i) => spPersonCard(r, sportsKind, i)).join("")}</div>`
      : `<p class="notice">No ${esc(label.toLowerCase())} found for “${esc(q)}”. Check the spelling and try again.</p>`;
    out.querySelectorAll("[data-sp-view]").forEach(b => b.onclick = () => {
      const item = rows[+b.dataset.spView];
      if (sportsKind === "player") openPlayerView(item, back); else openTeamView(item, back);
    });
  } catch (e) {
    stop();
    if (/no (team|player|event|match|league).*found|not found/i.test(e.message || ""))
      out.innerHTML = `<p class="notice">No ${esc(label.toLowerCase())} found for “${esc(q)}”. Check the spelling and try again.</p>`;
    else { out.innerHTML = errorHtml(e, "sportsRetry");
      const r = $("#sportsRetry"); if (r) r.onclick = () => searchSports(q); }
  }
}
function renderSportsTab(t) {
  const view = SPORTS_VIEWS.find(v => v.id === sportsView);
  $("#view-main").innerHTML = `<div class="hero"><h2>${t.title}</h2><p class="muted">${t.note}</p></div>
    <div class="chips" id="sportsKinds">${Object.entries(SPORTS_SEARCH).map(([k,[label]]) =>
      `<span class="chip${k === sportsKind ? " active" : ""}" data-kind="${k}">${label}</span>`).join("")}</div>
    <div class="row sp-search-row">
      <input id="sportsQuery" type="search" placeholder="${esc(SP_PLACEHOLDERS[sportsKind])}" autocomplete="off">
      <button id="sportsSearchBtn" type="button">${sportsKind === "all" ? "🔍 Search all Sports" : sportsKind === "highlights" ? "🔍 Search highlights" : "🔍 Search"}</button>
    </div>
    <div class="chips" id="sportsViews">${SPORTS_VIEWS.map(v =>
      `<span class="chip${v.id === sportsView ? " active" : ""}" data-view="${v.id}">${v.label}</span>`).join("")}</div>
    ${view.league ? `<div class="chips" id="sportsLeagues">${SPORTS_LEAGUES.map(([code,label]) =>
      `<span class="chip${code === sportsLeague ? " active" : ""}" data-league="${code}">${label}</span>`).join("")}</div>` : ""}
    ${view.country ? `<div class="chips" id="sportsCountries">${SPORTS_COUNTRIES.map(c =>
      `<span class="chip${c === sportsCountry ? " active" : ""}" data-country="${c}">${c}</span>`).join("")}</div>
      <div class="row"><input id="sportsCountryInput" placeholder="Another country, e.g. Tanzania">
      <button id="sportsCountryBtn" type="button">Search country</button></div>` : ""}
    <div id="sportsResults" class="result"></div>`;
  $("#sportsKinds").querySelectorAll(".chip").forEach(ch => ch.onclick = () => {
    sportsKind = ch.dataset.kind; renderSportsTab(t);
    const q = $("#sportsQuery"); if (q) q.focus();
  });
  const go = () => searchSports($("#sportsQuery").value.trim());
  $("#sportsSearchBtn").onclick = go;
  $("#sportsQuery").addEventListener("keydown", e => { if (e.key === "Enter") go(); });
  $("#sportsViews").querySelectorAll(".chip").forEach(ch => ch.onclick = () => {
    sportsView = ch.dataset.view; renderSportsTab(t); loadSports();
  });
  const lg = $("#sportsLeagues");
  if (lg) lg.querySelectorAll(".chip").forEach(ch => ch.onclick = () => {
    sportsLeague = ch.dataset.league; renderSportsTab(t); loadSports();
  });
  const ct = $("#sportsCountries");
  if (ct) ct.querySelectorAll(".chip").forEach(ch => ch.onclick = () => {
    sportsCountry = ch.dataset.country; renderSportsTab(t); loadSports();
  });
  const cb = $("#sportsCountryBtn");
  if (cb) cb.onclick = () => {
    const v = $("#sportsCountryInput").value.trim();
    if (v) { sportsCountry = v; renderSportsTab(t); loadSports(); }
  };
  loadSports();
}


/* ---------- Free Classics (Internet Archive, full films, no Yobih Developer key) ----------
   500-title catalog: 61 curated core + 439 public-domain additions (1916-1963, most-downloaded first), matching hosted Space count/order structure (2026-12-29).
   Identifiers/files re-verified live 2026-12-28: every MP4 answered a range
   request 206 video/mp4. Public domain / Creative Commons only.
   SD = smallest playable MP4 (512kb derivative where it exists) and is the
   default; HD file present where a larger file exists. Player mirrors hosted Space:
   buffering %/seconds, 3 auto-retries resuming, 45s stall/error fallback
   to Archive embed player, manual Archive player button anytime. */
const CLASSICS = [
 {"id":"BigBuckBunny_124","title":"Big Buck Bunny","year":2008,"genre":"Animation","license":"Creative Commons BY 3.0","file":"Content/big_buck_bunny_720p_surround.mp4","sizeMb":59,"quality":"720p","blurb":"A animation classic that plays in full — free and legal from Internet Archive."},
 {"id":"Sintel","title":"Sintel","year":2010,"genre":"Animation","license":"Creative Commons BY 3.0","file":"sintel-2048-stereo_512kb.mp4","sizeMb":73,"quality":"SD","hdFile":"sintel-2048-stereo.mp4","hdSizeMb":269,"blurb":"A animation classic that plays in full — free and legal from Internet Archive."},
 {"id":"ElephantsDream","title":"Elephants Dream","year":2006,"genre":"Animation","license":"Creative Commons BY 2.5","file":"ed_1024_512kb.mp4","sizeMb":44,"quality":"SD","hdFile":"ed_1024.mp4","hdSizeMb":64,"blurb":"A animation classic that plays in full — free and legal from Internet Archive."},
 {"id":"gullivers_travels1939","title":"Gulliver's Travels","year":1939,"genre":"Animation","license":"Public domain","file":"gullivers_travels1939_512kb.mp4","sizeMb":302,"quality":"SD","hdFile":"gullivers_travels1939.mp4","hdSizeMb":433,"blurb":"A animation classic that plays in full — free and legal from Internet Archive."},
 {"id":"Caminandes1LlamaDrama","title":"Caminandes: Llama Drama","year":2013,"genre":"Animation","license":"Creative Commons BY 3.0","file":"01_llama_drama_1080p.mp4","sizeMb":33,"quality":"1080p","blurb":"A animation classic that plays in full — free and legal from Internet Archive."},
 {"id":"agent327operationbarbershop","title":"Agent 327: Operation Barbershop","year":2017,"genre":"Animation","license":"Creative Commons BY-ND 4.0","file":"agent327.mp4","sizeMb":21,"quality":"SD","hdFile":"agent327-1080.ia.mp4","hdSizeMb":45,"blurb":"A animation classic that plays in full — free and legal from Internet Archive."},
 {"id":"HisGirlFriday","title":"His Girl Friday","year":1940,"genre":"Comedy","license":"Public domain","file":"MoviePowderPresentsHisGirlFriday_512kb.mp4","sizeMb":366,"quality":"SD","hdFile":"MoviePowderPresentsHisGirlFriday.mp4","hdSizeMb":526,"blurb":"A comedy classic that plays in full — free and legal from Internet Archive."},
 {"id":"TheGeneral1926","title":"The General","year":1926,"genre":"Comedy","license":"Public domain","file":"The_General_1926_720p_512kb.mp4","sizeMb":399,"quality":"SD","hdFile":"The_General_1926_720p.mp4","hdSizeMb":956,"blurb":"A comedy classic that plays in full — free and legal from Internet Archive."},
 {"id":"SteamboatBillJr","title":"Steamboat Bill, Jr.","year":1928,"genre":"Comedy","license":"Public domain","file":"Steamboat_Bill.Jr_512kb.mp4","sizeMb":287,"quality":"SD","blurb":"A comedy classic that plays in full — free and legal from Internet Archive."},
 {"id":"charlie_chaplin_film_fest","title":"Charlie Chaplin Festival","year":1938,"genre":"Comedy","license":"Public domain","file":"charlie_chaplin_film_fest_512kb.mp4","sizeMb":322,"quality":"SD","hdFile":"charlie_chaplin_film_fest.mp4","hdSizeMb":461,"blurb":"A comedy classic that plays in full — free and legal from Internet Archive."},
 {"id":"Cops1922","title":"Cops","year":1922,"genre":"Comedy","license":"Public domain","file":"Cops-v2.mp4","sizeMb":156,"quality":"SD","blurb":"A comedy classic that plays in full — free and legal from Internet Archive."},
 {"id":"my_favorite_brunette","title":"My Favorite Brunette","year":1947,"genre":"Comedy","license":"Public domain","file":"my_favorite_brunette_512kb.mp4","sizeMb":361,"quality":"SD","hdFile":"my_favorite_brunette.mp4","hdSizeMb":519,"blurb":"A comedy classic that plays in full — free and legal from Internet Archive."},
 {"id":"TheLittleShopOfHorrors","title":"The Little Shop of Horrors","year":1960,"genre":"Comedy","license":"Public domain","file":"The Little Shop of Horrors.mp4","sizeMb":207,"quality":"SD","blurb":"A comedy classic that plays in full — free and legal from Internet Archive."},
 {"id":"sherlockjr1924_201909","title":"Sherlock Jr.","year":1924,"genre":"Comedy","license":"Public domain","file":"Sherlock Jr. - Buster Keaton (1924) HD [720p].mp4","sizeMb":338,"quality":"720p","blurb":"A comedy classic that plays in full — free and legal from Internet Archive."},
 {"id":"OurHospitality_29","title":"Our Hospitality","year":1923,"genre":"Comedy","license":"Public domain","file":"OurHospitality_512kb.mp4","sizeMb":337,"quality":"SD","blurb":"A comedy classic that plays in full — free and legal from Internet Archive."},
 {"id":"silent-safety-last","title":"Safety Last!","year":1923,"genre":"Comedy","license":"Public domain","file":"Safety Last!.mp4","sizeMb":367,"quality":"SD","blurb":"A comedy classic that plays in full — free and legal from Internet Archive."},
 {"id":"silent-girl-shy","title":"Girl Shy","year":1924,"genre":"Comedy","license":"Public domain","file":"Girl Shy.mp4","sizeMb":384,"quality":"SD","blurb":"A comedy classic that plays in full — free and legal from Internet Archive."},
 {"id":"nosferatu_1922","title":"Nosferatu","year":1922,"genre":"Horror","license":"Public domain","file":"nosferatu_1922.mp4","sizeMb":947,"quality":"SD","blurb":"A horror classic that plays in full — free and legal from Internet Archive."},
 {"id":"ThePhantomoftheOpera","title":"The Phantom of the Opera","year":1925,"genre":"Horror","license":"Public domain","file":"Phantom_of_the_Opera_512kb.mp4","sizeMb":442,"quality":"SD","blurb":"A horror classic that plays in full — free and legal from Internet Archive."},
 {"id":"house_on_haunted_hill","title":"House on Haunted Hill","year":1959,"genre":"Horror","license":"Public domain","file":"house_on_haunted_hill.mp4","sizeMb":804,"quality":"SD","blurb":"A horror classic that plays in full — free and legal from Internet Archive."},
 {"id":"carnival_of_souls","title":"Carnival of Souls","year":1962,"genre":"Horror","license":"Public domain","file":"carnival_of_souls_512kb.mp4","sizeMb":344,"quality":"SD","hdFile":"carnival_of_souls.mp4","hdSizeMb":404,"blurb":"A horror classic that plays in full — free and legal from Internet Archive."},
 {"id":"Night.Of.The.Living.Dead_1080p","title":"Night of the Living Dead","year":1968,"genre":"Horror","license":"Public domain","file":"NightOfTheLivingDead_DVD5_512kb.mp4","sizeMb":318,"quality":"SD","blurb":"A horror classic that plays in full — free and legal from Internet Archive."},
 {"id":"DasKabinettdesDoktorCaligariTheCabinetofDrCaligari","title":"The Cabinet of Dr. Caligari","year":1920,"genre":"Horror","license":"Public domain","file":"The_Cabinet_of_Dr._Caligari_512kb.mp4","sizeMb":212,"quality":"SD","blurb":"A horror classic that plays in full — free and legal from Internet Archive."},
 {"id":"white_zombie","title":"White Zombie","year":1932,"genre":"Horror","license":"Public domain","file":"white_zombie_512kb.mp4","sizeMb":272,"quality":"SD","hdFile":"white_zombie.mp4","hdSizeMb":389,"blurb":"A horror classic that plays in full — free and legal from Internet Archive."},
 {"id":"brain_that_wouldnt_die","title":"The Brain That Wouldn't Die","year":1962,"genre":"Horror","license":"Public domain","file":"brain_that_wouldnt_die_512kb.mp4","sizeMb":286,"quality":"SD","hdFile":"brain_that_wouldnt_die.mp4","hdSizeMb":423,"blurb":"A horror classic that plays in full — free and legal from Internet Archive."},
 {"id":"TheLastManOnEarth_72","title":"The Last Man on Earth","year":1964,"genre":"Horror","license":"Public domain","file":"the_last_man_on_earth.mp4","sizeMb":515,"quality":"SD","blurb":"A horror classic that plays in full — free and legal from Internet Archive."},
 {"id":"TheTerror1963","title":"The Terror","year":1963,"genre":"Horror","license":"Public domain","file":"TheTerror_512kb.mp4","sizeMb":329,"quality":"SD","blurb":"A horror classic that plays in full — free and legal from Internet Archive."},
 {"id":"TheBat1926","title":"The Bat","year":1926,"genre":"Horror","license":"Public domain","file":"TheBat1926_512kb.mp4","sizeMb":318,"quality":"SD","blurb":"A horror classic that plays in full — free and legal from Internet Archive."},
 {"id":"ABucketOfBlood1959","title":"A Bucket of Blood","year":1959,"genre":"Horror","license":"Public domain","file":"A_Bucket_Of_Blood_512kb.mp4","sizeMb":269,"quality":"SD","hdFile":"A_Bucket_Of_Blood.mp4","hdSizeMb":386,"blurb":"A horror classic that plays in full — free and legal from Internet Archive."},
 {"id":"Dementia13withSpanishSubtitles","title":"Dementia 13","year":1963,"genre":"Horror","license":"Public domain","file":"Dementia13_512kb_sub.mp4","sizeMb":207,"quality":"SD","hdFile":"Dementia13_512kb_sub_512kb.mp4","hdSizeMb":346,"blurb":"A horror classic that plays in full — free and legal from Internet Archive."},
 {"id":"cco_attackofthegiantleeches","title":"Attack of the Giant Leeches","year":1959,"genre":"Horror","license":"Public domain","file":"ccoPublicDomainAttack_of_the_Giant_Leeches_512kb.mp4","sizeMb":259,"quality":"SD","hdFile":"ccoPublicDomainAttack_of_the_Giant_Leeches.mp4","hdSizeMb":371,"blurb":"A horror classic that plays in full — free and legal from Internet Archive."},
 {"id":"meet_john_doe","title":"Meet John Doe","year":1941,"genre":"Drama","license":"Public domain","file":"meet_john_doe_512kb.mp4","sizeMb":510,"quality":"SD","hdFile":"meet_john_doe.mp4","hdSizeMb":733,"blurb":"A drama classic that plays in full — free and legal from Internet Archive."},
 {"id":"ScarletStreet","title":"Scarlet Street","year":1945,"genre":"Drama","license":"Public domain","file":"Scarlet_Street_512kb.mp4","sizeMb":421,"quality":"SD","hdFile":"Scarlet_Street.mp4","hdSizeMb":604,"blurb":"A drama classic that plays in full — free and legal from Internet Archive."},
 {"id":"DOA1950","title":"D.O.A.","year":1950,"genre":"Drama","license":"Public domain","file":"DOA (1950).mp4","sizeMb":953,"quality":"SD","blurb":"A drama classic that plays in full — free and legal from Internet Archive."},
 {"id":"TheStranger_0","title":"The Stranger","year":1946,"genre":"Drama","license":"Public domain","file":"The_Stranger_512kb.mp4","sizeMb":378,"quality":"SD","hdFile":"The_Stranger.mp4","hdSizeMb":544,"blurb":"A drama classic that plays in full — free and legal from Internet Archive."},
 {"id":"suddenly","title":"Suddenly","year":1954,"genre":"Drama","license":"Public domain","file":"suddenly_512kb.mp4","sizeMb":315,"quality":"SD","hdFile":"suddenly.mp4","hdSizeMb":450,"blurb":"A drama classic that plays in full — free and legal from Internet Archive."},
 {"id":"kansascityconfidencial","title":"Kansas City Confidential","year":1952,"genre":"Drama","license":"Public domain","file":"kansascityconfidencial_512kb.mp4","sizeMb":409,"quality":"SD","hdFile":"kansascityconfidencial.mp4","hdSizeMb":587,"blurb":"A drama classic that plays in full — free and legal from Internet Archive."},
 {"id":"Detour1945_201808","title":"Detour","year":1945,"genre":"Drama","license":"Public domain","file":"Detour (1945).mp4","sizeMb":401,"quality":"SD","blurb":"A drama classic that plays in full — free and legal from Internet Archive."},
 {"id":"penny_serenade","title":"Penny Serenade","year":1941,"genre":"Drama","license":"Public domain","file":"penny_serenade_512kb.mp4","sizeMb":495,"quality":"SD","hdFile":"penny_serenade.mp4","hdSizeMb":710,"blurb":"A drama classic that plays in full — free and legal from Internet Archive."},
 {"id":"the-lady-vanishes-1938-restored-movie-720p-hd","title":"The Lady Vanishes","year":1938,"genre":"Drama","license":"Public domain","file":"the lady vanishes-1938-restored movie-720p-hd.mp4","sizeMb":523,"quality":"720p","blurb":"A drama classic that plays in full — free and legal from Internet Archive."},
 {"id":"BattleshipPotemkin","title":"Battleship Potemkin","year":1925,"genre":"Drama","license":"Public domain","file":"Battleship_Potemkin_512kb.mp4","sizeMb":303,"quality":"SD","blurb":"A drama classic that plays in full — free and legal from Internet Archive."},
 {"id":"the-hitch-hiker-1953-film-noir","title":"The Hitch-Hiker","year":1953,"genre":"Drama","license":"Public domain","file":"The Hitch-Hiker (1953) [Film Noir].ia.mp4","sizeMb":308,"quality":"SD","blurb":"A drama classic that plays in full — free and legal from Internet Archive."},
 {"id":"TheMostDangerousGame","title":"The Most Dangerous Game","year":1932,"genre":"Action","license":"Public domain","file":"TheMostDangerousGame_512kb.mp4","sizeMb":260,"quality":"SD","hdFile":"TheMostDangerousGame.mp4","hdSizeMb":373,"blurb":"A action classic that plays in full — free and legal from Internet Archive."},
 {"id":"BloodontheSun","title":"Blood on the Sun","year":1945,"genre":"Action","license":"Public domain","file":"BloodontheSun_512kb.mp4","sizeMb":389,"quality":"SD","hdFile":"BloodontheSun.mp4","hdSizeMb":557,"blurb":"A action classic that plays in full — free and legal from Internet Archive."},
 {"id":"JungleBook","title":"Jungle Book","year":1942,"genre":"Adventure","license":"Public domain","file":"Jungle_Book_512kb.mp4","sizeMb":435,"quality":"SD","hdFile":"Jungle_Book.mp4","hdSizeMb":625,"blurb":"A adventure classic that plays in full — free and legal from Internet Archive."},
 {"id":"lost_world","title":"The Lost World","year":1925,"genre":"Adventure","license":"Public domain","file":"lost_world_512kb.mp4","sizeMb":283,"quality":"SD","hdFile":"lost_world.mp4","hdSizeMb":405,"blurb":"A adventure classic that plays in full — free and legal from Internet Archive."},
 {"id":"tarzans_revenge","title":"Tarzan's Revenge","year":1938,"genre":"Adventure","license":"Public domain","file":"tarzans_revenge_512kb.mp4","sizeMb":291,"quality":"SD","hdFile":"tarzans_revenge.mp4","hdSizeMb":416,"blurb":"A adventure classic that plays in full — free and legal from Internet Archive."},
 {"id":"the-mark-of-zorro","title":"The Mark of Zorro","year":1920,"genre":"Adventure","license":"Public domain","file":"The Mark Of Zorro.mp4","sizeMb":637,"quality":"SD","blurb":"A adventure classic that plays in full — free and legal from Internet Archive."},
 {"id":"TheBlackPirate1926DouglasFairbanksSRAndy","title":"The Black Pirate","year":1926,"genre":"Adventure","license":"Public domain","file":"TheBlackPirate1926DouglasFairbanksSRAndy_512kb.mp4","sizeMb":344,"quality":"SD","hdFile":"TheBlackPirate1926DouglasFairbanksSRAndy.mp4","hdSizeMb":493,"blurb":"A adventure classic that plays in full — free and legal from Internet Archive."},
 {"id":"mclintok_widescreen","title":"McLintock!","year":1963,"genre":"Western","license":"Public domain","file":"McLintock_512kb.mp4","sizeMb":525,"quality":"SD","hdFile":"McLintock.mp4","hdSizeMb":1481,"blurb":"A western classic that plays in full — free and legal from Internet Archive."},
 {"id":"angel_and_the_badman","title":"Angel and the Badman","year":1947,"genre":"Western","license":"Public domain","file":"angel_and_the_badman_512kb.mp4","sizeMb":415,"quality":"SD","hdFile":"angel_and_the_badman.mp4","hdSizeMb":594,"blurb":"A western classic that plays in full — free and legal from Internet Archive."},
 {"id":"RidersofDestiny_","title":"Riders of Destiny","year":1933,"genre":"Western","license":"Public domain","file":"RidersofDestiny_512kb.mp4","sizeMb":219,"quality":"SD","hdFile":"RidersofDestiny.mp4","hdSizeMb":314,"blurb":"A western classic that plays in full — free and legal from Internet Archive."},
 {"id":"AbileneTown","title":"Abilene Town","year":1946,"genre":"Western","license":"Public domain","file":"AbileneTown_512kb.mp4","sizeMb":371,"quality":"SD","hdFile":"AbileneTown.mp4","hdSizeMb":533,"blurb":"A western classic that plays in full — free and legal from Internet Archive."},
 {"id":"ParadiseCanyon","title":"Paradise Canyon","year":1935,"genre":"Western","license":"Public domain","file":"ParadiseCanyon_512kb.mp4","sizeMb":221,"quality":"SD","hdFile":"ParadiseCanyon.mp4","hdSizeMb":315,"blurb":"A western classic that plays in full — free and legal from Internet Archive."},
 {"id":"Killers_from_space","title":"Killers from Space","year":1954,"genre":"Sci-Fi","license":"Public domain","file":"Killers_from_space_512kb.mp4","sizeMb":294,"quality":"SD","hdFile":"Killers_from_space.mp4","hdSizeMb":422,"blurb":"A sci-fi classic that plays in full — free and legal from Internet Archive."},
 {"id":"Metropolis1927EnglishVersion","title":"Metropolis","year":1927,"genre":"Sci-Fi","license":"Public domain","file":"Metropolis_1927_English_Version.mp4","sizeMb":703,"quality":"SD","blurb":"A sci-fi classic that plays in full — free and legal from Internet Archive."},
 {"id":"plan-9-from-outer-space","title":"Plan 9 from Outer Space","year":1959,"genre":"Sci-Fi","license":"Public domain","file":"plan-9-from-outer-space.mp4","sizeMb":433,"quality":"SD","blurb":"A sci-fi classic that plays in full — free and legal from Internet Archive."},
 {"id":"TeenagersFromOuterSpace","title":"Teenagers from Outer Space","year":1959,"genre":"Sci-Fi","license":"Public domain","file":"TeenagersFromOuterSpace_512kb.mp4","sizeMb":356,"quality":"SD","hdFile":"TeenagersFromOuterSpace.mp4","hdSizeMb":510,"blurb":"A sci-fi classic that plays in full — free and legal from Internet Archive."},
 {"id":"FirstSpaceshipOnVenusMPEG","title":"First Spaceship on Venus","year":1960,"genre":"Sci-Fi","license":"Public domain","file":"First_Spaceship_On_Venus_512kb.mp4","sizeMb":327,"quality":"SD","hdFile":"First_Spaceship_On_Venus.mp4","hdSizeMb":468,"blurb":"A sci-fi classic that plays in full — free and legal from Internet Archive."},
 {"id":"VoyagetothePlanetofPrehistoricWomen","title":"Voyage to the Planet of Prehistoric Women","year":1968,"genre":"Sci-Fi","license":"Public domain","file":"VoyagetothePlanetofPrehistoricWomen_512kb.mp4","sizeMb":331,"quality":"SD","hdFile":"VoyagetothePlanetofPrehistoricWomen.mp4","hdSizeMb":474,"blurb":"A sci-fi classic that plays in full — free and legal from Internet Archive."},
 {"id":"Tears-of-Steel","title":"Tears of Steel","year":2012,"genre":"Sci-Fi","license":"Creative Commons BY 3.0","file":"tears_of_steel_720p.mp4","sizeMb":73,"quality":"720p","hdFile":"tears_of_steel_1080p.mp4","hdSizeMb":73,"blurb":"A sci-fi classic that plays in full — free and legal from Internet Archive."},
 {"id":"utopia","title":"Utopia","year":1951,"genre":"Comedy","license":"Public domain","file":"Utopia.mp4","sizeMb":563,"quality":"SD","blurb":"A comedy classic that plays in full — free and legal from Internet Archive."},
 {"id":"The_Pied_Piper_of_Hamelin","title":"The Pied Piper of Hamelin","year":1957,"genre":"Musical","license":"Public domain","file":"pied_512kb.mp4","sizeMb":101,"quality":"SD","blurb":"A musical classic that plays in full — free and legal from Internet Archive.","hdFile":"pied.mp4","hdSizeMb":544},
 {"id":"abraham_lincoln","title":"Abraham Lincoln","year":1930,"genre":"Drama","license":"Public domain","file":"abraham_lincoln_512kb.mp4","sizeMb":369,"quality":"SD","blurb":"A drama classic that plays in full — free and legal from Internet Archive.","hdFile":"abraham_lincoln.mp4","hdSizeMb":529},
 {"id":"dressed_to_kill","title":"Dressed To Kill","year":1946,"genre":"Noir","license":"Public domain","file":"dressed_to_kill_512kb.mp4","sizeMb":312,"quality":"SD","blurb":"A noir classic that plays in full — free and legal from Internet Archive.","hdFile":"dressed_to_kill.mp4","hdSizeMb":447},
 {"id":"20000LeaguesUndertheSea","title":"20,000 Leagues Under the Sea","year":1916,"genre":"Drama","license":"Public domain","file":"20000_Leagues_Under_the_Sea_512kb.mp4","sizeMb":430,"quality":"SD","blurb":"A drama classic that plays in full — free and legal from Internet Archive."},
 {"id":"House_On_Haunted_Hill.avi","title":"The House On Haunted Hill","year":1959,"genre":"Horror","license":"Public domain","file":"The_House_on_Haunted_Hill_512kb.mp4","sizeMb":325,"quality":"SD","blurb":"A horror classic that plays in full — free and legal from Internet Archive.","hdFile":"The_House_on_Haunted_Hill.mp4","hdSizeMb":466},
 {"id":"royal_wedding","title":"Royal Wedding","year":1951,"genre":"Comedy","license":"Public domain","file":"royal_wedding_512kb.mp4","sizeMb":397,"quality":"SD","blurb":"A comedy classic that plays in full — free and legal from Internet Archive.","hdFile":"royal_wedding.mp4","hdSizeMb":573},
 {"id":"AsYouLikeIt1936","title":"As You Like It","year":1936,"genre":"Comedy","license":"Public domain","file":"AsYouLikeIt_512kb.mp4","sizeMb":441,"quality":"SD","blurb":"A comedy classic that plays in full — free and legal from Internet Archive.","hdFile":"AsYouLikeIt.mp4","hdSizeMb":602},
 {"id":"TheFlyingDeuces","title":"The Flying Deuces","year":1939,"genre":"Comedy","license":"Public domain","file":"The_Flying_Deuces_512kb.mp4","sizeMb":296,"quality":"SD","blurb":"A comedy classic that plays in full — free and legal from Internet Archive.","hdFile":"The_Flying_Deuces.mp4","hdSizeMb":425},
 {"id":"CC_1916_10_02_ThePawnshop","title":"Charlie Chaplin's \" The Pawnshop\"","year":1916,"genre":"Comedy","license":"Public domain","file":"CC_1916_10_02_ThePawnshop_512kb.mp4","sizeMb":89,"quality":"SD","blurb":"A comedy classic that plays in full — free and legal from Internet Archive."},
 {"id":"little_princess","title":"Little Princess, The","year":1939,"genre":"Drama","license":"Public domain","file":"little_princess_512kb.mp4","sizeMb":405,"quality":"SD","blurb":"A drama classic that plays in full — free and legal from Internet Archive.","hdFile":"little_princess.mp4","hdSizeMb":581},
 {"id":"impact","title":"Impact","year":1949,"genre":"Drama","license":"Public domain","file":"impact_512kb.mp4","sizeMb":479,"quality":"SD","blurb":"A drama classic that plays in full — free and legal from Internet Archive.","hdFile":"impact.mp4","hdSizeMb":686},
 {"id":"Cyrano_DeBergerac","title":"Cyrano De Bergerac","year":1950,"genre":"Drama","license":"Public domain","file":"Cyrano_De_Bergerac_512kb.mp4","sizeMb":490,"quality":"SD","blurb":"A drama classic that plays in full — free and legal from Internet Archive.","hdFile":"Cyrano_De_Bergerac.mp4","hdSizeMb":704},
 {"id":"last_woman_on_earth1960","title":"Last Woman On Earth","year":1960,"genre":"Sci-Fi","license":"Public domain","file":"last_woman_on_earth1960_512kb.mp4","sizeMb":304,"quality":"SD","blurb":"A sci-fi classic that plays in full — free and legal from Internet Archive.","hdFile":"last_woman_on_earth1960.mp4","hdSizeMb":449},
 {"id":"tarzan_and_the_green_goddess","title":"Tarzan and the Green Goddess","year":1938,"genre":"Action","license":"Public domain","file":"tarzan_and_the_green_goddess_512kb.mp4","sizeMb":294,"quality":"SD","blurb":"A action classic that plays in full — free and legal from Internet Archive.","hdFile":"tarzan_and_the_green_goddess.mp4","hdSizeMb":421},
 {"id":"Quicksand_clear","title":"Quicksand","year":1950,"genre":"Noir","license":"Public domain","file":"Quicksand.mp4","sizeMb":494,"quality":"SD","blurb":"A noir classic that plays in full — free and legal from Internet Archive."},
 {"id":"Teaserama","title":"Teaserama","year":1955,"genre":"Comedy","license":"Public domain","file":"Teaserama_512kb.mp4","sizeMb":324,"quality":"SD","blurb":"A comedy classic that plays in full — free and legal from Internet Archive.","hdFile":"Teaserama.mp4","hdSizeMb":707},
 {"id":"shame_","title":"Shame","year":1962,"genre":"Drama","license":"Public domain","file":"Shame_512kb.mp4","sizeMb":348,"quality":"SD","blurb":"A drama classic that plays in full — free and legal from Internet Archive.","hdFile":"Shame.mp4","hdSizeMb":512},
 {"id":"secret_weapon","title":"Sherlock Holmes and the Secret Weapon","year":1943,"genre":"Noir","license":"Public domain","file":"secret_weapon_ipod_512kb.mp4","sizeMb":291,"quality":"SD","blurb":"A noir classic that plays in full — free and legal from Internet Archive.","hdFile":"sherlock_holmes_and_the_secret_weapon.mp4","hdSizeMb":425},
 {"id":"Nosferatu_most_complete_version_93_mins.","title":"Nosferatu, eine Symphonie des Grauens (A Symphony of Horror)","year":1922,"genre":"Horror","license":"Public domain","file":"Nosferatu_1922_Symphony_of_Horror_512kb.mp4","sizeMb":395,"quality":"SD","blurb":"A horror classic that plays in full — free and legal from Internet Archive."},
 {"id":"Five_Minutes_To_Live.avi","title":"Five Minutes To Live","year":1961,"genre":"Action","license":"Public domain","file":"Five_Minutes_to_Live_512kb.mp4","sizeMb":324,"quality":"SD","blurb":"A action classic that plays in full — free and legal from Internet Archive.","hdFile":"Five_Minutes_to_Live.mp4","hdSizeMb":464},
 {"id":"TheGhoul","title":"The Ghoul","year":1933,"genre":"Horror","license":"Public domain","file":"TheGhoul_1933_512kb.mp4","sizeMb":299,"quality":"SD","blurb":"A horror classic that plays in full — free and legal from Internet Archive.","hdFile":"TheGhoul_1933.mp4","hdSizeMb":429},
 {"id":"CC_1916_09_04_TheCount","title":"Charlie Chaplin's \"The Count\"","year":1916,"genre":"Comedy","license":"Public domain","file":"CC_1916_09_04_TheCount_512kb.mp4","sizeMb":88,"quality":"SD","blurb":"A comedy classic that plays in full — free and legal from Internet Archive."},
 {"id":"iron_mask","title":"The Iron Mask","year":1929,"genre":"Action","license":"Public domain","file":"iron_mask_256kb.mp4","sizeMb":123,"quality":"SD","blurb":"A action classic that plays in full — free and legal from Internet Archive.","hdFile":"iron_mask.mp4","hdSizeMb":452},
 {"id":"ChildBride","title":"Child Bride","year":1938,"genre":"Drama","license":"Public domain","file":"Child_Bride_512kb.mp4","sizeMb":270,"quality":"SD","blurb":"A drama classic that plays in full — free and legal from Internet Archive.","hdFile":"Child_Bride.mp4","hdSizeMb":388},
 {"id":"amazing_adventure","title":"The Amazing Adventure","year":1936,"genre":"Comedy","license":"Public domain","file":"amazing_adventuarchive_512kb.mp4","sizeMb":270,"quality":"SD","blurb":"A comedy classic that plays in full — free and legal from Internet Archive.","hdFile":"amazing_adventuarchive.mp4","hdSizeMb":387},
 {"id":"mr_robinson_crusoe","title":"Mr. Robinson Crusoe","year":1932,"genre":"Comedy","license":"Public domain","file":"video_512kb.mp4","sizeMb":306,"quality":"SD","blurb":"A comedy classic that plays in full — free and legal from Internet Archive.","hdFile":"mr._robinson_crusoe.mp4","hdSizeMb":859},
 {"id":"OnlytheValaint","title":"Only the Valiant","year":1951,"genre":"Western","license":"Public domain","file":"OnlytheValaint_512kb.mp4","sizeMb":456,"quality":"SD","blurb":"A western classic that plays in full — free and legal from Internet Archive.","hdFile":"OnlytheValaint.mp4","hdSizeMb":655},
 {"id":"Santa_Fe_Trail_movie","title":"Santa Fe Trail","year":1940,"genre":"Western","license":"Public domain","file":"Santa_Fe_Trail_512kb.mp4","sizeMb":478,"quality":"SD","blurb":"A western classic that plays in full — free and legal from Internet Archive.","hdFile":"Santa_Fe_Trail.mp4","hdSizeMb":684},
 {"id":"Hitchcock_Secret_Agent","title":"Secret Agent","year":1936,"genre":"Drama","license":"Public domain","file":"Secret_Agent_512kb.mp4","sizeMb":374,"quality":"SD","blurb":"A drama classic that plays in full — free and legal from Internet Archive.","hdFile":"Secret_Agent.mp4","hdSizeMb":1067},
 {"id":"QuevivaMexico","title":"Que Viva Mexico","year":1931,"genre":"Drama","license":"Public domain","file":"Que.viva.Mexico_512kb.mp4","sizeMb":369,"quality":"SD","blurb":"A drama classic that plays in full — free and legal from Internet Archive."},
 {"id":"Great_Guy.avi","title":"Great Guy","year":1936,"genre":"Noir","license":"Public domain","file":"Great_Guy_512kb.mp4","sizeMb":288,"quality":"SD","blurb":"A noir classic that plays in full — free and legal from Internet Archive.","hdFile":"Great_Guy.mp4","hdSizeMb":413},
 {"id":"CC_1916_05_15_TheFloorwalker","title":"Charlie Chaplin's \"The Floorwalker\"","year":1916,"genre":"Comedy","license":"Public domain","file":"CC_1916_05_15_TheFloorwalker_512kb.mp4","sizeMb":85,"quality":"SD","blurb":"A comedy classic that plays in full — free and legal from Internet Archive."},
 {"id":"WarOfTheWildcats-JohnWayne1943","title":"War of the Wildcats - John Wayne (1943)","year":1943,"genre":"Western","license":"Public domain","file":"JohnWayne-WarOfTheWildcats1943_512kb.mp4","sizeMb":426,"quality":"SD","blurb":"A western classic that plays in full — free and legal from Internet Archive.","hdFile":"JohnWayne-WarOfTheWildcats1943.mp4","hdSizeMb":609},
 {"id":"Inner_Sanctum_movie","title":"Inner Sanctum","year":1948,"genre":"Noir","license":"Public domain","file":"Inner_Sanctum_512kb.mp4","sizeMb":270,"quality":"SD","blurb":"A noir classic that plays in full — free and legal from Internet Archive.","hdFile":"Inner_Sanctum.mp4","hdSizeMb":387},
 {"id":"JailBait","title":"Jail Bait","year":1954,"genre":"Noir","license":"Public domain","file":"JailBait_512kb.mp4","sizeMb":308,"quality":"SD","blurb":"A noir classic that plays in full — free and legal from Internet Archive.","hdFile":"JailBait.mp4","hdSizeMb":536},
 {"id":"CC_1916_12_04_TheRink","title":"Charlie Chaplin's \"The Rink\"","year":1916,"genre":"Comedy","license":"Public domain","file":"CC_1916_12_04_TheRink_512kb.mp4","sizeMb":85,"quality":"SD","blurb":"A comedy classic that plays in full — free and legal from Internet Archive."},
 {"id":"westofhotdog","title":"West of Hot Dog","year":1924,"genre":"Comedy","license":"Public domain","file":"WestOfHotDog_512kb.mp4","sizeMb":133,"quality":"SD","blurb":"A comedy classic that plays in full — free and legal from Internet Archive.","hdFile":"WestOfHotDog.mp4","hdSizeMb":723},
 {"id":"AfricaScreams","title":"Africa Screams","year":1949,"genre":"Comedy","license":"Public domain","file":"Africa_Screams_512kb.mp4","sizeMb":344,"quality":"SD","blurb":"A comedy classic that plays in full — free and legal from Internet Archive.","hdFile":"Africa_Screams.mp4","hdSizeMb":492},
 {"id":"Haxan_tinted_and_subtitled","title":"Haxan","year":1922,"genre":"Horror","license":"Public domain","file":"Haxan_512kb.mp4","sizeMb":457,"quality":"SD","blurb":"A horror classic that plays in full — free and legal from Internet Archive."},
 {"id":"texas_terror_1935","title":"Texas Terror","year":1935,"genre":"Drama","license":"Public domain","file":"texas_terror_1935_512kb.mp4","sizeMb":225,"quality":"SD","blurb":"A drama classic that plays in full — free and legal from Internet Archive.","hdFile":"texas_terror_1935.mp4","hdSizeMb":323},
 {"id":"cco_swordoflancelot","title":"Sword of Lancelot","year":1963,"genre":"Drama","license":"Public domain","file":"ccoPublicDomainSword_of_Lancelot_512kb.mp4","sizeMb":509,"quality":"SD","blurb":"A drama classic that plays in full — free and legal from Internet Archive.","hdFile":"ccoPublicDomainSword_of_Lancelot.mp4","hdSizeMb":728},
 {"id":"CaptainKidd_","title":"Captain Kidd","year":1945,"genre":"Action","license":"Public domain","file":"CaptainKidd_512kb.mp4","sizeMb":386,"quality":"SD","blurb":"A action classic that plays in full — free and legal from Internet Archive.","hdFile":"CaptainKidd.mp4","hdSizeMb":554},
 {"id":"the_big_show","title":"Big Show, The","year":1936,"genre":"Drama","license":"Public domain","file":"the_big_show_512kb.mp4","sizeMb":231,"quality":"SD","blurb":"A drama classic that plays in full — free and legal from Internet Archive.","hdFile":"the_big_show.mp4","hdSizeMb":332},
 {"id":"markofzorro-1920","title":"Mark of Zorro","year":1920,"genre":"Western","license":"Public domain","file":"markofzorro_512kb.mp4","sizeMb":324,"quality":"SD","blurb":"A western classic that plays in full — free and legal from Internet Archive.","hdFile":"markofzorro.mp4","hdSizeMb":465},
 {"id":"Horror_Hotel","title":"City of the Dead/Horror Hotel","year":1960,"genre":"Horror","license":"Public domain","file":"Horror_Hotel_512kb.mp4","sizeMb":331,"quality":"SD","blurb":"A horror classic that plays in full — free and legal from Internet Archive.","hdFile":"Horror_Hotel.mp4","hdSizeMb":474},
 {"id":"Kilimanjaro","title":"The Snows of Kilimanjaro","year":1952,"genre":"Action","license":"Public domain","file":"The_Snows_of_Kilimanjaro_512kb.mp4","sizeMb":489,"quality":"SD","blurb":"A action classic that plays in full — free and legal from Internet Archive.","hdFile":"The_Snows_of_Kilimanjaro.mp4","hdSizeMb":705},
 {"id":"angel_on_my_shoulder","title":"Angel on My Shoulder","year":1946,"genre":"Comedy","license":"Public domain","file":"angel_on_my_shoulder_512kb.mp4","sizeMb":442,"quality":"SD","blurb":"A comedy classic that plays in full — free and legal from Internet Archive.","hdFile":"angel_on_my_shoulder.mp4","hdSizeMb":633},
 {"id":"disorder_in_the_court","title":"Disorder in the Court","year":1936,"genre":"Comedy","license":"Public domain","file":"disorder_in_the_court_512kb.mp4","sizeMb":73,"quality":"SD","blurb":"A comedy classic that plays in full — free and legal from Internet Archive.","hdFile":"disorder_in_the_court.mp4","hdSizeMb":104},
 {"id":"Intolerance","title":"Intolerance","year":1916,"genre":"Drama","license":"Public domain","file":"Intolerance_512kb.mp4","sizeMb":680,"quality":"SD","blurb":"A drama classic that plays in full — free and legal from Internet Archive."},
 {"id":"Martha_Ivers_movie","title":"Strange Love of Martha Ivers","year":1946,"genre":"Noir","license":"Public domain","file":"Strange_Love_Martha_Ivers_512kb.mp4","sizeMb":505,"quality":"SD","blurb":"A noir classic that plays in full — free and legal from Internet Archive.","hdFile":"Strange_Love_Martha_Ivers.mp4","hdSizeMb":725},
 {"id":"BeauIdeal","title":"Beau Ideal","year":1931,"genre":"Action","license":"Public domain","file":"BeauIdeal_512kb.mp4","sizeMb":379,"quality":"SD","blurb":"A action classic that plays in full — free and legal from Internet Archive.","hdFile":"BeauIdeal.mp4","hdSizeMb":492},
 {"id":"Please_Murder_Me_movie","title":"Please Murder Me","year":1956,"genre":"Noir","license":"Public domain","file":"Please_Murder_Me_512kb.mp4","sizeMb":318,"quality":"SD","blurb":"A noir classic that plays in full — free and legal from Internet Archive.","hdFile":"Please_Murder_Me.mp4","hdSizeMb":467},
 {"id":"AtWarWithTheArmy","title":"At War with the Army","year":1950,"genre":"Comedy","license":"Public domain","file":"AtWarWithTheArmy_512kb.mp4","sizeMb":394,"quality":"SD","blurb":"A comedy classic that plays in full — free and legal from Internet Archive.","hdFile":"AtWarWithTheArmy.mp4","hdSizeMb":565},
 {"id":"Saint_Louis_Bank_Robbery","title":"The Saint Louis Bank Robbery","year":1959,"genre":"Drama","license":"Public domain","file":"Saint_Louis_Bank_Robbery_512kb.mp4","sizeMb":384,"quality":"SD","blurb":"A drama classic that plays in full — free and legal from Internet Archive.","hdFile":"Saint_Louis_Bank_Robbery.mp4","hdSizeMb":555},
 {"id":"private_snuffy_smith","title":"Private Snuffy Smith","year":1942,"genre":"Comedy","license":"Public domain","file":"private_snuffy_smith_512kb.mp4","sizeMb":287,"quality":"SD","blurb":"A comedy classic that plays in full — free and legal from Internet Archive.","hdFile":"private_snuffy_smith.mp4","hdSizeMb":411},
 {"id":"sing_a_song_of_six_pants","title":"Sing A Song of Six Pants","year":1947,"genre":"Comedy","license":"Public domain","file":"sing_a_song_of_six_pants_512kb.mp4","sizeMb":74,"quality":"SD","blurb":"A comedy classic that plays in full — free and legal from Internet Archive.","hdFile":"sing_a_song_of_six_pants.mp4","hdSizeMb":106},
 {"id":"SagebrushTrail","title":"Sagebrush Trail","year":1933,"genre":"Western","license":"Public domain","file":"SagebrushTrail_512kb.mp4","sizeMb":233,"quality":"SD","blurb":"A western classic that plays in full — free and legal from Internet Archive.","hdFile":"SagebrushTrail.mp4","hdSizeMb":333},
 {"id":"rock_rock_rock","title":"Rock, Rock, Rock","year":1956,"genre":"Musical","license":"Public domain","file":"Rock_Rock_Rock.mp4","sizeMb":534,"quality":"SD","blurb":"A musical classic that plays in full — free and legal from Internet Archive."},
 {"id":"brideless_groom","title":"Brideless Groom","year":1947,"genre":"Comedy","license":"Public domain","file":"brideless_groom_512kb.mp4","sizeMb":73,"quality":"SD","blurb":"A comedy classic that plays in full — free and legal from Internet Archive.","hdFile":"brideless_groom.mp4","hdSizeMb":104},
 {"id":"slave_in_bondage","title":"Slaves in Bondage","year":1937,"genre":"Drama","license":"Public domain","file":"slaves_in_bondage_512kb.mp4","sizeMb":302,"quality":"SD","blurb":"A drama classic that plays in full — free and legal from Internet Archive.","hdFile":"slaves_in_bondage.mp4","hdSizeMb":849},
 {"id":"They_Made_Me_A_Criminal_1939","title":"They Made Me a Criminal","year":1939,"genre":"Noir","license":"Public domain","file":"they_made_me_a_criminal_1939_512kb.mp4","sizeMb":398,"quality":"SD","blurb":"A noir classic that plays in full — free and legal from Internet Archive.","hdFile":"they_made_me_a_criminal_1939.mp4","hdSizeMb":571},
 {"id":"Scrooge_1935","title":"Scrooge","year":1935,"genre":"Drama","license":"Public domain","file":"Scrooge_1935_512kb.mp4","sizeMb":338,"quality":"SD","blurb":"A drama classic that plays in full — free and legal from Internet Archive.","hdFile":"Scrooge_1935.mp4","hdSizeMb":485},
 {"id":"the_gorilla","title":"Gorilla, The","year":1939,"genre":"Drama","license":"Public domain","file":"the_gorilla_512kb.mp4","sizeMb":288,"quality":"SD","blurb":"A drama classic that plays in full — free and legal from Internet Archive.","hdFile":"the_gorilla.mp4","hdSizeMb":412},
 {"id":"BehindGreenLights_high_Q_mp4","title":"Behind Green Lights","year":1946,"genre":"Noir","license":"Public domain","file":"Behind_Green_Lights.mp4","sizeMb":384,"quality":"SD","blurb":"A noir classic that plays in full — free and legal from Internet Archive."},
 {"id":"cco_jackandthebeanstalk","title":"Jack and the Beanstalk","year":1952,"genre":"Comedy","license":"Public domain","file":"ccoPublicDomainJack_and_the_Beanstalk_512kb.mp4","sizeMb":356,"quality":"SD","blurb":"A comedy classic that plays in full — free and legal from Internet Archive.","hdFile":"ccoPublicDomainJack_and_the_Beanstalk.mp4","hdSizeMb":509},
 {"id":"CC_1916_08_07_One_A_M","title":"Charlie Chaplin's \"One A.M.\"","year":1916,"genre":"Comedy","license":"Public domain","file":"CC_1916_08_07_One_A_M_512kb.mp4","sizeMb":73,"quality":"SD","blurb":"A comedy classic that plays in full — free and legal from Internet Archive."},
 {"id":"YoungandInnocentTheGirlWasYoung","title":"Young and Innocent (The Girl Was Young)","year":1937,"genre":"Noir","license":"Public domain","file":"Young_and_Innocent_512kb.mp4","sizeMb":358,"quality":"SD","blurb":"A noir classic that plays in full — free and legal from Internet Archive.","hdFile":"Young_and_Innocent.mp4","hdSizeMb":513},
 {"id":"Assignment_Outer_Space","title":"Assignment Outer Space","year":1960,"genre":"Sci-Fi","license":"Public domain","file":"Assignment_Outer_Space_512kb.mp4","sizeMb":317,"quality":"SD","blurb":"A sci-fi classic that plays in full — free and legal from Internet Archive.","hdFile":"Assignment_Outer_Space.mp4","hdSizeMb":453},
 {"id":"girl_o_my_dreams","title":"Girl o' My Dreams","year":1934,"genre":"Comedy","license":"Public domain","file":"girl_o_my_dreams_512kb.mp4","sizeMb":274,"quality":"SD","blurb":"A comedy classic that plays in full — free and legal from Internet Archive.","hdFile":"girl_o_my_dreams.mp4","hdSizeMb":392},
 {"id":"dishonored_lady","title":"Dishonored Lady","year":1947,"genre":"Noir","license":"Public domain","file":"dishonored_lady_512kb.mp4","sizeMb":366,"quality":"SD","blurb":"A noir classic that plays in full — free and legal from Internet Archive.","hdFile":"dishonored_lady.mp4","hdSizeMb":524},
 {"id":"TheLuckyTexan","title":"The Lucky Texan","year":1934,"genre":"Western","license":"Public domain","file":"TheLuckyTexan_512kb.mp4","sizeMb":237,"quality":"SD","blurb":"A western classic that plays in full — free and legal from Internet Archive.","hdFile":"TheLuckyTexan.mp4","hdSizeMb":339},
 {"id":"The_General_Buster_Keaton","title":"The General (complete & clearer) (1926)","year":1926,"genre":"Comedy","license":"Public domain","file":"The_General_512kb.mp4","sizeMb":303,"quality":"SD","blurb":"A comedy classic that plays in full — free and legal from Internet Archive.","hdFile":"The_General.mp4","hdSizeMb":412},
 {"id":"cco__HerculesandtheCaptiveWomen","title":"Hercules and the Captive Women","year":1961,"genre":"Drama","license":"Public domain","file":"cco_herculesandthecaptivewomen_512kb.mp4","sizeMb":410,"quality":"SD","blurb":"A drama classic that plays in full — free and legal from Internet Archive.","hdFile":"cco_herculesandthecaptivewomen.mp4","hdSizeMb":588},
 {"id":"ThePhantomCreeps","title":"The Phantom Creeps","year":1939,"genre":"Sci-Fi","license":"Public domain","file":"ThePhantomCreeps_512kb.mp4","sizeMb":341,"quality":"SD","blurb":"A sci-fi classic that plays in full — free and legal from Internet Archive.","hdFile":"ThePhantomCreeps.mp4","hdSizeMb":489},
 {"id":"west_of_the_divide","title":"West of the Divide","year":1934,"genre":"Western","license":"Public domain","file":"west_of_the_divide_512kb.mp4","sizeMb":233,"quality":"SD","blurb":"A western classic that plays in full — free and legal from Internet Archive.","hdFile":"west_of_the_divide.mp4","hdSizeMb":333},
 {"id":"ChelovekskinoapparatomManWithAMovieCamera","title":"Chelovek s kinoapparatom (Man With A Movie Camera)","year":1929,"genre":"Drama","license":"Public domain","file":"Chelovek_s_kino-apparatom_512kb.mp4","sizeMb":258,"quality":"SD","blurb":"A drama classic that plays in full — free and legal from Internet Archive."},
 {"id":"He_Walked_By_Night.avi","title":"He Walked By Night","year":1948,"genre":"Noir","license":"Public domain","file":"He_Walked_By_Night_512kb.mp4","sizeMb":343,"quality":"SD","blurb":"A noir classic that plays in full — free and legal from Internet Archive.","hdFile":"He_Walked_By_Night.mp4","hdSizeMb":492},
 {"id":"AStarIsBorn","title":"A Star Is Born","year":1937,"genre":"Drama","license":"Public domain","file":"AStarIsBorn_512kb.mp4","sizeMb":483,"quality":"SD","blurb":"A drama classic that plays in full — free and legal from Internet Archive.","hdFile":"AStarIsBorn.mp4","hdSizeMb":692},
 {"id":"Nosferatu_DVD_quality","title":"Nosferatu_DVD_quality","year":1922,"genre":"Horror","license":"Public domain","file":"nosferatu-5of5_512kb.mp4","sizeMb":22,"quality":"SD","blurb":"A horror classic that plays in full — free and legal from Internet Archive.","hdFile":"nosferatu-4of5_512kb.mp4","hdSizeMb":86},
 {"id":"Winds_of_the_Wasteland","title":"Winds of the Wasteland","year":1936,"genre":"Western","license":"Public domain","file":"Winds_of_the_Wasteland_512kb.mp4","sizeMb":243,"quality":"SD","blurb":"A western classic that plays in full — free and legal from Internet Archive.","hdFile":"Winds_of_the_Wasteland.mp4","hdSizeMb":347},
 {"id":"Phantom_Planet","title":"The Phantom Planet","year":1961,"genre":"Sci-Fi","license":"Public domain","file":"The_Phantom_Planet_512kb.mp4","sizeMb":358,"quality":"SD","blurb":"A sci-fi classic that plays in full — free and legal from Internet Archive.","hdFile":"The_Phantom_Planet.mp4","hdSizeMb":513},
 {"id":"TheRedHouse","title":"The Red House","year":1947,"genre":"Noir","license":"Public domain","file":"The_Red_House_512kb.mp4","sizeMb":436,"quality":"SD","blurb":"A noir classic that plays in full — free and legal from Internet Archive.","hdFile":"The_Red_House.mp4","hdSizeMb":627},
 {"id":"she_gods_of_shark_reef","title":"She Gods of Shark Reef","year":1958,"genre":"Action","license":"Public domain","file":"she_gods_of_shark_reef_512kb.mp4","sizeMb":275,"quality":"SD","blurb":"A action classic that plays in full — free and legal from Internet Archive.","hdFile":"she_gods_of_shark_reef.mp4","hdSizeMb":393},
 {"id":"CC_1917_06_17_TheImmigrant","title":"Charlie Chaplin's \"The Immigrant\"","year":1917,"genre":"Comedy","license":"Public domain","file":"CC_1917_06_17_TheImmigrant_512kb.mp4","sizeMb":87,"quality":"SD","blurb":"A comedy classic that plays in full — free and legal from Internet Archive."},
 {"id":"HouseOnBareMountain","title":"The House On Bare Mountain","year":1962,"genre":"Horror","license":"Public domain","file":"House on Bare Mountain.mp4","sizeMb":553,"quality":"SD","blurb":"A horror classic that plays in full — free and legal from Internet Archive."},
 {"id":"TheMagicSword","title":"The Magic Sword","year":1962,"genre":"Drama","license":"Public domain","file":"TheMagicSword_512kb.mp4","sizeMb":349,"quality":"SD","blurb":"A drama classic that plays in full — free and legal from Internet Archive.","hdFile":"TheMagicSword.mp4","hdSizeMb":501},
 {"id":"TheGhostTrain","title":"The Ghost Train","year":1941,"genre":"Horror","license":"Public domain","file":"TheGhostTrain_512kb.mp4","sizeMb":354,"quality":"SD","blurb":"A horror classic that plays in full — free and legal from Internet Archive.","hdFile":"TheGhostTrain.mp4","hdSizeMb":508},
 {"id":"HerculesUnchained","title":"Hercules Unchained","year":1959,"genre":"Drama","license":"Public domain","file":"Hercules_Unchained_512kb.mp4","sizeMb":420,"quality":"SD","blurb":"A drama classic that plays in full — free and legal from Internet Archive.","hdFile":"Hercules_Unchained.mp4","hdSizeMb":602},
 {"id":"AtomAgeVampire","title":"Atom Age Vampire","year":1960,"genre":"Horror","license":"Public domain","file":"AtomAgeVampire_512kb.mp4","sizeMb":376,"quality":"SD","blurb":"A horror classic that plays in full — free and legal from Internet Archive.","hdFile":"AtomAgeVampire.mp4","hdSizeMb":539},
 {"id":"TheGoat","title":"The Goat","year":1921,"genre":"Comedy","license":"Public domain","file":"The_Goat_512kb.mp4","sizeMb":100,"quality":"SD","blurb":"A comedy classic that plays in full — free and legal from Internet Archive."},
 {"id":"TarzanoftheApes1918AndyDivx","title":"Tarzan of the Apes","year":1918,"genre":"Drama","license":"Public domain","file":"TarzanoftheApes1918AndyDivx_512kb.mp4","sizeMb":263,"quality":"SD","blurb":"A drama classic that plays in full — free and legal from Internet Archive.","hdFile":"TarzanoftheApes1918AndyDivx.mp4","hdSizeMb":378},
 {"id":"Rifle_Marksmanship_with_M1_Rifle_Part_1","title":"Rifle Marksmanship with the M1 Rifle","year":1942,"genre":"Action","license":"Public domain","file":"Rifle_Marksmanship_with_M1_Rifle_part_2_512kb.mp4","sizeMb":261,"quality":"SD","blurb":"A action classic that plays in full — free and legal from Internet Archive.","hdFile":"Rifle_Marksmanship_with_M1_Rifle_part_1.mp4","hdSizeMb":461},
 {"id":"Hell_Town","title":"Hell Town","year":1937,"genre":"Western","license":"Public domain","file":"Hell_Town_512kb.mp4","sizeMb":241,"quality":"SD","blurb":"A western classic that plays in full — free and legal from Internet Archive.","hdFile":"Hell_Town.mp4","hdSizeMb":345},
 {"id":"road_to_happiness","title":"Road To Happiness","year":1941,"genre":"Drama","license":"Public domain","file":"road_to_happiness_512kb.mp4","sizeMb":323,"quality":"SD","blurb":"A drama classic that plays in full — free and legal from Internet Archive.","hdFile":"road_to_happiness.mp4","hdSizeMb":463},
 {"id":"Bird_of_Paradise_1932","title":"Bird of Paradise","year":1932,"genre":"Action","license":"Public domain","file":"BirdofParadise.mp4","sizeMb":258,"quality":"SD","blurb":"A action classic that plays in full — free and legal from Internet Archive.","hdFile":"BirdofParadise_512kb.mp4","hdSizeMb":351},
 {"id":"2_weeks_to_live","title":"Two Weeks to Live","year":1943,"genre":"Comedy","license":"Public domain","file":"two_weeks_to_live_512kb.mp4","sizeMb":313,"quality":"SD","blurb":"A comedy classic that plays in full — free and legal from Internet Archive.","hdFile":"two_weeks_to_live.mp4","hdSizeMb":706},
 {"id":"TheMemphisBelleAStoryofaFlyingFortress","title":"The Memphis Belle: A Story of a Flying Fortress","year":1944,"genre":"Action","license":"Public domain","file":"Memphis.BelleTheA.Story.Of.A.Flying.Fortress.1944_512kb.mp4","sizeMb":179,"quality":"SD","blurb":"A action classic that plays in full — free and legal from Internet Archive.","hdFile":"Memphis.BelleTheA.Story.Of.A.Flying.Fortress.1944.mp4","hdSizeMb":260},
 {"id":"ZouzouAkaZouZoudecember211934","title":"Zouzou AKA Zou Zou","year":1934,"genre":"Noir","license":"Public domain","file":"Zouzou1934MarcAllgretJosephineBakerEnFranais.mp4","sizeMb":494,"quality":"SD","blurb":"A noir classic that plays in full — free and legal from Internet Archive."},
 {"id":"In_Which_We_Serve","title":"In Which We Serve","year":1942,"genre":"Action","license":"Public domain","file":"In_Which_We_Serve_512kb.mp4","sizeMb":529,"quality":"SD","blurb":"A action classic that plays in full — free and legal from Internet Archive.","hdFile":"In_Which_We_Serve.mp4","hdSizeMb":731},
 {"id":"oliver_twist","title":"Oliver Twist","year":1933,"genre":"Drama","license":"Public domain","file":"oliver_twist_512kb.mp4","sizeMb":309,"quality":"SD","blurb":"A drama classic that plays in full — free and legal from Internet Archive.","hdFile":"oliver_twist.mp4","hdSizeMb":443},
 {"id":"A_Man_Betrayed_movie","title":"A Man Betrayed","year":1936,"genre":"Drama","license":"Public domain","file":"Man_Betrayed_H264.mp4","sizeMb":330,"quality":"SD","blurb":"A drama classic that plays in full — free and legal from Internet Archive."},
 {"id":"rhythm_blues_review","title":"Rhythm and Blues Revue","year":1955,"genre":"Musical","license":"Public domain","file":"rhythm_blues_review_512kb.mp4","sizeMb":311,"quality":"SD","blurb":"A musical classic that plays in full — free and legal from Internet Archive.","hdFile":"rhythm_blues_review.mp4","hdSizeMb":446},
 {"id":"rogues_tavern","title":"Rogue's Tavern","year":1936,"genre":"Horror","license":"Public domain","file":"rogues_tavern_512kb.mp4","sizeMb":302,"quality":"SD","blurb":"A horror classic that plays in full — free and legal from Internet Archive.","hdFile":"rogues_tavern.mp4","hdSizeMb":433},
 {"id":"beneath_the_12-mile_reef","title":"Beneath the 12-Mile Reef","year":1953,"genre":"Drama","license":"Public domain","file":"beneath_the_12-mile_reef_512kb.mp4","sizeMb":439,"quality":"SD","blurb":"A drama classic that plays in full — free and legal from Internet Archive.","hdFile":"beneath_the_12-mile_reef.mp4","hdSizeMb":628},
 {"id":"MushAndMilk","title":"Mush and Milk","year":1933,"genre":"Comedy","license":"Public domain","file":"MushnMilk.mp4","sizeMb":49,"quality":"SD","blurb":"A comedy classic that plays in full — free and legal from Internet Archive.","hdFile":"MushnMilk_512kb.mp4","hdSizeMb":79},
 {"id":"We_Dive_at_Dawn_1943","title":"We Dive at Dawn","year":1943,"genre":"Action","license":"Public domain","file":"We_Dive_at_Dawn_512kb.mp4","sizeMb":405,"quality":"SD","blurb":"A action classic that plays in full — free and legal from Internet Archive.","hdFile":"We_Dive_at_Dawn.mp4","hdSizeMb":580},
 {"id":"last_of_the_mohicans_1920","title":"Last of the Mohicans","year":1920,"genre":"Action","license":"Public domain","file":"last_of_the_mohicans_silent_512kb.mp4","sizeMb":301,"quality":"SD","blurb":"A action classic that plays in full — free and legal from Internet Archive.","hdFile":"last_of_the_mohicans_silent.mp4","hdSizeMb":756},
 {"id":"inner_sanctum","title":"Inner Sanctum","year":1948,"genre":"Drama","license":"Public domain","file":"inner_sanctum_512kb.mp4","sizeMb":251,"quality":"SD","blurb":"A drama classic that plays in full — free and legal from Internet Archive.","hdFile":"inner_sanctum.mp4","hdSizeMb":359},
 {"id":"King_of_the_Zombies","title":"King of the Zombies","year":1941,"genre":"Horror","license":"Public domain","file":"King_of_the_Zombies_512kb.mp4","sizeMb":341,"quality":"SD","blurb":"A horror classic that plays in full — free and legal from Internet Archive.","hdFile":"King_of_the_Zombies.mp4","hdSizeMb":721},
 {"id":"Sabotage_1936","title":"Sabotage","year":1936,"genre":"Noir","license":"Public domain","file":"Sabotage_512kb.mp4","sizeMb":383,"quality":"SD","blurb":"A noir classic that plays in full — free and legal from Internet Archive.","hdFile":"Sabotage.mp4","hdSizeMb":1230},
 {"id":"Hemp_for_victory_1942","title":"Hemp for Victory","year":1942,"genre":"Drama","license":"Public domain","file":"Hemp_for_victory_1942_512kb.mp4","sizeMb":49,"quality":"SD","blurb":"A drama classic that plays in full — free and legal from Internet Archive.","hdFile":"Hemp_for_victory_1942.mp4","hdSizeMb":71},
 {"id":"miss_london_ltd_1943","title":"Miss London Ltd.","year":1943,"genre":"Comedy","license":"Public domain","file":"miss_london_ltd.mp4","sizeMb":1055,"quality":"SD","blurb":"A comedy classic that plays in full — free and legal from Internet Archive."},
 {"id":"till_the_clouds_roll_by","title":"Till The Clouds Roll By","year":1946,"genre":"Musical","license":"Public domain","file":"till_the_clouds_roll_by_512kb.mp4","sizeMb":581,"quality":"SD","blurb":"A musical classic that plays in full — free and legal from Internet Archive.","hdFile":"till_the_clouds_roll_by.mp4","hdSizeMb":844},
 {"id":"TheManFromUtah","title":"The Man from Utah","year":1934,"genre":"Western","license":"Public domain","file":"TheManFromUtah_512kb.mp4","sizeMb":223,"quality":"SD","blurb":"A western classic that plays in full — free and legal from Internet Archive.","hdFile":"TheManFromUtah.mp4","hdSizeMb":322},
 {"id":"GulliversTravels720p_652","title":"Gulliver's Travels [720p]","year":1939,"genre":"Animation","license":"Public domain","file":"GulliversTravels_512kb.mp4","sizeMb":331,"quality":"SD","blurb":"A animation classic that plays in full — free and legal from Internet Archive.","hdFile":"GulliversTravels.mp4","hdSizeMb":476},
 {"id":"Attack_From_Space","title":"Attack From Space","year":1959,"genre":"Sci-Fi","license":"Public domain","file":"Attack_From_Space_512kb.mp4","sizeMb":329,"quality":"SD","blurb":"A sci-fi classic that plays in full — free and legal from Internet Archive.","hdFile":"Attack_From_Space.mp4","hdSizeMb":473},
 {"id":"made_for_each_other_film","title":"Made for Each Other","year":1939,"genre":"Comedy","license":"Public domain","file":"made_for_each_other_512kb.mp4","sizeMb":394,"quality":"SD","blurb":"A comedy classic that plays in full — free and legal from Internet Archive.","hdFile":"made_for_each_other.mp4","hdSizeMb":563},
 {"id":"transatlantic_tunnel","title":"Transatlantic Tunnel","year":1935,"genre":"Sci-Fi","license":"Public domain","file":"trans_atlantic_tunnel_512kb.mp4","sizeMb":381,"quality":"SD","blurb":"A sci-fi classic that plays in full — free and legal from Internet Archive.","hdFile":"trans_atlantic_tunnel.mp4","hdSizeMb":1044},
 {"id":"Lady_X","title":"The Divorce of Lady X","year":1938,"genre":"Comedy","license":"Public domain","file":"The_Divorce_of_Lady_X.mp4","sizeMb":379,"quality":"SD","blurb":"A comedy classic that plays in full — free and legal from Internet Archive."},
 {"id":"Bluebeard","title":"Bluebeard","year":1944,"genre":"Horror","license":"Public domain","file":"Bluebeard_512kb.mp4","sizeMb":308,"quality":"SD","blurb":"A horror classic that plays in full — free and legal from Internet Archive.","hdFile":"Bluebeard.mp4","hdSizeMb":442},
 {"id":"Jamaica_Inn","title":"Jamaica Inn","year":1939,"genre":"Drama","license":"Public domain","file":"JAMAICA_INN_512kb.mp4","sizeMb":430,"quality":"SD","blurb":"A drama classic that plays in full — free and legal from Internet Archive.","hdFile":"JAMAICA_INN.mp4","hdSizeMb":1597},
 {"id":"SonofHerculesTheLandofDarkness","title":"The Sons of Hercules: Land of Darkness","year":1963,"genre":"Drama","license":"Public domain","file":"SonofHerculesTheLandofDarkness_512kb.mp4","sizeMb":350,"quality":"SD","blurb":"A drama classic that plays in full — free and legal from Internet Archive.","hdFile":"SonofHerculesTheLandofDarkness.mp4","hdSizeMb":502},
 {"id":"american_empire","title":"American Empire","year":1942,"genre":"Western","license":"Public domain","file":"american_empire_512kb.mp4","sizeMb":352,"quality":"SD","blurb":"A western classic that plays in full — free and legal from Internet Archive.","hdFile":"american_empire.mp4","hdSizeMb":504},
 {"id":"killer_diller","title":"Killer Diller","year":1948,"genre":"Comedy","license":"Public domain","file":"Killer_Diller_512kb.mp4","sizeMb":311,"quality":"SD","blurb":"A comedy classic that plays in full — free and legal from Internet Archive.","hdFile":"Killer_Diller.mp4","hdSizeMb":894},
 {"id":"border_patrolman","title":"Border Patrolman","year":1936,"genre":"Western","license":"Public domain","file":"border_patrolman_512kb.mp4","sizeMb":257,"quality":"SD","blurb":"A western classic that plays in full — free and legal from Internet Archive.","hdFile":"border_patrolman.mp4","hdSizeMb":368},
 {"id":"Phantom_From_Space","title":"Phantom From Space","year":1953,"genre":"Sci-Fi","license":"Public domain","file":"Phantom_From_Space_512kb.mp4","sizeMb":316,"quality":"SD","blurb":"A sci-fi classic that plays in full — free and legal from Internet Archive.","hdFile":"Phantom_From_Space.mp4","hdSizeMb":452},
 {"id":"BillytheKidReturns","title":"Billy the Kid Returns","year":1938,"genre":"Comedy","license":"Public domain","file":"BillytheKidReturns_512kb.mp4","sizeMb":233,"quality":"SD","blurb":"A comedy classic that plays in full — free and legal from Internet Archive.","hdFile":"BillytheKidReturns.mp4","hdSizeMb":333},
 {"id":"dick_tracy_detctive","title":"Dick Tracy Detective","year":1945,"genre":"Noir","license":"Public domain","file":"dick_tracy_detective_512kb.mp4","sizeMb":266,"quality":"SD","blurb":"A noir classic that plays in full — free and legal from Internet Archive.","hdFile":"dick_tracy_detective.mp4","hdSizeMb":380},
 {"id":"UnknownWorld","title":"Unknown World","year":1951,"genre":"Sci-Fi","license":"Public domain","file":"UnknownWorld_512kb.mp4","sizeMb":322,"quality":"SD","blurb":"A sci-fi classic that plays in full — free and legal from Internet Archive.","hdFile":"UnknownWorld.mp4","hdSizeMb":462},
 {"id":"hot_rod_girl_1956","title":"Hot Rod Girl","year":1956,"genre":"Action","license":"Public domain","file":"hot_rod_girl_512kb.mp4","sizeMb":401,"quality":"SD","blurb":"A action classic that plays in full — free and legal from Internet Archive.","hdFile":"hot_rod_girl.mp4","hdSizeMb":929},
 {"id":"TheChase_","title":"The Chase","year":1946,"genre":"Noir","license":"Public domain","file":"TheChase_512kb.mp4","sizeMb":369,"quality":"SD","blurb":"A noir classic that plays in full — free and legal from Internet Archive.","hdFile":"TheChase.mp4","hdSizeMb":530},
 {"id":"Rocky_Mountain_Mystery_1935","title":"Rocky Mountain Mystery","year":1935,"genre":"Western","license":"Public domain","file":"Rocky_Mountain_Mystery_1935.mp4","sizeMb":408,"quality":"SD","blurb":"A western classic that plays in full — free and legal from Internet Archive."},
 {"id":"phantom_ship","title":"Phantom Ship , The","year":1936,"genre":"Horror","license":"Public domain","file":"phantom_ship_512kb.mp4","sizeMb":267,"quality":"SD","blurb":"A horror classic that plays in full — free and legal from Internet Archive.","hdFile":"phantom_ship.mp4","hdSizeMb":383},
 {"id":"The_Wasp_Women","title":"The Wasp Woman","year":1960,"genre":"Horror","license":"Public domain","file":"The_Wasp_Women_512kb.mp4","sizeMb":316,"quality":"SD","blurb":"A horror classic that plays in full — free and legal from Internet Archive.","hdFile":"The_Wasp_Women.mp4","hdSizeMb":453},
 {"id":"DrJekyllandMrHyde","title":"Dr. Jekyll and Mr. Hyde","year":1920,"genre":"Horror","license":"Public domain","file":"DrJekyllandMrHyde_512kb.mp4","sizeMb":357,"quality":"SD","blurb":"A horror classic that plays in full — free and legal from Internet Archive."},
 {"id":"OneWeek","title":"One Week","year":1920,"genre":"Comedy","license":"Public domain","file":"One_Week_512kb.mp4","sizeMb":97,"quality":"SD","blurb":"A comedy classic that plays in full — free and legal from Internet Archive."},
 {"id":"NothingSacred","title":"Nothing Sacred","year":1937,"genre":"Comedy","license":"Public domain","file":"NothingSacred.mp4","sizeMb":442,"quality":"SD","blurb":"A comedy classic that plays in full — free and legal from Internet Archive."},
 {"id":"CreatureFromTheHauntedSea","title":"Creature from the Haunted Sea","year":1961,"genre":"Horror","license":"Public domain","file":"CreatureFromTheHauntedSea_512kb.mp4","sizeMb":325,"quality":"SD","blurb":"A horror classic that plays in full — free and legal from Internet Archive.","hdFile":"CreatureFromTheHauntedSea.mp4","hdSizeMb":465},
 {"id":"AtlanticFlight","title":"Atlantic Flight","year":1937,"genre":"Action","license":"Public domain","file":"AtlanticFlight_512kb.mp4","sizeMb":257,"quality":"SD","blurb":"A action classic that plays in full — free and legal from Internet Archive.","hdFile":"AtlanticFlight.mp4","hdSizeMb":371},
 {"id":"MesaOfLostWomen","title":"Mesa of Lost Women","year":1953,"genre":"Sci-Fi","license":"Public domain","file":"MesaOfLostWomen_512kb.mp4","sizeMb":301,"quality":"SD","blurb":"A sci-fi classic that plays in full — free and legal from Internet Archive.","hdFile":"MesaOfLostWomen.mp4","hdSizeMb":431},
 {"id":"PublicDomainAnsaFilmandBeaverChampionAttactionsDavidandGoliath1960","title":"David and Goliath (1960)","year":1960,"genre":"Drama","license":"Public domain","file":"David_and_Goliath_512kb.mp4","sizeMb":400,"quality":"SD","blurb":"A drama classic that plays in full — free and legal from Internet Archive.","hdFile":"David_and_Goliath.mp4","hdSizeMb":573},
 {"id":"big_bluff","title":"Big Bluff","year":1955,"genre":"Drama","license":"Public domain","file":"big_bluff_512kb.mp4","sizeMb":311,"quality":"SD","blurb":"A drama classic that plays in full — free and legal from Internet Archive.","hdFile":"big_bluff.mp4","hdSizeMb":445},
 {"id":"Topper_Returns_41","title":"Topper Returns","year":1941,"genre":"Comedy","license":"Public domain","file":"Topper_Returns_41_512kb.mp4","sizeMb":449,"quality":"SD","blurb":"A comedy classic that plays in full — free and legal from Internet Archive.","hdFile":"Topper_Returns_41.mp4","hdSizeMb":1102},
 {"id":"nancy_drew_reporter","title":"Nancy Drew... Reporter","year":1939,"genre":"Noir","license":"Public domain","file":"nancy_drew_reporter_512kb.mp4","sizeMb":293,"quality":"SD","blurb":"A noir classic that plays in full — free and legal from Internet Archive.","hdFile":"nancy_drew_reporter.mp4","hdSizeMb":831},
 {"id":"The_Sadist","title":"The Sadist","year":1963,"genre":"Horror","license":"Public domain","file":"THE_SADIST_512kb.mp4","sizeMb":399,"quality":"SD","blurb":"A horror classic that plays in full — free and legal from Internet Archive.","hdFile":"THE_SADIST.mp4","hdSizeMb":572},
 {"id":"malice_in_the_palace","title":"Malice in the Palace","year":1949,"genre":"Comedy","license":"Public domain","file":"malice_in_the_palace_512kb.mp4","sizeMb":69,"quality":"SD","blurb":"A comedy classic that plays in full — free and legal from Internet Archive.","hdFile":"malice_in_the_palace.mp4","hdSizeMb":99},
 {"id":"The_Star_Packer","title":"The Star Packer","year":1934,"genre":"Western","license":"Public domain","file":"The_Star_Packer_512kb.mp4","sizeMb":238,"quality":"SD","blurb":"A western classic that plays in full — free and legal from Internet Archive.","hdFile":"The_Star_Packer.mp4","hdSizeMb":340},
 {"id":"amazing_mr_x","title":"Amazing Mr. X , The","year":1948,"genre":"Noir","license":"Public domain","file":"amazing_mr_x_512kb.mp4","sizeMb":340,"quality":"SD","blurb":"A noir classic that plays in full — free and legal from Internet Archive.","hdFile":"amazing_mr_x.mp4","hdSizeMb":488},
 {"id":"Woman_on_the_Run","title":"Woman on the Run","year":1950,"genre":"Noir","license":"Public domain","file":"Woman_on_the_Run_512kb.mp4","sizeMb":328,"quality":"SD","blurb":"A noir classic that plays in full — free and legal from Internet Archive.","hdFile":"Woman_on_the_Run.mp4","hdSizeMb":668},
 {"id":"jungle_man","title":"Jungle Man","year":1941,"genre":"Action","license":"Public domain","file":"jungleman_512kb.mp4","sizeMb":268,"quality":"SD","blurb":"A action classic that plays in full — free and legal from Internet Archive.","hdFile":"jungle_man.mp4","hdSizeMb":385},
 {"id":"the_inspector_general","title":"The Inspector General","year":1949,"genre":"Comedy","license":"Public domain","file":"the_inspector_general_512kb.mp4","sizeMb":444,"quality":"SD","blurb":"A comedy classic that plays in full — free and legal from Internet Archive.","hdFile":"the_inspector_general.mp4","hdSizeMb":636},
 {"id":"PublicdomainTheLastoftheMohicans","title":"The Last of the Mohicans","year":1920,"genre":"Drama","license":"Public domain","file":"Last_of_the_Mohicans_512kb.mp4","sizeMb":310,"quality":"SD","blurb":"A drama classic that plays in full — free and legal from Internet Archive.","hdFile":"Last_of_the_Mohicans.mp4","hdSizeMb":444},
 {"id":"PublicDomainJollyFilmJosephandHisBrethren","title":"Joseph and His Brethren","year":1960,"genre":"Drama","license":"Public domain","file":"Joseph_and_His_Brethren_512kb.mp4","sizeMb":440,"quality":"SD","blurb":"A drama classic that plays in full — free and legal from Internet Archive.","hdFile":"Joseph_and_His_Brethren.mp4","hdSizeMb":632},
 {"id":"BattleofBloodIsland","title":"Battle of Blood Island","year":1960,"genre":"Action","license":"Public domain","file":"BattleofBloodIsland_512kb.mp4","sizeMb":308,"quality":"SD","blurb":"A action classic that plays in full — free and legal from Internet Archive.","hdFile":"BattleofBloodIsland.mp4","hdSizeMb":441},
 {"id":"the_snow_queen_1959_animation","title":"The Snow Queen (Animation)","year":1959,"genre":"Animation","license":"Public domain","file":"snow_queen_us_version_512kb.mp4","sizeMb":298,"quality":"SD","blurb":"A animation classic that plays in full — free and legal from Internet Archive.","hdFile":"snow_queen_us_version.mp4","hdSizeMb":428},
 {"id":"AteneaFilmsPublicDomainTheInvincibleGladiator","title":"The Invincible Gladiator (1962)","year":1962,"genre":"Action","license":"Public domain","file":"Invincible_Gladiator_512kb.mp4","sizeMb":396,"quality":"SD","blurb":"A action classic that plays in full — free and legal from Internet Archive.","hdFile":"Invincible_Gladiator.mp4","hdSizeMb":568},
 {"id":"Man_Who_Cheated_Himself","title":"The Man Who Cheated Himself","year":1951,"genre":"Drama","license":"Public domain","file":"VTS_01_0_512Kb.mp4","sizeMb":18,"quality":"SD","blurb":"A drama classic that plays in full — free and legal from Internet Archive.","hdFile":"NOIR_DISC_1.mp4","hdSizeMb":618},
 {"id":"blood_of_jesus","title":"The Blood Of Jesus","year":1941,"genre":"Drama","license":"Public domain","file":"blood_of_jesus_512kb.mp4","sizeMb":247,"quality":"SD","blurb":"A drama classic that plays in full — free and legal from Internet Archive.","hdFile":"blood_of_jesus.mp4","hdSizeMb":355},
 {"id":"TheIncrediblePetrifiedWorld","title":"The Incredible Petrified World","year":1957,"genre":"Drama","license":"Public domain","file":"TheIncrediblePetrifiedWorld_512kb.mp4","sizeMb":276,"quality":"SD","blurb":"A drama classic that plays in full — free and legal from Internet Archive.","hdFile":"TheIncrediblePetrifiedWorld.mp4","hdSizeMb":395},
 {"id":"TheGolem_893","title":"The Golem","year":1920,"genre":"Horror","license":"Public domain","file":"TheGolem_512kb.mp4","sizeMb":442,"quality":"SD","blurb":"A horror classic that plays in full — free and legal from Internet Archive."},
 {"id":"the-grapes-of-wrath-1940","title":"The Grapes Of Wrath ( 1940)","year":1940,"genre":"Drama","license":"Public domain","file":"The Grapes Of Wrath (1940).mp4","sizeMb":2191,"quality":"SD","blurb":"A drama classic that plays in full — free and legal from Internet Archive."},
 {"id":"ClaCinOnl_ThingsToCome","title":"Things To Come","year":1936,"genre":"Drama","license":"Public domain","file":"ClaCinOnl_ThingsToCome_512kb.mp4","sizeMb":404,"quality":"SD","blurb":"A drama classic that plays in full — free and legal from Internet Archive.","hdFile":"ClaCinOnl_ThingsToCome.mp4","hdSizeMb":579},
 {"id":"border_patrol","title":"Border Patrol","year":1943,"genre":"Drama","license":"Public domain","file":"border_patrol_512kb.mp4","sizeMb":232,"quality":"SD","blurb":"A drama classic that plays in full — free and legal from Internet Archive.","hdFile":"border_patrol.mp4","hdSizeMb":332},
 {"id":"its_a_joke_son","title":"It's A Joke, Son","year":1947,"genre":"Drama","license":"Public domain","file":"its_a_joke_son_512kb.mp4","sizeMb":269,"quality":"SD","blurb":"A drama classic that plays in full — free and legal from Internet Archive.","hdFile":"its_a_joke_son.mp4","hdSizeMb":395},
 {"id":"TheScarletPimpernel","title":"The Scarlet Pimpernel","year":1934,"genre":"Comedy","license":"Public domain","file":"TheScarletPimpernel_512kb.mp4","sizeMb":404,"quality":"SD","blurb":"A comedy classic that plays in full — free and legal from Internet Archive.","hdFile":"TheScarletPimpernel.mp4","hdSizeMb":580},
 {"id":"CC_1917_10_22_TheAdventurer","title":"Charlie Chaplin's \"The Adventurer\"","year":1917,"genre":"Comedy","license":"Public domain","file":"CC_1917_10_22_TheAdventurer_512kb.mp4","sizeMb":83,"quality":"SD","blurb":"A comedy classic that plays in full — free and legal from Internet Archive."},
 {"id":"flight_to_nowhere","title":"Flight to Nowhere","year":1946,"genre":"Drama","license":"Public domain","file":"flight_to_nowhere_512kb.mp4","sizeMb":326,"quality":"SD","blurb":"A drama classic that plays in full — free and legal from Internet Archive.","hdFile":"flight_to_nowhere.mp4","hdSizeMb":466},
 {"id":"Training_vid","title":"German_SniperTraining-video1944","year":1944,"genre":"Action","license":"Public domain","file":"German_SnipersTraining_video1944_512kb.mp4","sizeMb":289,"quality":"SD","blurb":"A action classic that plays in full — free and legal from Internet Archive.","hdFile":"German_SnipersTraining_video1944.mp4","hdSizeMb":425},
 {"id":"Gung_Ho","title":"Gung Ho!","year":1943,"genre":"Action","license":"Public domain","file":"Gung_Ho_512kb.mp4","sizeMb":374,"quality":"SD","blurb":"A action classic that plays in full — free and legal from Internet Archive.","hdFile":"Gung_Ho.mp4","hdSizeMb":538},
 {"id":"daughter_of_horror","title":"Daughter of Horror","year":1955,"genre":"Horror","license":"Public domain","file":"daughter_of_horror_512kb.mp4","sizeMb":231,"quality":"SD","blurb":"A horror classic that plays in full — free and legal from Internet Archive.","hdFile":"daughter_of_horror.mp4","hdSizeMb":342},
 {"id":"king_solomans_mine","title":"King Solomon's Mines","year":1937,"genre":"Action","license":"Public domain","file":"king_solomans_mine_512kb.mp4","sizeMb":348,"quality":"SD","blurb":"A action classic that plays in full — free and legal from Internet Archive.","hdFile":"king_solomans_mine.mp4","hdSizeMb":487},
 {"id":"Drums_in_the_Deep_South","title":"Drums in the Deep South","year":1951,"genre":"Action","license":"Public domain","file":"Drums_in_the_Deep_South.mp4","sizeMb":537,"quality":"SD","blurb":"A action classic that plays in full — free and legal from Internet Archive."},
 {"id":"call_of_the_yukon","title":"Call of the Yukon","year":1938,"genre":"Action","license":"Public domain","file":"call_of_the_yukon_512kb.mp4","sizeMb":286,"quality":"SD","blurb":"A action classic that plays in full — free and legal from Internet Archive.","hdFile":"call_of_the_yukon.mp4","hdSizeMb":416},
 {"id":"yojimbo_202012","title":"Yojimbo","year":1961,"genre":"Drama","license":"Public domain","file":"Yojimbo.mp4","sizeMb":640,"quality":"SD","blurb":"A drama classic that plays in full — free and legal from Internet Archive."},
 {"id":"love_island","title":"Love Island","year":1950,"genre":"Comedy","license":"Public domain","file":"love_island_512kb.mp4","sizeMb":269,"quality":"SD","blurb":"A comedy classic that plays in full — free and legal from Internet Archive.","hdFile":"love_island.mp4","hdSizeMb":386},
 {"id":"heartbeat","title":"Heartbeat","year":1946,"genre":"Drama","license":"Public domain","file":"heartbeat_512kb.mp4","sizeMb":436,"quality":"SD","blurb":"A drama classic that plays in full — free and legal from Internet Archive.","hdFile":"heartbeat.mp4","hdSizeMb":625},
 {"id":"The_Second_Woman_","title":"The Second Woman","year":1951,"genre":"Noir","license":"Public domain","file":"The_Second_Woman__512kb.mp4","sizeMb":388,"quality":"SD","blurb":"A noir classic that plays in full — free and legal from Internet Archive.","hdFile":"The_Second_Woman_.mp4","hdSizeMb":564},
 {"id":"calvary","title":"Cavalry","year":1936,"genre":"Drama","license":"Public domain","file":"calvary_512kb.mp4","sizeMb":275,"quality":"SD","blurb":"A drama classic that plays in full — free and legal from Internet Archive.","hdFile":"calvary.mp4","hdSizeMb":393},
 {"id":"lil_abner","title":"Lil' Abner","year":1940,"genre":"Drama","license":"Public domain","file":"lil_abner_512kb.mp4","sizeMb":301,"quality":"SD","blurb":"A drama classic that plays in full — free and legal from Internet Archive.","hdFile":"lil_abner.mp4","hdSizeMb":444},
 {"id":"SvengaliJohnBarrymoreBKCap1931","title":"Svengali","year":1931,"genre":"Horror","license":"Public domain","file":"SvengaliJohnBarrymoreBKCap1931_512kb.mp4","sizeMb":354,"quality":"SD","blurb":"A horror classic that plays in full — free and legal from Internet Archive.","hdFile":"SvengaliJohnBarrymoreBKCap1931.mp4","hdSizeMb":507},
 {"id":"TheFileonThelmaJordanBarbaraStanwyck1950ripHJXvid2","title":"The File On Thelma Jordan","year":1950,"genre":"Noir","license":"Public domain","file":"TheFileonThelmaJordanBarbaraStanwyck1950ripHJXvid2_512kb.mp4","sizeMb":427,"quality":"SD","blurb":"A noir classic that plays in full — free and legal from Internet Archive.","hdFile":"TheFileonThelmaJordanBarbaraStanwyck1950ripHJXvid2.mp4","hdSizeMb":623},
 {"id":"TerrorByNight1946","title":"Terror By Night","year":1946,"genre":"Noir","license":"Public domain","file":"TerrorByNight.mp4","sizeMb":485,"quality":"SD","blurb":"A noir classic that plays in full — free and legal from Internet Archive."},
 {"id":"OperationIVY1952","title":"Operation IVY","year":1952,"genre":"Action","license":"Public domain","file":"OperationIVY1952_512kb.mp4","sizeMb":265,"quality":"SD","blurb":"A action classic that plays in full — free and legal from Internet Archive.","hdFile":"OperationIVY1952.mp4","hdSizeMb":393},
 {"id":"british_intelligence","title":"British Intelligence","year":1940,"genre":"Noir","license":"Public domain","file":"british_intelligence_512kb.mp4","sizeMb":263,"quality":"SD","blurb":"A noir classic that plays in full — free and legal from Internet Archive.","hdFile":"british_intelligence.mp4","hdSizeMb":377},
 {"id":"QueenoftheAmazons","title":"Queen of the Amazons","year":1946,"genre":"Drama","license":"Public domain","file":"QueenoftheAmazons_512kb.mp4","sizeMb":263,"quality":"SD","blurb":"A drama classic that plays in full — free and legal from Internet Archive.","hdFile":"QueenoftheAmazons.mp4","hdSizeMb":376},
 {"id":"under_california_stars","title":"Under California Stars","year":1948,"genre":"Western","license":"Public domain","file":"under_california_stars_512kb.mp4","sizeMb":315,"quality":"SD","blurb":"A western classic that plays in full — free and legal from Internet Archive.","hdFile":"under_california_stars.mp4","hdSizeMb":888},
 {"id":"take_me_back_to_oklahoma","title":"Take Me Back To Oklahoma","year":1940,"genre":"Drama","license":"Public domain","file":"take_me_back_to_oklahoma_512kb.mp4","sizeMb":260,"quality":"SD","blurb":"A drama classic that plays in full — free and legal from Internet Archive.","hdFile":"take_me_back_to_oklahoma.mp4","hdSizeMb":381},
 {"id":"my_dear_secretary","title":"My Dear Secretary","year":1949,"genre":"Comedy","license":"Public domain","file":"M4V10006.MP4","sizeMb":192,"quality":"SD","blurb":"A comedy classic that plays in full — free and legal from Internet Archive.","hdFile":"M4V10006.mp4","hdSizeMb":591},
 {"id":"the_green_glove","title":"The Green Glove","year":1952,"genre":"Noir","license":"Public domain","file":"greenglove_512kb.mp4","sizeMb":386,"quality":"SD","blurb":"A noir classic that plays in full — free and legal from Internet Archive.","hdFile":"the_green_glove.mp4","hdSizeMb":555},
 {"id":"Bowery_at_Midnight","title":"Bowery at Midnight","year":1942,"genre":"Horror","license":"Public domain","file":"Bowery_at_Midnight_1942.mp4","sizeMb":383,"quality":"SD","blurb":"A horror classic that plays in full — free and legal from Internet Archive."},
 {"id":"Pygmalion","title":"Pygmalion","year":1938,"genre":"Comedy","license":"Public domain","file":"Pygmalion_512kb.mp4","sizeMb":412,"quality":"SD","blurb":"A comedy classic that plays in full — free and legal from Internet Archive.","hdFile":"Pygmalion.mp4","hdSizeMb":594},
 {"id":"thekillers1946usafeaturingburtlancasteravagardneredmondobrienfilmnoirfullmovie_202001","title":"The Killers (1946) Burt Lancaster, Ava Gardner, Edmond O' Brien - Film Noir Full Movie","year":1946,"genre":"Noir","license":"Public domain","file":"The Killers (1946, USA) Featuring Burt Lancaster, Ava Gardner, Edmond O'Brien - Film Noir Full Movie.mp4","sizeMb":442,"quality":"SD","blurb":"A noir classic that plays in full — free and legal from Internet Archive."},
 {"id":"DressedToKill1946","title":"Dressed To Kill","year":1946,"genre":"Noir","license":"Public domain","file":"DressedToKill.mp4","sizeMb":586,"quality":"SD","blurb":"A noir classic that plays in full — free and legal from Internet Archive."},
 {"id":"VengeanceValley","title":"Vengeance Valley","year":1951,"genre":"Western","license":"Public domain","file":"VengeanceValley_512kb.mp4","sizeMb":354,"quality":"SD","blurb":"A western classic that plays in full — free and legal from Internet Archive.","hdFile":"VengeanceValley.mp4","hdSizeMb":512},
 {"id":"danger_flight","title":"Danger Flight","year":1939,"genre":"Action","license":"Public domain","file":"danger_flight_512kb.mp4","sizeMb":261,"quality":"SD","blurb":"A action classic that plays in full — free and legal from Internet Archive.","hdFile":"danger_flight.mp4","hdSizeMb":374},
 {"id":"Jigsaw_","title":"Jigsaw","year":1949,"genre":"Noir","license":"Public domain","file":"Jigsaw_512kb.mp4","sizeMb":310,"quality":"SD","blurb":"A noir classic that plays in full — free and legal from Internet Archive.","hdFile":"Jigsaw.mp4","hdSizeMb":445},
 {"id":"six_gun_trail","title":"Six Gun Trail","year":1938,"genre":"Western","license":"Public domain","file":"six_gun_trail_512kb.mp4","sizeMb":253,"quality":"SD","blurb":"A western classic that plays in full — free and legal from Internet Archive.","hdFile":"six_gun_trail.mp4","hdSizeMb":354},
 {"id":"TheCorpseVanishes","title":"The Corpse Vanishes","year":1942,"genre":"Horror","license":"Public domain","file":"TheCorpseVanishes_512kb.mp4","sizeMb":276,"quality":"SD","blurb":"A horror classic that plays in full — free and legal from Internet Archive.","hdFile":"TheCorpseVanishes.mp4","hdSizeMb":396},
 {"id":"CC_1916_05_27_Police","title":"Charlie Chaplin's \"Police\"","year":1916,"genre":"Comedy","license":"Public domain","file":"CC_1916_05_27_Police_512kb.mp4","sizeMb":64,"quality":"SD","blurb":"A comedy classic that plays in full — free and legal from Internet Archive."},
 {"id":"mark_of_the_avenger_1938","title":"The Mysterious Rider AKA Mark of the Avenger","year":1938,"genre":"Western","license":"Public domain","file":"mark_of_the_avenger_512kb.mp4","sizeMb":277,"quality":"SD","blurb":"A western classic that plays in full — free and legal from Internet Archive.","hdFile":"mark_of_the_avenger.mp4","hdSizeMb":731},
 {"id":"Daniel_Boone_-_Trail_Blazer","title":"Daniel Boone, Trail Blazer","year":1956,"genre":"Western","license":"Public domain","file":"Daniel_Boone_-_Trail_Blazer_512kb.mp4","sizeMb":325,"quality":"SD","blurb":"A western classic that plays in full — free and legal from Internet Archive.","hdFile":"Daniel_Boone_-_Trail_Blazer.mp4","hdSizeMb":473},
 {"id":"Lady_Confesses","title":"The Lady Confesses","year":1945,"genre":"Drama","license":"Public domain","file":"Lady_Confesses_512kb.mp4","sizeMb":279,"quality":"SD","blurb":"A drama classic that plays in full — free and legal from Internet Archive.","hdFile":"Lady_Confesses.mp4","hdSizeMb":399},
 {"id":"Law_of_the_Lash_film","title":"Law of the Lash","year":1947,"genre":"Western","license":"Public domain","file":"Law_of_the_Lash_1947_512kb.mp4","sizeMb":229,"quality":"SD","blurb":"A western classic that plays in full — free and legal from Internet Archive.","hdFile":"Law_of_the_Lash_1947.mp4","hdSizeMb":330},
 {"id":"Minesweeper_1943","title":"Minesweeper","year":1943,"genre":"Drama","license":"Public domain","file":"minesweeper_512kb.mp4","sizeMb":286,"quality":"SD","blurb":"A drama classic that plays in full — free and legal from Internet Archive.","hdFile":"minesweeper.mp4","hdSizeMb":411},
 {"id":"the_quiet_one","title":"The Quiet One","year":1948,"genre":"Drama","license":"Public domain","file":"the_quiet_one_512kb.mp4","sizeMb":279,"quality":"SD","blurb":"A drama classic that plays in full — free and legal from Internet Archive.","hdFile":"the_quiet_one.mp4","hdSizeMb":399},
 {"id":"LoveAffair","title":"Love Affair","year":1939,"genre":"Comedy","license":"Public domain","file":"LoveAffair_512kb.mp4","sizeMb":378,"quality":"SD","blurb":"A comedy classic that plays in full — free and legal from Internet Archive.","hdFile":"LoveAffair.mp4","hdSizeMb":544},
 {"id":"FairbanksRobinHood1922","title":"Robin Hood","year":1922,"genre":"Drama","license":"Public domain","file":"FairbanksRobinHood1922/FairbanksRobinHood1922_64kb.mp4","sizeMb":151,"quality":"SD","blurb":"A drama classic that plays in full — free and legal from Internet Archive.","hdFile":"FairbanksRobinHood1922/FairbanksRobinHood1922_512kb.mp4","hdSizeMb":579},
 {"id":"Whistle_Stop","title":"Whistle Stop","year":1946,"genre":"Noir","license":"Public domain","file":"Whistle_Stop_512kb.mp4","sizeMb":345,"quality":"SD","blurb":"A noir classic that plays in full — free and legal from Internet Archive.","hdFile":"Whistle_Stop.mp4","hdSizeMb":524},
 {"id":"TheHouseILiveIn","title":"The House I Live In","year":1945,"genre":"Drama","license":"Public domain","file":"TheHouseILiveIn_512kb.mp4","sizeMb":44,"quality":"SD","blurb":"A drama classic that plays in full — free and legal from Internet Archive.","hdFile":"TheHouseILiveIn.mp4","hdSizeMb":186},
 {"id":"arizona_stage_coach","title":"Arizona Stage Coach","year":1942,"genre":"Western","license":"Public domain","file":"arizona_stage_coach_512kb.mp4","sizeMb":240,"quality":"SD","blurb":"A western classic that plays in full — free and legal from Internet Archive.","hdFile":"arizona_stage_coach.mp4","hdSizeMb":612},
 {"id":"ThiefOfBagdad1924","title":"Thief of Bagdad","year":1924,"genre":"Drama","license":"Public domain","file":"ThiefofBagdad1924_512kb.mp4","sizeMb":607,"quality":"SD","blurb":"A drama classic that plays in full — free and legal from Internet Archive."},
 {"id":"ThisisNotaTest","title":"This Is Not a Test","year":1962,"genre":"Sci-Fi","license":"Public domain","file":"ThisisNotaTest.mp4","sizeMb":446,"quality":"SD","blurb":"A sci-fi classic that plays in full — free and legal from Internet Archive."},
 {"id":"africa_speaks","title":"Africa Speaks","year":1930,"genre":"Action","license":"Public domain","file":"africa_speaks_512kb.mp4","sizeMb":218,"quality":"SD","blurb":"A action classic that plays in full — free and legal from Internet Archive.","hdFile":"africa_speaks.mp4","hdSizeMb":312},
 {"id":"Fog_island_1945","title":"Fog Island","year":1945,"genre":"Noir","license":"Public domain","file":"Fog_Island_1945_512kb.mp4","sizeMb":296,"quality":"SD","blurb":"A noir classic that plays in full — free and legal from Internet Archive.","hdFile":"Fog_Island_1945.mp4","hdSizeMb":440},
 {"id":"aces_and_eights","title":"Aces and Eights","year":1936,"genre":"Drama","license":"Public domain","file":"aces_and_eights_512kb.mp4","sizeMb":261,"quality":"SD","blurb":"A drama classic that plays in full — free and legal from Internet Archive.","hdFile":"aces_and_eights.mp4","hdSizeMb":383},
 {"id":"last_woman_on_earth","title":"Last Woman on Earth","year":1960,"genre":"Sci-Fi","license":"Public domain","file":"last_woman_on_earth_512kb.mp4","sizeMb":311,"quality":"SD","blurb":"A sci-fi classic that plays in full — free and legal from Internet Archive.","hdFile":"last_woman_on_earth.mp4","hdSizeMb":450},
 {"id":"Port_of_New_York","title":"Port of New York","year":1949,"genre":"Noir","license":"Public domain","file":"Port_of_New_York_512kb.mp4","sizeMb":343,"quality":"SD","blurb":"A noir classic that plays in full — free and legal from Internet Archive.","hdFile":"Port_of_New_York.mp4","hdSizeMb":505},
 {"id":"great_commandment","title":"Great Commandment, The","year":1939,"genre":"Drama","license":"Public domain","file":"great_commandment.mp4","sizeMb":496,"quality":"SD","blurb":"A drama classic that plays in full — free and legal from Internet Archive."},
 {"id":"born_to_the_saddle","title":"Born to the Saddle","year":1951,"genre":"Drama","license":"Public domain","file":"born_to_the_saddle_512kb.mp4","sizeMb":327,"quality":"SD","blurb":"A drama classic that plays in full — free and legal from Internet Archive.","hdFile":"born_to_the_saddle.mp4","hdSizeMb":468},
 {"id":"RainbowValley","title":"Rainbow Valley","year":1935,"genre":"Western","license":"Public domain","file":"RainbowValley_512kb.mp4","sizeMb":206,"quality":"SD","blurb":"A western classic that plays in full — free and legal from Internet Archive.","hdFile":"RainbowValley.mp4","hdSizeMb":295},
 {"id":"Indiscreet","title":"Indiscreet","year":1931,"genre":"Musical","license":"Public domain","file":"Indiscreet_512kb.mp4","sizeMb":323,"quality":"SD","blurb":"A musical classic that plays in full — free and legal from Internet Archive.","hdFile":"Indiscreet.mp4","hdSizeMb":467},
 {"id":"misbehaving_husbands","title":"Misbehaving Husbands","year":1940,"genre":"Drama","license":"Public domain","file":"misbehaving_husbands_512kb.mp4","sizeMb":256,"quality":"SD","blurb":"A drama classic that plays in full — free and legal from Internet Archive.","hdFile":"misbehaving_husbands.mp4","hdSizeMb":366},
 {"id":"PhiloVanceTheKennelMurderCase1933","title":"Philo Vance - The Kennel Murder Case","year":1933,"genre":"Noir","license":"Public domain","file":"PhiloVanceTheKennelMurderCase1933_512kb.mp4","sizeMb":318,"quality":"SD","blurb":"A noir classic that plays in full — free and legal from Internet Archive.","hdFile":"PhiloVanceTheKennelMurderCase1933.mp4","hdSizeMb":457},
 {"id":"The_Mystery_of_Mr._Wong","title":"The Mystery of Mr. Wong","year":1939,"genre":"Noir","license":"Public domain","file":"The_Mystery_of_Mr._Wong_512kb.mp4","sizeMb":297,"quality":"SD","blurb":"A noir classic that plays in full — free and legal from Internet Archive.","hdFile":"The_Mystery_of_Mr._Wong.mp4","hdSizeMb":881},
 {"id":"silent-santa-claus","title":"Santa Claus","year":1925,"genre":"Drama","license":"Public domain","file":"Santa Claus.mp4","sizeMb":150,"quality":"SD","blurb":"A drama classic that plays in full — free and legal from Internet Archive."},
 {"id":"sunset_murder_case","title":"Sunset Murder Case","year":1938,"genre":"Drama","license":"Public domain","file":"sunset_murder_case_512kb.mp4","sizeMb":263,"quality":"SD","blurb":"A drama classic that plays in full — free and legal from Internet Archive.","hdFile":"sunset_murder_case.mp4","hdSizeMb":377},
 {"id":"oh_susanna","title":"Oh, Susanna!","year":1936,"genre":"Western","license":"Public domain","file":"oh_susanna_512kb.mp4","sizeMb":232,"quality":"SD","blurb":"A western classic that plays in full — free and legal from Internet Archive.","hdFile":"oh_susanna.mp4","hdSizeMb":333},
 {"id":"TheLimpingMan","title":"The Limping Man","year":1953,"genre":"Noir","license":"Public domain","file":"TheLimpingMan_512kb.mp4","sizeMb":329,"quality":"SD","blurb":"A noir classic that plays in full — free and legal from Internet Archive.","hdFile":"TheLimpingMan.mp4","hdSizeMb":474},
 {"id":"RandyRidesAlone","title":"Randy Rides Alone","year":1934,"genre":"Western","license":"Public domain","file":"RandyRideAlone_512kb.mp4","sizeMb":228,"quality":"SD","blurb":"A western classic that plays in full — free and legal from Internet Archive.","hdFile":"RandyRideAlone.mp4","hdSizeMb":327},
 {"id":"Yellowstone_","title":"Yellowstone","year":1936,"genre":"Noir","license":"Public domain","file":"Yellowstone_512kb.mp4","sizeMb":267,"quality":"SD","blurb":"A noir classic that plays in full — free and legal from Internet Archive.","hdFile":"Yellowstone.mp4","hdSizeMb":394},
 {"id":"TheTorch_627","title":"The Torch","year":1950,"genre":"Drama","license":"Public domain","file":"torch_512kb.mp4","sizeMb":326,"quality":"SD","blurb":"A drama classic that plays in full — free and legal from Internet Archive.","hdFile":"torch.mp4","hdSizeMb":640},
 {"id":"TheArizonaRaiders","title":"The Arizona Raiders","year":1936,"genre":"Comedy","license":"Public domain","file":"TheArizonaRaiders.mp4","sizeMb":346,"quality":"SD","blurb":"A comedy classic that plays in full — free and legal from Internet Archive."},
 {"id":"PhantomPlanet","title":"The Phantom Planet","year":1961,"genre":"Sci-Fi","license":"Public domain","file":"phantomplanet2_512kb.mp4","sizeMb":153,"quality":"SD","blurb":"A sci-fi classic that plays in full — free and legal from Internet Archive.","hdFile":"classicscifiphantomplanet1.mp4","hdSizeMb":614},
 {"id":"boys_of_the_city","title":"Boys of the City","year":1940,"genre":"Drama","license":"Public domain","file":"boys_of_the_city_512kb.mp4","sizeMb":271,"quality":"SD","blurb":"A drama classic that plays in full — free and legal from Internet Archive.","hdFile":"boys_of_the_city.mp4","hdSizeMb":388},
 {"id":"The.Dark.Hour","title":"The Dark Hour","year":1936,"genre":"Noir","license":"Public domain","file":"The_Dark_Hour_512kb.mp4","sizeMb":348,"quality":"SD","blurb":"A noir classic that plays in full — free and legal from Internet Archive.","hdFile":"The_Dark_Hour.mp4","hdSizeMb":709},
 {"id":"TheScreamingSkull","title":"The Screaming Skull","year":1958,"genre":"Horror","license":"Public domain","file":"TheScreamingSkull.mp4","sizeMb":423,"quality":"SD","blurb":"A horror classic that plays in full — free and legal from Internet Archive."},
 {"id":"they_raid_by_night","title":"They Raid By Night","year":1942,"genre":"Action","license":"Public domain","file":"they_raid_by_night_512kb.mp4","sizeMb":302,"quality":"SD","blurb":"A action classic that plays in full — free and legal from Internet Archive.","hdFile":"they_raid_by_night.mp4","hdSizeMb":432},
 {"id":"TheyMadeMeAKiller","title":"They Made Me a Killer","year":1946,"genre":"Drama","license":"Public domain","file":"TheyMadeMeAKiller_512kb.mp4","sizeMb":280,"quality":"SD","blurb":"A drama classic that plays in full — free and legal from Internet Archive.","hdFile":"TheyMadeMeAKiller.mp4","hdSizeMb":475},
 {"id":"TheWhiteWarrior1961","title":"The White Warrior","year":1961,"genre":"Action","license":"Public domain","file":"TheWhiteWarrior1961_512kb.mp4","sizeMb":436,"quality":"SD","blurb":"A action classic that plays in full — free and legal from Internet Archive.","hdFile":"TheWhiteWarrior1961.mp4","hdSizeMb":1248},
 {"id":"spooks_run_wild","title":"Spooks Run Wild","year":1941,"genre":"Drama","license":"Public domain","file":"spooks_run_wild_512kb.mp4","sizeMb":280,"quality":"SD","blurb":"A drama classic that plays in full — free and legal from Internet Archive.","hdFile":"spooks_run_wild.mp4","hdSizeMb":400},
 {"id":"ThePaintedHills","title":"The Painted Hills","year":1951,"genre":"Western","license":"Public domain","file":"ThePaintedHills_512kb.mp4","sizeMb":296,"quality":"SD","blurb":"A western classic that plays in full — free and legal from Internet Archive.","hdFile":"ThePaintedHills.mp4","hdSizeMb":425},
 {"id":"brand_of_the_devil","title":"Brand of the Devil","year":1944,"genre":"Drama","license":"Public domain","file":"brand_of_the_devil_512kb.mp4","sizeMb":245,"quality":"SD","blurb":"A drama classic that plays in full — free and legal from Internet Archive.","hdFile":"brand_of_the_devil.mp4","hdSizeMb":352},
 {"id":"Werewolf_In_A_Girls_Dormitory","title":"Werewolf in a Girls' Dormitory","year":1962,"genre":"Horror","license":"Public domain","file":"Werewolf_In_A_Girls_Dormitory_512kb.mp4","sizeMb":362,"quality":"SD","blurb":"A horror classic that plays in full — free and legal from Internet Archive.","hdFile":"Werewolf_In_A_Girls_Dormitory.mp4","hdSizeMb":521},
 {"id":"Hercules_Unchained","title":"Hercules Unchained","year":1960,"genre":"Action","license":"Public domain","file":"Hercules_Unchained_XviD_320x240.mp4","sizeMb":594,"quality":"SD","blurb":"A action classic that plays in full — free and legal from Internet Archive."},
 {"id":"YoungLand","title":"The Young Land","year":1959,"genre":"Western","license":"Public domain","file":"YoungLand.mp4","sizeMb":523,"quality":"SD","blurb":"A western classic that plays in full — free and legal from Internet Archive."},
 {"id":"Jackie_Robinson_Story_The","title":"Jackie Robinson Story, The","year":1950,"genre":"Drama","license":"Public domain","file":"mp4/jrs_512kb.mp4","sizeMb":334,"quality":"SD","blurb":"A drama classic that plays in full — free and legal from Internet Archive.","hdFile":"jrs.mp4","hdSizeMb":482},
 {"id":"silent-episodes-in-the-life-of-a-gin-bottle","title":"Episodes in the Life of a Gin Bottle","year":1925,"genre":"Drama","license":"Public domain","file":"Episodes in the Life of a Gin Bottle.mp4","sizeMb":59,"quality":"SD","blurb":"A drama classic that plays in full — free and legal from Internet Archive."},
 {"id":"Doomed_to_Die_1940","title":"Doomed to Die","year":1940,"genre":"Noir","license":"Public domain","file":"Doomed_to_Die_512kb.mp4","sizeMb":284,"quality":"SD","blurb":"A noir classic that plays in full — free and legal from Internet Archive.","hdFile":"Doomed_to_Die.mp4","hdSizeMb":801},
 {"id":"Marihuana-the_Devils_Weed","title":"Marihuana","year":1936,"genre":"Noir","license":"Public domain","file":"Marihuana_512kb.mp4","sizeMb":242,"quality":"SD","blurb":"A noir classic that plays in full — free and legal from Internet Archive.","hdFile":"Marihuana.mp4","hdSizeMb":352},
 {"id":"HERE_IS_GERMANY","title":"Here is Germany","year":1945,"genre":"Drama","license":"Public domain","file":"HERE_IS_GERMANY_512kb.mp4","sizeMb":218,"quality":"SD","blurb":"A drama classic that plays in full — free and legal from Internet Archive.","hdFile":"HERE_IS_GERMANY.mp4","hdSizeMb":314},
 {"id":"young_bill_hickok","title":"Young Bill Hickok","year":1940,"genre":"Western","license":"Public domain","file":"young_bill_hickok_512kb.mp4","sizeMb":231,"quality":"SD","blurb":"A western classic that plays in full — free and legal from Internet Archive.","hdFile":"young_bill_hickok.mp4","hdSizeMb":650},
 {"id":"Go_for_Broke","title":"Go for Broke!","year":1951,"genre":"Action","license":"Public domain","file":"Go_for_Broke_512kb.mp4","sizeMb":393,"quality":"SD","blurb":"A action classic that plays in full — free and legal from Internet Archive.","hdFile":"Go_for_Broke.mp4","hdSizeMb":563},
 {"id":"gangsters_of_the_frontier_1944","title":"Gangsters of the Frontier","year":1944,"genre":"Western","license":"Public domain","file":"gangsters_of_the_frontier_512kb.mp4","sizeMb":223,"quality":"SD","blurb":"A western classic that plays in full — free and legal from Internet Archive.","hdFile":"gangsters_of_the_frontier.mp4","hdSizeMb":585},
 {"id":"silent-cockeyed-gems-from-the-memory-of-a-nutty-cameraman","title":"Cockeyed: Gems from the Memory of a Nutty Cameraman","year":1925,"genre":"Drama","license":"Public domain","file":"Cockeyed: Gems from the Memory of a Nutty Cameraman.mp4","sizeMb":15,"quality":"SD","blurb":"A drama classic that plays in full — free and legal from Internet Archive."},
 {"id":"BlueSteel","title":"Blue Steel","year":1934,"genre":"Western","license":"Public domain","file":"BlueSteel_512kb.mp4","sizeMb":236,"quality":"SD","blurb":"A western classic that plays in full — free and legal from Internet Archive.","hdFile":"BlueSteel.mp4","hdSizeMb":339},
 {"id":"Bar-ZBadMen","title":"Bar-Z Bad Men","year":1937,"genre":"Western","license":"Public domain","file":"Bar-ZBadMen_512kb.mp4","sizeMb":245,"quality":"SD","blurb":"A western classic that plays in full — free and legal from Internet Archive.","hdFile":"Bar-ZBadMen.mp4","hdSizeMb":318},
 {"id":"Billy_the_Kid_Wanted_1941","title":"Billy the Kid Wanted","year":1941,"genre":"Western","license":"Public domain","file":"Billy_the_Kid_Wanted_1941.mp4","sizeMb":375,"quality":"SD","blurb":"A western classic that plays in full — free and legal from Internet Archive."},
 {"id":"hitler_dead_or_alive","title":"Hitler Dead or Alive","year":1942,"genre":"Action","license":"Public domain","file":"hitler_dead_or_alive_512kb.mp4","sizeMb":308,"quality":"SD","blurb":"A action classic that plays in full — free and legal from Internet Archive.","hdFile":"hitler_dead_or_alive.mp4","hdSizeMb":441},
 {"id":"dick_tracys_dilemma","title":"Dick Tracy's Dilemma","year":1947,"genre":"Noir","license":"Public domain","file":"dick_tracys_dilemma_512kb.mp4","sizeMb":260,"quality":"SD","blurb":"A noir classic that plays in full — free and legal from Internet Archive.","hdFile":"dick_tracys_dilemma.mp4","hdSizeMb":373},
 {"id":"Phantom_of_Chinatown_1940","title":"Phantom of Chinatown","year":1940,"genre":"Noir","license":"Public domain","file":"Phantom_of_Chinatown_512kb.mp4","sizeMb":258,"quality":"SD","blurb":"A noir classic that plays in full — free and legal from Internet Archive.","hdFile":"Phantom_of_Chinatown.mp4","hdSizeMb":726},
 {"id":"private_buckaroo","title":"Private Buckaroo","year":1942,"genre":"Drama","license":"Public domain","file":"private_buckaroo_512kb.mp4","sizeMb":293,"quality":"SD","blurb":"A drama classic that plays in full — free and legal from Internet Archive.","hdFile":"private_buckaroo.mp4","hdSizeMb":419},
 {"id":"club_paradise","title":"Club Paradise","year":1945,"genre":"Drama","license":"Public domain","file":"club_paradise_512kb.mp4","sizeMb":269,"quality":"SD","blurb":"A drama classic that plays in full — free and legal from Internet Archive.","hdFile":"club_paradise.mp4","hdSizeMb":385},
 {"id":"calendar_girl","title":"Calendar Girl","year":1948,"genre":"Musical","license":"Public domain","file":"calendar_girl_512kb.mp4","sizeMb":384,"quality":"SD","blurb":"A musical classic that plays in full — free and legal from Internet Archive.","hdFile":"calendar_girl.mp4","hdSizeMb":550},
 {"id":"outlaws_of_boulder_pass","title":"Outlaws of Boulder Pass","year":1942,"genre":"Western","license":"Public domain","file":"outlaws_of_boulder_pass_512kb.mp4","sizeMb":262,"quality":"SD","blurb":"A western classic that plays in full — free and legal from Internet Archive.","hdFile":"outlaws_of_boulder_pass.mp4","hdSizeMb":374},
 {"id":"the_bashful_bachelor","title":"The Bashful Bachelor","year":1942,"genre":"Comedy","license":"Public domain","file":"bashful_bachelor_512kb.mp4","sizeMb":321,"quality":"SD","blurb":"A comedy classic that plays in full — free and legal from Internet Archive.","hdFile":"bashful_bachelor.mp4","hdSizeMb":727},
 {"id":"KingOfTheZombies","title":"King of the Zombies","year":1941,"genre":"Horror","license":"Public domain","file":"KingOfTheZombies.mp4","sizeMb":419,"quality":"SD","blurb":"A horror classic that plays in full — free and legal from Internet Archive."},
 {"id":"UndertheRedRobeVSjostrom1937RMassey","title":"Under The Red Robe","year":1937,"genre":"Drama","license":"Public domain","file":"UndertheRedRobeVSjostrom1937RMassey_512kb.mp4","sizeMb":357,"quality":"SD","blurb":"A drama classic that plays in full — free and legal from Internet Archive.","hdFile":"UndertheRedRobeVSjostrom1937RMassey.mp4","hdSizeMb":513},
 {"id":"abe_lincoln_of_the_4th_ave","title":"Abe Lincoln of the Ninth Avenue","year":1939,"genre":"Noir","license":"Public domain","file":"abe_lincoln_of_the_4th_ave_512kb.mp4","sizeMb":281,"quality":"SD","blurb":"A noir classic that plays in full — free and legal from Internet Archive.","hdFile":"abe_lincoln_of_the_4th_ave.mp4","hdSizeMb":402},
 {"id":"chinatown_after_dark","title":"Chinatown After Dark","year":1931,"genre":"Noir","license":"Public domain","file":"chinatown_after_dark_512kb.mp4","sizeMb":244,"quality":"SD","blurb":"A noir classic that plays in full — free and legal from Internet Archive.","hdFile":"chinatown_after_dark.mp4","hdSizeMb":350},
 {"id":"behind_green_lights","title":"Behind Green Lights","year":1946,"genre":"Noir","license":"Public domain","file":"behind_green_lights_512kb.mp4","sizeMb":269,"quality":"SD","blurb":"A noir classic that plays in full — free and legal from Internet Archive.","hdFile":"behind_green_lights.mp4","hdSizeMb":384},
 {"id":"PublicdomainGalateaFilmandTitanusEstherandtheKing","title":"Esther and the King","year":1960,"genre":"Drama","license":"Public domain","file":"Esther_and_the_King_512kb.mp4","sizeMb":171,"quality":"SD","blurb":"A drama classic that plays in full — free and legal from Internet Archive.","hdFile":"Esther_and_the_King.mp4","hdSizeMb":245},
 {"id":"TwoFistedLawWithTimMccoyAndJohnWayne1932","title":"Two Fisted Law with Tim McCoy and John Wayne (1932)","year":1932,"genre":"Western","license":"Public domain","file":"TimMccoyAndJohnWayne-Two-fistedLaw-1932_512kb.mp4","sizeMb":248,"quality":"SD","blurb":"A western classic that plays in full — free and legal from Internet Archive.","hdFile":"TimMccoyAndJohnWayne-Two-fistedLaw-1932.mp4","hdSizeMb":355},
 {"id":"the_silver_trail","title":"Silver Trail, The","year":1937,"genre":"Western","license":"Public domain","file":"the_silver_trail_512kb.mp4","sizeMb":238,"quality":"SD","blurb":"A western classic that plays in full — free and legal from Internet Archive.","hdFile":"the_silver_trail.mp4","hdSizeMb":340},
 {"id":"pot_o_gold","title":"Pot o' Gold","year":1941,"genre":"Comedy","license":"Public domain","file":"pot_o_gold_512kb.mp4","sizeMb":373,"quality":"SD","blurb":"A comedy classic that plays in full — free and legal from Internet Archive.","hdFile":"pot_o_gold.mp4","hdSizeMb":1049},
 {"id":"rogue_on_the_range","title":"Rogue Of The Range","year":1936,"genre":"Western","license":"Public domain","file":"rogue_on_the_range_512kb.mp4","sizeMb":255,"quality":"SD","blurb":"A western classic that plays in full — free and legal from Internet Archive.","hdFile":"rogue_on_the_range.mp4","hdSizeMb":365},
 {"id":"I_Love_Trouble_movie","title":"I Love Trouble","year":1948,"genre":"Noir","license":"Public domain","file":"I_Love_Trouble_512kb.mp4","sizeMb":407,"quality":"SD","blurb":"A noir classic that plays in full — free and legal from Internet Archive.","hdFile":"I_Love_Trouble.mp4","hdSizeMb":588},
 {"id":"TarzanandtheTrappers","title":"Tarzan and the Trappers","year":1958,"genre":"Action","license":"Public domain","file":"TarzanandtheTrappers_512kb.mp4","sizeMb":302,"quality":"SD","blurb":"A action classic that plays in full — free and legal from Internet Archive.","hdFile":"TarzanandtheTrappers.mp4","hdSizeMb":432},
 {"id":"alias_john_law","title":"Alias John Law","year":1935,"genre":"Western","license":"Public domain","file":"alias_john_law_512kb.mp4","sizeMb":218,"quality":"SD","blurb":"A western classic that plays in full — free and legal from Internet Archive.","hdFile":"alias_john_law.mp4","hdSizeMb":312},
 {"id":"UncleJoe","title":"Uncle Joe","year":1941,"genre":"Comedy","license":"Public domain","file":"Uncle_Joe_512kb.mp4","sizeMb":221,"quality":"SD","blurb":"A comedy classic that plays in full — free and legal from Internet Archive.","hdFile":"Uncle_Joe.mp4","hdSizeMb":316},
 {"id":"big_trees","title":"Big Trees, The","year":1952,"genre":"Action","license":"Public domain","file":"big_trees_512kb.mp4","sizeMb":389,"quality":"SD","blurb":"A action classic that plays in full — free and legal from Internet Archive.","hdFile":"big_trees.mp4","hdSizeMb":558},
 {"id":"cco_TheGiantofMarathon","title":"The Giant of Marathon","year":1959,"genre":"Drama","license":"Public domain","file":"ccoPublicDomainThe_Giant_of_Marathon_512kb.mp4","sizeMb":368,"quality":"SD","blurb":"A drama classic that plays in full — free and legal from Internet Archive.","hdFile":"ccoPublicDomainThe_Giant_of_Marathon.mp4","hdSizeMb":528},
 {"id":"water_rustlers","title":"Water Rustlers","year":1938,"genre":"Drama","license":"Public domain","file":"water_rustlers_512kb.mp4","sizeMb":239,"quality":"SD","blurb":"A drama classic that plays in full — free and legal from Internet Archive.","hdFile":"water_rustlers.mp4","hdSizeMb":342},
 {"id":"The_Scarlet_Clue","title":"The Scarlet Clue","year":1945,"genre":"Comedy","license":"Public domain","file":"The_Scarlet_Clue_512kb.mp4","sizeMb":311,"quality":"SD","blurb":"A comedy classic that plays in full — free and legal from Internet Archive.","hdFile":"The_Scarlet_Clue.mp4","hdSizeMb":793},
 {"id":"Fear_in_the_Night","title":"Fear in the Night","year":1947,"genre":"Noir","license":"Public domain","file":"Fear_in_the_Night_512kb.mp4","sizeMb":296,"quality":"SD","blurb":"A noir classic that plays in full — free and legal from Internet Archive.","hdFile":"Fear_in_the_Night.mp4","hdSizeMb":439},
 {"id":"Algiers_","title":"Algiers","year":1938,"genre":"Noir","license":"Public domain","file":"Algiers_512kb.mp4","sizeMb":432,"quality":"SD","blurb":"A noir classic that plays in full — free and legal from Internet Archive.","hdFile":"Algiers.mp4","hdSizeMb":620},
 {"id":"phantom_of_42nd_st","title":"Phantom of 42nd St","year":1945,"genre":"Noir","license":"Public domain","file":"phantom_of_42nd_st_512kb.mp4","sizeMb":251,"quality":"SD","blurb":"A noir classic that plays in full — free and legal from Internet Archive.","hdFile":"phantom_of_42nd_st.mp4","hdSizeMb":360},
 {"id":"call_of_the_yukon_1938","title":"Call of the Yukon","year":1938,"genre":"Action","license":"Public domain","file":"call_of_the_yukon.mp4","sizeMb":713,"quality":"SD","blurb":"A action classic that plays in full — free and legal from Internet Archive."},
 {"id":"three_mesquiteers","title":"Ghost-Town Gold","year":1936,"genre":"Horror","license":"Public domain","file":"three_mesquiteers_512kb.mp4","sizeMb":231,"quality":"SD","blurb":"A horror classic that plays in full — free and legal from Internet Archive.","hdFile":"three_mesquiteers.mp4","hdSizeMb":332},
 {"id":"cause_for_alarm_1951","title":"Cause for Alarm!","year":1951,"genre":"Drama","license":"Public domain","file":"cause_for_alarm_1951_512kb.mp4","sizeMb":322,"quality":"SD","blurb":"A drama classic that plays in full — free and legal from Internet Archive.","hdFile":"cause_for_alarm_1951.mp4","hdSizeMb":461},
 {"id":"killer_dill","title":"Killer Dill","year":1947,"genre":"Comedy","license":"Public domain","file":"killer_dill_512kb.mp4","sizeMb":314,"quality":"SD","blurb":"A comedy classic that plays in full — free and legal from Internet Archive.","hdFile":"killer_dill.mp4","hdSizeMb":451},
 {"id":"Eegah","title":"Eegah","year":1962,"genre":"Drama","license":"Public domain","file":"Eegah_512kb.mp4","sizeMb":394,"quality":"SD","blurb":"A drama classic that plays in full — free and legal from Internet Archive.","hdFile":"Eegah.mp4","hdSizeMb":566},
 {"id":"kansas_pacific","title":"Kansas Pacific","year":1953,"genre":"Drama","license":"Public domain","file":"kansas_pacific_512kb.mp4","sizeMb":305,"quality":"SD","blurb":"A drama classic that plays in full — free and legal from Internet Archive.","hdFile":"kansas_pacific.mp4","hdSizeMb":448},
 {"id":"little_men","title":"Little Men","year":1940,"genre":"Comedy","license":"Public domain","file":"little_men_512kb.mp4","sizeMb":362,"quality":"SD","blurb":"A comedy classic that plays in full — free and legal from Internet Archive.","hdFile":"little_men.mp4","hdSizeMb":519},
 {"id":"hearts_in_bondage","title":"Hearts In Bondage","year":1936,"genre":"Drama","license":"Public domain","file":"hearts_in_bondage_512kb.mp4","sizeMb":230,"quality":"SD","blurb":"A drama classic that plays in full — free and legal from Internet Archive.","hdFile":"hearts_in_bondage.mp4","hdSizeMb":329},
 {"id":"go_down_death","title":"Go Down, Death!","year":1944,"genre":"Drama","license":"Public domain","file":"go_down_death_512kb.mp4","sizeMb":235,"quality":"SD","blurb":"A drama classic that plays in full — free and legal from Internet Archive.","hdFile":"go_down_death.mp4","hdSizeMb":337},
 {"id":"TheAdmiralWasaLadyEdmondOBrien1950mooorip","title":"The Admiral Was A Lady","year":1950,"genre":"Comedy","license":"Public domain","file":"TheAdmiralWasaLadyEdmondOBrien1950mooorip_512kb.mp4","sizeMb":377,"quality":"SD","blurb":"A comedy classic that plays in full — free and legal from Internet Archive.","hdFile":"TheAdmiralWasaLadyEdmondOBrien1950mooorip.mp4","hdSizeMb":540},
 {"id":"dawn_of_the_great_divide","title":"Dawn of the Great Divide","year":1942,"genre":"Drama","license":"Public domain","file":"dawn_of_the_great_divide_512kb.mp4","sizeMb":303,"quality":"SD","blurb":"A drama classic that plays in full — free and legal from Internet Archive.","hdFile":"dawn_of_the_great_divide.mp4","hdSizeMb":434},
 {"id":"south_of_santa_fe","title":"South of Santa Fe","year":1942,"genre":"Drama","license":"Public domain","file":"south_of_santa_fe_512kb.mp4","sizeMb":231,"quality":"SD","blurb":"A drama classic that plays in full — free and legal from Internet Archive.","hdFile":"south_of_santa_fe.mp4","hdSizeMb":331},
 {"id":"The_Hunchback_of_Notre_Dame","title":"The Hunchback of Notre Dame","year":1923,"genre":"Drama","license":"Public domain","file":"The_Hunchback_of_Notre_Dame_512kb.mp4","sizeMb":439,"quality":"SD","blurb":"A drama classic that plays in full — free and legal from Internet Archive."},
 {"id":"The_Fatal_Hour","title":"The Fatal Hour","year":1940,"genre":"Noir","license":"Public domain","file":"The_Fatal_Hour_512kb.mp4","sizeMb":280,"quality":"SD","blurb":"A noir classic that plays in full — free and legal from Internet Archive.","hdFile":"The_Fatal_Hour.mp4","hdSizeMb":788},
 {"id":"seven_were_saved","title":"Seven Were Saved","year":1947,"genre":"Drama","license":"Public domain","file":"seven_were_saved_512kb.mp4","sizeMb":314,"quality":"SD","blurb":"A drama classic that plays in full — free and legal from Internet Archive.","hdFile":"seven_were_saved.mp4","hdSizeMb":450},
 {"id":"ThreeCameHomeClaudetteColbertHankrip","title":"Three Came Home","year":1950,"genre":"Action","license":"Public domain","file":"ThreeCameHomeClaudetteColbertHankrip_512kb.mp4","sizeMb":437,"quality":"SD","blurb":"A action classic that plays in full — free and legal from Internet Archive.","hdFile":"ThreeCameHomeClaudetteColbertHankrip.mp4","hdSizeMb":626},
 {"id":"northwest_trail","title":"Northwest Trail","year":1945,"genre":"Drama","license":"Public domain","file":"northwest_trail_512kb.mp4","sizeMb":263,"quality":"SD","blurb":"A drama classic that plays in full — free and legal from Internet Archive.","hdFile":"northwest_trail.mp4","hdSizeMb":376},
 {"id":"Santa_Fe_Trail","title":"Santa Fe Trail","year":1940,"genre":"Western","license":"Public domain","file":"Santa_Fe_Trail_512kb.mp4","sizeMb":477,"quality":"SD","blurb":"A western classic that plays in full — free and legal from Internet Archive.","hdFile":"Santa_Fe_Trail.mp4","hdSizeMb":684},
 {"id":"saddle_mountain_roundup_mp4","title":"Saddle Mountain Roundup","year":1941,"genre":"Western","license":"Public domain","file":"saddle_mountain_roundup_512kb.mp4","sizeMb":248,"quality":"SD","blurb":"A western classic that plays in full — free and legal from Internet Archive.","hdFile":"saddle_mountain_roundup.mp4","hdSizeMb":573},
 {"id":"Milky_Way_movie","title":"The Milky Way","year":1936,"genre":"Comedy","license":"Public domain","file":"Milky_Way_512kb.mp4","sizeMb":378,"quality":"SD","blurb":"A comedy classic that plays in full — free and legal from Internet Archive.","hdFile":"Milky_Way.mp4","hdSizeMb":546},
 {"id":"fatal_hour","title":"Fatal Hour","year":1940,"genre":"Noir","license":"Public domain","file":"fatal_hour_512kb.mp4","sizeMb":267,"quality":"SD","blurb":"A noir classic that plays in full — free and legal from Internet Archive.","hdFile":"fatal_hour.mp4","hdSizeMb":382},
 {"id":"The_Sign_OF_Four","title":"The Sign Of Four","year":1932,"genre":"Noir","license":"Public domain","file":"The_Sign_Of_Four_512kb.mp4","sizeMb":317,"quality":"SD","blurb":"A noir classic that plays in full — free and legal from Internet Archive.","hdFile":"The_Sign_Of_Four.mp4","hdSizeMb":455},
 {"id":"windjammer","title":"Windjammer","year":1937,"genre":"Drama","license":"Public domain","file":"windjammer_512kb.mp4","sizeMb":250,"quality":"SD","blurb":"A drama classic that plays in full — free and legal from Internet Archive.","hdFile":"windjammer.mp4","hdSizeMb":358},
 {"id":"house_of_secrets","title":"House of Secrets","year":1936,"genre":"Noir","license":"Public domain","file":"house_of_secrets_512kb.mp4","sizeMb":298,"quality":"SD","blurb":"A noir classic that plays in full — free and legal from Internet Archive.","hdFile":"house_of_secrets.mp4","hdSizeMb":426},
 {"id":"captain_calamity","title":"Captain Calamity","year":1936,"genre":"Action","license":"Public domain","file":"captain_calamity_512kb.mp4","sizeMb":264,"quality":"SD","blurb":"A action classic that plays in full — free and legal from Internet Archive.","hdFile":"captain_calamity.mp4","hdSizeMb":379},
 {"id":"double_exposure","title":"Double Exposure","year":1944,"genre":"Drama","license":"Public domain","file":"double_exposure_512kb.mp4","sizeMb":272,"quality":"SD","blurb":"A drama classic that plays in full — free and legal from Internet Archive.","hdFile":"double_exposure.mp4","hdSizeMb":390},
 {"id":"shock","title":"Shock","year":1946,"genre":"Horror","license":"Public domain","file":"Shock_512kb.mp4","sizeMb":303,"quality":"SD","blurb":"A horror classic that plays in full — free and legal from Internet Archive.","hdFile":"Shock.mp4","hdSizeMb":433},
 {"id":"Terror_By_Night","title":"Terror By Night","year":1946,"genre":"Noir","license":"Public domain","file":"Terror_By_Night_512kb.mp4","sizeMb":254,"quality":"SD","blurb":"A noir classic that plays in full — free and legal from Internet Archive.","hdFile":"Terror_By_Night.mp4","hdSizeMb":365},
 {"id":"TheWomanInGreen1945","title":"The Woman In Green","year":1945,"genre":"Noir","license":"Public domain","file":"TheWomanInGreen.mp4","sizeMb":549,"quality":"SD","blurb":"A noir classic that plays in full — free and legal from Internet Archive."},
 {"id":"Napoleon_","title":"Napoleon","year":1955,"genre":"Drama","license":"Public domain","file":"Napoleon_512kb.mp4","sizeMb":501,"quality":"SD","blurb":"A drama classic that plays in full — free and legal from Internet Archive.","hdFile":"Napoleon.mp4","hdSizeMb":741},
 {"id":"indestructible_man","title":"Indestructible Man","year":1955,"genre":"Drama","license":"Public domain","file":"indestructible_man_512kb.mp4","sizeMb":310,"quality":"SD","blurb":"A drama classic that plays in full — free and legal from Internet Archive.","hdFile":"indestructible_man.mp4","hdSizeMb":444},
 {"id":"BlackDragons","title":"Black Dragons","year":1942,"genre":"Sci-Fi","license":"Public domain","file":"BlackDragons_512kb.mp4","sizeMb":269,"quality":"SD","blurb":"A sci-fi classic that plays in full — free and legal from Internet Archive.","hdFile":"BlackDragons.mp4","hdSizeMb":387},
 {"id":"SherlockHolmes-TheWomanInGreen","title":"Sherlock Holmes - The Woman In Green","year":1945,"genre":"Drama","license":"Public domain","file":"SHERLOCK_HOLMES_THE_WOMAN_IN_GREEN.mp4","sizeMb":403,"quality":"SD","blurb":"A drama classic that plays in full — free and legal from Internet Archive."},
 {"id":"bride_of_a_gorilla","title":"Bride of the Gorilla","year":1951,"genre":"Horror","license":"Public domain","file":"bride_of_a_gorilla_512kb.mp4","sizeMb":246,"quality":"SD","blurb":"A horror classic that plays in full — free and legal from Internet Archive.","hdFile":"bride_of_a_gorilla.mp4","hdSizeMb":353},
 {"id":"paradise_express","title":"Paradise Express","year":1937,"genre":"Drama","license":"Public domain","file":"paradise_express_512kb.mp4","sizeMb":223,"quality":"SD","blurb":"A drama classic that plays in full — free and legal from Internet Archive.","hdFile":"paradise_express.mp4","hdSizeMb":329},
 {"id":"TheSoutherner","title":"The Southerner","year":1945,"genre":"Drama","license":"Public domain","file":"TheSoutherner_512kb.mp4","sizeMb":400,"quality":"SD","blurb":"A drama classic that plays in full — free and legal from Internet Archive.","hdFile":"TheSoutherner.mp4","hdSizeMb":573},
 {"id":"CC_1918_xx_xx_TripleTrouble","title":"Charlie Chaplin's Triple Trouble","year":1918,"genre":"Comedy","license":"Public domain","file":"CC_1918_xx_xx_TripleTrouble_512kb.mp4","sizeMb":119,"quality":"SD","blurb":"A comedy classic that plays in full — free and legal from Internet Archive."},
 {"id":"The_Big_Combo_1955","title":"The Big Combo","year":1955,"genre":"Drama","license":"Public domain","file":"Big_Combo_1955.mp4","sizeMb":545,"quality":"SD","blurb":"A drama classic that plays in full — free and legal from Internet Archive."},
 {"id":"waterfront","title":"Waterfront","year":1944,"genre":"Action","license":"Public domain","file":"waterfront_512kb.mp4","sizeMb":279,"quality":"SD","blurb":"A action classic that plays in full — free and legal from Internet Archive.","hdFile":"waterfront.mp4","hdSizeMb":399},
 {"id":"ParlorBedroomandBath","title":"Parlor, Bedroom and Bath","year":1931,"genre":"Comedy","license":"Public domain","file":"Parlor_Bedroom_and_Bath_512kb.mp4","sizeMb":316,"quality":"SD","blurb":"A comedy classic that plays in full — free and legal from Internet Archive.","hdFile":"Parlor_Bedroom_and_Bath.mp4","hdSizeMb":454},
 {"id":"TheSheik","title":"The Sheik","year":1921,"genre":"Action","license":"Public domain","file":"TheSheik_512kb.mp4","sizeMb":367,"quality":"SD","blurb":"A action classic that plays in full — free and legal from Internet Archive.","hdFile":"TheSheik.mp4","hdSizeMb":536},
 {"id":"SheriffofTombstone","title":"Sheriff of Tombstone","year":1941,"genre":"Western","license":"Public domain","file":"SheriffofTombstone_512kb.mp4","sizeMb":231,"quality":"SD","blurb":"A western classic that plays in full — free and legal from Internet Archive.","hdFile":"SheriffofTombstone.mp4","hdSizeMb":333},
 {"id":"renfrew_of_the_royal_mounted","title":"Renfrew of the Royal Mounted","year":1937,"genre":"Action","license":"Public domain","file":"renfrew_of_the_royal_mounted_512kb.mp4","sizeMb":245,"quality":"SD","blurb":"A action classic that plays in full — free and legal from Internet Archive.","hdFile":"renfrew_of_the_royal_mounted.mp4","hdSizeMb":351},
 {"id":"TheMarinesareComing","title":"The Marines Are Coming","year":1934,"genre":"Action","license":"Public domain","file":"TheMarinesareComing_512kb.mp4","sizeMb":341,"quality":"SD","blurb":"A action classic that plays in full — free and legal from Internet Archive.","hdFile":"TheMarinesareComing.mp4","hdSizeMb":444},
 {"id":"kid_dynamite","title":"Kid Dynamite","year":1943,"genre":"Comedy","license":"Public domain","file":"kid_dynamite_512kb.mp4","sizeMb":287,"quality":"SD","blurb":"A comedy classic that plays in full — free and legal from Internet Archive.","hdFile":"kid_dynamitearchive.mp4","hdSizeMb":413},
 {"id":"SirArthurConanDoyleSpeaks_272","title":"Arthur Conan Doyle","year":1927,"genre":"Drama","license":"Public domain","file":"SirArthurConanDoyle_512kb.mp4","sizeMb":44,"quality":"SD","blurb":"A drama classic that plays in full — free and legal from Internet Archive.","hdFile":"SirArthurConanDoyle.mp4","hdSizeMb":77},
 {"id":"rain1932","title":"Rain","year":1932,"genre":"Drama","license":"Public domain","file":"Rain_512kb.mp4","sizeMb":408,"quality":"SD","blurb":"A drama classic that plays in full — free and legal from Internet Archive.","hdFile":"Rain.mp4","hdSizeMb":585},
 {"id":"TheFrontPage1931AdolpheMenjouPatOBrienLewismiles","title":"The Front Page","year":1931,"genre":"Comedy","license":"Public domain","file":"TheFrontPage1931AdolpheMenjouPatOBrienLewismiles_512kb.mp4","sizeMb":435,"quality":"SD","blurb":"A comedy classic that plays in full — free and legal from Internet Archive.","hdFile":"TheFrontPage1931AdolpheMenjouPatOBrienLewismiles.mp4","hdSizeMb":626},
 {"id":"ClassicCinemaOnline_PublicDomain_TheLawlessFrontier","title":"The Lawless Frontier","year":1934,"genre":"Drama","license":"Public domain","file":"ClassicCinemaOnline--PublicDomain--TheLawlessFrontier_64kb.mp4","sizeMb":55,"quality":"SD","blurb":"A drama classic that plays in full — free and legal from Internet Archive.","hdFile":"ClassicCinemaOnline--PublicDomain--TheLawlessFrontier.mp4","hdSizeMb":309},
 {"id":"ArizonaDays","title":"Arizona Days","year":1928,"genre":"Western","license":"Public domain","file":"arizonadays_512kb.mp4","sizeMb":192,"quality":"SD","blurb":"A western classic that plays in full — free and legal from Internet Archive."},
 {"id":"machine_gun_mama_1944","title":"Machine Gun Mama","year":1944,"genre":"Comedy","license":"Public domain","file":"machine_gun_mama_1944_512kb.mp4","sizeMb":262,"quality":"SD","blurb":"A comedy classic that plays in full — free and legal from Internet Archive.","hdFile":"machine_gun_mama_1944.mp4","hdSizeMb":375},
 {"id":"cavalcade_of_the_west","title":"Cavalcade of the West","year":1936,"genre":"Western","license":"Public domain","file":"cavalcade_of_the_west_512kb.mp4","sizeMb":258,"quality":"SD","blurb":"A western classic that plays in full — free and legal from Internet Archive.","hdFile":"cavalcade_of_the_west.mp4","hdSizeMb":377},
 {"id":"dracula-colorized","title":"Dracula 1931 colorized (Bela Lugosi)","year":1931,"genre":"Horror","license":"Public domain","file":"Dracula 1931.mp4","sizeMb":717,"quality":"SD","blurb":"A horror classic that plays in full — free and legal from Internet Archive."},
 {"id":"phantom_patrol","title":"Phantom Patrol","year":1936,"genre":"Drama","license":"Public domain","file":"phantom_patrol.mp4","sizeMb":333,"quality":"SD","blurb":"A drama classic that plays in full — free and legal from Internet Archive."},
 {"id":"TheSnowCreature","title":"The Snow Creature","year":1954,"genre":"Drama","license":"Public domain","file":"TheSnowCreature_512kb.mp4","sizeMb":309,"quality":"SD","blurb":"A drama classic that plays in full — free and legal from Internet Archive.","hdFile":"TheSnowCreature.mp4","hdSizeMb":441},
 {"id":"war_babies","title":"War Babies","year":1932,"genre":"Comedy","license":"Public domain","file":"war_babies_512kb.mp4","sizeMb":41,"quality":"SD","blurb":"A comedy classic that plays in full — free and legal from Internet Archive.","hdFile":"war_babies.mp4","hdSizeMb":58},
 {"id":"all.-about.-eve.-1950.720p","title":"All About Eve (1950)","year":1950,"genre":"Drama","license":"Public domain","file":"All.About.Eve.1950.720p.BluRay.x264-[YTS.AG].mp4","sizeMb":1038,"quality":"SD","blurb":"A drama classic that plays in full — free and legal from Internet Archive."},
 {"id":"DeadMenWalk","title":"Dead Men Walk","year":1943,"genre":"Horror","license":"Public domain","file":"DeadMenWalk.mp4","sizeMb":394,"quality":"SD","blurb":"A horror classic that plays in full — free and legal from Internet Archive."},
 {"id":"captain_calamity_1936","title":"Captain Calamity","year":1936,"genre":"Noir","license":"Public domain","file":"captain_calamity_512kb.mp4","sizeMb":249,"quality":"SD","blurb":"A noir classic that plays in full — free and legal from Internet Archive.","hdFile":"captain_calamity.mp4","hdSizeMb":633},
 {"id":"neath_brooklyn_bridge","title":"'Neath Brooklyn Bridge","year":1942,"genre":"Comedy","license":"Public domain","file":"neath_brooklyn_bridge_512kb.mp4","sizeMb":265,"quality":"SD","blurb":"A comedy classic that plays in full — free and legal from Internet Archive.","hdFile":"neath_the_brooklyn_bridge.mp4","hdSizeMb":381},
 {"id":"ThatUncertainFeeling","title":"That Uncertain Feeling","year":1941,"genre":"Comedy","license":"Public domain","file":"ThatUncertainFeeling_512kb.mp4","sizeMb":356,"quality":"SD","blurb":"A comedy classic that plays in full — free and legal from Internet Archive.","hdFile":"ThatUncertainFeeling.mp4","hdSizeMb":520},
 {"id":"harolddiddlebock","title":"The Sin of Harold Diddlebock","year":1947,"genre":"Comedy","license":"Public domain","file":"harolddiddlebock_512kb.mp4","sizeMb":385,"quality":"SD","blurb":"A comedy classic that plays in full — free and legal from Internet Archive."},
 {"id":"convicts_code","title":"Convict's Code","year":1939,"genre":"Drama","license":"Public domain","file":"convicts_code_512kb.mp4","sizeMb":274,"quality":"SD","blurb":"A drama classic that plays in full — free and legal from Internet Archive.","hdFile":"convicts_code.mp4","hdSizeMb":392},
 {"id":"little_lord_fauntleroy","title":"Little Lord Fauntleroy","year":1936,"genre":"Drama","license":"Public domain","file":"little_lord_fauntleroy_512kb.mp4","sizeMb":439,"quality":"SD","blurb":"A drama classic that plays in full — free and legal from Internet Archive.","hdFile":"little_lord_fauntleroy.mp4","hdSizeMb":629},
 {"id":"sos_your_aunt_emma_1942","title":"So's Your Aunt Emma","year":1942,"genre":"Comedy","license":"Public domain","file":"sos_your_aunt_emma_512kb.mp4","sizeMb":256,"quality":"SD","blurb":"A comedy classic that plays in full — free and legal from Internet Archive.","hdFile":"sos_your_aunt_emma.mp4","hdSizeMb":669},
 {"id":"MudandSand","title":"Mud and Sand","year":1922,"genre":"Comedy","license":"Public domain","file":"MudandSand_512kb.mp4","sizeMb":172,"quality":"SD","blurb":"A comedy classic that plays in full — free and legal from Internet Archive."},
 {"id":"presidents_mystery","title":"President's Mystery, The","year":1936,"genre":"Noir","license":"Public domain","file":"presidents_mystery_512kb.mp4","sizeMb":231,"quality":"SD","blurb":"A noir classic that plays in full — free and legal from Internet Archive.","hdFile":"presidents_mystery.mp4","hdSizeMb":330},
 {"id":"renegade_girl","title":"Renegade Girl","year":1946,"genre":"Drama","license":"Public domain","file":"renegade_girl_512kb.mp4","sizeMb":287,"quality":"SD","blurb":"A drama classic that plays in full — free and legal from Internet Archive.","hdFile":"renegade_girl.mp4","hdSizeMb":411},
 {"id":"war_dogs","title":"War Dogs","year":1942,"genre":"Action","license":"Public domain","file":"war_dogs_512kb.mp4","sizeMb":279,"quality":"SD","blurb":"A action classic that plays in full — free and legal from Internet Archive.","hdFile":"war_dogs.mp4","hdSizeMb":399},
 {"id":"Test_Tube_Babies_1948","title":"Test Tube Babies","year":1948,"genre":"Drama","license":"Public domain","file":"Test_Tube_Babies_1948_512kb.mp4","sizeMb":222,"quality":"SD","blurb":"A drama classic that plays in full — free and legal from Internet Archive.","hdFile":"Test_Tube_Babies_1948.mp4","hdSizeMb":475},
 {"id":"Timetable1956","title":"Timetable (aka Time Table)","year":1956,"genre":"Noir","license":"Public domain","file":"Timetable1956.mp4","sizeMb":499,"quality":"SD","blurb":"A noir classic that plays in full — free and legal from Internet Archive."},
 {"id":"TheBigTrees720p1952","title":"The Big Trees","year":1952,"genre":"Western","license":"Public domain","file":"TheBigTrees720p.mp4","sizeMb":630,"quality":"SD","blurb":"A western classic that plays in full — free and legal from Internet Archive."},
 {"id":"humanbondage","title":"Of Human Bondage","year":1934,"genre":"Action","license":"Public domain","file":"HUMANBONDAGE_512kb.mp4","sizeMb":357,"quality":"SD","blurb":"A action classic that plays in full — free and legal from Internet Archive.","hdFile":"HUMANBONDAGE.mp4","hdSizeMb":516},
 {"id":"The_Son_of_Monte_Cristo","title":"The Son of Monte Cristo","year":1940,"genre":"Action","license":"Public domain","file":"The_Son_of_Monte_Cristo_512kb.mp4","sizeMb":464,"quality":"SD","blurb":"A action classic that plays in full — free and legal from Internet Archive.","hdFile":"The_Son_of_Monte_Cristo.mp4","hdSizeMb":635},
 {"id":"midnight_phantom_1935","title":"Midnight Phantom","year":1935,"genre":"Noir","license":"Public domain","file":"midnight_phantom_512kb.mp4","sizeMb":233,"quality":"SD","blurb":"A noir classic that plays in full — free and legal from Internet Archive.","hdFile":"midnight_phantom.mp4","hdSizeMb":616},
 {"id":"Yellowneck1955cosmo","title":"Yellowneck","year":1955,"genre":"Action","license":"Public domain","file":"Yellowneck1955cosmo_512kb.mp4","sizeMb":362,"quality":"SD","blurb":"A action classic that plays in full — free and legal from Internet Archive.","hdFile":"Yellowneck1955cosmo.mp4","hdSizeMb":520},
 {"id":"The_Thirteenth_Guest","title":"The Thirteenth Guest","year":1932,"genre":"Noir","license":"Public domain","file":"The_Thirteenth_Guest_512kb.mp4","sizeMb":329,"quality":"SD","blurb":"A noir classic that plays in full — free and legal from Internet Archive.","hdFile":"The_Thirteenth_Guest.mp4","hdSizeMb":691},
 {"id":"TheRangeFeud1931-BuckJonesAndJohnWayne","title":"The Range Feud (1931) - Buck Jones and John Wayne","year":1931,"genre":"Western","license":"Public domain","file":"TheRangeFeud1931-buckJonesAndJohnWayne_512kb.mp4","sizeMb":248,"quality":"SD","blurb":"A western classic that plays in full — free and legal from Internet Archive.","hdFile":"TheRangeFeud1931-buckJonesAndJohnWayne.mp4","hdSizeMb":360},
 {"id":"thepayoff","title":"The Pay Off (1935)","year":1935,"genre":"Drama","license":"Public domain","file":"The_pay_off_1935_512kb.mp4","sizeMb":312,"quality":"SD","blurb":"A drama classic that plays in full — free and legal from Internet Archive.","hdFile":"The_pay_off_1935.mp4","hdSizeMb":452},
 {"id":"DonQuixote","title":"Adventures of Don Quixote","year":1933,"genre":"Action","license":"Public domain","file":"DonQuixote_512kb.mp4","sizeMb":239,"quality":"SD","blurb":"A action classic that plays in full — free and legal from Internet Archive.","hdFile":"DonQuixote.mp4","hdSizeMb":345},
 {"id":"ill_give_my_life","title":"I'll Give My Life","year":1960,"genre":"Drama","license":"Public domain","file":"illgivemylife_512kb.mp4","sizeMb":344,"quality":"SD","blurb":"A drama classic that plays in full — free and legal from Internet Archive.","hdFile":"illgivemylife.mp4","hdSizeMb":812},
 {"id":"RC_SwampWomen","title":"Swamp Women","year":1955,"genre":"Drama","license":"Public domain","file":"RC_SwampWomen_512kb.mp4","sizeMb":299,"quality":"SD","blurb":"A drama classic that plays in full — free and legal from Internet Archive.","hdFile":"RC_SwampWomen.mp4","hdSizeMb":429},
 {"id":"BuckskinFrontier1943","title":"Buckskin Frontier","year":1943,"genre":"Western","license":"Public domain","file":"BuckskinFrontier720p.mp4","sizeMb":487,"quality":"SD","blurb":"A western classic that plays in full — free and legal from Internet Archive."},
 {"id":"lets_get_tough","title":"Let's Get Tough","year":1942,"genre":"Comedy","license":"Public domain","file":"lets_get_tough_512kb.mp4","sizeMb":236,"quality":"SD","blurb":"A comedy classic that plays in full — free and legal from Internet Archive.","hdFile":"lets_get_tough.mp4","hdSizeMb":338},
 {"id":"danger_lights","title":"Danger Lights","year":1930,"genre":"Drama","license":"Public domain","file":"danger_lights_512kb.mp4","sizeMb":239,"quality":"SD","blurb":"A drama classic that plays in full — free and legal from Internet Archive.","hdFile":"danger_lights.mp4","hdSizeMb":342},
 {"id":"farewell_to_arms","title":"Farewell to Arms, A","year":1932,"genre":"Drama","license":"Public domain","file":"farewell_to_arms_512kb.mp4","sizeMb":342,"quality":"SD","blurb":"A drama classic that plays in full — free and legal from Internet Archive.","hdFile":"farewell_to_arms.mp4","hdSizeMb":490},
 {"id":"PhantomExpress","title":"The Phantom Express","year":1932,"genre":"Drama","license":"Public domain","file":"PhantomExpress_512kb.mp4","sizeMb":284,"quality":"SD","blurb":"A drama classic that plays in full — free and legal from Internet Archive.","hdFile":"PhantomExpress.mp4","hdSizeMb":407},
 {"id":"million_dollar_weekend","title":"Million Dollar Weekend","year":1948,"genre":"Comedy","license":"Public domain","file":"million_dollar_weekend_512kb.mp4","sizeMb":314,"quality":"SD","blurb":"A comedy classic that plays in full — free and legal from Internet Archive.","hdFile":"million_dollar_weekend.mp4","hdSizeMb":451},
 {"id":"barefoot_boy_1938","title":"Barefoot Boy","year":1938,"genre":"Noir","license":"Public domain","file":"barefoot_boy_512kb.mp4","sizeMb":246,"quality":"SD","blurb":"A noir classic that plays in full — free and legal from Internet Archive.","hdFile":"barefoot_boy.mp4","hdSizeMb":650},
 {"id":"danger_ahead","title":"Danger Ahead","year":1935,"genre":"Noir","license":"Public domain","file":"danger_ahead_512kb.mp4","sizeMb":257,"quality":"SD","blurb":"A noir classic that plays in full — free and legal from Internet Archive.","hdFile":"danger_ahead.mp4","hdSizeMb":368},
 {"id":"C-Man","title":"C-Man","year":1949,"genre":"Noir","license":"Public domain","file":"C-Man_512kb.mp4","sizeMb":368,"quality":"SD","blurb":"A noir classic that plays in full — free and legal from Internet Archive.","hdFile":"C-Man.mp4","hdSizeMb":477},
 {"id":"GhostsontheLoose","title":"Ghosts on the Loose","year":1943,"genre":"Horror","license":"Public domain","file":"GhostsontheLoose_512kb.mp4","sizeMb":280,"quality":"SD","blurb":"A horror classic that plays in full — free and legal from Internet Archive.","hdFile":"GhostsontheLoose.mp4","hdSizeMb":403},
 {"id":"long_shot","title":"Long Shot, The","year":1939,"genre":"Drama","license":"Public domain","file":"long_shot_512kb.mp4","sizeMb":295,"quality":"SD","blurb":"A drama classic that plays in full — free and legal from Internet Archive.","hdFile":"long_shot.mp4","hdSizeMb":422},
 {"id":"TeenageDevilDolls","title":"Teenage Devil Dolls","year":1955,"genre":"Noir","license":"Public domain","file":"TeenageDevilDolls_512kb.mp4","sizeMb":254,"quality":"SD","blurb":"A noir classic that plays in full — free and legal from Internet Archive.","hdFile":"TeenageDevilDolls.mp4","hdSizeMb":366},
 {"id":"sundowners","title":"Sundowners","year":1950,"genre":"Drama","license":"Public domain","file":"sundowners_512kb.mp4","sizeMb":344,"quality":"SD","blurb":"A drama classic that plays in full — free and legal from Internet Archive.","hdFile":"sundowners.mp4","hdSizeMb":493},
 {"id":"my_pal_trigger","title":"My Pal Trigger","year":1946,"genre":"Western","license":"Public domain","file":"my_pal_trigger_512kb.mp4","sizeMb":343,"quality":"SD","blurb":"A western classic that plays in full — free and legal from Internet Archive.","hdFile":"my_pal_trigger.mp4","hdSizeMb":966},
 {"id":"TheGreatDanPatch720p1949","title":"The Great Dan Patch","year":1949,"genre":"Action","license":"Public domain","file":"TheGreatDanPatch720p.mp4","sizeMb":725,"quality":"SD","blurb":"A action classic that plays in full — free and legal from Internet Archive."},
 {"id":"last_time_i_saw_paris","title":"Last Time I Saw Paris, The","year":1954,"genre":"Drama","license":"Public domain","file":"last_time_i_saw_paris_512kb.mp4","sizeMb":505,"quality":"SD","blurb":"A drama classic that plays in full — free and legal from Internet Archive.","hdFile":"last_time_i_saw_paris.mp4","hdSizeMb":725},
 {"id":"Trapped_","title":"Trapped","year":1949,"genre":"Noir","license":"Public domain","file":"Trapped_512kb.mp4","sizeMb":340,"quality":"SD","blurb":"A noir classic that plays in full — free and legal from Internet Archive.","hdFile":"Trapped.mp4","hdSizeMb":488},
 {"id":"undercover_agent","title":"Undercover Agent","year":1939,"genre":"Drama","license":"Public domain","file":"undercover_agent_512kb.mp4","sizeMb":211,"quality":"SD","blurb":"A drama classic that plays in full — free and legal from Internet Archive.","hdFile":"undercover_agent.mp4","hdSizeMb":310},
 {"id":"Mr._Wong_Detective","title":"Mr. Wong, Detective","year":1938,"genre":"Noir","license":"Public domain","file":"Mr._Wong_Detective_512kb.mp4","sizeMb":290,"quality":"SD","blurb":"A noir classic that plays in full — free and legal from Internet Archive.","hdFile":"Mr._Wong_Detective.mp4","hdSizeMb":901},
 {"id":"Murder_At_The_Baskervilles","title":"Murder At The Baskervilles","year":1937,"genre":"Noir","license":"Public domain","file":"Murder_At_The_Baskervilles_512kb.mp4","sizeMb":286,"quality":"SD","blurb":"A noir classic that plays in full — free and legal from Internet Archive.","hdFile":"Murder_At_The_Baskervilles.mp4","hdSizeMb":410},
 {"id":"murder_on_the_campus","title":"Murder on the Campus","year":1933,"genre":"Noir","license":"Public domain","file":"murder_on_the_campus_512kb.mp4","sizeMb":303,"quality":"SD","blurb":"A noir classic that plays in full — free and legal from Internet Archive.","hdFile":"murder_on_the_campus.mp4","hdSizeMb":434},
 {"id":"state_department","title":"State Department: File 649","year":1949,"genre":"Drama","license":"Public domain","file":"state_department_512kb.mp4","sizeMb":363,"quality":"SD","blurb":"A drama classic that plays in full — free and legal from Internet Archive.","hdFile":"state_department.mp4","hdSizeMb":919},
 {"id":"quicksand.","title":"Quicksand","year":1950,"genre":"Noir","license":"Public domain","file":"QUICKSAND_512kb.mp4","sizeMb":344,"quality":"SD","blurb":"A noir classic that plays in full — free and legal from Internet Archive.","hdFile":"QUICKSAND.mp4","hdSizeMb":499},
 {"id":"high-and-low","title":"High And Low","year":1963,"genre":"Noir","license":"Public domain","file":"High and Low.mp4","sizeMb":847,"quality":"SD","blurb":"A noir classic that plays in full — free and legal from Internet Archive."},
 {"id":"3StoogesPilot","title":"\"The Three Stooges\" Failed Pilot","year":1949,"genre":"Action","license":"Public domain","file":"ThreeStooges1949FailedPilot_512kb.mp4","sizeMb":84,"quality":"SD","blurb":"A action classic that plays in full — free and legal from Internet Archive.","hdFile":"ThreeStooges1949FailedPilot.mp4","hdSizeMb":123},
 {"id":"Two_Dollar_Bettor_movie","title":"Two Dollar Bettor","year":1951,"genre":"Drama","license":"Public domain","file":"Two_Dollar_Bettor_512kb.mp4","sizeMb":311,"quality":"SD","blurb":"A drama classic that plays in full — free and legal from Internet Archive.","hdFile":"Two_Dollar_Bettor.mp4","hdSizeMb":446},
 {"id":"last_alarm","title":"Last Alarm","year":1940,"genre":"Noir","license":"Public domain","file":"last_alarm_512kb.mp4","sizeMb":233,"quality":"SD","blurb":"A noir classic that plays in full — free and legal from Internet Archive.","hdFile":"last_alarm.mp4","hdSizeMb":333},
 {"id":"ACloseCallForBostonBlackie","title":"A Close Call for Boston Blackie","year":1946,"genre":"Noir","license":"Public domain","file":"ACloseCallForBostonBlackie.mp4","sizeMb":373,"quality":"SD","blurb":"A noir classic that plays in full — free and legal from Internet Archive."},
 {"id":"The_Atomic_Man_1955","title":"The Atomic Man","year":1955,"genre":"Sci-Fi","license":"Public domain","file":"The_Atomic_Man_1955_512kb.mp4","sizeMb":335,"quality":"SD","blurb":"A sci-fi classic that plays in full — free and legal from Internet Archive.","hdFile":"The_Atomic_Man_1955.mp4","hdSizeMb":482},
 {"id":"Bloodlust.mpeg","title":"Bloodlust!","year":1961,"genre":"Drama","license":"Public domain","file":"Bloodlust_512kb.mp4","sizeMb":297,"quality":"SD","blurb":"A drama classic that plays in full — free and legal from Internet Archive.","hdFile":"Bloodlust.mp4","hdSizeMb":427},
 {"id":"cheers_for_miss_bishop","title":"Cheers for Miss Bishop","year":1941,"genre":"Drama","license":"Public domain","file":"cheers_for_miss_bishop_512kb.mp4","sizeMb":356,"quality":"SD","blurb":"A drama classic that plays in full — free and legal from Internet Archive.","hdFile":"cheers_for_miss_bishop.mp4","hdSizeMb":515},
 {"id":"bowery_blitzkrieg","title":"Bowery Blitzkrieg","year":1941,"genre":"Comedy","license":"Public domain","file":"bowery_blitzkrieg_512kb.mp4","sizeMb":274,"quality":"SD","blurb":"A comedy classic that plays in full — free and legal from Internet Archive.","hdFile":"bowery_blitzkrieg.mp4","hdSizeMb":393},
 {"id":"the_ghost_walks","title":"Ghost Walks, The","year":1934,"genre":"Horror","license":"Public domain","file":"the_ghost_walks_512kb.mp4","sizeMb":277,"quality":"SD","blurb":"A horror classic that plays in full — free and legal from Internet Archive.","hdFile":"the_ghost_walks.mp4","hdSizeMb":396},
 {"id":"WorldGoneMad","title":"The World Gone Mad","year":1933,"genre":"Horror","license":"Public domain","file":"WorldGoneMad_512kb.mp4","sizeMb":310,"quality":"SD","blurb":"A horror classic that plays in full — free and legal from Internet Archive.","hdFile":"WorldGoneMad.mp4","hdSizeMb":444},
 {"id":"call_of_the_wilderness","title":"Call of the Wilderness","year":1932,"genre":"Drama","license":"Public domain","file":"call_of_the_wilderness_512kb.mp4","sizeMb":276,"quality":"SD","blurb":"A drama classic that plays in full — free and legal from Internet Archive.","hdFile":"call_of_the_wilderness.mp4","hdSizeMb":393},
 {"id":"his_double_life","title":"His Double Life","year":1933,"genre":"Comedy","license":"Public domain","file":"his_double_life_512kb.mp4","sizeMb":401,"quality":"SD","blurb":"A comedy classic that plays in full — free and legal from Internet Archive.","hdFile":"his_double_life.mp4","hdSizeMb":574},
 {"id":"panthers_claw","title":"Panther's Claw, The","year":1942,"genre":"Drama","license":"Public domain","file":"panthers_claw_512kb.mp4","sizeMb":308,"quality":"SD","blurb":"A drama classic that plays in full — free and legal from Internet Archive.","hdFile":"panthers_claw.mp4","hdSizeMb":441},
 {"id":"A_Study_In_Scarlet","title":"A Study In Scarlet","year":1933,"genre":"Noir","license":"Public domain","file":"A_Study_In_Scarlet_512kb.mp4","sizeMb":311,"quality":"SD","blurb":"A noir classic that plays in full — free and legal from Internet Archive.","hdFile":"A_Study_In_Scarlet.mp4","hdSizeMb":446},
 {"id":"airborne","title":"Airborne","year":1962,"genre":"Drama","license":"Public domain","file":"airborne_512kb.mp4","sizeMb":362,"quality":"SD","blurb":"A drama classic that plays in full — free and legal from Internet Archive.","hdFile":"airborne.mp4","hdSizeMb":519},
 {"id":"silver_spurs","title":"Silver Spurs","year":1943,"genre":"Drama","license":"Public domain","file":"silver_spurs_512kb.mp4","sizeMb":226,"quality":"SD","blurb":"A drama classic that plays in full — free and legal from Internet Archive.","hdFile":"silver_spurs.mp4","hdSizeMb":331},
 {"id":"second_chorus_1940","title":"Second Chorus","year":1940,"genre":"Musical","license":"Public domain","file":"second_chorus_512kb.mp4","sizeMb":343,"quality":"SD","blurb":"A musical classic that plays in full — free and legal from Internet Archive.","hdFile":"second_chorus.mp4","hdSizeMb":954},
 {"id":"arizona_kid","title":"Arizona Kid, The","year":1939,"genre":"Western","license":"Public domain","file":"arizona_kid_512kb.mp4","sizeMb":232,"quality":"SD","blurb":"A western classic that plays in full — free and legal from Internet Archive.","hdFile":"arizona_kid.mp4","hdSizeMb":332},
 {"id":"StreetScene1931","title":"Street Scene","year":1931,"genre":"Drama","license":"Public domain","file":"StreetScene1931VidorDvdgrand-rip.mp4","sizeMb":463,"quality":"SD","blurb":"A drama classic that plays in full — free and legal from Internet Archive."},
 {"id":"UnderWesternStars","title":"Under Western Stars","year":1938,"genre":"Western","license":"Public domain","file":"UnderWesternStars_512kb.mp4","sizeMb":312,"quality":"SD","blurb":"A western classic that plays in full — free and legal from Internet Archive.","hdFile":"UnderWesternStars.mp4","hdSizeMb":404},
 {"id":"five_minutes_to_live","title":"Five Minutes to Live / AKA Door-to-Door Maniac","year":1961,"genre":"Noir","license":"Public domain","file":"Five_Minutes_to_Live_512kb.mp4","sizeMb":314,"quality":"SD","blurb":"A noir classic that plays in full — free and legal from Internet Archive.","hdFile":"Five_Minutes_to_Live.mp4","hdSizeMb":464},
 {"id":"YodelinKidofPineRidge","title":"Yodelin' Kid from Pine Ridge","year":1937,"genre":"Western","license":"Public domain","file":"YodelinKidofPineRidge.mp4","sizeMb":367,"quality":"SD","blurb":"A western classic that plays in full — free and legal from Internet Archive."},
 {"id":"The_Scar_1948","title":"The Scar","year":1948,"genre":"Noir","license":"Public domain","file":"VTS_03_4_512Kb.mp4","sizeMb":66,"quality":"SD","blurb":"A noir classic that plays in full — free and legal from Internet Archive.","hdFile":"THE_SCAR.mp4","hdSizeMb":515},
 {"id":"TheLittlePrincess1939","title":"The Little Princess","year":1939,"genre":"Drama","license":"Public domain","file":"The_Little_Princess.mp4","sizeMb":580,"quality":"SD","blurb":"A drama classic that plays in full — free and legal from Internet Archive.","hdFile":"TheLittlePrincess1939.mp4","hdSizeMb":950},
 {"id":"LifeWithFather","title":"Life with Father","year":1947,"genre":"Comedy","license":"Public domain","file":"LifeWithFather_512kb.mp4","sizeMb":512,"quality":"SD","blurb":"A comedy classic that plays in full — free and legal from Internet Archive.","hdFile":"LifeWithFather.mp4","hdSizeMb":734},
 {"id":"city_of_missing_girls","title":"City of Missing Girls","year":1941,"genre":"Drama","license":"Public domain","file":"city_of_missing_girls_512kb.mp4","sizeMb":302,"quality":"SD","blurb":"A drama classic that plays in full — free and legal from Internet Archive.","hdFile":"city_of_missing_girls.mp4","hdSizeMb":444},
 {"id":"DorasDunkinDonuts","title":"Dora's Dunkin Donuts","year":1933,"genre":"Comedy","license":"Public domain","file":"AVI_ST_Doras_Dunkin_Donuts.mp4","sizeMb":120,"quality":"SD","blurb":"A comedy classic that plays in full — free and legal from Internet Archive."},
 {"id":"Waltzes_from_Vienna","title":"Waltzes from Vienna","year":1934,"genre":"Musical","license":"Public domain","file":"Waltzes_from_Vienna_512kb.mp4","sizeMb":226,"quality":"SD","blurb":"A musical classic that plays in full — free and legal from Internet Archive.","hdFile":"Waltzes_from_Vienna.mp4","hdSizeMb":746},
 {"id":"lady_in_the_death_house","title":"Lady in the Death House","year":1944,"genre":"Drama","license":"Public domain","file":"lady_in_the_death_house_512kb.mp4","sizeMb":242,"quality":"SD","blurb":"A drama classic that plays in full — free and legal from Internet Archive.","hdFile":"lady_in_the_death_house.mp4","hdSizeMb":346},
 {"id":"LadyofBurlesque","title":"Lady of Burlesque","year":1943,"genre":"Comedy","license":"Public domain","file":"LadyofBurlesque_512kb.mp4","sizeMb":393,"quality":"SD","blurb":"A comedy classic that plays in full — free and legal from Internet Archive.","hdFile":"LadyofBurlesque.mp4","hdSizeMb":565},
 {"id":"Ma_Barkers_Killer_Brood","title":"Ma Barker's Killer Brood","year":1960,"genre":"Noir","license":"Public domain","file":"Ma_Barkers_Killer_Brood_512kb.mp4","sizeMb":383,"quality":"SD","blurb":"A noir classic that plays in full — free and legal from Internet Archive.","hdFile":"Ma_Barkers_Killer_Brood.mp4","hdSizeMb":559},
 {"id":"range_warfare","title":"Range Warfare","year":1935,"genre":"Action","license":"Public domain","file":"range_warfare.mp4","sizeMb":331,"quality":"SD","blurb":"A action classic that plays in full — free and legal from Internet Archive."},
 {"id":"bad_boy","title":"Bad Boy","year":1939,"genre":"Drama","license":"Public domain","file":"bad_boy_512kb.mp4","sizeMb":285,"quality":"SD","blurb":"A drama classic that plays in full — free and legal from Internet Archive.","hdFile":"bad_boy.mp4","hdSizeMb":404},
 {"id":"lumberjack1944","title":"Lumberjack","year":1944,"genre":"Drama","license":"Public domain","file":"lumberjack1944_512kb.mp4","sizeMb":272,"quality":"SD","blurb":"A drama classic that plays in full — free and legal from Internet Archive.","hdFile":"lumberjack1944.mp4","hdSizeMb":398},
 {"id":"Dick_Tracy_Meets_Gruesome_1947","title":"Dick Tracy Meets Gruesome","year":1947,"genre":"Drama","license":"Public domain","file":"Dick_Tracy_Meets_Gruesome_512kb.mp4","sizeMb":283,"quality":"SD","blurb":"A drama classic that plays in full — free and legal from Internet Archive.","hdFile":"Dick_Tracy_Meets_Gruesome.mp4","hdSizeMb":406},
 {"id":"Indestructible_Man_movie","title":"Indestructible Man","year":1956,"genre":"Horror","license":"Public domain","file":"Indestructible_Man_512kb.mp4","sizeMb":307,"quality":"SD","blurb":"A horror classic that plays in full — free and legal from Internet Archive.","hdFile":"Indestructible_Man.mp4","hdSizeMb":440},
 {"id":"The_Killer_Shrews","title":"Killer Shrews","year":1959,"genre":"Drama","license":"Public domain","file":"The_Killer_Shrews_512kb.mp4","sizeMb":300,"quality":"SD","blurb":"A drama classic that plays in full — free and legal from Internet Archive.","hdFile":"The_Killer_Shrews.mp4","hdSizeMb":430},
 {"id":"the_million_dollar_kid","title":"Million Dollar Kid","year":1944,"genre":"Comedy","license":"Public domain","file":"the_million_dollar_kid_512kb.mp4","sizeMb":280,"quality":"SD","blurb":"A comedy classic that plays in full — free and legal from Internet Archive.","hdFile":"the_million_dollar_kid.mp4","hdSizeMb":402},
 {"id":"missing_corpse","title":"Missing Corpse","year":1945,"genre":"Drama","license":"Public domain","file":"missing_corpse_512kb.mp4","sizeMb":259,"quality":"SD","blurb":"A drama classic that plays in full — free and legal from Internet Archive.","hdFile":"missing_corpse.mp4","hdSizeMb":385},
 {"id":"Horrors_of_Spider_Island","title":"Horrors of Spider Island","year":1962,"genre":"Horror","license":"Public domain","file":"Horrors_of_Spider_Island.mp4","sizeMb":466,"quality":"SD","blurb":"A horror classic that plays in full — free and legal from Internet Archive."},
 {"id":"rough_riders_roundup","title":"Rough Riders' Round-up","year":1939,"genre":"Western","license":"Public domain","file":"M4V10004.MP4","sizeMb":108,"quality":"SD","blurb":"A western classic that plays in full — free and legal from Internet Archive.","hdFile":"M4V10004.mp4","hdSizeMb":333},
 {"id":"Seven_Doors_to_Death","title":"Seven Doors to Death","year":1944,"genre":"Noir","license":"Public domain","file":"Seven_Doors_to_Death_512kb.mp4","sizeMb":264,"quality":"SD","blurb":"A noir classic that plays in full — free and legal from Internet Archive.","hdFile":"Seven_Doors_to_Death.mp4","hdSizeMb":378},
 {"id":"The.Ghost.Walks","title":"The Ghost Walks","year":1934,"genre":"Horror","license":"Public domain","file":"The_Ghost_Walks_512kb.mp4","sizeMb":322,"quality":"SD","blurb":"A horror classic that plays in full — free and legal from Internet Archive.","hdFile":"The_Ghost_Walks.mp4","hdSizeMb":651},
 {"id":"The_Bold_Caballero","title":"The Bold Caballero","year":1936,"genre":"Action","license":"Public domain","file":"TheBoldCaballero_512kb.mp4","sizeMb":289,"quality":"SD","blurb":"A action classic that plays in full — free and legal from Internet Archive.","hdFile":"TheBoldCaballero.mp4","hdSizeMb":416},
 {"id":"hells_house","title":"Hell's House","year":1932,"genre":"Drama","license":"Public domain","file":"hells_house_512kb.mp4","sizeMb":289,"quality":"SD","blurb":"A drama classic that plays in full — free and legal from Internet Archive.","hdFile":"hells_house.mp4","hdSizeMb":425},
 {"id":"parole_inc","title":"Parole Inc","year":1948,"genre":"Drama","license":"Public domain","file":"parole_inc_512kb.mp4","sizeMb":310,"quality":"SD","blurb":"A drama classic that plays in full — free and legal from Internet Archive.","hdFile":"parole_inc.mp4","hdSizeMb":445}
];
const classicFile = (c, q) => (q === "hd" && c.hdFile) ? c.hdFile : c.file;
const classicSizeMb = (c, q) => (q === "hd" && c.hdSizeMb) ? c.hdSizeMb : c.sizeMb;
const classicStreamUrl = (c, q) => "https://archive.org/download/" + c.id + "/" +
  classicFile(c, q).split("/").map(encodeURIComponent).join("/");
const classicEmbedUrl = c => "https://archive.org/embed/" + c.id;
const classicPosterUrl = c => "https://archive.org/services/img/" + c.id;
const classicPageUrl = c => "https://archive.org/details/" + c.id;
let classicsQuery = "", classicsGenre = "All", classicsPlaying = null, classicsNonce = 0, classicsShown = 24;
let classicsSort = "featured", classicsDecade = "All";
let classicsQuality = "sd", classicsMode = "direct", classicsAttempt = 0;
let classicsResumeAt = 0, classicsNote = "", classicsRetryTimer = null, classicsTickTimer = null;
function classicsClearTimers() {
  if (classicsRetryTimer) { clearTimeout(classicsRetryTimer); classicsRetryTimer = null; }
  if (classicsTickTimer) { clearInterval(classicsTickTimer); classicsTickTimer = null; }
}
function classicsUseEmbed(note) {
  classicsClearTimers(); classicsMode = "embed"; classicsNote = note; renderClassicsTab();
}
function classicsRestart(quality) {
  classicsClearTimers(); classicsQuality = quality; classicsMode = "direct";
  classicsNote = ""; classicsAttempt = 0; classicsNonce++; renderClassicsTab();
}
function saveClassic(c) {
  const row = addDownload({ kind:"movie", title:c.title + " (" + c.year + ")",
    subtitle:"Free Classic · " + c.genre + " · plays in full", image:classicPosterUrl(c),
    url:classicStreamUrl(c, "sd"), sourceUrl:classicPageUrl(c),
    quality:"Full MP4 · " + c.quality, sizeBytes:c.sizeMb * 1024 * 1024,
    status:"link", ref:"classic:" + c.id,
    meta:c.license + " · Internet Archive · full film, not a trailer" });
  if (row && row.status === "link") notice(c.title + " saved to Downloads — it plays in full there.");
}

const CLASSIC_PICKS = ["His Girl Friday","Night of the Living Dead","The General","Metropolis","Nosferatu","Big Buck Bunny","Sintel","House on Haunted Hill","Gulliver's Travels","Plan 9 from Outer Space"];
function classicPicks() {
  const out = [];
  for (const t of CLASSIC_PICKS) { const c = CLASSICS.find(x => x.title === t); if (c) out.push(c); }
  return out.length ? out : CLASSICS.slice(0, 10);
}
function classicFeatured() {
  const picks = classicPicks();
  const day = Math.floor(Date.now() / 86400000);
  return picks[day % picks.length];
}
const classicDecadeOf = c => Math.floor(c.year / 10) * 10;
function classicCard(c) {
  return `<article class="clx-card" data-play-card="${esc(c.id)}" role="button" tabindex="0" aria-label="Play ${esc(c.title)} full" title="Tap to play full">
    <button type="button" class="clx-poster" data-play="${esc(c.id)}" aria-label="Play ${esc(c.title)} full">
      <span class="clx-fallback">${esc(c.title)}</span>
      <img src="${esc(classicPosterUrl(c))}" alt="" loading="lazy" decoding="async" onerror="this.remove()">
      <span class="clx-shade"></span>
      <span class="clx-badge">FULL</span>
      <span class="clx-hd">${c.hdFile ? "HD" : esc(c.quality)}</span>
      <span class="clx-play">▶</span>
    </button>
    <div class="clx-body">
      <h4>${esc(c.title)}</h4>
      <p class="clx-meta"><span>${esc(c.genre)}</span><span>${c.year}</span><span>~${c.sizeMb} MB</span></p>
      <div class="clx-actions">
        <button type="button" class="clx-play-btn" data-play="${esc(c.id)}">▶ Play full</button>
        <a class="clx-icon-btn" href="${esc(classicStreamUrl(c, "sd"))}" target="_blank" rel="noopener noreferrer" aria-label="Download ${esc(c.title)} MP4" title="Download MP4">⬇</a>
        <button type="button" class="clx-icon-btn" data-save-classic="${esc(c.id)}" aria-label="Save ${esc(c.title)} to Downloads" title="Save to Downloads">🔖</button>
      </div>
    </div>
  </article>`;
}
function renderClassicsTab() {
  classicsClearTimers();
  const genres = ["All", ...new Set(CLASSICS.map(c => c.genre))];
  const decades = ["All", ...new Set(CLASSICS.map(classicDecadeOf))].sort((a,b) => a === "All" ? -1 : b === "All" ? 1 : a - b);
  const q = classicsQuery.trim().toLowerCase();
  const list = CLASSICS.filter(c =>
    (classicsGenre === "All" || c.genre === classicsGenre) &&
    (classicsDecade === "All" || classicDecadeOf(c) === classicsDecade) &&
    (!q || (c.title + " " + c.year + " " + c.genre).toLowerCase().includes(q)));
  if (classicsSort === "newest") list.sort((a,b) => b.year - a.year || a.title.localeCompare(b.title));
  else if (classicsSort === "oldest") list.sort((a,b) => a.year - b.year || a.title.localeCompare(b.title));
  else if (classicsSort === "az") list.sort((a,b) => a.title.localeCompare(b.title));
  else if (classicsSort === "smallest") list.sort((a,b) => a.sizeMb - b.sizeMb);
  const feat = classicFeatured();
  const picks = classicPicks();
  const hdCount = CLASSICS.filter(c => c.hdFile).length;
  const yearMin = Math.min(...CLASSICS.map(c => c.year)), yearMax = Math.max(...CLASSICS.map(c => c.year));
  const p = classicsPlaying;
  const curMb = p ? classicSizeMb(p, classicsQuality) : 0;
  $("#view-main").innerHTML = `${p ? "" : `<section class="clx-hero">
      <img class="clx-hero-bg" src="${esc(classicPosterUrl(feat))}" alt="" decoding="async" onerror="this.remove()">
      <div class="clx-hero-shade"></div>
      <div class="clx-hero-body">
        <p class="clx-eyebrow">🎞️ Free Classics · Full movies · No key needed</p>
        <h2>${esc(feat.title)}</h2>
        <p class="clx-hero-meta">${feat.year} · ${esc(feat.genre)} · ${feat.hdFile ? "HD available" : esc(feat.quality)} · ~${feat.sizeMb} MB · ${esc(feat.license)}</p>
        <p class="clx-hero-blurb">Today's featured classic — plays in full right here, free and legal from Internet Archive.</p>
        <div class="clx-hero-actions">
          <button type="button" class="clx-hero-play" data-play="${esc(feat.id)}">▶ Play featured</button>
          <button type="button" class="clx-hero-ghost" id="classicsSurprise">🎲 Surprise me</button>
          <button type="button" class="clx-hero-ghost" id="classicsFreeFilms">🍿 Free Films</button>
        </div>
        <div class="clx-stats">
          <span><strong>${CLASSICS.length}</strong> full films</span>
          <span><strong>${genres.length - 1}</strong> genres</span>
          <span><strong>${hdCount}</strong> with HD</span>
          <span><strong>${yearMin}–${yearMax}</strong></span>
        </div>
      </div>
    </section>
    ${!q && classicsGenre === "All" && classicsDecade === "All" ? `<div class="clx-section-head"><h3>⭐ Yobih Picks</h3><span>Start here</span></div>
    <div class="clx-rail">${picks.map(c => `<button type="button" class="clx-rail-card" data-play="${esc(c.id)}" aria-label="Play ${esc(c.title)} full">
      <span class="clx-rail-poster"><span class="clx-fallback">${esc(c.title)}</span><img src="${esc(classicPosterUrl(c))}" alt="" loading="lazy" decoding="async" onerror="this.remove()"><span class="clx-play">▶</span></span>
      <strong>${esc(c.title)}</strong><small>${c.year} · ${esc(c.genre)}</small></button>`).join("")}</div>` : ""}`}
    ${p ? `<section class="classic-player clx-theater" id="classicPlayer">
      ${classicsMode === "embed"
        ? `<div class="classic-video-wrap"><iframe class="classic-embed" src="${esc(classicEmbedUrl(p))}" title="${esc(p.title)} — Archive player"
             allow="autoplay; fullscreen; picture-in-picture" allowfullscreen></iframe></div>`
        : `<div class="classic-video-wrap" id="classicWrap">
             <video key="${classicsNonce}" autoplay playsinline preload="auto"
               poster="${esc(classicPosterUrl(p))}" src="${esc(classicStreamUrl(p, classicsQuality))}"></video>
             <div class="clx-spin hidden" id="classicBuffering" role="status" aria-label="Buffering">
               <span class="clx-spinner"></span><span id="classicBufPct"></span>
               <span class="hidden"><span id="classicBufWait"></span><span id="classicBufTry"></span><span id="classicBarFill"></span></span>
             </div>
             <div class="clx-controls" id="classicControls">
               <div class="clx-ctl-top"><span class="clx-ctl-title">${esc(p.title)} (${p.year})</span>
                 <button type="button" class="clx-ctl-btn" id="classicCloseTop" aria-label="Close player">✕</button></div>
               <div class="clx-ctl-bottom">
                 <button type="button" class="clx-ctl-btn clx-ctl-play" id="classicPlayBtn" aria-label="Play or pause">❚❚</button>
                 <span class="clx-ctl-time" id="classicTime">0:00 / 0:00</span>
                 <input type="range" class="clx-seek" id="classicSeek" min="0" max="1000" value="0" aria-label="Seek">
                 <button type="button" class="clx-ctl-btn" id="classicMuteBtn" aria-label="Mute or unmute">🔊</button>
                 <button type="button" class="clx-ctl-btn" id="classicFsBtn" aria-label="Fullscreen">⛶</button>
               </div>
             </div>
           </div>`}
      <div class="classic-player-info"><div>
        <h3>${esc(p.title)} (${p.year})</h3>
        <p class="muted">${esc(p.genre)} · ${classicsMode === "embed" ? "Archive player" : (classicsQuality === "hd" ? "HD" : esc(p.quality))} · ~${curMb} MB · ${esc(p.license)} · plays in full, not a trailer</p>
        ${classicsNote ? `<p class="classic-note">${esc(classicsNote)}</p>` : ""}</div>
        <button type="button" class="ghost" id="classicClose" aria-label="Close player">✕ Close</button></div>
      <div class="classic-actions">
        ${p.hdFile && classicsMode === "direct" ? `<span class="chips classic-quality" role="group" aria-label="Video quality">
          <button type="button" class="chip${classicsQuality === "sd" ? " active" : ""}" id="classicSd" aria-pressed="${classicsQuality === "sd"}">SD ~${p.sizeMb} MB</button>
          <button type="button" class="chip${classicsQuality === "hd" ? " active" : ""}" id="classicHd" aria-pressed="${classicsQuality === "hd"}">HD ~${p.hdSizeMb} MB</button></span>` : ""}
        ${classicsMode === "embed"
          ? `<button type="button" id="classicDirect">↻ Try direct again</button>`
          : `<button type="button" id="classicEmbedBtn">▶ Archive player</button>`}
        <a class="dl" href="${esc(classicStreamUrl(p, classicsQuality))}" target="_blank" rel="noopener noreferrer">⬇ Download MP4 (~${curMb} MB)</a>
        <button type="button" id="classicSave">🔖 Save to Downloads</button>
      </div></section>` : ""}
    <div class="clx-toolbar">
      <label class="clx-search"><span>🔍</span><input id="classicsSearch" type="search" aria-label="Search classics"
        placeholder="Search title, year or genre…" value="${esc(classicsQuery)}">
        ${classicsQuery ? `<button type="button" id="classicsClear" aria-label="Clear search">✕</button>` : ""}</label>
      <label class="clx-sort"><span>Sort</span><select id="classicsSort" aria-label="Sort classics">
        <option value="featured"${classicsSort === "featured" ? " selected" : ""}>Featured</option>
        <option value="newest"${classicsSort === "newest" ? " selected" : ""}>Newest first</option>
        <option value="oldest"${classicsSort === "oldest" ? " selected" : ""}>Oldest first</option>
        <option value="az"${classicsSort === "az" ? " selected" : ""}>Title A–Z</option>
        <option value="smallest"${classicsSort === "smallest" ? " selected" : ""}>Smallest file</option>
      </select></label>
    </div>
    <div class="chips scroll-chips clx-chips" id="classicsGenres">${genres.map(g =>
      `<span class="chip${g === classicsGenre ? " active" : ""}" data-genre="${esc(g)}">${esc(g)}${g === "All" ? ` · ${CLASSICS.length}` : ` · ${CLASSICS.filter(c => c.genre === g).length}`}</span>`).join("")}</div>
    <div class="chips scroll-chips clx-chips clx-decades" id="classicsDecades">${decades.map(d =>
      `<span class="chip${d === classicsDecade ? " active" : ""}" data-decade="${d}">${d === "All" ? "All years" : d + "s"}</span>`).join("")}</div>
    <div class="clx-section-head"><h3>${classicsGenre === "All" ? "All Classics" : esc(classicsGenre) + " Classics"}</h3>
      <span>Showing ${Math.min(classicsShown, list.length)} of ${list.length} · full films, not trailers</span></div>
    ${list.length ? `<div class="clx-grid">${list.slice(0, classicsShown).map(classicCard).join("")}</div>
     ${list.length > classicsShown ? `<div class="clx-more"><button type="button" id="classicsMore">Show more (${list.length - classicsShown} remaining)</button></div>` : ""}`
    : `<div class="dl-empty"><div class="big">🎞️</div><h3>No classic found</h3>
        <p class="muted">Try another name, genre or decade.</p>
        <button type="button" id="classicsReset">Show all ${CLASSICS.length}</button></div>`}
    <p class="muted" style="margin-top:18px">Source: Internet Archive (archive.org) — public domain and Creative Commons only. Every movie plays in full here; to download, tap Download MP4 or Save to Downloads.</p>`;
  const input = $("#classicsSearch");
  input.oninput = () => { classicsShown = 24; classicsQuery = input.value; const pos = input.selectionStart;
    renderClassicsTab(); const n = $("#classicsSearch"); n.focus(); n.setSelectionRange(pos, pos); };
  $("#classicsGenres").querySelectorAll(".chip").forEach(ch => ch.onclick = () => {
    classicsGenre = ch.dataset.genre; classicsShown = 24; renderClassicsTab(); });
  const reset = $("#classicsReset");
  if (reset) reset.onclick = () => { classicsQuery = ""; classicsGenre = "All"; classicsDecade = "All"; classicsSort = "featured"; classicsShown = 24; renderClassicsTab(); };
  const clearBtn = $("#classicsClear");
  if (clearBtn) clearBtn.onclick = () => { classicsQuery = ""; classicsShown = 24; renderClassicsTab(); const n = $("#classicsSearch"); if (n) n.focus(); };
  const sortSel = $("#classicsSort");
  if (sortSel) sortSel.onchange = () => { classicsSort = sortSel.value; classicsShown = 24; renderClassicsTab(); };
  const decWrap = $("#classicsDecades");
  if (decWrap) decWrap.querySelectorAll(".chip").forEach(ch => ch.onclick = () => {
    classicsDecade = ch.dataset.decade === "All" ? "All" : Number(ch.dataset.decade);
    classicsShown = 24; renderClassicsTab(); });
  const surprise = $("#classicsSurprise");
  const ffBtn=$("#classicsFreeFilms"); if(ffBtn) ffBtn.onclick=()=>showTab("freefilms");
  if (surprise) surprise.onclick = () => {
    classicsPlaying = CLASSICS[Math.floor(Math.random() * CLASSICS.length)];
    classicsQuality = "sd"; classicsMode = "direct"; classicsAttempt = 0;
    classicsResumeAt = 0; classicsNote = ""; classicsNonce++;
    renderClassicsTab(); const cp = $("#classicPlayer"); if (cp) cp.scrollIntoView({ behavior:"smooth", block:"start" }); };
  const moreBtn = $("#classicsMore");
  if (moreBtn) moreBtn.onclick = () => { classicsShown += 24; renderClassicsTab(); };
  $("#view-main").querySelectorAll("[data-play],[data-play-card]").forEach(b => {
    const warmClassic = () => {
      const c = CLASSICS.find(x => x.id === (b.dataset.play || b.dataset.playCard));
      if (!c || document.querySelector(`link[data-classic-warm="${c.id}"]`)) return;
      const l = document.createElement("link");
      l.rel = "preload"; l.as = "video"; l.type = "video/mp4";
      l.href = classicStreamUrl(c, "sd"); l.dataset.classicWarm = c.id;
      document.head.appendChild(l);
    };
    b.addEventListener("pointerdown", warmClassic, { passive: true });
    b.addEventListener("touchstart", warmClassic, { passive: true });
    b.addEventListener("mouseenter", warmClassic);
  });
  $("#view-main").querySelectorAll("[data-play],[data-play-card]").forEach(b => b.onclick = (ev) => {
    if (ev.target.closest("[data-save-classic], a")) return; // Save/download keep their own job
    if (b.dataset.playCard && ev.target.closest("[data-play]")) return; // inner poster/Play handles it once
    classicsPlaying = CLASSICS.find(c => c.id === (b.dataset.play || b.dataset.playCard));
    classicsQuality = "sd"; classicsMode = "direct"; classicsAttempt = 0;
    classicsResumeAt = 0; classicsNote = ""; classicsNonce++;
    renderClassicsTab(); const cp = $("#classicPlayer"); if (cp) cp.scrollIntoView({ behavior:"smooth", block:"start" }); });
  $("#view-main").querySelectorAll("[data-save-classic]").forEach(b => b.onclick = () =>
    saveClassic(CLASSICS.find(c => c.id === b.dataset.saveClassic)));
  if (p) {
    $("#classicClose").onclick = () => {
      classicsClearTimers(); classicsPlaying = null; classicsNote = ""; renderClassicsTab(); };
    $("#classicSave").onclick = () => saveClassic(p);
    const sdBtn = $("#classicSd"), hdBtn = $("#classicHd");
    if (sdBtn) sdBtn.onclick = () => classicsRestart("sd");
    if (hdBtn) hdBtn.onclick = () => classicsRestart("hd");
    const embedBtn = $("#classicEmbedBtn"), directBtn = $("#classicDirect");
    if (embedBtn) embedBtn.onclick = () =>
      classicsUseEmbed("You are on the Archive player now. Tap play above.");
    if (directBtn) directBtn.onclick = () => classicsRestart(classicsQuality);
    const video = $("#classicPlayer video");
    if (video) {
      const pr = video.play && video.play(); if (pr && pr.catch) pr.catch(() => {});
      /* Clean theater controls: bottom bar only, auto-hides while playing.
         Nothing sits in the middle of the movie. */
      const wrap = $("#classicWrap"), ctl = $("#classicControls"),
            playBtn = $("#classicPlayBtn"), seek = $("#classicSeek"),
            timeEl = $("#classicTime"), muteBtn = $("#classicMuteBtn"),
            fsBtn = $("#classicFsBtn"), closeTop = $("#classicCloseTop");
      const fmtT = s => { if (!isFinite(s) || s < 0) s = 0; s = Math.floor(s);
        const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), x = s % 60;
        return (h ? h + ":" + String(m).padStart(2, "0") : m) + ":" + String(x).padStart(2, "0"); };
      let ctlTimer = null;
      const showCtl = () => { if (!ctl) return; ctl.classList.remove("ctl-hidden");
        if (ctlTimer) clearTimeout(ctlTimer);
        ctlTimer = setTimeout(() => { if (!video.paused) ctl.classList.add("ctl-hidden"); }, 2600); };
      const syncCtl = () => {
        if (playBtn) playBtn.textContent = video.paused ? "▶" : "❚❚";
        if (muteBtn) muteBtn.textContent = video.muted || video.volume === 0 ? "🔇" : "🔊";
        if (timeEl) timeEl.textContent = fmtT(video.currentTime) + " / " + fmtT(video.duration);
        if (seek && video.duration && document.activeElement !== seek)
          seek.value = Math.round(video.currentTime / video.duration * 1000);
      };
      if (playBtn) playBtn.onclick = e => { e.stopPropagation();
        if (video.paused) video.play().catch(() => {}); else video.pause(); showCtl(); };
      if (muteBtn) muteBtn.onclick = e => { e.stopPropagation();
        video.muted = !video.muted; syncCtl(); showCtl(); };
      if (closeTop) closeTop.onclick = e => { e.stopPropagation();
        classicsClearTimers(); classicsPlaying = null; classicsNote = ""; renderClassicsTab(); };
      if (fsBtn) fsBtn.onclick = async e => { e.stopPropagation();
        try {
          if (document.fullscreenElement) await document.exitFullscreen();
          else if (wrap && wrap.requestFullscreen) { await wrap.requestFullscreen();
            if (screen.orientation && screen.orientation.lock)
              screen.orientation.lock("landscape").catch(() => {}); }
          else if (video.webkitEnterFullscreen) video.webkitEnterFullscreen();
        } catch (err) { if (video.webkitEnterFullscreen) video.webkitEnterFullscreen(); }
        showCtl(); };
      if (seek) {
        seek.addEventListener("input", () => { if (video.duration)
          timeEl.textContent = fmtT(seek.value / 1000 * video.duration) + " / " + fmtT(video.duration); });
        seek.addEventListener("change", () => { if (video.duration)
          video.currentTime = seek.value / 1000 * video.duration; showCtl(); });
        seek.addEventListener("click", e => e.stopPropagation());
      }
      let lastTap = 0, lastTapX = 0;
      video.addEventListener("click", e => {
        const now = Date.now(), r = video.getBoundingClientRect(), x = (e.clientX - r.left) / r.width;
        if (now - lastTap < 320 && Math.abs(x - lastTapX) < .35) {
          video.currentTime = Math.max(0, Math.min(video.duration || 1e9,
            video.currentTime + (x < .4 ? -10 : x > .6 ? 10 : 0)));
          lastTap = 0; showCtl(); return;
        }
        lastTap = now; lastTapX = x;
        if (video.paused) video.play().catch(() => {}); else video.pause();
        showCtl();
      });
      ["mousemove", "touchstart"].forEach(ev =>
        wrap && wrap.addEventListener(ev, showCtl, { passive: true }));
      video.addEventListener("play", () => { syncCtl(); showCtl(); });
      video.addEventListener("pause", () => { syncCtl(); showCtl(); });
      video.addEventListener("volumechange", syncCtl);
      video.addEventListener("loadedmetadata", syncCtl);
      showCtl(); syncCtl();
      let buffering = true, pct = 0;
      let startedAt = Date.now(), lastProgressAt = Date.now();
      const overlay = $("#classicBuffering");
      const paint = () => {
        if (!overlay) return;
        overlay.classList.toggle("hidden", !buffering);
        const pctEl = $("#classicBufPct"), waitEl = $("#classicBufWait"),
              tryEl = $("#classicBufTry"), fill = $("#classicBarFill");
        if (pctEl) pctEl.textContent = pct > 0 ? pct + "%" : "";
        const waited = Math.floor((Date.now() - startedAt) / 1000);
        if (waitEl) waitEl.textContent = waited >= 3 ? "Seconds " + waited + "… " : "";
        if (tryEl) tryEl.textContent = classicsAttempt > 0
          ? "Attempt " + (classicsAttempt + 1) + ". " : "";
        if (fill && fill.style) fill.style.width = Math.max(pct, 4) + "%";
      };
      const updatePct = () => {
        try {
          if (video.duration && video.buffered.length) {
            pct = Math.min(100, Math.round(
              video.buffered.end(video.buffered.length - 1) / video.duration * 100));
          }
        } catch (e) { /* buffered ranges can throw before metadata */ }
        lastProgressAt = Date.now(); paint();
      };
      video.addEventListener("progress", updatePct);
      video.addEventListener("canplay", () => { buffering = false; updatePct(); });
      video.addEventListener("playing", () => { buffering = false; paint(); });
      video.addEventListener("waiting", () => {
        buffering = true; startedAt = Date.now(); lastProgressAt = Date.now(); paint(); });
      video.addEventListener("timeupdate", () => {
        if (video.currentTime > 0) classicsResumeAt = video.currentTime; syncCtl(); });
      video.addEventListener("loadedmetadata", () => {
        if (classicsResumeAt > 5 && video.duration > classicsResumeAt + 5) {
          try { video.currentTime = classicsResumeAt; } catch (e) { /* seek may fail early */ }
        }
        const pr = video.play(); if (pr && pr.catch) pr.catch(() => {});
      });
      video.addEventListener("error", () => {
        if (classicsAttempt >= 3) {
          classicsUseEmbed("Direct MP4 could not load on this phone, so we switched to the Archive player. Tap play below.");
          return;
        }
        buffering = true; paint();
        const delay = [3000, 6000, 10000][classicsAttempt];
        classicsRetryTimer = setTimeout(() => {
          classicsAttempt++; classicsNonce++; renderClassicsTab();
        }, delay);
      });
      classicsTickTimer = setInterval(() => {
        if (!buffering) return;
        if (Date.now() - lastProgressAt > 45000) {
          classicsUseEmbed("Direct MP4 took too long to start, so we switched to the Archive player. Tap play below.");
          return;
        }
        paint();
      }, 1000);
      paint();
    }
  }
}


/* ---------- Local Creators (upload your own film, plays in full) ---------- */
const CREATORS_STORE = "yobih_local_creators_v1";
const loadCreators = () => { try { return JSON.parse(localStorage.getItem(CREATORS_STORE) || "[]"); } catch { return []; } };
const saveCreators = list => localStorage.setItem(CREATORS_STORE, JSON.stringify(list));
let creatorPlaying = null;
function creatorPlayerHtml(c) {
  const u = c.url || "";
  const yt = u.match(/(?:youtube\.com\/(?:watch\?v=|shorts\/)|youtu\.be\/)([\w-]{6,})/);
  if (yt) return `<div class="classic-player">${youtubeEmbedHtml(yt[1], c.title, true)}</div>`;
  if (/\.(mp4|webm|mov)(\?|$)/i.test(u) || u.startsWith("blob:"))
    return `<div class="classic-player"><video controls autoplay playsinline src="${esc(u)}"></video></div>`;
  return `<p class="notice">This link cannot play inside Yobih Movies yet. <a class="dl" href="${esc(u)}" target="_blank" rel="noopener">Open the film</a></p>`;
}
function renderCreatorsTab() {
  const list = loadCreators();
  const playing = list.find(c => c.id === creatorPlaying);
  $("#view-main").innerHTML = `<div class="hero"><h2>🎬 Local Creators</h2>
    <p class="muted">Full movies from local creators, uploaded by their owners. These play in full, not trailers. Submissions are reviewed by Yobih Developer before they appear for everyone.</p>
    <p class="muted">Yobih Developer</p></div>
    ${playing ? `<div class="classic-now">${creatorPlayerHtml(playing)}
      <div class="classic-now-head"><div><h3>${esc(playing.title)}</h3>
      <p class="muted">by ${esc(playing.creator || "Local creator")} · plays in full</p>
      ${playing.description ? `<p>${esc(playing.description)}</p>` : ""}</div>
      <button type="button" class="ghost" id="creatorClose" aria-label="Close player">✕</button></div></div>` : ""}
    <form id="creatorForm" class="creator-form">
      <h3>Upload your film</h3>
      <input id="cfTitle" required placeholder="Film title">
      <input id="cfCreator" required placeholder="Creator / your name">
      <select id="cfGenre"><option>Drama</option><option>Comedy</option><option>Action</option><option>Romance</option><option>Thriller</option><option>Horror</option><option>Documentary</option><option>Music Video</option><option>Short Film</option><option>Other</option></select>
      <input id="cfUrl" type="url" placeholder="Film link — direct MP4/WebM or YouTube link">
      <label class="muted">Or pick a video file from this device (plays now; link uploads stay saved)
        <input id="cfFile" type="file" accept="video/*"></label>
      <input id="cfPoster" type="url" placeholder="Poster image link (optional)">
      <textarea id="cfDesc" placeholder="Short description (optional)" rows="2"></textarea>
      <label class="muted"><input id="cfRights" type="checkbox" required> I own this film or have permission to share it on Yobih Movies.</label>
      <button type="submit">Publish film</button>
      <p class="muted" id="cfStatus"></p>
    </form>
    ${list.length ? `<div class="cards classics-grid">${list.map(c => `
      <div class="item classic-card">
        <button type="button" class="classic-poster" data-creator-play="${esc(c.id)}" aria-label="Play ${esc(c.title)} in full">
          ${c.poster ? `<img src="${esc(c.poster)}" alt="" loading="lazy" decoding="async">` : `<span class="classic-fallback">${esc(c.title)}</span>`}
          <span class="classic-badge">FULL · LOCAL</span><span class="classic-play">▶</span></button>
        <h4>${esc(c.title)}</h4><p>by ${esc(c.creator || "Local creator")} · ${esc(c.genre || "Drama")}</p>
        <div class="song-actions"><button type="button" data-creator-play="${esc(c.id)}">▶ Play full</button>
        <button type="button" class="ghost" data-creator-del="${esc(c.id)}">Delete</button></div>
      </div>`).join("")}</div>`
    : `<p class="notice">No local films yet. Be the first creator to upload.</p>`}`;
  const close = $("#creatorClose"); if (close) close.onclick = () => { creatorPlaying = null; renderCreatorsTab(); };
  document.querySelectorAll("[data-creator-play]").forEach(b => b.onclick = () => {
    creatorPlaying = b.dataset.creatorPlay; renderCreatorsTab();
    window.scrollTo({ top: 0, behavior: "smooth" }); });
  document.querySelectorAll("[data-creator-del]").forEach(b => b.onclick = () => {
    saveCreators(loadCreators().filter(c => c.id !== b.dataset.creatorDel));
    if (creatorPlaying === b.dataset.creatorDel) creatorPlaying = null;
    renderCreatorsTab(); notice("Film deleted."); });
  $("#creatorForm").onsubmit = e => {
    e.preventDefault();
    const title = $("#cfTitle").value.trim(), creator = $("#cfCreator").value.trim();
    let url = $("#cfUrl").value.trim();
    const file = $("#cfFile").files[0];
    if (!url && file) url = URL.createObjectURL(file);
    if (!url) { $("#cfStatus").textContent = "Add a film link or pick a video file."; return; }
    const item = { id: "lc" + Date.now(), title, creator, url,
      genre: $("#cfGenre").value, poster: $("#cfPoster").value.trim(), description: $("#cfDesc").value.trim(),
      createdAt: Date.now() };
    const all = loadCreators(); all.unshift(item);
    try { saveCreators(all); } catch { /* blob/file entries may exceed storage */ }
    creatorPlaying = item.id; renderCreatorsTab();
    notice(title + " published — now playing in full.");
  };
}


/* ---------- Free Films (amodb legal free/public-domain, server key) ---------- */
let freeFilmsState={status:"idle",items:[],error:"",code:"",query:"",sort:"popularity.desc",playing:null,streams:[],streamIdx:0,streamUrl:"",note:"",page:1,totalPages:1,total:0};
async function amodbCall(path,params){
  const r=await fetch("/api/amodb",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({path,params:params||{}})});
  let data={}; try{data=await r.json();}catch{}
  if(!r.ok||data.success===false){const e=new Error(data.error||("Free Films failed ("+r.status+")"));e.code=data.code||"";throw e;}
  return data;
}
async function loadFreeFilms(){
  freeFilmsState.status="loading"; freeFilmsState.error=""; renderFreeFilmsTab();
  try{
    const params={page:String(freeFilmsState.page),sort_by:freeFilmsState.sort};
    let data;
    if(freeFilmsState.query){ params.query=freeFilmsState.query; data=await amodbCall("/3/free/search/movie",params); }
    else data=await amodbCall("/3/free/movie",params);
    freeFilmsState.items=Array.isArray(data.results)?data.results:[];
    freeFilmsState.totalPages=data.total_pages||1; freeFilmsState.total=data.total_results||freeFilmsState.items.length;
    freeFilmsState.status="ready";
  }catch(e){freeFilmsState.status="error";freeFilmsState.error=e.message;freeFilmsState.code=e.code||"";}
  if(currentTab==="freefilms") renderFreeFilmsTab();
}
function ffStreamRank(x){
  const q=parseInt(x.quality)||9999;
  const typeScore={mp4:0,webm:1,ogg:2,hls:3}[x.type]??9;
  // Fast on phone data: prefer plain files at 720p or below, then higher.
  const qScore=q<=720?q:1000+q;
  return typeScore*100000+qScore;
}
async function playFreeFilm(item){
  if(!item) return;
  freeFilmsState.playing=item; freeFilmsState.streams=[]; freeFilmsState.streamIdx=0;
  freeFilmsState.streamUrl=""; freeFilmsState.note="Finding a legal stream…";
  renderFreeFilmsTab(); window.scrollTo({top:0,behavior:"smooth"});
  try{
    // Asked fresh at play time — stream links go stale within hours.
    const data=await amodbCall("/3/movie/"+item.id+"/streams",{});
    const lic=data.license||item.license||{};
    const spdx=lic.license&&(lic.license.spdx_id||lic.license);
    let streams=(Array.isArray(data.streams)?data.streams:[])
      .filter(x=>x&&/^https:\/\//.test(x.url||"")&&(!x.headers||Object.keys(x.headers).length===0));
    const probe=document.createElement("video");
    const hlsNative=!!probe.canPlayType("application/vnd.apple.mpegurl");
    streams=streams.filter(x=>x.type!=="hls"||hlsNative).sort((a,b)=>ffStreamRank(a)-ffStreamRank(b));
    freeFilmsState.streams=streams;
    if(data.pending&&!streams.length){freeFilmsState.note="Stream links are being checked — tap Play again in a minute.";}
    else if(streams.length){
      freeFilmsState.streamUrl=streams[0].url;
      freeFilmsState.note=[streams[0].quality,streams[0].license||spdx||"Free / public domain",
        lic.worldwide?"worldwide licence":"licensed for Kenya","plays in full"].filter(Boolean).join(" · ");
    }
    else freeFilmsState.note=data.error||"No playable stream for this film right now. Try another film, or play Classics.";
  }catch(e){freeFilmsState.note=e.message;}
  if(currentTab==="freefilms") renderFreeFilmsTab();
}
function ffDownloadUrl(item){
  return "/api/amodb/download?id="+encodeURIComponent(item.id)+
    "&title="+encodeURIComponent(item.title||item.name||"Free film")+
    "&year="+encodeURIComponent((item.release_date||"").slice(0,4));
}
function ffSaveToLibrary(item){
  const row=addDownload({kind:"movie",title:(item.title||item.name||"Free film")+" ("+((item.release_date||"").slice(0,4)||"")+")",
    subtitle:"Free Film · licence-checked for Kenya · plays in full",
    image:item.poster_path?("https://image.tmdb.org/t/p/w500"+item.poster_path):"",
    url:ffDownloadUrl(item),sourceUrl:"",quality:"Full film",status:"link",ref:"amodb:"+item.id,
    meta:"Public domain / Creative Commons · tap Download to save the file to this device"});
  if(row) notice("Saved to Downloads. Tap Download there to save the file on this device.");
}
function ffNextStream(){
  const st=freeFilmsState;
  if(st.streamIdx+1<st.streams.length){
    st.streamIdx++; st.streamUrl=st.streams[st.streamIdx].url;
    st.note="Trying another copy ("+(st.streamIdx+1)+" of "+st.streams.length+")…";
  }else{ st.streamUrl=""; st.note="That copy would not play. Try another film, or play Classics in full."; }
  renderFreeFilmsTab();
}
function renderFreeFilmsTab(){
  const st=freeFilmsState, p=st.playing;
  const poster=x=>x.poster_path?("https://image.tmdb.org/t/p/w500"+x.poster_path):"";
  $("#view-main").innerHTML=`<div class="hero"><h2>🍿 Free Films</h2>
    <p class="muted">Legal free &amp; public-domain movies that play in full — licence-checked for Kenya, not trailers.</p>
    <div class="row"><button type="button" class="ghost" id="ffBackClassics">🎞️ Classics</button></div></div>
    ${p?`<div class="classic-player"><div class="classic-video-wrap">
      ${st.streamUrl?`<video controls autoplay playsinline preload="metadata" poster="${esc(poster(p))}" src="${esc(st.streamUrl)}"></video>`
        :`<p class="muted" style="padding:18px">${esc(st.note||"Loading…")}</p>`}</div>
      <div class="classic-player-info"><div><h3>${esc(p.title||p.name||"")}</h3>
      <p class="muted">${esc((p.release_date||"").slice(0,4))} ${st.streamUrl?esc(st.note):""}</p>
      <p>${esc(p.overview||"")}</p></div>
      <button type="button" class="ghost" id="ffClose" aria-label="Close player">✕</button></div>
      <div class="classic-actions">
        <a class="dl" href="${esc(ffDownloadUrl(p))}" download>⬇ Download to this device</a>
        <button type="button" id="ffSave">🔖 Save to Downloads</button>
      </div>
      <p class="muted">Download saves the full film file to this phone/laptop where the licence allows. HLS-only copies play here but cannot download as one file.</p></div>`:""}
    <div class="row"><input id="ffSearch" type="search" aria-label="Search free films" placeholder="Search free films, e.g. Chaplin" value="${esc(st.query)}">
    <button type="button" id="ffGo">🔍 Search</button>
    <select id="ffSort" aria-label="Sort free films">
      <option value="popularity.desc"${st.sort==="popularity.desc"?" selected":""}>Most popular</option>
      <option value="primary_release_date.desc"${st.sort==="primary_release_date.desc"?" selected":""}>Newest first</option>
      <option value="primary_release_date.asc"${st.sort==="primary_release_date.asc"?" selected":""}>Oldest first</option>
      <option value="vote_average.desc"${st.sort==="vote_average.desc"?" selected":""}>Top rated</option>
    </select></div>
    ${st.status==="ready"?`<p class="muted">${st.items.length} film(s) shown${st.total?` · ${st.total} licensed for Kenya`:""}</p>`:""}
    ${st.status==="loading"?`<p class="muted">Loading free films…</p>`
     :st.status==="error"?`<div class="dl-empty"><h3>🍿 Free Films coming soon</h3><p class="muted">${esc(st.error)}</p>
        <button type="button" id="ffRetry">Try again</button>
        <button type="button" id="ffClassics">▶ Play Classics full</button></div>`
     :st.items.length?`<div class="cards classics-grid">${st.items.map(x=>`
        <div class="item classic-card">
          <button type="button" class="classic-poster" data-ff="${x.id}" aria-label="Play ${esc(x.title||"")} full">
            ${poster(x)?`<img src="${esc(poster(x))}" alt="" loading="lazy" decoding="async">`:""}
            <span class="classic-badge">FULL · FREE</span><span class="classic-play">▶</span></button>
          <h4>${esc(x.title||x.name||"")}</h4>
          <p>${esc((x.release_date||"").slice(0,4))}${x.vote_average?" · ★ "+Number(x.vote_average).toFixed(1):""}</p>
          <div class="song-actions"><button type="button" class="playBtn" data-ff="${x.id}">▶ Play full</button>
          <a class="dl" href="${esc(ffDownloadUrl(x))}" download aria-label="Download ${esc(x.title||"")} to this device">⬇ Download</a></div>
        </div>`).join("")}</div>
        ${st.page<st.totalPages?`<div style="text-align:center;margin-top:16px"><button type="button" id="ffMore">Show more films</button></div>`:""}`
     :`<div class="dl-empty"><h3>No free film found</h3><p class="muted">Try another name — only films licensed for Kenya show here.</p><button type="button" id="ffClassics2">▶ Play Classics full</button></div>`}
    <p class="muted" style="margin-top:18px">Licence-checked free films (public domain / Creative Commons), Kenya/worldwide commercial licences only. If Free Films is unavailable, Classics still play in full.</p>`;
  const go=()=>{st.query=$("#ffSearch").value.trim();st.page=1;loadFreeFilms();};
  $("#ffGo").onclick=go;
  $("#ffSearch").onkeydown=e=>{if(e.key==="Enter")go();};
  const retry=$("#ffRetry"); if(retry)retry.onclick=loadFreeFilms;
  const gc=$("#ffClassics"); if(gc)gc.onclick=()=>showTab("classics");
  const gc2=$("#ffClassics2"); if(gc2)gc2.onclick=()=>showTab("classics");
  const back=$("#ffBackClassics"); if(back)back.onclick=()=>showTab("classics");
  const sortEl=$("#ffSort"); if(sortEl)sortEl.onchange=()=>{st.sort=sortEl.value;st.page=1;loadFreeFilms();};
  const vid=$("#view-main video"); if(vid&&st.streamUrl)vid.onerror=ffNextStream;
  const ffSave=$("#ffSave"); if(ffSave)ffSave.onclick=()=>ffSaveToLibrary(st.playing);
  const more=$("#ffMore"); if(more)more.onclick=async()=>{st.page++;const keep=st.items;await loadFreeFilms();st.items=keep.concat(st.items);renderFreeFilmsTab();};
  const close=$("#ffClose"); if(close)close.onclick=()=>{st.playing=null;st.streamUrl="";st.streams=[];renderFreeFilmsTab();};
  $("#view-main").querySelectorAll("[data-ff]").forEach(b=>b.onclick=()=>playFreeFilm(st.items.find(x=>String(x.id)===b.dataset.ff)));
  if(st.status==="idle") loadFreeFilms();
}

const MOVIE_GENRES = [["Action","28"],["Comedy","35"],["Drama","18"],["Horror","27"],["Romance","10749"],["Thriller","53"],["Animation","16"],["Family","10751"],["Crime","80"],["Adventure","12"]];
let movieSearchSeq = 0;
function searchResultItems(data, mediaType) {
  const arr = Array.isArray(data) ? data
    : ["results","movies","items","data"].map(k=>data&&data[k]).find(Array.isArray) || [];
  return arr.filter(x=>x&&typeof x==="object"&&(x.title||x.name))
    .map(x=>Object.assign({},x,{mediaType}));
}
async function searchMoviesAndTv(rawQuery) {
  const q = String(rawQuery||"").trim();
  const input = $("#movieSearchInput"), btn = $("#movieSearchBtn"), status = $("#movieSearchStatus");
  if (!q) { if(status) status.textContent="Type a movie or TV show name first."; if(input) input.focus(); return; }
  const seq = ++movieSearchSeq;
  document.querySelectorAll("#movieChips .chip,#genreChips .chip").forEach(x=>x.classList.remove("active"));
  if (btn) { btn.disabled=true; btn.textContent="Searching…"; }
  if (status) status.textContent = `Searching movies & TV for “${q}”…`;
  const r = $("#runner"); r.classList.remove("hidden");
  r.innerHTML = `<h2 class="movie-search-title">Results for “${esc(q)}”</h2>
    <p class="muted">Tap a poster — the trailer plays here inside Yobih Movies.</p>
    <div id="runResult" class="result"><div class="cards">${"<div class=\"item skel\"></div>".repeat(12)}</div></div>`;
  r.scrollIntoView({behavior:"smooth",block:"start"});
  const movieEp = cat("Movie & TV").endpoints.find(e=>e.name==="Movie Search");
  const tvEp = cat("Movie & TV").endpoints.find(e=>e.name==="TV Search");
  const settled = await Promise.allSettled([
    junex(movieEp,{q}), junex(tvEp,{q})
  ]);
  if (seq !== movieSearchSeq || currentTab !== "movies") return;
  const out = $("#runResult");
  if (btn) { btn.disabled=false; btn.textContent="🔍 Search"; }
  const movies = settled[0].status==="fulfilled" ? searchResultItems(settled[0].value,"movie") : [];
  const tv = settled[1].status==="fulfilled" ? searchResultItems(settled[1].value,"tv") : [];
  const seen = new Set(), merged = [];
  [...movies,...tv].forEach(x=>{
    const key = x.mediaType+"-"+String(x.id||x.title||x.name).toLowerCase();
    if (!seen.has(key)) { seen.add(key); merged.push(x); }
  });
  const ql = q.toLowerCase();
  merged.sort((a,b)=>{
    const at=String(a.title||a.name).toLowerCase(), bt=String(b.title||b.name).toLowerCase();
    const score=t=>t===ql?0:t.startsWith(ql)?1:t.includes(ql)?2:3;
    return score(at)-score(bt) || (b.popularity||b.rating||0)-(a.popularity||a.rating||0);
  });
  if (!merged.length) {
    const failed = settled.find(x=>x.status==="rejected");
    if (status) status.textContent = failed ? "Search failed. Please try again." : `No movie or TV show found for “${q}”.`;
    out.innerHTML = failed ? errorHtml(failed.reason,"movieSearchRetry")
      : `<p class="notice">No results for “${esc(q)}”. Check the spelling or try another title.</p>`;
    const retry=$("#movieSearchRetry"); if(retry) retry.onclick=()=>searchMoviesAndTv(q);
    return;
  }
  if (status) status.textContent = `${merged.length} result(s) for “${q}” — ${movies.length} movie(s), ${tv.length} TV show(s).`;
  renderResult(out,{results:merged});
}
function renderMoviesTab(t) {
  $("#view-main").innerHTML = `
    <form class="movie-search" id="movieSearchForm" role="search">
      <label class="movie-search-label" for="movieSearchInput">Search movies &amp; TV shows</label>
      <div class="movie-search-row">
        <span class="movie-search-ico" aria-hidden="true">🔍</span>
        <input id="movieSearchInput" type="search" enterkeyhint="search" autocomplete="off"
          placeholder="Search a movie or TV show, e.g. Dune" aria-label="Search movies and TV shows">
        <button type="button" class="movie-search-clear hidden" id="movieSearchClear" aria-label="Clear search">✕</button>
        <button type="submit" class="movie-search-btn" id="movieSearchBtn">🔍 Search</button>
      </div>
      <p class="movie-search-status" id="movieSearchStatus" aria-live="polite"></p>
    </form>
    <div class="chips movie-chips" id="movieChips">${t.tools.map(([c,e],i)=>`<span class="chip${e.name==="Trending"?" active":""}" data-i="${i}">${esc(e.name)}</span>`).join("")}</div>
    <p class="genre-label">Genres — tap one, movies load automatically</p>
    <div class="chips genre-chips" id="genreChips">${MOVIE_GENRES.map(([name,id])=>`<span class="chip" data-genre="${id}">${name}</span>`).join("")}</div>`;
  const discover = cat("Movie & TV").endpoints.find(e=>e.name==="Discover");
  const searchForm=$("#movieSearchForm"), searchInput=$("#movieSearchInput"), clearBtn=$("#movieSearchClear");
  searchForm.onsubmit=e=>{e.preventDefault();searchMoviesAndTv(searchInput.value);};
  searchInput.onkeydown=e=>{if(e.key==="Enter"){e.preventDefault();searchMoviesAndTv(searchInput.value);}};
  searchInput.oninput=()=>clearBtn.classList.toggle("hidden",!searchInput.value);
  clearBtn.onclick=()=>{
    movieSearchSeq++; searchInput.value=""; clearBtn.classList.add("hidden");
    $("#movieSearchStatus").textContent="";
    $("#movieChips").querySelectorAll(".chip").forEach(x=>x.classList.toggle("active",x.textContent==="Trending"));
    const tr=t.tools.find(([c,e])=>e.name==="Trending"); if(tr) openRunner(tr[0],tr[1],{noScroll:true});
    searchInput.focus();
  };
  $("#movieChips").querySelectorAll(".chip").forEach(ch=>ch.onclick=()=>{
    $("#movieChips").querySelectorAll(".chip").forEach(x=>x.classList.remove("active")); ch.classList.add("active");
    $("#genreChips").querySelectorAll(".chip").forEach(x=>x.classList.remove("active"));
    const [c,e]=t.tools[+ch.dataset.i];
    if(e.name==="Genres"){ $("#genreChips").scrollIntoView({behavior:"smooth",block:"center"}); return; }
    if(e.name==="Discover"){ openRunner(c,e,{noScroll:true,values:{genre:"28"}}); return; }
    openRunner(c,e,{noScroll:true});
  });
  $("#genreChips").querySelectorAll(".chip").forEach(ch=>ch.onclick=()=>{
    $("#genreChips").querySelectorAll(".chip").forEach(x=>x.classList.remove("active")); ch.classList.add("active");
    $("#movieChips").querySelectorAll(".chip").forEach(x=>x.classList.toggle("active",x.textContent==="Genres"));
    openRunner("Movie & TV",discover,{noScroll:true,values:{genre:ch.dataset.genre}});
  });
  const trending=t.tools.find(([c,e])=>e.name==="Trending");
  if(trending) openRunner(trending[0],trending[1],{noScroll:true});
  // Extraordinary speed: warm every other chip in parallel while the user
  // looks at Trending, so Popular/Top Rated/etc. open instantly on tap.
  const warmAll=()=>{
    t.tools.forEach(([c,e])=>{
      if(e.name==="Trending"||e.name==="Genres") return;
      prefetchJunex(e, e.name==="Discover"?{genre:"28"}:{});
    });
    MOVIE_GENRES.slice(0,4).forEach(([,id])=>prefetchJunex(discover,{genre:id}));
  };
  if("requestIdleCallback" in window) requestIdleCallback(warmAll,{timeout:2000}); else setTimeout(warmAll,600);
  // Touch/hover starts the fetch before the click lands.
  $("#movieChips").querySelectorAll(".chip").forEach(ch=>{
    const warm=()=>{ const [c,e]=t.tools[+ch.dataset.i]; if(e) prefetchJunex(e,e.name==="Discover"?{genre:"28"}:{}); };
    ch.addEventListener("pointerdown",warm,{passive:true});
    ch.addEventListener("mouseenter",warm);
  });
  $("#genreChips").querySelectorAll(".chip").forEach(ch=>{
    const warm=()=>prefetchJunex(discover,{genre:ch.dataset.genre});
    ch.addEventListener("pointerdown",warm,{passive:true});
    ch.addEventListener("mouseenter",warm);
  });
}
let currentTab = "movies";
function showTab(tab) {
  currentTab = tab;
  document.querySelectorAll("#tabs button").forEach(b => b.classList.toggle("active", b.dataset.tab === tab));
  $("#runner").classList.add("hidden");
  if (tab === "tools") { $("#view-main").classList.add("hidden"); $("#view-downloads").classList.add("hidden"); $("#view-tools").classList.remove("hidden"); renderTools(""); return; }
  if (tab === "downloads") { $("#view-main").classList.add("hidden"); $("#view-tools").classList.add("hidden"); $("#view-downloads").classList.remove("hidden"); renderDownloads(); return; }
  $("#view-tools").classList.add("hidden"); $("#view-downloads").classList.add("hidden"); $("#view-main").classList.remove("hidden");
  if (tab === "classics") { renderClassicsTab(); return; }
  if (tab === "freefilms") { renderFreeFilmsTab(); return; }
  if (tab === "creators") { renderCreatorsTab(); return; }
  const t = TABS[tab];
  if (tab === "music") { renderMusicTab(t); return; }
  if (tab === "sports") { renderSportsTab(t); return; }
  stopSportsLiveRefresh();
  if (tab === "tv") { renderTvTab(t); return; }
  if (tab === "movies") { renderMoviesTab(t); return; }
  $("#view-main").innerHTML = `<div class="hero"><h2>${t.title}</h2><p class="muted">${t.note}</p></div>
    <div class="chips">${t.tools.map(([c, e], i) => `<span class="chip" data-i="${i}">${esc(e.name)}</span>`).join("")}</div>`;
  $("#view-main").querySelectorAll(".chip").forEach(ch =>
    ch.onclick = () => { $("#view-main").querySelectorAll(".chip").forEach(x=>x.classList.remove("active")); ch.classList.add("active"); const [c, e] = t.tools[+ch.dataset.i]; openRunner(c, e); });
  // Auto-load on open: Movies shows Trending immediately, no search/Run.
  const autoName = tab === "movies" ? "Trending" : tab === "tv" ? "TV Search" : "";
  const autoTool = t.tools.find(([c, e]) => e.name === autoName);
  if (autoTool) { const idx=t.tools.indexOf(autoTool); const chip=$("#view-main").querySelector(`.chip[data-i="${idx}"]`); if(chip)chip.classList.add("active"); openRunner(autoTool[0], autoTool[1], { noScroll: true }); }
}
$("#tabs").addEventListener("click", e => { const b = e.target.closest("[data-tab]"); if (b) showTab(b.dataset.tab); });


/* ---------- Live TV: legal free channels, official broadcaster streams ----------
   Verified official channel IDs (checked live 2026-12-30). Tap resolves the
   channel's CURRENT live video ID via search (official channel name match;
   empty duration = live now) and embeds it in-page autoplay. Citizen/Inooro
   live is members-only on YouTube since Nov 2026 (KES 350/mo) — listed with
   an honest note + official live page button; embed plays if they open it. */
const LIVE_CHANNELS = [
  { name: "K24 TV", country: "Kenya", channelId: "UCt3SE-Mvs3WwP7UW-PiFdqQ", aliases: ["k24"], officialUrl: "https://k24.digital" },
  { name: "KTN News", country: "Kenya", channelId: "UCKVsdeoHExltrWMuK0hOWmg", aliases: ["ktn"], officialUrl: "https://www.standardmedia.co.ke/ktnnews" },
  { name: "NTV Kenya", country: "Kenya", channelId: "UCqBJ47FjJcl61fmSbcadAVg", aliases: ["ntv"], officialUrl: "https://ntvkenya.co.ke/live" },
  { name: "TV47 Kenya", country: "Kenya", channelId: "UC_zA9UIWE1fB-jfFk_DBSYw", aliases: ["tv47"], embedUrl: "https://wowstrm.xyz/embed/tv47", officialUrl: "https://www.tv47.digital/live-tv" },
  { name: "Citizen TV", country: "Kenya · members-only live", channelId: "UChBQgieUidXV1CmDxSdRm3g", aliases: ["citizen"], members: true },
  { name: "Inooro TV", country: "Kenya · members-only live", channelId: "UCZlNMLTVNxzwB0axilK-rDw", aliases: ["inooro"], members: true },
  { name: "DW News", country: "Germany · English", channelId: "UCknLrEdhRCp1aegoMqRaCZg", aliases: ["dw"], hlsUrl: "https://dwamdstream102.akamaized.net/hls/live/2015525/dwstream102/index.m3u8", officialUrl: "https://www.dw.com/en/live-tv/s-100825" },
  { name: "Al Jazeera English", country: "Qatar · English", channelId: "UCNye-wNBqNL5ZzHSJj3l8Bg", aliases: ["al jazeera"], hlsUrl: "https://live-hls-apps-aje-fa.getaj.net/AJE/index.m3u8", officialUrl: "https://www.aljazeera.com/live" },
  { name: "Sky News", country: "UK · English", channelId: "UCoMdktPbSTixAyNGwb-UYkQ", aliases: ["sky news"] },
  { name: "France 24 English", country: "France · English", channelId: "UCQfwfsi5VrQ8yKZ-UWmAEFg", aliases: ["france 24"], hlsUrl: "https://live.france24.com/hls/live/2037218-b/F24_EN_HI_HLS/master_5000.m3u8", officialUrl: "https://www.france24.com/en/live" },
  { name: "NASA", country: "USA · space (live events)", channelId: "UCLA_DiR1FfKNvjuUpBHmylQ", aliases: ["nasa"] }
];
const liveIdCache = new Map();
async function resolveLiveId(ch, force) {
  if (!force && liveIdCache.has(ch.channelId)) return liveIdCache.get(ch.channelId);
  const job = (async () => {
    const data = await junex(E("Search", "/api/search", ["q"]), { q: ch.name + " live" });
    const items = (data && (data.items || data.results || data.data)) || [];
    const norm = x => String(x || "").toLowerCase().replace(/[^a-z0-9]/g, "");
    const official = it => {
      const c = norm(it.channelTitle || it.channel || it.author || it.uploader);
      return ch.aliases.some(a => c.includes(norm(a)));
    };
    const vidOf = it => it.videoId || (typeof it.id === "string" ? it.id : "");
    // Live now: official channel + no finished duration (title may lack "LIVE").
    let hit = items.find(it => vidOf(it) && official(it) && !String(it.duration || "").trim());
    if (!hit && ch.embedUrl) return "";
    return hit ? vidOf(hit) : "";
  })();
  liveIdCache.set(ch.channelId, job);
  job.catch(() => liveIdCache.delete(ch.channelId));
  return job;
}
let hlsJsPromise = null;
function loadHlsJs() {
  if (window.Hls) return Promise.resolve(window.Hls);
  if (!hlsJsPromise) hlsJsPromise = new Promise((resolve, reject) => {
    const sc = document.createElement("script");
    sc.src = "https://cdn.jsdelivr.net/npm/hls.js@1.5.13/dist/hls.min.js";
    sc.onload = () => resolve(window.Hls);
    sc.onerror = () => { hlsJsPromise = null; reject(new Error("hls.js failed")); };
    document.head.appendChild(sc);
  });
  return hlsJsPromise;
}
let liveHls = null;
function destroyLiveHls() { if (liveHls) { try { liveHls.destroy(); } catch(e){} liveHls = null; } }
async function playLiveChannel(ch, btn, force) {
  const slot = $("#liveTvSlot"); if (!slot) return;
  destroyLiveHls();
  document.querySelectorAll("audio,video").forEach(a => { try { a.pause(); } catch(e){} });
  document.querySelectorAll(".liveChannelBtn").forEach(b => b.classList.toggle("active", b === btn));
  const official = ch.officialUrl || `https://www.youtube.com/channel/${ch.channelId}/live`;
  const ytEmbed = async () => {
    let vid = "";
    try { vid = await Promise.race([resolveLiveId(ch, force), new Promise(r => setTimeout(() => r(""), 6000))]); } catch(e) {}
    return vid
      ? `https://www.youtube-nocookie.com/embed/${esc(vid)}?autoplay=1&playsinline=1&rel=0`
      : `https://www.youtube-nocookie.com/embed/live_stream?channel=${esc(ch.channelId)}&autoplay=1&playsinline=1&rel=0`;
  };
  const buttons = mode => `<p><button class="btn liveReload" type="button">↻ Reload live</button>
    ${mode !== "youtube" ? `<button class="btn liveYoutube" type="button">▶ Official YouTube live</button>` : ""}
    ${ch.hlsUrl && mode === "youtube" ? `<button class="btn liveHlsBtn" type="button">📡 Official stream (no logo)</button>` : ""}
    ${ch.embedUrl && mode === "youtube" ? `<button class="btn liveOfficialEmbed" type="button">▶ Official ${esc(ch.name)} player</button>` : ""}
    <a class="btn" href="${esc(official)}" target="_blank" rel="noopener">Official live page ↗</a></p>`;
  const wire = mode => {
    const rb = slot.querySelector(".liveReload");
    if (rb) rb.onclick = () => playLiveChannel(ch, btn, true);
    const yt = slot.querySelector(".liveYoutube");
    if (yt) yt.onclick = async () => { destroyLiveHls(); yt.disabled = true; yt.textContent = "⏳ Starting YouTube live…"; renderIframe(await ytEmbed(), "youtube"); };
    const hb = slot.querySelector(".liveHlsBtn");
    if (hb) hb.onclick = () => renderHls();
    const oe = slot.querySelector(".liveOfficialEmbed");
    if (oe) oe.onclick = () => renderIframe(ch.embedUrl, "official-embed");
  };
  const renderIframe = (src, mode) => {
    destroyLiveHls();
    slot.innerHTML = `<p class="muted songStatus">🔴 LIVE — ${esc(ch.name)} · ${mode === "youtube" ? "official YouTube live" : "official broadcaster player"} · plays inside Yobih Movies</p>
    <div class="live-player-wrap">
    <iframe class="classic-embed trailer-embed" src="${esc(src)}"
      title="${esc(ch.name)} live" allow="autoplay; fullscreen; picture-in-picture; encrypted-media" allowfullscreen fetchpriority="high"></iframe>
    ${mode === "official-embed" ? `<button class="btn liveTapPlay" type="button">▶ Tap to play ${esc(ch.name)}</button>` : ""}
    </div>
    ${mode === "official-embed" ? `<p class="muted">If the player stays dark, tap play above — or switch to the official YouTube live below.</p>` : ""}
    ${ch.members ? `<p class="muted">${esc(ch.name)} live is members-only on YouTube (KES 350/month). If it does not play here, join on their official channel.</p>` : ""}
    ${buttons(mode)}`;
    wire(mode);
    const tap = slot.querySelector(".liveTapPlay");
    if (tap) {
      const frame = slot.querySelector("iframe");
      let tapTimer = null;
      const hideTap = () => { if (!tap.isConnected) return; tap.classList.add("hide"); setTimeout(() => tap.remove(), 350); if (tapTimer) clearTimeout(tapTimer); };
      tap.onclick = () => { if (frame) frame.src = ch.embedUrl + (ch.embedUrl.includes("?") ? "&" : "?") + "autoplay=1&muted=1"; hideTap(); };
      const onBlur = () => { if (document.activeElement === frame) { hideTap(); window.removeEventListener("blur", onBlur); } };
      window.addEventListener("blur", onBlur);
      if (frame) frame.addEventListener("load", () => { tapTimer = setTimeout(hideTap, 6000); }, { once: true });
    }
  };
  const renderHls = async () => {
    slot.innerHTML = `<p class="muted songStatus">🔴 LIVE — ${esc(ch.name)} · 📡 official broadcaster stream · plays inside Yobih Movies</p>
    <div class="live-player-wrap">
      <video class="classic-embed live-video" controls autoplay playsinline preload="auto"></video>
    </div>
    <p class="muted liveHlsStatus">Starting official stream…</p>
    ${buttons("hls")}`;
    wire("hls");
    const video = slot.querySelector("video");
    const status = slot.querySelector(".liveHlsStatus");
    let fellBack = false;
    const fallback = async why => {
      if (fellBack || !video.isConnected) return; fellBack = true; destroyLiveHls();
      if (status) status.textContent = why + " Switching to official YouTube live…";
      renderIframe(await ytEmbed(), "youtube");
    };
    const startTimer = setTimeout(() => { if (video.isConnected && video.readyState < 2) fallback("Official stream is taking long."); }, 12000);
    video.addEventListener("playing", () => { clearTimeout(startTimer); if (status) status.textContent = "📡 Official stream playing — no YouTube logo."; }, { once: true });
    const tryPlay = () => { const pr = video.play(); if (pr) pr.catch(() => { video.muted = true; video.play().catch(()=>{}); if (status) status.textContent = "Playing muted — tap the speaker for sound."; }); };
    try {
      if (video.canPlayType("application/vnd.apple.mpegurl")) {
        video.src = ch.hlsUrl;
        video.addEventListener("error", () => fallback("Official stream failed."), { once: true });
        tryPlay();
      } else {
        const Hls = await loadHlsJs();
        if (!video.isConnected) return;
        if (!Hls || !Hls.isSupported()) { fallback("This browser cannot play the official stream."); return; }
        liveHls = new Hls({ capLevelToPlayerSize: true, maxBufferLength: 20, liveSyncDurationCount: 3 });
        liveHls.loadSource(ch.hlsUrl);
        liveHls.attachMedia(video);
        liveHls.on(Hls.Events.MANIFEST_PARSED, tryPlay);
        let recoveries = 0;
        liveHls.on(Hls.Events.ERROR, (ev, data) => {
          if (!data || !data.fatal) return;
          if (data.type === Hls.ErrorTypes.NETWORK_ERROR && recoveries < 2) { recoveries++; liveHls.startLoad(); }
          else if (data.type === Hls.ErrorTypes.MEDIA_ERROR && recoveries < 2) { recoveries++; liveHls.recoverMediaError(); }
          else fallback("Official stream failed.");
        });
      }
    } catch(e) { fallback("Official stream failed."); }
  };
  slot.innerHTML = `<p class="muted songStatus">🔴 LIVE — ${esc(ch.name)} · starting…</p>`;
  slot.scrollIntoView({ behavior: "smooth", block: "nearest" });
  if (ch.hlsUrl) { renderHls(); return; }
  if (ch.embedUrl) { renderIframe(ch.embedUrl, "official-embed"); return; }
  renderIframe(await ytEmbed(), "youtube");
}
function playLiveVideo(vid, title, channelTitle) {
  const slot = $("#liveTvSlot"); if (!slot || !vid) return;
  document.querySelectorAll("audio,video").forEach(a => { try { a.pause(); } catch(e){} });
  slot.innerHTML = `<p class="muted songStatus">🔴 LIVE — ${esc(channelTitle || title)} · plays inside Yobih Movies</p>
    <iframe class="classic-embed trailer-embed" src="https://www.youtube-nocookie.com/embed/${esc(vid)}?autoplay=1&playsinline=1&rel=0"
      title="${esc(title)}" allow="autoplay; fullscreen; picture-in-picture; encrypted-media" allowfullscreen fetchpriority="high"></iframe>
    <p class="muted">${esc(title)}</p>`;
  slot.scrollIntoView({ behavior: "smooth", block: "nearest" });
}
let tvShowsSearchSeq = 0;
function renderTvTab(t) {
  $("#view-main").innerHTML = `<div class="hero"><h2>${t.title}</h2><p class="muted">${t.note}</p></div>
    <h3>🔴 Live TV — free channels</h3>
    <form class="movie-search" id="liveTvSearchForm" role="search">
      <label class="movie-search-label" for="liveTvSearchInput">Search Live TV channels</label>
      <div class="movie-search-row">
        <span class="movie-search-ico" aria-hidden="true">🔍</span>
        <input id="liveTvSearchInput" type="search" enterkeyhint="search" autocomplete="off"
          placeholder="Search a live channel, e.g. K24, BBC, Al Jazeera" aria-label="Search Live TV channels">
        <button type="submit" class="movie-search-btn" id="liveTvSearchBtn">🔍 Search</button>
      </div>
      <p class="movie-search-status" id="liveTvSearchStatus" aria-live="polite"></p>
    </form>
    <p class="muted">📡 = official broadcaster stream in our player (no YouTube logo). Other channels play via their official YouTube live — Kenyan stations publish no public stream link. Tap and it plays here.</p>
    <div class="chips" id="liveChannels"></div>
    <div id="liveTvSearchResults"></div>
    <div id="liveTvSlot" class="result"></div>
    <h3>📺 TV Shows</h3>
    <form class="movie-search" id="tvShowsSearchForm" role="search">
      <label class="movie-search-label" for="tvShowsSearchInput">Search TV shows</label>
      <div class="movie-search-row">
        <span class="movie-search-ico" aria-hidden="true">🔍</span>
        <input id="tvShowsSearchInput" type="search" enterkeyhint="search" autocomplete="off"
          placeholder="Search a TV show, e.g. Breaking Bad" aria-label="Search TV shows">
        <button type="submit" class="movie-search-btn" id="tvShowsSearchBtn">🔍 Search</button>
      </div>
      <p class="movie-search-status" id="tvShowsSearchStatus" aria-live="polite"></p>
    </form>
    <div id="tvShowsResults" class="result"></div>
    <h3>TV tools</h3>
    <div class="chips">${t.tools.map(([c, e], i) => `<span class="chip" data-i="${i}">${esc(e.name)}</span>`).join("")}</div>`;
  const drawChannels = list => {
    const box = $("#liveChannels"); if (!box) return;
    box.innerHTML = list.length ? list.map(c =>
      `<span class="chip liveChannelBtn" data-name="${esc(c.name)}" role="button" tabindex="0">📺 ${esc(c.name)} · ${esc(c.country)}${c.hlsUrl ? " · 📡 official stream" : ""}</span>`).join("")
      : `<p class="muted">No saved channel matches — tap Search to find live channels online.</p>`;
    box.querySelectorAll(".liveChannelBtn").forEach(chip => {
      const ch = LIVE_CHANNELS.find(c => c.name === chip.dataset.name);
      const go = () => playLiveChannel(ch, chip);
      chip.onclick = go;
      chip.onkeydown = e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(); } };
    });
  };
  drawChannels(LIVE_CHANNELS);
  const liveInput = $("#liveTvSearchInput"), liveStatus = $("#liveTvSearchStatus"), liveBtn = $("#liveTvSearchBtn");
  const filterChannels = () => {
    const q = liveInput.value.trim().toLowerCase();
    drawChannels(!q ? LIVE_CHANNELS : LIVE_CHANNELS.filter(c =>
      (c.name + " " + c.country + " " + c.aliases.join(" ")).toLowerCase().includes(q)));
  };
  liveInput.oninput = filterChannels;
  $("#liveTvSearchForm").onsubmit = async e => {
    e.preventDefault();
    const q = liveInput.value.trim();
    filterChannels();
    if (!q) { liveStatus.textContent = "Type a channel name first, e.g. K24."; liveInput.focus(); return; }
    liveBtn.disabled = true; liveBtn.textContent = "Searching…";
    liveStatus.textContent = `Searching live channels for “${q}”…`;
    try {
      const data = await junex(E("Search", "/api/search", ["q"]), { q: q + " live" });
      if (currentTab !== "tv") return;
      const items = (data && (data.items || data.results || data.data)) || [];
      const vidOf = it => it.videoId || (typeof it.id === "string" ? it.id : "");
      const normQ = x => String(x || "").toLowerCase().replace(/[^a-z0-9]/g, "");
      const qn = normQ(q);
      const saved = LIVE_CHANNELS.filter(c => normQ(c.name).includes(qn) ||
        c.aliases.some(a => normQ(a) === qn || qn.includes(normQ(a))));
      const officialMatch = it => {
        const chan = normQ(it.channelTitle || it.channel || it.author || it.uploader);
        if (!chan) return false;
        if (saved.some(c => c.aliases.some(a => chan.includes(normQ(a))))) return true;
        return chan.includes(qn) || qn.includes(chan);
      };
      const seenChan = new Set();
      const live = items.filter(it => {
        if (!vidOf(it) || !officialMatch(it)) return false;
        /* Live now only: no finished duration. A duration + "LIVE" title
           is an ended stream/VOD — the main source of irrelevant results. */
        if (String(it.duration || "").trim()) return false;
        const chan = normQ(it.channelTitle || it.channel || "");
        if (seenChan.has(chan)) return false;
        seenChan.add(chan);
        return true;
      }).slice(0, 8);
      const out = $("#liveTvSearchResults");
      if (!live.length && saved.length) {
        /* Saved channel exists (e.g. TV47, whose online live result carries
           a duration and is filtered out) — never claim "no channel". */
        liveStatus.textContent = `${saved.map(c => c.name).join(", ")} found — tap to watch here.`;
        out.innerHTML = `<div class="chips">${saved.map(c =>
          `<span class="chip liveSavedBtn" data-name="${esc(c.name)}" role="button" tabindex="0">📺 ${esc(c.name)} · ${esc(c.country)}</span>`).join("")}</div>`;
        out.querySelectorAll(".liveSavedBtn").forEach(chip => {
          const ch = LIVE_CHANNELS.find(c => c.name === chip.dataset.name);
          const go = () => playLiveChannel(ch, chip);
          chip.onclick = go;
          chip.onkeydown = ev => { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); go(); } };
        });
      } else if (!live.length) {
        liveStatus.textContent = `No live channel found for “${q}”. Try another name.`;
        out.innerHTML = "";
      } else {
        liveStatus.textContent = `${live.length} live result(s) for “${q}” — tap one to watch here.`;
        out.innerHTML = `<div class="chips">${live.map((it, i) =>
          `<span class="chip liveSearchBtn" data-i="${i}" role="button" tabindex="0">🔴 ${esc(it.channelTitle || it.channel || "Live")} · ${esc(it.title || "")}</span>`).join("")}</div>`;
        out.querySelectorAll(".liveSearchBtn").forEach(chip => {
          const it = live[+chip.dataset.i];
          const go = () => playLiveVideo(vidOf(it), it.title || "Live", it.channelTitle || it.channel || "");
          chip.onclick = go;
          chip.onkeydown = ev => { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); go(); } };
        });
      }
    } catch (err) {
      if (currentTab === "tv") liveStatus.textContent = "Live search failed. Please try again.";
    } finally {
      if (liveBtn) { liveBtn.disabled = false; liveBtn.textContent = "🔍 Search"; }
    }
  };
  const showsInput = $("#tvShowsSearchInput"), showsStatus = $("#tvShowsSearchStatus"), showsBtn = $("#tvShowsSearchBtn");
  $("#tvShowsSearchForm").onsubmit = async e => {
    e.preventDefault();
    const q = showsInput.value.trim();
    if (!q) { showsStatus.textContent = "Type a TV show name first, e.g. Breaking Bad."; showsInput.focus(); return; }
    const seq = ++tvShowsSearchSeq;
    showsBtn.disabled = true; showsBtn.textContent = "Searching…";
    showsStatus.textContent = `Searching TV shows for “${q}”…`;
    const out = $("#tvShowsResults");
    out.innerHTML = `<div class="cards">${"<div class=\"item skel\"></div>".repeat(12)}</div>`;
    try {
      const tvEp = cat("Movie & TV").endpoints.find(x => x.name === "TV Search");
      const data = await junex(tvEp, { q });
      if (seq !== tvShowsSearchSeq || currentTab !== "tv") return;
      const shows = searchResultItems(data, "tv");
      if (!shows.length) {
        showsStatus.textContent = `No TV show found for “${q}”.`;
        out.innerHTML = `<p class="notice">No TV shows for “${esc(q)}”. Check the spelling or try another title.</p>`;
        return;
      }
      showsStatus.textContent = `${shows.length} TV show(s) for “${q}” — tap a poster, the trailer plays here.`;
      renderResult(out, { results: shows });
      out.scrollIntoView({ behavior: "smooth", block: "nearest" });
    } catch (err) {
      if (seq === tvShowsSearchSeq && currentTab === "tv") {
        showsStatus.textContent = "TV shows search failed. Please try again.";
        out.innerHTML = errorHtml(err.reason, "tvShowsRetry");
        const retry = $("#tvShowsRetry");
        if (retry) retry.onclick = () => $("#tvShowsSearchForm").requestSubmit();
      }
    } finally {
      if (showsBtn) { showsBtn.disabled = false; showsBtn.textContent = "🔍 Search"; }
    }
  };
  $("#view-main").querySelectorAll(".chip[data-i]:not(.liveChannelBtn)").forEach(ch =>
    ch.onclick = () => { const [c, e] = t.tools[+ch.dataset.i]; openRunner(c, e); });
}

/* ---------- All Tools hub ---------- */
const TOTAL = CATEGORIES.reduce((s, c) => s + c.count, 0);
function renderTools(query) {
  $("#toolsSummary").textContent = `${CATEGORIES.length} categories · ${TOTAL} Yobih Developer endpoints — everything is here.`;
  const q = query.trim().toLowerCase();
  if (q) {
    const hits = [];
    CATEGORIES.forEach(c => c.endpoints.forEach(e => {
      if ((c.name + " " + e.name + " " + e.path).toLowerCase().includes(q)) hits.push([c.name, e]);
    }));
    $("#categoryGrid").innerHTML = "";
    $("#toolList").innerHTML = `<p class="muted">${hits.length} match(es)</p><div class="chips">${
      hits.slice(0, 40).map(([c, e], i) => `<span class="chip" data-i="${i}">${esc(e.name)} · ${esc(c)}</span>`).join("")}</div>`;
    $("#toolList").querySelectorAll(".chip").forEach(ch =>
      ch.onclick = () => { const [c, e] = hits[+ch.dataset.i]; openRunner(c, e); });
    return;
  }
  $("#toolList").innerHTML = "";
  $("#categoryGrid").innerHTML = CATEGORIES.map((c, i) => `
    <div class="card" data-i="${i}"><h3>${c.icon} ${esc(c.name)}</h3>
    <p>${c.count} endpoints${c.note ? "<br>" + esc(c.note) : ""}</p></div>`).join("");
  $("#categoryGrid").querySelectorAll(".card").forEach(card =>
    card.onclick = () => showCategory(CATEGORIES[+card.dataset.i]));
}
function showCategory(c) {
  $("#toolList").innerHTML = `<h3>${c.icon} ${esc(c.name)} <span class="muted">(${c.count} endpoints)</span></h3>
    ${c.note ? `<p class="notice">${esc(c.note)}</p>` : ""}
    <div class="chips">${c.endpoints.map((e, i) => `<span class="chip" data-i="${i}">${esc(e.name)}</span>`).join("")}</div>`;
  $("#toolList").querySelectorAll(".chip").forEach(ch =>
    ch.onclick = () => openRunner(c.name, c.endpoints[+ch.dataset.i]));
  $("#toolList").scrollIntoView({ behavior: "smooth" });
}
$("#toolSearch").addEventListener("input", e => renderTools(e.target.value));


/* ---------- Downloads / Offline Library (MAXMOVIES-style) ----------
   Persisted in localStorage. Honest semantics: music MP3 rows complete only
   when Yobih Developer returns a real audio file/link; Movies/TV rows save the Yobih Developer
   trailer as a link (Yobih Developer has no full movie files). No fake progress:
   downloading shows an indeterminate bar, size/100% only when known. */
const DL_STORE = "yobih_downloads_v1";
const DL_PREF = "yobih-mobile-data";
const DL_FILTERS = [["all","All"],["movie","Movies"],["series","Series"],["music","Music"],["drama","Drama"]];
const DL_GROUPS = [["series","Series"],["music","Music"],["movie","Movies"],["drama","Drama"],["tool","Tools"]];
const DL_KIND_LABEL = { movie:"Movie", series:"Series", music:"Music", drama:"Drama", tool:"Tool" };
let dlFilter = "all", dlSort = "recent", dlSettingsOpen = false, dlConfirm = "";
let dlExpanded = new Set(), dlPlayingId = null, dlAudio = null;
const loadDownloads = () => { try { return JSON.parse(localStorage.getItem(DL_STORE) || "[]"); } catch { return []; } };
const saveDownloads = list => { localStorage.setItem(DL_STORE, JSON.stringify(list)); refreshDlBadges(); };
const mobileDataAllowed = () => localStorage.getItem(DL_PREF) !== "wifi";
function fmtSize(bytes) {
  if (!bytes || bytes <= 0) return "";
  if (bytes < 1024 * 1024) return Math.max(1, Math.round(bytes / 1024)) + " KB";
  return (bytes / (1024 * 1024)).toFixed(1) + " MB";
}
let noticeTimer = null;
function notice(msg) {
  const n = $("#notice"); if (!n) return;
  n.textContent = msg; n.classList.remove("hidden");
  clearTimeout(noticeTimer);
  noticeTimer = setTimeout(() => n.classList.add("hidden"), 4500);
}
function refreshDlBadges() {
  const list = loadDownloads();
  const bell = list.filter(d => d.status === "downloading" || d.status === "failed").length;
  const bb = $("#bellBadge"), db = $("#dlBadge");
  if (bb) { bb.textContent = bell; bb.classList.toggle("hidden", !bell); }
  if (db) { db.textContent = list.length; db.classList.toggle("hidden", !list.length); }
}
function addDownload(item) {
  const list = loadDownloads();
  const dupe = list.find(d => d.kind === item.kind &&
    d.title.toLowerCase() === item.title.toLowerCase() &&
    (d.status === "completed" || d.status === "link"));
  if (dupe) { notice(item.title + " tayari iko to Downloads."); showTab("downloads"); return dupe; }
  const row = { id: Date.now() + "-" + Math.random().toString(36).slice(2, 7),
    kind: item.kind || "tool", title: item.title || "Untitled", subtitle: item.subtitle || "",
    image: item.image || "", url: item.url || "", sourceUrl: item.sourceUrl || "",
    quality: item.quality || "", sizeBytes: item.sizeBytes || 0,
    status: item.status || "link", error: "", watchedPct: 0,
    meta: item.meta || "", ref: item.ref || "", createdAt: Date.now() };
  list.unshift(row); saveDownloads(list);
  return row;
}
function updateDownload(id, patch) {
  const list = loadDownloads();
  const row = list.find(d => d.id === id);
  if (row) { Object.assign(row, patch); saveDownloads(list); }
  if (currentTab === "downloads") renderDownloads();
  return row;
}
async function downloadSong(i, btn, slot) {
  const song = musicSongs[i];
  const title = [song.title, song.artist].filter(Boolean).join(" - ");
  const row = addDownload({ kind: "music", title, subtitle: song.artist, image: song.image,
    sourceUrl: song.url, quality: "MP3", status: "downloading", meta: song.duration || "" });
  if (row.status !== "downloading") return;
  notice("Downloading " + title + "…" + (mobileDataAllowed() ? "" : " (Wi-Fi only is on in settings)"));
  showTab("downloads");
  try {
    const audio = await resolveAudio(song);
    if (!audio) throw new Error("MP3 link not found. Try again.");
    let size = 0;
    try { const head = await fetch(audio, { method: "HEAD" });
      size = +head.headers.get("content-length") || 0; } catch (e) { /* size unknown */ }
    updateDownload(row.id, { status: "completed", url: audio, sizeBytes: size });
    notice(title + " is now in Downloads.");
  } catch (e) {
    updateDownload(row.id, { status: "failed", error: e.message });
  }
}
async function saveCardDownload(idx) {
  const entry = saveRegistry[idx]; if (!entry) return;
  const { item, title, img, urls } = entry;
  const epPath = currentEp ? currentEp.path : "";
  const isTv = currentTab === "tv" || /\/tv/.test(epPath);
  const isMovie = currentTab === "movies" || epPath.startsWith("/api/movie/");
  const hay = (title + " " + (item.genre || "") + " " + (item.overview || "")).toLowerCase();
  const kind = /drama|kdrama|k-drama/.test(hay) && (isMovie || isTv) ? "drama"
    : isTv ? "series" : isMovie ? "movie" : "tool";
  const subtitle = [item.year || item.release_date, item.rating || item.vote_average]
    .filter(Boolean).join(" · ");
  if (kind !== "tool" && !(await premiumGate("download"))) return;
  if (kind === "tool") {
    const url = urls[0] || "";
    addDownload({ kind, title, subtitle, image: img, url, sourceUrl: url,
      quality: url ? "Link" : "", status: "link", meta: "Yobih Developer link" });
    notice("Saved to Downloads. Open the Downloads tab to play it.");
    return;
  }
  const row = addDownload({ kind, title, subtitle, image: img, quality: "Trailer",
    status: "downloading", ref: item.id != null ? String(item.id) : "",
    sourceUrl: urls[0] || "",
    meta: [subtitle, "Trailer/details from Yobih Developer — si full movie file"].filter(Boolean).join(" · ") });
  if (row.status !== "downloading") return;
  notice("Downloading trailer ya " + title + "…");
  showTab("downloads");
  await runTrailerDownload(row);
}
async function runTrailerDownload(row) {
  try {
    let url = "";
    if (row.ref && /^\d+$/.test(row.ref)) {
      const data = await junex(E("Trailer", "/api/movie/trailer", ["id"]), { id: row.ref });
      const ytId = trailerIdFrom(data);
      url = ytId ? "yobih-video:" + ytId : "";
    }
    if (!url && row.sourceUrl) {
      const sid = youtubeIdFrom(row.sourceUrl);
      url = sid ? "yobih-video:" + sid : row.sourceUrl;
    }
    if (!url) throw new Error("Trailer not found. There is no full movie download for this title.");
    updateDownload(row.id, { status: "link", url, quality: "Trailer" });
  } catch (e) {
    updateDownload(row.id, { status: "failed", error: e.message });
  }
}
async function retryDownload(id) {
  const row = loadDownloads().find(d => d.id === id); if (!row) return;
  if (["movie","series","drama"].includes(row.kind) && !(await premiumGate("download"))) return;
  updateDownload(id, { status: "downloading", error: "" });
  if (row.kind === "music") {
    try {
      const audio = row.sourceUrl ? await mp3For(row.sourceUrl) : "";
      if (!audio) throw new Error("MP3 link not found. Try again.");
      updateDownload(id, { status: "completed", url: audio });
    } catch (e) { updateDownload(id, { status: "failed", error: e.message }); }
  } else if (row.kind === "tool") {
    updateDownload(id, { status: "link" });
  } else {
    await runTrailerDownload({ ...row, status: "downloading" });
  }
}
function isInlinePlayable(d) {
  return !!(d.url && (youtubeIdFrom(d.url) || d.kind === "music" ||
    /\.(mp3|m4a|ogg|wav|mp4|webm)(\?|$)/i.test(d.url)) && !/spotify\.com/i.test(d.url));
}
function dlCardHtml(d) {
  const size = fmtSize(d.sizeBytes);
  const meta = [DL_KIND_LABEL[d.kind] || d.kind, d.quality, size].filter(Boolean).join(" • ");
  const pct = Math.round(d.watchedPct || 0);
  const watchedWord = d.kind === "music" ? "listened" : "watched";
  let status = "";
  if (d.status === "downloading") status = `<p class="dl-sub">Downloading from Yobih Developer…</p>
    <div class="dl-progress indeterminate"><i></i></div>`;
  else if (d.status === "completed") status = `<p class="dl-sub">100%${size ? " • " + size + " / " + size : ""} • ${pct}% ${watchedWord}</p>
    <div class="dl-progress"><i style="width:100%"></i></div>`;
  else if (d.status === "link") status = `<p class="dl-sub">Link ready — tap play to open / download. ${pct}% ${watchedWord}</p>`;
  else if (d.status === "failed") status = `<p class="dl-error">${esc(d.error || "Download failed.")}</p>
    <button type="button" class="retryDl" data-id="${d.id}" style="margin-top:7px;padding:7px 16px">↻ Try again</button>`;
  const playing = dlPlayingId === d.id;
  const action = d.status === "downloading"
    ? `<span class="round-btn ghost" style="color:#35b6ff"><span class="spin">↻</span></span>`
    : (d.status === "completed" || d.status === "link")
      ? `<button type="button" class="round-btn playDl" data-id="${d.id}" aria-label="Play">${playing ? "⏸" : "▶"}</button>` : "";
  const expandable = ["movie","series","drama"].includes(d.kind);
  const expanded = dlExpanded.has(d.id);
  const posterCls = d.kind === "music" || d.kind === "tool" ? "dl-poster square" : "dl-poster";
  const initials = esc((d.title || "?").trim().slice(0, 2).toUpperCase());
  return `<div class="dl-card" data-card="${d.id}">
    ${d.image ? `<img class="${posterCls}" src="${esc(d.image)}" alt="" loading="lazy" decoding="async">`
      : `<div class="${posterCls} dl-poster-fallback">${initials}</div>`}
    <div class="dl-meta">
      <h4>${esc(d.title)}</h4>
      <p class="dl-type">${esc(meta)}</p>
      ${d.subtitle ? `<p class="dl-sub">${esc(d.subtitle)}</p>` : ""}
      ${status}
      ${expanded ? `<div class="dl-detail">${esc(d.meta || "No episode details from Yobih Developer for hii — ni trailer/details tu.").replace(/ · /g, "<br>")}
        <br>Status: ${esc(d.status)}${size ? " • " + size : ""}
        ${d.sourceUrl && !youtubeIdFrom(d.sourceUrl) ? `<br><a href="${esc(d.sourceUrl)}" target="_blank" rel="noopener">🔗 Source link</a>` : ""}
        <br><label>Badilisha type:
          <select class="dl-type-select" data-id="${d.id}">
            ${["movie","series","music","drama","tool"].map(k =>
              `<option value="${k}"${k === d.kind ? " selected" : ""}>${DL_KIND_LABEL[k]}</option>`).join("")}
          </select></label></div>` : ""}
      ${playing && isInlinePlayable(d) ? `<div class="dl-player">${youtubeIdFrom(d.url)
        ? youtubeEmbedHtml(youtubeIdFrom(d.url), d.title, true)
        : /\.(mp4|webm)(\?|$)/i.test(d.url)
        ? `<video controls autoplay playsinline src="${esc(d.url)}"${d.ref && d.ref.startsWith("classic:") ? ` data-classic-id="${esc(d.ref.slice(8))}"` : ""}></video>`
        : `<audio controls autoplay src="${esc(d.url)}"></audio>`}</div>` : ""}
    </div>
    <div class="dl-actions">${action}
      <button type="button" class="round-btn ghost deleteDl" data-id="${d.id}" aria-label="Delete">🗑</button>
      ${expandable ? `<button type="button" class="chevron expandDl" data-id="${d.id}" aria-label="Details">${expanded ? "⌃" : "⌄"}</button>` : ""}
    </div>
  </div>`;
}
function renderDownloads() {
  const el = $("#view-downloads"); if (!el) return;
  const all = loadDownloads();
  const totalSize = all.reduce((s, d) => s + (d.sizeBytes || 0), 0);
  let list = dlFilter === "all" ? [...all] : all.filter(d => d.kind === dlFilter);
  if (dlSort === "title") list.sort((a, b) => a.title.localeCompare(b.title));
  else if (dlSort === "size") list.sort((a, b) => (b.sizeBytes || -1) - (a.sizeBytes || -1));
  else list.sort((a, b) => b.createdAt - a.createdAt);
  const groups = DL_GROUPS.map(([kind, label]) =>
    [label, list.filter(d => d.kind === kind)]).filter(([, items]) => items.length);
  const filterLabel = (DL_FILTERS.find(([k]) => k === dlFilter) || [])[1] || "";
  el.innerHTML = `
    <div class="dl-head"><div><h2>Downloads</h2><p>Your offline library</p></div>
      <button type="button" class="gear-btn" id="dlGear" aria-label="Download settings">⚙️</button></div>
    <div class="dl-info">${all.length} download(s) • ${mobileDataAllowed() ? "Mobile data allowed" : "Wi-Fi only"} • App storage / Downloads${totalSize ? " • " + fmtSize(totalSize) : ""}</div>
    ${dlSettingsOpen ? `<div class="dl-settings">
      <div class="set-row"><div><strong>Mobile data</strong>
        <p>${mobileDataAllowed() ? "Downloads are allowed on mobile data." : "Wi-Fi only — remember before downloading."}</p></div>
        <button type="button" class="switch${mobileDataAllowed() ? " on" : ""}" id="dlMobileToggle" aria-label="Toggle mobile data"><i></i></button></div>
      <p class="muted" style="margin:14px 0 4px">💾 Storage: App storage / Downloads (browser localStorage)</p>
      ${dlConfirm ? `<div class="confirm-row"><span>${dlConfirm === "all" ? "Delete all downloads?" : "Delete completed items and links?"}</span>
        <button type="button" class="danger" id="dlConfirmYes">Yes, delete</button>
        <button type="button" class="ghost" id="dlConfirmNo">Cancel</button></div>`
      : `<div class="confirm-row">
        <button type="button" class="ghost" id="dlClearDone">Delete completed</button>
        <button type="button" class="ghost" id="dlClearAll" style="color:#f87171">Delete all</button></div>`}
    </div>` : ""}
    <div class="dl-filters">${DL_FILTERS.map(([k, label]) =>
      `<button type="button" data-filter="${k}" class="${k === dlFilter ? "active" : ""}">${label}</button>`).join("")}</div>
    <div class="dl-lib-head"><h3>Offline Library</h3>
      <div class="dl-sort">${[["recent","Recent"],["title","Title"],["size","Size"]].map(([k, label]) =>
        `<button type="button" data-sort="${k}" class="${k === dlSort ? "active" : ""}">${label}</button>`).join("")}</div></div>
    ${!all.length ? `<div class="dl-empty"><div class="big">⬇️</div>
        <h3>No downloads yet</h3>
        <p class="muted">Download a song from Music, save a full classic from Classics, or save a trailer from Movies/TV — it will appear here in your offline library.</p>
        <div class="row" style="justify-content:center">
          <button type="button" id="dlBrowseMusic">🎵 Browse Music</button>
          <button type="button" class="ghost" id="dlBrowseMovies">🎬 Browse Movies</button>
        </div></div>`
      : !list.length ? `<div class="dl-empty"><p class="muted">No ${esc(filterLabel)} in your downloads yet.</p></div>`
      : groups.map(([label, items]) => `<h4 class="dl-group">${label}</h4>${items.map(dlCardHtml).join("")}`).join("")}`;
  $("#dlGear").onclick = () => { dlSettingsOpen = !dlSettingsOpen; dlConfirm = ""; renderDownloads(); };
  const mt = $("#dlMobileToggle");
  if (mt) mt.onclick = () => {
    localStorage.setItem(DL_PREF, mobileDataAllowed() ? "wifi" : "allowed"); renderDownloads();
  };
  const cd = $("#dlClearDone"), ca = $("#dlClearAll");
  if (cd) cd.onclick = () => { dlConfirm = "done"; renderDownloads(); };
  if (ca) ca.onclick = () => { dlConfirm = "all"; renderDownloads(); };
  const cy = $("#dlConfirmYes"), cn = $("#dlConfirmNo");
  if (cy) cy.onclick = () => {
    saveDownloads(dlConfirm === "all" ? [] :
      loadDownloads().filter(d => d.status !== "completed" && d.status !== "link"));
    dlConfirm = ""; dlPlayingId = null; renderDownloads(); notice("Downloads deleted.");
  };
  if (cn) cn.onclick = () => { dlConfirm = ""; renderDownloads(); };
  el.querySelectorAll("[data-filter]").forEach(b => b.onclick = () => { dlFilter = b.dataset.filter; renderDownloads(); });
  el.querySelectorAll("[data-sort]").forEach(b => b.onclick = () => { dlSort = b.dataset.sort; renderDownloads(); });
  const bm = $("#dlBrowseMusic"), bv = $("#dlBrowseMovies");
  if (bm) bm.onclick = () => showTab("music");
  if (bv) bv.onclick = () => showTab("movies");
  el.querySelectorAll(".deleteDl").forEach(b => b.onclick = () => {
    const row = loadDownloads().find(d => d.id === b.dataset.id);
    saveDownloads(loadDownloads().filter(d => d.id !== b.dataset.id));
    if (dlPlayingId === b.dataset.id) dlPlayingId = null;
    renderDownloads();
    if (row) notice(row.title + " deleted from Downloads.");
  });
  el.querySelectorAll(".retryDl").forEach(b => b.onclick = () => retryDownload(b.dataset.id));
  el.querySelectorAll(".expandDl").forEach(b => b.onclick = () => {
    dlExpanded.has(b.dataset.id) ? dlExpanded.delete(b.dataset.id) : dlExpanded.add(b.dataset.id);
    renderDownloads();
  });
  el.querySelectorAll(".dl-type-select").forEach(sel => sel.onchange = () =>
    updateDownload(sel.dataset.id, { kind: sel.value }));
  el.querySelectorAll(".playDl").forEach(b => b.onclick = async () => {
    const d = loadDownloads().find(x => x.id === b.dataset.id); if (!d) return;
    if (["movie","series","drama"].includes(d.kind) && dlPlayingId !== d.id &&
        !(await premiumGate("watch"))) return;
    if (!isInlinePlayable(d)) {
      if (d.url && youtubeIdFrom(d.url)) { dlPlayingId = d.id; d.url = "yobih-video:" + youtubeIdFrom(d.url); renderDownloads(); return; }
      if (d.url) window.open(d.url, "_blank", "noopener");
      else notice("No link to open for this yet.");
      return;
    }
    dlPlayingId = dlPlayingId === d.id ? null : d.id;
    renderDownloads();
    const media = el.querySelector(".dl-player audio, .dl-player video");
    if (media) {
      let lastSaved = d.watchedPct || 0;
      media.addEventListener("timeupdate", () => {
        if (!media.duration) return;
        const pct = Math.round(media.currentTime / media.duration * 100);
        if (Math.abs(pct - lastSaved) >= 5) { lastSaved = pct;
          const list2 = loadDownloads(); const r = list2.find(x => x.id === d.id);
          if (r) { r.watchedPct = pct; saveDownloads(list2); } }
      });
      media.addEventListener("ended", () => updateDownload(d.id, { watchedPct: 100 }));
      if (media.dataset.classicId) media.addEventListener("error", () => {
        const wrap = media.closest(".dl-player"); if (!wrap) return;
        wrap.innerHTML = `<iframe class="classic-embed" src="https://archive.org/embed/${esc(media.dataset.classicId)}"
          title="Archive player" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen></iframe>
          <p class="classic-note">Direct MP4 could not load, so we switched to the Archive player. Tap play above.</p>`;
      });
    }
  });
  refreshDlBadges();
}
async function watchTrailer(idx, btn) {
  const entry = saveRegistry[idx]; if (!entry) return;
  if (!(await premiumGate("watch"))) return;
  const { item, title } = entry;
  document.querySelectorAll("audio,video").forEach(a => { try { a.pause(); } catch(e){} });
  let modal=document.querySelector("#trailerModal");
  if(!modal){modal=document.createElement("div");modal.id="trailerModal";
    modal.style.cssText="position:fixed;inset:0;z-index:9999;background:rgba(0,0,0,.92);display:flex;flex-direction:column;align-items:center;justify-content:center;padding:16px";
    document.body.appendChild(modal);}
  modal.style.display="flex";
  modal.innerHTML=`<div style="width:min(960px,100%)"><div style="display:flex;justify-content:space-between;align-items:center;color:#fff"><h3 style="margin:0 0 10px">${esc(title||"Trailer")}</h3><button type="button" id="trailerClose" style="font-size:22px;background:none;border:0;color:#fff">✕</button></div><div id="trailerModalBody" style="color:#fff">▶ Loading trailer…</div></div>`;
  modal.querySelector("#trailerClose").onclick=()=>{modal.style.display="none";modal.innerHTML="";};
  modal.onclick=e=>{if(e.target===modal){modal.style.display="none";modal.innerHTML="";}};
  try{
    const vid=await resolveTrailer(item,title);
    const body=modal.querySelector("#trailerModalBody"); if(!body) return;
    body.innerHTML=youtubeEmbedHtml(vid,title,true);
  }catch(e){
    const body=modal.querySelector("#trailerModalBody");
    if(body) body.innerHTML=`<div class="error">${esc(e.message)} <button type="button" onclick="document.querySelector('#trailerModal').style.display='none'">Close</button></div>`;
  }
}
/* Save buttons rendered inside results (cards + media links) */
["pointerdown","touchstart","mouseover"].forEach(ev =>
  document.addEventListener(ev, e => {
    const mc = e.target.closest && e.target.closest(".autoTrailerCard");
    if (mc) { prefetchTrailer(+mc.dataset.save); }
  }, { passive: true }));
document.addEventListener("click", e => {
  const favBtn = e.target.closest(".favBtn");
  if (favBtn) { let favs=[]; try{favs=JSON.parse(localStorage.getItem("yobih_favs_v1")||"[]")}catch(err){}
    const title=favBtn.dataset.title; const on=favs.includes(title);
    favs=on?favs.filter(x=>x!==title):[...favs,title];
    try{localStorage.setItem("yobih_favs_v1",JSON.stringify(favs))}catch(err){}
    favBtn.textContent=on?"♡":"♥"; favBtn.classList.toggle("fav-on",!on); return; }
  const trailerBtn = e.target.closest(".watchTrailerBtn");
  if (trailerBtn) { watchTrailer(+trailerBtn.dataset.save, trailerBtn); return; }
  const movieCard = e.target.closest(".autoTrailerCard");
  if (movieCard && !e.target.closest("button,a,iframe,details,input,select,textarea")) {
    watchTrailer(+movieCard.dataset.save, movieCard); return;
  }
  const lockedBtn = e.target.closest(".premiumTrailerBtn");
  if (lockedBtn) {
    premiumGate("watch").then(ok => {
      if (!ok) return;
      const locked = lockedBtn.closest(".premium-locked");
      if (locked) locked.outerHTML = youtubeEmbedHtml(lockedBtn.dataset.vid, lockedBtn.dataset.title, true);
    });
    return;
  }
  const choiceBtn = e.target.closest(".trailerChoiceBtn");
  if (choiceBtn) {
    premiumGate("watch").then(ok => {
      if (!ok) return;
      const wrap = choiceBtn.closest(".trailerPlayerWrap");
      if (!wrap) return;
      wrap.querySelectorAll(".trailerChoiceBtn").forEach(b => b.classList.toggle("active", b === choiceBtn));
      const locked = wrap.querySelector(".premium-locked");
      if (locked) { locked.outerHTML = youtubeEmbedHtml(choiceBtn.dataset.vid, choiceBtn.dataset.title, true); return; }
      const old = wrap.querySelector(".trailer-embed");
      if (old) old.outerHTML = youtubeEmbedHtml(choiceBtn.dataset.vid, choiceBtn.dataset.title, true)
        .replace(/^<p[^>]*>.*?<\/p>/, "");
    });
    return;
  }
  const cardBtn = e.target.closest(".saveCardBtn");
  if (cardBtn) { saveCardDownload(+cardBtn.dataset.save); return; }
  const urlBtn = e.target.closest(".saveUrlBtn");
  if (urlBtn) {
    const url = urlBtn.dataset.url;
    if (url.startsWith("yobih-video:")) {
      premiumGate("download").then(ok => { if (ok) saveUrlDownload(url); });
      return;
    }
    saveUrlDownload(url);
    return;
  }
});
function saveUrlDownload(url) {
    {
    const ext = (url.split("?")[0].match(/\.([a-z0-9]+)$/i) || [])[1] || "";
    const kind = /\.(mp3|m4a|ogg|wav)$/i.test(url.split("?")[0]) ? "music"
      : /\.(mp4|webm|mov)$/i.test(url.split("?")[0]) ? "movie" : "tool";
    addDownload({ kind, title: decodeURIComponent(url.split("/").pop() || "Yobih Developer download").slice(0, 80),
      url, sourceUrl: url, quality: ext ? ext.toUpperCase() : "Link",
      status: "link", meta: "Yobih Developer link" });
    notice("Saved to Downloads. Open the Downloads tab to play it.");
    }
}
document.addEventListener("keydown", e => {
  if (e.key !== "Enter" && e.key !== " ") return;
  const mc = e.target.closest && e.target.closest(".autoTrailerCard");
  if (mc) { e.preventDefault(); watchTrailer(+mc.dataset.save, mc); return; }
  const cc = e.target.closest && e.target.closest("[data-play-card]");
  if (cc) { e.preventDefault(); cc.click(); }
});
/* Refresh: pull the newest deploy + fresh data, stay on the same tab. */
const refreshBtn = $("#refreshBtn");
if (refreshBtn) refreshBtn.onclick = async () => {
  refreshBtn.classList.add("spinning"); refreshBtn.disabled = true;
  try { sessionStorage.setItem("yobih_tab", currentTab); } catch (e) {}
  notice("Refreshing Yobih Movies…");
  try {
    if ("serviceWorker" in navigator) {
      const reg = await navigator.serviceWorker.getRegistration();
      if (reg) await reg.update();
    }
    if (window.caches) {
      const keys = await caches.keys();
      await Promise.all(keys.filter(k => k.startsWith("yobih-movies-")).map(k => caches.delete(k)));
    }
  } catch (e) { /* offline etc: plain reload below still runs */ }
  location.reload();
};
$("#topSearch").onclick = () => { showTab("tools"); const i = $("#toolSearch"); if (i) i.focus(); };
$("#topBell").onclick = () => showTab("downloads");
/* Persistent Premium banner (index.html, shown every visit): tap opens Premium via crown (premium.js) */
const premiumBanner = $("#premiumBanner");
if (premiumBanner) premiumBanner.onclick = () => { const c = $("#premiumBtn"); if (c) c.click(); };
/* profile opens Premium (premium.js) */
refreshDlBadges();


let startTab = "movies";
try { const t = sessionStorage.getItem("yobih_tab");
  if (t && (TABS[t] || ["classics","freefilms","creators","downloads","tools"].includes(t))) startTab = t;
  sessionStorage.removeItem("yobih_tab"); } catch (e) {}
showTab(startTab);
setTimeout(()=>checkSavedKey(false),4000);
console.log("Yobih Movies Yobih Developer catalog:", CATEGORIES.length, "categories,", TOTAL, "endpoints");

/* ===== PWA: service worker + install prompt ===== */
if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
  // Auto-update: when a new service worker takes control, reload once so the
  // newest deploy shows by itself (no manual refresh / cache clearing).
  const hadController = !!navigator.serviceWorker.controller;
  let swReloaded = false;
  navigator.serviceWorker.addEventListener("controllerchange", () => {
    if (!hadController || swReloaded) return; // first install: no reload loop
    swReloaded = true;
    location.reload();
  });
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("sw.js", { updateViaCache: "none" }).then((reg) => {
      reg.update().catch(() => {});
      document.addEventListener("visibilitychange", () => {
        if (document.visibilityState === "visible") reg.update().catch(() => {});
      });
      setInterval(() => reg.update().catch(() => {}), 60 * 1000);
    }).catch(() => {});
  });
}
(function () {
  const bar = document.getElementById("installBar");
  const btn = document.getElementById("installBtn");
  const close = document.getElementById("installClose");
  if (!bar || !btn) return;
  const standalone = window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone;
  if (standalone || localStorage.getItem("yobih_install_dismissed")) return;
  let deferred = null;
  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    deferred = e;
    bar.classList.remove("hidden");
  });
  btn.onclick = async () => {
    if (deferred) {
      deferred.prompt();
      try { await deferred.userChoice; } catch (e) {}
      deferred = null;
      bar.classList.add("hidden");
    }
  };
  if (close) close.onclick = () => {
    bar.classList.add("hidden");
    localStorage.setItem("yobih_install_dismissed", "1");
  };
  window.addEventListener("appinstalled", () => bar.classList.add("hidden"));
  // iOS Safari: no beforeinstallprompt — show hint
  const isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent);
  if (isIOS) {
    bar.querySelector("span").textContent = "📲 Install as an app: tap Share ⬆️ then “Add to Home Screen”";
    btn.classList.add("hidden");
    bar.classList.remove("hidden");
  }
})();

// Never leave Yobih Movies for YouTube: intercept any YouTube link.
document.addEventListener("click", e => {
  const a = e.target.closest && e.target.closest("a[href]");
  if (!a) return;
  const vid = youtubeIdFrom(a.href);
  if (vid && /youtube\.com|youtu\.be/i.test(a.href)) {
    e.preventDefault(); e.stopPropagation();
    const gated = currentTab === "movies" || currentTab === "tv" ||
      (currentEp && /^\/api\/(movie|tvshow)\//.test(currentEp.path));
    if (gated && !a.dataset.premiumOk) { premiumGate("watch").then(ok => { if (ok) { a.dataset.premiumOk = "1"; a.click(); } }); return; }
    delete a.dataset.premiumOk;
    let modal=document.querySelector("#trailerModal");
    if(!modal){modal=document.createElement("div");modal.id="trailerModal";modal.style.cssText="position:fixed;inset:0;z-index:9999;background:rgba(0,0,0,.92);display:flex;flex-direction:column;align-items:center;justify-content:center;padding:16px";document.body.appendChild(modal);}
    modal.style.display="flex";
    modal.innerHTML=`<div style="width:min(960px,100%)"><div style="display:flex;justify-content:space-between;align-items:center;color:#fff"><h3 style="margin:0 0 10px">Trailer</h3><button type="button" id="trailerClose" style="font-size:22px;background:none;border:0;color:#fff">\u2715</button></div>`+youtubeEmbedHtml(vid,"Trailer",true)+`</div>`;
    modal.querySelector("#trailerClose").onclick=()=>{modal.style.display="none";modal.innerHTML="";};
    modal.onclick=ev=>{if(ev.target===modal){modal.style.display="none";modal.innerHTML="";}};
  }
}, true);
