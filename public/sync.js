export const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b)
export function merge(base,local,remote){
 const combine=(a,b,c,k)=>{
  if(same(b,c)||same(a,c))return b
  if(same(a,b))return c
  if(k==='updated')return Math.max(b,c)
  if(['manual','objects','shapes','removed','hidden'].includes(k)&&[a,b,c].every(Array.isArray)){
   let index=x=>Object.fromEntries(x.map(o=>[typeof o==='string'?o:o.id,o]))
   return Object.values(combine(index(a),index(b),index(c),'entries'))
  }
  if([a,b,c].every(x=>x&&typeof x==='object'&&!Array.isArray(x))){
   let out=Object.create(null)
   for(let key of new Set([...Object.keys(a),...Object.keys(b),...Object.keys(c)])){
    let result=combine(a[key],b[key],c[key],key)
    if(result!==undefined)out[key]=result
   }
   return out
  }
  throw Error('Conflicting changes to '+k)
 }
 return combine(base,local,remote,'project')
}
export async function request(data){
 let r=await fetch('/api/studio',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data),signal:AbortSignal.timeout(18000)})
 let x=await r.json()
 if(!r.ok)throw Object.assign(Error(x.error||'Server unavailable'),{status:r.status})
 return x
}

// Each edited field carries a Lamport clock and a random replica identifier.
// Identity-keyed lists merge by member. An absent value with a newer clock is a tombstone.
const replica=crypto.randomUUID();let sequence=0
const keyed=new Set(['objects','manual','shapes','removed','hidden'])
function entries(doc){
 let values=new Map()
 for(let [key,value] of Object.entries(doc)){
 if(['clock8','updated'].includes(key))continue
 if(key==='architecture'&&value){
 values.set(JSON.stringify([key,'replace']),!!value.replace);values.set(JSON.stringify([key,'reference']),value.reference||null);
 for(let e of value.elements||[]){values.set(JSON.stringify([key,'elements',e.id]),true);for(let [k,v] of Object.entries(e))values.set(JSON.stringify([key,'elements',e.id,k]),v)}
 }else if(keyed.has(key)){
 for(let v of value){
 if(typeof v==='string')values.set(JSON.stringify([key,v]),true)
 else{values.set(JSON.stringify([key,v.id]),true);for(let [k,x] of Object.entries(v))values.set(JSON.stringify([key,v.id,k]),x)}
 }
 }else if(['studio','edits','seatOverrides','stands'].includes(key)){
 for(let [k,v] of Object.entries(value))values.set(JSON.stringify([key,k]),v)
 }else values.set(JSON.stringify([key]),value)
 }
 return values
}
export function stamp(prev,doc){
 let a=entries(prev),b=entries(doc),clock={...prev.clock8},counter=sequence
 for(let t of Object.values(clock))counter=Math.max(counter,parseInt(String(t).slice(0,12))||0)
 sequence=counter+1;let tick=String(sequence).padStart(12,'0')+replica
 for(let k of new Set([...a.keys(),...b.keys()]))if(!same(a.get(k),b.get(k)))clock[k]=tick
 doc.clock8=clock
}
export function reconcile(a,b){
 let x=entries(a),y=entries(b),out={updated:Math.max(a.updated,b.updated),clock8:{}},lists={}
 for(let k of keyed)lists[k]=new Map();let archMembers=new Map();out.architecture={replace:false,reference:null,elements:[]}
 for(let k of ['edits','seatOverrides','studio'])out[k]=Object.create(null)
 out.stands=[]
 let keys=new Set([...x.keys(),...y.keys(),...Object.keys(a.clock8||{}),...Object.keys(b.clock8||{})])
 for(let key of [...keys].sort()){
 let A=a.clock8?.[key]||'',B=b.clock8?.[key]||''
 let v=(A===B?(String(JSON.stringify(x.get(key)))>String(JSON.stringify(y.get(key)))?x:y):A>B?x:y).get(key)
 if(A||B)out.clock8[key]=A>B?A:B
 if(v===undefined)continue
 let [k,id,prop,field]=JSON.parse(key)
 if([k,id,prop,field].some(v=>['__proto__','prototype','constructor'].includes(v)))continue
 if(k==='architecture'){
 if(id==='elements'){if(!archMembers.has(prop))archMembers.set(prop,{});let m=archMembers.get(prop);if(field===undefined)m.alive=true;else (m.fields??={})[field]=v}
 else if(id==='replace'||id==='reference')out.architecture[id]=v
 }else if(keyed.has(k)){
 let m=lists[k];if(!m.has(id))m.set(id,{})
 if(prop===undefined)m.get(id).alive=true;else (m.get(id).fields??={})[prop]=v
 }else if(id===undefined)out[k]=v
 else out[k][id]=v
 }
 for(let k of keyed)out[k]=[...lists[k]].filter(([,v])=>v.alive).map(([id,v])=>v.fields||id)
 out.architecture.elements=[...archMembers].filter(([,v])=>v.alive&&v.fields).map(([id,v])=>({...v.fields,id}));return out
}
