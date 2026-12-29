import { getSession } from "../../lib/auth.js";
import { send, fail, method, handleError } from "../../lib/http.js";
// Admin-only: is YOBIH_API_KEY set and still accepted? Never returns the key.
export default async function handler(req,res){
  if(!method(req,res,["GET"])) return;
  try{
    const admin=await getSession(req,true);
    if(!admin) return fail(res,401,"Admin login required.");
    const key=process.env.YOBIH_API_KEY||"";
    if(!key) return send(res,200,{ok:true,set:false,message:"YOBIH_API_KEY is not set in Vercel. Add it in Settings > Environment Variables, then Redeploy."});
    let status=0,msg="";
    try{
      const r=await fetch("https://apisite.junex.space/api/tools/uuid",{headers:{Authorization:"Bearer "+key}});
      status=r.status; const t=await r.text();
      try{const d=JSON.parse(t); msg=d.error||d.message||"";}catch{}
      const ok=r.ok&&!/api.?key|unauthor/i.test(msg);
      return send(res,200,{ok:true,set:true,last4:key.slice(-4),working:ok,status,
        message:ok?"Key is set and working.":(status===401||status===403?"Key was rejected — it may have expired. Update YOBIH_API_KEY in Vercel, then Redeploy.":"Key is set but the test failed (HTTP "+status+"). "+msg)});
    }catch(e){ return send(res,200,{ok:true,set:true,last4:key.slice(-4),working:false,status:0,message:"Could not reach the service to test the key. Try again."}); }
  }catch(err){handleError(res,err);}
}
