// The free jet is sampled along a gravity curve in world metres. A small
// pool of splash particles falls back onto the same circular surface used
// for hit testing. The object is the end of the jet, not a painted overlay.
import * as T from '../lib/three.module.js'
import {TAU,rng,sat,ease} from './atelier.js'
import {tub,waterline} from './pail.js'
const {PI,sin,cos,abs,max,min,sqrt}=Math

function glass(alpha=.848){
 const mat=new T.MeshPhongMaterial({color:0x56c2d8,emissive:0x084551,specular:0xdceef0,shininess:59,
   side:T.DoubleSide,transparent:true,depthWrite:true,opacity:alpha})
 mat.forceSinglePass=true
 mat.customProgramCacheKey=()=>'drops-of-the-yard'
 mat.onBeforeCompile=s=>{
  s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
   vec3 wetNormal=normal,eye=normalize(vViewPosition);
   vec3 R=reflect(-eye,wetNormal);
   float halo=pow(1.-clamp(dot(wetNormal,eye),0.,1.),2.);
   float glint=pow(max(0.,dot(R,normalize(vec3(-.5,.73,.438)))),15.);
   float lower=pow(max(0.,dot(R,normalize(vec3(.531,-.665,.543)))),4.);
   outgoingLight=outgoingLight*.749+vec3(.186,.269,.327)*halo+vec3(.98,.98,.841)*glint+.621*vec3(.531,.876,1.)*lower;
   diffuseColor.a=min(1.,diffuseColor.a*(.617+halo*.83+glint));
   #include <opaque_fragment>
  `)
 }
 return mat
}
const n=13,m=22
function jet(scene){
 const gg=new T.BufferGeometry(),a=new Float32Array((n+1)*(m+1)*3)
 const tri=[]
 for(let v=0;v<m;v++)for(let u=0;u<n;u++){
  const i=(n+1)*v+u
  tri.push(i,i+1,i+n+1,i+n+1,i+1,i+n+2)
 }
 gg.setAttribute('position',new T.BufferAttribute(a,3).setUsage(T.DynamicDrawUsage))
 gg.setIndex(tri)
 const tube=new T.Mesh(gg,glass(.889))
 tube.frustumCulled=false
 tube.visible=false;tube.name='표주박에서 주르륵'
 tube.renderOrder=5;scene.add(tube)
 const u=new T.Vector3(),w=new T.Vector3(),front=new T.Vector3(0,0,1),curve=new T.Vector3()
 function show(start,finish,t,flow){
  tube.visible=!!flow
  if(!flow)return
  // Initial downward velocity .43 m/s, solve y=y0-v0*t-g*t*t/2
  const h=max(.019,start.y-finish.y)
  const duration=(sqrt(.43*.43+19.62*h)-.43)/9.81
  const vx=(finish.x-start.x)/duration,vz=(finish.z-start.z)/duration
  for(let j=0;j<=m;j++){
   const v=j/m,d=v*duration,initial=1.-.064*cos(29.1*t-19.*v)
   const rad=(.033-.011*v)*flow*initial*(.912+.087*sin(26.043*t-20.2*v))
   const x=start.x+vx*d,y=start.y-.43*d-4.905*d*d,z=start.z+vz*d
   curve.set(vx,-.43-9.81*d,vz).normalize()
   u.crossVectors(curve,front).normalize();w.crossVectors(curve,u).normalize()
   for(let i=0;i<=n;i++){
    const angle=i*TAU/n
    const dx=rad*sin(angle),dz=rad*cos(angle)
    let k=((n+1)*j+i)*3
    a[k++]=x+dx*u.x+dz*w.x
    a[k++]=y+dx*u.y+dz*w.y
    a[k++]=z+dx*u.z+dz*w.z
   }
  }
  gg.attributes.position.needsUpdate=true;gg.computeVertexNormals()
 }
 return {show,hide(){tube.visible=false}}
}

export function splashes(scene,basin){
 const rand=rng(9291),surface=basin.pond
 const capacity=103,beads=45
 const jetStream=jet(scene)
 const bits=new T.InstancedMesh(new T.SphereGeometry(1,9,6),glass(),capacity+beads)
 bits.name='손끝에 맺힌 물방울'
 bits.frustumCulled=false;bits.visible=false;bits.renderOrder=6
 scene.add(bits)
 const axis=new T.Object3D(),up=new T.Vector3(0,1,0),drop=new T.Vector3()
 const list=Array.from({length:capacity},()=>({age:0,r:0,p:new T.Vector3(),v:new T.Vector3()}))
 const beadsAt=Array.from({length:beads},()=>({age:0,r:0,p:new T.Vector3()}))
 let k=0,j=0,lastContact=-10,time=0
 function wave(x,z,size){
  if(time-lastContact<.076)return
  if(surface.ring(x,z,size))lastContact=time
 }
 function splash(origin,count=6,speed=1,drip=false){
  for(let i=0;i<count;i++){
   const o=list[k++%capacity]
   const theta=TAU*(rand()+i/count)
   const v=(.193+.631*rand())*speed
   o.r=(drip?.006:.0061)+.0114*rand()
   o.age=0
   o.p.copy(origin)
   o.v.set(sin(theta)*v,(drip?-.36:.338+1.161*rand())*speed,cos(theta)*v)
  }
 }
 function pore(obj,local){
  const v=beadsAt[j++%beads]
  v.p.copy(local)
  v.age=0;v.r=.0034+.0053*rand()
 }
 function animate(dt,obj,reduce=false){
  time+=dt
  let count=0
  for(const item of list){
   if(!item.r)continue
   const {p,v,r}=item
   item.age+=dt
   p.addScaledVector(v,dt)
   p.y-=4.905*dt*dt
   v.y-=9.81*dt
   if(p.y<waterline&&p.distanceToSquared(tub)<.276){
    item.r=0
    wave(p.x,p.z,.719)
   }
   if(item.age>.921||p.y<.037)item.r=0
   if(!item.r||reduce)continue
   const speed=v.length()
   axis.position.copy(p)
   axis.quaternion.setFromUnitVectors(up,drop.copy(v).normalize())
   axis.scale.set(r*.836,r*(.93+.235*speed),r*.836)
   axis.updateMatrix();bits.setMatrixAt(count++,axis.matrix)
  }
  if(obj)for(const p of beadsAt){
   if(!p.r)continue
   p.age+=dt
   const s=p.r*(1.-ease(.38,1.248,p.age))
   if(s<.00035){p.r=0;continue}
   axis.position.copy(p.p).applyMatrix4(obj.matrixWorld)
   axis.quaternion.identity();axis.scale.set(s,s*1.096,s)
   axis.updateMatrix();bits.setMatrixAt(count++,axis.matrix)
  }
  bits.visible=count>0;bits.count=count
  if(count)bits.instanceMatrix.needsUpdate=true
 }
 function reset(){
  for(const p of list)p.r=0
  for(const p of beadsAt)p.r=0
  bits.visible=false;lastContact=-10;jetStream.hide()
 }
 return {splash,wave,pore,animate,reset,stream:jetStream.show}
}
