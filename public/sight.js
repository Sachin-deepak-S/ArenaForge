// Spatial index of the generated triangles. Rays use segment parameters (0,1).
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2]
function tree(items){
 if(!items.length)return null
 let lo=[Infinity,Infinity,Infinity],hi=lo.map(x=>-x)
 for(let f of items)for(let k=0;k<3;k++){lo[k]=Math.min(lo[k],f.lo[k]);hi[k]=Math.max(hi[k],f.hi[k])}
 if(items.length<=8)return {lo,hi,items}
 let size=sub(hi,lo),k=size.indexOf(Math.max(...size)),n=items.length>>1
 items.sort((a,b)=>a.lo[k]+a.hi[k]-b.lo[k]-b.hi[k])
 return {lo,hi,l:tree(items.slice(0,n)),r:tree(items.slice(n))}
}
function hitBox(node,p,inv){
 let a=.0001,b=.9998
 for(let k=0;k<3;k++){let u=(node.lo[k]-p[k])*inv[k],v=(node.hi[k]-p[k])*inv[k];a=Math.max(a,Math.min(u,v));b=Math.min(b,Math.max(u,v));if(a>b)return false}return true
}
function blocked(node,p,d,inv,id){
 if(!node||!hitBox(node,p,inv))return false
 if(!node.items)return blocked(node.l,p,d,inv,id)||blocked(node.r,p,d,inv,id)
 for(let f of node.items){
 if(f.id){if(f.id!==id&&hitBox(f,p,inv))return true;continue}
 let h=cross(d,f.v),det=dot(f.u,h);if(Math.abs(det)<1e-9)continue
 let s=sub(p,f.a),u=dot(s,h)/det;if(u<0||u>1)continue
 let q=cross(s,f.u),v=dot(d,q)/det;if(v<0||u+v>1)continue
 let t=dot(f.v,q)/det;if(t>.0001&&t<.9998)return true
 }return false
}
export function analyse({meshes,seats,targets,screens=[],eye,crowd,solarRay,individual,head=.12}){
 let items=[]
 for(let m of meshes){
 if(['Coverage guide','Roof shadow study','Foundation','Event floor','Field markings','Mown grass','Playing surface','Court surface','Running track'].includes(m.name))continue
 let p=m.positions,i=m.indices
 for(let k=0;k<i.length;k+=3){let [a,b,c]=[i[k],i[k+1],i[k+2]].map(t=>[p[t*3],p[t*3+1],p[t*3+2]])
 items.push({a,u:sub(b,a),v:sub(c,a),lo:a.map((x,j)=>Math.min(x,b[j],c[j])),hi:a.map((x,j)=>Math.max(x,b[j],c[j]))})}}
 if(crowd)for(let s of seats)if(!s.blocked&&s.present!==false)items.push({id:s.id,lo:[s.x-.16,s.y+.18,s.z-.13],hi:[s.x+.16,s.y+eye+head,s.z+.13]})
 let root=tree(items)
 return seats.map(s=>{
 let p=[s.x,s.y+eye,s.z]
 if(solarRay)return blocked(root,p,solarRay,solarRay.map(x=>1/(x||1e-12)),s.id)
 if(individual)return targets.map(t=>{let r=sub(t,p);return !blocked(root,p,r,r.map(x=>1/(x||1e-12)),s.id)})
 let d=sub(targets[0],p)
 function score(arr){return arr.length?Math.round(100*arr.reduce((n,t)=>{let ray=sub(t,p);return n+Number(!blocked(root,p,ray,ray.map(x=>1/(x||1e-12)),s.id))},0)/arr.length):null}
 return {id:s.id,score:score(targets),screen:score(screens),distance:+Math.hypot(...d).toFixed(2),angle:+(Math.atan2(d[1],Math.hypot(d[0],d[2]))*180/Math.PI).toFixed(1)}
 })
}
if(typeof self!=='undefined'&&typeof document==='undefined')self.onmessage=e=>self.postMessage(analyse(e.data))
