import {playWidth as innerWidth,playHeight as innerHeight} from './viewport.js'
import * as T from '../lib/three.module.js'
import {ease,blend} from './atelier.js'
import {loamPockets,spring,onVine,hold,dirty} from './tug.js'
import {plots,plotModel} from './planting.js'
import {noun} from './leaf-print.js'

const {sin,hypot,min,max,PI}=Math
const clamp=T.MathUtils.clamp
import {located} from './crop-book.js'
export const tips={
 mu:'무를 잡고 위로 쑥!',
 baechu:'배추를 잡고 위로 쏙!',
 eggplant:'가지를 아래로 당겨요.',
 cucumber:'오이를 아래로 당겨요.'
}
export const reveal={
 mu:'흙 속에 긴 뿌리가 숨어 있었어요!',
 baechu:'배추 잎이 겹겹이 포개져 있어요.',
 eggplant:'보라색 꽃이 핀 자리에 가지가 열려요.',
 cucumber:'길쭉한 오이에 작은 돌기가 있어요!'
}
// The original picking aperture follows the visible mesh. The empty space
// between sprouts can serve as a finger margin, not a second answer button.
export function picking(env,emit,cue,save){
 const {gardenBed:bed,scene}=env
 const ray=new T.Raycaster(),roots=loamPockets(scene)
 const close={},sites=Object.keys(plots)
 const lift=spring(),pull=spring()
 const landing=new T.Vector3(.018,.773,.937)
 const position=new T.Vector3(),scratch=new T.Vector3()
 const presented={mu:1.052,baechu:1.655,eggplant:1.779,cucumber:1.583}
 let id='mu',mode='field',elapsed=0,pointer=null,viewer,time=0,still=false
 let current=null,tilt=0,turn=0,start=null,spinning=false
 function set(phase,note){
  mode=phase;elapsed=0
  emit(phase,id,note)
 }
 function reset(name=id,note){
  for(const o of Object.values(close))o.visible=false
  for(const k of sites)onVine(bed.live[k],plots[k],time,0,0,!still)
  current=null;roots.reset()
  pointer=null;turn=tilt=0;lift.reset();pull.reset()
  id=plots[name]?name:'mu'
  spinning=false
  set('field',note||tips[id])
 }
 function target(u,v){
  if(!viewer)return ''
  ray.setFromCamera({x:2*u-1,y:1-2*v},viewer)
  const direct=bed.test(ray)
  if(direct)return direct
  let best='',m=Infinity
  for(let k of sites){
   const obj=bed.live[k]
   if(!obj.visible)continue
   const projected=obj.localToWorld(scratch.copy(obj.userData.center)).project(viewer)
   const x=(.5+.5*projected.x-u)*innerWidth,y=(.5-.5*projected.y-v)*innerHeight
   const d=hypot(x,y*.61)
   if(d<max(30,.078*min(innerWidth,innerHeight))&&d<m){best=k;m=d}
  }
  return best
 }
 function ring(){
  const obj=bed.live[id]
  const q=scratch.copy(obj.userData.center)
  q.y+=plots[id].up?.029:.0
  obj.localToWorld(q).project(viewer)
  return {x:(.5+.5*q.x)*innerWidth,y:(.5-.5*q.y)*innerHeight,up:plots[id].up}
 }
 function begin(u,v){
  if(mode==='held'){
   pointer={u,v,turn,tilt}
   spinning=true
  }
  if(mode!=='field')return
  const which=target(u,v)
  if(!which){
   emit('field',id,'채소를 톡 누르거나 손으로 당겨 봐요.')
   return
  }
  if(which!==id)reset(which)
  pointer={u,v,amount:0,lean:0,d:0}
  cue('rub',u)
 }
 function move(u,v){
  if(!pointer)return
  const a=pointer
  const x=(u-a.u)*innerWidth,y=(v-a.v)*innerHeight
  if(mode==='held'){
   turn=a.turn+x*.014
   tilt=clamp(a.tilt+y*.0097,-1.58,1.571)
  }else if(mode==='field'){
   a.d=max(a.d,hypot(x,y))
   const span=clamp(min(innerHeight,innerWidth)*.155,48,107)
   a.lean=clamp(x/(span*1.25),-1,1)
   a.amount=clamp((plots[id].up?-y:y)/span,-.22,1.26)
   const tell=a.amount>=.782
   if(a.ready!==tell&&a.d>7){
    a.ready=tell
    emit('field',id,tell?'이제 손을 놓아 보세요.':tips[id])
   }
  }
 }
 function release(cancelled=false){
  const a=pointer
  pointer=null
  if(mode!=='field'||!a)return
  if(cancelled){emit('field',id,tips[id]);return}
  if(a.d<9){collect(id);return}
  if(a.amount>=.782){
   detach()
  }else{
   const words=plots[id].up?'위로':'아래로'
   emit('field',id,'조금 더 '+words+' 당겨 봐요. 톡 눌러도 돼요.')
  }
 }
 function collect(key){
  if(mode!=='field')return
  reset(key)
  set('tug',tips[id])
  cue('rub',.5)
 }
 // The first close-up has a distinct wipeable skin. Let the destination
 // prepare its shader while we walk, without a pick or any journal event.
 function prepare(key){
  if(!close[key]){
   const o=close[key]=plotModel(key,3)
   o.visible=false
   scene.add(o)
  }
  return close[key]
 }
 function detach(){
  const q=plots[id],obj=bed.live[id]
  const o=prepare(id)
  start={center:obj.localToWorld(obj.userData.center.clone()),rx:obj.rotation.x,ry:obj.rotation.y,rz:obj.rotation.z}
  obj.visible=false
  current=o
  o.visible=true
  o.material.userData.mud.value=dirty(id)
  o.material.userData.wet.value=0
  for(const dot of o.material.userData.rubbed)dot.set(0,-3,0,0)
  hold(o,start.center,q.scale,start.rx,start.ry,start.rz)
  roots.launch(id)
  cue(q.up?'seeds':'flap',q.x+.5)
  save({[located[id]]:1})
  set('pop',q.up?(id==='mu'?'무가 쑥!':'배추가 쏙!'):noun[id]+'가 톡!')
 }
 function preview(){
  const d=plots[id]
  const amount=still?1:mode==='pop'?ease(0,.736,elapsed):1
  const height=d.up?.136:-.059
  const wave=sin(PI*amount)
  position.lerpVectors(start.center,landing,amount)
  position.y+=height*wave
  position.z+=wave*.147
  if(!still&&mode==='held')position.y+=.0087*sin(elapsed*2.607)
  const yaw=turn+(still||spinning?0:sin(elapsed*.928)*.23)
  hold(current,position,blend(d.scale,presented[id],amount),blend(start.rx,tilt+.109,amount),
   blend(start.ry,yaw,amount),blend(start.rz,-.097,amount)-wave*.251)
  return amount
 }
 function update(dt,t,cam,reduced){
  elapsed+=dt;time=t;viewer=cam;still=reduced
  roots.update(dt,still)
  const live=mode==='field'||mode==='tug'
  if(live){
   const auto=mode==='tug'?ease(0,.244,elapsed):null
   const u=lift.to(pointer?.amount||0,dt,33),x=pull.to(pointer?.lean||0,dt,26)
   for(const k of sites){
    onVine(bed.live[k],plots[k],t,k===id?auto??u:0,k===id?x:0,!still)
   }
   if(auto!==null&&(still||elapsed>.252))detach()
  }
  if(mode==='held'||mode==='pop'){
   preview()
   if(mode==='pop'&&(still||elapsed>.753))set('held',reveal[id])
  }
 }
 function leave(){
  pointer=null
  roots.reset()
  return {object:current,id,tilt,turn}
 }
 return {prepare,update,reset,leave,begin,move,release,ring,collect,select:reset,
  get focusDepth(){return mode==='held'?1.197:mode==='pop'?blend(2.13,1.197,ease(0,.713,elapsed)):2.13},
  get dragging(){return !!pointer},
  get id(){return id},get mode(){return mode},get current(){return current}}
}
