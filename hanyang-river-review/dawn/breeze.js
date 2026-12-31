import {playWidth as innerWidth,playHeight as innerHeight} from './viewport.js'
// Look from beside the sail, from the line's eyelet, or from the reel.
// This uses the same town, people, gate, sky, time and shaded ground.
import * as T from '../lib/three.module.js'
import {Kit,rng,sat} from './atelier.js'
import {block,W,post} from './cedar.js'
import {makeKite,tow,spool} from './bamboo.js'
import {cord,streamers} from './silks.js'
import {windLab,yardZ,reelHeight,reelScale,reelRadius} from './flight.js'
import {frame} from './garden-world.js'

const {sin,cos,hypot,max,min,atan2,exp,PI}=Math
const V=()=>new T.Vector3()
const cedar=0x8a331b,dark=0x4a281a,gold=0xe49e39
const clamp=(x,a,b)=>max(a,min(x,b))
function winder(group,mat){
 const posts=new Kit(),turn=new Kit(),kit=new Kit()
 for(let s of [-1,1]){
  const x=s*.749
  block(posts,x,.046,.052,.214,.093,.611,0x79634d,W.granite,.015)
  block(posts,x,.453,.057,.105,.91,.11,cedar,W.cedar,.009)
  block(posts,x,.821,.054,.131,.065,.131,0x34445a,W.iron,.004)
  block(posts,x,.204,.058,.155,.021,.137,0xf0aa44,W.gilt,.004)
 }
 for(const y of [.431,.715])block(posts,0,y,.074,1.516,.102,.116,cedar,W.cedar,.021)
 posts.at([0,.91,.082],[0,0,PI/2],1,()=>post(posts,0,-.868,0,.022,1.736,dark,W.iron,12))
 for(let j=0;j<11;j++){
  const x=(j-5)*.12
  posts.patch(5,5,6,(u,v)=>[x+.122*(u-.5),.181+.514*v+.066*(1.-v)*Math.abs(1.-2*u),
   -.002+.014*sin(7*u)+.012*cos(9*v),[0xad2314,0xf1be59,0x176e74,0x244276][j%4],.89+.094*sin(u*6)])
  posts.at([x,.543,-.041],[0,0,.785],1,()=>{
   block(posts,0,0,0,.08,.08,.008,0xffe6b6,W.hanji)
   block(posts,0,0,-.005,.057,.057,.008,j%2?0x3c817a:0xd23120)
  })
 }
 const body=posts.mesh(mat,'바람마당의 얼레 받침')
 body.position.z=yardZ;group.add(body)
 turn.at([0,0,0],[],reelScale,()=>spool(turn))
 block(turn,.173,.048,0,.036,.121,.029,0x822018,1)
 turn.at([.179,.103,.005],[0,0,-PI/2],1,()=>post(turn,0,0,0,.016,.084,gold,1,9))
 const moving=turn.mesh(mat,'실이 감기는 팔모얼레')
 for(const s of [-1,1])kit.strand([[s*.205,.005,.023],[s*.204,.119,.024],[s*.083,.189,-.024],[s*.021,.213,-.082]],.013,0x65311e,8,8,W.iron)
 kit.at([0,.228,-.082],[PI/2],1,()=>kit.hoop(0,0,0,.029,.029,.008,gold,17,6,W.gilt))
 // Tangent on the paying-out side, up through the brass eyelet.
 const y=.228,z=-.082,dd=y*y+z*z
 const q=reelRadius*reelRadius/dd,k=Math.sqrt(q*(1-q))
 const ty=y*q-z*k,tz=z*q+y*k
 kit.strand([[0,ty,tz],[0,(ty+y)/2,(tz+z)/2],[0,y,z]],.0037,0xffdb70,7,3,W.hanji)
 const slider=kit.mesh(mat,'실을 한데 모으는 구멍')
 group.add(moving,slider)
 function update(s){
  moving.position.set(s.x0,reelHeight-.228,yardZ+.082)
  moving.rotation.x=-s.rolled
  slider.position.copy(moving.position)
 }
 return {body,moving,slider,update}
}

function windLeaves(group){
 const g=new Kit(),r=rng(23413)
 // Two halves and a crease rather than billboards.
 g.patch(2,8,0,(u,v)=>[(u-.5)*.072*max(.005,sin(PI*v)),.011*cos(2*PI*u)+.007*cos(4*v),(v-.5)*.111,0xffffff])
 g.strand([[0,0,-.082],[0,-.009,-.011],[0,-.007,.046]],.0017,0xcc7614,4,6)
 const N=73
 const mat=new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true,emissive:0x6c3211})
 const obj=new T.InstancedMesh(g.geometry(),mat,N)
 const flow=[],leaf=new T.Object3D()
 for(let i=0;i<N;i++){
  flow.push({side:(r()-.5)*9.71,y:.039+r()**2*10.65,s:r()*19,rate:.62+r()*.548,k:r()*PI*3})
  obj.setColorAt(i,new T.Color([0xf9b30e,0xef4715,0xf49622,0xce350e,0xeddb32][i%5]))
 }
 obj.name='바람에 날리는 나뭇잎'
 obj.frustumCulled=false
 group.add(obj)
 function tick(t,dt,state,rm,cam){
  const a=sat(state.air/4.)
  obj.visible=!rm&&a>.04
  if(!obj.visible)return
  for(let i=0;i<N;i++){
   const w=flow[i]
   const f=t*2.46+w.k
   w.s=(w.s+dt*state.air*w.rate)%19
   const x=w.side+.281*sin(1.346*f)+state.cross*.314
   const y=.05+w.y+.115*sin(1.72*f)+.213*cos(f*.83)
   leaf.position.set(x,max(.064,y),yardZ+4.39-w.s)
   leaf.rotation.set(f,4.144*t+w.k,w.s*1.72+w.k)
   leaf.scale.setScalar(a*min(.87,w.s*.49,(19-w.s)*.43)*sat((leaf.position.distanceTo(cam.position)-.793)/1.143))
   leaf.updateMatrix();obj.setMatrixAt(i,leaf.matrix)
  }
  obj.instanceMatrix.needsUpdate=true
 }
 return {tick}
}
function aim(eye,at,w,h,cam,rect){
 frame(cam,{eye:eye.toArray(),at:at.toArray(),width:w,height:h},rect)
}
export function playground(walk){
 const group=new T.Group(),mat=walk.ward.beams
 group.name='팔각정의 바람 놀이'
 group.visible=false;walk.scene.add(group)
 const winch=winder(group,mat),string=cord(group),leaves=windLeaves(group)
 const knot=V(),tip=V(),offset=V(),apex=V()
 const eye=V(),at=V(),direction=V(),center=V()
 let kite=null,loose=null,session=null,warm=false
 let spin=0,dip=0,mode='follow'
 let projection={length:0,x:0,y:0}
 function clear(){
  if(loose)loose.free()
  if(kite)kite.dispose()
  kite=null;loose=null;warm=false
  group.visible=false
 }
 function start(key,proof){
  clear()
  session=windLab(key)
  mode='follow';spin=dip=0
  group.visible=true
  kite=makeKite(key,mat,{line:true,detail:true,proof})
  group.add(kite.root)
  loose=streamers(group,kite)
  knot.fromArray(tow(key).knot)
 }
 function camera(cam,dt,rect,rm){
  const p=session.state
  const reaction=(!warm||rm)?1:1.-exp(-dt*6.83)
  const elevation=atan2(apex.y-1.28,hypot(apex.x,p.s))
  const horiz=atan2(apex.x,p.s+.41)
  const pitch=clamp(elevation*.735-.05,-.243,.728)-.596*p.rest
  const yaw=horiz*.733-.119
  const dist=2.59+sat((p.length-2)/7)*.51
  if(mode==='follow'){
    spin+=reaction*(yaw-spin)
    dip+=reaction*(pitch-dip)
    direction.set(sin(spin)*cos(dip),sin(dip),-cos(spin)*cos(dip))
    if(!warm)center.copy(apex)
    else center.lerp(apex,rm?1:1-exp(-dt*6.44))
    // Never let a gust fling the subject outside the safe camera window.
    offset.subVectors(center,apex).clampLength(0,.391)
    center.copy(apex).add(offset)
    eye.copy(center).addScaledVector(direction,-dist)
    eye.y=max(.889,eye.y)
    at.copy(center);at.y-=.132
    at.x-=.137*clamp(p.x,-1,1)
    aim(eye,at,1.873,2.063,cam,rect)
  }else if(mode==='aloft'){
    const easeHeight=sat((p.y-2.4)/5.)
    eye.copy(tip);eye.z+=.054
    at.set(.115*p.x,4.218+.982*easeHeight,-12.773)
    const dist=eye.distanceTo(at)
    aim(eye,at,.88*dist,.744*dist,cam,rect)
  }else{
    // The observer is to the left of the reel. Fit both tips even when
    // the line is short and nearly vertical.
    const hi=sat((p.y-1.64)/6.8)
    eye.set(-1.53,1.18+hi*.311,yardZ+2.48)
    at.set(apex.x*.286,1.+(apex.y-1.)*.288,yardZ-p.s*.288)
    const dist=eye.distanceTo(at)
    aim(eye,at,dist*(.834+.249*hi),dist*(.812+.528*hi),cam,rect)
  }
  cam.userData.looking=true;cam.userData.flying=true
  warm=true
 }
 function setView(name){mode=name;warm=false}
 function tick(dt,t,cam,rect,rm){
  const state=session.advance(dt)
  const body=kite.root
  tip.set(state.x,state.y,yardZ-state.s)
  body.rotation.set(state.pitch,state.yaw,state.bank,'YXZ')
  apex.copy(tip).sub(offset.copy(knot).applyQuaternion(body.quaternion))
  body.position.copy(apex);body.updateMatrixWorld(true)
  camera(cam,dt,rect,rm)
  winch.update(state)
  winch.body.visible=winch.moving.visible=winch.slider.visible=mode!=='follow'
  body.visible=mode!=='aloft'
  string.obj.visible=mode!=='aloft'
  const length=string.sync(state,cam)
  loose.tick(dt,state,t,rm,mode!=='aloft')
  leaves.tick(t,dt,state,rm,cam)
  const screen=at.copy(apex).project(cam)
  projection={length,x:(screen.x*.5+.5)*innerWidth,y:(.5-screen.y*.5)*innerHeight,depth:screen.z}
  return state
 }
 return {group,start,clear,tick,setView,
  get bolt(){return kite},get pose(){return projection},get tail(){return loose},
  get range(){return eye.distanceTo(apex)},get session(){return session},get mode(){return mode}}
}
