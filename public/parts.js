import {rigs,production} from './production.js'
export const library={...rigs,
 'Gateway':[5,4,1.3],'Walkway':[3,.08,12],'Staircase':[3,3,7],'Ramp':[3,1.5,10],'Shop':[6,3.6,4],'Restrooms':[6,3.2,4],'Lift':[2.6,6,2.6],'Railing':[6,1.2,.12],'Tunnel':[5,4,9],'Balcony':[9,4,4],'VIP suite':[8,4,5],'Glass wall':[6,3,.2],'Floor slab':[8,.3,8],'Round pillar':[1,10,1],'Tapered pillar':[1.4,10,1.4],'Canopy':[10,5,6],'Truss beam':[9,.7,.7],'Camera stand':[2,2,2],'Gaming desk':[2,1.6,1],'Floodlight':[3,7,1],'Tree':[3,6,3],'Parking bay':[3,.1,5],'Banner':[8,2,.2],'Fence':[5,2,.15],'Curved screen':[10,4,.6],'Suspended speakers':[2,4,1.6],'Goal':[7,2.5,2],'Bench':[4,1,.75],'Lounge':[4,1.2,2],'Trash bin':[.65,1,.65],'Scoreboard':[9,4,.5]
}
export function construct(o,add){
 let {type:t,x,y,z,width:w,height:h,depth:d,color,rotation}=o,a=rotation*Math.PI/180,C=Math.cos(a),S=Math.sin(a),cache={}
 let M=col=>cache[col]??=add(o.name,col),metal='#344453',light='#ced8de',gold='#f9c266',glass='#4986a0'
 function point(X,Y,Z){return [x+X*C+Z*S,y+Y,z-X*S+Z*C]}
 function box(X,Y,Z,W,H,D,col=color,r=0){M(col).box(...point(X,Y,Z),W,H,D,a+r)}
 function rail(X,Y,Z,W,H){for(let i=0;i<=6;i++)box(X-W/2+i*W/6,Y,Z,.06,H,.06,metal);for(let k of [.45,1])box(X,Y+k*H,Z,W,.06,.08,light)}
 if(Object.hasOwn(rigs,t))return production(o,box,rail,M,point)
 if(['Gateway','Entrance','Tunnel','Goal'].includes(t)){for(let s of [-1,1])box(s*w*.46,0,0,w*.08,h,d);box(0,h*.88,0,w,h*.12,d);box(0,h*.79,d*.45,w*.8,h*.08,.15,gold);return}
 if(t==='Staircase'||t==='Ramp'){let n=Math.min(80,Math.ceil(h/.18));if(t==='Ramp'){for(let i of [-1,1])M(color).face(point(-w/2,0,d/2),point(w/2,0,d/2),point(w/2,h,-d/2),point(-w/2,h,-d/2))}
 for(let i=0;i<n;i++){let Y=(i+1)*h/n,Z=d/2-(i+.5)*d/n;if(t==='Staircase'){box(0,0,Z,w,Y,d/n);box(0,Y,Z+d/n/2-.025,w,.016,.05,gold)}
 for(let k of [-1,1]){if(i%3===0)box(k*w*.48,Y,Z,.055,1,.055,metal);box(k*w*.48,Y+1,Z,.07,.07,d/n+.02,light)}}return}
 if(['Shop','VIP suite','Restrooms','Kiosk','Lift'].includes(t)){
 box(0,0,-d*.48,w,h,d*.05);box(0,h*.91,0,w*1.06,h*.09,d*1.06,light);box(0,0,0,w,.09,d,metal)
 for(let s of [-1,1]){box(s*w*.48,0,0,w*.04,h,d);box(s*w*.42,0,d*.48,w*.08,h,.15,metal)}
 box(0,h*.7,d*.5,w,h*.2,.19,t==='Shop'?'#ca633d':glass);box(0,h*.74,d*.535,w*.48,.08,.08,gold)
 if(t==='Lift'||t==='Restrooms'){for(let s of [-1,1])box(s*w*.21,.05,d*.49,w*.4,h*.67,.12,light)}
 else {box(0,.1,d*.36,w*.77,h*.25,d*.22,metal);box(0,h*.25+.1,d*.36,w*.8,.12,d*.25,gold);for(let j=0;j<4;j++)box((j-1.5)*w*.19,h*.33,-d*.32,w*.15,h*.24,.25,glass)}
 return}
 if(t==='Railing'||t==='Fence')return rail(0,0,0,w,h)
 if(t==='Balcony'||t==='Canopy'){box(0,h-.2,0,w,.2,d);for(let i of [-1,1])box(i*w*.46,0,-d*.4,.23,h,.23,metal);if(t==='Balcony')rail(0,h,d*.48,w,1);return}
 if(t.includes('pillar')||t==='Tree'){for(let i=0;i<18;i++){let P=(j,Y,k)=>point(Math.cos(j*Math.PI/9)*w*k,Y,Math.sin(j*Math.PI/9)*d*k),r=t==='Tree'?.08:.5,u=t==='Tapered pillar'?.3:r;M(t==='Tree'?'#87694d':color).face(P(i,0,r),P(i+1,0,r),P(i+1,h,u),P(i,h,u));M(color).face(point(0,h,0),P(i,h,u),P(i+1,h,u))}if(t==='Tree')box(0,h*.48,0,w,h*.52,d,'#4c815b');return}
 if(t==='Truss beam'){for(let i of [-1,1])for(let k of [-1,1])box(0,h/2+i*h*.42,k*d*.42,w,.08,.08);for(let j=0;j<=12;j++)box(w*(j/12-.5),0,0,.06,h,d);return}
 if(t==='Curved screen'){for(let k=-8;k<=8;k++){let r=k*.09;box(w*.7*Math.sin(r),0,w*.7*(1-Math.cos(r)),w/15,h,d,glass,-r)}return}
 if(['Gaming desk','Bench','Lounge','Camera stand'].includes(t)){box(0,h*.45,0,w,h*.13,d);for(let s of [-1,1])box(s*w*.39,0,0,.12,h*.5,d*.8,metal);box(0,h*.58,-d*.39,w*.89,h*.42,.14,t==='Gaming desk'?glass:color);return}
 if(t==='Walkway'||t==='Parking bay'){box(0,0,0,w,h,d);for(let k of [-1,1])box(k*w*.47,h,0,.08,.018,d,gold);return}
 if(t==='Floodlight'){box(0,0,0,.22,h,.22,metal);for(let j=0;j<4;j++)box((j-1.5)*w/4,h*.8,0,w*.23,h*.2,d,'#ffe9ad');return}
 if(t.includes('peaker')){for(let j=0;j<4;j++){box(0,j*h/4,0,w,h*.24,d,metal);box(0,j*h/4+.04,d*.5,w*.85,h*.18,.1,'#18212c')}return}
 box(0,0,0,w,h,d,t==='Glass wall'?glass:color)
 if(['Scoreboard','Screen','Banner'].includes(t))box(0,h*.08,d*.51,w*.92,h*.84,.08,'#5862af')
}
