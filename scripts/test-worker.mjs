import {Miniflare} from 'miniflare'
import {readFileSync,readdirSync} from 'node:fs'
import assert from 'node:assert/strict'
import {resolve} from 'node:path'
import {randomUUID} from 'node:crypto'
import {validateCAD} from '../public/file-validation.js'
const secret='local-integration-only-'+randomUUID()
const rootDir=resolve('dist/server');const files=readdirSync(rootDir,{recursive:true}).filter(f=>/\.(m?js)$/.test(f)&&f!=='index.js');const modules=['index.js',...files].map(f=>({type:'ESModule',path:resolve(rootDir,f)}));
const mf=new Miniflare({name:'arenaforge-test',modules,modulesRoot:rootDir,compatibilityDate:'2026-05-15',compatibilityFlags:['nodejs_compat'],d1Databases:{DB:'arenaforge-v11-test'},bindings:{FEEDBACK_ADMIN_TOKEN:secret},assets:{directory:'dist/client',binding:'ASSETS',routerConfig:{has_user_worker:true},assetConfig:{html_handling:'none'}}})
try{
 const db=await mf.getD1Database('DB')
 for(const file of readdirSync('drizzle').filter(f=>f.endsWith('.sql')).sort()){
  const stmts=readFileSync('drizzle/'+file,'utf8').replace(/-->.*/g,'').split(';').map(s=>s.trim()).filter(Boolean)
  for(const sql of stmts)await db.prepare(sql).run()
 }
 const root='http://localhost'
 const fetch=(p,o)=>mf.dispatchFetch(root+p,o)
 const expect=async(p,status,opts)=>{const response=await fetch(p,opts);assert.equal(response.status,status,p+' '+await response.clone().text().then(s=>s.slice(0,200)));return response}
 for(const path of ['/','/features','/docs','/about','/contact','/privacy','/terms','/feedback','/admin/feedback','/studio','/robots.txt','/sitemap.xml','/launch.css','/launch.js','/venue-preview.webp','/app.js','/cad-worker.js','/cad-samples/demo.pdf','/cad-samples/demo.dwg','/cad-samples/demo.ifc'])await expect(path,200)
 const page=await expect('/',200);assert((await page.text()).includes('Every venue starts'));assert.equal(page.headers.get('x-frame-options'),'DENY')
 const missing=await expect('/does-not-exist',404);assert((await missing.text()).includes('This route doesn'))
 const studio=await expect('/studio',200);assert.equal(studio.headers.get('x-robots-tag'),'noindex, nofollow');assert.equal(studio.headers.get('cache-control'),'no-store')
 const verification=await expect('/google52a4ef179d6a5cea.html',200);assert.equal(await verification.text(),readFileSync('public/google52a4ef179d6a5cea.html','utf8'))
 const tls=await mf.dispatchFetch('https://arenaforge-studio.example/');assert.equal(tls.headers.get('strict-transport-security'),'max-age=31536000')
 const redirect=await mf.dispatchFetch('http://arenaforge-studio.example.workers.dev/',{redirect:'manual'});assert.equal(redirect.status,308);assert(redirect.headers.get('location').startsWith('https:'))
 console.log('PASS crawlable pages, custom 404, exact verification file, editor, assets and security headers')
 const post=(path,data,ip='203.0.113.10',extra={})=>({method:'POST',headers:{'Content-Type':'application/json','CF-Connecting-IP':ip,...extra},body:JSON.stringify(data)})
 const api=async(data,status=200)=>{const r=await expect('/api/studio',status,post('/api/studio',data));return r.json()}
 const key=randomUUID(),body={id:randomUUID(),name:'Integration venue',type:'Football',capacity:1000}
 const {id,rev}=await api({op:'create',key,body});assert.equal(rev,1)
 await api({op:'load',id,key:randomUUID()},403)
 const view=await api({op:'invite',id,key,body:'viewer'}),edit=await api({op:'invite',id,key,body:'editor'})
 assert.equal((await api({op:'load',id,key:view.token})).role,'viewer')
 await api({op:'save',id,key:view.token,rev:1,body},403)
 const body2={...body,name:'Revised venue'}
 assert.equal((await api({op:'save',id,key:edit.token,rev:1,body:body2})).rev,2)
 await api({op:'save',id,key:edit.token,rev:1,body},409)
 assert.equal((await api({op:'previous',id,key})).body.name,body.name)
 await api({op:'previous',id,key:edit.token},403)
 await api({op:'revoke',id,key,body:'viewer'});await api({op:'load',id,key:view.token},403)
 const event=(await api({op:'event',id,key,name:'Event',inventory:['A1','A2']})).event
 const receipt=randomUUID();await api({op:'book',id:event.id,seat:'A1',receipt});await api({op:'book',id:event.id,seat:'A1',receipt:randomUUID()},409)
 assert.deepEqual((await api({op:'tickets',id:event.id})).claimed,['A1'])
 await api({op:'cancel',id:event.id,seat:'A1',receipt});assert.deepEqual((await api({op:'tickets',id:event.id})).claimed,[])
 await expect('/api/studio',403,post('/api/studio',{op:'load',id,key},'203.0.113.10',{Origin:'https://not-arena.example'}))
 await expect('/api/studio',400,{method:'POST',headers:{'Content-Type':'application/json'},body:'{broken'})
 await expect('/api/studio',413,post('/api/studio',{op:'create',key,body:{...body,payload:'X'.repeat(750001)}}))
 const stored=await db.prepare('SELECT owner FROM rooms WHERE id=?').bind(id).first();assert.notEqual(stored.owner,key);assert.equal(stored.owner.length,64)
 console.log('PASS D1 room authorization, hashed keys, editors, read-only viewers, revoke, revisions, events, reservations, input validation and same-origin protection')
 const feedback={category:'bug',subject:'Integration bug report',message:'A reproducible browser report',rating:4,email:'test@example.invalid',website:''}
 await expect('/api/feedback',401)
 await expect('/api/feedback',400,post('/api/feedback',{...feedback,email:'bad'},'203.0.113.11'))
 const created=await (await expect('/api/feedback',201,post('/api/feedback',feedback,'203.0.113.11'))).json()
 const headers={Authorization:'Bearer '+secret}
 const inbox=await (await expect('/api/feedback',200,{headers})).json();assert(inbox.items.some(x=>x.id===created.id&&x.subject===feedback.subject))
 await expect('/api/feedback',200,{method:'PATCH',headers:{...headers,'Content-Type':'application/json'},body:JSON.stringify({id:created.id,status:'resolved'})})
 assert.equal((await db.prepare('SELECT status FROM feedback WHERE id=?').bind(created.id).first()).status,'resolved')
 await expect('/api/feedback',200,{method:'DELETE',headers:{...headers,'Content-Type':'application/json'},body:JSON.stringify({id:created.id})})
 assert.equal(await db.prepare('SELECT id FROM feedback WHERE id=?').bind(created.id).first(),null)
 // Independently verify persistent atomic rate limiting using the same source IP.
 const prior=await db.prepare("SELECT SUM(count) as n FROM rate_limits WHERE bucket='feedback'").first()
 for(let i=Number(prior.n||0);i<6;i++)await expect('/api/feedback',201,post('/api/feedback',feedback,'203.0.113.11'))
 const throttled=await expect('/api/feedback',429,post('/api/feedback',feedback,'203.0.113.11'));assert(throttled.headers.has('retry-after'))
 console.log('PASS private feedback storage, authenticated review/update/delete, persistent rate limiting')
 for(const ext of ['pdf','dwg','dxf','ifc']){const bytes=readFileSync('public/cad-samples/demo.'+ext);assert.equal(validateCAD('test.'+ext,bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength)),ext)}
 assert.throws(()=>validateCAD('broken.dwg',new TextEncoder().encode('malware').buffer))
 assert.throws(()=>validateCAD('empty.pdf',new ArrayBuffer(0)))
 console.log('PASS CAD signature and size checks')
}finally{await mf.dispose()}
