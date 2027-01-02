import {authenticated} from "../lib/auth.js";
import {json,bodyOf,sameOrigin,method} from "../lib/http.js";
import {readContent,saveContent} from "../lib/storage.js";
import {validate,publicData} from "../lib/model.js";
export default async function handler(req,res){
  const admin=req.query?.admin==="1";
  if(req.method==="GET"){
    if(admin&&!authenticated(req))return json(res,401,{error:"Owner sign-in required."});
    try{const current=await readContent();return json(res,200,admin?current:{data:publicData(current.data)});}catch{return json(res,503,{error:"Portfolio storage is temporarily unavailable."});}
  }
  if(req.method!=="POST")return method(res);
  if(!sameOrigin(req)||!authenticated(req))return json(res,403,{error:"Owner sign-in required."});
  let data,version;
  try{const b=bodyOf(req);data=validate(b.data);version=b.version;if(typeof version!=="string")throw new Error("Version is required.");}catch(e){return json(res,400,{error:e.message});}
  try{const saved=await saveContent(data,version);if(!saved)return json(res,409,{error:"Another session published changes. Export your draft and reload before publishing."});return json(res,200,saved);}catch{return json(res,503,{error:"Cloud save failed. Your draft has not been published."});}
}
