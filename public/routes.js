export function cleanPaths(list){
 return (Array.isArray(list)?list:[]).filter(r=>Array.isArray(r?.points)&&r.points.length>=2&&r.points.length<=64&&r.points.every(p=>Array.isArray(p)&&(p.length===2||p.length===3)&&p.every(x=>Number.isFinite(x)&&Math.abs(x)<=600))).slice(0,24).map(r=>({name:String(r.name||'Exit').slice(0,65),width:Math.max(1,Math.min(15,+r.width||4)),points:r.points.map(([x,z,y])=>y?[x,z,Math.min(80,Math.max(0,y))]:[x,z]),cut:!!r.cut&&!r.points.some(p=>p[2]),stairs:!!r.stairs,color:/^#[a-f0-9]{6}$/i.test(r.color)?r.color:'#62e2bd'}))
}
export function segments(routes){
 return routes.flatMap(r=>r.points.slice(1).map(([X,Z],i)=>{
 let [x,z]=r.points[i],dx=X-x,dz=Z-z,length=Math.hypot(dx,dz)||.001
 let y=r.points[i][2]||0,Y=r.points[i+1][2]||0
 return {x,z,X,Z,dx,dz,length,y,Y,travel:Math.hypot(length,Y-y),r,distance(a,b){
 let t=Math.min(1,Math.max(0,((a-x)*dx+(b-z)*dz)/(length*length)))
 return Math.hypot(a-x-t*dx,b-z-t*dz)
 }}
 }))
}
export function carve(routes){
 const list=segments(routes.filter(r=>r.cut))
 if(!list.length)return null
 const cells=new Map()
 for(let s of list){
 for(let i=0;i<=Math.ceil(s.length/6);i++){
 const t=i/Math.ceil(s.length/6),a=Math.floor((s.x+s.dx*t)/12),b=Math.floor((s.z+s.dz*t)/12)
 for(let x=a-1;x<=a+1;x++)for(let z=b-1;z<=b+1;z++){
 let k=x*1000+z;if(!cells.has(k))cells.set(k,new Set());cells.get(k).add(s)
 }
 }}
 return (x,y,z,pad=0)=>{
 if(y>2.65)return false
 for(let s of cells.get(Math.floor(x/12)*1000+Math.floor(z/12))||[])if(s.distance(x,z)<s.r.width/2+pad)return true
 return false
 }
}
export function buildRoutes(routes,add,meshes,cut){
 if(cut)for(let mesh of meshes){
 if(!['Seating terraces','Risers','Aisles','Exterior shell','Concourse edges'].includes(mesh.name))continue
 let old=mesh.indices,p=mesh.positions;mesh.indices=[]
 for(let i=0;i<old.length;i+=3){
 let a=old[i]*3,b=old[i+1]*3,c=old[i+2]*3
 let hit=false
 for(let u=0;u<=4&&!hit;u++)for(let v=0;v<=4-u;v++){
 let at=k=>(p[a+k]*u+p[b+k]*v+p[c+k]*(4-u-v))/4
 if(cut(at(0),at(1),at(2),.1)){hit=true;break}
 }
 if(!hit)mesh.indices.push(old[i],old[i+1],old[i+2])
 }}
 for(let r of routes){
 let paving=add('Path · '+r.name,'#667680'),paint=add('Direction · '+r.name,r.color),w=r.width
 for(let {x,z,X,Z,dx,dz,length,y,Y} of segments([r])){
 let a=Math.atan2(dx,dz),sn=Math.sin(a),cs=Math.cos(a)
 if(y||Y){
 let steps=r.stairs?Math.min(120,Math.max(1,Math.ceil(Math.abs(Y-y)/.18))):1
 for(let j=0;j<steps;j++){
 let start=j/steps,end=(j+1)/steps
 let q=(t,u,h)=>[x+t*dx+cs*u,h+.11,z+t*dz-sn*u]
 let l=y+(Y-y)*start,h=y+(Y-y)*end,H=r.stairs?l:h
 paving.face(q(start,-w/2,l),q(end,-w/2,H),q(end,w/2,H),q(start,w/2,l))
 if(r.stairs)paving.face(q(end,-w/2,l),q(end,w/2,l),q(end,w/2,h),q(end,-w/2,h))
 for(let side of [-1,1]){
 let u=side*w/2,v=u-side*.1
 paint.face(q(start,u,l+.02),q(end,u,H+.02),q(end,v,H+.02),q(start,v,l+.02))
 }
 }
 continue
 }
 paving.box((x+X)/2,-.08,(z+Z)/2,w,.19,length,a)
 for(let sign of [-1,1]){let u=sign*(w/2-.12);paint.line(x+cs*u,z-sn*u,X+cs*u,Z-sn*u,.13,.11)}
 let n=Math.max(1,Math.floor(length/5))
 for(let i=0;i<n;i++){
 let t=(i+.5)/n,A=x+t*dx,B=z+t*dz,h=Math.min(.8,w*.28,length*.32)
 for(let sign of [-1,1])paint.line(A+sn*h*.5,B+cs*h*.5,A-sn*h*.5+sign*cs*h*.7,B-cs*h*.5-sign*sn*h*.7,.14,.16)
 }
 }
 for(let [x,z,y=0] of r.points)for(let i=0;i<20;i++){
 let q=j=>[x+w*.5*Math.cos(j*Math.PI/10),y+.111,z+w*.5*Math.sin(j*Math.PI/10)]
 paving.face([x,y+.111,z],q(i+1),q(i))
 }
 }
}
