import {renderStudio} from './render-studio.js';
import {cadImportEditor} from './cad-import.js';
import {navigationEditor,collisionIndex} from './navigation.js';
import {blueprintEditor} from './blueprint.js';
import {sampleVenue} from './samples.js'
import {library} from './parts.js';
import {categories,inside,triangles,cross} from './layout.js';
import {TYPES,SHAPES,preset,sanitize,generate,makeGLB,seatCSV,seatJSON,svgPlan,uid,checkVisibility,floorAllowed,platforms} from './engine.js';
import {Renderer,SoftwareRenderer} from './renderer.js';
const $=q=>document.querySelector(q),$$=q=>Array.from(document.querySelectorAll(q)),esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),fmt=n=>Number(n).toLocaleString('en-IN'),money=n=>Number(n).toFixed(2),clone=o=>JSON.parse(JSON.stringify(o));
const paths={logo:'<path d="M3 9.5 12 4l9 5.5v9L12 23l-9-4.5z"/><path d="m3 9.5 9 5 9-5M12 14.5V23M7 7l10 5.8"/>',box:'<path d="m12 3 9 5-9 5-9-5 9-5ZM3 8v9l9 5 9-5V8M12 13v9"/>',plus:'<path d="M12 5v14M5 12h14"/>',folder:'<path d="M3 6h6l2 2h10v12H3z"/>',save:'<path d="M4 3h13l4 4v14H3V3zM8 3v6h8V3M7 21v-8h10v8"/>',download:'<path d="M12 3v12m-5-5 5 5 5-5M4 17v4h16v-4"/>',upload:'<path d="M12 16V4m-5 5 5-5 5 5M4 17v4h16v-4"/>',undo:'<path d="M9 5 4 10l5 5M4 10h9a7 7 0 0 1 7 7"/>',redo:'<path d="m15 5 5 5-5 5m5-5h-9a7 7 0 0 0-7 7"/>',chevron:'<path d="m9 6 6 6-6 6"/>',down:'<path d="m6 9 6 6 6-6"/>',layers:'<path d="m12 3 10 6-10 6L2 9zM2 13l10 6 10-6M2 17l10 6 10-6"/>',seat:'<path d="M5 12V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v7M4 12h16v6H4zM6 18v3m12-3v3"/>',stadium:'<ellipse cx="12" cy="12" rx="10" ry="7"/><ellipse cx="12" cy="12" rx="6.5" ry="3.7"/><path d="M2 12v5c0 4 20 4 20 0v-5"/>',field:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M12 4v16M3 9h4v6H3m18-6h-4v6h4"/><circle cx="12" cy="12" r="3"/>',roof:'<path d="m2 11 10-7 10 7M5 10v10m14-10v10M2 20h20"/>',light:'<path d="M9 18h6m-5 4h4M8 14c-3-2-5-9 1-11 7-3 12 7 7 11-1 1-1 2-1 4H9z"/>',eye:'<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7-10-7-10-7z"/><circle cx="12" cy="12" r="3"/>',eyeOff:'<path d="m3 3 18 18M10 5c7-2 12 7 12 7s-2 3-5 5M6 6c-2 2-4 6-4 6s4 7 10 7c1 0 2 0 3-.5"/>',grid:'<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M3 15h18M9 3v18M15 3v18"/>',orbit:'<circle cx="12" cy="12" r="3"/><ellipse cx="12" cy="12" rx="11" ry="5" transform="rotate(-35 12 12)"/><ellipse cx="12" cy="12" rx="11" ry="5" transform="rotate(35 12 12)"/>',zoomIn:'<circle cx="10" cy="10" r="6"/><path d="m15 15 5 5M10 7v6M7 10h6"/>',zoomOut:'<circle cx="10" cy="10" r="6"/><path d="m15 15 5 5M7 10h6"/>',fit:'<path d="M9 3H3v6m12-6h6v6M3 15v6h6m12-6v6h-6"/><circle cx="12" cy="12" r="3"/>',monitor:'<rect x="3" y="4" width="18" height="13" rx="2"/><path d="M12 17v4M8 21h8"/>',music:'<path d="M9 18V5l12-2v13M9 8l12-2"/><ellipse cx="6" cy="18" rx="3" ry="2.5"/><ellipse cx="18" cy="16" rx="3" ry="2.5"/>',football:'<circle cx="12" cy="12" r="10"/><path d="m12 7 5 4-2 5H9l-2-5zM12 7V2m5 9 5-2m-7 7 3 4m-9-4-3 4m1-9L2 9"/>',cricket:'<path d="m3 21 4-4M7 17l9-12 4 3L9 20z"/><circle cx="19" cy="19" r="2.5"/>',basketball:'<circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2v20M5 5c11 3 11 11 0 14m14-14c-11 3-11 11 0 14"/>',tennis:'<circle cx="12" cy="12" r="10"/><path d="M4 5c9 1 14 7 15 14M5 19c1-9 7-14 14-15"/>',run:'<circle cx="15" cy="4" r="2"/><path d="m10 8 4-1 3 5 4 1M14 7l-4 7 4 3-1 5M10 14l-5 6H2M10 8l-5 3H2"/>',speaker:'<rect x="5" y="2" width="14" height="20" rx="2"/><circle cx="12" cy="8" r="2"/><circle cx="12" cy="16" r="4"/>',door:'<path d="M5 22V3h14v19M9 22V6l10-3M2 22h20M14 13h1"/>',kiosk:'<path d="M4 10v11h16V10M2 10l3-7h14l3 7M2 10h20M8 21v-7h8v7"/>',stage:'<path d="M3 16h18v5H3zM5 16V5h14v11M5 5h14M8 5v7m8-7v7"/>',close:'<path d="m6 6 12 12M18 6 6 18"/>',table:'<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M3 15h18M10 3v18"/>',settings:'<path d="M4 6h16M4 12h16M4 18h16"/><circle cx="8" cy="6" r="2" fill="currentColor"/><circle cx="16" cy="12" r="2" fill="currentColor"/><circle cx="11" cy="18" r="2" fill="currentColor"/>',file:'<path d="M4 3h10l6 6v12H4zM14 3v6h6M8 13h8m-8 4h8"/>',image:'<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8" cy="8" r="2"/><path d="m3 18 7-7 4 4 3-3 4 4"/>',zip:'<path d="M5 3h14v18H5zM12 3v3m0 2v3m0 2v3m-2 1h4v3h-4z"/>',trash:'<path d="M4 6h16M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7"/>',copy:'<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M16 8V3H3v13h5"/>',check:'<path d="m5 12 4 4L19 6"/>',moon:'<path d="M20 15a9 9 0 0 1-11-11 9 9 0 1 0 11 11z"/>',info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-8h.01"/>',help:'<circle cx="12" cy="12" r="9"/><path d="M9 9c0-4 7-4 7 0 0 3-4 2-4 5m0 3h.01"/>'};
const I=n=>'<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">'+(paths[n]||paths.box)+'</svg>';
const B=(label,id,icon='',classes='',title=label)=>'<button class="'+classes+'" data-act="'+id+'" title="'+esc(title)+'" aria-label="'+esc(title)+'">'+(icon?I(icon):'')+(label?esc(label):'')+'</button>';
const opts=(arr,value)=>arr.map(x=>'<option '+(x===value?'selected':'')+' value="'+esc(x)+'">'+esc(x)+'</option>').join('');
const F=(label,key,value,options={})=>'<div class="field"><label for="f-'+key+'">'+esc(label)+(options.unit?'<span>'+esc(options.unit)+'</span>':'')+'</label>'+(options.list?'<select id="f-'+key+'" data-key="'+key+'">'+opts(options.list,value)+'</select>':'<input id="f-'+key+'" data-key="'+key+'" value="'+esc(value)+'" type="'+(options.type||'number')+'" '+(options.min!=null?'min="'+options.min+'" ':'')+(options.max!=null?'max="'+options.max+'" ':'')+(options.step?'step="'+options.step+'" ':'')+'>')+'</div>';
const group=(title,html)=>'<section class="group"><h3>'+esc(title)+'</h3>'+html+'</section>';
const row=(...fields)=>'<div class="two">'+fields.join('')+'</div>';
const toggle=(label,key,on)=>'<div class="checkbox-row"><span>'+esc(label)+'</span><button data-toggle="'+key+'" role="switch" aria-label="'+esc(label)+'" aria-checked="'+!!on+'" class="switch '+(on?'on':'')+'"></button></div>';
const storage={draft:'arenaforge-draft-v1',projects:'arenaforge-projects-v1',first:'arenaforge-started'};
function read(key,fallback){try{return JSON.parse(localStorage.getItem(key))??fallback}catch{return fallback}}
function write(key,value){try{localStorage.setItem(key,JSON.stringify(value));return true}catch{return false}}
let saved=read(storage.projects,[]);if(!Array.isArray(saved))saved=[];
let placement='',batch=1,visibilityResult=null;
let draftRecord=read(storage.draft,null),config=sanitize(draftRecord&&!draftRecord.archiveRef?draftRecord:preset('Concert','Horizon Arena')),model,renderer,selection='Venue',leftTab='scene',inspectorTab='properties',past=[],future=[],selectedSeat=null,wizard=null,curModal='',toastTimer,view='Orbit',showRoof=false,showGrid=true,filter='',seatPage=0,filterCat='All categories',workTimer;
const app=$('#app');
app.innerHTML='<div class="app"><header class="topbar"><div class="brand"><span class="logo">'+I('stadium')+'</span><div>ArenaForge<span class="subbrand">STUDIO V11</span></div></div><div class="vline"></div><input class="project-name" id="projectName" aria-label="Project name" value="'+esc(config.name)+'"><span class="save-state" id="saveState">Local project</span><button class="mobile-tree-btn" id="mobile-tree" aria-controls="left" aria-expanded="false">Layers</button><div class="top-actions"><a class="studio-home" href="/" title="ArenaForge homepage">Home</a><a class="studio-home" href="/docs" target="_blank" rel="noopener">Help</a>'+B('Studio tools','tools8','layers')+B('Sightlines','vision','eye')+B('Edit plan','plan','layers','primary')+B('New','new','plus','hide-mobile')+B('','open','folder','icon-btn','Open projects')+'<div class="vline"></div>'+B('','undo','undo','icon-btn desktop-only','Undo (Ctrl+Z)')+B('','redo','redo','icon-btn desktop-only','Redo (Ctrl+Shift+Z)')+B('Save','save','save','')+B('Export','export','download','primary')+'</div></header><div class="app-body"><aside class="side left" id="left"></aside><main class="main"><div class="viewport-header"><div class="crumbs">'+I('box')+' <span class="optional">Design</span>'+I('chevron')+'<strong id="viewportName">3D viewport</strong></div><div class="view-tools" id="viewTools"></div></div><div class="scene-wrap"><canvas id="canvas" aria-label="Interactive 3D venue model" tabindex="0"></canvas><div class="view-overlay"><div class="stage-tag"><span class="dot"></span><span id="sceneTag">3D venue</span></div></div><div class="canvas-tools">'+B('','fit','fit','','Fit venue')+B('','zoomIn','zoomIn','','Zoom in')+B('','zoomOut','zoomOut','','Zoom out')+B('','toggleRoof','roof','','Show / hide roof')+B('','toggleGrid','grid','','Show / hide grid')+B('','fullscreen','fit','','Fullscreen viewport')+'</div><div class="hint" id="viewHint">Drag to orbit · Scroll to zoom · Click an individual seat</div><div class="legend" id="legend"></div><div class="axis"><svg viewBox="0 0 80 80"><circle cx="40" cy="40" r="29" fill="#1c242b" stroke="#3d4a58"/><path d="M40 40 40 12" stroke="#91d196" stroke-width="2"/><path d="M40 40 66 54" stroke="#e1938b" stroke-width="2"/><path d="M40 40 16 56" stroke="#86b8ed" stroke-width="2"/><circle cx="40" cy="40" r="3" fill="#c3ccd4"/><text x="40" y="10" fill="#91d196" font-size="10" text-anchor="middle">Y</text><text x="70" y="58" fill="#e1938b" font-size="10">X</text><text x="6" y="62" fill="#86b8ed" font-size="10">Z</text></svg><span id="axisText">Perspective</span></div></div><div class="view-footer"><span id="viewMetrics"></span><span class="sep"></span><span id="dimMetrics"></span><span class="sep optional"></span><span class="optional" id="tierMetrics"></span><span style="margin-left:auto"></span>'+B('Seat data','data','table','ghost')+'</div></main><aside class="side right" id="right"></aside></div><footer class="bottom-status"><span id="statusText">Generating venue geometry…</span><span class="optional">Conceptual design • not certified architectural plans</span><span id="statusUnits">Metres · Y up</span></footer></div><div id="modalRoot"></div><input type="file" id="fileInput" accept=".json,application/json" hidden>';
const mobileTree=$('#mobile-tree');function closeMobileTree(){mobileTree?.setAttribute('aria-expanded','false');$('.app')?.classList.remove('mobile-tree-open')}
mobileTree?.addEventListener('click',()=>{let open=$('.app').classList.toggle('mobile-tree-open');mobileTree.setAttribute('aria-expanded',String(open));if(open)$('#left').scrollTop=0})
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeMobileTree()})
function toast(s,error=false){clearTimeout(toastTimer);$('.toast')?.remove();let el=document.createElement('div');el.className='toast'+(error?' error':'');el.setAttribute('role','status');el.textContent=s;document.body.appendChild(el);toastTimer=setTimeout(()=>el.remove(),3700)}
function setStatus(s){$('#statusText').textContent=s}
function saveDraft(){let p=config;checkpoint(p);let small=write(storage.draft,p);snapshot(p).then(ok=>{if(config!==p||!ok||small)return;let stored=write(storage.draft,{archiveRef:p.id});if(stored)$('#saveState').textContent='Saved in device database';else setStatus('Device database saved. Use Recover to reopen this large model.')});return small}
let dbOpen;
function archiveDB(){return dbOpen??=new Promise((resolve,reject)=>{let req=indexedDB.open('ArenaForgeRecovery',2);req.onupgradeneeded=()=>{let db=req.result;if(!db.objectStoreNames.contains('projects'))db.createObjectStore('projects');if(!db.objectStoreNames.contains('versions')){let v=db.createObjectStore('versions',{keyPath:'key'});v.createIndex('project','project')}};req.onsuccess=()=>{req.result.onversionchange=()=>{req.result.close();dbOpen=null};resolve(req.result)};req.onerror=()=>{dbOpen=null;reject(req.error)};req.onblocked=()=>{dbOpen=null;reject(Error('Close other Studio tabs to upgrade recovery storage'))}})}
const lastCheckpoint=new Map();
async function checkpoint(p,force=false){
 const now=Date.now();if(!force&&now-(lastCheckpoint.get(p.id)||0)<300000)return false;
 // Keep at most five versioned copies per project, plus the latest autosave.
 lastCheckpoint.set(p.id,now);
 try{let db=await archiveDB();return await new Promise(resolve=>{let tx=db.transaction('versions','readwrite'),store=tx.objectStore('versions'),lookup=store.index('project').getAll(p.id);lookup.onsuccess=()=>{let versions=lookup.result.sort((a,b)=>b.time-a.time);if(!force&&versions[0]&&now-versions[0].time<300000)return;store.put({key:p.id+':'+now,project:p.id,time:now,doc:p});for(let old of versions.slice(4))store.delete(old.key)};tx.oncomplete=()=>resolve(true);tx.onabort=()=>{lastCheckpoint.delete(p.id);resolve(false)};tx.onerror=()=>resolve(false)})}catch{lastCheckpoint.delete(p.id);return false}
}
async function snapshot(p){try{let db=await archiveDB();return await new Promise(resolve=>{let tx=db.transaction('projects','readwrite');tx.objectStore('projects').put(p,p.id);tx.oncomplete=()=>resolve(true);tx.onabort=()=>resolve(false);tx.onerror=()=>resolve(false)})}catch{return false}}
async function lookupArchive(id){let db=await archiveDB();return new Promise((resolve,reject)=>{let req=db.transaction('projects').objectStore('projects').get(id);req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error)})}
async function recovery(){try{
 let db=await archiveDB(),tx=db.transaction(['projects','versions']),latest=tx.objectStore('projects').getAll(),versions=tx.objectStore('versions').getAll();
 let [projects,history]=await Promise.all([latest,versions].map(req=>new Promise((resolve,reject)=>{req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error)})));
 let list=[...projects.map(p=>({doc:p,time:p.updated,kind:'Latest autosave'})),...history.map(v=>({doc:v.doc,time:v.time,kind:'Checkpoint'}))].sort((a,b)=>b.time-a.time);
 openModal('Recover local designs','Restore as a new copy without replacing your current project. Checkpoints are kept on this device (up to five per project). Download JSON for an independent backup.','<div class="button-row"><button id="checkpoint-now" class="primary">Create checkpoint now</button></div>'+(list.map((v,i)=>'<div class="project-card"><div class="info"><b>'+esc(v.doc.name)+'</b><small>'+esc(v.kind+' · '+new Date(v.time).toLocaleString())+'</small></div><button data-recover="'+i+'">Recover copy</button></div>').join('')||'No recovery copies.'),'','narrow');
 $('#checkpoint-now').onclick=async()=>{if(await checkpoint(config,true)){toast('Checkpoint saved');recovery()}else toast('Could not save checkpoint. Export JSON instead.',true)};
 $$('[data-recover]').forEach(b=>b.onclick=()=>{let p=list[+b.dataset.recover].doc;openProject({...p,name:p.name+' copy',id:uid()})});
 }catch{toast('Recovery unavailable. Import an exported project.',true)}}

function markSaved(){const ok=saveDraft();$('#saveState').textContent=ok?'Saved locally':'Unsaved changes';return ok}
let seq=0,pending=false,needFit=false,worker;
function rebuild(reset=false){
 if(document.querySelector(".nav-live-hud")){document.querySelector(".nav-live-hud").remove();renderer?.setMovingCrowd?.([])}
 visibilityResult=null;needFit||=reset;pending=true;let id=++seq,start=performance.now();setStatus('Building layout…');markSaved();
 function ready(scene){if(id!==seq)return;invalidate();pending=false;reset=needFit;needFit=false;try{model=scene;config=model.config;crowd=config.studio.density>0;lamp8.className=config.studio.weather==='Rain'?'rain8':config.studio.weather==='Haze'?'haze8':config.studio.weather==='Floodlight fog'?'fog8':'';if(renderer){renderer.crowd=crowd;renderer.update(colored8(model),reset);renderer.showGrid=showGrid;renderer.showRoof=showRoof;renderer.draw()}if(selectedSeat){selectedSeat=model.seats.find(s=>s.id===selectedSeat.id)||null;if(!selectedSeat&&selection==='Seat')selection='Seating';if(view==='Seat')renderer?.setView(selectedSeat?'Seat':'Orbit')}renderPanels();refreshPlan();gizmo();markSaved();if(config.objects.some(v=>Object.hasOwn(rigs,v.type)||v.type==='Light tower')&&model.seats.length)runAnalysis()
 if(!read('studio8-seen',false)&&!location.hash&&!room&&!curModal&&!read(storage.projects,[]).length){write('studio8-seen',true);panel8(8)}
 setStatus('Geometry ready · '+fmt(model.seatCount)+' seat instances · '+Math.round(performance.now()-start)+' ms');}catch(e){console.error(e);toast('Generation failed: '+e.message,true);setStatus('Generation failed')}}
 function fallback(){if(id===seq)try{ready(generate(config))}catch(e){pending=false;toast(e.message,true)}}
 try{worker??=new Worker('./worker.js',{type:'module'});worker.onerror=()=>{worker.terminate();worker=null;fallback()};worker.onmessage=e=>{if(e.data.seq===id){if(e.data.error)fallback();else ready(e.data.scene)}};worker.postMessage({config,seq:id})}catch{fallback()}
}
function commit(next,reset=false){past.push(clone(config));while(past.length>40||past.length>3&&JSON.stringify(past[past.length-1]).length*past.length>12000000)past.shift();future=[];config=sanitize({...next,updated:Date.now()});change8();rebuild(reset)}
function undo(){if(!past.length)return;future.push(clone(config));config=past.pop();change8();rebuild();toast('Change undone')}
function redo(){if(!future.length)return;past.push(clone(config));config=future.pop();change8();rebuild();toast('Change restored')}
function choose(s){if(renderer?.moveMode){renderer.moveMode=false;$('.scene-wrap').classList.remove('move-mode')}selection=s;inspectorTab='properties';renderPanels()}
async function saveProject(){if(!room)config.updated=Date.now();let p=config,i=saved.findIndex(p=>p.id===config.id);if(i>=0)saved[i]=clone(config);else saved.unshift(clone(config));let listed=write(storage.projects,saved),draft=saveDraft(),archive=await snapshot(p);if(archive||listed&&draft){toast(listed?'Project saved on this device':'Project saved in device database · open via Recover');if(config===p)$('#saveState').textContent=draft?'Saved locally':'Saved in device database'}else toast('Storage unavailable. Export JSON to keep your project.',true)}
function openProject(p){if(!p)return;detach();closePlan();config=sanitize(p);placement='';past=[];future=[];selectedSeat=null;selection='Venue';renderer?.select(null);closeModal();rebuild(true);toast('Opened '+config.name)}
function renderPanels(){if(!model)return;$('#day8')?.remove()
 if(config.studio.sun){
 let q=document.createElement('label');q.id='day8'
 q.innerHTML='<b>'+clockText(config.studio.hour)+'</b><input aria-label="Local sun time" type="range" min="0" max="23.75" step=".25" value="'+Number(config.studio.hour)+'">'
 q.querySelector('input').oninput=e=>q.querySelector('b').textContent=clockText(+e.target.value)
 q.querySelector('input').onchange=e=>commit({...config,studio:{...config.studio,hour:+e.target.value}})
 $('.scene-wrap').append(q)
 }
 $('#projectName').value=config.name;$('#sceneTag').textContent=config.type+' · '+config.environment+' · '+config.shape;$('#viewMetrics').textContent=fmt(model.capacity)+' bookable seats';$('#dimMetrics').textContent=Math.round(model.extent[0]*2)+' × '+Math.round(model.extent[1]*2)+' m';$('#tierMetrics').textContent=config.tiers+' tiers · '+model.rows+' rows / tier';$('#legend').innerHTML=(renderer?.scene||model).groups.filter(g=>g.seats.length).map(g=>'<span><i style="background:rgb('+g.color.map(v=>Math.round(v*255)).join(',')+')"></i>'+esc(g.name)+'</span>').join('');document.querySelector('[data-act=undo]').disabled=!past.length;document.querySelector('[data-act=redo]').disabled=!future.length;renderLeft();renderRight();renderView()}
function renderView(){updateDock();gizmo();$('#viewTools').innerHTML=['Orbit','Top','Front','Seat'].map(v=>'<button data-view="'+v+'" class="'+(view===v?'selected':'')+'" '+(v==='Seat'&&!selectedSeat?'disabled title="Select a seat first"':'')+'>'+esc(v==='Seat'?'360° view':v)+'</button>').join('');$('#axisText').textContent=view==='Top'?'Top view':view==='Front'?'Elevation':view==='Seat'?'Seat preview':'Perspective';$('#viewHint').textContent=view==='Seat'&&renderer.walk?'WASD move · Q/E height · Drag to look':view==='Seat'?'Drag to look around · Seat-eye preview (approximate)':'Drag to orbit · Scroll to zoom · Click a seat for 360° view';$('[data-act=toggleRoof]').classList.toggle('selected',showRoof);$('[data-act=toggleGrid]').classList.toggle('selected',showGrid)}
const components=[['Venue','stadium'],['Structure','layers'],['Seating','seat'],['Field & stage','field'],['Roof','roof'],['Lighting','light']];
const libs=[...Object.keys(library).map(n=>[n,'box']),['Pillar','layers'],['Barrier','door'],['Screen','monitor'],['Speaker','speaker'],['Light tower','light'],['Entrance','door'],['Kiosk','kiosk'],['Platform','stage']];
function tree(item,ico,child=false,custom=false){let hidden=config.hidden.includes(item);return '<div class="tree-row '+(selection===item?'active ':'')+(child?'child':'')+'" data-select="'+esc(item)+'" role="button" tabindex="0">'+I(ico)+'<span class="name">'+esc(custom?config.objects.find(o=>o.id===item)?.name||item:item)+'</span>'+(item==='Venue'?'': '<button class="eye" data-eye="'+esc(item)+'" title="'+(hidden?'Show component':'Hide component')+'">'+I(hidden?'eyeOff':'eye')+'</button>')+'</div>'}
function renderLeft(){$('#left').innerHTML='<div class="side-header"><span>Project workspace</span>'+B('','new','plus','icon-btn','Create venue')+'</div><div class="new-tools9">'+B('Path-traced render','render10','eye')+B('Import CAD / BIM','cad10','upload')+B('Architecture','architecture9','layers')+B('Crowd & navigation','nav9','run')+'</div><div class="tabs"><button data-left="scene" class="'+(leftTab==='scene'?'active':'')+'">Scene</button><button data-left="library" class="'+(leftTab==='library'?'active':'')+'">Components</button></div>'+(leftTab==='scene'?'<div class="section-label">Scene hierarchy</div><div class="tree">'+components.map(([n,i],idx)=>tree(n,i,idx>0)).join('')+config.objects.map(o=>tree(o.id,libs.find(([x])=>x===o.type)?.[1]||'box',true,true)).join('')+'</div><div class="section-label">Venue statistics</div><div class="scene-summary"><div class="label">Generated capacity '+I('seat')+'</div><div class="num">'+fmt(model.capacity)+'</div><div class="label">Target: '+fmt(config.capacity)+'</div></div><div class="tree">'+B('Paths & exits','paths','layers','ghost')+B('Seat rows','rows8','seat','ghost')+B('Commands','commands8','grid','ghost')+B('Interiors','interior','door','ghost')+B('Seat inventory','data','table','ghost')+'</div><div class="left-note">Select an object in the scene hierarchy or click a seat in the viewport to inspect its properties.</div>':'<div class="section-label">Add to scene</div><div class="lib-grid">'+libs.map(([n,i])=>'<button class="lib-card" data-add="'+esc(n)+'" title="Add '+esc(n)+'">'+I(i)+esc(n)+'</button>').join('')+'</div><div class="left-note">Components are placed at the venue origin. Edit position, rotation and dimensions in the inspector.</div>');}
function renderRight(){let old=$('#right').dataset.sel;if(old!==selection)$('#right').scrollTop=0;$('#right').dataset.sel=selection;let html='<div class="side-header"><span>'+esc(selection==='Seat'?'Seat inspector':config.objects.find(o=>o.id===selection)?.name||selection)+'</span><button data-act="venueInspector" class="icon-btn ghost" title="Venue properties">'+I('settings')+'</button></div><div class="tabs"><button data-inspector="properties" class="'+(inspectorTab==='properties'?'active':'')+'">Properties</button><button data-inspector="analysis" class="'+(inspectorTab==='analysis'?'active':'')+'">Analysis</button></div>';if(inspectorTab==='analysis'){html+=analysisPanel();$('#right').innerHTML=html;return}
 if(selection==='Structure'){
 html+=standPanel()+group('Structural supports',row(F('Perimeter pillars','columnCount',config.columnCount,{min:0,max:48}),F('Height','columnHeight',config.columnHeight,{unit:'m',min:2,max:45}))+F('Pillar width','columnSize',config.columnSize,{unit:'m',min:.3,max:4,step:.1})+B('Place a pillar','pillar','plus'))+group('Stand openings','<p class="tiny">Select sections to open a gap through all seating tiers and the outer wall.</p><div class="sections">'+Array.from({length:config.sections},(_,i)=>'<button class="'+(config.openSections.includes(i+1)?'selected':'')+'" data-act="gap-'+(i+1)+'">'+(i+1)+'</button>').join('')+'</div>'+B('Restore stands','restoreStands','undo'))
 }
 if(selection==='Venue'||selection==='Structure'){
 html+=group('Basic configuration',F('Venue name','name',config.name,{type:'text'})+F('Venue type','type',config.type,{list:Object.keys(TYPES)})+F('Shape','shape',config.shape,{list:SHAPES})+F('Environment','environment',config.environment,{list:['Outdoor','Indoor']})+row(F('Target capacity','capacity',config.capacity,{min:100,max:60000}),F('Tiers','tiers',config.tiers,{min:1,max:4})));
 html+=group('Dimensions',row(F('Field width','width',config.width,{unit:'m',min:18,max:200,step:1}),F('Field length','length',config.length,{unit:'m',min:18,max:250,step:1}))+F('Concrete finish','concrete',config.concrete,{type:'color'})+'<div class="tiny">Dimensions describe the inner event area. Stands grow outward procedurally.</div>');
 html+=group('Seating bowl',row(F('Sections / tier','sections',config.sections,{min:4,max:32}),F('Rows / tier','rows',config.rows,{min:0,max:48,unit:config.rows===0?'Auto':''}))+B('Edit seating','selectSeating','seat','')+'<p class="tiny">Set rows to 0 to calculate automatically from target capacity.</p>');
 html+=group('View & environment',F('Roof','roofStyle',config.roofStyle,{list:['Open','Partial','Closed','Retractable']})+F('Lighting','lighting',config.lighting,{list:['Daylight','Dusk','Concert night']})+toggle('Show roof in view','viewRoof',showRoof)+toggle('Show ground grid','viewGrid',showGrid)+toggle('Entrance gaps','entrances',config.entrances));
 html+=group('Event layout',B('Configure field / stage','selectField','field')+B('Convert event layout','convert','layers','', 'Convert venue while keeping bowl')+'<div class="button-row" style="margin-top:9px">'+B('Add component','addMenu','plus')+B('Seat data','data','table')+'</div>');
 }else if(selection==='Seating'){html+=group('Manual seating',(config.removed.length?B('Restore removed seats','restoreSeats'):'')+F('Seats per click','batch',batch,{min:1,max:30})+'<div class="button-row">'+B(placement==='Seat'?'Finish adding':'Add seats','placeSeat','plus')+B(placement==='Erase'?'Done':'Remove','erase','trash')+'</div><p class="tiny">Click on the floor to place a seat or a row. A minimum 0.5 m centre spacing applies. '+model.suppressed+' hidden by conflicts.</p>'+B('Restore removed seats','restoreSeats','undo'))+group('Seating layout','<div class="metric-card"><p>Generated capacity</p><div class="large">'+fmt(model.capacity)+'</div><p>'+fmt(model.blocked)+' blocked · '+fmt(model.accessible)+' accessible</p></div>'+row(F('Target capacity','capacity',config.capacity,{min:100,max:60000}),F('Tiers','tiers',config.tiers,{min:1,max:4}))+row(F('Sections / tier','sections',config.sections,{min:4,max:32}),F('Rows / tier','rows',config.rows,{min:0,max:48,unit:config.rows?'':'Auto'}))+row(F('Seat pitch','spacing',config.spacing,{min:.44,max:1,step:.01,unit:'m'}),F('Row depth','rowDepth',config.rowDepth,{min:.65,max:1.5,step:.01,unit:'m'}))+row(F('Row rise','rise',config.rise,{min:.2,max:.65,step:.01,unit:'m'}),F('Aisle width','aisle',config.aisle,{min:.8,max:4,step:.1,unit:'m'}))+toggle('Temporary floor seating','floor',config.floor)+'<p class="tiny">Row counts auto-fit the target when set to 0. Individual seats are generated for each active section.</p>');
 html+=group('Seat categories',row(...config.seatColors.slice(0,2).map((v,i)=>F(['VIP','Premium'][i],'seatColor'+i,v,{type:'color'})))+row(...config.seatColors.slice(2).map((v,i)=>F(['Standard','Upper'][i],'seatColor'+(i+2),v,{type:'color'})))+B('Browse seat data','data','table'));
 }else if(selection==='Field & stage'){html+=group('Event surface',F('Venue type','type',config.type,{list:Object.keys(TYPES)})+F('Field finish','fieldColor',config.fieldColor,{type:'color'})+row(F('Width','width',config.width,{min:18,max:200,unit:'m'}),F('Length','length',config.length,{min:18,max:250,unit:'m'})));
 html+=group('Custom design',B('Draw stages & zones','plan','layers','primary'))+group('Stage arrangement',F('Stage layout','stage',config.stage,{list:['None','End','Center','T-shaped','B-stage','Box loop']})+row(F('Stage width','stageWidth',config.stageWidth,{min:3,max:100,unit:'m',step:.5}),F('Stage depth','stageDepth',config.stageDepth,{min:3,max:70,unit:'m',step:.5}))+row(F('Offset X','stageX',config.stageX,{min:-100,max:100,unit:'m',step:.5}),F('Offset Z','stageZ',config.stageZ,{min:-125,max:125,unit:'m',step:.5}))+row(F('Elevation','stageHeight',config.stageHeight,{min:.3,max:5,step:.1,unit:'m'}),F('Runway length','runway',config.runway,{min:0,max:45,step:1,unit:'m'}))+row(F('Runway width','catwalkWidth',config.catwalkWidth,{min:1,max:14,unit:'m',step:.5}),F('Seat clearance','curb',config.curb,{min:0,max:5,unit:'m',step:.1}))+row(F('Front width','platformWidth',config.platformWidth,{unit:'m',min:5,max:40}),F('Front depth','platformDepth',config.platformDepth,{unit:'m',min:5,max:38}))+(config.stage==='Box loop'?F('Loop walkway width','rim',config.rim,{min:1,max:7,unit:'m',step:.25})+toggle('Allow inner seating','innerSeats',config.innerSeats):'')+'<p class="tiny">B-stage adds a solid front platform. Box loop leaves an opening in the middle. A zero runway uses 10 m for these layouts.</p>'+toggle('LED screens','screens',config.screens)+toggle('Floor seating','floor',config.floor)+toggle('Keep bowl / block rear seats','keepBowl',config.keepBowl)+B('Convert event layout','convert','layers')+'<p class="tiny">Stages are generated for concert, esports, multipurpose and custom venues. Change venue type to convert the playing surface and stage.</p>');
 }else if(selection==='Roof'){html+=group('Roof system',F('Roof style','roofStyle',config.roofStyle,{list:['Open','Partial','Closed','Retractable']})+toggle('Show roof in viewport','viewRoof',showRoof)+'<p class="tiny">Hide the roof while editing interior seats. The visible project roof is included in 3D export regardless of viewport visibility.</p>')}
 else if(selection==='Lighting'){html+=group('Lighting system',F('Scene lighting','lighting',config.lighting,{list:['Daylight','Dusk','Concert night']})+toggle('Floodlight towers','lights',config.lights)+B('Add light tower','addLight','plus'))}
 else if(selection==='Seat'&&selectedSeat){let s=selectedSeat;html+=seatTools(s)+group('Selected seat','<div class="seat-card"><p class="small" style="margin:0">Seat identifier</p><h3>'+esc(s.id)+'</h3><dl><dt>Tier / section</dt><dd>'+s.tier+' / '+esc(s.section)+'</dd><dt>Row / seat</dt><dd>'+s.row+' / '+s.seat+'</dd><dt>Position X</dt><dd>'+money(s.x)+' m</dd><dt>Position Y</dt><dd>'+money(s.y)+' m</dd><dt>Position Z</dt><dd>'+money(s.z)+' m</dd></dl></div>'+(s.section==='MANUAL'&&config.manual.some(o=>o.id===s.id)?row(F('Position X','manualX',s.x,{step:.1}),F('Position Z','manualZ',s.z,{step:.1}))+F('Rotation','manualAngle',Math.round(s.rotation*180/Math.PI),{unit:'°'}):'')+B('Remove this seat','removeSeat','trash','danger')+F('Seat category','seatCategory',s.category,{list:categories})+'<div class="button-row">'+B('360° view','seatView','eye','primary')+B('Find another','data','table')+'</div><div class="button-row" style="margin-top:8px">'+B('Check focal-point visibility','visibility','eye')+'</div>'+(visibilityResult?'<div class="warn">'+(visibilityResult.obstructed?'Potential obstruction: '+esc(visibilityResult.object)+' at '+money(visibilityResult.distance)+' m.':'No mesh obstruction detected on the ray to the focal point.')+'</div>':'')+'<p class="tiny">View from this seat is a geometric approximation, not a verified sightline.</p>');}
 else{let o=config.objects.find(x=>x.id===selection);if(o){html+=group('3D handles',B('Move','axisMove')+B('Rotate','axisRotate')+B('Scale','axisScale')+'<p class="tiny">Drag a coloured axis in the viewport.</p>')+group('Component',F('Name','objectName',o.name,{type:'text'})+F('Material color','objectColor',o.color,{type:'color'}));html+=group('Transform',row(F('X position','objectX',o.x,{unit:'m',step:.5}),F('Y position','objectY',o.y,{unit:'m',step:.5}))+row(F('Z position','objectZ',o.z,{unit:'m',step:.5}),F('Rotation Y','objectRotation',o.rotation,{unit:'°',step:5}))+row(F('Width','objectWidth',o.width,{unit:'m',step:.25}),F('Height','objectHeight',o.height,{unit:'m',step:.25}))+F('Depth','objectDepth',o.depth,{unit:'m',step:.25})+'<div class="button-row">'+B(renderer?.moveMode?'Cancel move':'Move in viewport','moveObject','settings')+'</div><div class="button-row" style="margin-top:8px">'+B('Duplicate','duplicate','copy')+B('Delete','deleteObject','trash','danger')+'</div>');}}
 html+=group('Scene navigation','<div class="button-row">'+B('Venue','venueInspector','stadium')+B('Seating','selectSeating','seat')+'</div><div class="button-row" style="margin-top:8px">'+B('Structure','structure','layers')+B('Paths','paths','layers')+B('Stage','selectField','stage')+B('Roof','selectRoof','roof')+'</div><div class="button-row" style="margin-top:8px">'+B('Lighting','selectLighting','light')+B('Components','addMenu','plus')+'</div>');
 $('#right').innerHTML=html;gizmo()}
function analysisPanel(){let delta=model.capacity-config.capacity;return visionPanel()+group('Capacity report','<div class="metric-card"><p>Bookable seats</p><div class="large">'+fmt(model.capacity)+'</div><p>Target '+fmt(config.capacity)+' · '+(delta>=0?'+':'')+fmt(delta)+'</p></div>'+model.tierCounts.map((n,i)=>'<div class="checkbox-row"><span>Tier '+(i+1)+'</span><strong>'+fmt(n)+'</strong></div>').join('')+'<div class="checkbox-row"><span>Floor seating</span><strong>'+fmt(model.sectionCounts.FLOOR||0)+'</strong></div><div class="checkbox-row"><span>Accessible-designated</span><strong>'+fmt(model.accessible)+'</strong></div><div class="checkbox-row"><span>Blocked</span><strong>'+fmt(model.blocked)+'</strong></div>')+group('Geometry checks','<div class="checkbox-row"><span>Unique seat IDs</span><strong style="color:#b9e593">'+(new Set(model.seats.map(s=>s.id)).size===model.seats.length?'Pass':'Check')+'</strong></div><div class="checkbox-row"><span>Seat coordinates</span><strong style="color:#b9e593">'+(model.seats.every(s=>[s.x,s.y,s.z].every(Number.isFinite))?'Pass':'Check')+'</strong></div><div class="checkbox-row"><span>Calculated footprint</span><strong>'+fmt(Math.round(model.extent[0]*2))+' × '+fmt(Math.round(model.extent[1]*2))+' m</strong></div>'+model.warnings.map(x=>'<div class="warn">'+esc(x)+'</div>').join('')+'<div class="warn">Conceptual planning only. Egress, accessibility clearances, structural loads and sightlines require professional review.</div>')+group('Export analysis',B('Export files','export','download','primary'))}
function openModal(title,sub,body,footer='',wide=''){curModal=title;$('#modalRoot').innerHTML='<div class="modal-bg" role="presentation"><section class="modal '+wide+'" role="dialog" aria-modal="true" aria-label="'+esc(title)+'"><div class="modal-head"><div><h2>'+esc(title)+'</h2>'+(sub?'<p>'+esc(sub)+'</p>':'')+'</div>'+B('','close','close','icon-btn ghost','Close dialog')+'</div><div class="modal-main">'+body+'</div>'+(footer?'<div class="modal-footer">'+footer+'</div>':'')+'</section></div>';$('.modal').focus?.();}
function closeModal(){curModal='';$('#modalRoot').innerHTML=''}
function startWizard(){wizard=preset('Concert','My new arena');renderWizard()}
function renderWizard(){let w=wizard,body='<div class="section-label" style="padding:0 0 4px">Venue type</div><div class="preset-grid">'+Object.entries(TYPES).map(([n,d])=>'<button class="preset '+(w.type===n?'active':'')+'" data-preset="'+n+'">'+I(d.icon)+'<span><strong>'+n+'</strong><small>'+esc(d.desc)+'</small></span></button>').join('')+'</div><div class="section-label" style="padding:0 0 12px">Basic requirements</div><div class="wizard-grid"><div class="wide-field">'+WF('Venue name','name',w.name,{type:'text'})+'</div>'+WF('Target capacity','capacity',w.capacity,{min:100,max:60000})+WF('Venue shape','shape',w.shape,{list:SHAPES})+WF('Environment','environment',w.environment,{list:['Outdoor','Indoor']})+WF('Seating tiers','tiers',w.tiers,{min:1,max:4})+WF('Event area width','width',w.width,{min:18,max:200,unit:'m'})+WF('Event area length','length',w.length,{min:18,max:250,unit:'m'})+WF('Roof style','roofStyle',w.roofStyle,{list:['Open','Partial','Closed','Retractable']})+'</div><p class="tiny">The venue engine calculates rows, seat positions and a matching event layout. You can modify every setting after generation.</p>';openModal('Create a venue','Choose a venue type, then define the basic requirements.',body,'<span class="small">Local project · No account required</span>'+B('Generate 3D venue','generate','box','primary'))}
const WF=(label,key,value,options={})=>F(label,key,value,options).replaceAll('data-key=','data-wizard=').replaceAll('f-','w-');
function projectsModal(){let list=[...saved].sort((a,b)=>b.updated-a.updated);let body='<div class="button-row" style="margin-bottom:16px">'+B('New venue','new','plus','primary')+B('Import JSON','import','upload')+B('Recover','recovery','undo')+'</div><div class="project-list">'+(list.length?list.map(p=>'<div class="project-card">'+I(TYPES[p.type]?.icon||'box')+'<div class="info"><b>'+esc(p.name)+'</b><small>'+esc(p.type)+' · target '+fmt(p.capacity)+'</small></div><button data-open="'+esc(p.id)+'">Open</button><button data-remove="'+esc(p.id)+'" class="icon-btn danger" title="Delete saved project">'+I('trash')+'</button></div>').join(''):'<div class="empty">No saved projects yet. Save the current venue or import a project file.</div>')+'</div>';openModal('Your projects','Projects are stored on this browser and device.',body,'','narrow')}
function exportModal(){let types=[['glb','box','3D model · GLB','Geometry, materials and instanced seats'],['project','file','Project · JSON','Editable venue configuration'],['seatsjson','table','Seating data · JSON','IDs, categories and 3D coordinates'],['csv','table','Seating data · CSV','Spreadsheet-ready seat inventory'],['svg','field','Floor plan · SVG','Vector seat coordinate plot'],['png','image','Viewport · PNG','Current view as an image'],['report','file','Capacity report · HTML','Printable project and tier summary'],['zip','zip','Complete package · ZIP','GLB, project, seating files and plan']];openModal('Export venue','Export your generated venue and booking-ready seating data.','<div class="export-grid">'+types.map(([id,i,n,d])=>'<button class="export-item" data-export="'+id+'">'+I(i)+'<span><strong>'+n+'</strong><small>'+d+'</small></span></button>').join('')+'</div><p class="tiny">GLB uses the EXT_mesh_gpu_instancing extension for efficient seat geometry. Use a compatible 3D viewer. The model and data are conceptual layouts, not surveyed or structurally validated plans.</p>','','')}
function dataModal(reset=true){if(reset){filter='';filterCat='All categories';seatPage=0}openModal('Seating inventory',fmt(model.seatCount)+' generated seats · '+fmt(model.capacity)+' bookable','<div class="seat-bar"><input id="seatSearch" class="search-input" placeholder="Seat, row, section or view…" value="'+esc(filter)+'"><select id="seatCat">'+opts(['All categories',...categories],filterCat)+'</select>'+B('CSV','csv','download')+'</div><div class="table-scroll"><table><thead><tr><th>Seat ID</th><th>Tier</th><th>Section</th><th>Row</th><th>Category</th><th>X (m)</th><th>Y (m)</th><th>Z (m)</th></tr></thead><tbody id="seatRows"></tbody></table></div><div class="seat-bar" style="margin:12px 0 0;justify-content:space-between"><span id="pageInfo" class="small"></span><div>'+B('Previous','prevPage')+' '+B('Next','nextPage')+'</div></div>','','wide');renderSeatRows()}
function filteredSeats(){let f=filter.trim().toLowerCase();return model.seats.filter(s=>(filterCat==='All categories'||s.category===filterCat)&&(!f||s.id.toLowerCase().includes(f)||s.section.toLowerCase().includes(f)||s.visibility?.includes(f)||String(s.row)===f))}
function renderSeatRows(){let list=filteredSeats();seatPage=Math.max(0,Math.min(seatPage,Math.ceil(list.length/100)-1));$('#seatRows').innerHTML=list.slice(seatPage*100,seatPage*100+100).map(s=>'<tr data-seat="'+esc(s.id)+'" tabindex="0"><td>'+esc(s.id)+'</td><td>'+s.tier+'</td><td>'+esc(s.section)+'</td><td>'+s.row+'</td><td>'+esc(s.category)+' · '+(s.visibility||'unchecked')+' · C '+(s.cValue??'—')+'</td><td>'+money(s.x)+'</td><td>'+money(s.y)+'</td><td>'+money(s.z)+'</td></tr>').join('')||'<tr><td colspan="8" class="empty">No matching seats</td></tr>';$('#pageInfo').textContent=list.length?fmt(seatPage*100+1)+'–'+fmt(Math.min(list.length,(seatPage+1)*100))+' of '+fmt(list.length):'0 seats';$('[data-act=prevPage]').disabled=seatPage===0;$('[data-act=nextPage]').disabled=(seatPage+1)*100>=list.length;}
function convertMenu(){openModal('Convert event layout','Keep the existing bowl dimensions, tier and row geometry. Swap event surfaces and temporary seating.','<div class="preset-grid">'+Object.entries(TYPES).map(([n,d])=>'<button class="preset" data-convert="'+n+'">'+I(d.icon)+'<span><strong>'+n+'</strong></span></button>').join('')+'</div><p class="tiny">Permanent seat identifiers are retained where section, row and seat positions are unchanged. Rear seats behind an end stage are blocked.</p>','','');}
function convertEvent(type){let p=preset(type,config.name);closeModal();commit({...config,type,rows:model.rows,stage:p.stage,stageWidth:Math.min(config.width*.48,p.stageWidth),stageDepth:Math.min(config.length*.24,p.stageDepth),stageX:0,stageZ:0,runway:p.runway,floor:p.floor,keepBowl:true});toast('Venue converted to '+type+' event layout')}
function addMenu(){openModal('Add a component','Choose an editable venue component.','<div class="preset-grid">'+libs.map(([n,i])=>'<button class="preset" data-add="'+esc(n)+'">'+I(i)+'<strong>'+esc(n)+'</strong></button>').join('')+'</div>','','narrow')}
function addObject(type,point){if(view==='Seat')renderer.fit();inspectorTab='properties';let id=uid(),dims=library[type]||{Pillar:[1,10,1],Barrier:[6,1.1,.35],Screen:[7,4,.5],Speaker:[1,2,1], 'Light tower':[.5,9,.5],Entrance:[4,3,1],Kiosk:[3,3,3],Platform:[5,1,4]}[type]||[2,2,2];let obj={id,type,name:type+' '+(config.objects.filter(o=>o.type===type).length+1),x:point?.[0]??0,y:type==='Main gantry'?9:type==='Spidercam'?13:type==='Line array'?6:0,z:point?.[1]??config.length*.19,rotation:0,width:dims[0],height:dims[1],depth:dims[2],color:type==='Screen'?'#4a567c':'#88969e'};selection=id;closeModal();commit({...config,objects:[...config.objects,obj]});toast(type+' added to scene')}
function reportHTML(){return '<!doctype html><html><head><meta charset="utf-8"><title>'+esc(config.name)+' · ArenaForge report</title><style>body{font:16px system-ui;max-width:900px;margin:40px auto;padding:20px;color:#27323b}h1{margin-bottom:5px}table{border-collapse:collapse;width:100%}th,td{border:1px solid #bbb;padding:8px;text-align:left}.warn{background:#fff4ce;padding:12px}</style></head><body><h1>'+esc(config.name)+'</h1><p>'+esc(config.type)+' · '+esc(config.environment)+' · '+esc(config.shape)+'</p><h2>Capacity report</h2><table><tr><th>Measure</th><th>Value</th></tr>'+[['Target capacity',config.capacity],['Bookable seats',model.capacity],['Total seat count',model.seatCount],['Accessible-designated',model.accessible],['Blocked seats',model.blocked],...model.tierCounts.map((v,i)=>['Tier '+(i+1),v]),['Floor seats',model.sectionCounts.FLOOR||0],['Rows per tier',model.rows],['Footprint',Math.round(model.extent[0]*2)+' × '+Math.round(model.extent[1]*2)+' m']].map(([k,v])=>'<tr><td>'+esc(k)+'</td><td>'+esc(v)+'</td></tr>').join('')+'</table><h2>Section inventory</h2><table><tr><th>Section</th><th>Seats</th></tr>'+Object.entries(model.sectionCounts).map(([k,v])=>'<tr><td>'+esc(k)+'</td><td>'+v+'</td></tr>').join('')+'</table><p class="warn">Conceptual visualization. Capacity reflects generated geometry and not approved occupancy. Structural, egress, accessibility and safety requirements need independent professional validation.</p></body></html>'}
let enc=new TextEncoder();function crc32(a){let c=0xffffffff;for(let x of a){c^=x;for(let i=0;i<8;i++)c=(c>>>1)^((c&1)?0xedb88320:0)}return (c^0xffffffff)>>>0}
function zipStore(files){let local=[],central=[],offset=0,total=0;for(let [name,data] of files){let n=enc.encode(name),a=typeof data==='string'?enc.encode(data):data,c=crc32(a),h=new Uint8Array(30+n.length),v=new DataView(h.buffer);v.setUint32(0,0x04034b50,true);v.setUint16(4,20,true);v.setUint32(14,c,true);v.setUint32(18,a.length,true);v.setUint32(22,a.length,true);v.setUint16(26,n.length,true);h.set(n,30);local.push(h,a);let d=new Uint8Array(46+n.length),w=new DataView(d.buffer);w.setUint32(0,0x02014b50,true);w.setUint16(4,20,true);w.setUint16(6,20,true);w.setUint32(16,c,true);w.setUint32(20,a.length,true);w.setUint32(24,a.length,true);w.setUint16(28,n.length,true);w.setUint32(42,offset,true);d.set(n,46);central.push(d);offset+=h.length+a.length;total+=d.length}let end=new Uint8Array(22),e=new DataView(end.buffer);e.setUint32(0,0x06054b50,true);e.setUint16(8,files.length,true);e.setUint16(10,files.length,true);e.setUint32(12,total,true);e.setUint32(16,offset,true);return new Blob([...local,...central,end],{type:'application/zip'})}
function download(data,name,mime='application/octet-stream'){let blob=data instanceof Blob?data:new Blob([data],{type:mime}),href=URL.createObjectURL(blob),a=document.createElement('a');a.href=href;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(href),40000)}
async function exportFile(id){if(pending||!model)return toast('Wait for geometry to finish updating',true);setStatus('Preparing export…');toast('Preparing '+id.toUpperCase()+' export');await new Promise(r=>setTimeout(r,40));let n=config.name.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'venue';try{if(id==='glb')download(makeGLB(model),n+'.glb','model/gltf-binary');else if(id==='project')download(JSON.stringify(config,null,2),n+'.arenaforge.json','application/json');else if(id==='seatsjson')download(JSON.stringify(seatJSON(model)),n+'-seats.json','application/json');else if(id==='csv')download(seatCSV(model),n+'-seats.csv','text/csv');else if(id==='svg')download(svgPlan(model),n+'-plan.svg','image/svg+xml');else if(id==='png'){if(!renderer)throw Error('3D viewport unavailable');renderer.draw();let blob=await new Promise(r=>$('#canvas').toBlob(r,'image/png'));if(!blob)throw Error('Screenshot unavailable');download(blob,n+'-view.png')}else if(id==='report')download(reportHTML(),n+'-report.html','text/html');else if(id==='zip'){let files=[[n+'.glb',makeGLB(model)],[n+'.arenaforge.json',JSON.stringify(config,null,2)],[n+'-seats.json',JSON.stringify(seatJSON(model))],[n+'-seats.csv',seatCSV(model)],[n+'-plan.svg',svgPlan(model)],[n+'-report.html',reportHTML()]];download(zipStore(files),n+'-complete.zip')}setStatus('Export prepared · '+fmt(model.seatCount)+' seats');toast('Export ready — check your downloads')}catch(e){console.error(e);toast('Export failed: '+e.message,true);setStatus('Export failed')}}
function handleField(el){let key=el.dataset.key;if(vField(key,el))return;if(!key)return;let val=el.type==='number'?Number(el.value):el.value;if(el.type==='number'&&(!Number.isFinite(val)||el.value==='')){toast('Enter a valid value',true);renderRight();return}
 if(key==='batch'){batch=Math.max(1,Math.min(30,Math.round(val)));renderRight();updateDock();return}
 if(key.startsWith('manual')&&selectedSeat){let k=key==='manualAngle'?'angle':key.slice(-1).toLowerCase(),next={...config,manual:config.manual.map(o=>o.id===selectedSeat.id?{...o,[k]:val}:o)};if(!floorAllowed(config,next.manual.find(s=>s.id===selectedSeat.id).x,next.manual.find(s=>s.id===selectedSeat.id).z)){toast('That location is occupied or outside the floor.',true);renderRight();return}commit(next);return}
 if(key==='type'){if(val===config.type)return;let p=preset(val,config.name);commit({...p,id:config.id,objects:config.objects,scenes:config.scenes,studio:config.studio,routes:config.routes},true);toast('Converted to '+val+' preset; undo to restore previous layout');return}
 if(key==='seatCategory'&&selectedSeat){if(config.edits[selectedSeat.id]?.lock){renderRight();return toast('Unlock this seat first',true)}commit({...config,seatOverrides:{...config.seatOverrides,[selectedSeat.id]:val}});return}
 if(key.startsWith('seatColor')){let col=config.seatColors.slice();col[Number(key.slice(-1))]=val;commit({...config,seatColors:col});return}
 if(key.startsWith('object')){if(config.edits[selection]?.lock){renderRight();return toast('Unlock this object first',true)}let k=key[6].toLowerCase()+key.slice(7);commit({...config,objects:config.objects.map(o=>o.id===selection?{...o,[k]:val}:o)});return}
 commit({...config,[key]:val},['shape','width','length','tiers'].includes(key));}
function place(mode){
 if(!renderer)return;
 placement=placement===mode?'':mode;
 if(!placement)renderRight();if(placement){renderer.moveMode=false;showRoof=renderer.showRoof=false;renderer.setView('Top');if(mode!=='Pillar')choose('Seating')}
 updateDock()
}
function updateDock(){
 let dock=$('#dock');if(!dock)return;
 dock.innerHTML=placement?(placement==='Pillar'?'':B('−','batchDown')+B(String(batch),'batchUp')+B('+','batchUp'))+'<strong>'+esc(placement==='Erase'?whole8?'Remove section row':'Remove up to '+batch+' in row':placement==='Pillar'?'Click to place a pillar':'Click floor · '+block8+' × '+batch)+'</strong>'+B('Undo','undo','undo')+B('Done','done','check','primary'):view==='Seat'&&renderer.walk?B('Exit walkthrough','fit') :view==='Seat'?B('Prev','prevSeat')+B('Turn left','turnL','undo')+B('Centre','centre','eye')+B('Turn right','turnR','redo')+B('Next','nextSeat')+B('Exit','fit','close'):B('Paths','paths','layers')+B('Stage','selectField','stage')+B('Interiors','interior','door')+B('Add seats','placeSeat','plus')+B('Remove','erase','trash')+B('Pillar','pillar','layers')+B('Structure','structure','stadium');
}
function removeSeat(s){
 if(!s)return;if(config.edits[s.id]?.lock)return toast('Unlock the seat first',true);
 let ids=model.seats.filter(v=>v.tier===s.tier&&v.section===s.section&&v.row===s.row&&!config.edits[v.id]?.lock).sort((a,b)=>Math.hypot(a.x-s.x,a.z-s.z)-Math.hypot(b.x-s.x,b.z-s.z)).slice(0,placement==='Erase'?(whole8?Infinity:batch):1).map(v=>v.id)
 let next={...config,removed:[...new Set([...config.removed,...ids])]};
 if(view==='Seat')renderer.fit();renderer.selected=null;renderer.setMarker(null);selectedSeat=null;selection='Seating';commit(next);toast('Removed '+ids.length+' seats'+' · Undo to recover')
}
function floorClick(x,z){
 if(placement==='Pillar'){if(Math.abs(x)>model.extent[0]||Math.abs(z)>model.extent[1])return toast('Place the pillar within the venue footprint.',true);placement='';addObject('Pillar',[x,z]);updateDock();return}
 let cut=carve(config.routes),list=[],row=1+config.manual.reduce((n,o)=>Math.max(n,Number(o.row)||0),0);
 let startZ=z;for(let j=0;j<block8;j++)for(let i=0;i<batch;i++){z=startZ+j*Math.max(.85,config.rowDepth);
 let X=+(x+(i-(batch-1)/2)*Math.max(.55,config.spacing)).toFixed(2);
 if(cut?.(X,.23,z,.26)||!floorAllowed(config,X,z)||model.seats.some(s=>!s.tier&&Math.hypot(s.x-X,s.z-z)<.5))continue;
 list.push({id:'M-'+uid().slice(0,12),x:X,z,row:row+j,number:i+1,category:'Standard'})
 }
 if(!list.length||list.length+config.manual.length>5000)return toast('No free space here. Try a clear floor area or disable floor seating.',true);
 commit({...config,manual:[...config.manual,...list]});toast('Added '+list.length+' of '+(batch*block8)+' seats')
}
function activate(act){if(act==='render10'){if(!model||pending)return toast('Wait for geometry to finish');return renderStudio({model,renderer,openModal,closeModal,toast})}if(act==='cad10'){if(!model||pending)return toast('Wait for geometry to finish');return cadImportEditor({config,model,openModal,closeModal,commit:(next,reset)=>commit({...config,architecture:next.architecture,cadModel:next.cadModel},reset),toast,esc,uid})}if(act==='nav9'){if(!model||pending)return toast('Wait for geometry to finish');return navigationEditor({model,openModal,closeModal,toast,esc,renderer,tracePath,editPaths:()=>{closeModal();routeEditor()}})}if(act==='architecture9'){if(!model||pending)return toast('Wait for geometry to finish');return blueprintEditor({config,model,openModal,closeModal,commit:next=>commit({...config,architecture:next.architecture},true),toast,esc,uid})}if(act==='tools8')return panel8(page8);if(act==='rows8')return panel8(7);if(act==='commands8')return palette8();if(act==='paths')return routeEditor();if(act==='seatRoute')return routeEditor(selectedSeat);if(act==='cloud')return cloudMenu();if(act==='batchDown'||act==='batchUp'){batch=Math.min(30,Math.max(1,batch+(act==='batchDown'?-1:1)));renderRight();return updateDock()}if(act==='restoreSeats')return commit({...config,removed:[]});if(action6(act))return;if(['moveObject','deleteObject'].includes(act)&&config.edits[selection]?.lock)return toast('Unlock this object first',true);if(act==='plan')return planActive?closePlan():openPlan();
 if(act.startsWith('gap-')){let n=+act.slice(4);commit({...config,rows:model.rows,openSections:config.openSections.includes(n)?config.openSections.filter(i=>i!==n):[...config.openSections,n]});return}
 if(placement&&!['zoomIn','zoomOut','toggleGrid','undo','redo','done','placeSeat','erase','pillar'].includes(act)){placement='';updateDock()}
 switch(act){
 case 'turnL':case 'turnR':renderer.seatYaw+=act==='turnL'?Math.PI/4:-Math.PI/4;renderer.draw();break;
 case 'centre':renderer.setView('Seat');break;
 case 'pillar':place('Pillar');break;case 'placeSeat':block8=1;whole8=false;place('Seat');break;case 'erase':whole8=false;block8=1;place('Erase');break;case 'done':placement='';updateDock();renderRight();break;
 case 'structure':choose('Structure');break;case 'restoreStands':commit({...config,openSections:[]});break;
 case 'restoreSeats':commit({...config,removed:[]});break;case 'removeSeat':removeSeat(selectedSeat);break;
 case 'new':closePlan();startWizard();break;case 'recovery':recovery();break;case 'open':projectsModal();break;case 'save':saveProject();break;case 'undo':undo();break;case 'redo':redo();break;case 'export':exportModal();break;case 'close':closeModal();break;case 'import':$('#fileInput').click();break;case 'generate':{let w=sanitize(wizard);if(!w.name.trim()){toast('Enter a venue name',true);return}if(wizard.capacity<100||wizard.capacity>60000){toast('Capacity must be between 100 and 60,000',true);return}past=[];future=[];selectedSeat=null;selection='Venue';detach();config=w;renderer?.select(null);showRoof=false;closeModal();rebuild(true);saveProject();break}
 case 'fit':renderer?.fit();break;case 'zoomIn':renderer?.zoom(.82);break;case 'zoomOut':renderer?.zoom(1.22);break;case 'toggleRoof':showRoof=!showRoof;if(renderer){renderer.showRoof=showRoof;renderer.draw()}renderView();renderRight();break;case 'toggleGrid':showGrid=!showGrid;if(renderer){renderer.showGrid=showGrid;renderer.draw()}renderView();renderRight();break;case 'fullscreen':if(document.fullscreenElement)document.exitFullscreen?.();else $('.scene-wrap').requestFullscreen?.().catch(()=>toast('Fullscreen not available',true));break;
 case 'convert':convertMenu();break;case 'visibility':if(selectedSeat){visibilityResult=checkVisibility(model,selectedSeat);renderRight()}break;case 'moveObject':if(renderer){if(renderer.view==='Seat')renderer.fit();renderer.moveMode=!renderer.moveMode;$('.scene-wrap').classList.toggle('move-mode',renderer.moveMode);renderRight();if(renderer.moveMode)toast('Drag in viewport to move selected component')}break;case 'data':dataModal();break;case 'csv':exportFile('csv');break;case 'prevPage':seatPage--;renderSeatRows();break;case 'nextPage':seatPage++;renderSeatRows();break;case 'seatView':if(selectedSeat)renderer?.setView('Seat');break;case 'venueInspector':choose('Venue');break;case 'selectSeating':choose('Seating');break;case 'selectField':choose('Field & stage');break;case 'selectRoof':choose('Roof');break;case 'selectLighting':choose('Lighting');break;case 'addMenu':addMenu();break;case 'addLight':addObject('Light tower');break;
 case 'duplicate':{let o=config.objects.find(x=>x.id===selection);if(o){let d={...o,id:uid(),name:o.name+' copy',x:o.x+3};selection=d.id;commit({...config,objects:[...config.objects,d]})}break}
 case 'deleteObject':{let o=config.objects.find(x=>x.id===selection);if(o){selection='Venue';commit({...config,objects:config.objects.filter(x=>x.id!==o.id)});toast('Component removed')}break}}
}
document.addEventListener('click',e=>{let el=e.target.closest('[data-act],[data-select],[data-left],[data-inspector],[data-eye],[data-toggle],[data-view],[data-preset],[data-export],[data-add],[data-convert],[data-seat],[data-open],[data-remove]');if(!el){if(e.target.classList.contains('modal-bg'))closeModal();return}let d=el.dataset;if(d.act){activate(d.act);return}if(d.eye){if(config.edits[d.eye]?.lock)return toast('Unlock this object first',true);let h=config.hidden.includes(d.eye)?config.hidden.filter(v=>v!==d.eye):[...config.hidden,d.eye];commit({...config,hidden:h});return}if(d.select){placement='';choose(d.select);return}if(d.left){leftTab=d.left;renderLeft();return}if(d.inspector){inspectorTab=d.inspector;renderRight();return}if(d.toggle){if(d.toggle==='viewRoof')activate('toggleRoof');else if(d.toggle==='viewGrid')activate('toggleGrid');else commit({...config,[d.toggle]:!config[d.toggle]});return}if(d.view){placement='';renderer?.setView(d.view);return}if(d.preset){let name=wizard.name;wizard=preset(d.preset,name);renderWizard();return}if(d.export){exportFile(d.export);return}if(d.add){if(library[d.add]){closeModal();addObject(d.add);return}if(d.add==='Pillar'){closeModal();place('Pillar')}else addObject(d.add);return}if(d.convert){convertEvent(d.convert);return}if(d.seat){let s=model.seats.find(x=>x.id===d.seat);visibilityResult=null;closeModal();if(s){renderer?.select(s);if(!renderer){selectedSeat=s;choose('Seat')}renderer?.setView('Seat')}return}if(d.open){openProject(saved.find(p=>p.id===d.open));return}if(d.remove){if(confirm('Remove this saved entry? The recovery copy remains on this device.')){saved=saved.filter(p=>p.id!==d.remove);write(storage.projects,saved);projectsModal();toast('Saved project removed')}return}});
document.addEventListener('change',e=>{let el=e.target;if(el.dataset.key)handleField(el);else if(el.id==='projectName'){let v=el.value.trim()||'Untitled arena';commit({...config,name:v})}else if(el.id==='seatCat'){filterCat=el.value;seatPage=0;renderSeatRows()}});
document.addEventListener('input',e=>{let el=e.target;if(el.dataset.wizard){wizard[el.dataset.wizard]=el.type==='number'?Number(el.value):el.value;if(el.dataset.wizard==='environment'&&el.value==='Indoor'){wizard.roofStyle='Closed';$('#w-roofStyle').value='Closed'}return}if(el.id==='seatSearch'){filter=el.value;seatPage=0;renderSeatRows()}});
$('#fileInput').addEventListener('change',async e=>{let file=e.target.files[0];if(!file)return;try{if(!file.size||file.size>80*1024*1024)throw Error('Project JSON must be between 1 byte and 80 MB.');let data=JSON.parse(await file.text());if(!data||typeof data!=='object'||typeof data.name!=='string'||typeof data.type!=='string'||!TYPES[data.type]||!('capacity'in data))throw Error('Choose an ArenaForge editable project JSON, not seating data.');openProject(sanitize({...data,id:data.id||uid()}));saveProject()}catch(e){toast(e.message,true)}finally{$('#fileInput').value=''}});
document.addEventListener('keydown',e=>{if(e.defaultPrevented)return;if(e.key==='Escape'){if(placement){placement='';updateDock();renderRight();return}if(curModal)closeModal();else if(view==='Seat')renderer?.fit();return}if(e.key==='Enter'&&e.target.matches('[data-select],[data-seat]'))e.target.click();if(e.target.matches('input,select,textarea'))return;if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='s'){e.preventDefault();saveProject()}if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'){e.preventDefault();e.shiftKey?redo():undo()}if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='y'){e.preventDefault();redo()}});
const rendererOptions={onPick:s=>{if(!model)return;selectedSeat=s;visibilityResult=null;if(s){selection='Seat';inspectorTab='properties'}renderLeft();renderRight();renderView()},onView:v=>{view=v;renderView()}};function softwareFallback(){
 try{let canvas=$('#canvas'),replacement=canvas.cloneNode(false);renderer?.resize?.disconnect();canvas.replaceWith(replacement);renderer=new SoftwareRenderer(replacement,rendererOptions);$('#statusUnits').textContent='Metres · Software 3D';if(model){renderer.update(colored8(model),true);renderer.showGrid=showGrid;renderer.showRoof=showRoof;renderer.draw()}toast('Using software 3D rendering.')}
 catch(err){renderer=null;let el=document.createElement('div');el.className='error-card';el.textContent='3D rendering unavailable. You can still generate, inspect and export venue data using the editor.';$('.scene-wrap').append(el);console.warn(err)}
}
try{renderer=new Renderer($('#canvas'),rendererOptions);$('#canvas').addEventListener('webglcontextlost',e=>{e.preventDefault();softwareFallback()},{once:true})}catch(e){softwareFallback()}
$('.scene-wrap').insertAdjacentHTML('beforeend','<div id="dock"></div>');
 if(renderer){
 const pick=renderer.pick.bind(renderer);renderer.pick=(x,y)=>{
 if(!placement)return depthPick(x,y);
 if(pending)return;if(placement==='Erase'){let old=renderer.onPick;renderer.onPick=s=>{renderer.onPick=old;removeSeat(s)};depthPick(x,y);renderer.onPick=old;return}
 const rect=renderer.canvas.getBoundingClientRect(),u=(x-rect.left)/rect.width*2-1,v=1-(y-rect.top)/rect.height*2,m=renderer.vp;
 const a=m[0]-u*m[3],b=m[8]-u*m[11],d=u*m[15]-m[12],e=m[1]-v*m[3],f=m[9]-v*m[11],g=v*m[15]-m[13],det=a*f-b*e;
 if(Math.abs(det)>1e-7)floorClick(+((d*f-b*g)/det).toFixed(2),+((a*g-d*e)/det).toFixed(2))
 };
 }
 if(renderer)renderer.onMove=(dx,dz)=>{let o=config.objects.find(x=>x.id===selection);$('.scene-wrap').classList.remove('move-mode');if(o)commit({...config,objects:config.objects.map(x=>x.id===o.id?{...x,x:Math.round((x.x+dx)*10)/10,z:Math.round((x.z+dz)*10)/10}:x)})};

// Projected triangle depth prevents picking a seat through a wall or roof.
function depthPick(x,y){
 if(!renderer?.vp||!model||view==='Seat'||!renderer.showSeats)return;
 let rect=renderer.canvas.getBoundingClientRect(),m=renderer.vp;
 function proj(a,b,c){let w=m[3]*a+m[7]*b+m[11]*c+m[15];return [rect.left+(1+(m[0]*a+m[4]*b+m[8]*c+m[12])/w)*rect.width/2,rect.top+(1-(m[1]*a+m[5]*b+m[9]*c+m[13])/w)*rect.height/2,w]}
 let candidates=[];for(let s of model.seats){let p=proj(s.x,s.y+.36,s.z),d=Math.hypot(p[0]-x,p[1]-y);if(d<10&&p[2]>0)candidates.push({p,d,s})}
 candidates.sort((a,b)=>a.d-b.d||a.p[2]-b.p[2]);
 let list=candidates.slice(0,4);if(!list.length)return;
 for(let obj of model.meshes){if(!showRoof&&['Roof canopy','Roof support','Retractable panels'].includes(obj.name))continue;let a=obj.positions,t=obj.indices,P=[];for(let i=0;i<a.length;i+=3)P.push(proj(a[i],a[i+1],a[i+2]));
 for(let i=0;i<t.length;i+=3){let A=P[t[i]],B=P[t[i+1]],C=P[t[i+2]],area=cross(A,B,C);if(!area)continue;for(let q of list){if(q.hidden)continue;let u=cross(q.p,B,C)/area,v=cross(A,q.p,C)/area,w=1-u-v;if(u>=0&&v>=0&&w>=0&&1/(u/A[2]+v/B[2]+w/C[2])<q.p[2]-.15)q.hidden=true}}
 }
 let hit=list.find(q=>!q.hidden);if(hit)renderer.select(hit.s);else toast('Seat behind geometry. Select it from Seat data or Edit plan.')
}
let planActive=false,tool='Select',picked=new Set(),points=[],drag=null,clip=[],scale=4,ox=0,oz=0,grid=.5,units='m',snap=true,magnet=false,layer='All',query='',planId='',seatMap=new Map(),items=[],activeType='Standard',pattern='Straight',rowsN=3,pitch=.65,stepZ=1,aisleN=10,gap=1.2,angle=0,height=1.4,kind='Stage',paint='#8974dc',measure='',front=false,preview=null,focusTier=0,follow='',playing=false;
const pane=document.createElement('section');pane.id='plan';document.body.append(pane);
const toolsList=['Select','Box','Lasso','Move','Rotate','Scale','Pan','Measure','Draw','Fill','Seat','Erase'];
const partsList=['Stage','Runway','Satellite','Fan pit','Standing','Exclusion','LED floor','LED wall','Artist path','Backstage','Camera deck','Control booth','Truss','Moving stage','Rotating stage','Barrier','Pillar'];
const colors=['#8775e1','#8e8bd4','#bd8ee5','#2a9c89','#427e96','#ac4954','#36b9c6','#7566ef','#feba63','#586c80','#65939f','#537987','#8996a5','#cb78a2','#d88469','#d7bc7e','#c7d4dc'];
const pb=(n,a=n)=>'<button data-p="'+esc(a)+'">'+esc(n)+'</button>';
const pf=(n,k,v,t='number')=>'<label>'+esc(n)+'<input data-q="'+k+'" type="'+t+'" value="'+esc(v)+'" step="any"></label>';
const ps=(n,k,v,a)=>'<label>'+n+'<select data-q="'+k+'">'+opts(a,v)+'</select></label>';
const factor=()=>units==='ft'?3.28084:1,show=v=>+(v*factor()).toFixed(3),unit=(n,k,v)=>pf(n+' ('+units+')',k,show(v));
const coord=p=>[ox+p[0]*scale,oz+p[1]*scale],world=([x,z])=>[(x-ox)/scale,(z-oz)/scale];
const avg=p=>p.reduce((s,x)=>[s[0]+x[0]/p.length,s[1]+x[1]/p.length],[0,0]);
const pc=document.createElement('canvas'),ctx=pc.getContext('2d');
function openPlan(){
 if(!model)return;placement='';planActive=true;pane.className='open';pane.innerHTML='<header><b>ArenaForge</b><span>Layout editor</span>'+pb('Undo')+pb('Redo')+pb('Save')+pb('Backup')+pb('Shortcuts')+pb('View 3D')+'</header><nav>'+toolsList.map(t=>pb(t)).join('')+'</nav><main><aside id="layers"></aside><div id="board"><div id="instructions"></div><div id="zoom">'+pb('−')+pb('Fit')+pb('+')+'</div></div><aside id="inspect"></aside></main><footer></footer>';$('#board').prepend(pc);picked.clear();points=[];tool='Select';planId=config.id;refreshPlan();fitPlan();new ResizeObserverPlan()
}
function ResizeObserverPlan(){if(!pane.ro){pane.ro=new ResizeObserver(()=>{if(planActive)fitPlan()});pane.ro.observe(pc)}}
function closePlan(){if(!planActive)return;planActive=false;playing=false;pane.className='';$('#menu')?.remove();renderer?.fit();renderPanels()}
function fitPlan(){pc.width=pc.clientWidth;pc.height=pc.clientHeight;ox=pc.width/2;oz=pc.height/2;scale=.425*Math.min(pc.width/model.extent[0],pc.height/model.extent[1]);drawPlan()}
function refreshPlan(){
 if(!planActive)return;
 items=model.seats.map(s=>({id:s.id,s,x:s.x,z:s.z,y:s.y,name:s.id,...config.edits[s.id]}));
 for(let o of config.objects){let a=o.rotation*Math.PI/180,p=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>[o.x+u*o.width/2*Math.cos(a)+v*o.depth/2*Math.sin(a),o.z-u*o.width/2*Math.sin(a)+v*o.depth/2*Math.cos(a)]);items.push({...o,points:p,obj:true,hide:config.hidden.includes(o.id),...config.edits[o.id]})}
 for(let o of config.shapes){let [x,z]=avg(o.points);items.push({...o,x,z})}
 seatMap=new Map(items.map(o=>[o.id,o]));for(let id of picked)if(!seatMap.has(id))picked.delete(id);
 panel();drawPlan()
}
function chosen(){return [...picked].map(id=>seatMap.get(id)).filter(Boolean)}
function bounds(p){let lo=[Infinity,Infinity],hi=[-Infinity,-Infinity];for(let a of p)for(let i=0;i<2;i++){lo[i]=Math.min(lo[i],a[i]);hi[i]=Math.max(hi[i],a[i])}return [...lo,...hi]}
function visible(o){return !o.hide&&(layer==='All'||layer==='Seats'&&o.s||layer==='Objects'&&!o.s||layer==='Floor'&&o.s&&!o.s.tier||layer==='Tier '+o.s?.tier)}
function drawPlan(){
 if(!planActive)return;let w=pc.width,h=pc.height;ctx.fillStyle='#111920';ctx.fillRect(0,0,w,h);
 let spacing=grid*scale;while(spacing<13)spacing*=2;
 ctx.strokeStyle='#222f39';ctx.lineWidth=1;ctx.beginPath();for(let x=ox%spacing;x<w;x+=spacing){ctx.moveTo(x,0);ctx.lineTo(x,h)}for(let y=oz%spacing;y<h;y+=spacing){ctx.moveTo(0,y);ctx.lineTo(w,y)}ctx.stroke();
 function path(p,col,line,closed=true){ctx.beginPath();p.forEach((v,i)=>ctx[i?'lineTo':'moveTo'](...coord(v)));if(closed)ctx.closePath();if(col){ctx.fillStyle=col;ctx.fill()}if(line){ctx.strokeStyle=line;ctx.stroke()}}
 let a=config.width/2,b=config.length/2;if(config.shape==='Circular')a=b=Math.max(a,b);
 let exp=config.shape==='Rectangular'?.15:config.shape==='Rounded rectangle'?.43:1,pow=x=>Math.sign(x)*Math.abs(x)**exp;
 path(Array.from({length:180},(_,i)=>[a*pow(Math.cos(i*Math.PI/90)),b*pow(Math.sin(i*Math.PI/90))]),'#23303999','#50616d');
 for(let [x,z,w,d] of platforms(config))path([[x-w/2,z-d/2],[x+w/2,z-d/2],[x+w/2,z+d/2],[x-w/2,z+d/2]],'#594d84','#ac96ed');
 let cols=model.groups.map(g=>'rgb('+g.color.map(x=>Math.round(x*255)).join(',')+')');
 for(let o of items){if(!visible(o))continue;let sel=picked.has(o.id),[x,z]=coord([o.x,o.z]);if(o.s){let r=Math.max(.7,scale*.215*o.s.size);if(x<-r||z<-r||x>w+r||z>h+r)continue;ctx.fillStyle=sel?'#ddff76':cols[o.s.cat];ctx.fillRect(x-r,z-r,2*r,2*r);if(sel&&r<3)ctx.fillRect(x-2,z-2,4,4)}else{path(o.points,o.kind==='Artist path'?null:o.color+'bb',sel?'#dcff82':o.color,o.kind!=='Artist path');ctx.fillStyle='#fff';ctx.textAlign='center';ctx.fillText(o.name,x,z)}}
 let selected=chosen();if(selected.length){let [x,z]=coord(avg(selected.map(o=>[o.x,o.z])));ctx.lineWidth=2;for(let [dx,dy,col,label] of [[48,0,'#ff8585','X'],[0,48,'#77bbff','Z'],[-30,-30,'#a7e785','Y']]){ctx.beginPath();ctx.moveTo(x,z);ctx.lineTo(x+dx,z+dy);ctx.strokeStyle=ctx.fillStyle=col;ctx.stroke();ctx.fillRect(x+dx-4,z+dy-4,8,8);ctx.fillText(label,x+dx+9,z+dy-5)}}
 if(points.length){ctx.lineWidth=2;path(points,points.length>2?'#b5df7222':null,'#cff48c',tool!=='Measure');for(let p of points){let [x,y]=coord(p);ctx.fillStyle='#dcff82';ctx.fillRect(x-3,y-3,6,6)}}
 if(drag?.end){ctx.strokeStyle='#c8ee87';ctx.beginPath();ctx.moveTo(...drag.start);ctx.lineTo(...drag.end);ctx.stroke()}
 $('#plan footer').textContent=(pending?'Updating…  ':'')+fmt(picked.size)+' selected   ·   '+fmt(model.capacity)+' available   ·   '+fmt(model.conflicts+model.suppressed)+' conflicts / exclusions   ·   Grid '+show(grid)+' '+units+'   '+measure;
}
function layers(){
 let matches=items.filter(o=>(!o.s||query||picked.has(o.id))&&o.name.toLowerCase().includes(query.toLowerCase())).slice(-100);
 $('#treeList').innerHTML=matches.reverse().map(o=>'<button data-item="'+esc(o.id)+'" class="'+(picked.has(o.id)?'selected':'')+'">'+esc((o.lock?'🔒 ':'')+(o.hide?'◌ ':'')+o.name)+'</button>').join('')+Object.keys(config.edits).filter(id=>config.edits[id].hide&&!seatMap.has(id)).slice(0,50).map(id=>'<button data-restore="'+esc(id)+'">Show '+esc(id)+'</button>').join('')
}
function panel(){
 if(!planActive)return;let sel=chosen(),o=sel[0],scroll=$('#inspect').scrollTop;
 $('#layers').innerHTML='<h3>Layers</h3>'+ps('Visible','layer',layer,['All','Objects','Seats','Floor',...model.tierCounts.map((_,i)=>'Tier '+(i+1))])+'<input placeholder="Search objects or seat IDs" id="find" value="'+esc(query)+'"><div id="treeList"></div>'+pb('Show all')+'<h3>Precision</h3>'+ps('Units','units',units,['m','ft'])+unit('Grid','grid',grid)+pb(snap?'Grid snap on':'Grid snap off','snap')+pb(magnet?'Object snap on':'Object snap off','magnet')+'<h3>Selection</h3>'+pb('All visible')+pb('Clear')+pb('Focus')+pb('Lock')+pb('Unlock')+pb('Hide');layers();
 $$('#plan nav button').forEach(b=>b.classList.toggle('selected',b.dataset.p===tool));
 $('#instructions').textContent=({Draw:'Click corners • Enter to build • Backspace to undo',Fill:'Outline a seating area • Enter to fill',Seat:'Click the floor or a tier to add a seat',Box:'Drag a rectangle • Shift to extend',Lasso:'Drag around objects or seats',Measure:'Click two points to measure',Move:'Drag to translate or use an axis handle',Rotate:'Drag horizontally to rotate',Scale:'Drag horizontally to resize',Pan:'Drag to pan',Erase:'Click a seat or component to remove it'})[tool]||'Shift-click to select more • Right-click for actions • Wheel to zoom';
 let body='<h3>'+esc(tool)+'</h3>';
 if(tool==='Draw')body+=ps('Component','kind',kind,partsList)+unit('Height','height',height)+pf('Finish','paint',paint,'color')+pb('Finish drawing')+pb('Undo point')+pb('Clear points')+'<h3>Stage layouts</h3>'+['Diamond','H-stage','Cross','Dual','Box loop','B-stage'].map(x=>pb(x,'layout:'+x)).join('');
 if(['Fill','Seat'].includes(tool))body+=ps('Seat type','activeType',activeType,categories)+ps('Placement','follow',follow||'Floor',['Floor','Nearest tier'])+pf('Facing angle °','angle',angle);
 if(tool==='Fill')body+=ps('Row pattern','pattern',pattern,['Straight','Curved','Circular'])+unit('Seat spacing','pitch',pitch)+unit('Row spacing','stepZ',stepZ)+pf('Aisle every N seats','aisleN',aisleN)+unit('Aisle gap','gap',gap)+pb('Fill area')+pb('Undo point')+pb('Clear points')+'<p>Draw an Exclusion first to reserve space inside a block.</p>';
 if(o){let [x,z]=avg(sel.map(q=>[q.x,q.z]));body+='<h3>'+esc(sel.length===1?o.name:fmt(sel.length)+' selected')+'</h3>'+(!o.s&&sel.length===1?pf('Name','name',o.name,'text')+pf('Colour','color',o.color,'color')+(o.obj?'':ps('Surface pattern','finish',o.finish||'Plain',['Plain','Timber','Metal','LED grid'])+'<label>Image texture<input id="texture" type="file" accept="image/png,image/jpeg,image/webp"></label>'+ (o.texture?pb('Remove texture'):''))+unit('Height','objectHeight',o.height):'')+unit('X','x',x)+unit('Y elevation','y',o.y)+unit('Z','z',z)+pf('Rotate by °','rotate',0)+pf('Scale factor','scale',1)+pb('Duplicate')+pb('Mirror X')+pb('Mirror Z')+pb('Group')+pb('Ungroup')+pb('Delete')+pb('Align X')+pb('Align Z')+pb('Space X')+pb('Space Z');
 if(o.s)body+=ps('Category','category',o.s.category,categories)+pb('Renumber')+pb('360° view')+pb('Lock section');
 if(o.kind==='Moving stage'||o.kind==='Rotating stage')body+=unit('Travel','travel',o.travel??5)+pb('Preview motion');
 }else if(tool==='Select')body+='<p>Pick a seat or component to edit it. Use Draw for stages, paths and zones. Fill creates a seating block.</p>'+pb('Draw')+pb('Fill')+pb('Seat');
 body+='<h3>Layout</h3>'+pb('Clear floor seating')+pb('Restore floor seating')+pb('Clear main stage')+pb('Restore main stage')+pb('Restore seats')+'<p>Edits apply to the active project. Backup saves an editable JSON file.</p>';
 $('#inspect').innerHTML=body;$('#inspect').scrollTop=scroll;drawPlan()
}
function savePlan(c){if(c.manual.length>5000)return toast('5,000 manual seats per project. Reduce the block size.',true);commit(c)}
function modify(fn,unlock=false){
 let c=clone(config),map=new Map([...c.shapes,...c.objects].map(o=>[o.id,o])),sel=chosen().filter(o=>!o.lock||unlock);
 if(!sel.length)return toast('Select an unlocked item',true);
 sel.forEach((o,i)=>{let obj=map.get(o.id),edit=c.edits[o.id]??={};fn(o,o.s?edit:obj,c,i,edit)});savePlan(c)
}
function transformPlan(dx=0,dz=0,dy=0,degrees=0,k=1,mirror=''){
 let sel=chosen(),[cx,cz]=avg(sel.map(o=>[o.x,o.z])),a=degrees*Math.PI/180;
 function move([x,z]){let u=(x-cx)*k*(mirror==='X'?-1:1),v=(z-cz)*k*(mirror==='Z'?-1:1);return [cx+dx+u*Math.cos(a)+v*Math.sin(a),cz+dz-u*Math.sin(a)+v*Math.cos(a)]}
 modify((o,e)=>{if(o.s||o.obj){[e.x,e.z]=move([o.x,o.z]);let r=o.s?o.s.rotation*180/Math.PI:o.rotation;r=degrees+(mirror==='X'?-r:mirror==='Z'?180-r:r);if(o.s){e.angle=r;e.size=Math.min(3,Math.max(.5,o.s.size*k))}else{e.rotation=r%360;e.width*=k;e.depth*=k;e.height*=k}}
 else {e.points=o.points.map(move);e.height*=k}e.y=Math.max(o.s?.23:0,o.y+dy)})
}
function removeItems(){
 let ids=new Set(chosen().filter(o=>!o.lock).map(o=>o.id)),c=clone(config);
 c.shapes=c.shapes.filter(o=>!ids.has(o.id));c.objects=c.objects.filter(o=>!ids.has(o.id));c.manual=c.manual.filter(o=>!ids.has(o.id));for(let id of ids){if(seatMap.get(id)?.s&&!id.startsWith('M-'))c.removed.push(id);delete c.edits[id]}
 picked.clear();savePlan(c)
}
function duplicate(){
 let c=clone(config);picked.clear();let group=uid();for(let o of clip){let id=uid();if(o.s){id='M-'+id;c.manual.push({id,x:o.x+2,z:o.z+2,y:o.y,tier:o.s.tier,row:o.s.row,number:c.manual.length+1,angle:o.s.rotation*180/Math.PI,category:o.s.category})}
 else if(o.obj)c.objects.push({...o,id,name:o.name+' copy',x:o.x+2,z:o.z+2})
 else c.shapes.push({...o,id,name:o.name+' copy',points:o.points.map(([x,z])=>[x+2,z+2]),group:o.group?group:null,lock:false});
 if(o.group)c.edits[id]={group};picked.add(id)}savePlan(c)
}
function shape(p,k=kind,h=height,col=paint){return {points:p,id:uid(),name:k+' '+(config.shapes.length+1),kind:k,color:col,height:h,y:k==='Truss'?12:k==='Artist path'?config.stageHeight+.05:0}}
function template(n){
 let c=clone(config);c.shapes=c.shapes.filter(o=>!o.template);c.stage=n==='Box loop'||n==='B-stage'?n:'End';c.stageX=c.stageZ=0;c.runway=c.stage==='End'?0:Math.min(16,c.length*.14);c.floor=true;
 let l=c.shape==='Circular'?Math.max(c.width,c.length):c.length,w=Math.min(c.width*.25,16),z=-l/2+3+c.stageDepth,d=Math.max(3,(l/2-z)*.43);
 function add(p,k='Runway'){let o=shape(p,k,c.stageHeight,paint);o.template=true;o.name=k+' '+(c.shapes.length+1);c.shapes.push(o)}
 function rect(x,y,a,b,k){add([[x-a/2,y],[x+a/2,y],[x+a/2,y+b],[x-a/2,y+b]],k)}
 if(n==='Diamond'){rect(0,z,3,d);add([[0,z+d-1],[w/2,z+d+w/2],[0,z+d+w],[-w/2,z+d+w/2]],'Satellite')}
 if(n==='H-stage'){for(let x of [-w/2,w/2])rect(x,z,3,d*1.55);rect(0,z+d*.7,w,3)}
 if(n==='Cross'){rect(0,z,3,d*1.55);rect(0,z+d*.7,w*1.5,3)}
 if(n==='Dual'){rect(0,z,3,d);rect(0,z+d,w*1.45,6,'Satellite')}
 savePlan(c)
}
function addBlock(single){
 let p=points;if(!single&&(p.length<3||!triangles(p).length))return toast('Draw a simple boundary first',true);
 let c=clone(config),[x0,z0,x1,z1]=bounds(p),cx=(x0+x1)/2,cz=(z0+z1)/2,R=Math.hypot(x1-x0,z1-z0)/2,theta=angle*Math.PI/180;
 let next=1;for(let o of c.manual)next=Math.max(next,+o.row+1);
 let count=0,group=uid(),tierSeats=follow==='Nearest tier'?items.filter(o=>o.s?.tier):[],occupied=new Set();
 function placeOne(x,z,row,k,a){
 if(c.manual.length>=5000||!single&&!inside([x,z],p))return;
 let y=.23,tier=0;
 if(follow==='Nearest tier'){let near=null,d=2;for(let t of tierSeats){let v=Math.hypot(x-t.x,z-t.z);if(v<d){d=v;near=t}}if(!near)return;y=near.y;tier=near.s.tier}
 else if(!floorAllowed(c,x,z)||c.shapes.some(o=>!o.hide&&o.y<1.3&&o.kind!=='Artist path'&&inside([x,z],o.points)))return;
 let id='M-'+uid();c.manual.push({id,x,z,y,tier,row:row+next,number:k+1,angle:a,category:activeType});if(!single)c.edits[id]={group};picked.add(id);count++
 }
 picked.clear();
 if(single)placeOne(...p[0],0,0,angle);
 else if(R>220||R*R/(pitch*stepZ)>12000||tierSeats.length&&R>10)return toast('Choose a smaller boundary. Tier blocks are limited to a 10 m radius.',true);
 else for(let i=0;i<=(pattern==='Circular'?R:2*R)/stepZ;i++){
 let r=(i+1)*stepZ,L=pattern==='Circular'?Math.PI*2*r:2*R;
 for(let j=0;j*pitch<L;j++){let u=j*pitch+(aisleN?Math.floor(j/aisleN)*gap:0);if(u>=L)break;
 let X=u-R,Z=i*stepZ-R,A=angle;
 if(pattern==='Circular'){X=r*Math.sin(u/r);Z=r*Math.cos(u/r);A+=u/r*180/Math.PI}
 if(pattern==='Curved'){Z-=X*X/(3*R);A+=Math.atan2(X,2*R)*180/Math.PI}
 placeOne(cx+X*Math.cos(theta)+Z*Math.sin(theta),cz-X*Math.sin(theta)+Z*Math.cos(theta),i,j,A)
 }}
 if(!count)return toast('No valid locations. Check the floor, tier, exclusions and manual seat limit.',true);
 points=[];if(!single)tool='Select';savePlan(c)
}
function finish(){
 if(tool==='Fill')return addBlock(false);
 if(tool!=='Draw')return;
 if(points.length<(kind==='Artist path'?2:3)||kind!=='Artist path'&&!triangles(points).length)return toast('Use a simple outline with at least three corners.',true);
 let o=shape(points);points=[];picked=new Set([o.id]);tool='Select';savePlan({...config,shapes:[...config.shapes,o]})
}
function act(a){
 $('#menu')?.remove();
 if(a==='View 3D')return closePlan();
 if(a==='Save')return saveProject();if(a==='Backup')return exportFile('project');
 if(a==='Undo')return undo();if(a==='Redo')return redo();
 if(a==='Shortcuts')return openModal('Editor shortcuts','Inside Edit plan','<p>V select · G move · R rotate · S scale · M measure · F focus · H hide · Delete remove</p><p>Ctrl + C / V / D copy, paste or duplicate. Ctrl + G groups items. Ctrl + Shift + G ungroups. Ctrl + Z / Y undo and redo. Ctrl + S saves locally.</p><p>Alt-click selects one member of a group. Use Shift to extend selection, the wheel to zoom and the middle button to pan. F11 uses browser fullscreen. Draw a polygon and press Enter to finish.</p>','','narrow');
 if(toolsList.includes(a)){tool=a;points=[];measure='';drag=null;panel();return}
 if(a.startsWith('layout:'))return template(a.slice(7));
 if(a==='Finish drawing'||a==='Fill area')return finish();
 if(a==='Undo point')points.pop();if(a==='Clear points')points=[];
 if(a==='Clear')picked.clear();if(a==='All visible')picked=new Set(items.filter(visible).map(o=>o.id));
 if(a==='Fit')fitPlan();if(a==='+'||a==='−')zoomPlan(pc.width/2,pc.height/2,a==='+'?1.4:1/1.4);
 if(a==='snap')snap=!snap;if(a==='magnet')magnet=!magnet;
 if(a==='Clear floor seating'||a==='Restore floor seating')return savePlan({...config,rows:model.rows,floor:a.startsWith('Restore')});
 if(a==='Clear main stage'||a==='Restore main stage')return savePlan({...config,stage:a.startsWith('Restore')?'End':'None',runway:0});
 if(a==='Restore seats')return savePlan({...config,removed:[]});
 if(a==='Show all'){let c=clone(config);c.hidden=[];for(let o of c.shapes)o.hide=false;for(let e of Object.values(c.edits))e.hide=false;return savePlan(c)}
 if(a==='Remove texture')return modify((o,b)=>delete b.texture);if(a==='Paste')return duplicate();
 let sel=chosen(),o=sel[0];if(!o)return panel();
 if(a==='360° view'&&o.s){closePlan();renderer.select(o.s);renderer.setView('Seat');return}
 if(a==='Delete')return removeItems();
 if(a==='Copy'||a==='Duplicate'){clip=clone(sel);if(a==='Duplicate')return duplicate();toast('Selection copied')}
 if(a==='Focus'){let [x,z]=avg(sel.map(o=>[o.x,o.z]));scale=Math.max(scale,20);ox=pc.width/2-scale*x;oz=pc.height/2-scale*z}
 if(a==='Lock section'&&o.s){picked=new Set(items.filter(t=>t.s?.section===o.s.section&&t.s.tier===o.s.tier).map(t=>t.id));a='Lock'}
 if(['Group','Ungroup','Lock','Unlock','Hide'].includes(a)){let id=uid();return modify((o,e,c,i,edit)=>{let v=o.obj?edit:e;if(a==='Hide'){if(o.obj)c.hidden.push(o.id);else v.hide=true}else if(a==='Group'||a==='Ungroup')v.group=a==='Group'?id:null;else v.lock=a==='Lock'},a==='Unlock')}
 if(a.startsWith('Mirror'))return transformPlan(0,0,0,0,1,a.slice(-1));
 if(a==='Renumber'){let rows=new Set(sel.filter(t=>t.s).map(t=>[t.s.tier,t.s.section,t.s.row].join('/'))),c=clone(config),nums=new Map();for(let t of items.filter(t=>t.s).sort((a,b)=>a.x-b.x||a.z-b.z)){let k=[t.s.tier,t.s.section,t.s.row].join('/');if(!rows.has(k))continue;if(t.lock)return toast('Unlock all seats in the row first',true);nums.set(k,(nums.get(k)||0)+1);(c.edits[t.id]??={}).number=nums.get(k)}return savePlan(c)}
 if(a.startsWith('Align')||a.startsWith('Space')){let axis=a.slice(-1).toLowerCase(),list=sel.slice().sort((a,b)=>a[axis]-b[axis]),vals=new Map(list.map((t,i)=>[t.id,a.startsWith('Align')?o[axis]:list[0][axis]+i*(list.at(-1)[axis]-list[0][axis])/Math.max(1,list.length-1)]));return modify((o,e)=>{let d=vals.get(o.id)-o[axis];if(o.s||o.obj)e[axis]=vals.get(o.id);else e.points.forEach(p=>p[axis==='x'?0:1]+=d)})}
 if(a==='Preview motion'){return motion3D(o);playing=!playing;let t=performance.now(),src=clone(o.points),[x,z]=avg(src);function tick(now){if(!playing||!planActive||!picked.has(o.id)||now-t>6000){o.points=src;playing=false;drawPlan();return}let u=(now-t)*Math.PI/3000,v=o.kind==='Rotating stage'?u:0;o.points=src.map(([X,Z])=>[x+(X-x)*Math.cos(v)-(Z-z)*Math.sin(v),z+(X-x)*Math.sin(v)+(Z-z)*Math.cos(v)+(v?0:Math.sin(u)*(o.travel??5))]);drawPlan();requestAnimationFrame(tick)}requestAnimationFrame(tick)}
 panel()
}
pane.oninput=e=>{if(e.target.id==='find'){query=e.target.value;layers()}}
pane.onchange=e=>{
 if(e.target.id==='texture'){textureFile(e.target.files[0]);return}let k=e.target.dataset.q,v=e.target.value;if(!k)return;
 let n=Number(v),m=n/factor(),sel=chosen(),[x,z]=avg(sel.map(q=>[q.x,q.z]));
 if(e.target.type==='number'&&(!Number.isFinite(n)||Math.abs(n)>2000||!v))return panel();
 switch(k){
 case 'layer':layer=v;break;case 'units':units=v;break;case 'grid':grid=Math.max(.05,Math.min(20,m));break;
 case 'activeType':activeType=v;break;case 'follow':follow=v;break;case 'pattern':pattern=v;break;
 case 'pitch':pitch=Math.max(.45,m);break;case 'stepZ':stepZ=Math.max(.55,m);break;case 'gap':gap=Math.max(0,m);break;case 'aisleN':aisleN=Math.max(0,Math.round(n));break;case 'angle':angle=n;break;
 case 'height':height=Math.max(.02,m);break;case 'paint':paint=v;break;case 'kind':kind=v;paint=colors[partsList.indexOf(v)];height=({'Fan pit':.04,Standing:.04,Exclusion:.025,'LED floor':.1,'LED wall':7,'Artist path':.05,Backstage:4,Truss:.4,Pillar:10,Barrier:1.1})[v]??1.4;break;
 case 'x':return transformPlan(m-x);case 'z':return transformPlan(0,m-z);case 'y':return transformPlan(0,0,m-sel[0].y);case 'rotate':return transformPlan(0,0,0,n);case 'scale':return transformPlan(0,0,0,0,Math.min(10,Math.max(.1,n)));
 case 'category':return modify((o,b,c)=>{if(o.s)c.seatOverrides[o.id]=v});
 case 'finish':case 'name':case 'color':case 'objectHeight':case 'travel':return modify((o,b)=>{if(!o.s)b[k==='objectHeight'?'height':k]=k==='objectHeight'||k==='travel'?Math.max(.02,m):v.slice(0,65)})
 }panel()
}
function selectItem(o,extra=false){if(!extra)picked.clear();if(!o)return;let mode=picked.has(o.id)?'delete':'add';if(o.group){for(let t of items)if(t.group===o.group)picked[mode](t.id)}else picked[mode](o.id)}
pane.onclick=e=>{let d=e.target.closest('button')?.dataset;if(!d)return;if(d.p)return act(d.p);if(d.restore){let c=clone(config);c.edits[d.restore].hide=false;return savePlan(c)}if(d.item){if(e.altKey)picked=new Set([d.item]);else selectItem(seatMap.get(d.item),e.shiftKey);panel()}}
const mp=e=>{let r=pc.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top]};
function snapped(p){
 let q=snap?p.map(x=>Math.round(x/grid)*grid):p;
 if(magnet){let best=10/scale;for(let o of items)if(!picked.has(o.id)&&visible(o)){let d=Math.hypot(o.x-p[0],o.z-p[1]);if(d<best){q=[o.x,o.z];best=d}}}
 return q
}
function hit(p){let best,dist=8/scale;for(let o of items){if(!visible(o))continue;if(o.points&&inside(p,o.points))best=o;else if(o.s){let d=Math.hypot(o.x-p[0],o.z-p[1]);if(d<dist){best=o;dist=d}}}return best}
function zoomPlan(x,y,k){let [a,b]=world([x,y]);scale=Math.max(.3,Math.min(180,scale*k));ox=x-a*scale;oz=y-b*scale;drawPlan()}
pc.onwheel=e=>{e.preventDefault();zoomPlan(...mp(e),Math.exp(-e.deltaY*.0015))};
pc.oncontextmenu=e=>{e.preventDefault();$('#menu')?.remove();let o=hit(world(mp(e)));if(o&&!picked.has(o.id))selectItem(o);panel();pane.insertAdjacentHTML('beforeend','<div id="menu" style="left:'+Math.max(0,Math.min(e.clientX,innerWidth-160))+'px;top:'+Math.max(0,Math.min(e.clientY,innerHeight-350))+'px">'+['Focus','Copy','Paste','Duplicate','Group','Ungroup','Lock','Unlock','Delete'].map(a=>pb(a)).join('')+'</div>')};
pc.onpointerdown=e=>{
 $('#menu')?.remove();if(e.button===2)return;pc.setPointerCapture(e.pointerId);
 let start=mp(e),p=world(start),mode=e.button===1?'Pan':tool,sel=chosen();
 if(sel.length&&['Select','Move'].includes(mode)){let [x,y]=coord(avg(sel.map(o=>[o.x,o.z])));for(let [dx,dy,a] of [[48,0,'X'],[0,48,'Z'],[-30,-30,'Y']])if(Math.hypot(start[0]-x-dx,start[1]-y-dy)<9)mode=a}
 if(['Draw','Fill','Measure','Seat'].includes(mode)){
 if(mode==='Measure'&&points.length===2)points=[];
 points.push(snapped(p));if(mode==='Seat')return addBlock(true);
 if(mode==='Measure'&&points.length===2)measure='Distance '+show(Math.hypot(points[1][0]-points[0][0],points[1][1]-points[0][1]))+' '+units;
 drawPlan();return}
 if(mode==='Select'||mode==='Erase'){let o=hit(p);if(mode==='Erase'&&o)picked=new Set([o.id]);else if(e.altKey&&o)picked=new Set([o.id]);else selectItem(o,e.shiftKey);if(mode==='Erase'&&o)return removeItems();panel();return}
 if(mode==='Box'||mode==='Lasso')points=[p];drag={start,mode,ox,oz,extra:e.shiftKey}
};
pc.onpointermove=e=>{if(!drag)return;let q=mp(e),p=world(q),[x,y]=world(drag.start);drag.end=q;
 if(drag.mode==='Pan'){ox=drag.ox+q[0]-drag.start[0];oz=drag.oz+q[1]-drag.start[1]}
 if(drag.mode==='Box')points=[[x,y],[p[0],y],p,[x,p[1]]];if(drag.mode==='Lasso')points.push(p);drawPlan()};
pc.onpointerup=e=>{if(!drag)return;let {start,mode,extra}=drag;drag=null;let q=mp(e),dx=(q[0]-start[0])/scale,dz=(q[1]-start[1])/scale;
 if(['Box','Lasso'].includes(mode)){if(!extra)picked.clear();for(let o of items)if(visible(o)&&inside([o.x,o.z],points))picked.add(o.id);points=[];panel();return}
 if(mode==='Pan')return drawPlan();
 if(mode==='Rotate')return transformPlan(0,0,0,dx*scale);
 if(mode==='Scale')return transformPlan(0,0,0,0,Math.max(.1,Math.min(4,1+dx*scale/120)));
 let [x,z]=avg(chosen().map(o=>[o.x,o.z])),[X,Z]=snapped([x+dx,z+dz]);transformPlan(['Move','X'].includes(mode)?X-x:0,['Move','Z'].includes(mode)?Z-z:0,mode==='Y'?-dz:0)
};
pc.onpointercancel=()=>{drag=null;points=[];drawPlan()};
document.addEventListener('keydown',e=>{
 if(!planActive||curModal||e.target.matches('input,textarea,select'))return;
 let k=e.key.toLowerCase(),a=e.ctrlKey||e.metaKey?({c:'Copy',v:'Paste',d:'Duplicate',g:e.shiftKey?'Ungroup':'Group',s:'Save',z:e.shiftKey?'Redo':'Undo',y:'Redo'})[k]:({v:'Select',g:'Move',r:'Rotate',s:'Scale',m:'Measure',f:'Focus',h:'Hide',delete:'Delete',enter:'Finish drawing',backspace:'Undo point',escape:'Select'})[k];if(a){e.preventDefault();act(a)}
},true);

let sideIndex=0,eyeHeight=1.13,fov=67,crowd=false,heat=false,scores=null,analysisWorker=null,comparison=null,axisMode='Move',walking=false,animating=false
const tones=['#39d88b','#c8df47','#ffad37','#e45452','#6a7482'],bands=['90–100%','70–89%','40–69%','0–39%','Excluded']
const band=(s,r)=>s.blocked?4:r.score>=90?0:r.score>=70?1:r.score>=40?2:3
function standPanel(){
 let st=config.stands[sideIndex]
 return group('Independent stands',F('Stand','sideIndex',['East','South','West','North'][sideIndex],{list:['East','South','West','North']})+row(F('Tier limit','sideTiers',Math.min(st.tiers,config.tiers),{min:1,max:config.tiers}),F('Base lift','sideOffset',st.offset,{unit:'m',min:0,max:12,step:.1}))+F('Rise multiplier','sideRise',st.rise,{min:.55,max:1.7,step:.05})+st.rows.slice(0,config.tiers).map((v,i)=>F('Tier '+(i+1)+' rows','sideRows'+i,v,{unit:'0 = auto',min:0,max:48})).join('')+B('Reset stand','sideReset')+'<p class="tiny">The global row count limits the available terrace depth. Manual row limits change total capacity.</p>')+group('Access & retail',B('Add concourse kit','kit','plus')+B('Browse interiors','interior','door'))
}
function vField(k,el){
 if(!k)return false
 if(k==='sideIndex'){sideIndex=el.selectedIndex;renderRight();return true}
 if(k.startsWith('side')){let c=clone(config),st=c.stands[sideIndex];if(k.startsWith('sideRows'))st.rows[+k.at(-1)]=+el.value;else st[k[4].toLowerCase()+k.slice(5)]=+el.value;c.rows=model.rows;commit(c);return true}
 if(k==='vEye'||k==='vZoom'){
 if(k==='vEye'){eyeHeight=Math.max(.6,Math.min(2.1,+el.value));let table=cvalues(model,eyeHeight);for(let s of model.seats)s.cValue=table.get(s.id).value;invalidate();displayModel()}else fov=Math.min(110,Math.max(25,+el.value))
 renderer.eyeHeight=eyeHeight;renderer.fov=fov;if(view==='Seat'&&selectedSeat)renderer.setView('Seat');renderRight();return true}
 return false
}
function invalidate(){analysisWorker?.terminate();analysisWorker=null;heat=false;scores=null;comparison=null}
function displayModel(){
 if(!renderer)return
 let scene=colored8(model)
 if(heat&&scores){let groups=tones.map((col,i)=>({name:bands[i],seats:[],color:[1,3,5].map(k=>parseInt(col.slice(k,k+2),16)/255)}))
 let seats=model.seats.map(s=>{let cat=band(s,scores.get(s.id)),v={...s,cat};groups[cat].seats.push(v);return v});scene={...model,groups,seats}}
 renderer.update(scene,false);$('#legend').innerHTML=scene.groups.filter(g=>g.seats.length).map(g=>'<span><i style="background:rgb('+g.color.map(v=>Math.round(v*255)).join(',')+')"></i>'+esc(g.name)+'</span>').join('')
}
function targets(){return sampleVenue(config,model)}
function runAnalysis(){
 if(pending)return toast('Wait for the layout to finish updating')
 analysisWorker?.terminate();analysisWorker=new Worker('./sight.js',{type:'module'})
 analysisWorker.onmessage=e=>{scores=new Map(e.data.map(r=>[r.id,r]));analysisWorker.terminate();analysisWorker=null;heat=true;for(let s of model.seats){let n=scores.get(s.id).score;s.visibility=n===100?'clear':n===0?'obstructed':'partial view'}displayModel();renderRight();if(curModal==='Seating inventory')renderSeatRows();setStatus('Visibility calculated for '+fmt(scores.size)+' seats');toast('Heatmap ready')}
 analysisWorker.onerror=()=>{analysisWorker=null;renderRight();toast('Analysis failed. Try a smaller layout.',true)}
 analysisWorker.postMessage({meshes:model.meshes,seats:model.seats,...targets(),eye:eyeHeight,crowd,head:config.studio.head/1000});renderRight();setStatus('Testing lines of sight…')
}
function visionPanel(){
 let counts=[0,0,0,0,0];if(scores)for(let s of model.seats)counts[band(s,scores.get(s.id))]++
 return group('Seat visibility',F('Eye above seat','vEye',eyeHeight,{min:.6,max:2.1,step:.05,unit:'m'})+B(crowd?'Spectators included':'Empty venue','crowd')+B(analysisWorker?'Cancel analysis':'Calculate heatmap','analyse','eye','primary')+(scores?'<div class="heatlist">'+bands.map((s,i)=>'<div><i style="background:'+tones[i]+'"></i>'+s+'<b>'+fmt(counts[i])+'</b></div>').join('')+'</div>'+B(heat?'Show seat colours':'Show heatmap','heat')+B('Visibility CSV','scoreCSV','download'):'')+'<p class="tiny">Percentage of '+targets().targets.length+' sampled points visible from each seat. Spectator mode adds approximate seated bodies. Screens are scored separately. Select a seat to compare views.</p>')
}
function seatTools(s){
 let r=scores?.get(s.id),m=targets().targets[0],d=Math.hypot(m[0]-s.x,m[1]-s.y-eyeHeight,m[2]-s.z)
 return group('360° inspection','<p>C '+(s.cValue??'—')+' mm · Head clearance '+(s.cValue==null?'—':s.cValue-config.studio.head)+' mm</p>'+row(F('Eye height','vEye',eyeHeight,{unit:'m',step:.05}),F('Field of view','vZoom',fov,{unit:'°',min:25,max:110}))+B('Enter seat','seatView','eye','primary')+B('Save view','pngView','image')+'<p>'+d.toFixed(1)+' m · '+(Math.atan2(m[1]-s.y-eyeHeight,Math.hypot(m[0]-s.x,m[2]-s.z))*180/Math.PI).toFixed(1)+'° elevation</p>'+(r?'<p>Area '+r.score+'% · Screen '+(r.screen===null?'N/A':r.screen+'%')+'</p>':B(analysisWorker?'Cancel analysis':'Calculate visibility','analyse'))+B('Path from seat','seatRoute')+B('Pin for comparison','pin')+(comparison?B('Compare seats','compare'):'')+B(crowd?'Remove spectators':'Add spectators','crowd')+B('Day / night','cycle'))
}
function pic(s){renderer.selected=s;renderer.setView('Seat');return renderer.canvas.toDataURL('image/jpeg',.85)}
function compareSeats(){return pairedView()}
function kit(){
 let c=clone(config),[A,B]=model.extent;c.concourse=true;c.entrances=true;c.objects=c.objects.filter(o=>!o.name.startsWith('Concourse ·'))
 if(c.objects.length>118){toast('Keep 32 component slots free to add this kit.');return}
 for(let i=0;i<4;i++){let a=i*Math.PI/2,X=Math.sin(a),Z=Math.cos(a),radius=(i%2?A:B)-5
 for(let [type,dx,dz] of [['Gateway',0,2],['Walkway',0,0],['Shop',-8,0],['Restrooms',8,0],['Staircase',15,-1],['Railing',-14,-2],['Ramp',-19,0],['Lift',21,-1]]){
 let [width,height,depth]=library[type];c.objects.push({id:uid(),name:'Concourse · '+type+' '+(i+1),type,width,height,depth,x:X*(radius+dz)+dx*Z,z:Z*(radius+dz)-dx*X,y:0,rotation:i*90,color:type==='Shop'?'#cd824d':'#8396a4'})
 }}
 closeModal();commit(c);toast('Four editable entrance areas added')
}
function action6(a){
 if(a==='vision'){selection='Venue';placement='';inspectorTab='analysis';renderRight();$('#right').scrollTop=0;return true}
 if(a==='sideReset'){let c=clone(config);c.stands[sideIndex]={};commit(c);return true}
 if(a==='kit'){kit();return true}
 if(a==='interior'){openModal('Interiors & access','Add a component, then position it with the coloured handles.',B('Add concourse kit','kit','plus','primary')+B('Walk through venue','walk','door')+'<div class="preset-grid">'+Object.keys(library).map(n=>'<button class="preset" data-add="'+n+'">'+I('box')+n+'</button>').join('')+'</div>');return true}
 if(a==='analyse'){if(analysisWorker){analysisWorker.terminate();analysisWorker=null;renderRight();setStatus('Analysis cancelled')}else runAnalysis();return true}
 if(a==='heat'){heat=!heat;displayModel();renderRight();return true}
 if(a==='scoreCSV'){download(['seat_id,visible_percent,screen_percent,distance_m,elevation_deg,excluded',...model.seats.map(s=>{let r=scores.get(s.id);return [s.id,r.score,r.screen??'',r.distance,r.angle,s.blocked].join(',')})].join('\n'),'sightlines.csv','text/csv');return true}
 if(a==='pin'){comparison=selectedSeat;renderRight();toast('Seat pinned. Select a second seat.');return true}
 if(a==='compare'){compareSeats();return true}
 if(a==='cycle'){renderer.mode=renderer.mode==='Daylight'?'Concert night':'Daylight';renderer.draw();return true}
 if(a==='crowd'){commit({...config,studio:{...config.studio,density:crowd?0:100}});return true}
 if(a==='pngView'){if(view!=='Seat')renderer.setView('Seat');exportFile('png');return true}
 if(a==='nextSeat'||a==='prevSeat'){let i=model.seats.findIndex(s=>s.id===selectedSeat?.id),n=model.seats.length;if(n){renderer.select(model.seats[(i+n+(a==='nextSeat'?1:-1))%n]);renderer.setView('Seat')}return true}
 if(a.startsWith('axis')){axisMode=a.slice(4);gizmo();return true}
 if(a==='walk'){closeModal();renderer.select(null);renderer.walk=true;renderer.seatEye=[0,1.65,model.extent[1]-2];renderer.seatYaw=Math.PI;renderer.seatPitch=0;renderer.view='Seat';renderer.onView('Seat');renderer.draw();toast('WASD to move · Q/E change height · Drag to look · Esc exits');return true}
 if(a==='fit'&&renderer.walk){renderer.fit();return true}
 return false
}
document.addEventListener('keydown',e=>{if(!renderer?.walk||view!=='Seat'||planActive||curModal||e.target.matches('input,select'))return;let k=e.key.toLowerCase(),a=renderer.seatYaw,p=renderer.seatEye,d=e.shiftKey?3:1;if(!'wasdqe'.includes(k))return;let u=k==='w'?d:k==='s'?-d:0,v=k==='a'?d:k==='d'?-d:0;let nx=p[0]+u*Math.sin(a)+v*Math.cos(a),nz=p[2]+u*Math.cos(a)-v*Math.sin(a);if(!renderer.navCollision||renderer.navCollisionModel!==model){renderer.navCollision=collisionIndex(model);renderer.navCollisionModel=model}if((u||v)&&!renderer.navCollision.clear([p[0],p[2],Math.max(0,p[1]-1.65)],[nx,nz,Math.max(0,p[1]-1.65)])){toast('Movement blocked by venue geometry');return}p[0]=nx;p[2]=nz;p[1]=Math.max(.35,p[1]+(k==='q'?-.5:k==='e'?.5:0));renderer.draw()})
function gizmo(){
 let root=$('#handles');if(!root)return;root.innerHTML=''
 let o=config.objects.find(o=>o.id===selection);if(!o||!renderer?.vp||view==='Seat'||config.hidden.includes(o.id)||config.edits[o.id]?.lock)return
 let m=renderer.vp,c=renderer.canvas
 function proj(x,y,z){let w=m[3]*x+m[7]*y+m[11]*z+m[15];return [(1+(m[0]*x+m[4]*y+m[8]*z+m[12])/w)*c.clientWidth/2,(1-(m[1]*x+m[5]*y+m[9]*z+m[13])/w)*c.clientHeight/2]}
 let [X,Y]=proj(o.x,o.y+o.height/2,o.z)
 for(let key of ['x','y','z']){let [x,y]=proj(o.x+(key==='x'),o.y+o.height/2+(key==='y'),o.z+(key==='z')),a=Math.atan2(y-Y,x-X),size=Math.max(.5,Math.hypot(x-X,y-Y)),b=document.createElement('button');b.textContent=key.toUpperCase();b.title=axisMode+' '+key;b.style.cssText='left:'+(X+58*Math.cos(a))+'px;top:'+(Y+58*Math.sin(a))+'px;background:'+({x:'#f38b78',y:'#bdf18e',z:'#85c7ff'})[key];let line=document.createElement('i');line.style.cssText='left:'+X+'px;top:'+Y+'px;transform:rotate('+a+'rad);background:'+b.style.background;root.append(line,b)
 b.onpointerdown=e=>{e.preventDefault();let start=[e.clientX,e.clientY];b.setPointerCapture(e.pointerId);let offset=t=>(t.clientX-start[0])*Math.cos(a)+(t.clientY-start[1])*Math.sin(a);b.onpointermove=t=>{b.style.transform='translate('+ (t.clientX-start[0])+'px,'+(t.clientY-start[1])+'px)'};b.onpointerup=t=>{let v=offset(t)/size,field=axisMode==='Move'?key:axisMode==='Rotate'?'rotation':({x:'width',y:'height',z:'depth'})[key];let n=axisMode==='Rotate'?o.rotation+offset(t):o[field]+v;commit({...config,objects:config.objects.map(q=>q.id===o.id?{...q,[field]:Math.round(n*10)/10}:q)})}}
 }
}
$('.scene-wrap').insertAdjacentHTML('beforeend','<div id="handles"></div>')
if(renderer){let draw=renderer.draw.bind(renderer);renderer.draw=()=>{draw();gizmo()}}
async function textureFile(file){if(!file)return;try{let im=await createImageBitmap(file),cn=document.createElement('canvas');cn.width=cn.height=32;let ctx=cn.getContext('2d');ctx.drawImage(im,0,0,32,32);let pixels=ctx.getImageData(0,0,32,32).data;let texture=Array.from({length:1024},(_,i)=>'#'+[0,1,2].map(j=>(Math.round(pixels[i*4+j]/51)*51).toString(16).padStart(2,'0')).join(''));modify((o,b)=>{if(o.kind)b.texture=texture})}catch{toast('Choose a valid PNG, JPEG or WebP file',true)}}
function motion3D(o){
 if(animating)return;closePlan();animating=true;let start=performance.now(),[x,z]=avg(o.points),original=model.meshes.find(m=>m.name===o.name);if(!original){animating=false;return}
 let points=original.positions.slice(),v=renderer.objects?.find(m=>m.name===o.name),frames=renderer.faces?.filter(f=>f.name===o.name).map(f=>[f,clone(f.pts)])
 function tick(now){
 let u=Math.min(1,(now-start)/5500)*Math.PI*2,t=o.kind==='Rotating stage'?u:0;
 function move(X,Y,Z){return [x+(X-x)*Math.cos(t)-(Z-z)*Math.sin(t),Y,z+(X-x)*Math.sin(t)+(Z-z)*Math.cos(t)+(t?0:Math.sin(u)*(o.travel??5))]}
 if(frames)for(let [f,p] of frames)f.pts=p.map(q=>move(...q))
 if(v){let pos=new Float32Array(points.length);for(let i=0;i<points.length;i+=3)pos.set(move(points[i],points[i+1],points[i+2]),i);let gl=renderer.gl;gl.bindBuffer(gl.ARRAY_BUFFER,v.buffers[0]);gl.bufferSubData(gl.ARRAY_BUFFER,0,pos)}
 renderer.draw();if(u<2*Math.PI)requestAnimationFrame(tick);else animating=false
 }requestAnimationFrame(tick)
}
import {segments,carve,cleanPaths} from './routes.js'
let routeFrame
function tracePath(r){
 const lines=segments([r]).filter(s=>s.length>.01)
 if(!lines.length)return
 closeModal();placement='';renderer.select(null);renderer.walk=true;renderer.view='Seat';renderer.onView('Seat')
 let i=0,t=0,last=performance.now()
 function step(now){
 if(!renderer.walk||view!=='Seat')return
 t+=Math.min(.3,(now-last)/1000)*5;last=now
 while(i<lines.length-1&&t>lines[i].travel)t-=lines[i++].travel
 let s=lines[i],k=Math.min(1,t/s.travel)
 renderer.seatEye=[s.x+s.dx*k,1.68+s.y+(s.Y-s.y)*k,s.z+s.dz*k];renderer.seatYaw=Math.atan2(s.dx,s.dz);renderer.seatPitch=-.16;renderer.draw()
 if(k<1)routeFrame=requestAnimationFrame(step);else toast('Destination reached')
 }
 cancelAnimationFrame(routeFrame);routeFrame=requestAnimationFrame(step)
}
function routeEditor(origin){if(!model||pending)return toast('Wait for geometry to finish');
 const routes=clone(config.routes),[a,b]=model.extent
 let idx=0,point=-1,held=false,zoom=1,dx=0,dz=0
 const fresh=()=>({name:'Exit '+(routes.length+1),width:4,cut:false,color:'#62e2bd',points:[]})
 if(origin&&routes.length<24){
 let p=[origin.x,origin.z,Math.max(0,origin.y-.23)],r=fresh()
 r.width=1.4;r.stairs=true;r.name='From '+origin.id
 let nearest=routes.filter(o=>o.points.length>1).sort((a,b)=>Math.hypot(a.points[0][0]-p[0],a.points[0][1]-p[1])-Math.hypot(b.points[0][0]-p[0],b.points[0][1]-p[1]))[0]
 r.points=[p]
 if(origin.tier&&origin.section!=='MANUAL'){
 let row=model.seats.filter(s=>s.tier===origin.tier&&s.section===origin.section&&s.row===origin.row).sort((a,b)=>a.seat-b.seat)
 if(row.length>1){
 let [last,next]=origin.seat-row[0].seat<row.at(-1).seat-origin.seat?[row[0],row[1]]:[row.at(-1),row.at(-2)]
 let dx=last.x-next.x,dz=last.z-next.z,k=(config.aisle/2+.28)/Math.hypot(dx,dz)
 if(Number.isFinite(k))r.points.push([last.x+dx*k,last.z+dz*k,p[2]])
 }}
 if(nearest)r.points.push(...clone(nearest.points.slice(0,64-r.points.length)))
 idx=routes.length;routes.push(r);point=0
 }
 if(!routes.length)routes.push(fresh())
 openModal('Paths & exits','Click to add points. Drag a node to move it or select it to set height. Wheel to zoom. Shift-drag to pan.','<div id="paths8"><canvas width="960" height="740"></canvas><aside></aside></div>','<span id="routeInfo"></span><button class="primary" id="applyPaths">Apply routes</button>','wide')
 const cv=$('#paths8 canvas'),g=cv.getContext('2d'),side=$('#paths8 aside')
 const pt=(x,z)=>[480+dx+x*zoom,370+dz+z*zoom]
 function fit(){let all=routes.flatMap(r=>r.points);zoom=Math.min(440/Math.max(a+28,...all.map(p=>Math.abs(p[0]))),330/Math.max(b+28,...all.map(p=>Math.abs(p[1]))));dx=dz=0}
 function render(){
 let r=routes[idx]
 side.innerHTML='<label>Route<select id="routeChoice">'+routes.map((o,i)=>'<option value="'+i+'" '+(idx===i?'selected':'')+'>'+esc(o.name)+'</option>').join('')+'</select></label><div><button id="newPath">+ Route</button><button id="delPath">Delete route</button></div><label>Destination<input maxlength="65" id="dest" value="'+esc(r.name)+'"></label><label>Width in metres<input type="number" min="1" max="15" step=".5" id="pathW" value="'+r.width+'"></label><label>Marking colour<input type="color" id="pathCol" value="'+r.color+'"></label><label>Selected node height (m)<input type="number" min="0" max="80" step=".1" id="nodeY"></label><label><input type="checkbox" id="stairs8" '+(r.stairs?'checked':'')+'> Steps between heights</label><label><input type="checkbox" id="pathCut"  '+(r.cut?'checked':'')+'> Cut ground passage</label><small>Ground cuts remove seats and lower shell faces. Elevated routes are overlays. Review stairs and clearance manually.</small><div><button id="popPath">Remove node</button><button id="revPath">Reverse</button><button id="fitPath">Fit</button></div><button id="autoPath">Add four gate routes</button><button id="flyPath">Follow saved route</button><button id="pathFile">Export paths JSON</button>'
 $('#routeChoice').onchange=e=>{idx=+e.target.value;point=-1;render()}
 $('#dest').oninput=e=>{r.name=e.target.value;$('#routeChoice').selectedOptions[0].textContent=r.name;draw()}
 $('#pathW').onchange=e=>{r.width=Math.min(15,Math.max(1,+e.target.value));e.target.value=r.width;draw()}
 $('#pathCol').oninput=e=>{r.color=e.target.value;draw()}
 $('#nodeY').onchange=e=>{if(r.points[point]){r.points[point][2]=Math.max(0,Math.min(80,+e.target.value));draw()}}
 $('#stairs8').onchange=e=>r.stairs=e.target.checked
 $('#pathCut').onchange=e=>{r.cut=e.target.checked;draw()}
 $('#newPath').onclick=()=>{if(routes.length>=24)return toast('Maximum 24 routes');routes.push(fresh());idx=routes.length-1;point=-1;render()}
 $('#delPath').onclick=()=>{routes.splice(idx,1);if(!routes.length)routes.push(fresh());idx=0;point=-1;render()}
 $('#popPath').onclick=()=>{r.points.splice(point<0?-1:point,1);point=-1;draw()}
 $('#revPath').onclick=()=>{r.points.reverse();point=-1;draw()}
 $('#fitPath').onclick=()=>{fit();draw()}
 $('#autoPath').onclick=()=>{
 if(routes.length>20)return toast('Leave room for four paths')
 if(!r.points.length)routes.splice(idx,1)
 idx=routes.length
 for(let i=0;i<4;i++){
 let angle=i*Math.PI/2,d=i%2?a:b,f=i%2?config.width/2:config.length/2
 let p=(u,v)=>[Math.round(u*Math.sin(angle)+v*Math.cos(angle)),Math.round(u*Math.cos(angle)-v*Math.sin(angle))]
 let start=[p(f-2,0)]
 for(let [cx,cz,w,l] of platforms(config)){
 let along=cx*Math.sin(angle)+cz*Math.cos(angle),across=cx*Math.cos(angle)-cz*Math.sin(angle)
 let half=(i%2?w:l)/2,span=(i%2?l:w)/2
 if(along+half>f-4.2&&Math.abs(across)<span+2.2){
 let lane=across+(across>0?-1:1)*(span+3)
 start=[p(f-2,lane),p(Math.max(f+1,along+half+3),lane),p(Math.max(f+1,along+half+3),0)]
 }
 }
 routes.push({...fresh(),name:['South · Parking','East · Taxi','North · Transit','West · Plaza'][i],color:['#9aea87','#ffbc64','#6dcfff','#d6a5ff'][i],points:[...start,p(d-5,0),p(d+6,0),p(d+17,10),p(d+24,10)]})
 }
 point=-1;fit();render()
 }
 $('#flyPath').onclick=()=>same(config.routes[idx],r)?tracePath(r):toast('Apply the route first, then reopen Paths.')
 $('#pathFile').onclick=()=>download(JSON.stringify(cleanPaths(routes),null,2),'paths.json','application/json')
 draw()
 }
 function draw(){
 g.fillStyle='#111921';g.fillRect(0,0,960,740)
 g.strokeStyle='#23323e';g.lineWidth=1;g.beginPath()
 for(let n=-600;n<=600;n+=10){g.moveTo(...pt(n,-600));g.lineTo(...pt(n,600));g.moveTo(...pt(-600,n));g.lineTo(...pt(600,n))}g.stroke()
 g.lineWidth=2;g.strokeStyle='#8c9ba6';g.beginPath()
 if(['Oval','Circular'].includes(config.shape))g.ellipse(...pt(0,0),a*zoom,b*zoom,0,0,7)
 else g.roundRect(...pt(-a,-b),a*2*zoom,b*2*zoom,Math.min(a,b)*zoom*.27)
 g.stroke()
 for(let s of model.seats){g.fillStyle=s.tier?'#7d93a8':'#576d81';let [x,z]=pt(s.x,s.z);g.fillRect(x,z,Math.max(1,zoom*.43),Math.max(1,zoom*.43))}
 for(let [x,z,w,d] of platforms(config)){g.fillStyle='#8274b2';g.fillRect(...pt(x-w/2,z-d/2),w*zoom,d*zoom)}
 g.font='bold 15px sans-serif'
 for(let o of config.objects){if(config.hidden.includes(o.id))continue;g.save();g.translate(...pt(o.x,o.z));g.rotate(-o.rotation*Math.PI/180);g.fillStyle=o.type==='Gateway'?'#b2e96b':'#c28960';g.fillRect(-o.width*zoom/2,-o.depth*zoom/2,o.width*zoom,o.depth*zoom);g.restore();if(o.type==='Gateway'){g.fillStyle='white';g.fillText('Gate',...pt(o.x,o.z))}}
 routes.forEach((r,i)=>{
 g.globalAlpha=i===idx?1:.65;g.strokeStyle=g.fillStyle=r.color;g.lineCap=g.lineJoin='round';g.lineWidth=Math.max(3,r.width*zoom);g.beginPath()
 r.points.forEach(p=>g.lineTo(...pt(...p)));g.stroke()
 for(let s of segments([r])){g.save();g.translate(...pt(s.x+s.dx/2,s.z+s.dz/2));g.rotate(Math.atan2(s.dz,s.dx));g.fillStyle='#102436';g.beginPath();g.moveTo(7,0);g.lineTo(-5,-5);g.lineTo(-5,5);g.fill();g.restore()}
 if(i===idx)r.points.forEach((p,j)=>{g.beginPath();g.arc(...pt(...p),8,0,7);g.fillStyle=j===point?'#ffba51':'white';g.fill()})
 if(r.points.length){let [x,y]=pt(...r.points.at(-1));g.fillStyle='white';g.fillText(r.name,Math.min(790,x+11),y-10)}
 });g.globalAlpha=1
 let r=routes[idx],end=r.points.at(-1),cut=carve(cleanPaths(routes))
 let obstacles=config.objects.filter(o=>!config.hidden.includes(o.id)&&o.y<2.6&&!['Gateway','Walkway','Entrance','Ramp','Staircase'].includes(o.type)&&segments([r]).some(s=>s.distance(o.x,o.z)<r.width/2+Math.hypot(o.width,o.depth)/2))
 
 if(platforms(config).some(([x,z,w,d])=>segments([r]).some(s=>{
 let n=Math.max(1,Math.ceil(s.length))
 for(let i=0;i<=n;i++)if(Math.abs(s.x+s.dx*i/n-x)<(w+r.width)/2&&Math.abs(s.z+s.dz*i/n-z)<(d+r.width)/2)return true
 return false
 })))obstacles.unshift({name:'Stage'})
 $('#nodeY').disabled=!r.points[point];$('#nodeY').value=r.points[point]?.[2]||0
 $('#pathCut').disabled=r.points.some(p=>p[2]);if($('#pathCut').disabled){r.cut=false;$('#pathCut').checked=false}
 $('#routeInfo').textContent=segments([r]).reduce((n,s)=>n+s.travel,0).toFixed(1)+' m · '+(end&&(Math.abs(end[0])>a||Math.abs(end[1])>b)?'Outside footprint':'Inside bounds')+(cut?' · '+model.seats.filter(s=>cut(s.x,s.y,s.z,.26)).length+' current seats affected':' · Markings only')+(obstacles.length?' · Check clearance near '+obstacles.slice(0,2).map(o=>o.name).join(', '):'')
 }
 function xy(e){let q=cv.getBoundingClientRect();return [(e.clientX-q.left)*960/q.width,(e.clientY-q.top)*740/q.height]}
 function move(x,y){let c=n=>Math.max(-600,Math.min(600,Math.round(n*2)/2));let h=routes[idx].points[point]?.[2];routes[idx].points[point]=[c((x-480-dx)/zoom),c((y-370-dz)/zoom),h||0];draw()}
 cv.onpointerdown=e=>{
 let [x,y]=xy(e),p=routes[idx].points;cv.setPointerCapture(e.pointerId)
 if(e.shiftKey||e.button===1){held=[x-dx,y-dz];return}
 point=p.findIndex(q=>{let [u,v]=pt(...q);return Math.hypot(x-u,y-v)<16})
 if(point<0){if(p.length>=64)return toast('64 nodes maximum');point=p.length;move(x,y)}
 held=true;draw()
 }
 cv.onpointermove=e=>{if(!held)return;let [x,y]=xy(e);if(held===true)move(x,y);else{dx=x-held[0];dz=y-held[1];draw()}}
 cv.onpointerup=cv.onpointercancel=()=>held=false
 cv.onwheel=e=>{e.preventDefault();let [x,y]=xy(e),k=e.deltaY>0?.84:1/.84;if(zoom*k<.35||zoom*k>80)return;dx=(x-480)*(1-k)+dx*k;dz=(y-370)*(1-k)+dz*k;zoom*=k;draw()}
 $('#applyPaths').onclick=()=>{if(routes.some(r=>r.points.length===1))return toast('Each route needs a second point');closeModal();commit({...config,routes:cleanPaths(routes)});toast('Routes applied · Ctrl+Z to undo')}
 fit();render()
}
import {request,merge,same,stamp,reconcile} from './sync.js'
let room=null,busy=false,conflict=null,books=read('af8links',[]),cloudStatus='Cloud',editVersion=0
const cloudButton=$('.top-actions');cloudButton.insertAdjacentHTML('afterbegin',B('Cloud','cloud','folder','cloudBtn'))
function status8(t){cloudStatus=t;$('.cloudBtn').textContent=t}
function detach(){room?.abort?.abort();clearTimeout(room?.timer);room=null;conflict=null;status8('Cloud');history.replaceState(null,'',location.pathname)}
function remember(r){
 books=read("af8links",books);
 books=[{id:r.id,key:r.key,role:r.role,name:config.name},...books.filter(o=>o.id!==r.id||o.role!==r.role)].slice(0,50)
 if(!write('af8links',books))toast('Save your private link. Browser storage unavailable.')
}
function change8(){editVersion++;if(!room)return
 if(config.id!==room.base.id||room.role==='viewer'){detach();toast('Editing a local copy');return}
 stamp(room.last||room.base,config);room.last=clone(config);status8('Sync pending');clearTimeout(room.timer);room.timer=setTimeout(sync,100)
}
function applyRemote(body){
 config=sanitize(body);if(view==='Seat')renderer.fit();past=[];future=[];selectedSeat=null;selection='Venue';placement='';renderer?.select(null);rebuild(false)
}
async function sync(){
 const r=room
 if(!r||pending||busy||conflict||drag||animating||renderer?.walk)return
 busy=true
 try{
 const doc=clone(config),dirty=!same(doc,r.base)
 if(!dirty&&(curModal||document.hidden||document.activeElement.matches('input,select,textarea')))return
 const data={id:r.id,key:r.key,rev:r.rev}
 if(dirty&&r.role!=='viewer'){
 try{
 let result=await request({...data,op:'save',body:doc})
 if(r!==room)return
 r.rev=result.rev;r.base=doc;bus?.postMessage(r.id);status8(same(config,doc)?'Synced':'Sync pending');return
 }catch(e){if(e.status!==409)throw e}
 }
 const x=await request({...data,op:'load'})
 if(r!==room||curModal||drag||renderer?.walk)return
 if(x.body){
 let next
 try{next=dirty?reconcile(config,x.body):x.body}catch(e){conflict=x;status8('Resolve edits');toast(e.message+'. Open Cloud to resolve.',true);return}
 r.base=x.body;r.rev=x.rev;r.last=clone(next);applyRemote(next);if(!same(next,x.body))setTimeout(sync,200);toast('Updated from cloud · revision '+r.rev)
 }
 status8(same(config,r.base)?'Synced':'Sync pending')
 }catch(e){if(room===r){status8(e.status===403?'Access lost':'Retry sync');r.error=e.message}}
 finally{busy=false}
}
const bus=typeof BroadcastChannel==='function'?new BroadcastChannel('arena-revisions'):null
if(bus)bus.onmessage=e=>{if(room?.id===e.data)sync()}
async function watch(r){
 r.abort=new AbortController()
 while(room===r){
 try{
 if(document.hidden||curModal||renderer?.walk||busy||drag||pending||conflict||document.activeElement.matches('input,textarea,select')){await new Promise(done=>setTimeout(done,700));continue}
 let res=await fetch('/api/studio',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({op:'watch',id:r.id,key:r.key,rev:r.rev}),signal:r.abort.signal})
 if(!res.ok)throw Error('Watch failed')
 let result=await res.text()
 if(room===r&&result.includes('change'))await sync()
 await new Promise(done=>setTimeout(done,300))
 }catch{if(room!==r)return;await sync();await new Promise(done=>setTimeout(done,3500))}
 }
}
setInterval(()=>{if(room&&!same(room.base,config))sync()},3500)
document.addEventListener('visibilitychange',()=>{if(!document.hidden)sync()})
window.addEventListener('online',sync)
window.addEventListener('beforeunload',e=>{if(room&&!same(config,room.base)){e.preventDefault();e.returnValue=true}})
const act8=(text,cmd,cls='')=>'<button class="'+cls+'" data-cloud="'+cmd+'">'+esc(text)+'</button>'
const link8=(id,key)=>location.origin+'/studio#room='+id+'.'+key
function showLink(label,url){
 openModal(label,'Anyone with this link has the indicated access. Keep it private.','<input id="link8" readonly value="'+esc(url)+'">'+act8('Copy link','copy','primary')+act8('Back','menu'))
 $('#link8').select()
}
function cloudMenu(){
 let r=room,owner=r?.role==='owner'
 let controls=conflict?'<p>Concurrent changes conflict. Either keep the cloud version or save your edits in a separate room.</p>'+act8('Use cloud revision','remote')+act8('Save my version separately','create'):r?'<p>'+esc(r.role)+' · revision '+r.rev+' · '+esc(cloudStatus)+' '+esc(r.error&&cloudStatus!=='Synced'?r.error:'')+'</p>'+act8('My private '+r.role+' link','self')+act8('Work locally','detach')+(owner?'<h3>Share this project</h3><p>Creating a link replaces the previous link for that role. Viewers can inspect and make local copies.</p>'+['editor','viewer'].map(k=>act8('New '+k+' link',k)+act8('Revoke '+k,'stop'+k)).join('')+'<h3>Project tools</h3>'+act8('Restore previous revision','restore')+act8('Free reservations','tickets'):''):'<p>Save this venue online and invite collaborators. This browser remembers your private links. Keep a backup of the owner link to use another device.</p>'+act8('Save to cloud','create','primary')
 openModal('Cloud projects','Live updates pause while a dialog is open. Concurrent changes to the same field use a deterministic tie-break. Local Save stays on this device.','<div class="cloud8">'+controls+'<h3>Recent rooms on this device</h3>'+books.map((b,i)=>act8(b.name+' · '+b.role,'open'+i)).join('')+'</div>')
}
async function joinRoom(id,key){
 let start=editVersion,x=await request({op:'load',id,key})
 if(start!==editVersion)throw Error('Layout changed during opening. Please retry.')
 if(!x.body?.id)throw Error('Missing project')
 snapshot(config);detach();openProject(x.body)
 room={id,key,rev:x.rev,base:clone(config),role:x.role};remember(room);watch(room);status8(x.role==='viewer'?'View copy':'Synced')
}
async function cloudAction(a){
 if(a==='menu')return cloudMenu()
 if(a==='copy'){let el=$('#link8');el.select();await navigator.clipboard.writeText(el.value);return toast('Link copied')}
 if(a==='detach'){detach();closeModal();return}
 if(a==='remote'){applyRemote(conflict.body);room.base=conflict.body;room.rev=conflict.rev;conflict=null;status8('Synced');closeModal();return}
 if(a==='create'){
 let key=crypto.randomUUID(),body=clone(config),x=await request({op:'create',key,body})
 detach();room={...x,key,base:body,role:'owner'};remember(room);watch(room);status8('Synced');return showLink('Private owner link',link8(x.id,key))
 }
 if(a.startsWith('open')){
 if(room&&!same(config,room.base))throw Error('Sync or detach before switching projects')
 let b=books[+a.slice(4)];return joinRoom(b.id,b.key)
 }
 let {id,key}=room,data={id,key}
 if(a==='self')return showLink('Private '+room.role+' link',link8(id,key))
 if(a==='restore'){let x=await request({...data,op:'previous'});closeModal();commit(x.body,true);return}
 if(['tickets','publishSeats','closeEvent','resumeEvent'].includes(a)){
 if(pending)throw Error('Wait for the layout to finish')
 let x=await request({...data,op:'event',name:config.name,inventory:a==='publishSeats'?model.seats.filter(s=>!s.blocked).map(s=>s.id):undefined,body:a==='tickets'||a==='publishSeats'?undefined:a==='resumeEvent'})
 return openModal('Free reservations','One frozen inventory per cloud room. Future design changes do not change its seats.',x.event?'<p>'+esc(x.event.name)+' · '+(x.event.live?'Open':'Closed')+'</p><input id="link8" readonly value="'+location.origin+'/studio#tickets='+x.event.id+'">'+act8('Copy link','copy')+act8(x.event.live?'Close reservations':'Reopen reservations',x.event.live?'closeEvent':'resumeEvent'):'<p>Anyone with the event link can reserve free seats. No identity verification or purchase limit.</p>'+act8('Open reservations for '+fmt(model.capacity)+' seats','publishSeats','primary'))
 }
 let stop=a.startsWith('stop'),x=await request({...data,op:stop?'revoke':'invite',body:a.replace('stop','')})
 if(stop)return toast('Link revoked')
 showLink('Shared '+a+' link',link8(id,x.token))
}
document.addEventListener('click',async e=>{
 let b=e.target.closest('[data-cloud]')
 if(!b)return;b.disabled=true
 try{await cloudAction(b.dataset.cloud)}catch(e){toast(e.message,true)}finally{b.disabled=false}
})
async function tickets(id){
 let mine=read('tickets-'+id,{}),app8=$('#app')
 app8.innerHTML='<main class="tickets8"><h2>ArenaForge · Free reservations</h2><h1></h1><p id="available"></p><input type="search" placeholder="Search seat ID or section"><button id="refresh8">Refresh</button><p id="receipt8"></p><details><summary>Cancel with a receipt</summary><input id="claimSeat" placeholder="Seat ID"><input id="claimCode" placeholder="Cancellation receipt"><button id="claimCancel">Cancel reservation</button></details><div id="seatlist8"></div></main>'
 async function refresh(){
 const x=await request({op:'tickets',id}),taken=new Set(x.claimed)
 $('.tickets8 h1').textContent=x.name;$('#available').textContent=(x.ids.length-taken.size)+' seats available · Keep your cancellation receipt'
 function filter(){
 const query=$('.tickets8 input').value.toUpperCase()
 let ids=x.ids.filter(k=>k.toUpperCase().includes(query))
 $('#seatlist8').innerHTML=[...ids.filter(k=>mine[k]&&taken.has(k)),...ids.filter(k=>!taken.has(k)).slice(0,100)].map(k=>'<button data-ticket="'+esc(k)+'">'+(taken.has(k)?'Cancel ':'Reserve ')+esc(k)+'</button>').join('')||'No available seats match.'
 }
 $('.tickets8 input').oninput=filter;filter()
 $('#seatlist8').onclick=async e=>{
 let seat=e.target.dataset.ticket;if(!seat)return
 let cancel=taken.has(seat),receipt=cancel?mine[seat]:crypto.randomUUID()
 e.target.disabled=true
 try{
 await request({op:cancel?'cancel':'book',seat,receipt,id})
 if(cancel)delete mine[seat];else mine[seat]=receipt
 write('tickets-'+id,mine);$('#receipt8').textContent=cancel?'Reservation cancelled':'Reserved '+seat+' · Receipt '+receipt
 await refresh()
 }catch(e){$('#receipt8').textContent=e.message}
 }
 }
 $('#claimCancel').onclick=async()=>{
 try{let seat=$('#claimSeat').value.trim();await request({op:'cancel',id,seat,receipt:$('#claimCode').value.trim()});delete mine[seat];write('tickets-'+id,mine);$('#receipt8').textContent='Reservation cancelled';await refresh()}catch(e){$('#receipt8').textContent=e.message}
 }
 $('#refresh8').onclick=()=>refresh().catch(e=>$('#available').textContent=e.message)
 await refresh().catch(e=>$('#available').textContent=e.message)
}
import {solar,study,defaults,cvalues,rowKey,populated} from './study.js'
import {rigs} from './production.js'
const sections8=['Sun & weather','Production','Crowd & mosaic','Sponsors','Sightlines & rules','Access & flow','Event states','Seat rows','Templates']
const btn8=(name,order,cls='')=>'<button type="button" class="'+cls+'" data-lab="'+esc(order)+'">'+esc(name)+'</button>'
const go8=(name,page)=>btn8(name,'page'+page)
const lamp8=document.createElement('div');lamp8.id='air8';$('.scene-wrap').append(lamp8)
let page8=0,after8='',audit8='',paint8=null
const clockText=n=>String(Math.floor(n)).padStart(2,'0')+':'+String(Math.round(n%1*60)).padStart(2,'0')
function panel8(i){
 if(!model||pending)return toast('Finishing layout…')
 page8=i
 let c=config,o=c.studio,R=model.studyResult,check=study(model,o),html='',seats=model.seats,foot=btn8('Apply to venue','apply','primary')
 function input(k,label,min,max,step=1){
 let v=o[k],opt=Array.isArray(min),kind=opt?'select':typeof min==='string'?min:'number'
 return '<label>'+label+(opt?'<select data-setting="'+k+'">'+min.map(t=>'<option '+(String(v)===String(t)?'selected':'')+'>'+esc(t)+'</option>').join('')+'</select>':'<input data-setting="'+k+'" value="'+esc(v)+'" type="'+kind+'" '+(kind==='number'?'min="'+min+'" max="'+max+'" step="'+step+'"':kind==='checkbox'&&v?'checked':'')+'>')+'</label>'
 }
 const note=t=>'<p class="note8">'+t+'</p>',grid=(...f)=>'<div class="fields8">'+f.join('')+'</div>'
 if(i===0){
 let sun=solar(o),areas=[...new Set(seats.filter(s=>s.glare).map(s=>s.tier+'/'+s.section))]
 html=grid(input('sun','Solar study','checkbox'),input('date','Date','date'),input('lat','Latitude °',-89,89,.01),input('lon','Longitude ° east',-180,180,.01),input('zone','UTC offset (incl. DST)',-12,14,.25),input('north','Map up bearing °',0,360),input('weather','Atmosphere',['Clear','Rain','Haze','Floodlight fog']))+'<label>Local time <b id="clock8">'+clockText(o.hour)+'</b><input type="range" min="0" max="23.75" step=".25" data-setting="hour" value="'+o.hour+'"></label><p id="sun8"></p>'+note('Applied study · '+fmt(R.shaded)+' shaded seats · '+fmt(R.glare)+' low-sun warnings. Tier/section '+(areas.join(', ')||'—'))+note('Approximate geometric sun position. Roof triangles project onto the field plane. Blue seats are shaded and amber seats face low sun. Use the roof toggle to inspect underneath.')
 }else if(i===1){
 html=note('Choose a rig, then drag the coloured handles in 3D. Rotation 0° faces +Z. Use the first main gantry for sponsor checks.')+Object.keys(rigs).concat(['Screen','Speaker','Light tower']).map(k=>btn8('+ '+k,'rig'+k)).join('')+grid(input('coverage','Coverage',['Off','Speakers','Screens']),input('throwM','Range (m)',1,300),input('horizontal','Horizontal angle °',5,175),input('vertical','Vertical angle °',5,170))+note(fmt(seats.filter(s=>s.covered).length)+' seats within applied cones. Coverage uses direction and distance only. Sightlines test rig geometry.')+btn8('Run obstruction analysis','run')+btn8('Seat inventory','inventory')
 }else if(i===2){
 html=grid(input('density','Spectators (%)',[0,25,50,75,100]),input('home','Home shirt','color'),input('away','Away shirt','color'),input('tifo','Mosaic text','text'))+note('Type a short team name or paint on the unrolled bowl below. Left to right follows section order. Top represents the back row.')+'<canvas id="tifo8" width="640" height="112"></canvas>'+btn8('Clear painting','clearPaint')+note('The mosaic also recolours empty seats. Clear text and painting to restore seat categories.')
 }else if(i===3){
 html=grid(input('board','Position',['Perimeter','Fascia','Tunnel arches','Centre circle']),'<label>Logo or banner<input type="file" id="brand8" accept="image/png,image/jpeg,image/webp"></label>')+note('Upload one image. A 32 × 12 colour mosaic is embedded in the 3D model. Arch branding requires a gateway, tunnel or entrance.')+btn8('Remove branding','unbrand')+note(R.boards+' applied boards · '+R.report.filter(b=>b.visible).length+' facing the camera with clear centres. Assumes a level 90° camera at 1920 px. Add a main gantry to measure.')+R.report.map(b=>'<div>Board '+b.id+' · '+b.distance+' m · '+(b.visible?'~'+b.pixels+' px wide':'Out of view or blocked')+'</div>').join('')+btn8('Report CSV','brandCSV')
 }else if(i===4){
 let fail=seats.filter(s=>s.cValue!=null&&s.cValue<o.target),rows=[...new Set(fail.map(rowKey))]
 html=grid(input('profile','Project profile',['Custom','Football · 90','Cricket · 90','Auditorium · 120','High clearance · 120','Minimum study · 60']),input('target','C target (mm)',0,400),input('head','Head above eye (mm)',0,250),input('aisle','Min aisle (m)',.4,10,.1),input('boundary','Boundary margin (m)',0,30,.1))+note(fmt(fail.length)+' seats below '+o.target+' mm across '+rows.length+' rows · '+fmt(seats.filter(s=>s.cValue==null).length)+' without a matching front seat. '+rows.slice(0,10).join(', '))+note('Aisle '+c.aisle+' m · '+(c.aisle<o.aisle?'below target':'meets target')+' · Field margin '+(check.margin==null?'not assessed':check.margin.toFixed(1)+' m '+(check.margin<o.boundary?'below target':'meets target')))+note('C measures the sightline above the front eye. Head clearance subtracts the head allowance. Focus is the near field edge or stage. Assumes aligned rows and seated eyes. These are design targets, not certification.')+btn8('Colour by C-value','cv')+btn8('Export seat checks CSV','seatCSV')+btn8('Run '+targets().targets.length+'-point check','run')
 }else if(i===5){
 html=grid(input('budget','Travel budget (m)',1,3000),input('minWidth','Min width (m)',.4,15,.1),input('slope','Max ramp grade (%)',0,50,.1),input('people','People per wave',1,65000),input('speed','Walking speed (m/s)',.1,4,.1),input('rate','People / m / second',.1,5,.1))+note(check.missing.length+' accessible seats lack a unique adjacent companion at the same row, section and elevation. '+esc(check.missing.slice(0,10).join(', ')))+check.routes.map(r=>'<div class="line8"><b>'+esc(r.name)+'</b> · '+r.length.toFixed(1)+' m '+(r.length>o.budget?'over budget':'')+' · '+r.width.toFixed(2)+' m clear estimate<br>In or out · '+Math.ceil(r.walk)+' s travel + '+Math.ceil(r.queue)+' s flow · '+(r.issues.join(', ')||'step-free candidate')+'</div>').join('')+note('Each continuous polyline is tested independently. Place a parking bay at one end and an accessible or companion seat at the other. No crowd interactions, lift queues or regulatory approval are modelled.')+btn8('Highlight step-free candidates','accessible')+btn8('Highlight bottlenecks','narrow')+btn8('Edit routes','routes')
 }else if(i===6){
 let floor=seats.filter(s=>!s.tier&&!s.blocked).length
 html='<label>Layout name<input id="layout8" maxlength="60" value="'+esc(c.type)+'"></label>'+btn8('Save layout in project','snapshot')+note('Current layout · '+fmt(floor)+' floor seats. Switch using a saved name. Save changes as a new layout before switching.')+c.scenes.map((v,j)=>'<div class="line8">'+btn8(v.name,'swap'+j)+' '+fmt(v.floor)+' floor seats · '+(v.floor-floor>=0?'+':'')+(v.floor-floor)+' '+btn8('Remove','forget'+j)+'</div>').join('')+note('Change event while keeping the bowl')+['Concert','Cricket','Esports','Football','Basketball'].map(t=>btn8(t,'event'+t)).join('')+grid(input('panel','Panel area (m²)',.1,20,.1))+note('Full floor protection estimate · '+Math.ceil(check.area)+' m² · '+fmt(Math.ceil(check.area/o.panel))+' panels before trim waste. Uses inner dimensions and an ellipse or rectangular envelope.')
 }else if(i===7){
 foot='';html=grid('<label>Seats per row<input id="cols8" type="number" min="1" max="30" value="'+batch+'"></label>','<label>Rows per click<input id="rows8" type="number" min="1" max="30" value="'+block8+'"></label>')+btn8('Place block','block','primary')+btn8('Add one','one')+btn8('Remove one','single')+btn8('Remove whole row','whole')+btn8('Restore removed seats','restore')+note('Place on free floor space. Whole row removes the clicked section’s row and respects locks. Ctrl+Z undoes one operation.')+btn8('Select seats by lasso','lasso')
 }else{
 foot='';html=note('1 · Pick a template. 2 · Adjust the seating and field. 3 · Select a seat for the 360° view. 4 · Use Cloud to collaborate, or Export to keep a local copy.')+'<div class="gallery8">'+['Horizon Arena','Outdoor Cricket Oval','Esports Box','Amphitheatre'].map((v,j)=>btn8(v,'gallery'+j)).join('')+'</div>'+note('Ctrl+K commands · Ctrl+S local save · Ctrl+Z undo · Ctrl+Y redo · Esc exit. In Edit plan use V select, G move, R rotate and M measure.')
 }
 openModal('Studio tools','Select a study or layout tool. Use Ctrl+K to search.','<div class="studio8"><nav>'+sections8.map((t,j)=>btn8(t,'page'+j,j===i?'active':'')).join('')+'</nav><section>'+html+'</section></div>',btn8('Reset overlays','normal')+foot,'wide')
 if(i===0){
 const preview=()=>{let q=read8(),v=solar(q);$('#clock8').textContent=clockText(q.hour);$('#sun8').textContent='Elevation '+v.alt.toFixed(1)+'° · Bearing '+v.az.toFixed(1)+'°'+(v.y<=0?' · Below horizon':'')}
 $$('.studio8 input').forEach(el=>el.oninput=preview);preview()
 }
 if(i===4)$('[data-setting=profile]').onchange=e=>{let n=Number(e.target.value.split(' ').at(-1));if(n){$('[data-setting=target]').value=n;let t=e.target.value.split(' ')[0];if(['Football','Cricket','Auditorium'].includes(t)){$('[data-setting=aisle]').value=t==='Auditorium'?1.3:1.2;$('[data-setting=boundary]').value=t==='Football'?4:t==='Cricket'?3:0}}}
 if(i===2){
 paint8=Array.isArray(o.paint)?o.paint.slice():Array(64*10).fill(0)
 let cv=$('#tifo8'),ctx=cv.getContext('2d')
 function draw(){for(let j=0;j<640;j++){ctx.fillStyle=paint8[j]?o.away:o.home;ctx.fillRect(j%64*10,Math.floor(j/64)*11,9,10)}}
 let pen=1
 cv.onpointerdown=e=>{cv.setPointerCapture(e.pointerId);mark(e,true)}
 cv.onpointermove=e=>{if(e.buttons)mark(e)}
 function mark(e,start){let r=cv.getBoundingClientRect(),k=Math.floor((e.clientX-r.left)/r.width*64)+64*Math.floor((e.clientY-r.top)/r.height*10);if(k>=0&&k<640){if(start)pen=1-paint8[k];paint8[k]=pen;draw()}}
 draw()
 }
}
function read8(){
 let o={...config.studio}
 for(let el of $$('[data-setting]')){
 let k=el.dataset.setting
 o[k]=el.type==='checkbox'?el.checked:el.type==='number'||el.type==='range'?Math.max(+el.min,Math.min(+el.max,+el.value)):k==='density'?+el.value:el.value.slice(0,36)
 }
 if($('#tifo8'))o.paint=paint8
 return o
}
function finish8(c){closeModal();audit8='';commit(c)}
let block8=1,whole8=false,reviewTimer
async function command8(a){
 if(a.startsWith('page'))return panel8(+a.slice(4))
 if(a==='apply'){
 let o=read8(),file=$('#brand8')?.files[0]
 if(file){
 if(file.size>8000000)throw Error('Choose an image under 8 MB')
 let img=await createImageBitmap(file),cv=document.createElement('canvas');cv.width=32;cv.height=12
 let g=cv.getContext('2d');g.fillStyle='#10192a';g.fillRect(0,0,32,12);g.drawImage(img,0,0,32,12);img.close()
 let data=g.getImageData(0,0,32,12).data
 o.logo=Array.from({length:384},(_,i)=>'#'+[0,1,2].map(j=>(Math.round(data[i*4+j]/51)*51).toString(16).padStart(2,'0')).join(''))
 }
 finish8({...config,studio:o});return toast('Study applied · reopen Studio tools for results')
 }
 if(a==='clearPaint'){paint8.fill(0);let cv=$('#tifo8'),g=cv.getContext('2d');g.fillStyle=config.studio.home;g.fillRect(0,0,640,112);return}
 if(a==='unbrand')return finish8({...config,studio:{...config.studio,logo:null}})
 if(a==='brandCSV')return download(['board,distance_m,visible,estimated_width_px',...model.studyResult.report.map(b=>[b.id,b.distance,b.visible,b.pixels].join(','))].join('\n'),'sponsors.csv','text/csv')
 if(a==='snapshot'){
 if(config.scenes.length>=12)return toast('12 layouts per project')
 let {scenes,clock8,...doc}=config;let scene={name:$('#layout8').value||config.type,doc:clone(doc),floor:model.seats.filter(s=>!s.tier&&!s.blocked).length}
 return finish8({...config,scenes:[...scenes,scene]})
 }
 if(a.startsWith('swap')){let v=config.scenes[+a.slice(4)];return finish8({...v.doc,id:config.id,name:config.name,scenes:config.scenes})}
 if(a.startsWith('forget'))return finish8({...config,scenes:config.scenes.filter((v,i)=>i!==+a.slice(6))})
 if(a.startsWith('event'))return convertEvent(a.slice(5))
 if(a.startsWith('gallery')){
 let j=+a.slice(7),v=preset(['Concert','Cricket','Esports','Custom'][j],['Horizon Arena','Outdoor Cricket Oval','Esports Box','Amphitheatre'][j])
 if(j===2)v.stage='Center'
 if(j===3)Object.assign(v,{shape:'Horseshoe',stage:'End',width:38,length:52,tiers:1,capacity:2400,roofStyle:'Open'})
 saveProject();return openProject(v)
 }
 closeModal()
 if(a.startsWith('rig')){
 let t=a.slice(3),w=config.width/2,l=config.length/2
 let p=t==='Main gantry'?[0,-l-4]:t==='Corner camera'?[w-1,-l+1]:t==='Pitch camera'?[0,-l+1]:t==='FOH booth'?[0,l*.48]:[0,0]
 addObject(t,p);return
 }
 if(a==='run'){activate('vision');return runAnalysis()}
 if(a==='routes')return routeEditor()
 if(a==='inventory')return dataModal()
 if(a==='seatCSV')return exportFile('csv')
 if(a==='restore')return activate('restoreSeats')
 if(a==='lasso'){openPlan();return act('Lasso')}
 if(['one','block','single','whole'].includes(a)){
 let [cols,rows]=lastBlock8;batch=a==='block'?cols:1;block8=a==='block'?rows:1;whole8=a==='whole';placement='';place(a==='block'||a==='one'?'Seat':'Erase');return
 }
 if(a==='normal')return finish8({...config,studio:{...config.studio,sun:false,coverage:'Off',weather:'Clear',paint:[],tifo:'',density:0}})
 if(['cv','accessible','narrow'].includes(a)){
 if(a==='cv'){audit8='cv';heat=false;displayModel();return toast('Red below target · green meets target · grey unmeasured')}
 let result=study(model,config.studio)
 let routes=config.routes.map((r,i)=>({...r,color:a==='accessible'?(result.routes[i].issues.length?'#e66a57':'#5bea93'):(result.routes[i].width<config.studio.minWidth||result.routes[i].length>config.studio.budget?'#f96b41':'#81bdcc')}))
 renderer.update(generate({...config,routes}),false);toast(a==='accessible'?'Green candidate · red needs review':'Orange exceeds budget or is narrow');return
 }
 if(a==='glb')return exportFile('glb')
 if(a==='plan')return openPlan()
 if(a==='cloud')return cloudMenu()
}
let lastBlock8=[1,1]
document.addEventListener('click',e=>{
 let b=e.target.closest('[data-lab]');if(!b)return
 if($('#cols8'))lastBlock8=[$('#cols8'),$('#rows8')].map(x=>Math.min(30,Math.max(1,Math.round(+x.value))))
 command8(b.dataset.lab).catch(e=>toast(e.message,true))
})
function palette8(){
 let commands=[...sections8.map((n,i)=>[n,'page'+i]),['Add Tunnel','rigTunnel'],['Run '+targets().targets.length+'-point check','run'],['Export GLB','glb'],['Edit plan','plan'],['Cloud projects','cloud'],['Paths & exits','routes'],['Add one seat','one'],['Remove whole row','whole'],...Object.keys(rigs).map(t=>['Add '+t,'rig'+t])]
 openModal('Commands','Ctrl+K · Enter runs the first result','<input id="command8" placeholder="Search tools"><div id="matches8"></div>','','narrow')
 let q=$('#command8');q.focus();q.oninput=()=>$('#matches8').innerHTML=commands.filter(([k])=>k.toLowerCase().includes(q.value.toLowerCase())).map(([k,a])=>btn8(k,a)).join('');q.oninput();q.onkeydown=e=>{if(e.key==='Enter')$('#matches8 button')?.click()}
}
document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'&&model&&!planActive){e.preventDefault();palette8()}})
function colored8(scene){
 const o=scene.config.studio
 if(!audit8&&!o.tifo&&!o.paint?.some(Boolean)&&!o.sun&&o.coverage==='Off')return scene
 let g=document.createElement('canvas');g.width=256;g.height=48
 let ctx=g.getContext('2d');ctx.fillStyle='white';ctx.textAlign='center';ctx.font='bold 46px Arial';ctx.fillText(o.tifo,128,40,250)
 let mask=ctx.getImageData(0,0,256,48).data
 let groups=scene.groups.map(v=>({...v,seats:[]})),lookup=new Map()
 let seats=scene.seats.map(s=>{
 let color,name,t=(Math.atan2(s.z,s.x)/(Math.PI*2)+1)%1,u=Math.min(.999,Math.max(0,1-((s.tier-1)*scene.rows+s.row-.5)/(scene.rows*scene.config.tiers)))
 if((o.tifo||o.paint?.some(Boolean))&&s.tier){
 let marked=mask[4*(Math.floor(t*256)+256*Math.floor(u*48))+3]>80||o.paint?.[Math.floor(t*64)+64*Math.floor(u*10)]
 color=marked?o.away:o.home;name=marked?'Mosaic':'Home'
 }
 if(o.sun&&s.shade){color='#34517e';name='Shade'}
 if(o.sun&&s.glare){color='#ffac4a';name='Glare'}
 if(o.coverage!=='Off'&&s.covered!=null){color=s.covered?'#65d6ac':'#5e6173';name=s.covered?'In cone':'Outside'}
 if(audit8==='cv'){color=s.cValue==null?'#939aa4':s.cValue<o.target?'#ee685c':'#8dd994';name=s.cValue==null?'No front seat':s.cValue<o.target?'Below target':'Meets target'}
 if(color&&!lookup.has(color)){lookup.set(color,groups.length);groups.push({name,color:[1,3,5].map(i=>parseInt(color.slice(i,i+2),16)/255),seats:[]})}
 let v=color?{...s,cat:lookup.get(color),shirt:color}:s;groups[v.cat].seats.push(v);return v
 })
 return {...scene,groups,seats}
}
function pairedView(){
 let base=selectedSeat,other=comparison,turn=0,pitch=0
 openModal('Seat comparison','Drag either view to look around both seats.','<div class="two pair8">'+[other,base].map(s=>'<div><b>'+esc(s.id)+'</b><p>'+esc(s.category)+' · C '+(s.cValue??'—')+' mm</p><img alt="Seat view" draggable="false"></div>').join('')+'</div>',btn8('Centre views','recenter'),'wide')
 let draw=()=>{let old=renderer.selected
 ;[other,base].forEach((s,i)=>{renderer.selected=s;renderer.setView('Seat');renderer.seatYaw+=turn;renderer.seatPitch+=pitch;renderer.draw();$$('.pair8 img')[i].src=renderer.canvas.toDataURL('image/jpeg',.88)})
 renderer.selected=old;renderer.setView('Seat')}
 let pair=$('.pair8'),queued=false
 pair.onpointerdown=e=>pair.setPointerCapture(e.pointerId)
 pair.onpointermove=e=>{if(!e.buttons)return;turn+=e.movementX*.009;pitch=Math.min(1,Math.max(-1,pitch+e.movementY*.006));if(!queued){queued=true;requestAnimationFrame(()=>{queued=false;if($('.pair8'))draw()})}}
 $('[data-lab=recenter]').onclick=e=>{e.stopPropagation();turn=pitch=0;draw()};draw()
}

const inbound=new URLSearchParams(location.hash.slice(1))
window.addEventListener('hashchange',()=>{if(/^#(room|tickets)=/.test(location.hash))location.reload()})
if(inbound.has('tickets'))tickets(inbound.get('tickets'))
else{
 if(draftRecord?.archiveRef&&!inbound.has('room')){setStatus('Restoring large project from device database…');lookupArchive(draftRecord.archiveRef).then(p=>{if(p)config=sanitize(p);else toast('Archive missing. Open a project or import a backup.',true);rebuild(true)}).catch(()=>{toast('Unable to restore archive; use Recover or import JSON.',true);rebuild(true)})}else rebuild(true)
 if(inbound.has('room')){let [id,key]=inbound.get('room').split('.');joinRoom(id,key).catch(e=>toast(e.message,true))}
}
