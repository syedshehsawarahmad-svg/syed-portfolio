import {get,put} from "@vercel/blob";
import {randomUUID} from "node:crypto";
import {seed} from "./seed.js";
import {validate} from "./model.js";
const current="portfolio/content.json";
export const ready=()=>Boolean(process.env.BLOB_READ_WRITE_TOKEN || (process.env.BLOB_STORE_ID && process.env.VERCEL_OIDC_TOKEN));
export async function readBlob(path){return get(path,{access:"private",useCache:false});}
export async function readContent(){
  if(!ready())return {version:"initial",data:validate(seed),configured:false};
  const blob=await readBlob(current);
  if(!blob||blob.statusCode===404)return {version:"initial",data:validate(seed),configured:true};
  if(blob.statusCode!==200)throw new Error("Storage read failed.");
  const saved=await new Response(blob.stream).json();return {version:saved.version,data:validate(saved.data),configured:true};
}
export async function saveContent(data,version){
  const before=await readContent();if(!before.configured)throw new Error("Storage not configured.");
  if(before.version!==version)return null;
  const next={version:randomUUID(),data};
  await put(current,JSON.stringify(next),{access:"private",contentType:"application/json",addRandomSuffix:false,allowOverwrite:true});
  return next;
}
export async function upload(path,buf,type){return put(path,buf,{access:"private",contentType:type,addRandomSuffix:false});}
