// Server-side API proxy: the owner's API key lives ONLY in the Vercel
// environment variable YOBIH_API_KEY. Users never see or enter a key.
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
export default async function handler(req,res){
  // GET ?stream=1&p=/download/yta&url=... streams audio bytes straight
  // through (no base64, no size cap) so long songs/mixes can play.
  if(req.method==="GET" && req.query && String(req.query.stream)==="1"){
    const key=process.env.YOBIH_API_KEY||"";
    if(!key) return fail(res,503,"Service is being set up by the owner. Please try again later.");
    const path=String(req.query.p||req.query.path||""), target=String(req.query.url||"");
    /* Resolved video files stream through here so no outside source shows */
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
  if(!method(req,res,["POST"])) return;
  const key=process.env.YOBIH_API_KEY||"";
  if(!key) return fail(res,503,"Service is being set up by the owner. Please try again later.");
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
  let url=BASE+path; const opts={method:m==="POST"?"POST":"GET",headers:{Authorization:"Bearer "+key}};
  if(opts.method==="POST"){opts.headers["Content-Type"]="application/json";opts.body=JSON.stringify(clean);}
  else {const qs=new URLSearchParams(clean); if([...qs].length) url+="?"+qs;}
  let r=null,lastErr=null;
  /* Video extraction can take ~20s: one long attempt, no retry doubling */
  const slow=path==="/api/download/youtube/mp4";
  for(let attempt=0;attempt<(slow?1:2);attempt++){
   const ctrl=new AbortController(); const timer=setTimeout(()=>ctrl.abort(),slow?50000:15000);
   try{ r=await fetch(url,{...opts,signal:ctrl.signal}); }
   catch(e){ lastErr=e; }
   finally{clearTimeout(timer);}
   if(r&&![502,503,504].includes(r.status)) break;
   if(attempt===0) await new Promise(x=>setTimeout(x,700));
  }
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
    if(r.status===401||r.status===403) return fail(res,503,"Service key needs renewal by the owner. Please try again later.");
    return send(res,r.status,data);
  }catch(e){
    return fail(res,502,e&&e.name==="AbortError"?"Service took too long. Try again.":"Could not reach the service. Try again.");
  }
}
