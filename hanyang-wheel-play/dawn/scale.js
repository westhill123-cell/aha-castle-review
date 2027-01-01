import {playWidth as innerWidth,playHeight as innerHeight} from './viewport.js'
import * as T from '../lib/three.module.js'
import {ease,sat,blend} from './atelier.js'
import {fieldView,frame} from './garden-world.js'
import {mixPose} from './rinse.js'
import {rinseView} from './pail.js'
import {controls} from './shelf.js'
import {dressing,scalePose,placesForFood} from './dishes.js'
import {beamToy,grams,capacity,weightG} from './arms.js'
import {sampleCode,sampleOf} from './even.js'
import {noun} from './leaf-print.js'

const {PI,min,max,abs,exp,cos,sin,hypot}=Math
const temp=new T.Vector3()
const height=hypot(...scalePose.eye.map((x,i)=>x-scalePose.at[i]))
const side=['왼쪽','오른쪽']
const caps='이 접시는 가득 찼어요. 빼기 표시를 눌러 봐요.'
const note='채소를 골라 접시에 올려 볼까요?'
const display=n=>n.toLocaleString('ko-KR')+' g'
const msg=(i,k)=>side[i]+' 접시에 '+noun[k]+'를 올려요.'

export function scales(env,put,cue,save,restart){
 const model=dressing(env)
 const {pans,rack}=model
 const physics=beamToy(),lists=[[],[]],outgoing=[]
 const fromScreen=new T.Raycaster(),flat=new T.Plane(),aim=new T.Vector3()
 const point=new T.Vector3(),forward=new T.Vector3()
 let active=false,chosen='mu',elapsed=0,initial=fieldView,arrive=.861
 let cam,still=false,success=-10,now=0,hover=-1,carry=null,pointer=null
 let priorLine='',latest='',holdUntil=0,wasEqual=false,cameraDepth=height
 let before='plot'
 const arrays=()=>lists.map(list=>list.map(a=>a.kind))
 const waiting=()=>lists.some(list=>list.some(a=>a.flight))
 const ready=()=>active&&elapsed>=arrive-.007
 const control=controls({
  leave(){if(active){cue('wood',.396);restart(chosen)}},
  ready,add,choose,lift,drag,drop,undo,clear,compare,
  get state(){return {chosen,masses:physics.masses,length:lists.map(x=>x.length),
   countInAir:+waiting(),carry:!!carry}}
 })
 function tell(text,span=0){
  if(priorLine!==chosen+text){priorLine=chosen+text;put('weigh',chosen,text)}
  holdUntil=now+span
 }
 function reset(){
  for(const list of lists){
   for(const p of list)p.mesh.removeFromParent()
   list.length=0
  }
  for(const p of outgoing)p.mesh.removeFromParent()
  outgoing.length=0
  carry?.mesh.removeFromParent()
  carry=pointer=null;hover=-1
  active=false;priorLine='';physics.reset()
  control.open(false)
  model.pose(physics)
 }
 function begin(id,from='plot',picked=null,previous=null){
  reset()
  active=true;chosen=id
  initial=from==='basin'?rinseView:fieldView
  arrive=from==='basin'?1.343:.884
  now=elapsed=0;before=from;latest='';wasEqual=false
  success=-10
  if(picked){
   const obj=picked.object
   const from=obj.localToWorld(obj.userData.center.clone())
   obj.visible=false
   queue(0,chosen,from,false,arrive+.212,true)
   tell(side[0]+'에 '+noun[chosen]+'를 먼저 올려 봐요.',arrive+.515)
  }else if(previous){
   const stacks=sampleOf(previous)
   if(stacks){
    stacks.forEach((list,i)=>list.forEach(kind=>queue(i,kind,null,false,0)))
    physics.load(...stacks.map(grams))
    physics.tick(.01,true)
    latest=previous;wasEqual=true
    success=0
    tell('내가 맞춘 두 접시예요. 하나를 더 얹어 볼까요?',2.66)
   }
  }else tell(note)
  control.open(true)
  control.transit(true)
 }
 function choose(id){
  if(!ready()||!Object.hasOwn(weightG,id)||carry||pointer)return false
  chosen=id;cue('wood',.483)
  const quantity=control.digits?' · '+display(weightG[id]):''
  tell(noun[id]+quantity+'  어느 쪽에 올려 볼까요?',2.76)
  control.refresh()
  return true
 }
 function compare(values){
  cue('wood',.515)
  tell(values?'이 놀이에서 정한 무게예요. g은 그램이에요.':'어느 쪽이 내려가는지 살펴봐요.',3.42)
 }
 function updateLoads(fall=0){
  const current=lists.map(list=>grams(list.filter(item=>!item.flight).map(a=>a.kind)))
  physics.load(current[0],current[1],fall)
  control.refresh()
 }
 function selectSlot(i,j){
  const {x,z}=placesForFood[j]
  const pitch=j===0?-.204:-.093
  const roll=j===0?(i?.088:-.092):x*.367
  return {x,z,y:.032,turn:(i?-.256:.544)+.671*j,roll,pitch}
 }
 function onPlate(item,i,j,snap=false,dt=.016){
  const pos=selectSlot(i,j)
  const m=item.mesh
  if(m.parent!==pans[i].holder)pans[i].holder.add(m)
  const t=snap?1:1-exp(-17*dt)
  const tilt=blend(m.rotation.z,pos.roll,t)
  const yaw=blend(m.rotation.y,pos.turn,t)
  m.position.lerp(point.set(pos.x,pos.y,pos.z),t)
  m.scale.setScalar(1.)
  const age=now-item.born
  const rock=still||age>.83?0:exp(-age*6.46)*.114*sin(age*21.)
  m.rotation.set(pos.pitch+rock,yaw,tilt+rock*.749,'ZXY')
 }
 function newItem(kind){
  return {mesh:model.stock(kind),kind,flight:null,born:now}
 }
 function queue(i,kind,origin,dim=true,duration=.342,early=false,existing=null,returning=false){
  const list=lists[i]
  const item=existing||newItem(kind)
  list.push(item)
  if(origin&&duration>0){
   const m=item.mesh
   rack.add(m)
   const start=origin.clone()
   if(early)start.y-=.5*m.userData.height
   rack.worldToLocal(start)
   item.flight={start,begin:now,duration,dim,early}
   m.position.copy(start)
  }else{
   item.flight=null
   onPlate(item,i,list.length-1,true)
  }
  if(!returning){latest='';wasEqual=false;success=-10}
  return item
 }
 function launchAt(x,y){
  fromScreen.setFromCamera({x:2*x/innerWidth-1,y:1-2*y/innerHeight},cam)
  const p=rack.localToWorld(aim.set(0,.773,.475))
  flat.setFromNormalAndCoplanarPoint(cam.getWorldDirection(forward),p)
  const d=fromScreen.ray.intersectPlane(flat,temp)
  return (d||p).clone()
 }
 function add(i){
  if(!ready()||carry||pointer)return
  if(lists[i].length>=capacity){tell(caps,2.47);cue('rub',i);return}
  const a=control.seed(chosen)
  const from=launchAt(a.x+a.w*.5,a.y+a.h*.21)
  queue(i,chosen,from)
  cue('wing',i)
  tell(msg(i,chosen),.631)
  control.refresh()
 }
 function lift(id,x,y,prior=-1){
  if(!ready()||carry)return false
  let item
  if(prior>=0){
   const list=lists[prior]
   if(list.length===0||waiting())return false
   item=list.pop()
   chosen=item.kind
   rack.add(item.mesh)
   updateLoads()
  }else{
   item=newItem(id)
   rack.add(item.mesh)
  }
  carry={item,mesh:item.mesh,prior}
  cue('flap',.539)
  control.refresh()
  drag(x,y)
  return true
 }
 function drag(x,y){
  if(!carry)return
  const m=carry.mesh
  const p=launchAt(x,y)
  rack.worldToLocal(p)
  m.position.copy(p)
  m.position.y-=m.userData.height*.302
  m.rotation.set(.051,.35,.041,'ZXY')
  const current=near(x,y,true)
  if(current!==hover){
   hover=current
   if(hover===-1)tell('접시까지 옮겨 보세요.',.6)
   else tell(lists[hover].length>=capacity?caps:side[hover]+' 접시에 놓아요.',.7)
  }
 }
 function drop(cancel,x=0,y=0){
  if(!carry)return
  const {prior,item,mesh}=carry
  const i=cancel?-1:near(x,y,true)
  const place=i!==-1&&lists[i].length<capacity
  const dest=place?i:prior
  carry=null;hover=-1
  if(dest>=0){
   const from=mesh.getWorldPosition(new T.Vector3())
   queue(dest,item.kind,from,false,.219,false,item,dest===prior)
   if(place)tell(msg(dest,item.kind),.499)
   else tell('제자리로 돌려놓았어요.',1.07)
  }else{
   item.mesh.removeFromParent()
   if(i!==-1)tell(caps,2.45)
   else tell(note,1.18)
  }
  control.refresh()
 }
 function toss(item){
  const mesh=item.mesh
  const start=mesh.getWorldPosition(new T.Vector3())
  rack.worldToLocal(start)
  rack.add(mesh)
  outgoing.push({start,mesh,begin:now})
 }
 function undo(i){
  if(!ready()||pointer||carry)return
  const a=lists[i].pop()
  if(!a)return
  toss(a);cue('wood',i)
  latest='';wasEqual=false;success=-10
  updateLoads()
  tell(noun[a.kind]+'를 하나 꺼냈어요.',.89)
 }
 function clear(){
  if(!ready()||pointer||carry)return
  for(let list of lists)while(list.length)toss(list.pop())
  updateLoads()
  latest='';wasEqual=false;success=-10
  cue('wood',.514);tell(note,1.15)
 }
 function slide(dt){
  let hit=0
  for(const i of [0,1]){
   const stack=lists[i],pan=pans[i].holder
   for(let j=0;j<stack.length;j++){
    const a=stack[j],m=a.mesh,f=a.flight
    if(!f){onPlate(a,i,j,false,dt);continue}
    const age=now-f.begin
    const u=still?1:sat(age/f.duration)
    if(u>=1){
     a.flight=null;a.born=now;hit++
     onPlate(a,i,j,true)
     cue('wood',.196+i*.612)
     continue
    }
    const spot=selectSlot(i,j),t=ease(0,1,u)
    const peak=sin(t*PI)
    const finish=point.set(spot.x,spot.y,spot.z).applyQuaternion(pan.quaternion).add(pan.position)
    m.position.lerpVectors(f.start,finish,t)
    m.position.y+=peak*(f.early?.438:.325)
    m.position.z+=peak*(f.early?.497:.083)
    m.scale.setScalar(f.dim?.39+.61*ease(0,.814,u):1.)
    m.rotation.set(blend(.022,spot.pitch,t),spot.turn,-.17*peak+spot.roll,'ZXY')
   }
  }
  for(let j=outgoing.length-1;j>=0;j--){
   const p=outgoing[j],q=still?1:sat((now-p.begin)/.327)
   if(q>=1){p.mesh.removeFromParent();outgoing.splice(j,1);continue}
   p.mesh.position.copy(p.start)
   p.mesh.position.y+=.114*sin(q*PI)
   p.mesh.position.z+=.369*q
   p.mesh.rotation.y+=dt*3.1
   p.mesh.scale.setScalar(1.-ease(0,1,q))
  }
  if(hit>0)updateLoads(.716)
 }
 function settle(){
  const [a,b]=physics.masses
  if(!ready()||waiting()||carry||!physics.settled)return
  if(a+b===0){
   if(now>=holdUntil)tell(note)
   return
  }
  const [left,right]=arrays()
  const proof=physics.equal?sampleCode(left,right):null
  const sig=proof||left.join(',')+'|'+right.join(',')
  if(sig!==latest){
   latest=sig
   if(a>0&&b>0)save(proof?{weighed:1,scaleProof:proof}:{weighed:1})
   if(proof&&!wasEqual){
    success=now;wasEqual=true;cue('seeds',.467)
    holdUntil=0
   }
  }
  if(now<holdUntil)return
  if(proof){
   tell(left.length!==right.length?'개수가 달라도 무게가 같아요!':'무게가 같아서 두 접시가 나란해요!')
  }else if(a===0||b===0)tell((a>0?'오른쪽':'왼쪽')+'에도 올려 보세요.')
  else tell((a>b?'왼쪽':'오른쪽')+'이 더 무거워서 아래로 내려갔어요.')
 }
 function near(x,y,wider=false){
  if(!cam)return -1
  let pick=-1,least=Infinity
  const project=(m,p)=>{
   const v=m.localToWorld(p).project(cam)
   return {x:(.5+.5*v.x)*innerWidth,y:(.5-.5*v.y)*innerHeight}
  }
  for(const i of [0,1]){
   const m=pans[i].holder
   const c=project(m,point.set(0,.133,0))
   const r=project(m,point.set(.342,.133,0))
   const size=max(32,abs(c.x-r.x))
   const u=(x-c.x)/size,v=(y-c.y)/size
   const dist=u*u+.813*v*v
   if(u>-(wider?1.686:1.15)&&u<(wider?1.686:1.15)&&
    v>-(wider?1.636:1.239)&&v<(wider?1.442:1.04)&&dist<least){
    pick=i;least=dist
   }
  }
  return pick
 }
 const objects=[model.bar,model.post,...pans.map(p=>p.body)]
 function visibleAt(cam,u,v){
  if(!cam||u>.42)return false
  fromScreen.setFromCamera({x:u*2-1,y:1-v*2},cam)
  return fromScreen.intersectObjects(objects,false).length>0
 }
 function tap(u,v){
  if(!ready()||carry||pointer)return
  const x=u*innerWidth,y=v*innerHeight
  const i=near(x,y)
  if(i===-1){tell('넣고 싶은 접시를 톡 눌러요.',1.64);return}
  pointer={x,y,i,max:0,lastX:x,lastY:y}
 }
 function move(u,v){
  if(!pointer)return
  const x=u*innerWidth,y=v*innerHeight
  pointer.lastX=x;pointer.lastY=y
  pointer.max=max(pointer.max,hypot(x-pointer.x,y-pointer.y))
  if(!carry&&pointer.max>11)lift(null,x,y,pointer.i)
  if(carry)drag(x,y)
 }
 function release(cancel){
  if(!pointer)return
  const {i,max:d,lastX,lastY}=pointer
  pointer=null
  if(carry)drop(cancel,lastX,lastY)
  else if(!cancel&&d<10)add(i)
 }
 function tick(dt,t,view,reduced,box){
  if(!active)return
  cam=view;still=reduced;elapsed+=dt;now+=dt
  if(still){elapsed=max(elapsed,arrive+.331)}
  const k=ease(.0,arrive,elapsed)
  control.transit(!ready())
  const rect=control.layout(box)
  const area={...rect,y:blend(box.y,rect.y,k),x:blend(box.x,rect.x,k),w:blend(box.w,rect.w,k),h:blend(box.h,rect.h,k)}
  const pose=mixPose(initial,scalePose,k)
  const rising=sin(k*PI)*(before==='basin'?.837:.27)
  pose.height+=rising;pose.width+=rising;pose.eye[1]+=rising*.39
  frame(cam,pose,area)
  cameraDepth=blend(before==='basin'?1.6:2.12,height,k)+rising*.11
  slide(dt)
  physics.tick(dt,still)
  settle()
  const wait=success<0||carry||waiting()||!physics.equal||!physics.settled?-1:now-success
  const award=wait<0?0:still?1:ease(0,.313,wait)
  model.pose(physics,hover,award,wait,still)
 }
 function hint(){
  if(control.digits)return '한쪽 접시에 담은 채소의 무게를 모두 더해 보세요. 같은 채소라도 실제 무게는 저마다 달라요.'
  return '채소를 고르고 왼쪽이나 오른쪽 접시를 눌러요. 빼기 표시를 누르면 하나씩 꺼내요.'
 }
 return {begin,reset,tick,hint,tap,move,release,model,physics,visibleAt,
   get depth(){return cameraDepth},get food(){return arrays()},get mode(){return active},
   get selected(){return chosen},get present(){return !!carry},get ready(){return ready()}}
}
