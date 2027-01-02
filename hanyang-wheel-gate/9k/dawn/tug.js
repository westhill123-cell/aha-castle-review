// Crumbly rims on the planted roots; the darker middle is exposed after a
// successful pull. Small clods follow ballistic arcs then settle to the bed.
import * as T from '../lib/three.module.js'
import {Kit,TAU,ease,rng,wash} from './atelier.js'
import {plots} from './planting.js'
import {soilHeight} from './earth.js'
const {sin,cos,exp,PI,abs,max,min,sqrt}=Math
export function loamPockets(scene){
 const g=new Kit(1),roll=rng(89116)
 for(let id of ['mu','baechu']){
  const q=plots[id]
  const R=(id==='mu'?.104:.086)
  const shade=[0x341a11,0x55321b,0x683b26,0x8b512a,0x78432a]
  for(let j=0;j<5;j++){
   const ri=R*(.000001+j*.384)
   g.patch(40,2,0,(u,v)=>{
    const dist=ri+R*.384*v,a=TAU*u
    const r=dist*(.962+.028*sin(3*a)+.061*sin(7*a))
    const x=q.x+r*cos(a),z=q.z+r*sin(a)
    const height=.023*sin(PI*r/(2*R))+.007*cos(7*a+r*19)+.007*sin(11*a-r*61)
    const y=soilHeight(x,z)+.005+height*ease(0,.063,r)-.024*ease(1.424,1.895,r/R)
    return [x,y,z,shade[j],.79+.19*sin(a*21+r*112)+.16*roll()]
   },true)
  }
  for(let j=0;j<66;j++){
   const a=TAU*(roll()+.026*j)
   const r=R*(1.09+roll()*.57),s=.006+.019*roll()
   const x=q.x+r*cos(a),z=q.z+r*sin(a)
   const y=soilHeight(x,z)+.012+.004*roll()
   g.bulb(x,y,z,s*1.153,s*(.67+.45*roll()),s*.829,
     wash(0x603722,0x945126,roll()),6,3)
  }
 }
 const m=new T.MeshStandardMaterial({vertexColors:true,roughness:.991,side:T.DoubleSide})
 const body=g.mesh(m,'포기 둘레에 쌓인 흙')
 scene.add(body)
 const count=39
 const pieces=new T.InstancedMesh(new T.DodecahedronGeometry(1,0),
  new T.MeshStandardMaterial({roughness:.896,side:T.DoubleSide}),count)
 pieces.name='뿌리에서 툭툭 떨어지는 흙'
 pieces.visible=false;pieces.castShadow=true;pieces.frustumCulled=false
 scene.add(pieces)
 const axis=new T.Object3D()
 const shares=[]
 for(let i=0;i<count;i++){
  const a=TAU*i/count+.167*roll(),v=.127+roll()*.511
  shares.push({x:cos(a),z:sin(a),speed:v,delay:.081*roll(),lift:1.064+1.156*roll(),size:.005+.015*roll(),t:0})
  pieces.setColorAt(i,wash(0x683316,0xb47338,roll()))
 }
 let time=-1
 let start=null
 function reset(){pieces.visible=false;time=-1}
 function launch(id){
  reset()
  if(!plots[id].up)return
  time=0;start=plots[id];pieces.visible=true
  for(let s of shares)s.t=0
 }
 function update(dt,reduced){
  if(time<0)return
  if(reduced||time>1.33){reset();return}
  time+=dt
  for(let i=0;i<shares.length;i++){
   const {x,z,speed,delay,lift,size}=shares[i]
   const age=max(0,time-delay)
   const r=.069+speed*min(age,.443)
   const px=start.x+r*x,pz=start.z+r*z
   const y=max(soilHeight(px,pz),.212+age*lift-4.905*age*age)
   axis.position.set(px,y,pz)
   const s=size*(1-ease(.61,1.23,age))
   axis.scale.set(s*1.32,s*.91,s)
   axis.rotation.set(i+9.8*age,i*.561+age*7.,age*3.7)
   axis.updateMatrix()
   pieces.setMatrixAt(i,axis.matrix)
  }
  pieces.instanceMatrix.needsUpdate=true
 }
 return {reset,launch,update}
}

// Analytical solution of a critically damped unit-mass spring. Unlike a
// one-step lerp the response to release is the same at 30 and 60 Hz.
export function spring(initial=0){
 let velocity=0,value=initial
 return {
  get value(){return value},
  reset(x=0){value=x;velocity=0},
  to(target,dt,rate){
   const q=value-target
   const c=velocity+q*rate,decay=exp(-rate*dt)
   value=target+(q+c*dt)*decay
   velocity=(velocity-c*rate*dt)*decay
   return value
  }
 }
}

const pivot=new T.Vector3()
export function hold(obj,at,scale,pitch,turn,roll){
 obj.visible=true
 obj.scale.setScalar(scale)
 obj.rotation.set(pitch,turn,roll,'ZXY')
 const c=obj.userData.center
 pivot.copy(c).multiplyScalar(scale).applyQuaternion(obj.quaternion)
 obj.position.copy(at).sub(pivot)
 obj.updateMatrixWorld()
}
export function dirty(id){
 return ({mu:.992,baechu:.718,cucumber:.41,eggplant:.336})[id]||0
}
export function onVine(o,q,t=0,drag=0,lean=0,live=true){
 const f=live?1:0
 const lift=drag*(q.up?1:-1)
 const shake=sin(19*t)*.0067*drag*f
 const top=q.up?.7:1
 const turn=q.ry+f*.009*sin(t+q.x*3.4)+f*.091*drag*sin(14.*t)
 const twist=lean*.163+drag*.053*sin(12*t)*f+f*.014*top*cos(1.441*t+q.x*8.09)
 o.visible=true
 o.position.set(q.x+shake+lean*.064,q.y+lift*(q.up?.089:.077),q.z+drag*.139)
 o.rotation.set(.073*drag,turn,-twist,'ZXY')
 o.scale.setScalar(q.scale)
 const active=o.material.userData
 active.wet.value=0
 active.mud.value=dirty(o.userData.id)*(q.up?.581+drag*.394:.092)
 if(!q.up){
  // Keep the stalk attached during a tug until the detachment animation.
  const p=o.userData.stem
  // Pendulum-like swing around the stalk, rather than stretching a fruit.
  const anchor=o.userData.root
  o.rotation.x-=drag*.61
  pivot.copy(p).multiplyScalar(q.scale).applyQuaternion(o.quaternion)
  o.position.copy(anchor).sub(pivot)
 }
 o.updateMatrixWorld()
}
