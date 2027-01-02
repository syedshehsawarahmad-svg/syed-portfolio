import {createHash,randomBytes,createCipheriv,createDecipheriv} from "node:crypto";
export const OWNER="230307586";
const key=()=>{if(!process.env.SESSION_SECRET||process.env.SESSION_SECRET.length<32)throw new Error("Session configuration missing.");return createHash("sha256").update(process.env.SESSION_SECRET).digest();};
export function seal(value){const iv=randomBytes(12),cipher=createCipheriv("aes-256-gcm",key(),iv);return Buffer.concat([iv,cipher.update(JSON.stringify(value)),cipher.final(),cipher.getAuthTag()]).toString("base64url");}
export function unseal(raw){try{let b=Buffer.from(raw||"","base64url");const c=createDecipheriv("aes-256-gcm",key(),b.subarray(0,12));c.setAuthTag(b.subarray(-16));const x=JSON.parse(Buffer.concat([c.update(b.subarray(12,-16)),c.final()]));return x.exp>Date.now()?x:null;}catch{return null;}}
export function cookie(req,name){return (req.headers.cookie||"").split(";").map(x=>x.trim()).find(x=>x.startsWith(name+"="))?.slice(name.length+1);}
export function authenticated(req){const s=unseal(cookie(req,"__Host-portfolio_session"));return s?.type==="session"&&s.owner===OWNER;}
export function setCookie(res,name,value,age){const values=res.getHeader("Set-Cookie")||[];res.setHeader("Set-Cookie",[...(Array.isArray(values)?values:[values]),name+"="+value+"; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age="+age]);}
