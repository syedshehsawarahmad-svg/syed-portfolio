export const sections = {
  skills:["title","description"],
  projects:["title","category","description","tags","image","source","link"],
  education:["title","subtitle","date","description","link"],
  certificates:["title","subtitle","date","description","image","file","link"],
  experience:["title","subtitle","date","description","link"],
  achievements:["title","subtitle","date","description","image","link"],
  links:["title","link"]
};
export const profileKeys=["name","role","tagline","intro","about","location","availability","photo","email","github","linkedin","resume"];
const urlKeys = new Set(["photo","github","linkedin","resume","image","file","source","link"]);
export const mediaPattern = /^media\/[a-f0-9-]{36}\.(png|jpg|webp|pdf)$/;
export function mediaId(url){
  if(typeof url!=="string"||!url.startsWith("/api/media?id="))return null;
  try{const id=decodeURIComponent(url.slice(14));return mediaPattern.test(id)?id:null;}catch{return null;}
}
export function safeUrl(value){
  if(!value)return "";
  if(value==="/images/profile.png")return value;
  if(mediaId(value))return value;
  try{const u=new URL(value);if(u.protocol==="https:" && !u.username && !u.password)return u.href;}catch{}
  throw new Error("Use a valid HTTPS link or upload a file.");
}
function str(v,k){
  if(v==null)return "";
  if(typeof v!=="string")throw new Error("Text fields must contain text.");
  if(v.length> (["description","about","intro"].includes(k)?3000:1500))throw new Error("A field is too long.");
  return urlKeys.has(k)?safeUrl(v.trim()):v.trim();
}
export function validate(data){
  if(!data||typeof data!=="object"||!data.profile||Array.isArray(data.profile))throw new Error("Invalid portfolio.");
  const result={profile:{}};
  for(const k of profileKeys)result.profile[k]=str(data.profile[k],k);
  if(!result.profile.name||!result.profile.role)throw new Error("Name and role are required.");
  if(result.profile.email&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(result.profile.email))throw new Error("Enter a valid email.");
  for(const [key,fields] of Object.entries(sections)){
    if(!Array.isArray(data[key])||data[key].length>100)throw new Error("Invalid "+key+" list (maximum 100).");
    const ids=new Set();
    result[key]=data[key].map(item=>{
      if(!item||typeof item.id!=="string"||!/^[a-zA-Z0-9_-]{1,80}$/.test(item.id)||ids.has(item.id))throw new Error("Invalid or duplicate entry.");
      ids.add(item.id);const row={id:item.id,visible:item.visible!==false};
      for(const k of fields)row[k]=str(item[k],k);
      if(!row.title)throw new Error("Every "+key+" entry needs a title.");
      return row;
    });
  }
  return result;
}
export function publicData(data){
  const out={profile:data.profile};
  for(const k of Object.keys(sections))out[k]=data[k].filter(x=>x.visible!==false);
  return out;
}
export function includesMedia(data,id){
  return JSON.stringify(data).includes(JSON.stringify("/api/media?id="+encodeURIComponent(id)))||JSON.stringify(data).includes(JSON.stringify("/api/media?id="+id));
}
