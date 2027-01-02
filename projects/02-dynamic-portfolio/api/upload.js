import {randomUUID} from "node:crypto";
import {authenticated} from "../lib/auth.js";
import {json,bodyOf,sameOrigin} from "../lib/http.js";
import {upload,ready} from "../lib/storage.js";
export function detect(b){
  if(b.length<12)return null;
  if(b.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10])))return ["png","image/png"];
  if(b[0]===255&&b[1]===216&&b[2]===255)return ["jpg","image/jpeg"];
  if(b.toString("ascii",0,4)==="RIFF"&&b.toString("ascii",8,12)==="WEBP")return ["webp","image/webp"];
  if(b.toString("ascii",0,5)==="%PDF-")return ["pdf","application/pdf"];
  return null;
}
export default async function handler(req,res){
  if(req.method!=="POST")return json(res,405,{error:"Method not allowed."});
  if(!sameOrigin(req)||!authenticated(req))return json(res,403,{error:"Owner sign-in required."});
  try{
    const {base64}=bodyOf(req);
    if(typeof base64!=="string"||base64.length>3900000)return json(res,400,{error:"Maximum upload size is 2.8 MB."});
    const b=Buffer.from(base64,"base64"),detected=detect(b);
    if(b.length>2800000||!detected)return json(res,400,{error:"Use PNG, JPEG, WebP or PDF, up to 2.8 MB."});
    if(!ready())return json(res,503,{error:"Storage is not configured."});
    const path="media/"+randomUUID()+"."+detected[0];await upload(path,b,detected[1]);return json(res,200,{url:"/api/media?id="+encodeURIComponent(path)});
  }catch{return json(res,503,{error:"Upload failed."});}
}
