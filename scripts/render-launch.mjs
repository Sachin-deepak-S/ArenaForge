import {generate,preset} from '../public/engine.js'
import {prepareScene,renderPass,toPixels,denoisePixels} from '../public/pathtrace.js'
import {writeFileSync} from 'node:fs'
const cfg=preset('Football');cfg.name='ArenaForge stadium';const scene=generate(cfg)
console.log('meshes',scene.meshes.length)
const {tree,primitives}=prepareScene(scene,{roof:false,seats:true});console.log('primitives',primitives)
const samples=Number(process.env.ARENA_RENDER_SAMPLES||24);
let w=640,h=400,out=new Float32Array(w*h*3)
for(let n=0;n<samples;n++){renderPass(tree,out,w,h,{eye:[160,120,190],target:[0,3,0],fov:42},{sun:[.4,.8,.3],night:false,bounces:2,softness:.018},n);console.log('pass',n)}
writeFileSync(process.argv[2]||'/tmp/arenaforge-launch.rgba',denoisePixels(toPixels(out,samples),w,h))
