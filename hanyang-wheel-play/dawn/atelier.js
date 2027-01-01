// Hand-shaped surfaces in metres. Pack many tiny parts into one indexed mesh.
// Keep closed edges smooth without merging their distinct brush coordinates.
import * as T from '../lib/three.module.js'
export const TAU=2*Math.PI
const {cos,sin,PI}=Math
export const sat=n=>Math.min(1,Math.max(0,n))
export function blend(a,b,t){return a+(b-a)*t}
export function ease(a,b,x){const t=sat((x-a)/(b-a));return t*t*(3-2*t)}
export function rng(s){return ()=>((s=Math.imul(s,1664525)+1013904223>>>0)/4294967296)}
// Indexed Float32 quads with three distinct corners per triangle.
// Keep the original index order, rounding on each addition, then normalize.
// The moving cloth reuses its attached buffer. Gate builders need a new one.
export function quadNormals(p,index,out){
 if(out)out.fill(0)
 else out=new Float32Array(p.length)
 for(let i=0;i<index.length;i+=3){
  const a=3*index[i],b=3*index[i+1],c=3*index[i+2]
  const ux=p[c]-p[b],uy=p[c+1]-p[b+1],uz=p[c+2]-p[b+2]
  const vx=p[a]-p[b],vy=p[a+1]-p[b+1],vz=p[a+2]-p[b+2]
  const x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx
  out[a]+=x;out[a+1]+=y;out[a+2]+=z
  out[b]+=x;out[b+1]+=y;out[b+2]+=z
  out[c]+=x;out[c+1]+=y;out[c+2]+=z
 }
 for(let i=0;i<out.length;i+=3){
  const x=out[i],y=out[i+1],z=out[i+2]
  const k=1/(Math.sqrt(x*x+y*y+z*z)||1)
  out[i]=x*k;out[i+1]=y*k;out[i+2]=z*k
 }
 return out
}
const pigments=new Map()
function pigment(c){
 if(typeof c!=='number')return c
 let p=pigments.get(c)
 if(!p){p=new T.Color(c);pigments.set(c,p)}
 return p
}
export function wash(a,b,t){return pigment(a).clone().lerp(pigment(b),sat(t))}
export class Kit{
 constructor(lod=1){
  this.lod=lod
  this.mat=new T.Matrix4()
  this.v=new T.Vector3()
  this.positions=[];this.colors=[];this.ink=[];this.tri=[];this.weld=[]
 }
 // Place a part in its parent's frame. Angles are pitch, yaw, roll.
 at([x,y,z],[rx=0,ry=0,rz=0,order='YXZ'],scale,build){
  const parent=this.mat
  this.mat=new T.Matrix4().compose(new T.Vector3(x,y,z),
   new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz,order)),
   Array.isArray(scale)?new T.Vector3(...scale):new T.Vector3(scale,scale,scale)).premultiply(parent)
  build(this)
  this.mat=parent
  return this
 }
 // Rows run from bottom to top. Ink stores local (u,v) and the finish.
 patch(n,m,k,point,seam=false,flip=false){
  const start=this.positions.length/3,stride=n+1,w=this.v
  for(let j=0;j<=m;j++){
   const v=j/m
   for(let i=0;i<=n;i++){
    const u=i/n
    const [x,y,z,dye,value=1,s=u,t=v]=point(u,v,i,j)
    w.set(x,y,z).applyMatrix4(this.mat)
    const c=pigment(dye)
    this.positions.push(w.x,w.y,w.z)
    this.colors.push(value*c.r,value*c.g,value*c.b)
    this.ink.push(s,t,k)
    if(j<m&&i<n){
     const a=start+stride*j+i,b=a+stride
     if(!flip)this.tri.push(a,a+1,b,b,a+1,b+1)
     else this.tri.push(a,b,a+1,b,b+1,a+1)
    }
   }
   if(seam)this.weld.push(start+stride*j,start+stride*j+n)
  }
  if(seam==='uv')for(let i=0;i<=n;i++)this.weld.push(start+i,start+m*stride+i)
  return this
 }
 // A smooth section with separate radii, a wandering axis and an optional
 // rib displacement. The profile is sampled once per ring.
 lathe(n,m,k,profile,rib=null){
  let line
  return this.patch(n,m,k,(u,v,i,j)=>{
   if(!i)line=profile(v,j)
   const [r,y,c,f=1,x=0,z=0,d=r]=line,a=TAU*u
   const drift=rib?rib(a,v):1
   return [x+r*sin(a)*drift,y,z+d*cos(a)*drift,c,f]
  },true)
 }
 bulb(x,y,z,w,h,d,c,n=10,m=7,k=0,fall=.25){
  return this.lathe(n,m,k,v=>{
   const t=(v-.5)*PI,r=Math.max(.0029,cos(t))
   return [w*r,y+h*sin(t),c,1-fall*(1-v),x,z,d*r]
  })
 }
 // Tapered twigs and root hairs. Carry a frame along the curve to prevent
 // orientation flips at inflections. Rounded end sizes are up to the caller.
 strand(path,width,c,n=6,m=8,k=0,light=1){
  const curve=new T.CatmullRomCurve3(path.map(p=>new T.Vector3(...p)))
  const axis=new T.Vector3(),rad=new T.Vector3(),other=new T.Vector3()
  let r,center,color,value
  return this.patch(n,m,k,(u,v,i)=>{
   if(i===0){
    center=curve.getPoint(v)
    curve.getTangent(v,axis)
    if(v===0)rad.set(0,Math.abs(axis.y)<.84?1:0,Math.abs(axis.y)<.84?0:1)
    other.crossVectors(axis,rad).normalize()
    rad.crossVectors(other,axis).normalize()
    r=typeof width==='function'?width(v):width
    color=typeof c==='function'?c(v):c;value=typeof light==='function'?light(v):light
   }
   const p=cos(u*TAU)*r,q=sin(u*TAU)*r
   return [center.x+p*rad.x+q*other.x,center.y+p*rad.y+q*other.y,center.z+p*rad.z+q*other.z,color,value]
  },true)
 }
 hoop(x,y,z,r,d,tube,c,n=40,m=6,k=0,wave=0,repeats=1){
  return this.patch(n,m,k,(u,v)=>{
   const a=TAU*u,b=TAU*v,h=cos(b)*tube+wave*sin(a*repeats)
   return [x+sin(a)*(r+h),y+tube*sin(b),z+cos(a)*(d+h),c,.86+.14*sin(b)]
  },'uv')
 }
 geometry(){
  const g=new T.BufferGeometry()
  const attr=(name,a)=>g.setAttribute(name,new T.Float32BufferAttribute(a,3))
  attr('position',this.positions);attr('color',this.colors);attr('brush',this.ink)
  g.setIndex(this.tri)
  g.computeVertexNormals()
  const nr=g.attributes.normal,a=new T.Vector3(),b=new T.Vector3()
  for(let j=0;j<this.weld.length;j+=2){
   const i=this.weld[j],k=this.weld[j+1]
   a.fromBufferAttribute(nr,i).add(b.fromBufferAttribute(nr,k)).normalize()
   a.toArray(nr.array,3*i);a.toArray(nr.array,3*k)
  }
  g.computeBoundingBox();g.computeBoundingSphere()
  return g
 }
 mesh(m,name,casts=true){
  const obj=new T.Mesh(this.geometry(),m)
  obj.name=name;obj.castShadow=casts;obj.receiveShadow=true
  return obj
 }
}
