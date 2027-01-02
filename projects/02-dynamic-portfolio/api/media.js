import {authenticated} from "../lib/auth.js";
import {json} from "../lib/http.js";
import {mediaPattern,includesMedia,publicData} from "../lib/model.js";
import {readContent,readBlob} from "../lib/storage.js";
export default async function handler(req,res){
  if(req.method!=="GET")return json(res,405,{error:"Method not allowed."});
  const id=req.query?.id;
  if(typeof id!=="string"||!mediaPattern.test(id))return json(res,404,{error:"Not found."});
  try{
    if(!authenticated(req)){const content=await readContent();if(!includesMedia(publicData(content.data),id))return json(res,404,{error:"Not found."});}
    const blob=await readBlob(id);
    if(!blob||blob.statusCode!==200)return json(res,404,{error:"Not found."});
    const ext=id.split(".").pop();res.setHeader("Content-Type",{"png":"image/png","jpg":"image/jpeg","webp":"image/webp","pdf":"application/pdf"}[ext]);res.setHeader("Cache-Control","private, no-store");res.setHeader("X-Content-Type-Options","nosniff");if(ext==="pdf")res.setHeader("Content-Disposition",'attachment; filename="document.pdf"');
    return res.status(200).send(Buffer.from(await new Response(blob.stream).arrayBuffer()));
  }catch{return json(res,503,{error:"Media unavailable."});}
}
