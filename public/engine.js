import {cleanModel,buildModel} from './cad-geometry.js';
import {cleanArchitecture,sectionSeats,buildArchitecture,wallSegments} from './architect.js';
import {enrich} from './production.js'
import {defaults,cvalues,populated} from './study.js'
import {cleanPaths,carve,buildRoutes} from './routes.js'
import {library,construct} from './parts.js';
import {categories,palette,buildParts,refine} from './layout.js';
export const TYPES={
 Auditorium:{icon:'seat',shape:'Rectangular',width:22,length:36,capacity:1200,tiers:1,environment:'Indoor',roof:'Closed',stage:'End',floor:true,desc:'Upholstered seats, proscenium and balcony'},
 Concert:{icon:'music',shape:'Oval',width:94,length:120,capacity:18000,tiers:2,environment:'Outdoor',roof:'Open',stage:'B-stage',floor:true,desc:'Stage, runway and audience seating'},
 Football:{icon:'football',shape:'Rounded rectangle',width:76,length:116,capacity:35000,tiers:3,environment:'Outdoor',roof:'Partial',stage:'None',floor:false,desc:'Pitch, touchlines and tiered stands'},
 Cricket:{icon:'cricket',shape:'Oval',width:145,length:162,capacity:35000,tiers:3,environment:'Outdoor',roof:'Partial',stage:'None',floor:false,desc:'Oval boundary and central wicket'},
 Basketball:{icon:'basketball',shape:'Rounded rectangle',width:34,length:46,capacity:12000,tiers:2,environment:'Indoor',roof:'Closed',stage:'None',floor:false,desc:'Hardwood court and arena bowl'},
 Esports:{icon:'monitor',shape:'Rectangular',width:30,length:48,capacity:4500,tiers:1,environment:'Indoor',roof:'Closed',stage:'End',floor:true,desc:'Gaming stage, screens and seating'},
 Tennis:{icon:'tennis',shape:'Rounded rectangle',width:24,length:38,capacity:8500,tiers:2,environment:'Outdoor',roof:'Partial',stage:'None',floor:false,desc:'Court, net and spectator bowl'},
 Athletics:{icon:'run',shape:'Oval',width:99,length:182,capacity:30000,tiers:3,environment:'Outdoor',roof:'Partial',stage:'None',floor:false,desc:'Running track and infield'},
 Multipurpose:{icon:'grid',shape:'Rounded rectangle',width:43,length:65,capacity:10000,tiers:2,environment:'Indoor',roof:'Closed',stage:'Center',floor:true,desc:'Flexible field and event layouts'},
 Custom:{icon:'box',shape:'Circular',width:35,length:35,capacity:2000,tiers:1,environment:'Outdoor',roof:'Open',stage:'None',floor:false,desc:'Start with a configurable venue'}
};
export const SHAPES=['Oval','Circular','Rounded rectangle','Rectangular','Horseshoe'];
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
export const uid=()=>globalThis.crypto?.randomUUID?.()||Date.now().toString(36)+Math.random().toString(36).slice(2);
export function preset(type='Concert',name='Untitled arena'){
 const t=TYPES[type]||TYPES.Custom; return {version:1,id:uid(),name,type,...t,rows:0,sections:16,spacing:.55,rowDepth:.86,rise:.37,aisle:1.3,stageWidth:Math.min(t.width*.48,32),stageDepth:Math.min(t.length*.23,22),stageX:0,stageZ:0,stageHeight:1.4,runway:type==="Concert"?18:0,catwalkWidth:4,platformWidth:14,platformDepth:12,rim:2.5,curb:1.2,innerSeats:false,columnCount:0,columnHeight:12,columnSize:.9,openSections:[],manual:[],removed:[],keepBowl:false,roofStyle:t.roof,seatColors:type==='Auditorium'?['#b34254','#832a3d','#873349','#b85462']:['#c9a56b','#5d8d91','#536b8e','#6f7792'],concrete:'#92999e',fieldColor:'#426e4f',lighting:'Daylight',screens:true,lights:true,entrances:true,grid:true,objects:[],seatOverrides:{},hidden:[],updated:Date.now()}
}
export function sanitize(raw){const p=preset(TYPES[raw.type]?raw.type:'Custom'); const s={...p,...raw}; s.routes=cleanPaths(s.routes);s.architecture=cleanArchitecture(s.architecture);s.cadModel=cleanModel(s.cadModel);s.studio={...defaults,...s.studio}
 for(let [k,v] of Object.entries(defaults))if(typeof v==='number'&&!Number.isFinite(s.studio[k]))s.studio[k]=v
 if(!Number.isFinite(Date.parse(s.studio.date)))s.studio.date=defaults.date
 s.scenes=Array.isArray(s.scenes)?s.scenes.filter(a=>a?.doc?.type).slice(0,12):[];
 s.name=String(s.name||'Untitled arena').slice(0,100);s.type=TYPES[s.type]?s.type:'Custom';s.shape=SHAPES.includes(s.shape)?s.shape:p.shape;s.roofStyle=['Open','Partial','Closed','Retractable'].includes(s.roofStyle)?s.roofStyle:'Open';s.stage=['None','End','Center','T-shaped','B-stage','Box loop'].includes(s.stage)?s.stage:'None';s.environment=['Indoor','Outdoor'].includes(s.environment)?s.environment:'Outdoor';
 for(const [key,min,max] of [['platformWidth',5,40],['platformDepth',5,38],['catwalkWidth',1,14],['rim',1,7],['curb',0,5],['columnCount',0,48],['columnHeight',2,45],['columnSize',.3,4],['capacity',100,60000],['width',18,200],['length',18,250],['tiers',1,4],['rows',0,48],['sections',4,32],['spacing',.44,1],['rowDepth',.65,1.5],['rise',.2,.65],['aisle',.8,4],['stageWidth',3,100],['stageDepth',3,70],['stageX',-100,100],['stageZ',-125,125],['stageHeight',.3,5],['runway',0,45]])s[key]=clamp(Number.isFinite(+s[key])?+s[key]:p[key],min,max);
 for(const key of ['capacity','tiers','rows','sections'])s[key]=Math.round(s[key]);s.seatColors=Array.from({length:4},(_,i)=>validColor(s.seatColors?.[i],p.seatColors[i]));s.concrete=validColor(s.concrete,p.concrete);s.fieldColor=validColor(s.fieldColor,p.fieldColor);s.objects=Array.isArray(s.objects)?s.objects.slice(0,150).filter(o=>o&&typeof o==='object').map(o=>({id:String(o.id||uid()),type:[...Object.keys(library),'Pillar','Barrier','Screen','Speaker','Light tower','Entrance','Kiosk','Platform'].includes(o.type)?o.type:'Platform',name:String(o.name||o.type||'Object').slice(0,80),x:clamp(+o.x||0,-250,250),y:clamp(+o.y||0,0,70),z:clamp(+o.z||0,-250,250),rotation:clamp(+o.rotation||0,-360,360),width:clamp(+o.width||2,.3,50),height:clamp(+o.height||2,.3,50),depth:clamp(+o.depth||2,.3,50),color:validColor(o.color,'#72869a')})):[];s.seatOverrides=s.seatOverrides&&typeof s.seatOverrides==='object'&&!Array.isArray(s.seatOverrides)?s.seatOverrides:{};s.stands=Array.from({length:4},(_,i)=>{let o=s.stands?.[i]||{};return {tiers:clamp(Math.floor(+o.tiers||4),1,4),rise:clamp(+o.rise||1,.55,1.7),offset:clamp(+o.offset||0,0,12),rows:Array.from({length:4},(_,j)=>clamp(Math.floor(+o.rows?.[j]||0),0,48))}});s.columnCount=Math.round(s.columnCount);s.openSections=Array.isArray(s.openSections)?s.openSections.filter(Number.isInteger):[];s.removed=Array.isArray(s.removed)?s.removed.filter(x=>typeof x==='string'):[];s.manual=Array.isArray(s.manual)?s.manual.filter(o=>o&&/^M-[a-z0-9-]+$/i.test(o.id)&&Number.isFinite(o.x)&&Number.isFinite(o.z)).slice(0,5000):[];s.hidden=Array.isArray(s.hidden)?s.hidden:[];s.edits=Object.fromEntries(Object.entries(s.edits||{}).filter(([id,e])=>e&&typeof e==='object'&&/^[a-z0-9-]+$/i.test(id)).map(([id,e])=>[id,{...Object.fromEntries(['x','y','z','angle','size','number'].filter(k=>Number.isFinite(e[k])).map(k=>[k,e[k]])),hide:!!e.hide,lock:!!e.lock,group:e.group||null}]));s.shapes=Array.isArray(s.shapes)?s.shapes.filter(o=>o&&typeof o.id==='string'&&Array.isArray(o.points)&&o.points.length>=2&&o.points.length<=256&&o.points.every(p=>Array.isArray(p)&&p.length===2&&p.every(v=>Number.isFinite(v)&&Math.abs(v)<600))).map(o=>({...o,color:validColor(o.color,'#8faac2'),y:clamp(+o.y||0,0,80),height:clamp(+o.height||.05,.02,80)})):[];return s;}
function validColor(s,f){return /^#[a-f0-9]{6}$/i.test(s||'')?s:f}
export const rgb=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16)/255);
const TAU=Math.PI*2;
// Ring arc-length table; rectangular profiles use a rounded superellipse.
function ring(shape,a,b){let points=[],arc=[0],total=0; const exp=shape==='Rectangular'?.15:shape==='Rounded rectangle'?.43:1;
 for(let i=0;i<=512;i++){let q=i/512*TAU,cs=Math.cos(q),sn=Math.sin(q),x=a*Math.sign(cs)*Math.pow(Math.abs(cs),exp),z=b*Math.sign(sn)*Math.pow(Math.abs(sn),exp);points.push([x,z]);if(i){total+=Math.hypot(x-points[i-1][0],z-points[i-1][1]);arc.push(total)}}
 return {length:total,at(t){let d=((t%1+1)%1)*total,l=0,h=512;while(h-l>1){let m=(l+h)>>1;if(arc[m]<d)l=m;else h=m}let k=(d-arc[l])/(arc[h]-arc[l]||1);return [points[l][0]+(points[h][0]-points[l][0])*k,points[l][1]+(points[h][1]-points[l][1])*k]}}}
const normal=(a,b,c)=>{let u=b.map((x,i)=>x-a[i]),v=c.map((x,i)=>x-a[i]),n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],l=Math.hypot(...n)||1;return n.map(x=>x/l)};
export class Mesh{
 constructor(name,color){this.name=name;this.color=rgb(color);this.positions=[];this.normals=[];this.indices=[]}
 face(a,b,c,d){let n=normal(a,b,c),i=this.positions.length/3,verts=d?[a,b,c,d]:[a,b,c];for(let p of verts){this.positions.push(...p);this.normals.push(...n)}this.indices.push(i,i+1,i+2);if(d)this.indices.push(i,i+2,i+3)}
 box(x,y,z,w,h,d,rot=0){let p=[[-w/2,0,-d/2],[w/2,0,-d/2],[w/2,0,d/2],[-w/2,0,d/2],[-w/2,h,-d/2],[w/2,h,-d/2],[w/2,h,d/2],[-w/2,h,d/2]].map(([a,b,c])=>[x+a*Math.cos(rot)+c*Math.sin(rot),y+b,z-a*Math.sin(rot)+c*Math.cos(rot)]);for(let f of [[0,1,2,3],[4,7,6,5],[0,4,5,1],[1,5,6,2],[2,6,7,3],[3,7,4,0]])this.face(...f.map(i=>p[i]));}
 plane(x,y,z,w,d,rot=0){let p=[[-w/2,-d/2],[-w/2,d/2],[w/2,d/2],[w/2,-d/2]].map(([a,c])=>[x+a*Math.cos(rot)+c*Math.sin(rot),y,z-a*Math.sin(rot)+c*Math.cos(rot)]);this.face(...p)}
 strip(r1,r2,y1,y2,t0=0,t1=1,steps=100){for(let i=0;i<steps;i++){let a=t0+(t1-t0)*i/steps,b=t0+(t1-t0)*(i+1)/steps;let p=r1.at(a),q=r1.at(b),r=r2.at(b),s=r2.at(a);this.face([p[0],y1,p[1]],[q[0],y1,q[1]],[r[0],y2,r[1]],[s[0],y2,s[1]])}}
 disk(r,y){for(let i=0;i<120;i++){let a=r.at(i/120),b=r.at((i+1)/120);this.face([0,y,0],[b[0],y,b[1]],[a[0],y,a[1]])}}
 line(x,z,X,Z,y,width=.12){let dx=X-x,dz=Z-z;this.plane((x+X)/2,y,(z+Z)/2,width,Math.hypot(dx,dz),Math.atan2(dx,dz))}
}
export function seatBase(detail=true){
 let m=new Mesh('Seat','#ffffff')
 if(!detail){m.box(0,.025,0,.425,.115,.43);m.box(0,.13,.19,.425,.57,.08);return m}
 // Rounded cushion, inset beveled rim and a continuous curved back shell.
 const rim=(w,d,y)=>{let q=[],r=.038;for(let k=0;k<4;k++){let a=k*Math.PI/2,cx=Math.cos(a+Math.PI/4)>0?w/2-r:-w/2+r,cz=Math.sin(a+Math.PI/4)>0?d/2-r:-d/2+r;for(let j=0;j<=2;j++){let t=a+j*Math.PI/4;q.push([cx+Math.cos(t)*r,y,cz+Math.sin(t)*r])}}return q}
 let rings=[rim(.38,.38,.027),rim(.425,.43,.055),rim(.425,.43,.125),rim(.38,.38,.155)];for(let j=1;j<rings.length;j++)for(let i=0;i<rings[j].length;i++){let b=(i+1)%rings[j].length;m.face(rings[j-1][i],rings[j][i],rings[j][b],rings[j-1][b])}let top=rings[3];for(let i=1;i<top.length-1;i++)m.face(top[0],top[i+1],top[i]);
 for(let i=0;i<8;i++){let point=(j,top,back)=>{let k=j/4-1;return [k*.213,top?.72-.075*Math.pow(k,4):.14,.17+.052*(1-k*k)+(top?.035:0)+(back?.065:0)]};m.face(point(i,false,false),point(i+1,false,false),point(i+1,true,false),point(i,true,false));m.face(point(i,true,false),point(i+1,true,false),point(i+1,true,true),point(i,true,true));m.face(point(i,false,true),point(i,true,true),point(i+1,true,true),point(i+1,false,true));m.face(point(i,false,false),point(i,false,true),point(i+1,false,true),point(i+1,false,false));if(i===0)m.face(point(i,false,false),point(i,true,false),point(i,true,true),point(i,false,true));if(i===7)m.face(point(i+1,false,false),point(i+1,false,true),point(i+1,true,true),point(i+1,true,false))}
 for(let s of [-1,1]){m.box(s*.16,-.23,0,.04,.26,.11);m.box(s*.211,.11,.07,.027,.2,.04);m.box(s*.211,.30,.015,.032,.043,.315)}
 m.box(0,-.04,0,.36,.072,.08);return m
}
const catNames=categories;
function dimensions(c){let a=c.width/2,b=c.length/2;if(c.shape==='Circular')a=b=Math.max(a,b);return [a,b]}
const isStage=c=>c.stage!=='None'&&['Concert','Esports','Multipurpose','Custom','Auditorium'].includes(c.type);
function stageCenter(c,b){return [c.stageX,c.stage==='Center'?c.stageZ:-b+c.stageDepth/2+3+c.stageZ]}
function activeSegment(c,t){if(c.openSections.includes(Math.floor(t*c.sections)+1))return false;if(c.shape==='Horseshoe'&&t>.15&&t<.35)return false;if(!c.keepBowl&&isStage(c)&&c.stage!=='Center'&&t>.63&&t<.87)return false;return true;}
export function platforms(c){
 if(!isStage(c)||c.hidden.includes('Field & stage'))return [];
 let [x,z]=stageCenter(c,dimensions(c)[1]),edge=z+c.stageDepth/2,run=c.runway||(['T-shaped','Box loop','B-stage'].includes(c.stage)?10:0),w=c.platformWidth,d=c.platformDepth,t=Math.min(c.rim,w/2-.5,d/2-.5),end=edge+run;
 let parts=[[x,z,c.stageWidth,c.stageDepth]];
 if(run)parts.push([x,edge+run/2,c.catwalkWidth,run]);
 if(c.stage==='T-shaped')parts.push([x,end+2,w,4]);
 if(c.stage==='B-stage')parts.push([x,end+d/2,w,d]);
 if(c.stage==='Box loop')parts.push([x,end+t/2,w,t],[x,end+d-t/2,w,t],[x-(w-t)/2,end+d/2,t,d-2*t],[x+(w-t)/2,end+d/2,t,d-2*t]);
 return parts;
}
export function inObject(c,x,z,y=.23){
 return c.objects.some(o=>{if(c.hidden.includes(o.id)||['Walkway','Parking bay','Gateway','Entrance','Tunnel'].includes(o.type)||o.y>y+1.15||o.y+o.height<y-.21)return false;let a=o.rotation*Math.PI/180,X=x-o.x,Z=z-o.z;return Math.abs(X*Math.cos(a)-Z*Math.sin(a))<o.width/2+.29&&Math.abs(Z*Math.cos(a)+X*Math.sin(a))<o.depth/2+.29})
}
export function floorAllowed(c,x,z,parts=platforms(c)){
 let [a,b]=dimensions(c);a-=.4;b-=.4;let power=c.shape==='Rectangular'?13:c.shape==='Rounded rectangle'?4.6:2;
 if((Math.abs(x)/a)**power+(Math.abs(z)/b)**power>1)return false;
 if(c.stage==='Box loop'&&!c.innerSeats&&parts.length>2&&Math.abs(x-parts[2][0])<c.platformWidth/2&&Math.abs(z-(parts[2][1]+(c.platformDepth-parts[2][3])/2))<c.platformDepth/2)return false;
 if(parts.some(([X,Z,W,D])=>Math.abs(x-X)<W/2+c.curb+.25&&Math.abs(z-Z)<D/2+c.curb+.25))return false;
 return !inObject(c,x,z)
}
function side(c,sec){return c.stands[Math.floor((sec+.5)*4/c.sections+.5)%4]}
function makeSeats(c,rows,collect=true){
 let [a,b]=dimensions(c),seats=[],count=0,tierCounts=Array(c.tiers).fill(0),sectionCounts={},rowInfo=[];let stage=stageCenter(c,b);
 for(let tier=0;tier<c.tiers;tier++){
 for(let r=0;r<rows;r++){
 let off=2.4+tier*(rows*c.rowDepth+2.7)+r*c.rowDepth,h=.55+tier*(rows*c.rise+2.3)+r*c.rise,rr=ring(c.shape,a+off+c.rowDepth*.5,b+off+c.rowDepth*.5),sectionLen=rr.length/c.sections,per=Math.max(0,Math.floor((sectionLen-c.aisle)/c.spacing));if(collect)rowInfo.push({tier,r,off,h});
 for(let sec=0;sec<c.sections;sec++){let mid=(sec+.5)/c.sections;let stand=side(c,sec);if(!activeSegment(c,mid)||tier>=stand.tiers||r>=(stand.rows[tier]||rows))continue;let code=String(sec+1).padStart(2,'0'),secId='T'+(tier+1)+'-S'+code;if(!collect){count+=per;continue}
 for(let j=0;j<per;j++){let t=(sec+(j+.5)/per*(1-c.aisle/sectionLen)+c.aisle/sectionLen/2)/c.sections,[x,z]=rr.at(t);let id=secId+'-R'+String(r+1).padStart(2,'0')+'-'+String(j+1).padStart(3,'0');let base=tier===0?(r<Math.ceil(rows*.17)?0:r<Math.ceil(rows*.48)?1:2):tier===1?2:3;let override=c.seatOverrides[id];let category=override==='Accessible'?4:override==='Blocked'?5:catNames.includes(override)?catNames.indexOf(override):(c.keepBowl&&isStage(c)&&c.stage!=='Center'&&mid>.63&&mid<.87)?5:base;count++;tierCounts[tier]++;sectionCounts[secId]=(sectionCounts[secId]||0)+1;if(collect){let target=isStage(c)?stage:c.shapes.find(o=>!o.hide&&o.kind==='Stage')?.points[0]||[0,0];seats.push({id,tier:tier+1,section:code,row:r+1,seat:j+1,x,y:h*stand.rise+stand.offset+.23,z,rotation:Math.atan2(x-target[0],z-target[1]),category:catNames[category],cat:category,accessible:category===4,blocked:category===5})}}
 }
 }}
 if(c.floor&&['Concert','Esports','Multipurpose','Custom','Auditorium'].includes(c.type)&&!c.hidden.includes('Field & stage')){
 let maxX=a-3,minZ=-b+3,maxZ=b-3;let parts=platforms(c),zStart=minZ;let r=0;for(let z=zStart+.8;z<maxZ;z+=1.2){r++;let k=0;for(let x=-maxX+.7;x<maxX;x+=Math.max(.65,c.spacing)){k++;if(Math.abs(x)<1.2||isStage(c)&&c.screens&&Math.abs(Math.abs(x-stage[0])-c.stageWidth/2-1)<1.5&&Math.abs(z-stage[1])<1.5||!floorAllowed(c,x,z,parts))continue;if(!collect){count++;continue}let id='F-R'+String(r).padStart(2,'0')+'-'+String(k).padStart(3,'0'),ov=c.seatOverrides[id],category=catNames.includes(ov)?catNames.indexOf(ov):0;count++;sectionCounts.FLOOR=(sectionCounts.FLOOR||0)+1;if(collect)seats.push({id,tier:0,section:'FLOOR',row:r,seat:k,x,y:.23,z,rotation:Math.atan2(x-stage[0],z-stage[1]),category:catNames[category],cat:category,accessible:category===4,blocked:category===5})}}
 }
 return {seats,count,tierCounts,sectionCounts,rowInfo};
}
export function generate(raw){const c=sanitize(raw),[a,b]=dimensions(c);const replace=c.architecture.replace||c.cadModel?.replace;let rows=replace?1:c.rows;if(!rows){let lo=1,hi=48;while(lo<hi){let m=(lo+hi)>>1;if(makeSeats(c,m,false).count<c.capacity)lo=m+1;else hi=m}rows=lo}
 // Bound rendering and file size. Keep layout intact when reducing rows.
 if(!replace)rows=Math.max(rows,...c.stands.flatMap(t=>t.rows));while(rows>1&&makeSeats(c,rows,false).count>66000)rows--;
 let data=replace?{seats:[],rowInfo:[],tierCounts:[0,0,0,0],sectionCounts:{}}:makeSeats(c,rows),m=[];
 const parts=platforms(c);
 if(!c.rows&&!c.stands.some(t=>t.rows.some(Boolean))&&data.seats.length>c.capacity){
 // Trim the outermost row first. Keep inner seat IDs stable when floor capacity changes.
 let excess=data.seats.length-c.capacity;
 for(let i=c.tiers;i>=0&&excess>0;i--){
 let layer=data.seats.filter(s=>s.tier===i),n=layer.length;if(!n)continue;
 let take=Math.min(n,excess),ids=new Set(layer.slice(n-take).map(s=>s.id));
 if(i&&take<n){let start=layer[n-take].row,outer=layer.filter(s=>s.row>=start);ids=new Set(outer.filter((s,k)=>Math.floor((k+1)*take/outer.length)>Math.floor(k*take/outer.length)).map(s=>s.id))}
 data.seats=data.seats.filter(s=>!ids.has(s.id));excess-=take
 }}
 data.seats.push(...sectionSeats(c.architecture).slice(0,66000-data.seats.length));
 let suppressed=refine(c,data,parts,floorAllowed,inObject);
 const cut=carve(c.routes);if(cut)data.seats=data.seats.filter(s=>!cut(s.x,s.y,s.z,.26));
 data.tierCounts.fill(0);data.sectionCounts={};
 for(let s of data.seats){if(s.tier)data.tierCounts[s.tier-1]++;let id=s.tier?'T'+s.tier+'-S'+s.section:'FLOOR';data.sectionCounts[id]=(data.sectionCounts[id]||0)+1}
 const add=(n,col)=>{let v=new Mesh(n,col);m.push(v);return v};let out=2.4+c.tiers*(rows*c.rowDepth+2.7),h=.55+(c.tiers-1)*(rows*c.rise+2.3)+(rows-1)*c.rise,outer=ring(c.shape,a+out,b+out);
 buildParts(c,add);buildArchitecture(c.architecture,add);let cadBounds=buildModel(c.cadModel,add);
 let foundation=add('Foundation','#303e49');if(!c.cadModel?.replace){foundation.disk(ring(c.shape,a+out+9,b+out+9),-.09);foundation.strip(ring(c.shape,a+out+9,b+out+9),ring(c.shape,a+out+9,b+out+9),-.65,-.09);}
 if(!replace&&!c.hidden.includes('Structure')){
 let treads=add('Seating terraces',c.concrete),risers=add('Risers','#58636d'),ais=add('Aisles','#bac1c4'),walls=add('Exterior shell','#465564'),upper=add('Concourse edges','#76818b');
 for(let {tier,r,off,h:baseY} of data.rowInfo){let inner=ring(c.shape,a+off,b+off),outer=ring(c.shape,a+off+c.rowDepth,b+off+c.rowDepth);for(let sec=0;sec<c.sections;sec++){let t0=sec/c.sections,t1=(sec+1)/c.sections;let st=side(c,sec),limit=Math.min(rows,st.rows[tier]||rows),y=baseY*st.rise+st.offset;if(!activeSegment(c,(t0+t1)/2)||tier>=st.tiers||r>=limit)continue;let gap=Math.min((t1-t0)*.32,c.aisle/inner.length/2),steps=Math.max(2,Math.ceil(156/c.sections));treads.strip(inner,outer,y,y,t0+gap,t1-gap,steps);risers.strip(inner,inner,y-(r?c.rise*st.rise:tier?2.3:y),y,t0+gap,t1-gap,steps);ais.strip(inner,outer,y+.013,y+.013,t0,t0+gap,2);ais.strip(inner,outer,y+.013,y+.013,t1-gap,t1,2);if(r===limit-1){let back=ring(c.shape,a+off+c.rowDepth+1.1,b+off+c.rowDepth+1.1);upper.strip(outer,back,y+.035,y+.035,t0,t1,steps);upper.strip(back,back,y,y+.67,t0,t1,steps);}}}
 let innerwall=ring(c.shape,a+out-1.2,b+out-1.2);for(let i=0;i<c.sections;i++){if(c.openSections.includes(i+1))continue;let s=i/c.sections,e=(i+1)/c.sections;let padding=c.entrances?.007:0;walls.strip(outer,outer,0,h+.6,s+padding,e-padding,12);upper.strip(innerwall,outer,h+.7,h+.7,s,e,12);upper.strip(outer,outer,h+.6,h+.7,s,e,12);}
 // Fluted exterior columns
 for(let i=0;i<c.sections;i++){let [x,z]=outer.at(i/c.sections);walls.box(x,0,z,1.15,h+.7,1.15,Math.atan2(x,z))}
 }
 const ground=add('Event floor',(['Concert','Esports','Multipurpose','Custom','Auditorium'].includes(c.type)?'#2b3541':c.type==='Basketball'?'#b08656':c.type==='Tennis'?'#457c91':c.fieldColor));if(!c.cadModel?.replace)ground.disk(ring(c.shape,a+2.3,b+2.3),0.025);
 if(!c.cadModel?.replace&&!c.hidden.includes('Field & stage')){
 const lines=add('Field markings','#eef0df'),field=add('Playing surface',c.fieldColor);const w=c.width,l=c.length;
 const border=(x,z,W,L,y=.065)=>{lines.line(x-W/2,z-L/2,x+W/2,z-L/2,y);lines.line(x-W/2,z+L/2,x+W/2,z+L/2,y);lines.line(x-W/2,z-L/2,x-W/2,z+L/2,y);lines.line(x+W/2,z-L/2,x+W/2,z+L/2,y)};
 const circle=(x,z,r,y=.075)=>{for(let i=0;i<60;i++){let u=i/60*TAU,v=(i+1)/60*TAU;lines.line(x+Math.cos(u)*r,z+Math.sin(u)*r,x+Math.cos(v)*r,z+Math.sin(v)*r,y,.1)}};
 if(c.type==='Football'||c.type==='Athletics'){let W=Math.min(w*.89,68),L=Math.min(l*.9,105);if(c.type==='Athletics'){let track=add('Running track','#a45144');track.strip(ring('Oval',a-12,b-12),ring('Oval',a+1,b+1),.052,.052,0,1,160);for(let i=0;i<8;i++)lines.strip(ring('Oval',a-12+i*1.6,b-12+i*1.6),ring('Oval',a-12+i*1.6+.08,b-12+i*1.6+.08),.071,.071,0,1,120);W=Math.min(W,w-28);L=Math.min(L,l-28)}
 field.plane(0,.055,0,W,L);let stripes=add('Mown grass','#4f7958');for(let i=0;i<10;i+=2)stripes.plane(0,.058,-L/2+(i+.5)*L/10,W,L/10);border(0,0,W,L,.08);lines.line(-W/2,0,W/2,0,.08);circle(0,0,Math.min(9.15,W*.18),.085);for(let sign of [-1,1]){border(0,sign*(L/2-8),Math.min(40,W*.65),16,.085);border(0,sign*(L/2-2.75),Math.min(18,W*.3),5.5,.09);let goal=add('Goal frame','#e3e8e9');goal.box(-3.65,0,sign*(L/2+.3),.15,2.4,.15);goal.box(3.65,0,sign*(L/2+.3),.15,2.4,.15);goal.box(0,2.4,sign*(L/2+.3),7.45,.15,.15)}}
 else if(c.type==='Cricket'){let boundary=ring('Oval',a-3,b-3);lines.strip(boundary,ring('Oval',a-2.7,b-2.7),.065,.065,0,1,160);let wicket=add('Cricket wicket','#bda375');wicket.plane(0,.07,0,3.1,20.12);for(let z of [-8.8,8.8]){lines.line(-1.5,z,1.5,z,.08,.1);for(let x of [-.23,0,.23])wicket.box(x,.075,z,.055,.72,.055)}}
 else if(c.type==='Basketball'||c.type==='Tennis'){let W=Math.min(w*.85,c.type==='Basketball'?15:10.97),L=Math.min(l*.85,c.type==='Basketball'?28:23.77);let court=add('Court surface',c.type==='Basketball'?'#cda36c':'#447e9e');court.plane(0,.06,0,W,L);border(0,0,W,L,.075);lines.line(-W/2,0,W/2,0,.08);if(c.type==='Basketball'){circle(0,0,1.8);for(let sign of [-1,1]){border(0,sign*(L/2-2.9),4.9,5.8);circle(0,sign*(L/2-5.8),1.8);let hoops=add('Basketball supports','#e8e9eb');hoops.box(0,0,sign*(L/2+1),.18,3.8,.18);hoops.box(0,3.1,sign*(L/2-.2),1.8,1.05,.12);let rim=add('Hoop','#e87839');rim.box(0,3.05,sign*(L/2-.5),.49,.07,.53)}}else{for(let x of [-W/2+.9,W/2-.9])lines.line(x,-L/2,x,L/2,.081);for(let z of [-6.4,6.4])lines.line(-W/2+.9,z,W/2-.9,z,.081);lines.line(0,-6.4,0,6.4,.081);let net=add('Tennis net','#d4dce0');net.box(0,0,0,W+1,1,.055)}}
 if(isStage(c)){let [x,z]=stageCenter(c,b),stage=add('Stage platform','#46566a');stage.box(x,0,z,c.stageWidth,c.stageHeight,c.stageDepth);let trim=add('Stage edge','#9b8be2');trim.box(x,c.stageHeight-.07,z+c.stageDepth/2,c.stageWidth,.09,.15);let ledTrim=add('Runway lighting','#c7a3ff');for(let [X,Z,W,D] of parts.slice(1)){stage.box(X,0,Z,W,c.stageHeight,D);for(let sign of [-1,1]){ledTrim.box(X+sign*(W/2-.08),c.stageHeight+.01,Z,.16,.045,D);ledTrim.box(X,c.stageHeight+.01,Z+sign*(D/2-.08),W,.045,.16)}}if(c.screens){let screen=add('LED wall','#151f35'),led=add('LED screen','#796cc1');screen.box(x,c.stageHeight,z-c.stageDepth/2+1,c.stageWidth*.85,10,.65);led.box(x,c.stageHeight+.6,z-c.stageDepth/2+1.36,c.stageWidth*.79,8.4,.09);for(let sign of [-1,1]){screen.box(x+sign*(c.stageWidth/2+1),0,z,2.2,7,2.2)}}if(c.type==='Esports'){let desk=add('Gaming desks','#667a95');for(let i=0;i<10;i++){let X=x+(i-4.5)*c.stageWidth/11;desk.box(X,c.stageHeight,z,1.6,1,1.3);desk.box(X,c.stageHeight+1,z-.25,.8,.6,.15)}}}
 }
 if(!replace&&c.roofStyle!=='Open'&&!c.hidden.includes('Roof')){let roof=add('Roof canopy','#8293a1'),beam=add('Roof support','#b4c3cc');let roofY=h+7,inner=ring(c.shape,a+out-(c.roofStyle==='Partial'?5:Math.min(out,12)),b+out-(c.roofStyle==='Partial'?5:Math.min(out,12))),upper=ring(c.shape,a+out+1.2,b+out+1.2);roof.strip(inner,upper,roofY+1.4,roofY,0,1,160);if(c.roofStyle==='Closed')roof.disk(inner,roofY+1.4);if(c.roofStyle==='Retractable'){let left=add('Retractable panels','#9aa9b5');left.strip(ring(c.shape,Math.max(1,a*.42),Math.max(1,b*.42)),inner,roofY+1.65,roofY+1.4,0,1,160)}for(let i=0;i<c.sections;i++){let [x,z]=outer.at(i/c.sections);beam.box(x,h,z,.37,7,.37)}}
 if(!replace&&c.lights&&!c.hidden.includes('Lighting')){let pole=add('Lighting towers','#74828e'),lamp=add('Floodlight panels','#ffe7b0');for(let t of [.125,.375,.625,.875]){let [x,z]=outer.at(t);if(c.roofStyle==='Closed')continue;let rot=Math.atan2(x,z);pole.box(x,h/2,z,.55,h/2+11,.55);pole.box(x,h+10.8,z,6,.5,1,rot);lamp.box(x,h+10.25,z,5.6,.55,.8,rot)}}
 if(c.columnCount&&!c.hidden.includes('Structure')){let pillars=add('Perimeter pillars','#acb9c2'),r=ring(c.shape,a+out+2,b+out+2);for(let i=0;i<c.columnCount;i++){let [x,z]=r.at(i/c.columnCount);pillars.box(x,0,z,c.columnSize,c.columnHeight,c.columnSize);pillars.box(x,0,z,c.columnSize*1.55,.5,c.columnSize*1.55)}}
 for(let o of c.objects){if(c.hidden.includes(o.id))continue;construct(o,add)}
 if(c.concourse){let walkway=add('Concourse paving','#53606a'),trim=add('Wayfinding stripe','#efb454');walkway.strip(outer,ring(c.shape,a+out+8,b+out+8),.02,.02);trim.strip(ring(c.shape,a+out+2,b+out+2),ring(c.shape,a+out+2.2,b+out+2.2),.05,.05)}
 if(!replace&&c.type==='Auditorium'){let wood=add('Oak wall panelling','#955736'),gold=add('Aisle lamps','#ffda86'),velvet=add('Velvet curtains','#872339');let [x,z]=stageCenter(c,b);for(let side of [-1,1]){for(let j=0;j<9;j++)velvet.box(x+side*(c.stageWidth/2+.22*j),0,z-c.stageDepth/2+2+Math.sin(j)*.22,.24,10,.38);for(let j=0;j<18;j++){let Z=(j-8.5)*b/10;wood.box(side*(a+out-.4),0,Z,.5,h+4,b/11);gold.box(side*(a+out-.7),h+2,Z,.22,.45,.55)}}}
 if(!replace&&!c.hidden.includes('Structure')){
 const glazing=add('Facade glazing','#284659'),frames=add('Brushed metal mullions','#a5b5be'),cap=add('Perimeter fascia','#273444'),accent=add('Fascia light strip','#ffc688')
 let rim=ring(c.shape,a+out+.23,b+out+.23),edge=ring(c.shape,a+out+.48,b+out+.48)
 for(let i=0;i<c.sections;i++){
 if(c.openSections.includes(i+1))continue
 let u=i/c.sections+.007,v=(i+1)/c.sections-.007,Y=h+.72
 cap.strip(edge,edge,Y-.42,Y,u,v,10);accent.strip(edge,edge,Y-.51,Y-.42,u,v,10)
 if(h>3.4){
 glazing.strip(rim,rim,Y-2.4,Y-.53,u,v,12)
 for(let j=0;j<=10;j++){let [x,z]=rim.at(u+(v-u)*j/10);frames.box(x,Y-2.45,z,.13,1.96,.13)}
 }
 }
 }
 if(!c.cadModel?.replace&&isStage(c)&&!c.hidden.includes('Field & stage')&&c.screens){
 let [x,z]=stageCenter(c,b),Z=z-c.stageDepth/2+1.42,w=c.stageWidth*.76
 let pixels=['#b2a0fa','#8f81e2','#a2ccf5','#9c89f7'].map((color,i)=>add('LED equalizer '+i,color))
 for(let j=0;j<48;j++){let t=j/47,H=.34+5.8*Math.abs(Math.sin(11*t)*Math.cos(8*t+.5));pixels[j%4].box(x+w*(t-.5),c.stageHeight+4.8-H/2,Z,w/64,H,.03)}
 }
 buildRoutes(c.routes,add,m,cut);
 let archExtent=c.architecture.elements.flatMap(e=>e.points.flatMap(([x,z])=>[Math.abs(x)+e.width+(e.kind==='Seating block'?e.rows*e.depth:0),Math.abs(z)+e.width+(e.kind==='Seating block'?e.rows*e.depth:0)]));let archMax=archExtent.length?Math.max(...archExtent):0;let archHeight=Math.max(0,...c.architecture.elements.map(e=>e.y+(e.kind==='Seating block'?e.rows*e.rise:e.height)));
 let studyResult=enrich(c,add,outer,h,data.seats,m)
 let cv=cvalues({config:c,seats:data.seats,stageTarget:isStage(c)?[stageCenter(c,b)[0],c.stageHeight,stageCenter(c,b)[1]]:customTarget(c)})
 for(let s of data.seats){s.cValue=cv.get(s.id).value;s.front=cv.get(s.id).front;s.present=populated(s,c.studio.density)}
 let colors=[...c.seatColors,...palette];let seats=data.seats,groups=colors.map((col,i)=>({name:catNames[i],color:rgb(col),seats:seats.filter(s=>s.cat===i)}));let accessible=seats.filter(s=>s.accessible).length,blocked=seats.filter(s=>s.blocked).length;
 return {studyResult,conflicts:data.conflicts,suppressed,config:c,meshes:m.filter(x=>x.indices.length),groups,seats,rows,capacity:seats.length-blocked,seatCount:seats.length,accessible,blocked,tierCounts:data.tierCounts,sectionCounts:data.sectionCounts,extent:[Math.max(c.cadModel?.replace?10:a+out+9,archMax,cadBounds.extent[0]+3),Math.max(c.cadModel?.replace?10:b+out+9,archMax,cadBounds.extent[1]+3)],height:Math.max(c.cadModel?.replace?2:h+12,archHeight,cadBounds.height),stageTarget:isStage(c)?[...stageCenter(c,b).slice(0,1),c.stageHeight+1,stageCenter(c,b)[1]]:customTarget(c),warnings:[...(suppressed?[suppressed+' manual seats excluded because of overlaps or boundaries.']:[]),...(parts.some(([x,z,w,d])=>Math.abs(x)+w/2>a||Math.abs(z)+d/2>b)?['Stage extends beyond the event area. Shorten the runway or resize the platform.']:[]),...(Math.abs(seats.length-c.capacity)/c.capacity>.1?['Generated capacity differs from the target; adjust dimensions, rows or tiers.']:[]),...(c.roofStyle==='Closed'?['Roof is included in exports. Hide it in the viewport to edit seats.']:[]),...(seats.length>=64000?['Large venue: rows limited to keep browser memory manageable.']:[])]};
}
// Portable GLB, including standards-based GPU instanced seat nodes.
export function makeGLB(scene){let chunks=[],views=[],accessors=[],materials=[],meshes=[],nodes=[],offset=0;function buffer(array,target){let pad=(4-array.byteLength%4)%4;let id=views.length;views.push({buffer:0,byteOffset:offset,byteLength:array.byteLength,...(target?{target}:{})});chunks.push(new Uint8Array(array.buffer,array.byteOffset,array.byteLength));if(pad)chunks.push(new Uint8Array(pad));offset+=array.byteLength+pad;return id}function acc(array,type,componentType,target,bounds=false){let n=type==='VEC3'?3:type==='VEC4'?4:1,o={bufferView:buffer(array,target),componentType,count:array.length/n,type};if(bounds){o.min=Array(n).fill(Infinity);o.max=Array(n).fill(-Infinity);for(let i=0;i<array.length;i++){o.min[i%n]=Math.min(o.min[i%n],array[i]);o.max[i%n]=Math.max(o.max[i%n],array[i])}}accessors.push(o);return accessors.length-1}function mesh(m,color=m.color,name=m.name){let material=materials.push({name,pbrMetallicRoughness:{baseColorFactor:[...color,1],metallicFactor:/steel|metal|frame/i.test(name)?.68:.02,roughnessFactor:/glass/i.test(name)?.18:/steel|metal/i.test(name)?.36:/timber|wood/i.test(name)?.56:.82},doubleSided:true})-1;return meshes.push({name,primitives:[{attributes:{POSITION:acc(new Float32Array(m.positions),'VEC3',5126,34962,true),NORMAL:acc(new Float32Array(m.normals),'VEC3',5126,34962)},indices:acc(new Uint32Array(m.indices),'SCALAR',5125,34963),material}]})-1}
 for(let m of scene.meshes)nodes.push({name:m.name,mesh:mesh(m)});
 for(let g of scene.groups){if(!g.seats.length)continue;let pos=new Float32Array(g.seats.length*3),scale=new Float32Array(g.seats.length*3),rot=new Float32Array(g.seats.length*4);g.seats.forEach((s,i)=>{pos.set([s.x,s.y,s.z],i*3);scale.set([s.size,1,s.size],i*3);rot.set([0,Math.sin(s.rotation/2),0,Math.cos(s.rotation/2)],i*4)});nodes.push({name:g.name+' seats',mesh:mesh(seatBase(),g.color,g.name),extensions:{EXT_mesh_gpu_instancing:{attributes:{SCALE:acc(scale,'VEC3',5126,34962),TRANSLATION:acc(pos,'VEC3',5126,34962),ROTATION:acc(rot,'VEC4',5126,34962)}}}})}
 let json={asset:{version:'2.0',generator:'ArenaForge Studio'},scene:0,scenes:[{nodes:nodes.map((_,i)=>i)}],nodes,meshes,materials,accessors,bufferViews:views,buffers:[{byteLength:offset}],extensionsUsed:['EXT_mesh_gpu_instancing'],extensionsRequired:['EXT_mesh_gpu_instancing']};let j=new TextEncoder().encode(JSON.stringify(json)),jlen=(j.length+3)&~3,total=12+8+jlen+8+offset,file=new Uint8Array(total),v=new DataView(file.buffer);v.setUint32(0,0x46546c67,true);v.setUint32(4,2,true);v.setUint32(8,total,true);v.setUint32(12,jlen,true);v.setUint32(16,0x4e4f534a,true);file.fill(32,20,20+jlen);file.set(j,20);v.setUint32(20+jlen,offset,true);v.setUint32(24+jlen,0x004e4942,true);let p=28+jlen;for(let c of chunks){file.set(c,p);p+=c.byteLength}return file;}
export function seatCSV(scene){return ['seat_id,tier,section,row,seat_number,category,x_m,y_m,z_m,rotation_y_rad,accessible,blocked,width_m,c_mm,front_seat,head_clearance_mm,view,glare,coverage',...scene.seats.map(s=>[s.id,s.tier,s.section,s.row,s.seat,s.category,s.x.toFixed(3),s.y.toFixed(3),s.z.toFixed(3),s.rotation.toFixed(5),s.accessible,s.blocked,(s.size*.43).toFixed(3),s.cValue,s.front,s.cValue==null?'':s.cValue-scene.config.studio.head,s.visibility||'unverified',s.glare,s.covered].join(','))].join('\n')}
export function seatJSON(s){return {schemaVersion:1,venueId:s.config.id,venueName:s.config.name,venueType:s.config.type,coordinateSystem:'right-handed Y-up',units:'metres',capacity:s.capacity,seatCount:s.seatCount,seats:s.seats.map(({cat,...x})=>({...x,visibility:x.visibility||'unverified'}))}}
export function svgPlan(s){let [a,b]=s.extent,scale=1000/(2*Math.max(a,b)),w=2*a*scale,h=2*b*scale;let [innerA,innerB]=dimensions(s.config),boundary=ring(s.config.shape,innerA,innerB),path=Array.from({length:128},(_,i)=>boundary.at(i/128).map(x=>x.toFixed(2)).join(',')).join(' ');return '<svg xmlns="http://www.w3.org/2000/svg" width="'+w+'" height="'+h+'" viewBox="'+[-a,-b,2*a,2*b].join(' ')+'"><rect x="'+(-a)+'" y="'+(-b)+'" width="'+(2*a)+'" height="'+(2*b)+'" fill="#f3f5f7"/><polygon points="'+path+'" fill="#cad5ce"/>'+platforms(s.config).map(([x,z,w,d])=>'<rect x="'+(x-w/2)+'" y="'+(z-d/2)+'" width="'+w+'" height="'+d+'" fill="#62578b"/>').join('')+s.config.objects.filter(o=>!s.config.hidden.includes(o.id)).map(o=>'<rect x="'+(o.x-o.width/2)+'" y="'+(o.z-o.depth/2)+'" width="'+o.width+'" height="'+o.depth+'" transform="rotate('+(-o.rotation)+' '+o.x+' '+o.z+')" fill="'+o.color+'"/>').join('')+s.config.shapes.filter(o=>!o.hide).map(o=>'<polygon points="'+o.points.map(p=>p.join(',')).join(' ')+'" fill="'+o.color+'"/>').join('')+s.config.architecture.elements.map(e=>e.kind==='Wall'?wallSegments(e).map(w=>'<rect x="'+(w.x-w.w/2)+'" y="'+(w.z-w.d/2)+'" width="'+w.w+'" height="'+w.d+'" transform="rotate('+(-w.rot*180/Math.PI)+' '+w.x+' '+w.z+')" fill="'+(w.glass?'#7caac4':e.color)+'"/>').join(''):e.kind==='Column'?'<rect x="'+(e.points[0][0]-e.width/2)+'" y="'+(e.points[0][1]-e.width/2)+'" width="'+e.width+'" height="'+e.width+'" fill="'+e.color+'"/>':['Floor','Roof'].includes(e.kind)?'<polygon points="'+e.points.map(p=>p.join(',')).join(' ')+'" fill="'+e.color+'" fill-opacity=".5"/>':'<polyline points="'+e.points.map(p=>p.join(',')).join(' ')+'" fill="none" stroke="'+e.color+'" stroke-width="'+e.width+'"/>').join('')+s.seats.map(p=>'<circle cx="'+p.x.toFixed(2)+'" cy="'+p.z.toFixed(2)+'" r=".23" fill="#'+(p.blocked?'a95555':p.accessible?'2b9b97':['bba06b','568b93','536b8e','6f7792'][Math.min(p.cat,3)])+'"/>').join('')+'</svg>'}

export function checkVisibility(scene,seat){
 const start=[seat.x,seat.y+1.13,seat.z],target=scene.stageTarget,vec=target.map((x,i)=>x-start[i]),len=Math.hypot(...vec),dir=vec.map(x=>x/(len||1));
 const dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],sub=(a,b)=>a.map((x,i)=>x-b[i]);
 let closest=null;for(let m of scene.meshes){if(['Foundation','Event floor','Playing surface','Mown grass','Running track','Court surface','Field markings','Stage platform','Stage edge','LED wall','LED screen'].includes(m.name))continue;let P=m.positions,I=m.indices;
 for(let j=0;j<I.length;j+=3){let a=P.slice(I[j]*3,I[j]*3+3),b=P.slice(I[j+1]*3,I[j+1]*3+3),c=P.slice(I[j+2]*3,I[j+2]*3+3),e1=sub(b,a),e2=sub(c,a),p=cross(dir,e2),det=dot(e1,p);if(Math.abs(det)<1e-8)continue;let tvec=sub(start,a),u=dot(tvec,p)/det;if(u<0||u>1)continue;let q=cross(tvec,e1),v=dot(dir,q)/det;if(v<0||u+v>1)continue;let distance=dot(e2,q)/det;if(distance>.3&&distance<len-.25&&(!closest||distance<closest.distance))closest={object:m.name,distance};}}
 return {obstructed:!!closest,object:closest?.object,distance:closest?.distance,target};
}

function customTarget(c){let o=c.shapes.find(o=>!o.hide&&['Stage','Moving stage','Rotating stage','Satellite'].includes(o.kind));if(!o)return [0,1,0];return [o.points.reduce((a,p)=>a+p[0],0)/o.points.length,o.y+o.height+1,o.points.reduce((a,p)=>a+p[1],0)/o.points.length]}
