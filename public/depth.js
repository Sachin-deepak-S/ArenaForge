// Perspective-correct inverse depth for the software renderer.
export function raster(ctx,w,h,queue){
 const image=ctx.getImageData(0,0,w,h),data=new Uint32Array(image.data.buffer),depth=new Float32Array(w*h),cache=new Map()
 function pixel(c){if(cache.has(c))return cache.get(c);let [r,g,b]=c.match(/\d+/g).map(Number),v=0xff000000|(b<<16)|(g<<8)|r;cache.set(c,v);return v}
 function tri(a,b,c,col){
 let x0=Math.max(0,Math.floor(Math.min(a[0],b[0],c[0]))),x1=Math.min(w-1,Math.ceil(Math.max(a[0],b[0],c[0]))),y0=Math.max(0,Math.floor(Math.min(a[1],b[1],c[1]))),y1=Math.min(h-1,Math.ceil(Math.max(a[1],b[1],c[1])))
 let ax=a[0]-c[0],ay=a[1]-c[1],bx=b[0]-c[0],by=b[1]-c[1],det=ax*by-bx*ay;if(!det)return
 let du=by/det,dv=-ay/det,z=1/c[2],za=1/a[2]-z,zb=1/b[2]-z;
 for(let y=y0;y<=y1;y++){
 let u=du*(x0+.5-c[0])-bx/det*(y+.5-c[1]),v=dv*(x0+.5-c[0])+ax/det*(y+.5-c[1]);
 for(let x=x0,i=y*w+x;x<=x1;x++,i++,u+=du,v+=dv){if(u<-.00001||v<-.00001||u+v>1.00001)continue;let d=z+za*u+zb*v;if(d>depth[i]){data[i]=col;depth[i]=d}}
 }}
 for(let f of queue){let p=f.p,c=pixel(f.color);if(f.seat){let r=f.size*.55,x=Math.round(p[0]),y=Math.round(p[1]),d=1/p[2],base=pixel(f.base);
 for(let j=Math.max(0,Math.round(y-r));j<=Math.min(h-1,Math.round(y+r));j++)for(let k=Math.max(0,Math.round(x-r));k<=Math.min(w-1,Math.round(x+r));k++){let i=j*w+k;if(d>depth[i]){depth[i]=d;data[i]=j>y?base:c}}}
 else for(let i=2;i<p.length;i++)tri(p[0],p[i-1],p[i],c)}
 ctx.putImageData(image,0,0);return depth
}
