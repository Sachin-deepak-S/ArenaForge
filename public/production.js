import {solar,insideCone,defaults,populated,study} from './study.js'
import {analyse} from './sight.js'
export const rigs={'Main gantry':[7,3,3],'Corner camera':[1.1,1.6,1.1],'Pitch camera':[1.4,2,1.2],'Jib arm':[1.2,4,7],'Spidercam':[24,1,24],'FOH booth':[7,3,5],'Line array':[1.2,5,1.1]}
export function production(o,box,rail,M,point){
 let {width:w,depth:d,height:h,type:t}=o,black='#17212e',white='#a2b4bf'
 if(t==='FOH booth'){box(0,0,0,w,.4,d);box(0,h*.9,0,w,.1*h,d,black);for(let j of [-1,1])for(let k of [-1,1])box(j*w*.48,0,k*d*.48,.12,h,.12,white)
 box(0,.4,0,w*.85,h*.32,d*.4,black);for(let i=-2;i<=2;i++)box(i*w/6,h*.48,0,w*.145,h*.17,.12,'#63b7de');return}
 if(t==='Line array'){for(let i=0;i<7;i++){box(0,i*h/7,-.07*i,w,h/7*.97,d,black);box(0,i*h/7+.06,d/2-.07*i,w*.85,h*.1,.04,'#495966')}return}
 let z=0
 if(t==='Spidercam'){
 for(let i of [-1,1])for(let j of [-1,1]){
 let a=point(0,h,0),b=point(i*w/2,h,j*d/2);M(black).face(a,b,[b[0],b[1]+.065,b[2]],[a[0],a[1]+.065,a[2]])
 }}
 else if(t==='Main gantry'){box(0,0,0,w,.25,d);rail(0,.25,-d/2,w,1);for(let j of [-1,1])box(j*w*.45,0,0,.12,h,.12,white);box(0,h,0,w,.12,d,black)}
 else if(t==='Jib arm'){box(0,0,0,.25,h,.25,black);box(0,h-.3,0,.22,.22,d,white);z=d*.48}
 else box(0,0,0,.12,h,.12,black)
 box(0,h-.46,z,.67,.45,.78,black);box(0,h-.38,z+.5,.36,.32,.32,white);box(0,h-.35,z+.7,.28,.25,.1,'#244865')
}
export function enrich(c,add,outer,h,seats,meshes){
 const o={...defaults,...c.studio},objects=c.objects.filter(v=>!c.hidden.includes(v.id)),boards=[]
 if(o.logo&&Array.isArray(o.logo)&&o.logo.length===384){
 let ink={},get=k=>ink[k]??=add('Sponsor '+k,k)
 function panel(x,y,z,w,H,a,flat=false){
 let sin=Math.sin(a),cos=Math.cos(a)
 let q=(i,j)=>[x+(i/32-.5)*w*cos+(flat?(j/12-.5)*H*sin:0),y+(flat?0:(.5-j/12)*H),z-(i/32-.5)*w*sin+(flat?(j/12-.5)*H*cos:0)]
 for(let j=0;j<12;j++)for(let i=0;i<32;i++){
 let color=o.logo[j*32+i];if(!/^#[a-f0-9]{6}$/i.test(color))continue
 get(color).face(q(i,j),q(i,j+1),q(i+1,j+1),q(i+1,j))
 }
 boards.push({x,y,z,a,w,H,flat})
 }
 if(o.board==='Centre circle'){
 let radius=Math.min(c.width,c.length)*.12,mat=add('Centre badge','#111c2f')
 for(let i=0;i<48;i++){let p=j=>[radius*Math.sin(j*Math.PI/24),.145,radius*Math.cos(j*Math.PI/24)];mat.face([0,.145,0],p(i),p(i+1))}
 panel(0,.16,0,radius*1.8,radius*.75,0,true)
 }else if(o.board==='Tunnel arches'){
 for(let v of objects.filter(v=>['Entrance','Gateway','Tunnel'].includes(v.type)).slice(0,24)){
 let a=v.rotation*Math.PI/180;panel(v.x+Math.sin(a)*(v.depth/2+.14),v.y+v.height*.86,v.z+Math.cos(a)*(v.depth/2+.14),v.width*.85,v.height*.22,a)}
 }else {
 let fascia=o.board==='Fascia',w=fascia?c.width+6:c.width-2,d=fascia?c.length+6:c.length-2
 for(let i=0;i<16;i++){
 let a=i*Math.PI/8,x=Math.sin(a)*w/2,z=Math.cos(a)*d/2
 if(!['Oval','Circular'].includes(c.shape)){let k=Math.max(Math.abs(Math.cos(a)),Math.abs(Math.sin(a)));x/=k;z/=k}
 panel(x,fascia?Math.max(2,h*.53):.57,z,Math.min(w*.19,9),fascia?1.35:1,Math.atan2(-x,-z))
 }}
 }
 const sources=objects.filter(v=>o.coverage==='Speakers'?['Line array','Speaker','Suspended speakers'].includes(v.type):o.coverage==='Screens'?['Screen','Curved screen','Scoreboard'].includes(v.type):false)
 if(sources.length){
 let cone=add('Coverage guide','#6ddbc7')
 for(let v of sources){
 let from=[v.x,v.y+v.height*.5,v.z]
 let end=(az,el)=>{let a=(v.rotation+az)*Math.PI/180,e=el*Math.PI/180;return [v.x+o.throwM*Math.sin(a)*Math.cos(e),from[1]+o.throwM*Math.sin(e),v.z+o.throwM*Math.cos(a)*Math.cos(e)]}
 function line(a,b){cone.face(a,b,[b[0],b[1]+.08,b[2]],[a[0],a[1]+.08,a[2]])}
 for(let k of [-1,1]){let e=k*o.vertical/2;for(let j=0;j<24;j++)line(end(o.horizontal*(j/24-.5),e),end(o.horizontal*((j+1)/24-.5),e))
 for(let i of [-1,1])line(from,end(i*o.horizontal/2,e))}
 }
 for(let s of seats)s.covered=sources.some(v=>insideCone(s,v,o))
 }
 let glare=0,shaded=0
 if(o.sun){
 let sun=solar(o),roof=meshes.filter(m=>['Roof canopy','Retractable panels','Roof support'].includes(m.name))
 if(sun.y>.01){
 let shadow=add('Roof shadow study','#243947')
 for(let m of roof){
 let p=m.positions
 for(let i=0;i<m.indices.length;i+=3){
 let pts=m.indices.slice(i,i+3).map(n=>{let k=n*3,t=(p[k+1]-.092)/sun.y;return [p[k]-t*sun.x,.092,p[k+2]-t*sun.z]})
 shadow.face(...pts)
 }}
 let rays=analyse({meshes:roof,seats,eye:1.13,solarRay:[sun.x*500,sun.y*500,sun.z*500]})
 seats.forEach((s,i)=>{s.shade=rays[i];if(s.shade)shaded++
 s.glare=!s.shade&&sun.alt<25&&(-Math.sin(s.rotation)*sun.x-Math.cos(s.rotation)*sun.z)>Math.cos(25*Math.PI/180)
 if(s.glare)glare++})
 }}
 let camera=objects.find(v=>v.type==='Main gantry')||objects.find(v=>v.type.includes('camera'))
 let report=[]
 if(camera&&boards.length){
 let p={x:camera.x,y:camera.y+camera.height-.2,z:camera.z,id:'camera'},a=camera.rotation*Math.PI/180
 let check=meshes.filter(m=>m.name!==camera.name&&!m.name.startsWith('Sponsor ')&&m.name!=='Roof shadow study')
 let targets=boards.map(b=>[b.x,b.y,b.z])
 let clear=analyse({meshes:check,seats:[p],eye:0,targets,individual:true})[0]
 report=boards.map((b,i)=>{
 let dx=b.x-p.x,dy=b.y-p.y,dz=b.z-p.z,d=Math.hypot(dx,dy,dz)||1
 let within=(dx*Math.sin(a)+dz*Math.cos(a))/d>Math.cos(Math.PI/4)
 let face=b.flat?-dy/d:-(dx*Math.sin(b.a)+dz*Math.cos(b.a))/d
 return {id:i+1,distance:Math.round(d),visible:!!(clear[i]&&within&&face>0),pixels:clear[i]&&within?Math.round(960*b.w*Math.max(0,face)/d):0}
 })
 }
 return {glare,shaded,boards:boards.length,report}
}
