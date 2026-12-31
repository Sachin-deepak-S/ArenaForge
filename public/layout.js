export const categories=['VIP','Premium','Standard','Upper / floor','Accessible','Blocked','VVIP','Companion','Media','Temporary','Recliner','Luxury suite','Restricted'];
export const palette=['#68bdb6','#b65353','#eb89c0','#72c6e4','#b095e9','#a8ce7b','#f6956b','#f3cd62','#9a6376'];
export function inside([x,z],p){
 let hit=false;for(let i=0,j=p.length-1;i<p.length;j=i++){
 const [a,b]=p[i],[u,v]=p[j];if((b>z)!=(v>z)&&x<(u-a)*(z-b)/(v-b)+a)hit=!hit
 }return hit
}
export const cross=([a,b],[c,d],[e,f])=>(c-a)*(f-b)-(d-b)*(e-a)
export function triangles(points){
 let p=points.slice(),out=[];if(p.reduce((a,v,i)=>a+cross([0,0],v,p[(i+1)%p.length]),0)<0)p.reverse();
 while(p.length>2){let i=p.findIndex((b,i)=>{let a=p[(i+p.length-1)%p.length],c=p[(i+1)%p.length];return cross(a,b,c)>1e-6&&!p.some(q=>q!==a&&q!==b&&q!==c&&cross(a,b,q)>=0&&cross(b,c,q)>=0&&cross(c,a,q)>=0)});
 if(i<0)return [];out.push([p[(i+p.length-1)%p.length],p[i],p[(i+1)%p.length]]);p.splice(i,1)}
 return out
}
export function buildParts(c,add){
 for(let o of c.shapes){if(o.hide)continue;let p=o.points,m=add(o.name,o.color),y=o.y+.08,h=y+o.height,pt=([x,z],h)=>[x,h,z];
 if(o.kind==='Artist path'){for(let i=1;i<p.length;i++)m.line(...p[i-1],...p[i],h,.32);continue}
 for(let [a,b,d] of triangles(p)){m.face(pt(d,h),pt(b,h),pt(a,h));m.face(pt(a,y),pt(b,y),pt(d,y))}
 p.forEach((a,i)=>{let b=p[(i+1)%p.length];m.face(pt(a,y),pt(a,h),pt(b,h),pt(b,y))})
 if(Array.isArray(o.texture)&&o.texture.length===1024){
 let xs=p.map(v=>v[0]),zs=p.map(v=>v[1]),l=Math.min(...xs),r=Math.max(...xs),b=Math.min(...zs),t=Math.max(...zs),w=(r-l)/32,d=(t-b)/32,tiles={};
 for(let i=0;i<1024;i++){let x=l+(i%32+.5)*w,z=b+(Math.floor(i/32)+.5)*d,col=o.texture[i];if(/^#[a-f0-9]{6}$/i.test(col)&&inside([x,z],p))(tiles[col]??=add(o.name+' texture',col)).plane(x,h+.04,z,w,d)}
 }
 if(o.finish&&o.finish!=='Plain'){
 let accent=add(o.name+' finish',o.finish==='Timber'?'#bd8751':o.finish==='LED grid'?'#83f4ea':'#a9b2bd'),xs=p.map(q=>q[0]),zs=p.map(q=>q[1]),x0=Math.min(...xs),x1=Math.max(...xs),z0=Math.min(...zs),z1=Math.max(...zs);
 for(let flip of (o.finish==='LED grid'?[0,1]:[0])){
 let poly=flip?p.map(([x,z])=>[z,x]):p,lo=flip?x0:z0,hi=flip?x1:z1;
 for(let v=lo+.25;v<hi;v+=Math.max((hi-lo)/65,o.finish==='Timber'?.45:1)){
 let hits=[];poly.forEach(([x,z],i)=>{let [X,Z]=poly[(i+1)%poly.length];if((z>v)!==(Z>v))hits.push(x+(v-z)*(X-x)/(Z-z))});hits.sort((a,b)=>a-b);
 for(let i=1;i<hits.length;i+=2){let a=hits[i-1],b=hits[i];if(flip)accent.line(v,a,v,b,h+.02,.055);else accent.line(a,v,b,v,h+.02,.055)}
 }}}
 if(o.kind==='Truss'){let t=add('Truss supports','#9399ab');for(let [x,z] of p)t.box(x,0,z,.19,y,.19)}
 if(o.kind==='LED wall'||o.kind==='LED floor'){let t=add('LED trim','#a7ffeb');p.forEach((a,i)=>t.line(...a,...p[(i+1)%p.length],h+.03,.15))}
 }
}
export function refine(c,data,parts,allowed,inObject){
 let removed=new Set(c.removed),bins=new Map(),ids=new Set(),suppress=0,result=[],conflicts=0;
 const zones=c.shapes.filter(o=>!o.hide&&o.kind!=='Artist path').map(o=>({...o,xs:o.points.map(p=>p[0]),zs:o.points.map(p=>p[1])})).map(o=>({...o,l:Math.min(...o.xs),r:Math.max(...o.xs),b:Math.min(...o.zs),t:Math.max(...o.zs)}))
 function insert(s,manual=false){
 let edit=c.edits[s.id]||{},id=s.id;if(ids.has(id)||removed.has(id)||edit.hide)return;
 let x=Number.isFinite(edit.x)?edit.x:s.x,z=Number.isFinite(edit.z)?edit.z:s.z,y=Number.isFinite(edit.y)?edit.y:s.y;
 let cat=categories.indexOf(c.seatOverrides[id]||s.category);if(cat<0)cat=2;
 let size=Number(edit.size)|| (cat===10?1.35:cat===11?1.65:1),r=.215*size;
 if((!s.tier&&!allowed(c,x,z,parts))||(s.tier&&inObject(c,x,z,y))||zones.some(o=>x>=o.l&&x<=o.r&&z>=o.b&&z<=o.t&&y+1.1>o.y&&y-.25<=o.y+o.height+.1&&inside([x,z],o.points))){if(manual)suppress++;return}
 let a=Math.floor(x),b=Math.floor(z);
 for(let i=a-1;i<=a+1;i++)for(let j=b-1;j<=b+1;j++)for(let p of bins.get(i*10000+j)||[])if(Math.abs(y-p.y)<.35&&Math.hypot(x-p.x,z-p.z)<r+p.r-.001){if(manual)suppress++;conflicts++;return}
 let k=a*10000+b;if(!bins.has(k))bins.set(k,[]);bins.get(k).push({x,y,z,r});ids.add(id);
 result.push({...s,x,y,z,size,rotation:Number.isFinite(edit.angle)?edit.angle*Math.PI/180:s.rotation,seat:Math.trunc(+edit.number)||s.seat,cat,category:categories[cat],blocked:cat===5||cat===12,accessible:cat===4})
 }
 for(let o of c.manual)insert({id:o.id,x:o.x,z:o.z,y:+o.y||.23,tier:+o.tier||0,section:'MANUAL',row:+o.row||1,seat:+o.number||1,rotation:Number.isFinite(o.angle)?o.angle*Math.PI/180:Math.atan2(o.x-(parts[0]?.[0]||0),o.z-(parts[0]?.[1]||0)),category:o.category||'Standard'},true)
 for(let s of data.seats)if(c.edits[s.id])insert(s)
 for(let s of data.seats)if(!c.edits[s.id])insert(s)
 data.seats=result;data.conflicts=conflicts;return suppress
}
