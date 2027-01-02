import {authenticated,seal,unseal,cookie,setCookie,OWNER} from "../lib/auth.js";
import {json,bodyOf,sameOrigin,method} from "../lib/http.js";
const client=()=>process.env.GITHUB_CLIENT_ID;
async function gh(url,params){
  const r=await fetch(url,{method:"POST",headers:{"Accept":"application/json","Content-Type":"application/x-www-form-urlencoded"},body:new URLSearchParams(params),signal:AbortSignal.timeout(12000)});
  if(!r.ok)throw new Error("GitHub sign-in unavailable.");return r.json();
}
export default async function handler(req,res){
  if(req.method==="GET")return json(res,200,{authenticated:authenticated(req)});
  if(req.method!=="POST")return method(res);
  if(!sameOrigin(req))return json(res,403,{error:"Invalid origin."});
  try{
    const {action}=bodyOf(req);
    if(action==="logout"){setCookie(res,"__Host-portfolio_session","",0);setCookie(res,"__Host-portfolio_device","",0);return json(res,200,{ok:true});}
    if(!client()||!process.env.SESSION_SECRET)return json(res,503,{error:"Sign-in is not configured."});
    if(action==="start"){
      const d=await gh("https://github.com/login/device/code",{client_id:client(),scope:""});
      if(!d.device_code||!d.user_code)throw new Error("Could not start GitHub sign-in.");
      const interval=Math.max(5,d.interval||5);
      setCookie(res,"__Host-portfolio_device",seal({type:"device",code:d.device_code,interval,next:Date.now()+interval*1000,exp:Date.now()+d.expires_in*1000}),d.expires_in);
      return json(res,200,{code:d.user_code,verification:"https://github.com/login/device",interval});
    }
    if(action!=="poll")return json(res,400,{error:"Invalid action."});
    const d=unseal(cookie(req,"__Host-portfolio_device"));
    if(!d||d.type!=="device")return json(res,400,{error:"Sign-in expired. Start again."});
    if(Date.now()<d.next)return json(res,200,{pending:true,interval:Math.ceil((d.next-Date.now())/1000)});
    const t=await gh("https://github.com/login/oauth/access_token",{client_id:client(),device_code:d.code,grant_type:"urn:ietf:params:oauth:grant-type:device_code"});
    if(t.error==="authorization_pending"||t.error==="slow_down"){
      const interval=d.interval+(t.error==="slow_down"?5:0);setCookie(res,"__Host-portfolio_device",seal({...d,interval,next:Date.now()+interval*1000}),Math.max(1,Math.ceil((d.exp-Date.now())/1000)));return json(res,200,{pending:true,interval});
    }
    if(!t.access_token){setCookie(res,"__Host-portfolio_device","",0);return json(res,400,{error:"Sign-in was declined or expired. Try again."});}
    const me=await fetch("https://api.github.com/user",{headers:{Authorization:"Bearer "+t.access_token,Accept:"application/vnd.github+json","User-Agent":"Syed-Portfolio-Studio"},signal:AbortSignal.timeout(12000)});
    if(!me.ok)throw new Error("Could not verify GitHub identity.");
    const user=await me.json();setCookie(res,"__Host-portfolio_device","",0);
    if(String(user.id)!==OWNER)return json(res,403,{error:"Only the portfolio owner can edit this site."});
    const age=8*60*60;setCookie(res,"__Host-portfolio_session",seal({type:"session",owner:OWNER,exp:Date.now()+age*1000}),age);return json(res,200,{authenticated:true});
  }catch{return json(res,502,{error:"GitHub sign-in could not be completed. Please try again."});}
}
