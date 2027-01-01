import assert from 'node:assert/strict'
import {generate,preset,makeGLB,seatCSV,seatJSON,TYPES,checkVisibility,svgPlan} from './public/engine.js'
import {triangles} from './public/layout.js'
for(let type of Object.keys(TYPES)){
 let m=generate(preset(type));console.log(type,m.capacity,m.config.capacity)
 assert.equal(m.seats.length,new Set(m.seats.map(s=>s.id)).size)
 assert(m.seats.every(s=>[s.x,s.y,s.z,s.rotation,s.size].every(Number.isFinite)))
 assert.equal(m.capacity,m.seatCount-m.blocked)
 assert.equal(m.seatCount,Object.values(m.sectionCounts).reduce((a,b)=>a+b,0))
}
const p=[[-5,-4],[5,-4],[5,4],[0,1],[-5,4]]
assert.equal(triangles(p).length,3)
let c={...preset(),rows:4,stage:'Box loop',floor:false,shapes:[{kind:'Stage',id:'abc',name:'Deck',points:p,height:1,y:0,color:'#abcdef',finish:'Timber'}],manual:[{id:'M-one',x:0,z:15},{id:'M-two',x:0,z:15},{id:'M-three',x:0,z:0}]}
let a=generate(c);assert.equal(a.suppressed,2);let first=a.seats.find(s=>s.tier)
let b=generate({...c,removed:[first.id],edits:{'M-one':{angle:30,number:7}},seatOverrides:{'M-one':'VVIP'}})
assert.equal(b.capacity,a.capacity-1);assert.equal(b.seats[0].seat,7);assert.equal(b.seats[0].category,'VVIP')
assert.equal(seatCSV(b).split('\n').length-1,b.seatCount);assert.equal(seatJSON(b).seats.length,b.seatCount)
assert.equal(generate(JSON.parse(JSON.stringify(b.config))).seatCount,b.seatCount)
assert(svgPlan(b).includes('#abcdef'))
let file=makeGLB(b),v=new DataView(file.buffer),j=JSON.parse(new TextDecoder().decode(file.slice(20,20+v.getUint32(12,true))));assert.equal(j.nodes.filter(n=>n.extensions).reduce((a,n)=>a+j.accessors[n.extensions.EXT_mesh_gpu_instancing.attributes.TRANSLATION].count,0),b.seatCount);assert(j.nodes.some(x=>x.name==='Deck'))
let d=generate({...c,objects:[{type:'Pillar',name:'Pillar',x:0,z:8,width:2,height:10,depth:2}]});assert(checkVisibility(d,d.seats[0]).obstructed)
console.log('Passed geometry, inventory, collision, round-trip, GLB and visibility assertions.')
import {analyse} from './public/sight.js'
import {library} from './public/parts.js'
let venue=generate({...preset('Auditorium'),stands:[{tiers:1,rise:1.25,rows:[2]}],objects:Object.entries(library).map(([type,[width,height,depth]],i)=>({type,name:type,id:'obj'+i,width,height,depth,x:30+i,z:0}))})
assert(venue.meshes.every(m=>m.positions.every(Number.isFinite)))
assert(venue.seats.filter(s=>s.section==='01').every(s=>s.row<=2))
let result=analyse({meshes:d.meshes,seats:[d.seats[0]],targets:[[0,2,-35],[20,2,-35]],screens:[],eye:1.13,crowd:false})
console.log('pillar score',result);assert(result[0].score<100)
let large=generate(preset('Concert'));console.time('sightlines');let all=analyse({meshes:large.meshes,seats:large.seats,targets:[large.stageTarget,[5,2,-41],[-5,2,-41]],screens:[],eye:1.13,crowd:true});console.timeEnd('sightlines');assert.equal(all.length,18000);console.log('visibility passed')
import {sampleVenue} from './public/samples.js'
let hall=generate(preset('Auditorium'))
let rows=analyse({...hall,...sampleVenue(hall.config,hall),eye:1.13})
assert(rows.filter(r=>r.score===100).length>500)
import {merge} from './public/sync.js'
import {segments} from './public/routes.js'
const routes=[{points:[[0,12],[0,55],[4,58]],width:4,cut:true,name:'South exit'}]
const routed=generate({...hall.config,routes})
assert.equal(segments(routes).at(-1).length,5)
assert(routed.capacity<hall.capacity)
assert.equal(generate({...routed.config,routes:[]}).capacity,hall.capacity)
assert(routed.meshes.some(m=>m.name==='Path · South exit'))
assert(merge({a:1,b:2},{a:3,b:2},{a:1,b:5}).b===5)
assert.throws(()=>merge({a:1},{a:2},{a:3}))
assert.equal(merge({removed:[]},{removed:['a']},{removed:['b']}).removed.length,2)
console.log('Route geometry, reversibility and merge checks passed')
let ramps=generate({...hall.config,routes:[{name:'Steps',width:2,stairs:true,cut:true,points:[[0,10,5],[3,19,1],[5,35]]}]})
assert(!ramps.config.routes[0].cut)
assert(ramps.meshes.find(m=>m.name==='Path · Steps').positions.every(Number.isFinite))
assert.equal(ramps.capacity,hall.capacity)
console.log("Staircase and overlay checks passed")
import {solar,study,defaults,cvalues,insideCone} from './public/study.js'
import {stamp,reconcile} from './public/sync.js'
let A=structuredClone(hall.config),B=structuredClone(A)
A.name='Concurrent';B.width+=5;stamp(hall.config,A);stamp(hall.config,B)
assert.deepEqual(reconcile(A,B),reconcile(B,A));assert.equal(reconcile(A,B).width,B.width)
let C=structuredClone(hall.config);C.name='Test';stamp(hall.config,C);assert.deepEqual(reconcile(A,C),reconcile(C,A))
let noon=solar({...defaults,lat:0,lon:0,zone:0,date:'2026-03-20',hour:12})
assert(noon.alt>87)
let pair=cvalues({config:{stage:'Center',spacing:.55},stageTarget:[0,0,0],seats:[{id:'a',x:0,y:0,z:9,row:1,tier:1,section:'01'},{id:'b',x:0,y:.2,z:10,row:2,tier:1,section:'01'}]},1)
assert.equal(pair.get('b').value,80)
let match=generate({...preset('Football'),studio:{sun:true,date:'2026-12-31',hour:15,logo:Array(384).fill('#ff0000'),density:25,throwM:85,coverage:'Speakers'},objects:[{id:'g',type:'Main gantry',width:7,depth:3,height:3,x:0,y:9,z:-61,rotation:0},{id:'s',type:'Line array',width:1,height:4,depth:1,x:0,y:4,z:0,rotation:0}]})
console.log(match.studyResult.shaded,match.studyResult.report.length,match.seats.filter(s=>s.present).length)
assert(match.studyResult.shaded>0&&match.studyResult.report.length===16)
assert(match.seats.some(s=>s.covered));assert(!match.seats.some(s=>insideCone(s,match.config.objects[1],defaults)))
assert(match.meshes.every(m=>m.positions.every(Number.isFinite)))
assert(sampleVenue(match.config,match).targets.length===19)
console.log('Concurrent edits, sightlines, sun, camera and speaker tests passed')

const {cleanArchitecture,wallSegments}=await import('./public/architect.js');
const {buildNetwork,Flow}=await import('./public/navigation.js');
const arch=cleanArchitecture({replace:true,elements:[
 {id:'wall',kind:'Wall',points:[[-6,0],[6,0]],height:3,width:.2,openings:[{kind:'Door',position:.5,width:2,height:2.2}]},
 {id:'floor',kind:'Floor',points:[[-9,-9],[9,-9],[9,9],[-9,9]],height:.15},
 {id:'seats',kind:'Seating block',points:[[-6,8],[6,8]],rows:3,pitch:.6}
]});
let aDoc=preset('Custom');aDoc.architecture=arch;aDoc.routes=[{name:'Open doorway',width:2,points:[[0,-5],[0,5]]},{name:'Through wall',width:2,points:[[4,-5],[4,5]]},{name:'Connected exit',width:2,points:[[0,5],[0,7]]}];
let aScene=generate(aDoc),network=buildNetwork(aScene),accessiblePath=network.shortest(network.starts[0].id,[network.ends[2].id]);
if(aScene.seats.length!==60||!aScene.meshes.some(m=>m.name.includes('Architecture'))||!accessiblePath||network.shortest(network.starts[1].id,[network.ends[1].id]))throw Error('Architecture or collision network regression');
let crowdTest=new Flow(network,30,1.2,[network.ends[2].id]);for(let i=0;i<2500;i++)crowdTest.step(.1);
if(crowdTest.finished!==20||crowdTest.stranded!==10)throw Error('Crowd accounting regression: '+crowdTest.finished+' / '+crowdTest.stranded);
console.log('Architecture, door aperture, connected routes, blocked wall and pedestrian conservation passed');
const {stamp:stampArch,reconcile:reconcileArch}=await import('./public/sync.js');
let baseArch=JSON.parse(JSON.stringify(aDoc)),localArch=JSON.parse(JSON.stringify(aDoc)),remoteArch=JSON.parse(JSON.stringify(aDoc));
localArch.architecture.elements[0].height=5;remoteArch.architecture.elements[1].color='#aabbcc';
stampArch(baseArch,localArch);stampArch(baseArch,remoteArch);
let mergedArch=reconcileArch(localArch,remoteArch);
assert.equal(mergedArch.architecture.elements.find(e=>e.id==='wall').height,5);
assert.equal(mergedArch.architecture.elements.find(e=>e.id==='floor').color,'#aabbcc');
console.log('Concurrent architectural element field edits preserved');
