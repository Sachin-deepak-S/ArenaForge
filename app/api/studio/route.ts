import {env} from 'cloudflare:workers'
const hash=async(s:string)=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s))),v=>v.toString(16).padStart(2,'0')).join('')
const send=(data:unknown,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'no-store'}})
const listeners=new Map<string,Set<()=>void>>()
function publish(id:string){for(const wake of listeners.get(id)||[])wake()}
export async function POST(req:Request){
 const db=env.DB!
 const fail=(error:string,status=400)=>send({error},status)
 if(req.headers.get('content-type')!=='application/json')return fail('JSON required')
 const raw=await req.text()
 if(raw.length>1600000)return fail('Use JSON export for this large project',413)
 const {op,id,key,rev,body,seat,receipt,inventory,name}=JSON.parse(raw)
 const sql=(q:string,...a:unknown[])=>db.prepare(q).bind(...a)
 if(['tickets','book','cancel'].includes(op)){
  const event=await sql('SELECT name,inventory FROM events WHERE id=? AND live=1',id).first<any>()
  if(!event)return fail('This event is closed',404)
  const ids=JSON.parse(event.inventory)
  if(op==='tickets')return send({name:event.name,ids,claimed:(await sql('SELECT seat FROM claims WHERE event=?',id).all()).results.map(r=>r.seat)})
  if(!ids.includes(seat)||typeof receipt!=='string'||receipt.length<30)return fail('Invalid seat or receipt')
  const token=await hash(receipt)
  const result=op==='book'?await sql('INSERT OR IGNORE INTO claims SELECT id,?,? FROM events WHERE id=? AND live=1',seat,token,id).run():await sql('DELETE FROM claims WHERE event=? AND seat=? AND receipt=?',id,seat,token).run()
  return result.meta.changes?send({ok:true}):fail('Seat taken or receipt invalid. Refresh availability.',409)
 }
 if(typeof key!=='string'||key.length<32)return fail('Key required',403)
 const digest=await hash(key)
 if(['create','save'].includes(op)&&(!body?.id||typeof body.name!=='string'||new TextEncoder().encode(raw).length>750000))return fail('Cloud layouts are limited to 750 KB. Export JSON for larger projects.',413)
 if(op==='create'){
  const room=crypto.randomUUID()
  await sql('INSERT INTO rooms(id,owner,rev,body,stamp) VALUES(?,?,1,?,?)',room,digest,JSON.stringify(body),Date.now()).run()
  return send({id:room,rev:1})
 }
 const r=await sql('SELECT owner,editor,viewer,rev,stamp FROM rooms WHERE id=?',id).first<any>()
 const role=['owner','editor','viewer'].find(k=>r?.[k]===digest)
 if(!role)return fail('Link invalid or revoked',403)
 if(op==='watch'){
  const encoder=new TextEncoder()
  let stopped=false,finish:()=>void=()=>{}
  const stream=new ReadableStream({
   async start(ctrl){
    const group=listeners.get(id)||new Set<()=>void>()
    listeners.set(id,group)
    let latest=r.rev
    try{
     ctrl.enqueue(encoder.encode('ready\n'))
     for(let n=0;n<12&&!stopped;n++){
      if(latest!==rev){ctrl.enqueue(encoder.encode('change\n'));break}
      await new Promise<void>(resolve=>{
       const timeout=setTimeout(()=>finish(),1700)
       finish=()=>{clearTimeout(timeout);group.delete(finish);resolve()}
       group.add(finish)
      })
      if(stopped||req.signal.aborted)break
      const now=await sql('SELECT rev FROM rooms WHERE id=? AND (owner=? OR editor=? OR viewer=?)',id,digest,digest,digest).first<any>()
      latest=now?.rev
     }
    }finally{group.delete(finish);if(!group.size)listeners.delete(id);if(!stopped)ctrl.close()}
   },
   cancel(){stopped=true;finish()}
  })
  return new Response(stream,{headers:{'Content-Type':'text/plain','Cache-Control':'no-store, no-transform'}})
 }
 if(op==='load'||op==='previous'){
  if(op==='load'&&rev===r.rev)return send({rev,role})
  if(op==='previous'&&role!=='owner')return fail('Owner only',403)
  const row=await sql('SELECT rev,'+(op==='load'?'body':'previous')+' AS doc FROM rooms WHERE id=?',id).first<any>()
  if(!row?.doc)return fail('No previous revision')
  return send({rev:row.rev,role,body:JSON.parse(row.doc)})
 }
 if(op==='save'&&role!=='viewer'){
  const row=await sql('UPDATE rooms SET previous=body,body=?,rev=rev+1,stamp=? WHERE id=? AND rev=? AND (owner=? OR editor=?) RETURNING rev',JSON.stringify(body),Date.now(),id,rev,digest,digest).first()
  if(row)publish(id)
  return row?send(row):fail('Newer revision available',409)
 }
 if(role!=='owner')return fail('Owner access needed',403)
 if(op==='invite'||op==='revoke'){
  const column=body==='editor'?'editor':'viewer',token=op==='invite'?crypto.randomUUID():null
  await sql('UPDATE rooms SET '+column+'=? WHERE id=?',token?await hash(token):null,id).run()
  return send({token})
 }
 if(op==='event'){
  const existing=await sql('SELECT id,name,live FROM events WHERE room=?',id).first()
  if(!existing&&inventory){
   if(!Array.isArray(inventory)||!inventory.length||inventory.length>65000||inventory.some(x=>typeof x!=='string'||x.length>80))return fail('Invalid seat inventory')
   await sql('INSERT OR IGNORE INTO events VALUES(?,?,?,?,1)',crypto.randomUUID(),id,JSON.stringify(inventory),String(name).slice(0,100)).run()
  }
  if(existing&&typeof body==='boolean')await sql('UPDATE events SET live=? WHERE room=?',Number(body),id).run()
  return send({event:await sql('SELECT id,name,live FROM events WHERE room=?',id).first()})
 }
 return fail('Unknown operation')
}
