// amodb Pro+ Streaming (legal free/public-domain/CC films) server proxy.
// Key lives ONLY in Vercel env var AMODB_KEY. Users never see/enter it.
// Server enforces Kenya-or-worldwide + commercial_use on every list/search,
// and re-checks the licence block before any stream link leaves the server.
import { send, fail, body, method } from "../http.js";
const BASE = "https://api.amodb.dev";
const ALLOWED = [/^\/3\/free\/movie$/, /^\/3\/free\/search\/movie$/, /^\/3\/free\/stats$/, /^\/3\/movie\/\d+\/streams$/, /^\/3\/movie\/\d+\/license$/];
// Only documented list/search params may pass; licence filters are forced below.
const PARAMS = new Set(["query","page","sort_by","with_genres","without_genres","primary_release_year","year","with_original_language","vote_average.gte","language"]);
const hits = new Map();
function rateLimited(ip){const now=Date.now(),win=60000,max=60;const a=(hits.get(ip)||[]).filter(t=>now-t<win);a.push(now);hits.set(ip,a);if(hits.size>5000)hits.clear();return a.length>max;}
export function licenceOkForKenya(lic){
  return !!(lic && lic.free === true && lic.commercial_use === true &&
    (lic.worldwide === true || (Array.isArray(lic.countries) && lic.countries.includes("KE"))));
}
export function playableStreams(streams){
  return (Array.isArray(streams) ? streams : []).filter(s =>
    s && typeof s.url === "string" && s.url.startsWith("https://") &&
    ["mp4","webm","ogg","hls"].includes(s.type) &&
    (!s.headers || Object.keys(s.headers).length === 0));
}
export default async function handler(req,res){
  if(!method(req,res,["POST"])) return;
  const key = process.env.AMODB_KEY || "";
  if(!key) return send(res,503,{success:false,code:"AMODB_NOT_CONFIGURED",error:"Free Films is coming soon — the owner is setting it up. Classics still play in full."});
  const ip = String(req.headers["x-forwarded-for"]||req.socket?.remoteAddress||"unknown").split(",")[0].trim();
  if(rateLimited(ip)) return fail(res,429,"Too many requests. Wait a moment, then try again.");
  const {path,params={}} = body(req);
  if(typeof path!=="string"||!ALLOWED.some(r=>r.test(path))) return fail(res,400,"That film service is not available.");
  const clean = {};
  for(const [k,v] of Object.entries(params||{})){
    if(!PARAMS.has(k)) continue;
    if(v!==""&&v!=null) clean[k]=String(v).slice(0,300);
  }
  if(path==="/3/free/movie"||path==="/3/free/search/movie"){
    // country=KE returns films free in Kenya OR worldwide (amodb docs).
    clean.country="KE"; clean.commercial_use="true"; clean.with_copy="true";
    if(!clean.page) clean.page="1";
  }
  const qs = new URLSearchParams(clean);
  const url = BASE+path+([...qs].length?"?"+qs:"");
  const ctrl = new AbortController(); const timer = setTimeout(()=>ctrl.abort(),25000);
  try{
    const r = await fetch(url,{headers:{Authorization:"Bearer "+key},signal:ctrl.signal});
    const text = await r.text(); let data; try{data=JSON.parse(text);}catch{data={success:r.ok,result:text};}
    if(r.status===401) return send(res,503,{success:false,code:"AMODB_KEY_INVALID",error:"Free Films key needs renewal by the owner. Classics still play in full."});
    if(r.status===402) return send(res,503,{success:false,code:"AMODB_EXPIRED",error:"Free Films plan has ended — the owner is renewing it. Classics still play in full."});
    if(r.status===403) return send(res,503,{success:false,code:"AMODB_PLAN",error:"Free Films playback needs the Pro+ Streaming plan. The owner is sorting it out."});
    if(r.status===429) return send(res,429,{success:false,code:"AMODB_RATE",error:"Free Films is busy. Wait a moment, then try again."});
    if(r.ok && (path==="/3/free/movie"||path==="/3/free/search/movie") && Array.isArray(data.results)){
      // Defence in depth: never list a film whose licence block fails Kenya/commercial.
      data.results = data.results.filter(x=>licenceOkForKenya(x&&x.license));
    }
    if(r.ok && /\/streams$/.test(path)){
      if(!licenceOkForKenya(data.license)){
        return send(res,200,{success:true,id:data.id,streams:[],pending:false,blocked:"licence",
          error:"This film is not licensed for commercial showing in Kenya."});
      }
      data.streams = playableStreams(data.streams);
      data.total = data.streams.length;
    }
    return send(res,r.status,data);
  }catch(e){
    return fail(res,502,e&&e.name==="AbortError"?"Free Films took too long. Try again.":"Could not reach Free Films. Try again.");
  }finally{clearTimeout(timer);}
}

// Direct download to device storage. Re-checks the licence at download time,
// then streams the file through this same-origin route with an attachment
// filename, so browsers save it and the Android app's DownloadManager puts
// it in the phone Downloads folder. Range requests are forwarded so a big
// film can resume. HLS is stream-only (segments, not one file) and provider
// copies are excluded — only Commons/Archive copies whose licence permits it.
export function downloadableStreams(streams){
  return playableStreams(streams).filter(s =>
    s.type !== "hls" &&
    (s.source_type === "wikimedia_commons" || s.source_type === "internet_archive" || !!s.license));
}
function streamRank(s){
  const q = parseInt(s.quality) || 9999;
  const typeScore = {mp4:0,webm:1,ogg:2}[s.type] ?? 9;
  return typeScore*100000 + (q<=720 ? q : 1000+q);
}
export function downloadFilename(title, year, stream){
  const base = String(title||"Yobih Movies film").replace(/[^\w\- ]+/g,"").trim().replace(/\s+/g," ") || "Yobih Movies film";
  const ext = stream && ["mp4","webm","ogg"].includes(stream.type) ? stream.type : "mp4";
  return base + (year ? " ("+String(year).slice(0,4)+")" : "") + " - Yobih Movies." + ext;
}
export async function downloadHandler(req,res){
  if(!method(req,res,["GET","HEAD"])) return;
  const key = process.env.AMODB_KEY || "";
  if(!key) return fail(res,503,"Free Films is coming soon — the owner is setting it up. Classics still play in full.");
  const ip = String(req.headers["x-forwarded-for"]||req.socket?.remoteAddress||"unknown").split(",")[0].trim();
  if(rateLimited(ip)) return fail(res,429,"Too many requests. Wait a moment, then try again.");
  let q = req.query || {};
  if(!q.id){ try{ q = Object.fromEntries(new URL(req.url,"http://x").searchParams); }catch{} }
  const id = String(q.id||"");
  if(!/^\d+$/.test(id)) return fail(res,400,"That film is not available.");
  const ctrl = new AbortController(); const timer = setTimeout(()=>ctrl.abort(),25000);
  let file;
  try{
    const r = await fetch(BASE+"/3/movie/"+id+"/streams",{headers:{Authorization:"Bearer "+key},signal:ctrl.signal});
    if(r.status===401||r.status===402||r.status===403) return fail(res,503,"Free Films needs the owner's Pro+ Streaming plan. Classics still play in full.");
    if(!r.ok) return fail(res,502,"Could not reach Free Films. Try again.");
    const data = await r.json().catch(()=>({}));
    if(!licenceOkForKenya(data.license)) return fail(res,403,"This film is not licensed for commercial showing in Kenya, so it cannot be downloaded here.");
    if(data.pending) return fail(res,409,"Stream links are being checked — try the download again in a minute.");
    file = downloadableStreams(data.streams).sort((a,b)=>streamRank(a)-streamRank(b))[0];
    if(!file){
      const anyHls = playableStreams(data.streams).some(s=>s.type==="hls");
      return fail(res,409,anyHls
        ? "This copy is HLS streaming only — it plays in full here but is not one downloadable file."
        : "No downloadable copy for this film right now. It still plays in full here.");
    }
  }catch(e){
    return fail(res,502,"Could not reach Free Films. Try again.");
  }finally{clearTimeout(timer);}
  const filename = downloadFilename(q.title, q.year, file);
  const headers = {};
  if(req.headers.range) headers.Range = req.headers.range;
  let upstream;
  try{
    upstream = await fetch(file.url,{method:req.method==="HEAD"?"HEAD":"GET",headers,redirect:"follow"});
  }catch(e){ return fail(res,502,"The film file could not be reached. Try again."); }
  if(!upstream.ok && upstream.status!==206) return fail(res,502,"The film file could not be reached. Try again.");
  res.status(upstream.status===206?206:200);
  res.setHeader("Content-Type", upstream.headers.get("content-type") || ("video/"+file.type));
  res.setHeader("Content-Disposition", 'attachment; filename="'+filename.replace(/"/g,"")+'"; filename*=UTF-8\'\''+encodeURIComponent(filename));
  res.setHeader("Cache-Control","no-store");
  for(const h of ["content-length","content-range","accept-ranges","etag","last-modified"]){
    const v = upstream.headers.get(h); if(v) res.setHeader(h,v);
  }
  if(req.method==="HEAD" || !upstream.body) return res.end();
  const reader = upstream.body.getReader();
  let closed = false;
  req.on && req.on("close",()=>{closed=true; reader.cancel().catch(()=>{});});
  try{
    for(;;){
      const {done,value} = await reader.read();
      if(done||closed) break;
      if(!res.write(Buffer.from(value))){
        await new Promise(resolve=>res.once("drain",resolve));
      }
    }
  }catch(e){ /* client paused/cancelled — DownloadManager resumes with Range */ }
  try{ res.end(); }catch{}
}
