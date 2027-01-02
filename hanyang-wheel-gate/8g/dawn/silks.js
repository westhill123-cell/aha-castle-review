import * as T from '../lib/three.module.js'
import {span,tailPins} from './bamboo.js'
import {loopString,yardZ} from './flight.js'

const {cos,sin,min,max,hypot}=Math
const v=()=>new T.Vector3()
const warm=[0xffebc3,0xed3321,0xffbf33,0x246083,0x229a86]
const b=v(),edge=v(),side=v(),p=v(),a=v(),q=v()

function film(name,n,texture){
 const g=new T.BufferGeometry()
 const shape=new T.BufferAttribute(new Float32Array((n+1)*6),3)
 const index=[],colors=[]
 for(let i=0;i<=n;i++){
  const j=2*i
  if(i<n)index.push(j,j+1,j+2,j+1,j+3,j+2)
  for(let k=0;k<2;k++){
   const c=new T.Color(texture(i,k))
   colors.push(c.r,c.g,c.b)
  }
 }
 shape.setUsage(T.DynamicDrawUsage)
 g.setAttribute('position',shape)
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 g.setIndex(index)
 const m=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,depthWrite:true})
 const obj=new T.Mesh(g,m)
 obj.name=name
 function set(i,c,a,width){
  shape.setXYZ(i*2,c.x+a.x*width,c.y+a.y*width,c.z+a.z*width)
  shape.setXYZ(i*2+1,c.x-a.x*width,c.y-a.y*width,c.z-a.z*width)
 }
 function done(){shape.needsUpdate=true;g.computeBoundingSphere()}
 function free(){obj.removeFromParent();g.dispose();m.dispose()}
 return {obj,set,done,free}
}

export function cord(parent,anchor=yardZ){
 const n=48
 const reel=film('팽팽해졌다 늘어지는 연줄',n,(i,k)=>k?0xa3441b:0xffefb1)
 parent.add(reel.obj)
 const pos=new Float64Array((n+1)*3)
 const previous=v().set(1,0,0)
 function sync(state,cam){
  const length=loopString(pos,state,n)
  for(let i=0;i<=n;i++){
   const j=i*3
   const l=3*max(0,i-1),k=3*min(i+1,n)
   p.set(pos[j],pos[j+1],anchor-pos[j+2])
   edge.set(pos[k]-pos[l],pos[k+1]-pos[l+1],pos[l+2]-pos[k+2])
   a.subVectors(cam.position,p)
   side.crossVectors(edge,a)
   if(side.lengthSq()<1e-10)side.copy(previous)
   else side.normalize()
   if(side.dot(previous)<0)side.negate()
   previous.copy(side)
   const r=.00157+.00086*min(12,a.length())
   reel.set(i,p,side,r)
  }
  reel.done()
  return length
 }
 return {sync,free:reel.free,obj:reel.obj}
}

function ribbon(parent,shape,point,length,index){
 const n=length>1?20:11,ds=length/n
 const now=Array.from({length:n+1},v),old=now.map(v),center=v(),prev=v()
 const tail=film('나부끼는 연꼬리',n,(i,k)=>warm[(index+Math.floor(i/3)+1)%5])
 parent.add(tail.obj)
 let ready=false,lastH=0
 function pin(){
  return center.copy(point).applyMatrix4(shape.matrixWorld)
 }
 function reset(){
  pin()
  for(let j=0;j<=n;j++){
   const s=j*ds
   now[j].set(center.x+sin(index)*s*.076,max(.031,center.y-.92*s),center.z-.391*s)
   old[j].copy(now[j])
  }
  prev.copy(center);ready=true;lastH=0
 }
 function sub(h,at,state,t,rm){
  now[0].copy(at)
  const weight=state.air/5.7
  // Verlet displacements carry velocity for the previous substep.
  const rate=lastH>1e-6?min(3,h/lastH):1
  lastH=h
  for(let i=1;i<=n;i++){
   const point=now[i],tmp=old[i]
   const f=i/n
   const ripple=.777*t+index*1.831+f*6.28
   const cross=state.cross+.483*sin(ripple)+.429*sin(7.8*t-4.21*f)
   const acc=weight*(6.82+6.97*f)
   const flap=rm?0:weight*(sin(t*8.09-f*6.77)+.37*cos(11.471*t-4.57*f))
   edge.subVectors(point,tmp)
   edge.multiplyScalar(rate*(1-min(.24,h*(4.93+weight*3.77))))
   tmp.copy(point)
   point.add(edge)
   point.x+=(.441*cross*acc+5.97*flap)*h*h
   point.y+=(6.526*flap+weight*.911-9.81)*h*h
   point.z-=acc*(1.+.167*sin(2.89*ripple))*h*h
   if(point.y<.026){point.y=.026;tmp.lerp(point,.57)}
  }
  // Pin one end, share each length correction, then take up the last
  // rounding error from the fixed end to the loose one.
  for(let pass=0;pass<7;pass++)for(let i=1;i<=n;i++){
   const end=now[i],start=now[i-1]
   b.subVectors(end,start)
   const scale=1-ds/max(.00001,b.length())
   if(i>1){start.addScaledVector(b,scale*.5);end.addScaledVector(b,-scale*.5)}
   else end.addScaledVector(b,-scale)
   end.y=max(.022,end.y)
  }
  for(let i=1;i<=n;i++){
   const head=now[i-1],end=now[i]
   b.subVectors(end,head).normalize()
   end.copy(head).addScaledVector(b,ds)
   if(end.y<.02){
    const off=head.y-.02
    const reach=Math.sqrt(max(0,ds*ds-off*off))
    const k=reach/max(.00001,hypot(b.x,b.z))
    end.set(head.x+b.x*k,.02,head.z+b.z*k)
   }
  }
 }
 function sync(dt,state,t,rm){
  if(!ready||prev.distanceTo(pin())>.53)reset()
  pin()
  const count=dt>1e-6?Math.ceil(dt*96):0
  for(let j=1;j<=count;j++){
   q.lerpVectors(prev,center,j/count)
   sub(dt/count,q,state,t-dt+dt*j/count,rm)
  }
  prev.copy(center)
  side.set(1,0,0)
  for(let i=0;i<=n;i++){
   const f=i/n,z=now[i]
   a.subVectors(now[min(i+1,n)],now[max(0,i-1)]).normalize()
   side.addScaledVector(a,-side.dot(a)).normalize()
   const angle=(rm?0:.576)*sin(3.41*t+5.41*f+index)
   b.copy(side).applyAxisAngle(a,angle)
   tail.set(i,z,b,(.014+.009*f+.002*sin(15*f))*min(1,.52+length*.5))
  }
  tail.done()
 }
 return {sync,obj:tail.obj,free:tail.free,now,ds,reset}
}
export function streamers(parent,sail){
 const {along}=span(sail.key)
 const pieces=tailPins(sail.key).map(([u,w,len],j)=>{
  const anchor=along(u,w,0)
  return ribbon(parent,sail.root,new T.Vector3(...anchor),len,j)
 })
 function free(){for(const f of pieces)f.free()}
 function tick(dt,state,t,rm,visible){for(const f of pieces){f.obj.visible=visible;f.sync(dt,state,t,rm)}}
 return {pieces,tick,free}
}
