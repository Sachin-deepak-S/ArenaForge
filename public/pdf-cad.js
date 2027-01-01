import {scanRaster} from './cad-geometry.js';
const mul=(a,b)=>[a[0]*b[0]+a[2]*b[1],a[1]*b[0]+a[3]*b[1],a[0]*b[2]+a[2]*b[3],a[1]*b[2]+a[3]*b[3],a[0]*b[4]+a[2]*b[5]+a[4],a[1]*b[4]+a[3]*b[5]+a[5]];
const map=(m,p)=>[m[0]*p[0]+m[2]*p[1]+m[4],m[1]*p[0]+m[3]*p[1]+m[5]];
export function pdfVectorPaths(list,OPS,viewport){
 let matrix=viewport.transform.slice(),stack=[],pending=[],points=[],last=[0,0],paths=[],clipped=false;
 const flush=(close=false)=>{if(points.length>=2)pending.push({points,closed:close});points=[]};
 const paint=(layer,close=false)=>{flush(close);if(!clipped)for(let p of pending){if(paths.length>=12000)break;paths.push({...p,layer,kind:'PDF vector path'})}pending=[];clipped=false};
 const bez=(p1,p2,p3)=>{let a=last,b=p1,c=p2,d=p3,n=Math.max(6,Math.min(30,Math.ceil(Math.hypot(d[0]-a[0],d[1]-a[1])/18)));for(let j=1;j<=n;j++){let t=j/n,u=1-t;points.push(map(matrix,[u*u*u*a[0]+3*u*u*t*b[0]+3*u*t*t*c[0]+t*t*t*d[0],u*u*u*a[1]+3*u*u*t*b[1]+3*u*t*t*c[1]+t*t*t*d[1]]))}last=d};
 for(let i=0;i<list.fnArray.length&&paths.length<12000;i++){let op=list.fnArray[i],arg=list.argsArray[i]||[];
 if(op===OPS.save||op===OPS.paintFormXObjectBegin){stack.push(matrix.slice());if(op===OPS.paintFormXObjectBegin&&Array.isArray(arg[0])&&arg[0].length===6)matrix=mul(matrix,arg[0])}
 else if(op===OPS.restore||op===OPS.paintFormXObjectEnd){matrix=stack.pop()||viewport.transform.slice()}
 else if(op===OPS.transform)matrix=mul(matrix,arg);
 else if(op===OPS.constructPath){let [ops,args]=arg;for(let j=0,k=0;j<ops.length;j++){let t=ops[j];if(t===OPS.moveTo){flush();last=[args[k++],args[k++]];points=[map(matrix,last)]}
 else if(t===OPS.lineTo){last=[args[k++],args[k++]];points.push(map(matrix,last))}
 else if(t===OPS.rectangle){flush();let x=args[k++],y=args[k++],w=args[k++],h=args[k++];points=[[x,y],[x+w,y],[x+w,y+h],[x,y+h]].map(p=>map(matrix,p));flush(true);last=[x,y]}
 else if(t===OPS.curveTo){let b=[args[k++],args[k++]],c=[args[k++],args[k++]],d=[args[k++],args[k++]];bez(b,c,d)}
 else if(t===OPS.curveTo2){let c=[args[k++],args[k++]],d=[args[k++],args[k++]];bez(last,c,d)}
 else if(t===OPS.curveTo3){let b=[args[k++],args[k++]],d=[args[k++],args[k++]];bez(b,d,d)}
 else if(t===OPS.closePath)flush(true)}}
 else if([OPS.stroke,OPS.closeStroke,OPS.fillStroke,OPS.eoFillStroke,OPS.closeFillStroke,OPS.closeEOFillStroke].includes(op))paint('PDF vector strokes',[OPS.closeStroke,OPS.closeFillStroke,OPS.closeEOFillStroke].includes(op))
 else if([OPS.fill,OPS.eoFill].includes(op))paint('PDF filled outlines',true)
 else if(op===OPS.clip||op===OPS.eoClip)clipped=true;
 else if(op===OPS.endPath){pending=[];points=[];clipped=false}
 }
 return paths.filter(p=>p.points.length>=2&&p.points.every(v=>v.every(Number.isFinite)));
}
export async function loadPDF(data){
 const pdf=await import('./cad-vendor/pdf/pdf.min.mjs');pdf.GlobalWorkerOptions.workerSrc=new URL('./cad-vendor/pdf/pdf.worker.min.mjs',import.meta.url).href;
 const task=pdf.getDocument({data:new Uint8Array(data),isEvalSupported:false,maxImageSize:16000000,cMapUrl:new URL('./cad-vendor/pdf/cmaps/',import.meta.url).href,cMapPacked:true,standardFontDataUrl:new URL('./cad-vendor/pdf/standard_fonts/',import.meta.url).href,useSystemFonts:true,disableFontFace:false});
 let timer;
 try{const doc=await Promise.race([task.promise,new Promise((_,reject)=>{timer=setTimeout(()=>{task.destroy().catch(()=>{});reject(Error('PDF import timed out. Split the file into smaller pages.'))},120000)})]);return {doc,OPS:pdf.OPS}}
 finally{clearTimeout(timer)}
}
export async function readPDFPage(handle,n){
 let page=await handle.doc.getPage(n),v0=page.getViewport({scale:1}),k=Math.min(2.5,1800/Math.max(v0.width,v0.height)),viewport=page.getViewport({scale:k}),canvas=document.createElement('canvas');canvas.width=Math.ceil(viewport.width);canvas.height=Math.ceil(viewport.height);let ctx=canvas.getContext('2d',{willReadFrequently:true});ctx.fillStyle='white';ctx.fillRect(0,0,canvas.width,canvas.height);await page.render({canvasContext:ctx,viewport,background:'#fff'}).promise;let paths=[];try{paths=pdfVectorPaths(await page.getOperatorList(),handle.OPS,viewport)}catch(e){console.warn('Vector extraction failed; using image',e)}
 let vector=paths.some(p=>p.points.length>=2&&p.layer==='PDF vector strokes');if(!vector){let raster=scanRaster(ctx.getImageData(0,0,canvas.width,canvas.height).data,canvas.width,canvas.height);paths.push(...raster)}let w=canvas.width,h=canvas.height;
 const trim=document.createElement('canvas');let s=Math.min(1,1200/Math.max(w,h));trim.width=Math.round(w*s);trim.height=Math.round(h*s);trim.getContext('2d').drawImage(canvas,0,0,trim.width,trim.height);
 return {format:'PDF',paths,canvas,width:w,height:h,reference:{image:trim.toDataURL('image/jpeg',.85),width:trim.width,height:trim.height,ratio:w/trim.width},page:n,pages:handle.doc.numPages,vector};
}
