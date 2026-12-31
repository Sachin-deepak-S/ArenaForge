import {platforms} from './engine.js'
const avg=pts=>[0,1].map(i=>pts.reduce((sum,p)=>sum+p[i],0)/pts.length)
export function sampleVenue(config,model){
 let parts=platforms(config),T=[model.stageTarget],screens=[];
 function samples(x,y,z,w,d){for(let u of [-.4,0,.4])for(let v of [-.4,.4])T.push([x+w*u,y,z+d*v])}
 if(parts.length){for(let [i,[x,z,w,d]] of parts.entries()){
 // Leave space for the LED wall and its supporting structure.
 let inset=i===0&&config.screens?Math.min(1.65,d-.1):0
 if(i===0)T[0]=[x,config.stageHeight+1,z+inset/2]
 samples(x,config.stageHeight+1.25,z+inset/2,w,d-inset)
 }
 if(config.screens){let [x,z,w,d]=parts[0];for(let u of [-.35,0,.35])for(let v of [2,7])screens.push([x+u*w,config.stageHeight+v,z-d/2+1.5])}}
 let custom=config.shapes.filter(o=>!o.hide&&['Stage','Satellite','Runway','Rotating stage','Moving stage'].includes(o.kind))
 if(!custom.length&&!parts.length)samples(0,1,0,config.width*.82,config.length*.82)
 for(let o of custom){let [x,z]=avg(o.points);for(let [u,v] of o.points.slice(0,12))T.push([x*.2+u*.8,o.y+o.height+1,z*.2+v*.8])}
 for(let o of config.objects)if(['Screen','Curved screen','Scoreboard'].includes(o.type)&&!config.hidden.includes(o.id)){let a=o.rotation*Math.PI/180;for(let v of [-.3,0,.3])screens.push([o.x+o.width*v*Math.cos(a)+Math.sin(a)*(o.depth+.2),o.y+o.height*.5,o.z-o.width*v*Math.sin(a)+Math.cos(a)*(o.depth+.2)])}
 if(T.length===7){let [x,y,z]=T[0],w=Math.abs(T[1][0]-x),d=Math.abs(T[1][2]-z)
 for(let u of [-.8,-.3,.3,.8])for(let v of [-.65,0,.65])T.push([x+u*w,T[1][1],z+v*d])}
 return {targets:T,screens}
}
