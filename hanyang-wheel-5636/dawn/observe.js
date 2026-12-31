import {playWidth as innerWidth,playHeight as innerHeight} from './viewport.js'
import * as T from '../lib/three.module.js'
import {sat,ease,blend} from './atelier.js'
import {rinseView} from './pail.js'
import {mixPose} from './rinse.js'
import {marketPaint} from './pigment.js'
import {splitStem} from './cleave.js'
import {sampleMap} from './heart.js'
import {prepareInParts} from './approach.js'
import {brassLens} from './glass.js'
import {inside,nuggets} from './crop-book.js'
import {noun} from './leaf-print.js'
const {sin,cos,PI,max,abs,min,hypot}=Math

const across={eye:[2.73,1.059,1.114],at:[2.73,.658,-.051],height:.724,width:.994}
const higher={mu:.629,baechu:.487,eggplant:.613,cucumber:.621}
const side={mu:.141,baechu:.221,eggplant:.151,cucumber:.133}
const focusY={mu:.571,baechu:.572,eggplant:.329,cucumber:.442}
const tooltips={
 mu:'무의 껍질과 속살을 오가며 살펴보세요.',
 baechu:'한 포기 안에 잎이 몇 겹이나 겹쳤을까요?',
 eggplant:'작은 씨가 모인 곳을 찾아보세요.',
 cucumber:'길쭉한 씨를 따라 움직여 보세요.'
}

function* twin(env,o,id){
 const parts=splitStem(o.geometry,id)
 yield
 const ink=marketPaint()
 ink.userData.wet.value=.925
 const map=yield* sampleMap(id)
 const slice=new T.MeshStandardMaterial({map,bumpMap:map,bumpScale:id==='baechu'?.000716:.000412,
  color:0xfffdfb,roughness:.587,
  emissive:0x1a100b,emissiveIntensity:.74,side:T.FrontSide})
 const group=new T.Group()
 group.name='반으로 열린 '+noun[id]
 env.scene.add(group)
 const arms=[],targets=[]
 for(const j of [0,1]){
  const piece=new T.Group()
  piece.name=(j?'오른쪽 ':'왼쪽 ')+noun[id]
  const shell=new T.Mesh(parts.sides[j],ink),face=new T.Mesh(parts.layers[j],slice)
  shell.name='겉';face.name='속'
  for(const m of [shell,face]){
   m.position.set(-parts.x0,-o.userData.center.y,0)
   m.castShadow=true
   m.receiveShadow=m===shell
   piece.add(m)
  }
  group.add(piece)
  arms.push(piece)
  const q=parts.bands[Math.floor((parts.bands.length-1)*focusY[id])]
  const spot=new T.Vector3(parts.x0,q.y,blend(q.lo,q.hi,id==='cucumber'?.627:.694))
  targets.push({face,spot})
 }
 group.visible=false
 return {group,arms,targets,pivot:new T.Vector3(parts.x0,o.userData.center.y,0),
  scale:higher[id]/(o.geometry.boundingBox.max.y-o.geometry.boundingBox.min.y)}
}
export function observation(env,emit,cue,save,el){
 const lens=brassLens(el)
 const inventory={},aim=new T.Vector3(),to=new T.Vector3(...across.at)
 const source=new T.Vector3(),ori=new T.Quaternion(),finish=new T.Quaternion()
 const euler=new T.Euler()
 const height=hypot(...across.eye.map((x,i)=>x-across.at[i]))
 let id,item,pointer,still=false,time=0,active=false,amount=0,automatic=null
 let scale=1,seen=false,current='none',autoCenter=true,glassSpot=[.5,.5],camRef
 function reset(){
  if(item)item.group.visible=false
  lens.show(false)
  active=false;current='none';item=null;pointer=null;automatic=null
 }
 function state(phase,msg){
  current=phase
  emit(phase,id,msg)
 }
 // Slice only a crop already carried to the basin. The result stays
 // hidden until the child asks to see inside. A fast action finishes the
 // very same job; leaving and returning never stacks background timers.
 const cache=(key,o)=>inventory[key]??=prepareInParts(()=>twin(env,o,key))
 let prepared=new WeakSet()
 function prepare(o,key,renderer,cam,focus){
  if(!o)return
  const task=cache(key,o)
  if(!task.step())return
  const pair=task.finish()
  if(prepared.has(pair)||!renderer.extensions.has('KHR_parallel_shader_compile'))return
  prepared.add(pair)
  focus.link(renderer,pair.group,cam,env.scene)
 }
 function discard(){
  prepared=new WeakSet()
  lens.dropSurface()
 }
 function start(picked){
  reset()
  id=picked.id
  const o=picked.object
  item=cache(id,o).finish()
  o.localToWorld(source.copy(item.pivot));ori.copy(o.quaternion);scale=o.scale.x
  o.visible=false;item.group.visible=true
  active=true;time=amount=0;seen=false
  state('slice',noun[id]+' 속을 들여다봐요.')
  automatic={from:0,to:1,at:.554,last:.817}
 }
 function narrate(){
  state('open',nuggets[id][0])
  if(!seen){
   save({[inside[id]]:1});seen=true
   cue('seeds',.517)
  }
 }
 function stopAt(end){
  automatic=null;amount=end
  if(end===1)narrate()
  else state('skin','살짝 밀면 다시 열려요.')
 }
 function go(end){
  if(automatic||!active)return
  pointer=null
  if(Math.abs(end-amount)<.001){stopAt(end);return}
  state('slice',end?'속을 펼쳐 봐요.':'겉모습도 다시 봐요.')
  automatic={at:time,from:amount,to:end,last:max(.196,abs(end-amount)*.655)}
  cue('flap',.42)
 }
 function swap(){
  if(!active||automatic)return
  if(lens.active)toggle()
  go(amount>.5?0:1)
 }
 function toggle(){
  if(!active||current!=='open')return
  pointer=null
  lens.show(!lens.active)
  if(lens.active){
   autoCenter=true
   state('open','돋보기를 옮겨 보세요.')
  }else narrate()
  cue('wood',.568)
 }
 function tap(u,v){
  if(!active||automatic)return
  if(lens.active){
   const pt=lens.spot
   // Keep the center off the fingertip enough to see the chosen surface.
   const at=hypot(pt.x-u*innerWidth,pt.y-v*innerHeight)<pt.size*.78
   pointer={u,v,glass:true,dx:at?pt.x/innerWidth-u:0,dy:at?pt.y/innerHeight-v:0}
   move(u,v)
   return
  }
  pointer={u,v,amt:amount,dist:0}
 }
 function move(u,v){
  const p=pointer
  if(!p||!active||automatic)return
  if(p.glass){
   autoCenter=false;glassSpot=[u+p.dx,v+p.dy];return
  }
  const d=hypot((u-p.u)*innerWidth,(v-p.v)*innerHeight)
  p.dist=max(d,p.dist)
  if(p.dist>8){
   const t=sat(d/max(64,min(innerHeight,innerWidth)*.307))
   amount=blend(p.amt,p.amt>.5?0:1,t)
   if(current!=='slice')state('slice','옆으로 쓱 밀어 보세요.')
  }
 }
 function release(cancel=false){
  const p=pointer
  pointer=null
  if(!p||p.glass||!active||automatic)return
  if(cancel)go(Math.round(p.amt))
  else go(p.dist<=8?1-Math.round(p.amt):Math.round(amount))
 }
 function update(dt,t,cam,reduced){
  time+=dt;camRef=cam;still=reduced
  if(still)time=max(time,1.41)
  if(automatic){
   const {at,from,to:end,last}=automatic
   const effect=still?1:ease(0,last,time-at)
   amount=blend(from,end,effect)
   if(effect>.99995)stopAt(end)
  }
  const {group,arms}=item
  const transition=ease(0,.74,time),balance=still?0:sin(time*1.829)*.0077
  group.position.lerpVectors(source,to,transition)
  group.position.y+=.039*sin(transition*PI)+balance*.64
  group.scale.setScalar(blend(scale,item.scale,transition))
  finish.setFromEuler(euler.set(-.328+.026*balance,-.325*(1-amount),.047*(1-amount),'ZXY'))
  group.quaternion.slerpQuaternions(ori,finish,transition)
  const swing=amount
  for(let j=0;j<2;j++){
   const wing=arms[j],s=j?1:-1
   const move=ease(0,.915,amount)
   wing.rotation.set(.017*amount,s*swing*1.406,-s*(.119*amount+.014*sin(PI*amount)),'ZXY')
   wing.position.x=s*side[id]*move/item.scale
   wing.position.z=sin(PI*amount)*.0081
   wing.children[1].visible=amount>.001
  }
  group.updateMatrixWorld()
  return mixPose(rinseView,id==='baechu'?across:{...across,width:.791},transition)
 }
 function afterFrame(rect){
  if(!lens.active)return
  if(autoCenter){
   const {face,spot}=item.targets[0]
   aim.copy(spot).applyMatrix4(face.matrixWorld).project(camRef)
   glassSpot=[.5+.5*aim.x,.5-.5*aim.y]
  }
  lens.update(glassSpot[0]*innerWidth,glassSpot[1]*innerHeight,rect)
 }
 function hint(){
  if(lens.active)return tooltips[id]+' 잘 보이도록 속을 크게 그렸어요.'
  if(current==='open')return nuggets[id][1]+' 돋보기를 누르고 손가락으로 옮겨 보세요.'
  return '채소를 손으로 밀면 펼쳤다 닫았다 할 수 있어요.'
 }
 return {prepare,discard,start,reset,swap,toggle,tap,move,release,update,afterFrame,hint,lens,
  get pair(){return item},get amount(){return amount},
  get depth(){return blend(1.459,height,ease(.0,.74,time))}}
}
