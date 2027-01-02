// Small scene kit for the hands-on part of the outing. +Y is up, +Z is near.
import * as T from '../lib/three.module.js'
export {T}
export const {sin,cos,PI,abs,min,max,hypot,sqrt,atan2,pow}=Math,TAU=PI*2,V=T.Vector3
export const clamp=(x,a=0,b=1)=>max(a,min(b,x))
export const lerp=(a,b,t)=>a+(b-a)*t
export function smooth(t){t=clamp(t);return t*t*(3-2*t)}
export const ease=t=>1-(1-clamp(t))**3
export const dip=t=>sin(PI*clamp(t))
export const seed=n=>()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296)
export function place(parent,o,x=0,y=0,z=0,name=''){
 parent.add(o);o.position.set(x,y,z);o.name=name
 return o
}
export const group=(p,...a)=>place(p,new T.Group(),...a)
// Copies have independent transforms. Only the immutable meshes and their
// materials are shared, and only for the lifetime of one set of finishes.
const catalogue=new WeakMap()
export function castShape(p,a,key,draw){
 let shapes=catalogue.get(a)
 if(!shapes)catalogue.set(a,shapes=new Map())
 if(!shapes.has(key)){
  const mould=new T.Group()
  draw(mould)
  shapes.set(key,mould)
 }
 const item=shapes.get(key).clone(true)
 if(p)p.add(item)
 return item
}
export function material(color,roughness=.72,metalness=0,properties={}){
 if(color?.isMaterial)return color
 const source=color?.isTexture?{map:color}:{color}
 return new T.MeshStandardMaterial({...source,roughness,metalness,...properties})
}
export const plain=(color,o)=>new T.MeshBasicMaterial({color,...o})
export const mesh=(p,geo,m,...a)=>place(p,new T.Mesh(geo,material(m)),...a)
export const box=(p,m,x,y,z,w,h,d)=>mesh(p,new T.BoxGeometry(w,h,d),m,x,y,z)
export const cyl=(p,m,x,y,z,r,h,b=r,n=48)=>mesh(p,new T.CylinderGeometry(r,b,h,n),m,x,y,z)
export const ball=(p,m,x,y,z,a,b=a,c=a,n=28)=>{
 const o=mesh(p,new T.SphereGeometry(1,n,max(8,n/2|0)),m,x,y,z)
 o.scale.set(a,b,c);return o
}
export function lathe(p,m,profile,x=0,y=0,z=0,n=80,from=0,arc=TAU){
 const geo=new T.LatheGeometry(profile.map(a=>new T.Vector2(...a)),n,from,arc)
 return mesh(p,geo,m,x,y,z)
}
export function ring(p,m,x,y,z,r,tube=.012,n=64,start=0,arc=TAU){
 const o=mesh(p,new T.TorusGeometry(r,tube,8,n,arc),m,x,y,z)
 o.rotation.order='YXZ';o.rotation.set(PI/2,start,0)
 return o
}
export function cord(p,m,points,r=.025,closed=false,n=32,k=8){
 const curve=new T.CatmullRomCurve3(points.map(a=>new V(...a)),closed)
 return mesh(p,new T.TubeGeometry(curve,n,r,k,closed),m)
}
export function svgCanvas(w,h,fn,readback=false){
 const cv=document.createElement('canvas')
 cv.width=w;cv.height=h
 fn?.(cv.getContext('2d',readback?{willReadFrequently:true}:undefined),w,h)
 return cv
}
export function texture(cv,repeat=false){
 const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4
 if(repeat)t.wrapS=t.wrapT=T.RepeatWrapping
 return t
}
// Extrusion top UVs use the same coordinates for all laminations so the
// wood grain follows the plank. The bevel also catches a thin highlight.
export function slab(p,m,x,y,z,w,h,d,r=.16,b=.023){
 const a=w/2,c=d/2,shape=new T.Shape()
 b=min(b,h*.46,r*.6);r=clamp(r,b+.001,min(a,c)-.001)
 shape.moveTo(-a+r,-c);shape.lineTo(a-r,-c);shape.quadraticCurveTo(a,-c,a,-c+r)
 shape.lineTo(a,c-r);shape.quadraticCurveTo(a,c,a-r,c)
 shape.lineTo(-a+r,c);shape.quadraticCurveTo(-a,c,-a,c-r)
 shape.lineTo(-a,-c+r);shape.quadraticCurveTo(-a,-c,-a+r,-c);shape.closePath()
 const geo=new T.ExtrudeGeometry(shape,{depth:h-b*2,curveSegments:5,bevelEnabled:b>0,bevelSize:b,bevelThickness:b,bevelSegments:3,steps:1})
 geo.rotateX(-PI/2);geo.translate(0,-h/2+b,0)
 const u=geo.attributes.uv,v=geo.attributes.position
 for(let i=0;i<u.count;i++)u.setXY(i,.5+v.getX(i)/(w+2*b),.5-v.getZ(i)/(d+2*b)+v.getY(i)/d)
 return mesh(p,geo,m,x,y,z)
}
export function border(p,m,w,d,r,y,tube=.018,x=0,z=0){
 // Straight lines between neighbouring arcs avoid a bowed tray lip.
 const g=group(p,0,0,0,'둘레 띠')
 for(let i=0;i<4;i++){
  const a=i===0||i===3?1:-1,b=i<2?1:-1
  ring(g,m,x+a*(w/2-r),y,z+b*(d/2-r),r,tube,9,-i*PI/2,PI/2)
 }
 for(const s of [-1,1]){
  cyl(g,m,x,y,z+s*d/2,tube,w-r*2,tube,10).rotation.z=PI/2
  cyl(g,m,x+s*w/2,y,z,tube,d-2*r,tube,10).rotation.x=PI/2
 }
 return gather(g)
}
// Bake immutable same-material parts together. Movable groups are never
// passed here. Local transforms are evaluated without touching the world.
export function gather(g){
 const source=new Map(),v=new T.Vector3(),m4=new T.Matrix4()
 g.updateMatrixWorld(true)
 const inv=g.matrixWorld.clone().invert()
 g.traverse(o=>{
  if(o===g||!o.isMesh)return
  const a=o.geometry.isBufferGeometry?o.geometry:null
  if(!a||Array.isArray(o.material))throw Error('static mesh expected')
  const m=o.material
  let d=source.get(m)
  if(!d)source.set(m,d={p:[],n:[],u:[],i:[]})
  const base=d.p.length/3,attr=a.attributes
  m4.multiplyMatrices(inv,o.matrixWorld)
  const norm=new T.Matrix3().getNormalMatrix(m4)
  for(let i=0;i<attr.position.count;i++){
   v.fromBufferAttribute(attr.position,i).applyMatrix4(m4)
   d.p.push(v.x,v.y,v.z)
   v.fromBufferAttribute(attr.normal,i).applyNormalMatrix(norm)
   d.n.push(v.x,v.y,v.z)
   d.u.push(attr.uv?.getX(i)||0,attr.uv?.getY(i)||0)
  }
  const count=a.index?a.index.count:attr.position.count
  for(let i=0;i<count;i++)d.i.push(base+(a.index?a.index.getX(i):i))
 })
 g.clear()
 for(const [m,d] of source){
  const a=new T.BufferGeometry()
  a.setAttribute('position',new T.Float32BufferAttribute(d.p,3))
  a.setAttribute('normal',new T.Float32BufferAttribute(d.n,3))
  a.setAttribute('uv',new T.Float32BufferAttribute(d.u,2));a.setIndex(d.i)
  mesh(g,a,m)
 }
 return g
}
export function shadowTool(){
 const map=texture(svgCanvas(160,160,(c,w,h)=>{
  const g=c.createRadialGradient(80,80,0,80,80,80)
  for(const [k,v] of [[0,1],[.25,.97],[.46,.68],[.65,.4],[.81,.13],[.94,.035],[1,0]])g.addColorStop(k,'rgba(255,255,255,'+v+')')
  c.fillStyle=g;c.fillRect(0,0,w,h)
 }))
 return (p,x,y,z,w,d,opacity=.44)=>{
  const m=plain(0x351609,{map,opacity,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1})
  const o=mesh(p,new T.PlaneGeometry(w,d),m,x,y,z,'바닥 그늘')
  o.rotation.x=-PI/2;o.renderOrder=1
  return o
 }
}
export function discard(g,except=new Set()){
 const gone=new Set()
 const drop=o=>{if(!o||except.has(o)||gone.has(o))return;gone.add(o);o.dispose?.()}
 g.traverse(o=>{
  drop(o.geometry)
  for(const m of Array.isArray(o.material)?o.material:[o.material]){
   if(!m)continue
   for(const tex of Object.values(m))if(tex?.isTexture)drop(tex)
   drop(m)
  }
 })
 g.removeFromParent()
}
