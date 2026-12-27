// 다솜이 움직임(한양 프로젝트 원본 그대로). 모양은 밖에서 받는다
import * as T from '../lib/three.module.js'

const clamp=(v,lo=0,hi=1)=>Math.max(lo,Math.min(hi,v))
const {sin,cos,PI}=Math
const faces=['.R','.L']
const blinkPulse=(u,peak)=>Math.exp(-Math.pow((u-peak)/.071,2))
export function makeGirl(rig,geo){
 const group=new T.Group(),bones=[],B=Object.create(null)
 group.name='다솜'
 const mat=new T.MeshStandardMaterial({roughness:.73,metalness:0,vertexColors:true,side:T.DoubleSide})
 // A warm bounce on upward-facing skin and fabric in the shade of the awning.
 mat.onBeforeCompile=shader=>{
  shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',
   'outgoingLight += diffuseColor.rgb * vec3(0.195,0.145,0.115);'+
   'outgoingLight += diffuseColor.rgb * 0.115 * pow(1.0 - saturate(dot(normal,normalize(vViewPosition))),3.0);'+
   '\n#include <opaque_fragment>')
 }
 const mesh=new T.SkinnedMesh(geo,mat);mesh.morphTargetInfluences||=[0,0]
 mesh.name='Dasom · 한양 1434'
 mesh.castShadow=mesh.receiveShadow=true
 mesh.frustumCulled=false
 for(const [name,p,q,index] of rig){
  const bone=new T.Bone()
  bone.name=name;bone.position.fromArray(p)
  if(index>=0)bone.position.sub(new T.Vector3().fromArray(rig[index][1]))
  bone.userData.rest=bone.position.clone()
  ;(index<0?mesh:bones[index]).add(bone)
  B[name]=bone;bones.push(bone)
 }
 group.add(mesh)
 mesh.updateMatrixWorld(true);mesh.bind(new T.Skeleton(bones))
 const rest=bone=>bone.userData.rest
 const shadow=new T.Mesh(new T.PlaneGeometry(.742,.646).rotateX(-PI/2),new T.ShaderMaterial({
  transparent:true,depthWrite:false,
  vertexShader:'varying vec2 st; void main(){ st=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
  fragmentShader:'varying vec2 st; void main(){ float v=1.-smoothstep(.05,1.,length(st));gl_FragColor=vec4(.14,.056,.045,.43*v*v); }'
 }))
 shadow.name='버선 아래 그늘';shadow.position.y=.004;group.add(shadow)
 function update(t,opts={}){
  const hold=clamp(opts.hold||0)
  const walk=clamp(opts.walk||0),wave=clamp(opts.wave||0)*(1-hold),talk=clamp(opts.talk||0),happy=clamp(opts.happy||0)
  const lx=clamp(opts.lookX||0,-1,1),ly=clamp(opts.lookY||0,-1,1)
  const a=opts.phase??t*8.4,swing=cos(a)*walk,bob=sin(a)*walk
  const b=sin(t*2.86),u=((t%8.84)+8.84)%8.84
  const blink=clamp(blinkPulse(u,2.46)+blinkPulse(u,5.88)+.9*blinkPulse(u,6.13)+blinkPulse(u,8.23))
  const waveTime=t*6.63+.13*sin(t*2.2)
  const height=.539+.0012*b-.018*walk*cos(a)**2
  B.pelvis.position.y=height
  B.pelvis.rotation.y=-.053*swing
  B.chest.rotation.set(.022+.08*walk-.024*talk+.014*b,.093*lx+.153*swing-.095*wave,.013*sin(t*2.04)-.033*bob-.038*wave)
  B.head.rotation.set(-.195*ly-.028+.022*sin(t*2.28)+.033*talk+.022*happy,.306*lx-.055*swing+.036*sin(1.15*t)+.074*wave,.018*sin(1.83*t)-.057*happy+.031*wave)
  B.head.position.y=rest(B.head).y+.0025*b-.003*talk
  mesh.morphTargetInfluences[0]=talk
  mesh.morphTargetInfluences[1]=happy
  B.skirt.rotation.set(-.022-.025*walk+.012*walk*cos(a*2-.9),.057*swing,-.03*bob)
  B.knot.rotation.set(-.023-.038*walk-.046*talk,.043*sin(t*2.75),.019*sin(t*2.7)+.113*walk*sin(a-.48))
  B.braid.rotation.set(.029+.074*walk+.062*sin(a*2-.71)*walk+.081*ly,-.19*lx,.064*wave+.073*walk*sin(a-.62))
  B['braid.tip'].rotation.set(.013+.095*walk+.06*walk*sin(a*2-1.1),.18*lx,.051*sin(2.68*t)+.148*walk*sin(a-1.23))
  B.ribbon.rotation.set(.022+.154*walk+.107*walk*sin(a*2-1.7),.079*cos(1.89*t),.078*sin(2.23*t)+.135*walk*sin(a-1.51))
  for(let side=0;side<2;side++){
   const k=faces[side],s=side?1:-1
   const lid=B['lid'+k],eye=B['iris'+k],brow=B['brow'+k]
   lid.scale.y=Math.max(.003,1-1.11*blink)*(1-.082*happy)
   const shut=B['shut'+k]
   if(shut)shut.scale.setScalar(Math.max(.0001,clamp((blink-.44)*2.12)))
   eye.position.copy(rest(eye))
   eye.position.x+=.0056*lx+.0008*sin(t*1.89)
   eye.position.z-=.0022*s*lx
   eye.position.y+=.0039*ly
   brow.position.y=rest(brow).y+.006*talk+.0032*happy-.0029*blink+.0019*s*sin(t*1.69)
   brow.rotation.z=-s*(.053*happy-.072*talk)
   // Lift from the shoulder, then the elbow. The palm follows the sleeve.
   const high=side?wave:0,free=1-high
   const offer=side?0:.23*wave+.16*talk
   B['shoulder'+k].rotation.z=s*high*(.213+.023*sin(waveTime-.6))
   B['arm'+k].rotation.set(-.123+free*(s*.376*swing-.32*offer)-.13*high,.057*s,
    s*(.047+.028*b+high*(1.154+.086*sin(waveTime))+.16*offer))
   B['sleeve'+k].rotation.set(-.188-.046*cos(t*2.14+s)-.79*offer-.11*free*walk-.074*high,-.043*s,
    s*(.013+high*(1.051+.255*sin(waveTime-.53))-.34*offer))
   B['hand'+k].rotation.set(-.041+.067*high,-s*.15*free,
    s*(-.035+high*(.289+.094*sin(waveTime-.79))))
   if(hold){
    const mixPose=(joint,x,y,z)=>{
     const r=joint.rotation
     r.set(r.x+(x-r.x)*hold,r.y+(y-r.y)*hold,r.z+(z-r.z)*hold)
    }
    mixPose(B['shoulder'+k],0,0,.035*s)
    mixPose(B['arm'+k],-.44-.039*b,0,-.26*s)
    mixPose(B['sleeve'+k],-1.371+.014*b,-.317*s,-.44*s)
    mixPose(B['hand'+k],.161,-.043*s,.069*s)
   }
   // Equal-length leg chain. In stance, keep the sole at the ground plane.
   const U=((a/(PI*2)+(side?0:.5))%1+1)%1,v=clamp(2*U-1)
   const dz=(U<.5?.5-2*U:v*v*(3-2*v)-.5)*.235*walk
   const rise=.081*sin(PI*v)**2*walk
   const dy=height-.01-.079-rise
   const l=Math.hypot(dz,dy),bend=2*Math.acos(clamp(l/.45753))
   const hip=-Math.atan2(dz,dy)-bend*.5+.048
   B['thigh'+k].rotation.x=hip
   B['calf'+k].rotation.x=bend-.096
   B['foot'+k].rotation.x=-hip-bend+.096+.092*sin(PI*v)*walk
  }
 }
 const temp=new T.Vector3(),palm=new T.Vector3()
 function fruitPoint(out){
  out.set(0,0,0)
  for(let side=0;side<2;side++){
   const hand=B['hand'+faces[side]]
   hand.updateWorldMatrix(true,false)
   out.add(palm.set((side?1:-1)*.001,-.072,.005).applyMatrix4(hand.matrixWorld))
  }
  out.multiplyScalar(.5)
  const m=group.matrixWorld.elements
  return out.addScaledVector(temp.set(m[4],m[5],m[6]),.109)
 }
 update(0)
 return {group,update,fruitPoint,mesh,bones:B}
}
