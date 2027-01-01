export class RequestError extends Error {
 constructor(message:string, public status=400, public retryAfter?:number){super(message)}
}
export const sha256=async(s:string)=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s))),v=>v.toString(16).padStart(2,'0')).join('')
export function json(data:unknown,status=200,extra:Record<string,string>={}){
 return Response.json(data,{status,headers:{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff',...extra}})
}
export function errorResponse(e:unknown){
 if(e instanceof RequestError)return json({error:e.message},e.status,e.retryAfter?{'Retry-After':String(e.retryAfter)}:{})
 console.error('ArenaForge request failed',e instanceof Error?e.name:'unknown')
 return json({error:'Service temporarily unavailable. Please retry or use a local project.'},503)
}
export async function readJSON(req:Request,max=1_600_000){
 const origin=req.headers.get('Origin')
 if(origin&&origin!==new URL(req.url).origin)throw new RequestError('Cross-origin request rejected',403)
 if(req.headers.get('Content-Type')?.split(';')[0].trim().toLowerCase()!=='application/json')throw new RequestError('JSON required',415)
 if(Number(req.headers.get('Content-Length'))>max)throw new RequestError('Request too large',413)
 const reader=req.body?.getReader(),decoder=new TextDecoder('utf-8',{fatal:true})
 if(!reader)throw new RequestError('Request body required')
 let count=0,raw=''
 try{
  while(true){const {done,value}=await reader.read();if(done)break;count+=value.byteLength;if(count>max){await reader.cancel();throw new RequestError('Request too large',413)}raw+=decoder.decode(value,{stream:true})}
  raw+=decoder.decode()
  const data=JSON.parse(raw)
  if(!data||typeof data!=='object'||Array.isArray(data))throw Error('invalid object')
  return data
 }catch(e){if(e instanceof RequestError)throw e;throw new RequestError('Invalid JSON')}
 finally{reader.releaseLock()}
}
const blocked=new Map<string,number>();
export async function rateLimit(db:D1Database,req:Request,bucket:string,limit:number,seconds=60){
 const ip=req.headers.get('CF-Connecting-IP')||'local'
 const now=Math.floor(Date.now()/1000),window=Math.floor(now/seconds)*seconds
 // Salt changes daily, so the rate limit cannot serve as a persistent visitor identifier.
 const identity=await sha256('arenaforge-rate:'+Math.floor(now/86400)+':'+ip)
 const cacheKey=identity+':'+bucket+':'+window;
 const blockedUntil=blocked.get(cacheKey);if(blockedUntil&&blockedUntil>now)throw new RequestError('Too many requests. Try again later.',429,blockedUntil-now);
 if(blocked.size>1000)blocked.clear();
 const row=await db.prepare('INSERT INTO rate_limits(identity,bucket,window,expires,count) VALUES(?,?,?,?,1) ON CONFLICT(identity,bucket,window) DO UPDATE SET count=count+1 RETURNING count').bind(identity,bucket,window,window+seconds+86400).first<{count:number}>()
 if(Math.random()<.02)await db.prepare('DELETE FROM rate_limits WHERE expires < ?').bind(now).run()
 if(!row||row.count>limit){blocked.set(cacheKey,window+seconds);throw new RequestError('Too many requests. Try again later.',429,Math.max(1,window+seconds-now))}
}
export async function studioGuard(db:D1Database,req:Request){
 if(!db)throw new RequestError('Cloud database unavailable',503)
 await rateLimit(db,req,'studio',180)
 const data=await readJSON(req)
 const {op,id,key,rev,body,seat,receipt,inventory}=data
 const allowed=['create','load','watch','save','previous','invite','revoke','event','tickets','book','cancel']
 if(!allowed.includes(op))throw new RequestError('Unknown operation')
 if(op==='create')await rateLimit(db,req,'create',12,3600)
 if(['save','invite','revoke','event','book','cancel'].includes(op))await rateLimit(db,req,'write',60)
 if(op!=='create'&&(typeof id!=='string'||!/^[a-f0-9-]{36}$/i.test(id)))throw new RequestError('Invalid project or event identifier')
 if(!['tickets','book','cancel'].includes(op)&&(typeof key!=='string'||key.length<32||key.length>128))throw new RequestError('Key required',403)
 if(['watch','load','save'].includes(op)&&rev!==undefined&&rev!==null&&(!Number.isSafeInteger(rev)||rev<0))throw new RequestError('Invalid revision')
 if(['create','save'].includes(op)){
  if(!body||typeof body!=='object'||Array.isArray(body)||typeof body.id!=='string'||body.id.length>128||typeof body.name!=='string'||body.name.length>200||typeof body.type!=='string')throw new RequestError('Invalid project')
  if(new TextEncoder().encode(JSON.stringify(body)).byteLength>745000)throw new RequestError('Cloud layouts are limited to 750 KB. Export JSON for larger projects.',413)
 }
 if(['invite','revoke'].includes(op)&&!['editor','viewer'].includes(body))throw new RequestError('Invalid invitation role')
 if(['book','cancel'].includes(op)&&(typeof seat!=='string'||seat.length>80||typeof receipt!=='string'||receipt.length<30||receipt.length>128))throw new RequestError('Invalid seat or receipt')
 if(op==='event'&&inventory!==undefined&&inventory!==null&&(!Array.isArray(inventory)||inventory.length>65000||inventory.some((x:unknown)=>typeof x!=='string'||x.length>80)))throw new RequestError('Invalid seat inventory')
 return data
}
export function secureResponse(request:Request,response:Response){
 const headers=new Headers(response.headers),url=new URL(request.url)
 headers.set('X-Content-Type-Options','nosniff')
 headers.set('Referrer-Policy','no-referrer')
 headers.set('X-Frame-Options','DENY')
 headers.set('Permissions-Policy','camera=(), microphone=(), geolocation=(), payment=()')
 if(url.protocol==='https:')headers.set('Strict-Transport-Security','max-age=31536000')
 if(url.pathname.startsWith('/api/')||url.pathname==='/studio'||url.pathname.startsWith('/admin/'))headers.set('Cache-Control','no-store')
 return new Response(response.body,{status:response.status,statusText:response.statusText,headers})
}
