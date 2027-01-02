import {playWidth as innerWidth,playHeight as innerHeight} from './viewport.js'
import * as T from '../lib/three.module.js'
import {sat,ease,blend} from './atelier.js'
import {spring,dirty,hold} from './tug.js'
import {washBasin,tub,waterline,rinseView} from './pail.js'
import {splashes} from './splash.js'
import {fieldView} from './garden-world.js'

const {sin,cos,abs,min,max,PI,hypot}=Math
const clamp=T.MathUtils.clamp
export const rinsed={mu:'rinseMu',baechu:'rinseCabbage',eggplant:'rinseEgg',cucumber:'rinseCucumber'}
const titles={mu:'흙을 씻으니 무가 하얘졌어요.',baechu:'배추가 말끔해졌어요. 잎 사이도 볼까요?',
 eggplant:'보랏빛 껍질이 반짝여요!',cucumber:'오돌토돌한 오이가 반짝여요!'}
export function mixPose(first,last,t){
 return {eye:first.eye.map((x,i)=>blend(x,last.eye[i],t)),at:first.at.map((x,i)=>blend(x,last.at[i],t)),
  width:blend(first.width,last.width,t),height:blend(first.height,last.height,t)}
}

export function rinsing(env,emit,cue,save){
 const basin=washBasin(env),waves=basin.pond
 const drops=splashes(env.scene,basin)
 const ray=new T.Raycaster(),plane=new T.Plane(),pt=new T.Vector3()
 const from=new T.Vector3(),here=new T.Vector3(),present=new T.Vector3(tub.x+.021,.638,tub.z+.069)
 const ahead=new T.Vector3(),scratch=new T.Vector3(),flowAt=new T.Vector3()
 const sway=spring(),press=spring(),suds=spring()
 let id,object,active=false,pointer=null,n=0,wet=0,done=false
 let start,age,cam,time,still=false,k=-100,pourStart=-100,cleanAt=-10
 let height=.5,tilt=0,turn=0,lastTap=-1
 function status(name,line){emit(name,id,line)}
 function reset(){
  active=false;done=false;pointer=null;object=null
  waves.reset();drops.reset()
  basin.pose(0,0,0,true)
  lastTap=-1;n=wet=0
  for(const q of [sway,press,suds])q.reset(0)
 }
 function inReach(view,u,v){
  if(!view||u<.58)return null
  ray.setFromCamera({x:2*u-1,y:1-2*v},view)
  const hit=ray.intersectObjects([basin.spoon,waves.mesh],false)[0]
  if(!hit)return null
  const a=hit.point.clone().sub(tub)
  a.y=0
  if(a.lengthSq()>.395*.395)a.setLength(.395)
  return a.add(tub).setY(waterline+.009)
 }
 function disturb(at){
  waves.ring(at.x,at.z,1.02)
  drops.splash(at,11,1.258)
  cue('water',.76)
 }
 function idle(dt,t,still){
  waves.tick(still?.024:t)
  basin.pose(0,t,0,still)
  drops.animate(dt,null,still)
 }
 function begin(picked){
  reset()
  age=0;time=0;k=-100;cleanAt=pourStart=-100
  active=true;id=picked.id;object=picked.object
  tilt=turn=0
  const box=object.geometry.boundingBox
  object.localToWorld(from.copy(object.userData.center))
  height=box.max.y-box.min.y
  start={scale:object.scale.x,pitch:object.rotation.x,turn:object.rotation.y,roll:object.rotation.z}
  // Normalize a large spin from hand inspection before interpolating.
  start.turn=Math.atan2(sin(start.turn),cos(start.turn))
  status('arrive','물통에서 씻어 볼까요?')
 }
 const ready=()=>active&&age>=.82
 const pouring=()=>time-pourStart<1.88
 function refresh(){
  const data=object.material.userData
  const pass=suds.value
  data.mud.value=dirty(id)*(1.-pass*pass*.839-pass*.161)
  data.wet.value=pass
 }
 function advance(d){
  wet=sat(wet+d)
  if(!done&&wet>=.999){
   done=true;cleanAt=time
   save({[rinsed[id]]:1})
   cue('water',.539)
   pointer=null
   status('clean',titles[id])
  }
 }
 function pour(){
  if(!ready()||pouring()||done)return
  pointer=null
  pourStart=time
  cue('wood',.322)
  status('pour','표주박에서 물이 주르륵!')
 }
 function detect(u,v){
  if(!cam)return null
  ray.setFromCamera({x:u*2-1,y:1-v*2},cam)
  const fruit=ray.intersectObject(object,false)[0]
  if(fruit)return {type:'veg',at:fruit.point}
  if(!done){
   const scoop=ray.intersectObject(basin.spoon,false)[0]
   if(scoop)return {type:'spoon',at:scoop.point}
  }
  // A margin of about a fingertip is allowed beside the silhouette.
  // The actual nearest point on the model receives the cleaning spot.
  cam.getWorldDirection(ahead)
  plane.setFromNormalAndCoplanarPoint(ahead,here)
  const aim=ray.ray.intersectPlane(plane,pt)
  if(aim){
   object.worldToLocal(aim)
   const attr=object.geometry.attributes.position
   let best=Infinity,near=0
   const local=object.worldToLocal(ahead.copy(cam.position))
   for(let i=0;i<attr.count;i+=4){
    scratch.fromBufferAttribute(attr,i)
    const d=scratch.distanceToSquared(aim)+.002*scratch.distanceToSquared(local)
    if(d<best){best=d;near=i}
   }
   const mid=object.localToWorld(scratch.fromBufferAttribute(attr,near))
   const point=pt.copy(mid).project(cam)
   const distance=hypot((.5+.5*point.x-u)*innerWidth,(.5-.5*point.y-v)*innerHeight)
   if(distance<max(26,min(innerHeight,innerWidth)*.055))return {type:'veg',at:mid.clone()}
  }
  const wave=ray.intersectObject(waves.mesh,false)[0]
  return wave?{type:'water',at:wave.point}:null
 }
 function trace(u,v,hit,first=false){
  if(!hit||!pointer)return
  const x=hit.at.x,z=hit.at.z
  if(hit.type==='water'){
   waves.ring(x,z,.657)
   if(time-lastTap>.079){drops.splash(hit.at,5,.66);lastTap=time}
   cue('water',u)
   return
  }
  if(hit.type!=='veg')return
  if(done)return
  const {u:oldU,v:oldV}=pointer
  const distance=hypot((u-oldU)*innerWidth,(v-oldV)*innerHeight)
  const scale=clamp(min(innerWidth,innerHeight)*.447,131,329)
  const local=object.worldToLocal(pt.copy(hit.at))
  const data=object.material.userData
  const last=data.rubbed[(n+data.rubbed.length-1)%data.rubbed.length]
  const step=first||hypot(local.x-last.x,local.y-last.y,local.z-last.z)>.019
  if(step){
   data.rubbed[n++%data.rubbed.length].set(local.x,local.y,local.z,height*.211)
   drops.pore(object,local)
  }
  if(time-lastTap>.07||first){
   cue('water',u)
   drops.splash(hit.at,first?10:4,first?.883:.62)
   drops.wave(x,z,.762)
   lastTap=time
  }
  if(first||distance>0)advance(first?.205:min(.165,distance/scale))
  if(pointer){pointer.u=u;pointer.v=v}
 }
 function tap(u,v){
  if(!ready()||pouring())return
  const hit=detect(u,v)
  if(hit?.type==='spoon'){pour();return}
  if(done){
   if(hit?.type==='water')waves.ring(hit.at.x,hit.at.z,.84)
   pointer={u,v,turn,tilt}
   return
  }
  if(!hit)return
  pointer={u,v,a:u,b:v}
  if(hit.type==='water'){status('wash','물에서 채소 쪽으로 쓱 밀어 보세요.')}
  trace(u,v,hit,true)
 }
 function move(u,v){
  if(!pointer||!ready()||pouring())return
  if(done){
   turn=pointer.turn+(u-pointer.u)*innerWidth*.016
   tilt=clamp(pointer.tilt+(v-pointer.v)*innerHeight*.011,-1.16,1.07)
   return
  }
  const hit=detect(u,v)
  trace(u,v,hit)
 }
 function release(){
  if(pointer&&!done&&wet>.021&&wet<1){
   status('wash',wet>.68?'이제 조금만 더 씻어요!':'흙이 묻은 곳을 쓱쓱 문질러요.')
  }
  pointer=null
 }

 function drip(power){
  const target=pt.copy(object.userData.center)
  target.y-=height*.416
  target.x+=.036*sin(time*31.)
  target.z+=.031*cos(time*15.)
  object.localToWorld(target)
  drops.splash(target,1,power,true)
 }
 function runPour(dt){
  const a=time-pourStart
  const fly=ease(0,.688,a)*(1.-ease(1.226,1.842,a))
  const empty=ease(.511,1.313,a)*(1.-ease(1.581,1.86,a))
  const flow=ease(.524,.686,a)*(1.-ease(1.167,1.381,a))
  const spout=basin.pose(still?Number(a>.46&&a<1.454):fly,time,empty,still)
  if(flow>.003){
   // First intersection from above gives the precise landing point on
   // the rotated specimen. It is reused for glints and contact spray.
   const y0=object.userData.center.y+.128*height
   const aim=flowAt.set(0,y0,.014).applyMatrix4(object.matrixWorld)
   aim.y=Math.min(.781,aim.y)
   ray.ray.origin.copy(spout)
   ray.ray.direction.subVectors(aim,spout).normalize()
   const impact=ray.intersectObject(object,false)[0]
   if(impact)flowAt.copy(impact.point)
   flowAt.y=Math.min(spout.y-.047,flowAt.y)
   drops.stream(spout,flowAt,still?.261:time,flow)
   cue('water',.455)
   if(time-k>.039){
    if(impact)drops.pore(object,object.worldToLocal(scratch.copy(flowAt)))
    drops.splash(flowAt,4,.71)
    drops.wave(flowAt.x,flowAt.z,.938)
    drip(.93);k=time
   }
   // Integrate by time, independent of pointer event frequency.
   const score=ease(.593,1.258,a)
   if(wet<score)advance(score-wet)
  }else drops.stream(spout,here,time,0)
  if(a>1.37&&a<1.812&&!done)advance(1)
 }
 function update(dt,t,view,reduced){
  const before=ready()
  time+=dt;age+=dt;cam=view;still=reduced
  if(still)age=max(age,.891)
  if(!before&&ready())status('wash','채소를 문지르거나 물을 부어 보세요.')
  waves.tick(still?.024:time)
  const focus=ease(0,.81,age)
  const shifted=pointer&&!done
  const pitch=press.to(shifted?clamp((pointer.v-pointer.b)*2.87,-.311,.411):0,dt,15)
  const yaw=sway.to(shifted?clamp((pointer.u-pointer.a)*3.73,-1.12,1.12):0,dt,17)
  const lift=done?(still?1:ease(.017,.507,time-cleanAt)):0
  const noise=still?0:sin(time*2.017)*.0041
  const size=({mu:.925,baechu:1.422,cucumber:1.211,eggplant:1.398})[id]
  const add=sin(focus*PI)
  here.lerpVectors(from,present,focus)
  here.y+=noise+.089*add+.038*lift-(shifted?.012:0)
  here.z+=.036*add+.108*lift
  const roll=({mu:-.629,baechu:-.47,eggplant:-.792,cucumber:-.928})[id]
  hold(object,here,blend(start.scale,size,focus),
    blend(start.pitch,.24+pitch+tilt,focus),
    blend(start.turn,.174+yaw+turn,focus),
    blend(start.roll,roll+.308*lift,focus))
  runPour(dt)
  suds.to(wet,dt,25)
  refresh()
  if(wet>.079&&!done&&time-k>.118){drip(.879);k=time}
  drops.animate(dt,object,still)
  return mixPose(fieldView,rinseView,focus)
 }
 function leave(){
  const result={object,id}
  reset();return result
 }
 return {begin,reset,update,leave,release,tap,move,pour,basin,inReach,disturb,idle,
  get wet(){return wet},get current(){return object},get completed(){return done},
  get pouring(){return pouring()},
  get depth(){return blend(1.19,1.589,ease(0,.82,age))}}
}
