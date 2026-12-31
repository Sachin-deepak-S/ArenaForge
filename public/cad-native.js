import {packPart,DWG_UNITS,MAX_TRIANGLES,MAX_PARTS,MAX_BYTES,bounds} from './cad-geometry.js';
const xy=p=>[Number(p?.x),-Number(p?.y)],xyz=p=>[Number(p?.x),Number(p?.z||0),-Number(p?.y)];
const TAU=Math.PI*2,valid=p=>Array.isArray(p)&&p.every(Number.isFinite),mul=(a,b)=>[a[0]*b[0]+a[2]*b[1],a[1]*b[0]+a[3]*b[1],a[0]*b[2]+a[2]*b[3],a[1]*b[2]+a[3]*b[3],a[0]*b[4]+a[2]*b[5]+a[4],a[1]*b[4]+a[3]*b[5]+a[5]],map=(m,p)=>[m[0]*p[0]+m[2]*p[1]+m[4],m[1]*p[0]+m[3]*p[1]+m[5]];
function arcPoints(a,b,bulge){let dx=b[0]-a[0],dy=b[1]-a[1],len=Math.hypot(dx,dy);if(!bulge||len<1e-9)return [a,b];let theta=4*Math.atan(bulge),r=len/(2*Math.sin(Math.abs(theta)/2)),offset=len*(1-bulge*bulge)/(4*bulge),cx=(a[0]+b[0])/2-dy/len*offset,cy=(a[1]+b[1])/2+dx/len*offset,start=Math.atan2(a[1]-cy,a[0]-cx),n=Math.max(3,Math.min(40,Math.ceil(Math.abs(theta)/.15)));return Array.from({length:n+1},(_,i)=>[cx+r*Math.cos(start+theta*i/n),cy+r*Math.sin(start+theta*i/n)])}
export function normalizeDwg(db){
 let paths=[],faces=[],ignored={},count=0,truncated=false,blocks=new Map((db.tables?.BLOCK_RECORD?.entries||[]).map(b=>[b.name,b]));
 const reject=t=>ignored[t]=(ignored[t]||0)+1;
 function walk(entities,m=[1,0,0,1,0,0],depth=0,inherited='0',stack=[]){
 if(depth>8){reject('nested block limit');return}
 for(let e of entities||[]){if(++count>100000||paths.length>=12000){truncated=true;return}let p=[],closed=false,layer=e.layer&&e.layer!=='0'?e.layer:inherited,kind=e.type;
 if(kind==='LINE')p=[xy(e.startPoint),xy(e.endPoint)];
 else if(['LWPOLYLINE','POLYLINE2D','POLYLINE3D'].includes(kind)){let v=e.vertices||[];closed=!!(e.flag&1);if(kind==='POLYLINE3D'&&(e.flag&64)){reject(kind+' polyface');continue}for(let i=0;i<v.length;i++){let a=xy(v[i]);if(i===0)p.push(a);let next=i+1<v.length?v[i+1]:closed?v[0]:null;if(next){let b=xy(next);p.push(...arcPoints(a,b,-(v[i].bulge||0)).slice(1))}}}
 else if(kind==='ARC'||kind==='CIRCLE'||kind==='ELLIPSE'){let c=xy(e.center);let start=kind==='CIRCLE'?0:Number(e.startAngle)||0,end=kind==='CIRCLE'?TAU:Number(e.endAngle)||0;if(end<=start)end+=TAU;let delta=Math.min(TAU,end-start);if(delta<=0){reject(kind);continue}closed=kind==='CIRCLE'||Math.abs(delta-TAU)<1e-4;let n=Math.max(4,Math.min(100,Math.ceil(delta/.09))),ax=kind==='ELLIPSE'?e.majorAxisEndPoint?.x:e.radius,ay=kind==='ELLIPSE'?-(e.majorAxisEndPoint?.y||0):0,ratio=kind==='ELLIPSE'?e.axisRatio:1;p=Array.from({length:n+1},(_,i)=>{let a=start+i/n*delta;return [c[0]+ax*Math.cos(a)+ay*ratio*Math.sin(a),c[1]+ay*Math.cos(a)-ax*ratio*Math.sin(a)]})}
 else if(kind==='SPLINE'){let points=e.fitPoints?.length>=2?e.fitPoints:e.controlPoints;if(!points?.length){reject(kind);continue}p=points.map(xy);closed=!!(e.flag&1);reject('spline approximated')}
 else if(kind==='INSERT'){let block=blocks.get(e.name);if(!block||stack.includes(e.name)){reject('unresolved block');continue}let ip=xy(e.insertionPoint),bp=xy(block.basePoint||{x:0,y:0}),r=-(e.rotation||0),c=Math.cos(r),s=Math.sin(r),sx=e.xScale||1,sy=e.yScale||1;let rows=Math.min(30,Math.max(1,e.rowCount||1)),cols=Math.min(30,Math.max(1,e.columnCount||1));for(let i=0;i<rows;i++)for(let j=0;j<cols;j++){let t=[c*sx,s*sx,-s*sy,c*sy,ip[0]+c*j*(e.columnSpacing||0)+s*i*(e.rowSpacing||0),ip[1]+s*j*(e.columnSpacing||0)-c*i*(e.rowSpacing||0)];t[4]-=t[0]*bp[0]+t[2]*bp[1];t[5]-=t[1]*bp[0]+t[3]*bp[1];walk(block.entities,mul(m,t),depth+1,layer,[...stack,e.name])}continue}
 else if(kind==='3DFACE'){let v=[e.corner1,e.corner2,e.corner3,e.corner4||e.corner3].map(xyz);if(v.every(valid)){let q=v.map(p=>{let x=map(m,[p[0],p[2]]);return [x[0],p[1],x[1]]});faces.push({layer,points:q});p=v.map(v=>[v[0],v[2]]);closed=true}else reject(kind)}
 else {reject(kind||'unknown');continue}
 p=p.filter(valid).map(v=>map(m,v)).filter(valid);if(p.length>=2){if(p.length>2000){p=p.filter((_,i)=>i%Math.ceil(p.length/2000)===0);truncated=true}paths.push({layer:String(layer||'0').slice(0,100),kind,points:p,closed})}
 }}
 walk(db.entities||blocks.get('*Model_Space')?.entities||[]);
 return {format:'DWG/DXF',paths,faces,unit:Number(db.header?.INSUNITS)||0,factor:DWG_UNITS[db.header?.INSUNITS]||null,ignored,truncated,entityCount:count};
}
export function makeDwgMesh(faces,factor=1){let parts=[],map=new Map(),all=faces.flatMap(f=>f.points);if(!all.length)return null;let lo=[Infinity,Infinity,Infinity],hi=[-Infinity,-Infinity,-Infinity];for(let v of all)for(let i=0;i<3;i++){lo[i]=Math.min(lo[i],v[i]);hi[i]=Math.max(hi[i],v[i])}let shift=[(lo[0]+hi[0])/2,lo[1],(lo[2]+hi[2])/2];
 for(let f of faces.slice(0,MAX_TRIANGLES/2)){let o=map.get(f.layer);if(!o)map.set(f.layer,o={positions:[],indices:[]});let base=o.positions.length/3;for(let p of f.points)o.positions.push(...p.map((x,i)=>(x-shift[i])*factor));o.indices.push(base,base+1,base+2);if(Math.hypot(...f.points[2].map((v,i)=>v-f.points[3][i]))>.00001)o.indices.push(base,base+2,base+3)}
 let count=0;for(let [name,o] of map){if(count++>=MAX_PARTS)break;parts.push(packPart({id:'DWG-'+count,name,type:'3DFACE',color:'#aeb6bb',...o}))}return parts;
}
export async function readDwg(lib,data,type){
 let ptr=lib.dwg_read_data(data,type);if(!ptr)throw Error('LibreDWG could not decode this file. The drawing may be damaged, encrypted or unsupported.');try{let db=lib.convert(ptr);let model=normalizeDwg(db);if(!model.paths.length)throw Error('No supported model-space geometry was found in the CAD file.');return model}finally{lib.dwg_free(ptr)}
}
const hex=c=>'#'+[c.x,c.y,c.z].map(v=>Math.round(Math.max(0,Math.min(1,v))*255).toString(16).padStart(2,'0')).join('');
export function extractIfc(api,id,progress=()=>{}){
 let raw=[],tri=0,size=0,skipped=0,totalParts=0,limited=false,lo=[Infinity,Infinity,Infinity],hi=[-Infinity,-Infinity,-Infinity],schema=api.GetModelSchema(id);
 api.StreamAllMeshes(id,(mesh,i,total)=>{
  if(i%50===0)progress('Reading BIM geometry '+(i+1)+' / '+total);
  let info;try{info=api.GetLine(id,mesh.expressID,false)}catch{}
  let type=api.GetNameFromTypeCode(api.GetLineType(id,mesh.expressID))||'IFC element',name=info?.Name?.value||type+' #'+mesh.expressID;
  if(/IFCSPACE|IFCOPENINGELEMENT|IFCVIRTUAL|IFCANNOTATION/i.test(type))return;
  for(let g=0;g<mesh.geometries.size();g++){totalParts++;if(raw.length>=MAX_PARTS||tri>=MAX_TRIANGLES){skipped++;limited=true;continue}let placed=mesh.geometries.get(g),geom;
   try{geom=api.GetGeometry(id,placed.geometryExpressID);let v=api.GetVertexArray(geom.GetVertexData(),geom.GetVertexDataSize()),ix=api.GetIndexArray(geom.GetIndexData(),geom.GetIndexDataSize()),m=placed.flatTransformation,n=v.length/6;if(n<3||ix.length<3)continue;let est=n*8+ix.length*(n>65535?6:3);if(tri+ix.length/3>MAX_TRIANGLES||size+est>MAX_BYTES*.94){skipped++;limited=true;continue}
    let p=new Float32Array(n*3),good=true;for(let j=0,k=0;j<v.length;j+=6,k+=3){let x=v[j],y=v[j+1],z=v[j+2];p[k]=m[0]*x+m[4]*y+m[8]*z+m[12];p[k+1]=m[1]*x+m[5]*y+m[9]*z+m[13];p[k+2]=m[2]*x+m[6]*y+m[10]*z+m[14];if(!Number.isFinite(p[k])||!Number.isFinite(p[k+1])||!Number.isFinite(p[k+2]))good=false}if(!good){skipped++;continue}
    for(let j=0;j<p.length;j++){let k=j%3;lo[k]=Math.min(lo[k],p[j]);hi[k]=Math.max(hi[k],p[j])}
    raw.push({id:'IFC-'+mesh.expressID+'-'+g,name:String(name),type,color:hex(placed.color),positions:p,indices:Uint32Array.from(ix)});tri+=ix.length/3;size+=est
   }catch(e){skipped++;}finally{try{geom?.delete()}catch{}}
  }
 });
 if(!raw.length)throw Error('No tessellated IFC building geometry found. Check the file schema or export geometry from the BIM application.');
 let shift=[(lo[0]+hi[0])/2,lo[1],(lo[2]+hi[2])/2],parts=[];for(let p of raw){for(let i=0;i<p.positions.length;i++)p.positions[i]-=shift[i%3];parts.push(packPart(p))}
 return {format:'IFC',schema,parts,triangles:tri,skipped,totalParts,limited,dimensions:hi.map((v,i)=>v-lo[i]),sourceOrigin:shift};
}
export async function readIfc(api,data,progress){let id=api.OpenModel(new Uint8Array(data),{COORDINATE_TO_ORIGIN:true,USE_FAST_BOOLS:false});if(id===-1)throw Error('Web-IFC could not open the IFC model.');try{return extractIfc(api,id,progress)}finally{api.CloseModel(id)}}
