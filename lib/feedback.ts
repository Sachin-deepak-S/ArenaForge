import {errorResponse,json,readJSON,rateLimit,sha256,RequestError} from './security'
export async function feedbackAPI(req:Request,env:Cloudflare.Env){
 try{
  const db=env.DB
  if(!db)throw new RequestError('Feedback service unavailable',503)
  if(req.method==='POST'){
   await rateLimit(db,req,'feedback',6,3600)
   const data=await readJSON(req,16000)
   const {category,rating,subject,message,email,website}=data
   if(website)throw new RequestError('Invalid submission')
   if(!['review','bug','feature','contact','privacy'].includes(category))throw new RequestError('Choose a category')
   if(typeof subject!=='string'||subject.trim().length<3||subject.length>120||typeof message!=='string'||message.trim().length<10||message.length>4000)throw new RequestError('Enter a subject (3–120 characters) and message (10–4000 characters).')
   if(rating!==null&&rating!==undefined&&(!Number.isInteger(rating)||rating<1||rating>5))throw new RequestError('Invalid rating')
   if(email!==undefined&&email!==null&&(typeof email!=='string'||email.length>254||(email!==''&&!/^\S+@[^\s@]+\.[^\s@]+$/.test(email))))throw new RequestError('Invalid email')
   const id=crypto.randomUUID()
   await db.prepare('INSERT INTO feedback(id,category,rating,subject,message,email,created_at) VALUES(?,?,?,?,?,?,?)').bind(id,category,rating??null,subject.trim(),message.trim(),email?.trim()||null,Date.now()).run()
   return json({id,message:'Thank you. Your feedback has been saved.'},201)
  }
  if(!['GET','PATCH','DELETE'].includes(req.method))return json({error:'Method not allowed'},405,{'Allow':'GET, POST, PATCH, DELETE'})
  await rateLimit(db,req,'feedback-admin',30)
  const secret=env.FEEDBACK_ADMIN_TOKEN,provided=req.headers.get('Authorization')||''
  if(!secret||secret.length<32)return json({error:'Admin access is not configured.'},503)
  const expected=await sha256('Bearer '+secret),actual=await sha256(provided)
  let difference=0;for(let i=0;i<expected.length;i++)difference|=expected.charCodeAt(i)^actual.charCodeAt(i)
  if(difference)return json({error:'Unauthorized'},401,{'WWW-Authenticate':'Bearer'})
  if(req.method==='GET'){
   const url=new URL(req.url),offset=Math.min(100000,Math.max(0,Number(url.searchParams.get('offset'))||0))
   const result=await db.prepare('SELECT id,category,rating,subject,message,email,status,created_at FROM feedback ORDER BY created_at DESC LIMIT 50 OFFSET ?').bind(Math.floor(offset)).all()
   return json({items:result.results,offset})
  }
  const {id,status}=await readJSON(req,2000)
  if(typeof id!=='string'||!/^[a-f0-9-]{36}$/i.test(id))throw new RequestError('Invalid feedback ID')
  if(req.method==='DELETE'){
   const result=await db.prepare('DELETE FROM feedback WHERE id=?').bind(id).run()
   return json({ok:!!result.meta.changes})
  }
  if(!['new','reviewed','resolved'].includes(status))throw new RequestError('Invalid status')
  const result=await db.prepare('UPDATE feedback SET status=? WHERE id=?').bind(status,id).run()
  return json({ok:!!result.meta.changes})
 }catch(e){return errorResponse(e)}
}
