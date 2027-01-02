import * as T from '../lib/three.module.js'
import {radius,tau,clamp} from './clay.js'
export const foot=.094
const z0=.0001
// Revolve a single closed profile. The outside, rolled rim, inside and foot
// share tangents, and the coincident end columns share normals but not UVs.
function profile(p,k,l,low){
 const a=p.r,bottom=a[0],h=p.height,first=bottom*.90
 const lines=[]
 const add=(r,y,u,shade,side=0)=>lines.push([r,y,u,shade,side])
 if(low){
  // A tiny carved base makes the selected work legible among the shop stock.
  // A white strip of the same atlas tints its rim without a second draw.
  const r=Math.max(.91,Math.min(1.2,Math.max(...p.r)*.97))
  for(const [x,y,col]of [[.93,-.21,0x442019],[1,-.168,0x784025],[.977,-.133,0x411e18],
   [1,-.110,0xf2b35e],[1,-.079,0xffdd89],[1.012,-.056,0x6e311b],[.987,-.017,0xa55f39],
   [.943,-.004,0xce8c53],[.69,0,0x472217],[0,0,0x331c16]]){
   lines.push([Math.max(z0,r*x),y,0,1,0,new T.Color(col)])
  }
  add(first*.93,.002,0,.49);add(first,.023,0,.68);add(bottom*.96,.071,0,.77)
 }else{
 add(z0,.022,0,.24)
 add(first*.80,.022,0,.39);add(first*.88,.002,0,.54)
 add(first*.967,.002,0,.6);add(first,.016,0,.72);add(first,.052,0,.75)
 add(bottom*.935,.067,0,.78);add(bottom*.986,.083,0,.85)
 }
 const begin=lines.length
 for(let i=0;i<=k;i++){
  const v=i/k
  add(radius(a,v),foot+h*v,v,.89+.11*Math.min(1,v*6),1)
 }
 const end=lines.length-1
 const rim=radius(a,1),width=.038
 const rimSteps=low?4:8
 for(let j=1;j<=rimSteps;j++){
  const theta=Math.PI*j/rimSteps
  add(rim-width+Math.cos(theta)*width,foot+h+Math.sin(theta)*width,1,1-(1-Math.cos(theta))*.09)
 }
 for(let j=l-1;j>0;j--){
  const v=.072+.928*j/l
  const thick=.076+.024*(1-v)
  add(Math.max(.114,radius(a,v)-thick),foot+h*v,v,.32+.51*Math.pow(v,2.45))
 }
 const y=.072*h+foot,inner=Math.max(.115,radius(a,.072)-.102)
 add(inner,y,.072,.32);add(inner*.93,y-.036,.05,.3);add(inner*.8,y-.04,.035,.33)
 add(inner*.42,y-.04,.025,.37);add(z0,y-.04,0,.345)
 return {lines,begin,end}
}
export function lathe(piece,low=false){
 const seg=low?28:104,n=seg+1,K=low?20:64,L=low?7:36
 const result=profile(piece,K,L,low),count=result.lines.length*n
 const g=new T.BufferGeometry()
 const attr=(name,size)=>{
  const a=new T.BufferAttribute(new Float32Array(count*size),size)
  if(!low)a.setUsage(T.DynamicDrawUsage)
  g.setAttribute(name,a);return a
 }
 const pos=attr('position',3),norm=attr('normal',3),uv=attr('uv',2),tone=attr('tone',2)
 const tint=low?attr('color',3):null
 const idx=[]
 const si=[],co=[]
 for(let i=0;i<n;i++){
  const a=tau*(i/seg-.5)
  si.push(Math.sin(a));co.push(Math.cos(a))
 }
 for(let j=1;j<result.lines.length;j++){
  for(let i=0;i<seg;i++){
   const k=(j-1)*n+i
   idx.push(k,k+1,k+n,k+1,k+n+1,k+n)
  }
 }
 g.setIndex(idx)
 g.userData.n=n;g.userData.seg=seg
 g.userData.start=result.begin*seg*2
 g.userData.end=result.end*seg*2
 let prior
 function reshape(p){
  const {lines}=profile(p,K,L,low)
  const bands=[]
  let first=-1
  for(let j=0;j<lines.length;j++){
   if(prior){
    let same=true
    for(let k=Math.max(0,j-1);k<=Math.min(j+1,lines.length-1);k++){
     if(lines[k][0]!==prior[k][0]||lines[k][1]!==prior[k][1]){same=false;break}
    }
    if(same){
     if(first>=0){bands.push([first,j]);first=-1}
     continue
    }
   }
   if(first<0)first=j
   const [r,y,v,shade,side,wood]=lines[j]
   const a=lines[Math.max(0,j-1)],b=lines[Math.min(lines.length-1,j+1)]
   const dx=b[0]-a[0],dy=b[1]-a[1],len=Math.hypot(dx,dy)||.0001
   for(let i=0;i<n;i++){
    const at=j*n+i
    pos.setXYZ(at,r*si[i],y,r*co[i])
    norm.setXYZ(at,dy/len*si[i],-dx/len,dy/len*co[i])
    if(!prior)uv.setXY(at,i/seg,low?(wood?.048:side?.20+.72*v:v===1?.96:.15):v)
    if(!prior)tone.setXY(at,shade,side)
    if(wood)tint.setXYZ(at,wood.r,wood.g,wood.b)
    else if(tint)tint.setXYZ(at,shade,shade,shade)
   }
  }
  if(first>=0)bands.push([first,lines.length])
  if(prior&&bands.length){
   for(const a of [pos,norm]){
    for(const [start,stop] of bands)a.addUpdateRange(start*n*3,(stop-start)*n*3)
    a.needsUpdate=true
   }
  }
  g.userData.rows=bands.reduce((m,[u,v])=>m+v-u,0)
  prior=lines
  if(!g.boundingSphere)g.boundingSphere=new T.Sphere(new T.Vector3(0,1.25,0),2.25)
 }
 reshape(piece)
 return {geometry:g,reshape}
}
// A brush often samples several places between two pointer events. Keep the
// exact render triangles, only visit patches that the local ray can touch.
// Bounds are refit once after a profile edit. Turning the wheel costs no refit.
const patches=new WeakMap()
const inverse=new T.Matrix4(),localRay=new T.Ray()
const a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3(),q=new T.Vector3(),weights=new T.Vector3()
function fit(g){
 const pos=g.getAttribute('position'),{n,seg}=g.userData
 let state=patches.get(g)
 if(!state){
  const list=[],height=pos.count/n
  for(let y=0;y<height-1;y+=4)for(let x=0;x<seg;x+=8){
   list.push({box:new T.Box3(),x,y,u:Math.min(x+8,seg),v:Math.min(y+4,height-1)})
  }
  state={list,version:-1};patches.set(g,state)
 }
 if(state.version!==pos.version){
  for(const {x,y,u,v,box} of state.list){
   box.makeEmpty()
   for(let i=y;i<=v;i++)for(let j=x;j<=u;j++)box.expandByPoint(q.fromBufferAttribute(pos,i*n+j))
   box.expandByScalar(.000005)
  }
  state.version=pos.version
 }
 return state.list
}
export function directions(body,cam,mouse,caster){
 caster.setFromCamera(mouse,cam)
 inverse.copy(body.matrixWorld).invert()
 localRay.copy(caster.ray).applyMatrix4(inverse)
 const g=body.geometry,{seg,start,end}=g.userData,pos=g.attributes.position,indices=g.index.array
 let best=Infinity,at=-1
 for(const {x,y,u,v,box} of fit(g)){
  if(!localRay.intersectsBox(box))continue
  for(let i=y;i<v;i++)for(let k=(i*seg+x)*6,right=(i*seg+u)*6;k<right;k+=3){
   a.fromBufferAttribute(pos,indices[k]);b.fromBufferAttribute(pos,indices[k+1]);c.fromBufferAttribute(pos,indices[k+2])
   if(!localRay.intersectTriangle(a,b,c,true,q))continue
   const d=localRay.origin.distanceToSquared(q)
   if(d<best||d===best&&k<at){
    best=d;at=k
    T.Triangle.getBarycoord(q,a,b,c,weights)
   }
  }
 }
 // An inside wall or a rim occludes the far surface and cannot be painted through.
 if(at<start*3||at>=end*3)return null
 const uv=g.attributes.uv.array,i=indices[at]*2,j=indices[at+1]*2,k=indices[at+2]*2
 const mix=d=>weights.x*uv[i+d]+weights.y*uv[j+d]+weights.z*uv[k+d]
 return {u:mix(0),v:clamp(mix(1),0,1)}
}
