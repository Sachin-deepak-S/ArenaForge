import {generate} from './engine.js'
self.onmessage=({data})=>{try{let scene=generate(data.config),buffers=[]
for(let mesh of scene.meshes)for(let key of ['positions','normals','indices']){
 let a=mesh[key]=key==='indices'?new Uint32Array(mesh[key]):new Float32Array(mesh[key]);buffers.push(a.buffer)}
self.postMessage({scene,seq:data.seq},buffers)}catch(e){self.postMessage({error:e.message,seq:data.seq})}}
