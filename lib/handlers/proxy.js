// Server-side API proxy: the owner's API key lives ONLY in the Vercel
// environment variable YOBIH_API_KEY. Users never see or enter a key.
// Movies/TV backup: if the main key is missing/rejected or the main
// provider is down, mapped Movies/TV routes fall back to ADEZAPI
// (adezapi.dpdns.org, posters/trailers only) using ADEZ_API_KEY from
// Vercel env only. No ADEZ key set = graceful original error, no crash.
import { send, fail, body, method } from "../http.js";
const BASE = "https://apisite.junex.space";
const ALLOWED = [/^\/api\/[a-z0-9/_-]+$/i, /^\/download\/[a-z0-9/_-]+$/i];
const hits = new Map();
function rateLimited(ip){
  const now=Date.now(), win=60000, max=60;
  const arr=(hits.get(ip)||[]).filter(t=>now-t<win); arr.push(now); hits.set(ip,arr);
  if(hits.size>5000) hits.clear();
  return arr.length>max;
}

/* ---- Extraordinary speed: shared cache for public list data ----
   Movie/TV/sports lists are the same for every visitor, so they are
   cached in memory here AND served via GET with CDN cache headers
   (s-maxage + stale-while-revalidate): repeat visitors get them from
   Vercel's edge in milliseconds instead of waiting ~2.5s on upstream. */
const _cache=new Map(),_inflight=new Map();
function cacheTtl(path){
  if(path==="/api/movie/genres") return 86400;
  if(/^\/api\/movie\/(trending|popular|top-rated|now-playing|upcoming|discover)$/.test(path)) return 1800;
  if(/^\/api\/(movie\/search|tvshow\/(search|schedule))$/.test(path)) return 600;
  if(path==="/api/sports/live") return 30;
  if(/^\/api\/sports\//.test(path)) return 300;
  if(/^\/api\/(search|spotify\/search|shazam\/search)$/.test(path)) return 600;
  if(/^\/api\/download\/youtube\/(mp3|mp4)$/.test(path)) return 1500; // extraction result shared ~25min: repeat taps instant
  return 0;
}
function smallPoster(u){
  return typeof u==="string" ? u.replace("image.tmdb.org/t/p/w500/","image.tmdb.org/t/p/w185/")
    .replace("image.tmdb.org/t/p/w780/","image.tmdb.org/t/p/w342/")
    .replace("image.tmdb.org/t/p/w1280/","image.tmdb.org/t/p/w342/")
    .replace("image.tmdb.org/t/p/original/","image.tmdb.org/t/p/w342/") : u;
}
/* Trim list payloads: cards need id/title/year/poster/rating only. */
function trimData(path,data){
  if(!/^\/api\/(movie|tvshow)\//.test(path)||!data||typeof data!=="object") return data;
  const keep=["id","title","name","year","releaseDate","release_date","first_air_date","poster","image","thumbnail","voteAverage","vote_average","rating","mediaType","overview","summary","show","network","season","episode","time","airdate","premiered","status"];
  const trimItem=it=>{
    if(!it||typeof it!=="object"||Array.isArray(it)) return it;
    const o={};
    for(const k of keep) if(it[k]!=null&&it[k]!=="") o[k]=(k==="overview"||k==="summary")?String(it[k]).slice(0,160):it[k];
    if(o.poster) o.poster=smallPoster(o.poster);
    if(o.image) o.image=smallPoster(o.image);
    if(o.thumbnail) o.thumbnail=smallPoster(o.thumbnail);
    return Object.keys(o).length?o:it;
  };
  if(Array.isArray(data)) return data.map(trimItem);
  const out={...data}; delete out.creator;
  for(const k of ["movies","results","items","data","shows"]) if(Array.isArray(out[k])) out[k]=out[k].map(trimItem);
  return out;
}
function sendCached(res,status,bodyText,ttl){
  res.status(status).setHeader("Content-Type","application/json; charset=utf-8");
  res.setHeader("Cache-Control",ttl?`public, max-age=60, s-maxage=${ttl}, stale-while-revalidate=86400`:"no-store");
  res.end(bodyText);
}
async function fetchUpstream(key,path,clean,method){
  let url=BASE+path; const opts={method:method==="POST"?"POST":"GET",headers:{Authorization:"Bearer "+key}};
  if(opts.method==="POST"){opts.headers["Content-Type"]="application/json";opts.body=JSON.stringify(clean);}
  else {const qs=new URLSearchParams(clean); if([...qs].length) url+="?"+qs;}
  const slow=path==="/api/download/youtube/mp4";
  if(slow){
    /* Use ALL documented Junex video routes in parallel (Dev: tumia api
       zote). Live-tested 2026-12-31: only youtube/mp4 returns a real MP4;
       download/mp4, download/ytmp4, youtube-mp4, youtube-play, youtube
       and youtubedl return the HTML homepage — those are validated out
       (must contain a direct .mp4/downloadUrl), never trusted blindly.
       Adez has no download route (posters/trailers only).
       Root cause of "Player could not start": vercel.json maxDuration
       was 30s while extraction takes 22-43s -> FUNCTION_INVOCATION_
       TIMEOUT 504 at 30.4s live. Raised to 120s; budget here 100s. */
    const routes=["/api/download/youtube/mp4","/api/download/youtube/mp4","/api/download/youtube/mp4",
      "/api/download/mp4","/api/download/ytmp4","/api/youtube-mp4","/api/youtube-play","/api/youtube","/api/youtubedl"];
    const delays=[0,6000,14000,0,0,0,0,0,0];
    const ctrls=[];
    const attempt=(route,delay)=>new Promise((resolve,reject)=>{
      setTimeout(async()=>{
        const ctrl=new AbortController(); ctrls.push(ctrl);
        const timer=setTimeout(()=>ctrl.abort(),90000);
        try{
          const u=BASE+route+"?"+new URLSearchParams(clean);
          const r=await fetch(u,{headers:{Authorization:"Bearer "+key},signal:ctrl.signal});
          const text=await r.text();
          let data; try{data=JSON.parse(text);}catch{data=null;}
          const str=JSON.stringify(data||{});
          const hasMp4=data&&data.success!==false&&(/\.mp4(\?|"|\\u0026)/i.test(str)||/"downloadUrl"\s*:/.test(str));
          if(r.ok&&hasMp4) resolve(new Response(text,{status:200,headers:{"Content-Type":"application/json"}}));
          else reject(new Error(route+" "+r.status));
        }catch(e){ reject(e); }
        finally{ clearTimeout(timer); }
      },delay);
    });
    try{
      const winner=await Promise.any(routes.map((r,i)=>attempt(r,delays[i])));
      ctrls.forEach(c=>{try{c.abort();}catch{}});
      return winner;
    }catch(e){
      return new Response(JSON.stringify({success:false,error:"Video extraction failed on all routes. Try again."}),
        {status:502,headers:{"Content-Type":"application/json"}});
    }
  }
  let r=null,lastErr=null;
  for(let attempt=0;attempt<2;attempt++){
    const ctrl=new AbortController(); const timer=setTimeout(()=>ctrl.abort(),15000);
    try{ r=await fetch(url,{...opts,signal:ctrl.signal}); }
    catch(e){ lastErr=e; }
    finally{clearTimeout(timer);}
    if(r&&![502,503,504].includes(r.status)) break;
    if(attempt===0) await new Promise(x=>setTimeout(x,500));
  }
  if(!r) throw lastErr||new Error("upstream");
  return r;
}
async function cachedList(key,path,clean){
  const ttl=cacheTtl(path), ck=path+"|"+JSON.stringify(clean);
  const hit=_cache.get(ck);
  if(hit&&Date.now()-hit.t<ttl*1000) return {body:hit.body,ttl};
  if(_inflight.has(ck)){
    if(hit) return {body:hit.body,ttl};
    return {body:await _inflight.get(ck),ttl};
  }
  const job=(async()=>{
    const r=await fetchUpstream(key,path,clean,"GET");
    const text=await r.text();
    let data; try{data=JSON.parse(text);}catch{data={success:r.ok,result:text};}
    if(r.status===401||r.status===403) throw Object.assign(new Error("key"),{status:503});
    if(!r.ok||data.success===false) throw Object.assign(new Error("upstream "+r.status),{status:r.ok?502:r.status});
    const bodyText=JSON.stringify(trimData(path,data));
    _cache.set(ck,{t:Date.now(),body:bodyText});
    if(_cache.size>300) _cache.delete(_cache.keys().next().value);
    return bodyText;
  })().finally(()=>_inflight.delete(ck));
  _inflight.set(ck,job);
  if(hit){ job.catch(()=>{}); return {body:hit.body,ttl}; }
  return {body:await job,ttl};
}


/* ---- ADEZAPI Movies/TV backup (docs routes harvested 2026-12-31) ----
   GET /api/v1/movies/trending|popular|top-rated|upcoming|now-playing
   GET /api/v1/series/trending|popular|top-rated|airing-today
   GET /api/v1/search?q=  GET /api/v1/movies/{id}  /api/v1/series/{id}
   GET /api/v1/movies/{id}/trailers  GET /api/v1/tv/schedule?country=KE
   Auth: X-API-Key header, 1 token per successful request (1000 free),
   so fallback results are cached to protect the token balance. */
const ADEZ_BASE="https://adezapi.dpdns.org";
const _adezCache=new Map();
function adezRoute(path,clean){
  const list={"/api/movie/trending":"/api/v1/movies/trending","/api/movie/popular":"/api/v1/movies/popular",
    "/api/movie/top-rated":"/api/v1/movies/top-rated","/api/movie/upcoming":"/api/v1/movies/upcoming",
    "/api/movie/now-playing":"/api/v1/movies/now-playing"};
  if(list[path]) return {url:list[path],kind:"movie"};
  if(path==="/api/movie/search"&&clean.q) return {url:"/api/v1/search?q="+encodeURIComponent(clean.q),kind:"movie",filter:"movie"};
  if(path==="/api/tvshow/search"&&clean.q) return {url:"/api/v1/search?q="+encodeURIComponent(clean.q),kind:"tv",filter:"series"};
  if(path==="/api/tvshow/schedule") return {url:"/api/v1/tv/schedule?country="+encodeURIComponent(clean.country||"KE"),kind:"tv",raw:true};
  const id=String(clean.id||"");
  if(/^\d+$/.test(id)){
    if(path==="/api/movie/info") return {url:"/api/v1/movies/"+id,kind:"movie",detail:true};
    if(path==="/api/tvshow/info") return {url:"/api/v1/series/"+id,kind:"tv",detail:true};
    if(path==="/api/movie/trailer") return {url:"/api/v1/movies/"+id+"/trailers",kind:"movie",detail:true};
  }
  return null;
}
function adezNormalize(data,route){
  if(!data||typeof data!=="object") return null;
  if(route.raw) return {success:true,source:"backup",result:data};
  const items=Array.isArray(data.results)?data.results:(Array.isArray(data)?data:null);
  if(items){
    let rows=items.filter(x=>x&&typeof x==="object");
    if(route.filter) rows=rows.filter(x=>!x.type||x.type===route.filter);
    const results=rows.map(x=>({id:x.id,title:x.title||x.name||"",name:x.name||x.title||"",
      year:x.year||"",poster:smallPoster(x.poster||x.image||""),rating:x.rating!=null?x.rating:x.voteAverage,
      voteAverage:x.voteAverage!=null?x.voteAverage:x.rating,overview:String(x.overview||"").slice(0,160),
      mediaType:(x.type==="series"||x.type==="tv"||route.kind==="tv")?"tv":"movie",type:x.type||route.kind}));
    return {success:true,source:"backup",page:data.page||1,results};
  }
  if(route.detail) return {success:true,source:"backup",result:data,...data};
  return null;
}
/* Returns a JSON body string, or null when no backup is available
   (no ADEZ_API_KEY, unmapped route, or backup also failed). */
async function adezFallback(path,clean){
  const key=process.env.ADEZ_API_KEY||"";
  if(!key) return null;
  const route=adezRoute(path,clean||{});
  if(!route) return null;
  const ck="adez|"+route.url+"|"+(route.filter||"");
  const hit=_adezCache.get(ck);
  if(hit&&Date.now()-hit.t<1800000) return hit.body;
  const ctrl=new AbortController(); const timer=setTimeout(()=>ctrl.abort(),15000);
  try{
    const r=await fetch(ADEZ_BASE+route.url,{headers:{"X-API-Key":key},signal:ctrl.signal});
    if(!r.ok) return null;
    const data=await r.json().catch(()=>null);
    const norm=adezNormalize(data,route);
    if(!norm) return null;
    if(Array.isArray(norm.results)&&!norm.results.length&&route.filter) return null;
    const bodyText=JSON.stringify(norm);
    _adezCache.set(ck,{t:Date.now(),body:bodyText});
    if(_adezCache.size>200) _adezCache.delete(_adezCache.keys().next().value);
    return bodyText;
  }catch(e){ return null; }
  finally{ clearTimeout(timer); }
}

/* ---- BERA API: movie/TV search, stream, play, download ----
   Docs: beratech.loc.cc/movies. Key lives only in Vercel env BERA_API_KEY.
   GET ?bera=search&q=...            GET ?bera=detail&subjectId=...
   GET ?bera=stream|play|download&type=movie&id=550
   GET ?bera=stream|play|download&type=tv&id=119051&s=1&e=1   (&quality=360|480|720) */
const BERA_BASE="https://api.beratech.loc.cc";
const CHUNK=4*1024*1024; // playback is served in pieces so no request outlives the function limit
async function bera(req,res){
  const key=process.env.BERA_API_KEY||"";
  if(!key) return fail(res,503,"Service is being set up by the owner. Please try again later.");
  const one=k=>String([].concat(req.query[k]??"")[0]);
  const action=one("bera"), type=one("type")||"movie", id=one("id"), s=one("s"), e=one("e"), quality=one("quality");
  const isMedia=action==="play"||action==="download";
  let path;
  if(action==="search"&&one("q")) path="/api/movies/search?q="+encodeURIComponent(one("q").slice(0,200));
  else if(action==="detail"&&/^\d+$/.test(one("subjectId"))) path="/api/movies/detail?subjectId="+one("subjectId");
  else if((isMedia||action==="stream")&&/^\d+$/.test(id)){
    if(type==="tv"&&/^\d+$/.test(s)&&/^[1-9]\d*$/.test(e)) path=`/api/movies/${action}/tv/${id}/${s}/${e}`;
    else if(type==="movie") path=action==="play"?`/api/movies/play/${id}`:`/api/movies/${action}/movie/${id}`;
    if(path&&/^(360|480|720)$/.test(quality)) path+="?quality="+quality;
  }
  if(!path) return fail(res,400,"That tool is not available.");

  const range=req.headers.range;
  const ip=String(req.headers["x-forwarded-for"]||"unknown").split(",")[0].trim();
  if(!isMedia&&rateLimited(ip)) return fail(res,429,"Too many requests. Wait a moment, then try again.");

  const headers={"x-api-key":key,"User-Agent":"YobihMovies/1.0"};
  if(isMedia&&range){
    const m=/^bytes=(\d+)-(\d*)$/.exec(range);
    if(m&&action==="play"){
      const start=+m[1], end=Math.min(m[2]?+m[2]:Infinity,start+CHUNK-1);
      headers.Range=`bytes=${start}-${end}`;
    } else headers.Range=range;
  }
  const ctrl=new AbortController();
  const timer=setTimeout(()=>ctrl.abort(),30000); // time limit for the first reply only
  res.on?.("close",()=>ctrl.abort());
  try{
    let url=BERA_BASE+path, r=await fetch(url,{headers,redirect:"manual",signal:ctrl.signal});
    for(let hop=0;hop<3&&r.status>=300&&r.status<400&&r.headers.get("location");hop++){
      const next=new URL(r.headers.get("location"),url);
      /* Send the browser straight to an outside file host, but only if the URL does not carry our key */
      if(isMedia&&next.origin!==BERA_BASE&&!next.href.includes(key)){
        res.setHeader("Cache-Control","no-store"); res.setHeader("Location",next.href);
        return res.status(302).end();
      }
      const h=next.origin===BERA_BASE?headers:{...headers};
      if(next.origin!==BERA_BASE) delete h["x-api-key"];
      url=next.href; r=await fetch(url,{headers:h,redirect:"manual",signal:ctrl.signal});
    }
    const ct=r.headers.get("content-type")||"";
    if(!isMedia){
      const text=(await r.text()).split(key).join("");
      if(r.status===401||r.status===403) return fail(res,503,"Service key needs renewal by the owner. Please try again later.");
      res.status(r.status).setHeader("Content-Type","application/json; charset=utf-8");
      res.setHeader("Cache-Control","no-store");
      return res.end(text);
    }
    if(!r.ok||/json|text\/html/.test(ct)) return fail(res,502,"This video is not available right now.");
    clearTimeout(timer);
    res.status(r.status);
    res.setHeader("Content-Type",ct||"video/mp4");
    for(const h of ["content-length","content-range","accept-ranges","content-disposition"]){
      const v=r.headers.get(h); if(v) res.setHeader(h,v);
    }
    res.setHeader("Cache-Control","no-store");
    const reader=r.body.getReader();
    for(;;){
      const {done,value}=await reader.read(); if(done) break;
      if(!res.write(Buffer.from(value))) await new Promise(ok=>{res.once("drain",ok);res.once("close",ok);});
    }
    return res.end();
  }catch(err){
    if(!res.headersSent) return fail(res,502,"Could not reach the service. Try again.");
    try{res.end();}catch{}
  }finally{ clearTimeout(timer); }
}

export default async function handler(req,res){
  if(req.method==="GET" && req.query && req.query.bera) return bera(req,res);
  if(req.method==="GET" && req.query && String(req.query.stream)==="1"){
    const key=process.env.YOBIH_API_KEY||"";
    if(!key) return fail(res,503,"Service is being set up by the owner. Please try again later.");
    const path=String(req.query.p||req.query.path||""), target=String(req.query.url||"");
    const isFile=/^\/files\/[\w-]+\.mp4$/i.test(path);
    if(path.includes("..")||path.includes("?")||(!isFile&&!ALLOWED.some(r=>r.test(path)))||(!isFile&&!/^https?:\/\//.test(target)))
      return fail(res,400,"That tool is not available.");
    try{
      const headers={Authorization:"Bearer "+key};
      if(req.headers.range) headers.Range=req.headers.range;
      const r=await fetch(isFile?BASE+path:BASE+path+"?url="+encodeURIComponent(target),{headers});
      const ct=r.headers.get("content-type")||"";
      if(!r.ok||!/^(audio|video|application\/octet-stream)/.test(ct))
        return fail(res,502,"Audio not available for this song.");
      res.status(r.status);
      res.setHeader("Content-Type",ct);
      for(const h of ["content-length","content-range","accept-ranges"]){
        const v=r.headers.get(h); if(v) res.setHeader(h,v);
      }
      res.setHeader("Cache-Control","no-store");
      const reader=r.body.getReader();
      for(;;){ const {done,value}=await reader.read(); if(done) break; res.write(Buffer.from(value)); }
      return res.end();
    }catch(e){ if(!res.headersSent) return fail(res,502,"Could not reach the service. Try again."); try{res.end();}catch{} return; }
  }
  /* GET ?p=/api/movie/trending — CDN-cacheable public lists */
  if(req.method==="GET" && req.query && req.query.p){
    const key=process.env.YOBIH_API_KEY||"";
    const path=String(req.query.p||"");
    if(!cacheTtl(path)||path.includes("..")||path.includes("?")||!ALLOWED.some(r=>r.test(path)))
      return fail(res,400,"That tool is not available.");
    const clean={};
    for(const [k,v] of Object.entries(req.query)){
      if(["p","path","route","stream","url"].includes(k)||/api_?key|authorization|token/i.test(k)) continue;
      if(v!==""&&v!=null) clean[k]=String(Array.isArray(v)?v[0]:v).slice(0,2000);
    }
    if(!key){
      const fb=await adezFallback(path,clean);
      if(fb) return sendCached(res,200,fb,cacheTtl(path)||600);
      return fail(res,503,"Service is being set up by the owner. Please try again later.");
    }
    try{
      const {body:bodyText,ttl}=await cachedList(key,path,clean);
      return sendCached(res,200,bodyText,ttl);
    }catch(e){
      const fb=await adezFallback(path,clean);
      if(fb) return sendCached(res,200,fb,cacheTtl(path)||600);
      return fail(res,e.status===503?503:502,e.status===503?"Service key needs renewal by the owner. Please try again later.":"Could not reach the service. Try again.");
    }
  }
  if(!method(req,res,["POST"])) return;
  const key=process.env.YOBIH_API_KEY||"";
  const ip=String(req.headers["x-forwarded-for"]||req.socket?.remoteAddress||"unknown").split(",")[0].trim();
  if(rateLimited(ip)) return fail(res,429,"Too many requests. Wait a moment, then try again.");
  const {path,params={},method:m="GET"}=body(req);
  if(typeof path!=="string"||path.includes("..")||path.includes("?")||!ALLOWED.some(r=>r.test(path)))
    return fail(res,400,"That tool is not available.");
  const clean={};
  for(const [k,v] of Object.entries(params||{})){
    if(/api_?key|authorization|token/i.test(k)) continue;
    if(v!==""&&v!=null) clean[k]=String(v).slice(0,2000);
  }
  if(!key){
    const fb=await adezFallback(path,clean);
    if(fb) return sendCached(res,200,fb,cacheTtl(path)||600);
    return fail(res,503,"Service is being set up by the owner. Please try again later.");
  }
  if(cacheTtl(path)&&m!=="POST"){
    try{
      const {body:bodyText,ttl}=await cachedList(key,path,clean);
      return sendCached(res,200,bodyText,ttl);
    }catch(e){
      const fb=await adezFallback(path,clean);
      if(fb) return sendCached(res,200,fb,cacheTtl(path)||600);
      return fail(res,e.status===503?503:502,e.status===503?"Service key needs renewal by the owner. Please try again later.":"Could not reach the service. Try again.");
    }
  }
  let r=null,lastErr=null;
  try{ r=await fetchUpstream(key,path,clean,m); }catch(e){ lastErr=e; }
  try{
    if(!r) throw lastErr||new Error("upstream");
    const ct=r.headers.get("content-type")||"";
    if(/^(audio|video|image)\//.test(ct)){
      const declared=+r.headers.get("content-length")||0;
      if(declared>4*1024*1024) return fail(res,502,"File is too large to fetch here. Use Play (streaming) instead.");
      const buf=Buffer.from(await r.arrayBuffer());
      if(buf.length>4*1024*1024) return fail(res,502,"File is too large to fetch here. Use Play (streaming) instead.");
      return send(res,r.ok?200:r.status,{success:r.ok,result:{contentType:ct,base64:buf.toString("base64")}});
    }
    const text=await r.text();
    let data; try{data=JSON.parse(text);}catch{data={success:r.ok,result:text};}
    if(r.status===401||r.status===403||r.status>=500||(data&&data.success===false)){
      const fb=await adezFallback(path,clean);
      if(fb) return sendCached(res,200,fb,600);
      if(r.status===401||r.status===403) return fail(res,503,"Service key needs renewal by the owner. Please try again later.");
    }
    return send(res,r.status,trimData(path,data));
  }catch(e){
    const fb=await adezFallback(path,clean).catch(()=>null);
    if(fb) return sendCached(res,200,fb,600);
    return fail(res,502,e&&e.name==="AbortError"?"Service took too long. Try again.":"Could not reach the service. Try again.");
  }
}
