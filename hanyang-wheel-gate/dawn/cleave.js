// Divide the exact model the child has just washed. Split triangles share
// their intersection parameters and all interpolated normals, color and
// brush attributes. Two independent meshes are assembled without changing
// the renderer's clip planes or the original vegetable mesh.
import * as T from '../lib/three.module.js'
const {abs,min,max}=Math
const kinds={eggplant:1,mu:2,cucumber:3,baechu:4}
const epsilon=1e-8
const typed=['position','normal','color','brush']

export function splitStem(geo,id){
 if(!kinds[id])throw Error('이 채소는 아직 살펴볼 수 없어요.')
 const src=geo.attributes
 const p=src.position,indices=geo.index.array
 const x0={eggplant:-.0031,mu:.0023,cucumber:-.0031,baechu:.00013}[id]
 const halves=[-1,1].map(sign=>({
  sign,map:new Map(),faces:[],attributes:Object.fromEntries(typed.map(t=>[t,[]]))
 }))
 const cache=new Map()
 const stride=p.count
 function intersection(a,b){
  const A=min(a,b),B=max(a,b),key=A*stride+B
  if(cache.has(key))return cache.get(key)
  const t=(x0-p.getX(A))/(p.getX(B)-p.getX(A))
  const k={index:-key-1,a:A,b:B,t,
   y:p.getY(A)*(1-t)+p.getY(B)*t,z:p.getZ(A)*(1-t)+p.getZ(B)*t}
  cache.set(key,k)
  return k
 }
 const targets=[]
 function index(h,i){
  const external=typeof i==='object',key=external?i.index:i
  let idx=h.map.get(key)
  if(idx!==undefined)return idx
  idx=h.map.size;h.map.set(key,idx)
  for(let name of typed){
   const source=src[name].array,d=h.attributes[name]
   const a=external?i.a:i,b=external?i.b:i,t=external?i.t:0
   for(let c=0;c<3;c++)d.push(source[3*a+c]*(1.-t)+source[3*b+c]*t)
  }
  return idx
 }
 for(let j=0;j<indices.length;j+=3){
  const ids=[indices[j],indices[j+1],indices[j+2]]
  const sides=ids.map(i=>p.getX(i)-x0>0?1:-1)
  if(sides[0]===sides[1]&&sides[0]===sides[2]){
   const h=halves[sides[0]===1?1:0]
   h.faces.push(index(h,ids[0]),index(h,ids[1]),index(h,ids[2]))
   continue
  }
  const crossing=[]
  for(const h of halves){
   const poly=[]
   for(let k=0;k<3;k++){
    const a=ids[k],l=(k+1)%3,b=ids[l]
    if(h.sign===sides[k])poly.push(index(h,a))
    if(sides[k]!==sides[l]){
     const point=intersection(a,b)
     const brush=src.brush.getZ(a)
     // Include the small white stem under the cabbage. Skip the loose
     // leaves that flare separately from the edible center.
     if(h.sign<0&&(Math.abs(brush-kinds[id])<.15||(id==='baechu'&&brush===0)))crossing.push(point)
     poly.push(index(h,point))
    }
   }
   for(let k=1;k<poly.length-1;k++)h.faces.push(poly[0],poly[k],poly[k+1])
  }
  if(crossing.length===2)targets.push(crossing)
 }
 const sides=halves.map(h=>{
  const face=new T.BufferGeometry()
  for(const name of typed)face.setAttribute(name,new T.Float32BufferAttribute(h.attributes[name],3))
  face.setIndex(h.faces)
  face.normalizeNormals()
  face.computeBoundingBox();face.computeBoundingSphere()
  return face
 })
 return {x0,sides,...inside(targets,x0,id)}
}

function inside(edges,x0,id){
 // Scan the material's outer skin along Y. At a lobed leaf we show the
 // cross-section of the head, not a flat plane through the empty space.
 const yLow=Math.min(...edges.flat().map(p=>p.y))
 const yHigh=Math.max(...edges.flat().map(p=>p.y))
 if(!Number.isFinite(yLow+yHigh)||yHigh<=yLow)throw Error('채소 단면을 만들 수 없어요.')
 const offset=id==='baechu'?.003:.0000121
 const samples=144
 const bands=[]
 const front=[],back=[],positions=[],uv=[]
 const height=yHigh-yLow-2*offset
 for(let i=0;i<=samples;i++){
  const v=i/samples,y=yLow+offset+height*v
  const points=[]
  for(const [a,b] of edges){
   if(y<min(a.y,b.y)||y>max(a.y,b.y))continue
   if(abs(a.y-b.y)<epsilon)continue
   const t=(y-a.y)/(b.y-a.y)
   points.push(a.z*(1.-t)+b.z*t)
  }
  if(!points.length)continue
  const lo=Math.min(...points),hi=Math.max(...points)
  bands.push({v,y,lo,hi})
 }
 if(bands.length<samples*.942)throw Error('단면을 잇는 중에 틈을 발견했어요.')
 const near=id==='baechu'?5:1
 for(let i=0;i<bands.length;i++){
  const {v,y}=bands[i]
  const sample=bands.slice(max(0,i-near),i+near+1)
  const mean=k=>sample.reduce((a,b)=>a+b[k],0)/sample.length
  const lo=mean('lo')-.0007,hi=mean('hi')+.0007
  positions.push(x0,y,lo,x0,y,hi)
  uv.push(0,v,1,v)
  const a=i*2
  if(i)front.push(a-2,a,a-1,a,a+1,a-1)
 }
 for(let j=0;j<front.length;j+=3)back.push(front[j],front[j+2],front[j+1])
 const layers=[]
 for(let sign of [-1,1]){
  const gg=new T.BufferGeometry()
  gg.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  gg.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  gg.setIndex(sign===1?back:front)
  gg.computeVertexNormals();gg.computeBoundingSphere()
  layers.push(gg)
 }
 return {layers,bands,span:height,base:yLow+offset}
}
