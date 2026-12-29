// Server-side API proxy: the owner's API key lives ONLY in the Vercel
// environment variable YOBIH_API_KEY. Users never see or enter a key.
import { send, fail, body, method } from "../lib/http.js";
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
  const ctrl=new AbortController(); const timer=setTimeout(()=>ctrl.abort(),25000);
  try{
    const r=await fetch(url,{...opts,signal:ctrl.signal});
    const ct=r.headers.get("content-type")||"";
    if(/^(audio|video|image)\//.test(ct)){
      const buf=Buffer.from(await r.arrayBuffer());
      if(buf.length>15*1024*1024) return fail(res,502,"File is too large to fetch here.");
      return send(res,r.ok?200:r.status,{success:r.ok,result:{contentType:ct,base64:buf.toString("base64")}});
    }
    const text=await r.text();
    let data; try{data=JSON.parse(text);}catch{data={success:r.ok,result:text};}
    if(r.status===401||r.status===403) return fail(res,503,"Service key needs renewal by the owner. Please try again later.");
    return send(res,r.status,data);
  }catch(e){
    return fail(res,502,e&&e.name==="AbortError"?"Service took too long. Try again.":"Could not reach the service. Try again.");
  }finally{clearTimeout(timer);}
}
