import {solar} from './study.js'
function sunlight(scene){
 const o=scene.config.studio
 if(!o?.sun)return [-.5,1,.4]
 let q=solar(o);return [q.x,q.y,q.z]
}
import {raster} from './depth.js';
import {seatBase,Mesh} from './engine.js';
const sub=(a,b)=>a.map((v,i)=>v-b[i]),dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],norm=a=>{let n=Math.hypot(...a)||1;return a.map(x=>x/n)};
function lookAt(eye,target,up=[0,1,0]){let z=norm(sub(eye,target)),x=norm(cross(up,z)),y=cross(z,x);return new Float32Array([x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-dot(x,eye),-dot(y,eye),-dot(z,eye),1])}
function perspective(fov,aspect,near,far){let f=1/Math.tan(fov/2),nf=1/(near-far);return new Float32Array([f/aspect,0,0,0,0,f,0,0,0,0,(far+near)*nf,-1,0,0,2*far*near*nf,0])}
function ortho(l,r,b,t,n,f){return new Float32Array([2/(r-l),0,0,0,0,2/(t-b),0,0,0,0,-2/(f-n),0,-(r+l)/(r-l),-(t+b)/(t-b),-(f+n)/(f-n),1])}
function multiply(a,b){let r=new Float32Array(16);for(let c=0;c<4;c++)for(let row=0;row<4;row++)for(let k=0;k<4;k++)r[c*4+row]+=a[k*4+row]*b[c*4+k];return r}
function transform(m,x,y,z){let p=[x,y,z,1];return [0,1,2,3].map(row=>p.reduce((s,v,i)=>s+v*m[4*i+row],0))}
export class Renderer{
 constructor(canvas,options={}){this.canvas=canvas;this.gl=canvas.getContext('webgl2',{antialias:true,alpha:false,preserveDrawingBuffer:true});if(!this.gl)throw Error('WebGL 2 is not available. Use a current browser with hardware acceleration.');let gl=this.gl;this.scene=null;this.objects=[];this.instanceObjects=[];this.yaw=.66;this.pitch=.72;this.dist=270;this.target=[0,0,0];this.view='Orbit';this.showRoof=false;this.showGrid=true;this.showSeats=true;this.selected=null;this.mode='Daylight';this.onPick=options.onPick||(()=>{});this.onView=options.onView||(()=>{});this.program=this.createProgram();this.u={};for(let n of ['uVP','uColor','uInstanced','uNight','uGrid','uCamera','uSun','uMaterial','uShadow','uLightVP','uShadowOn'])this.u[n]=gl.getUniformLocation(this.program,n);gl.enable(gl.DEPTH_TEST);gl.disable(gl.CULL_FACE);this.resize=new ResizeObserver(()=>this.draw());this.resize.observe(canvas);this.attach();this.draw();}
 createProgram(){let gl=this.gl;let vs=`#version 300 es
 precision highp float; layout(location=0) in vec3 aPos; layout(location=1) in vec3 aNormal; layout(location=2) in vec4 aInstance;layout(location=3) in float scale; uniform mat4 uVP; uniform bool uInstanced; out vec3 vN; out vec3 vP;
 void main(){vec3 p=aPos,n=aNormal;if(uInstanced){p.xz*=scale;float s=sin(aInstance.w),c=cos(aInstance.w);p=vec3(c*p.x+s*p.z,p.y,-s*p.x+c*p.z)+aInstance.xyz;n=vec3(c*n.x+s*n.z,n.y,-s*n.x+c*n.z);}vP=p;vN=n;gl_Position=uVP*vec4(p,1.);}`;
 let fs=`#version 300 es
 precision highp float; in vec3 vN;in vec3 vP;uniform vec3 uColor;uniform float uNight;uniform bool uGrid;uniform vec3 uCamera;uniform vec3 uSun;uniform int uMaterial;uniform sampler2D uShadow;uniform mat4 uLightVP;uniform bool uShadowOn;out vec4 outColor;
 float hash(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}
 float shadow(vec3 n,vec3 L){if(!uShadowOn)return 1.;vec4 v=uLightVP*vec4(vP,1.);vec3 p=v.xyz/v.w*.5+.5;if(any(lessThan(p,vec3(0.)))||any(greaterThan(p,vec3(1.))))return 1.;float bias=max(.00018,.0013*(1.-max(0.,dot(n,L))));float k=0.;for(int x=-1;x<=1;x++)for(int z=-1;z<=1;z++)k+=p.z-bias<=texture(uShadow,p.xy+vec2(float(x),float(z))/2048.).r?1.:0.;return k/9.;}
 void main(){vec3 n=normalize(vN);if(!gl_FrontFacing)n=-n;vec3 L=normalize(uSun),V=normalize(uCamera-vP),H=normalize(L+V);float nl=max(dot(n,L),0.),nv=max(dot(n,V),.001),nh=max(dot(n,H),0.);float grain=hash(floor(vP*95.));float nearFade=1.-smoothstep(12.,65.,length(uCamera-vP));
 float rough=.8,metal=.02;vec3 albedo=pow(max(uColor,vec3(.01)),vec3(2.2));float textureGain=(grain-.5)*.10;
 if(uMaterial==1){rough=.32;metal=.7;textureGain=(hash(floor(vP*vec3(2.,90.,90.)))-.5)*.13;}
 if(uMaterial==2){rough=.15;metal=.25;albedo=mix(albedo,vec3(.09,.20,.25),.32);}
 if(uMaterial==3){rough=.55;float board=fract(vP.x/.24);textureGain=.08*sin(vP.x*140.+sin(vP.z*5.)*1.5)-.22*(1.-smoothstep(.01,.05,min(board,1.-board)));}
 if(uMaterial==4){rough=.94;textureGain=(grain-.5)*.42+.08*sin(vP.x*6.5)*sin(vP.z*8.);}
 if(uMaterial==5){rough=.4;textureGain=(grain-.5)*.035;}
 if(uMaterial==6){rough=.91;vec2 uv=vec2(vP.x+floor(vP.y/.14)*.17,vP.y);vec2 f=fract(uv/vec2(.34,.14));textureGain=-.38*(1.-smoothstep(.015,.05,min(min(f.x,1.-f.x),min(f.y,1.-f.y))))+(grain-.5)*.12;}
 albedo*=1.+textureGain*nearFade;
 float a2=pow(rough,4.);float den=nh*nh*(a2-1.)+1.;float D=a2/(3.14159*den*den+.00001);float k=pow(rough+1.,2.)/8.;float G=(nl/(nl*(1.-k)+k+.0001))*(nv/(nv*(1.-k)+k));vec3 F0=mix(vec3(.04),albedo,metal);vec3 F=F0+(1.-F0)*pow(1.-max(dot(V,H),0.),5.);vec3 spec=D*G*F/(4.*nl*nv+.001);float sh=shadow(n,L);
 vec3 sky=mix(vec3(.19,.20,.22),vec3(.49,.60,.70),clamp(n.y*.5+.5,0.,1.));vec3 direct=((1.-F)*(1.-metal)*albedo/3.14159+spec)*nl*vec3(3.1,2.86,2.50)*sh;
 vec3 reflectSky=mix(vec3(.08,.10,.12),vec3(.50,.64,.78),clamp(reflect(-V,n).y*.5+.5,0.,1.));vec3 light=albedo*sky+direct+reflectSky*F*(1.-rough*.7);
 if(uMaterial==2)light+=reflectSky*.26;
 light=mix(light,light*vec3(.20,.28,.65)+vec3(.014,.02,.035),uNight);if(uColor.r>.93&&uColor.g>.67)light+=uNight*albedo*.85;
 vec3 color=pow(max(light,vec3(0.))/(1.+max(light,vec3(0.))*.4),vec3(1./2.2));color=mix(color,vec3(.41,.52,.63),smoothstep(70.,550.,length(uCamera-vP))*.22);
 if(uGrid){vec2 coord=vP.xz/10.;vec2 g=abs(fract(coord-.5)-.5)/max(fwidth(coord),vec2(.0001));float line=1.-min(min(g.x,g.y),1.);color=mix(vec3(.073,.088,.102),vec3(.14,.17,.185),line*.72);float edge=length(vP.xz)/600.;color=mix(color,vec3(.07,.085,.1),clamp(edge,0.,.85));}outColor=vec4(color,1.);}`;
 function sh(t,s){let o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(o));return o}
 let p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,vs));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,fs));gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));let sp=gl.createProgram();gl.attachShader(sp,sh(gl.VERTEX_SHADER,vs));gl.attachShader(sp,sh(gl.FRAGMENT_SHADER,`#version 300 es
 precision highp float;void main(){}`));gl.linkProgram(sp);if(gl.getProgramParameter(sp,gl.LINK_STATUS)){this.shadowProgram=sp;this.shadowU={vp:gl.getUniformLocation(sp,'uVP'),inst:gl.getUniformLocation(sp,'uInstanced')};let tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex);gl.texImage2D(gl.TEXTURE_2D,0,gl.DEPTH_COMPONENT24,2048,2048,0,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT,null);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);let fb=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,tex,0);gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE);if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)===gl.FRAMEBUFFER_COMPLETE){this.shadowTex=tex;this.shadowFB=fb;}gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.bindTexture(gl.TEXTURE_2D,null)}return p;}
 renderShadows(){let gl=this.gl;if(!this.shadowFB||!this.scene)return;let signature=[this.showRoof,this.showSeats,this.mode].join();if(this.shadowSignature===signature)return;this.shadowSignature=signature;let sun=norm(sunlight(this.scene)),extent=Math.max(...this.scene.extent),r=extent*1.55,h=this.scene.height;let L=[sun[0]*r*3,Math.max(.1,sun[1])*r*3,sun[2]*r*3];this.lightVP=multiply(ortho(-r,r,-r,r,.1,r*7+h),lookAt(L,[0,h*.15,0]));gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,null);gl.bindFramebuffer(gl.FRAMEBUFFER,this.shadowFB);gl.viewport(0,0,2048,2048);gl.clear(gl.DEPTH_BUFFER_BIT);gl.useProgram(this.shadowProgram);gl.uniformMatrix4fv(this.shadowU.vp,false,this.lightVP);let draw=o=>{gl.uniform1i(this.shadowU.inst,o.instances?1:0);gl.bindVertexArray(o.vao);if(o.instances)gl.drawElementsInstanced(gl.TRIANGLES,o.count,gl.UNSIGNED_INT,0,o.instances);else gl.drawElements(gl.TRIANGLES,o.count,gl.UNSIGNED_INT,0)};for(let o of this.objects){if(!this.showRoof&&['Roof canopy','Roof support','Retractable panels'].includes(o.name))continue;draw(o)}if(this.showSeats)for(let o of this.instanceObjects)draw(o);gl.bindVertexArray(null);gl.bindFramebuffer(gl.FRAMEBUFFER,null)}
 upload(mesh,instances){let gl=this.gl,vao=gl.createVertexArray(),buffers=[];gl.bindVertexArray(vao);
 const attr=(loc,data,size,div=0)=>{let b=gl.createBuffer();buffers.push(b);gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,size,gl.FLOAT,false,0,0);gl.vertexAttribDivisor(loc,div)};
 attr(0,new Float32Array(mesh.positions),3);attr(1,new Float32Array(mesh.normals),3);let idx=gl.createBuffer();buffers.push(idx);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,idx);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint32Array(mesh.indices),gl.STATIC_DRAW);if(instances){let ar=new Float32Array(instances.length*4);instances.forEach((s,i)=>ar.set([s.x,s.y,s.z,s.rotation],i*4));attr(2,ar,4,1);attr(3,Float32Array.from(instances,s=>s.size||1),1,1)}gl.bindVertexArray(null);return {vao,buffers,count:mesh.indices.length,instances:instances?.length||0,color:mesh.color,name:mesh.name}}
 dispose(o){let gl=this.gl;for(let b of o.buffers)gl.deleteBuffer(b);gl.deleteVertexArray(o.vao)}
 update(scene,reset=false){this.shadowSignature=null;this.objects.forEach(o=>this.dispose(o));this.instanceObjects.forEach(o=>this.dispose(o));if(this.grid)this.dispose(this.grid);if(this.people)this.dispose(this.people);this.people=null;this.scene=scene;this.objects=scene.meshes.map(m=>this.upload(m));this.refreshInstances();

 let plane=new Mesh('Grid','#19222e');plane.plane(0,-.74,0,1600,1600);this.grid=this.upload(plane);this.mode=scene.config.lighting;this.showSeats=!scene.config.hidden.includes('Seating');if(this.selected){this.selected=scene.seats.find(s=>s.id===this.selected.id)||null;this.setMarker(this.selected)}if(reset)this.fit();else this.draw();}
 refreshInstances(){
 const scene=this.scene, seated=this.view==='Seat'&&this.selected, detailed=seatBase(),simple=seatBase(false)
 this.instanceObjects=[];this.people=null
 for(let g of scene.groups){
 let near=[],far=[]
 for(let s of g.seats){
 let close=scene.seats.length<6000||(seated&&(s.x-seated.x)**2+(s.z-seated.z)**2<144)
 if(close)near.push(s);else far.push(s)
 }
 for(let [base,list] of [[detailed,near],[simple,far]])if(list.length){base.color=g.color;base.name=g.name;this.instanceObjects.push(this.upload(base,list))}
 }
 if(this.crowd){
 let people=scene.seats.filter(s=>s.present&&s.id!==seated?.id)
 let heads=new Mesh('Audience','#bd8c73')
 heads.box(0,.93,0,.21,.26,.22);heads.box(0,1.17,-.015,.22,.055,.21)
 if(people.length)this.people=this.upload(heads,people)
 let shirts=new Map()
 for(let s of people){let k=s.shirt||(s.section%2?scene.config.studio.home:scene.config.studio.away);if(!shirts.has(k))shirts.set(k,[]);shirts.get(k).push(s)}
 for(let [k,group] of shirts){
 let m=new Mesh('Shirts',k);m.box(0,.19,0,.32,.67,.23);m.box(0,.76,0,.39,.14,.21)
 for(let i of [-1,1])m.box(.18*i,.5,-.03,.07,.32,.16)
 this.instanceObjects.push(this.upload(m,group))
 }
 }
 this.lastSeat=seated?.id
 }
 fit(){if(!this.scene)return;this.walk=false;this.view='Orbit';this.target=[0,this.scene.height*.13,0];this.dist=Math.max(...this.scene.extent)*2.65*Math.max(1,(this.canvas.clientHeight/Math.max(1,this.canvas.clientWidth))*.94);this.pitch=.76;this.yaw=.64;this.onView(this.view);this.draw();}
 setView(v){this.walk=false;this.view=v;if(v==='Orbit'){this.fit();return}if(v==='Top'){this.target=[0,0,0];this.pitch=1.565;this.yaw=0;this.dist=Math.max(...this.scene.extent)*2.6}if(v==='Front'){this.target=[0,this.scene.height*.35,0];this.pitch=.12;this.yaw=0;this.dist=Math.max(...this.scene.extent)*2.65}if(v==='Seat'&&this.selected){this.seatEye=[this.selected.x,this.selected.y+(this.eyeHeight||1.13),this.selected.z];this.seatTarget=this.scene.stageTarget;this.seatYaw=Math.atan2(this.seatTarget[0]-this.seatEye[0],this.seatTarget[2]-this.seatEye[2]);this.seatPitch=Math.atan2(this.seatTarget[1]-this.seatEye[1],Math.hypot(this.seatTarget[0]-this.seatEye[0],this.seatTarget[2]-this.seatEye[2]));}this.onView(v);this.draw()}
 select(s){this.selected=s;this.setMarker(s);this.onPick(s);this.draw()}
 setMarker(s){if(this.marker){this.dispose(this.marker);this.marker=null}if(!s)return;let m=new Mesh('Selected seat','#f8cf7f');m.box(s.x,s.y+.5,s.z,.7,.45,.7,s.rotation);this.marker=this.upload(m)}
 eye(){if(this.view==='Seat'&&(this.selected||this.walk)){return [this.seatEye,[this.seatEye[0]+Math.sin(this.seatYaw)*Math.cos(this.seatPitch)*20,this.seatEye[1]+Math.sin(this.seatPitch)*20,this.seatEye[2]+Math.cos(this.seatYaw)*Math.cos(this.seatPitch)*20]]}let t=this.target,d=this.dist;return [[t[0]+d*Math.sin(this.yaw)*Math.cos(this.pitch),t[1]+d*Math.sin(this.pitch),t[2]+d*Math.cos(this.yaw)*Math.cos(this.pitch)],t]}
 draw(){let gl=this.gl;if(!gl)return;
 if(this.scene&&this.lastSeat!==(this.view==='Seat'?this.selected?.id:undefined)){
 this.instanceObjects.forEach(o=>this.dispose(o));if(this.people)this.dispose(this.people);this.refreshInstances()
 }
 this.renderShadows();let c=this.canvas,scale=Math.min(window.devicePixelRatio||1,1.75),w=Math.max(1,Math.round(c.clientWidth*scale)),h=Math.max(1,Math.round(c.clientHeight*scale));if(c.width!==w||c.height!==h){c.width=w;c.height=h}gl.viewport(0,0,w,h);gl.clearColor(.07,.083,.098,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);if(!this.scene)return;let [eye,target]=this.eye();this.vp=multiply(perspective(this.view==='Seat'?(this.fov||67)*Math.PI/180:Math.PI/4.2,w/h,this.view==='Seat'?.08:.5,1500),lookAt(eye,target));gl.useProgram(this.program);gl.uniformMatrix4fv(this.u.uVP,false,this.vp);gl.uniform1f(this.u.uNight,this.mode==='Concert night'?1:this.mode==='Dusk'?.55:0);gl.uniform3fv(this.u.uCamera,eye);gl.uniform3fv(this.u.uSun,sunlight(this.scene));gl.uniform1i(this.u.uShadowOn,!!this.shadowTex);if(this.shadowTex){gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,this.shadowTex);gl.uniform1i(this.u.uShadow,0);gl.uniformMatrix4fv(this.u.uLightVP,false,this.lightVP)}
 const render=(o,grid=false)=>{gl.uniform1i(this.u.uGrid,grid?1:0);gl.uniform1i(this.u.uInstanced,o.instances?1:0);gl.uniform3fv(this.u.uColor,o.color);let n=o.name;gl.uniform1i(this.u.uMaterial,/glass|glazing/i.test(n)?2:/steel|metal|frame|truss/i.test(n)?1:/timber|wood|oak|court surface/i.test(n)?3:/grass|playing surface/i.test(n)?4:/brick/i.test(n)?6:o.instances?5:0);gl.bindVertexArray(o.vao);if(o.instances)gl.drawElementsInstanced(gl.TRIANGLES,o.count,gl.UNSIGNED_INT,0,o.instances);else gl.drawElements(gl.TRIANGLES,o.count,gl.UNSIGNED_INT,0)};
 if(this.showGrid&&this.grid)render(this.grid,true);for(let o of this.objects){if(!this.showRoof&&['Roof canopy','Roof support','Retractable panels'].includes(o.name))continue;render(o)}if(this.showSeats)for(let o of this.instanceObjects)render(o);if(this.people?.instances)render(this.people);if(this.marker&&this.view!=='Seat')render(this.marker);for(let o of this.walking||[])render(o);gl.bindVertexArray(null)}
 pick(x,y){if(!this.scene||!this.vp||this.view==='Seat'||!this.showSeats)return;let canvas=this.canvas,rect=canvas.getBoundingClientRect(),px=x-rect.left,py=y-rect.top,best=null,d=14;for(let s of this.scene.seats){let v=transform(this.vp,s.x,s.y+.25,s.z);if(v[3]<=0)continue;let X=(v[0]/v[3]+1)*rect.width/2,Y=(1-v[1]/v[3])*rect.height/2,dist=Math.hypot(X-px,Y-py);if(dist<d){best=s;d=dist}}if(best)this.select(best)}
 attach(){let c=this.canvas,pointers=new Map(),start=null,last=null,previousPinch=0,drag=false;c.addEventListener('contextmenu',e=>e.preventDefault());c.addEventListener('pointerdown',e=>{c.setPointerCapture(e.pointerId);pointers.set(e.pointerId,[e.clientX,e.clientY]);if(pointers.size===1){start=[e.clientX,e.clientY];last=start;drag=false}previousPinch=0;c.classList.add('dragging')});
 c.addEventListener('pointermove',e=>{if(!pointers.has(e.pointerId))return;pointers.set(e.pointerId,[e.clientX,e.clientY]);if(pointers.size===2){let [a,b]=pointers.values(),d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(previousPinch>0)this.zoom(previousPinch/d);previousPinch=d;drag=true;return}if(!last)return;let dx=e.clientX-last[0],dy=e.clientY-last[1];last=[e.clientX,e.clientY];if(Math.hypot(e.clientX-start[0],e.clientY-start[1])>4)drag=true;if(this.moveMode)return;if(this.view==='Seat'){this.seatYaw-=dx*.006;this.seatPitch=Math.max(-1.25,Math.min(1.25,this.seatPitch+dy*.006))}else if(e.buttons===2||e.shiftKey){let k=this.dist/c.clientHeight;this.target[0]-=dx*k*Math.cos(this.yaw);this.target[2]+=dx*k*Math.sin(this.yaw);this.target[1]+=dy*k*.8}else{this.view='Orbit';this.yaw-=dx*.006;this.pitch=Math.max(.05,Math.min(1.56,this.pitch+dy*.006));this.onView('Orbit')}if(!this.queued)this.queued=requestAnimationFrame(()=>{this.queued=0;this.draw()})});
 const end=e=>{pointers.delete(e.pointerId);if(!pointers.size){if(this.moveMode&&drag&&start){let k=this.dist/Math.max(1,c.clientHeight),dx=e.clientX-start[0],dy=e.clientY-start[1];this.moveMode=false;this.onMove?.(dx*k*Math.cos(this.yaw)+dy*k*Math.sin(this.yaw),-dx*k*Math.sin(this.yaw)+dy*k*Math.cos(this.yaw));}else if(!drag&&e.button===0)this.pick(e.clientX,e.clientY);last=null;start=null;c.classList.remove('dragging')}else last=Array.from(pointers.values())[0]};c.addEventListener('pointerup',end);c.addEventListener('pointercancel',end);c.addEventListener('wheel',e=>{e.preventDefault();this.zoom(Math.exp(e.deltaY*.001))},{passive:false});}
 zoom(f){if(this.view==='Seat')return;this.dist=Math.max(3,Math.min(1200,this.dist*f));this.draw()}
}
// Software renderer for devices where WebGL is unavailable. Uses identical world-space geometry
// and camera math; depth-sorted surfaces and selectable seat instances, no external dependencies.
export class SoftwareRenderer{
 constructor(canvas,options={}){this.canvas=canvas;this.ctx=canvas.getContext('2d',{alpha:false});if(!this.ctx)throw Error('No 3D or 2D canvas context is available.');this.scene=null;this.yaw=.66;this.pitch=.72;this.dist=270;this.target=[0,0,0];this.view='Orbit';this.showRoof=false;this.showGrid=true;this.showSeats=true;this.selected=null;this.mode='Daylight';this.onPick=options.onPick||(()=>{});this.onView=options.onView||(()=>{});this.resize=new ResizeObserver(()=>this.draw());this.resize.observe(canvas);this.attach();this.draw()}
 update(scene,reset=false){this.scene=scene;this.mode=scene.config.lighting;this.showSeats=!scene.config.hidden.includes('Seating');if(this.selected)this.selected=scene.seats.find(s=>s.id===this.selected.id)||null;this.faces=[];const sun=norm(sunlight(scene));for(let m of scene.meshes){let arr=m.positions,ix=m.indices;for(let j=0;j<ix.length;j+=3){let ids=[ix[j],ix[j+1],ix[j+2]];if(j+5<ix.length&&ix[j+3]===ix[j]&&ix[j+4]===ix[j+2]&&ix[j+5]===ix[j]+3){ids.push(ix[j+5]);j+=3}let pts=ids.map(i=>[arr[i*3],arr[i*3+1],arr[i*3+2]]),n=m.normals.slice(ids[0]*3,ids[0]*3+3),l=Math.max(0,dot(n,sun)),f=Math.max(0,dot(n,norm([.65,.65,-.5])));let fac=.49+.67*l+.12*f,metal=/steel|metal|glass|glazing|frame/i.test(m.name),t=metal?.08:0;this.faces.push({pts,color:m.color.map((x,i)=>Math.min(1,Math.pow(Math.max(.001,Math.pow(x,2.2)*fac+t*[.5,.65,.8][i]),1/2.2))),name:m.name})}}if(reset)this.fit();else this.draw()}
 setMarker(){}
 project(x,y,z,m=this.vp){let p=transform(m,x,y,z);if(p[3]<=.08)return null;return [(p[0]/p[3]+1)*this.w/2,(1-p[1]/p[3])*this.h/2,p[3]]}
 color(col){let n=this.mode==='Concert night'?.64:this.mode==='Dusk'?.25:0;return 'rgb('+col.map((v,i)=>Math.round(255*Math.max(0,Math.min(1,v*(1-n+n*[.55,.65,1][i])+n*[.035,.045,.07][i])))).join(',')+')'}
 draw(){if(!this.ctx)return;let c=this.canvas,scale=Math.min(devicePixelRatio||1,1.5),w=Math.max(1,Math.round(c.clientWidth*scale)),h=Math.max(1,Math.round(c.clientHeight*scale));if(c.width!==w||c.height!==h){c.width=w;c.height=h}this.w=w;this.h=h;let ctx=this.ctx;ctx.fillStyle='#121a21';ctx.fillRect(0,0,w,h);if(!this.scene)return;let [eye,target]=this.eye();this.vp=multiply(perspective(this.view==='Seat'?(this.fov||67)*Math.PI/180:Math.PI/4.2,w/h,this.view==='Seat'?.08:.5,1500),lookAt(eye,target));let P=(x,y,z)=>this.project(x,y,z);
 const polygon=(p,col)=>{ctx.fillStyle=col;ctx.beginPath();ctx.moveTo(p[0][0],p[0][1]);for(let i=1;i<p.length;i++)ctx.lineTo(p[i][0],p[i][1]);ctx.closePath();ctx.fill()};
 if(this.showGrid){ctx.lineWidth=1;ctx.strokeStyle='#26323b';let limit=Math.max(...this.scene.extent)*2;let pos=Math.ceil(limit/10)*10;ctx.beginPath();for(let v=-pos;v<=pos;v+=10){for(let [a,b] of [[P(v,-.72,-pos),P(v,-.72,pos)],[P(-pos,-.72,v),P(pos,-.72,v)]])if(a&&b){ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);}}ctx.stroke()}
 let queue=[],ground=[];
 for(let f of this.faces){if(!this.showRoof&&['Roof canopy','Roof support','Retractable panels'].includes(f.name))continue;let p=f.pts.map(v=>P(...v));if(p.some(v=>!v)){
 if(p.every(v=>!v))continue;
 let depth=v=>this.vp[3]*v[0]+this.vp[7]*v[1]+this.vp[11]*v[2]+this.vp[15],clipped=[];
 f.pts.forEach((a,i)=>{let b=f.pts[(i+1)%f.pts.length],A=depth(a),B=depth(b);if(A>.1)clipped.push(P(...a));if((A>.1)!==(B>.1))clipped.push(P(...a.map((v,k)=>v+(b[k]-v)*(.1-A)/(B-A))))});p=clipped;if(p.length<3)continue}if(p.every(v=>v[0]<-10)||p.every(v=>v[0]>w+10)||p.every(v=>v[1]<-10)||p.every(v=>v[1]>h+10))continue;let depth=p.reduce((s,x)=>s+x[2],0)/p.length;let layer=['Foundation','Event floor','Playing surface','Mown grass','Running track','Court surface','Field markings'].indexOf(f.name);if(layer>=0){ground.push({p,depth,layer,color:this.color(f.color)});}else queue.push({p,depth,color:this.color(f.color)})}queue.push(...ground);
 let colors=this.scene.groups.map(g=>this.color(g.color)),seatBaseColor=this.scene.groups.map(g=>this.color(g.color.map(x=>x*.74)));if(this.showSeats){for(let s of this.scene.seats){let p=P(s.x,s.y+.18,s.z);if(!p||p[0]<-10||p[0]>w+10||p[1]<-10||p[1]>h+10||p[2]<.5)continue;if(this.crowd&&s.present&&(this.view!=='Seat'||s.id!==this.selected?.id)){let head=P(s.x,s.y+1.07,s.z),body=P(s.x,s.y+.6,s.z);if(head&&body){let size=Math.max(.65,.22*h/head[2]);queue.push({p:head,depth:head[2],size,color:'rgb(174,125,96)',base:'rgb(118,80,65)',seat:s,person:true},{p:body,depth:body[2],size:size*1.65,color:this.color([1,3,5].map(i=>parseInt((s.shirt||(s.section%2?this.scene.config.studio.home:this.scene.config.studio.away)).slice(i,i+2),16)/255)),base:'rgb(39,58,78)',seat:s,person:true})}}
 let size=s.size*Math.min(32,Math.max(.65,.43*h/(2*Math.tan((this.view==='Seat'?(this.fov||67)*Math.PI/180:Math.PI/4.2)/2)*p[2])));queue.push({p,depth:p[2],size,color:colors[s.cat],base:seatBaseColor[s.cat],seat:s})}}
 if(this.view==='Seat'||this.dist<40||this.scene.seats.length<=2000){
 let clipped=[];
 for(let f of queue){
 if(f.person||!f.seat||f.size<1.7){clipped.push(f);continue}
 let s=f.seat,c=Math.cos(s.rotation),u=Math.sin(s.rotation),point=(x,y,z)=>P(s.x+(x*c+z*u)*s.size,s.y+y,s.z+(z*c-x*u)*s.size);
 let poly=(p,color)=>{if(p.every(Boolean))clipped.push({p,color})};
 let dark='rgb(32,40,48)',shine='rgb(165,177,184)';
 poly([point(-.215,.14,-.215),point(.215,.14,-.215),point(.215,.14,.215),point(-.215,.14,.215)],f.color);
 poly([point(-.215,.14,-.215),point(.215,.14,-.215),point(.215,.02,-.215),point(-.215,.02,-.215)],f.base);
 for(let side of [-1,1]){let x=side*.17;poly([point(x-.02,-.23,0),point(x+.02,-.23,0),point(x+.02,.13,0),point(x-.02,.13,0)],dark);let X=side*.21;poly([point(X,.31,-.16),point(X,.31,.19),point(X,.35,.19),point(X,.35,-.16)],dark)}
 let n=f.size>9?8:3;for(let i=0;i<n;i++){let Q=(k,top,bias=0)=>{let a=k/n*2-1;return point(a*.213,top?.73-.075*a**4:.1,.165+.05*(1-a*a)+bias)};
 poly([Q(i,0),Q(i+1,0),Q(i+1,1),Q(i,1)],f.color);poly([Q(i,1),Q(i+1,1),Q(i+1,1,.055),Q(i,1,.055)],shine);poly([Q(i,0,.055),Q(i+1,0,.055),Q(i+1,1,.055),Q(i,1,.055)],f.base)}
 }queue=clipped}
 for(let p of this.walkingPoints||[]){
 let c=Math.cos(p[3]||0),u=Math.sin(p[3]||0),g=p[5]<.12?0:Math.sin(p[4]||0),style=(p[6]||0)%6,shirt=this.color([1,3,5].map(i=>parseInt(shirts[style].slice(i,i+2),16)/255)),skin=this.color([1,3,5].map(i=>parseInt(skins[style%skins.length].slice(i,i+2),16)/255)),dark='rgb(52,66,78)';
 let q=(x,y,z)=>P(p[0]+x*c+z*u,p[2]+y,p[1]-x*u+z*c),factor=h/(2*Math.tan((this.view==='Seat'?(this.fov||67)*Math.PI/180:Math.PI/4.2)/2));
 function ellipse(v,rx,ry,col){if(!v||v[2]<.1)return;let ww=Math.max(.6,rx*factor/v[2]),hh=Math.max(.6,ry*factor/v[2]),poly=Array.from({length:10},(_,i)=>[v[0]+ww*Math.cos(i*Math.PI/5),v[1]+hh*Math.sin(i*Math.PI/5),v[2]]);queue.push({p:poly,color:col})}
 function segment(a,b,r,col){if(!a||!b)return;let dx=b[0]-a[0],dy=b[1]-a[1],k=Math.max(.55,r*factor/Math.max(.1,(a[2]+b[2])/2))/(Math.hypot(dx,dy)||1),x=-dy*k,y=dx*k;queue.push({p:[[a[0]+x,a[1]+y,a[2]],[a[0]-x,a[1]-y,a[2]],[b[0]-x,b[1]-y,b[2]],[b[0]+x,b[1]+y,b[2]]],color:col})}
 for(let sign of [-1,1]){let gait=g*sign,hip=q(sign*.086,.84,0),knee=q(sign*.095,.43,.14*gait),foot=q(sign*.104,.08,-.24*gait),shoulder=q(sign*.18,1.28,0),elbow=q(sign*.235,1.01,-.12*gait),hand=q(sign*.22,.78,-.22*gait);segment(hip,knee,.065,dark);segment(knee,foot,.052,dark);ellipse(foot,.065,.05,dark);segment(shoulder,elbow,.055,shirt);segment(elbow,hand,.032,skin)}
 ellipse(q(0,1.08,0),.20,.30,shirt);ellipse(q(0,1.55,.01),.106,.135,skin);ellipse(q(0,1.64,-.02),.11,.055,'rgb(55,42,34)');
 }
 this.depth=raster(ctx,w,h,queue);
 if(this.selected&&this.view!=='Seat'){let s=this.selected,p=P(s.x,s.y+.25,s.z);if(p){ctx.strokeStyle='#edff89';ctx.lineWidth=2;ctx.beginPath();ctx.arc(p[0],p[1],7,0,Math.PI*2);ctx.stroke()}}
 }
}
for(let method of ['fit','setView','select','eye','pick','attach','zoom'])SoftwareRenderer.prototype[method]=Renderer.prototype[method];

// Reusable rounded pedestrian meshes, articulated gait phases and varied outfits.
function oval(mesh,x,y,z,rx,ry,rz){let rings=7,sides=10;function v(i,j){let a=Math.PI*i/rings,b=2*Math.PI*j/sides;return [x+rx*Math.sin(a)*Math.cos(b),y+ry*Math.cos(a),z+rz*Math.sin(a)*Math.sin(b)]}for(let i=0;i<rings;i++)for(let j=0;j<sides;j++){if(i===0)mesh.face(v(i,j),v(i+1,j),v(i+1,j+1));else if(i===rings-1)mesh.face(v(i,j),v(i+1,j),v(i,j+1));else mesh.face(v(i,j),v(i+1,j),v(i+1,j+1),v(i,j+1))}}
function limb(mesh,a,b,r1,r2){let n=norm(sub(b,a)),u=norm(cross(n,Math.abs(n[1])>.9?[1,0,0]:[0,1,0])),v=cross(n,u);function ring(c,r,i){let t=i*Math.PI/4;return c.map((x,k)=>x+r*(u[k]*Math.cos(t)+v[k]*Math.sin(t)))}for(let i=0;i<8;i++)mesh.face(ring(a,r1,i),ring(a,r1,i+1),ring(b,r2,i+1),ring(b,r2,i))}
const shirts=['#446b99','#a36c50','#46877a','#a04e65','#c4aa70','#63788e'],skins=['#e0b28a','#aa7357','#79513e','#c18c69'],gaitCache=new Map();
function pedestrianPose(phase,style){let key=phase+':'+style;if(gaitCache.has(key))return gaitCache.get(key);let w=phase===4?0:Math.sin(phase*Math.PI/2),shirt=new Mesh('Spectator clothing',shirts[style%shirts.length]),skin=new Mesh('Spectator skin',skins[style%skins.length]),pants=new Mesh('Spectator trousers',style%2?'#33434d':'#52616a'),hair=new Mesh('Spectator hair',style%2?'#352c27':'#4b3b2c');oval(shirt,0,1.09,0,.205,.31,.12);oval(skin,0,1.55,.012,.105,.135,.109);oval(hair,0,1.62,-.025,.111,.075,.105);limb(skin,[0,1.32,0],[0,1.45,0],.054,.06);
 for(let side of [-1,1]){let g=w*side,hip=[side*.087,.84,0],knee=[side*.095,.43,.14*g],ankle=[side*.104,.08,-.24*g],shoulder=[side*.18,1.28,0],elbow=[side*.235,1.01,-.12*g],hand=[side*.22,.78,-.22*g];limb(pants,hip,knee,.078,.059);limb(pants,knee,ankle,.059,.042);oval(pants,ankle[0],.055,ankle[2]+.045,.066,.051,.12);limb(shirt,shoulder,elbow,.062,.048);limb(skin,elbow,hand,.043,.03);oval(skin,...hand,.036,.056,.036)}
 let result=[shirt,skin,pants,hair];gaitCache.set(key,result);return result}
Renderer.prototype.setMovingCrowd=function(points){for(let o of this.walking||[])this.dispose(o);this.walking=[];let groups=new Map();for(let p of points){let phase=p[5]<.12?4:Math.floor(((p[4]%(Math.PI*2)+Math.PI*2)%(Math.PI*2))/(Math.PI/2)),style=(p[6]||0)%6,key=phase+':'+style;if(!groups.has(key))groups.set(key,{phase,style,data:[]});groups.get(key).data.push({x:p[0],z:p[1],y:p[2],rotation:p[3]||0,size:.94+((p[6]||0)%7)*.018})}for(let {phase,style,data} of groups.values())for(let mesh of pedestrianPose(phase,style))this.walking.push(this.upload(mesh,data));this.draw()};
SoftwareRenderer.prototype.setMovingCrowd=function(points){this.walkingPoints=points;this.draw()};
