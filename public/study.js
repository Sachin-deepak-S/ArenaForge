import {segments} from './routes.js'
const rad=Math.PI/180,wrap=a=>(a%360+540)%360-180
export const defaults={date:new Date().toISOString().slice(0,10),hour:16,lat:13.08,lon:80.27,zone:5.5,north:0,weather:'Clear',sun:false,density:0,home:'#3079bf',away:'#db5966',tifo:'',target:90,head:120,aisle:1.2,boundary:3,budget:80,speed:1.1,rate:1,people:500,minWidth:1.2,slope:8.33,throwM:45,horizontal:90,vertical:55,coverage:'Off',panel:2,profile:'Custom',board:'Perimeter',protection:'Event floor'}
export function solar(o){
 const dt=new Date(o.date+'T00:00:00Z'),day=(dt-Date.UTC(dt.getUTCFullYear(),0,1))/86400000+1
 const g=2*Math.PI/(new Date(dt.getUTCFullYear(),1,29).getDate()===29?366:365)*(day-1+(o.hour-12)/24)
 const c=Math.cos,s=Math.sin,eq=229.18*(.000075+.001868*c(g)-.032077*s(g)-.014615*c(2*g)-.040849*s(2*g))
 const decl=.006918-.399912*c(g)+.070257*s(g)-.006758*c(2*g)+.000907*s(2*g)-.002697*c(3*g)+.00148*s(3*g)
 const h=(o.hour*15+eq/4+o.lon-o.zone*15-180)*rad,p=o.lat*rad
 const y=s(p)*s(decl)+c(p)*c(decl)*c(h),east=-c(decl)*s(h),north=c(p)*s(decl)-s(p)*c(decl)*c(h)
 let az=(Math.atan2(east,north)/rad+360)%360,a=(az-o.north)*rad
 return {alt:Math.asin(y)/rad,az,x:Math.sin(a)*Math.hypot(east,north),y,z:-Math.cos(a)*Math.hypot(east,north)}
}
export function rowKey(s){return [s.tier,s.section,s.row].join('/')}
export function cvalues(model,eye=1.13){
 let map=new Map(),out=new Map(),c=model.config
 for(let s of model.seats){
 let k=rowKey(s);if(!map.has(k))map.set(k,[]);map.get(k).push(s)
 }
 for(let s of model.seats){
 let [x,y,z]=model.stageTarget
 if(c.stage==='None'){
 let w=c.width*.41,l=c.length*.41
 if(c.type==='Football'||c.type==='Athletics'){w=Math.min(c.width*.89,68)/2;l=Math.min(c.length*.9,105)/2}
 if(c.type==='Cricket'){let f=Math.hypot(s.x/(c.width/2-3),s.z/(c.length/2-3));x=s.x/(f||1);z=s.z/(f||1)}
 else {x=Math.min(w,Math.max(-w,s.x));z=Math.min(l,Math.max(-l,s.z))}
 y=.07
 }
 let dx=x-s.x,dz=z-s.z,D=Math.hypot(dx,dz),best=Infinity,value=null,front=null
 let rows=s.tier?[map.get([s.tier,s.section,s.row-1].join('/'))]:[map.get('0/'+s.section+'/'+(s.row-1)),map.get('0/'+s.section+'/'+(s.row+1))]
 for(let row of rows)for(let f of row||[]){
 if(f.blocked)continue
 let X=f.x-s.x,Z=f.z-s.z,t=(X*dx+Z*dz)/(D*D),side=Math.abs(X*dz-Z*dx)/D
 if(!(t>0&&t<1)||side>Math.max(.35,c.spacing*.6)||side>=best)continue
 best=side;front=f.id;value=Math.round(1000*(s.y+eye+(y-s.y-eye)*t-f.y-eye))
 }
 out.set(s.id,{value,front})
 }
 return out
}
export function study(model,o){
 const c=model.config,objects=c.objects.filter(v=>!c.hidden.includes(v.id)),seats=model.seats
 const companions=seats.filter(s=>s.category==='Companion'&&!s.blocked),accessible=seats.filter(s=>s.accessible&&!s.blocked),used=new Set(),missing=[]
 for(let s of accessible){
 let p=companions.find(v=>!used.has(v.id)&&rowKey(s)===rowKey(v)&&Math.abs(s.y-v.y)<.02&&Math.hypot(s.x-v.x,s.z-v.z)<=Math.max(c.spacing*1.6,.95))
 if(p)used.add(p.id);else missing.push(s.id)
 }
 let parking=objects.filter(v=>v.type==='Parking bay'),lifts=objects.filter(v=>v.type==='Lift')
 let routes=c.routes.map(r=>{
 let list=segments([r]),length=list.reduce((a,s)=>a+s.travel,0),width=r.width,issues=[]
 for(let s of list){
 for(let v of objects){
 if(s.distance(v.x,v.z)>Math.max(v.depth,v.width)*.5)continue
 if(['Gateway','Entrance','Tunnel','Ramp','Staircase','Lift'].includes(v.type))width=Math.min(width,v.width*(['Gateway','Entrance','Tunnel'].includes(v.type)?.84:1))
 if(v.type==='Staircase')issues.push('stair intersection')
 }
 if(s.y!==s.Y){
 let lift=lifts.some(v=>Math.hypot(v.x-s.x,v.z-s.z)<v.width/2&&Math.hypot(v.x-s.X,v.z-s.Z)<v.width/2&&v.y<=Math.min(s.y,s.Y)&&v.y+v.height>=Math.max(s.y,s.Y))
 if(!lift&&(r.stairs||100*Math.abs(s.y-s.Y)/s.length>o.slope))issues.push(r.stairs?'steps':'steep segment')
 }}
 let ends=[r.points[0],r.points.at(-1)],near=(p,v)=>Math.hypot(p[0]-v.x,p[1]-v.z)<Math.max(2,r.width/2)
 let linked=ends.some((p,i)=>parking.some(v=>near(p,v))&&[...accessible,...companions].some(v=>near(ends[1-i],v)&&Math.abs((ends[1-i][2]||0)-v.y+.23)<.25))
 if(!linked)issues.push('parking or seating endpoint missing')
 if(width<o.minWidth)issues.push('narrow')
 return {name:r.name,length,width,issues:[...new Set(issues)],walk:length/o.speed,queue:o.people/(o.rate*width)}
 })
 let w=c.width,l=c.length,area=w*l
 if(c.shape==='Oval')area*=Math.PI/4
 if(c.shape==='Circular')area=Math.PI*Math.max(w,l)**2/4
 let margin=c.type==='Football'?Math.min((w-Math.min(w*.89,68))/2,(l-Math.min(l*.9,105))/2):c.type==='Cricket'?3:null
 return {missing,routes,area,margin}
}
export function insideCone(s,v,o){
 let dx=s.x-v.x,dz=s.z-v.z,dy=s.y+1.13-v.y-v.height*.5
 return Math.hypot(dx,dy,dz)<=o.throwM&&Math.abs(wrap(Math.atan2(dx,dz)/rad-v.rotation))<=o.horizontal/2&&Math.abs(Math.atan2(dy,Math.hypot(dx,dz))/rad)<=o.vertical/2
}
export function populated(s,density){let n=2166136261;for(let k of s.id)n=Math.imul(n^k.charCodeAt(0),16777619);return !s.blocked&&(n>>>0)%100<density}
