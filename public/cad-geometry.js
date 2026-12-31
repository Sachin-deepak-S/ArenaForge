// Compact, serializable, locally decoded geometry. Quantization is per component.
const cap=(v,a,b)=>Math.max(a,Math.min(b,v));
const num=(v,d,a,b)=>Number.isFinite(+v)?cap(+v,a,b):d;
const b64=a=>{let out='';for(let i=0;i<a.length;i+=16384)out+=String.fromCharCode(...a.subarray(i,i+16384));return btoa(out)};
const un64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
export const CAD_UNITS={auto:1,metres:1,millimetres:.001,centimetres:.01,inches:.0254,feet:.3048};
export const DWG_UNITS={1:.0254,2:.3048,4:.001,5:.01,6:1,7:1000,8:2.54e-8,9:2.54e-5,10:.9144,14:.1};
export const MAX_TRIANGLES=160000,MAX_PARTS=1200,MAX_BYTES=5700000;
export function packPart({id,name,type,color,positions,indices}){
 if(positions.length<9||indices.length<3||positions.length%3||indices.length%3)throw Error('Invalid triangulated component');
 let min=[Infinity,Infinity,Infinity],max=[-Infinity,-Infinity,-Infinity];for(let i=0;i<positions.length;i++){let v=positions[i],k=i%3;if(!Number.isFinite(v))throw Error('Invalid coordinates');min[k]=Math.min(min[k],v);max[k]=Math.max(max[k],v)}
 let ranges=max.map((x,k)=>Math.max(.00001,x-min[k])),q=new Uint16Array(positions.length);for(let i=0;i<q.length;i++)q[i]=Math.round(cap((positions[i]-min[i%3])/ranges[i%3]*65535,0,65535));
 let wide=positions.length/3>65535,ix=wide?new Uint32Array(indices):new Uint16Array(indices);for(let v of ix)if(v>=positions.length/3)throw Error('Invalid triangle index');
 return {id:String(id),name:String(name||type||'Component').slice(0,110),type:String(type||'IFC').slice(0,80),color:/^#[a-f0-9]{6}$/i.test(color)?color:'#b0b8bd',min,ranges,vertices:q.length/3,triangles:ix.length/3,wide,positions:b64(new Uint8Array(q.buffer)),indices:b64(new Uint8Array(ix.buffer)),hidden:false};
}
export function unpackPart(p){
 const buf=un64(p.positions),ib=un64(p.indices),q=new Uint16Array(buf.buffer),ix=p.wide?new Uint32Array(ib.buffer):new Uint16Array(ib.buffer),positions=new Float32Array(q.length);for(let i=0;i<q.length;i++)positions[i]=p.min[i%3]+q[i]/65535*p.ranges[i%3];return {positions,indices:ix}
}
function isPart(p){return p&&typeof p.id==='string'&&typeof p.positions==='string'&&typeof p.indices==='string'&&p.positions.length<=MAX_BYTES&&p.indices.length<=MAX_BYTES&&Array.isArray(p.min)&&Array.isArray(p.ranges)&&p.min.length===3&&p.ranges.length===3&&p.min.every(Number.isFinite)&&p.ranges.every(v=>Number.isFinite(v)&&v>0)&&Number.isInteger(p.vertices)&&p.vertices>=3&&p.vertices<=MAX_TRIANGLES*3&&Number.isInteger(p.triangles)&&p.triangles>=1&&p.triangles<=MAX_TRIANGLES&&p.positions.length===4*Math.ceil(p.vertices*6/3)&&p.indices.length===4*Math.ceil(p.triangles*3*(p.wide?4:2)/3)}
export function cleanModel(raw){
 if(!raw||!Array.isArray(raw.parts))return null;
 let bytes=0,tri=0,parts=[];for(let p of raw.parts.slice(0,MAX_PARTS)){if(!isPart(p)||bytes+p.positions.length+p.indices.length>MAX_BYTES||tri+p.triangles>MAX_TRIANGLES)continue;bytes+=p.positions.length+p.indices.length;tri+=p.triangles;parts.push({...p,id:String(p.id).slice(0,110),name:String(p.name).slice(0,110),type:String(p.type).slice(0,80),color:/^#[a-f0-9]{6}$/i.test(p.color)?p.color:'#b0b8bd',hidden:!!p.hidden,wide:!!p.wide})}
 if(!parts.length)return null;
 return {name:String(raw.name||'Imported model').slice(0,120),format:String(raw.format||'IFC').slice(0,12),replace:!!raw.replace,offset:Array.from({length:3},(_,i)=>num(raw.offset?.[i],0,-500,500)),rotation:num(raw.rotation,0,-360,360),scale:num(raw.scale,1,.001,100),parts};
}
export function buildModel(model,add){
 let extent=[0,0],height=0;if(!model)return {extent,height};
 const a=model.rotation*Math.PI/180,c=Math.cos(a),s=Math.sin(a),k=model.scale,[X,Y,Z]=model.offset;
 for(let p of model.parts){if(p.hidden)continue;let geo;try{geo=unpackPart(p)}catch{continue}let {positions,indices}=geo;if(!positions.length||!indices.length)continue;let m=add('Imported '+p.type+' · '+p.name,p.color),pos=m.positions=[],norm=m.normals=new Float32Array(positions.length),idx=m.indices=[];
 for(let i=0;i<positions.length;i+=3){let x=positions[i],y=positions[i+1],z=positions[i+2],u=(x*c+z*s)*k+X,v=(z*c-x*s)*k+Z,w=y*k+Y;pos.push(u,w,v);extent[0]=Math.max(extent[0],Math.abs(u));extent[1]=Math.max(extent[1],Math.abs(v));height=Math.max(height,w)}
 for(let i=0;i<indices.length;i+=3){let a=indices[i]*3,b=indices[i+1]*3,c=indices[i+2]*3;if(Math.max(a,b,c)>=pos.length)continue;let ux=pos[b]-pos[a],uy=pos[b+1]-pos[a+1],uz=pos[b+2]-pos[a+2],vx=pos[c]-pos[a],vy=pos[c+1]-pos[a+1],vz=pos[c+2]-pos[a+2],nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;if(Math.hypot(nx,ny,nz)<1e-10)continue;idx.push(a/3,b/3,c/3);for(let j of [a,b,c]){norm[j]+=nx;norm[j+1]+=ny;norm[j+2]+=nz}}
 for(let i=0;i<norm.length;i+=3){let n=Math.hypot(norm[i],norm[i+1],norm[i+2])||1;norm[i]/=n;norm[i+1]/=n;norm[i+2]/=n}
 m.normals=Array.from(norm);
 }return {extent,height};
}
export function bounds(paths){let min=[Infinity,Infinity],max=[-Infinity,-Infinity];for(let p of paths)for(let q of p.points){for(let i=0;i<2;i++){min[i]=Math.min(min[i],q[i]);max[i]=Math.max(max[i],q[i])}}return {min,max,width:max[0]-min[0],height:max[1]-min[1]}}
export function makeArchitecture(paths,{factor=1,min=[0,0],max=[0,0],kind='Wall',height=3,width=.25,level=0,minLength=.2,limit=400,id=()=>crypto.randomUUID()}={}){
 if(limit<=0)return {elements:[],drop:{},truncated:true};const center=[(min[0]+max[0])/2,(min[1]+max[1])/2],out=[],seen=new Set(),drop={short:0,unsupported:0,duplicate:0};
 for(let path of paths){let points=path.points.map(p=>[(p[0]-center[0])*factor,(p[1]-center[1])*factor]).filter(p=>p.every(v=>Number.isFinite(v)&&Math.abs(v)<=500));if(points.length<2){drop.unsupported++;continue}points=points.filter((q,i)=>i===0||Math.hypot(q[0]-points[i-1][0],q[1]-points[i-1][1])>.004);
 let length=points.slice(1).reduce((a,p,i)=>a+Math.hypot(p[0]-points[i][0],p[1]-points[i][1]),0);if(length<minLength){drop.short++;continue}
 let closed=path.closed||Math.hypot(points[0][0]-points.at(-1)[0],points[0][1]-points.at(-1)[1])<.015;if(closed&&points.length>2&&Math.hypot(points[0][0]-points.at(-1)[0],points[0][1]-points.at(-1)[1])<.015)points.pop();
 if(['Floor','Roof'].includes(kind)&&(!closed||points.length<3||points.length>64)){drop.unsupported++;continue}
 if(kind==='Wall'&&closed)points.push(points[0]);if(kind==='Seating block'&&points.length!==2){drop.unsupported++;continue}
 let pieces=kind==='Wall'?Array.from({length:Math.ceil((points.length-1)/63)},(_,i)=>points.slice(i*63,i*63+64)):[points];
 for(let q of pieces){if(q.length<2)continue;let key=q.map(p=>p.map(v=>Math.round(v*100)).join(',')).join(';'),reverse=q.slice().reverse().map(p=>p.map(v=>Math.round(v*100)).join(',')).join(';');if(seen.has(key)||seen.has(reverse)){drop.duplicate++;continue}seen.add(key);out.push({id:id(),kind,name:(path.layer||'Plan')+' '+kind+' '+(out.length+1),material:'Concrete',color:'#aeb6bb',points:q,y:level,height,width,rows:8,pitch:.55,depth:.86,rise:.35,openings:[]});if(out.length>=limit)return {elements:out,drop,truncated:true}}
 }return {elements:out,drop,truncated:false}
}
export function scanRaster(data,w,h){
 let lines=[],dark=(x,y)=>{let i=(y*w+x)*4;return (data[i]+data[i+1]+data[i+2])/3<100};for(let vertical of [false,true]){let cross=vertical?w:h,along=vertical?h:w,min=Math.max(22,along*.045);for(let j=1;j<cross-1;j++){let start=-1;for(let i=0;i<=along;i++){let hit=i<along&&(vertical?dark(j,i):dark(i,j));if(hit&&start<0)start=i;if(!hit&&start>=0){if(i-start>=min){let match=lines.find(l=>l.vertical===vertical&&Math.abs(l.j-j)<6&&Math.abs(l.start-start)<14&&Math.abs(l.end-i)<14);if(!match&&lines.length<3000)lines.push({vertical,j,start,end:i})}start=-1}}}}return lines.map((l,i)=>({layer:'Raster candidates',points:[l.start,l.end].map(v=>l.vertical?[l.j,v]:[v,l.j]),closed:false}))
}
