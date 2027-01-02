export function json(res,status,body){res.setHeader("Cache-Control","no-store");return res.status(status).json(body);}
export function bodyOf(req){if(typeof req.body==="string")return JSON.parse(req.body);return req.body||{};}
export function sameOrigin(req){try {return new URL(req.headers.origin).host===req.headers.host && new URL(req.headers.origin).protocol==="https:";}catch{return false;}}
export function method(res){res.setHeader("Allow","GET, POST");return json(res,405,{error:"Method not allowed."});}
