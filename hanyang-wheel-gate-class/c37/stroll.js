import {playWidth as innerWidth,playHeight as innerHeight} from './dawn/viewport.js'
import * as T from './lib/three.module.js'
import {prepareRigs} from './compat.js'
import {promenade,places} from './roam.js'
import {createPilot} from './13_Pilot/pilot.js'
import {makeField} from './outdoors.js'
import {streetLook,stopFor} from './museum/streetLook.js'
import {inBook} from './museum/book.js'
import {reading} from './dawn/reading.js'
import {alongPath} from './dawn/approach.js'
import {chime} from './dawn/chime.js'
import {spoolPoint} from './dawn/tether.js'
import {kites} from './dawn/skies.js'
import {woodcut} from './dawn/impress.js'
import {garden} from './dawn/garden.js'
import {skySong} from './dawn/sky-song.js'
import {makePhoto} from './photo.js'
import {makeSun} from './sunwalk.js'
import {releaseSurfaces} from './dawn/reclaim.js'
import {pacing} from './dawn/pacing.js'
import {makeYard} from './yard/play.js'
import {makeRiver} from './river/play.js'
import {createJournal} from './journal.js'
import {makeCloth,dyes} from './cloth.js'
import {makeGam} from './persimmons.js'
import {makePot} from './kiln/shop.js'
import {notebook} from './notebook.js'
import {conversation} from './neighbors.js'
import {icon,villageMap,hookMap,showPosition} from './symbols.js'
import {wayfinder} from './steps.js'
const $=s=>document.getElementById(s)
const world=$('world'),plan=$('plan'),reduced=matchMedia('(prefers-reduced-motion:reduce)').matches
const field=makeField($('foley'),notify)
const journal=createJournal(window),record=journal.record
let local=journal.local
function save(item){
 local=journal.save(item)
 if(item.kiteTag)walk?.ward.tether.set(record.kiteTag)
 if(item.feedings)field.cue('seeds')
 if(item.pattern)walk?.kitten.dye(dyes[record.pattern?.marks.at(-1)?.[3]])
}
let timer,t=0,previous=0,drag,place,walk,camera,renderer,pilot,focus,poseTime=0
const activities={}
const query=new URLSearchParams(location.search)
let bookAge=/^[0-3]$/.test(query.get('level'))?Number(query.get('level')):null,lookAround
const getAge=()=>bookAge,setAge=n=>{bookAge=n}
const reader=reading(resize,silence,getAge,setAge)
const notebookUI=notebook({journal,cloth:()=>activities.cloth?.pattern(),plan})
const tale=$('hello'),met=new Map(),touchRay=new T.Raycaster()
function notify(msg){
 closeMessage();$('toast').textContent=msg;$('toast').hidden=false
 clearTimeout(timer);timer=setTimeout(()=>$('toast').hidden=true,2500)
}
const marker=p=>'<button class="target" data-place="'+p.id+'" aria-label="'+p.name+' · '+p.label+'">'+icon(p.id)+p.name+'</button>'
$('where').insertAdjacentHTML('afterbegin',icon('map'))
const toSupper=query.get('feast')==='1'
const forPalace='/road/?feast=1&start=cart'
if(toSupper){
 const gate=$('outbound')
 gate.href=forPalace
 gate.querySelector('span').textContent='꽃수레 길'
 gate.setAttribute('aria-label','육조거리 입구에서 다솜이를 만나고 빈 수레를 끌어요')
}
const returnFabric=query.get('next')==='road'&&query.get('visit')==='cloth'
let departed=false
window.addEventListener('pageshow',()=>{departed=false})
const roadExit={id:'avenue',name:'광화문 길',x:-8.89,y:1.61,z:-2.46,px:-6.08,pz:-2.46}
$('outbound').addEventListener('click',e=>{
 if(!walk||e.metaKey||e.ctrlKey||e.shiftKey)return
 e.preventDefault()
 if(walk.destination===roadExit){open(roadExit);return}
 visit(roadExit)
 if(walk.destination===roadExit)notify('해시계를 지나 큰길로 가요. 한 번 더 누르면 바로 가요.')
})
for(const link of document.querySelectorAll('.oldMap')){
 link.addEventListener('click',()=>{
  if(!walk)return
  try{sessionStorage.setItem('backHere',JSON.stringify({...walk.pos,light:walk.day.street}))}catch{}
 })
}
const spool={id:'kites',name:'바람마당',label:'연 바로 날리기',...spoolPoint}
const sights=[...places,spool]
$('sights').innerHTML=sights.map(marker).join('')
$('sights').lastElementChild.dataset.fly='1'
$('paper').innerHTML=villageMap+places.map(marker).join('')
hookMap()
const guide=wayfinder()
const pins=[...$('sights').children],vec=new T.Vector3()
const hits=[],birdZone=new T.Vector3(-1.24,.32,15.48)
let lastProjection=''
const frames=[],faces=[]
function locateFaces(cam,w,h,refresh){
 const px=h*.5*cam.projectionMatrix.elements[5]
 faces.length=0
 for(const actor of walk.portraits){
  if(actor.base.position.y<-.5)continue
  if(refresh)actor.head.updateWorldMatrix(true,false)
  vec.set(0,.02,.038).applyMatrix4(actor.head.matrixWorld).applyMatrix4(cam.matrixWorldInverse)
  const depth=-vec.z
  if(depth<.2||depth>9)continue
  const r=px*.273*actor.size/depth
  vec.applyMatrix4(cam.projectionMatrix)
  const x=w*.5*(1+vec.x),y=h*.5*(1-vec.y)
  if(x+r>0&&x-r<w&&y+r>0&&y-r<h)faces.push({x,y,r})
 }
}
function clearFaces(){
 for(const q of frames){
  const blocked=faces.some(f=>Math.abs(q.x-f.x)<q.r+f.r&&f.y+f.r>q.y-47&&f.y-f.r<q.y+10)
  if(blocked)q.wait=t+.24
  const off=q.wait>t
  if(q.el.classList.contains('passer')!==off)q.el.classList.toggle('passer',off)
 }
}
function showPin(el,x,y){
 const left=x.toFixed(1)+'px',top=y.toFixed(1)+'px'
 if(el.style.left!==left)el.style.left=left
 if(el.style.top!==top)el.style.top=top
 if(el.hidden)el.hidden=false
}
function drawMarkers(){
 const cam=walk.cam,w=innerWidth,h=innerHeight
 const key=walk.moving?'walking':[w,h,cam.position.x,cam.position.z,cam.rotation.x,cam.rotation.y,!!record.pattern,!!record.pot].join('/')
 const under=Math.abs(cam.position.z+11.9)<3.081
 $('raiseEyes').hidden=walk.moving||!under||cam.rotation.x>.891||!$('message').hidden
 if(!walk.moving)locateFaces(cam,w,h,key!==lastProjection)
 if(lastProjection===key){if(!walk.moving)clearFaces();return}
 lastProjection=key
 hits.length=frames.length=0
 const shown=new Set()
 sights.forEach((p,i)=>{
  const el=pins[i]
  if(walk.moving||under)return
  vec.set(p.x,p.y,p.z).project(cam)
  const dist=Math.hypot(p.x-cam.position.x,p.z-cam.position.z)
  if(p.id==='gate'){
   const front=cam.position.z>-11.9
   const dz=Math.abs(cam.position.z+11.9)
   if(dz>11.45||dz<5.4)return
   vec.set(0,3.653,front?-9.064:-14.736).project(cam)
  }
  if(p.id==='chime'&&dist>10.2)return
  if(p===spool&&(dist>6.88||cam.position.z> -23.86))return
  if((p.id==='woodcut'||p.id==='kites')&&(cam.position.z> -15.1||dist>9.45))return
  if((p.id==='jar'||p.id==='gam'||p.id==='garden')&&dist>6.7||p.id==='sun'&&dist>9.55)return
  if(vec.z<0||vec.z>1||Math.abs(vec.y)>.96||Math.abs(vec.x)>1.03||dist>17)return
  const cx=w*(1+vec.x)*.5,cy=h*(1-vec.y)*.5
  hits.push({p,el,cx,cy,rad:Math.max(31,Math.min(114,h*.66/dist)),dist})
  if(cy<105||cy>h-40)return
  const tiny=dist>7||w<610
  el.classList.toggle('tiny',tiny)
  const r=tiny?24:62
  let x=Math.min(w-r-9,Math.max(r+9,cx)),y=cy
  if(p.id==='chime')y-=Math.min(h*.165,Math.max(36,264/dist))
  if(p.id==='yard')y-=Math.min(106,h*.21/Math.max(1.5,dist))
  if(p.id==='jar'&&record.pot&&dist<4)y-=Math.min(68,h*.11)
  if(p.id==='cloth'&&record.pattern&&dist<4)y-=Math.min(140,h*.18)
  if(cy>h-131&&(x<125||x>w-125))y=Math.min(y,h-139)
  for(let round=0;round<4;round++){
   const was=y
   for(const f of faces)if(Math.abs(x-f.x)<r+f.r+3&&f.y+f.r>y-51&&f.y-f.r<y+15)y=f.y-f.r-18
   for(const q of frames)if(Math.abs(x-q.x)<r+q.r+4&&Math.abs(y-q.y)<57)y=q.y-61
   if(was===y)break
  }
  const gap=h<=410&&x-r>160&&x+r<w-(w>700?337:166)&&$('tip').hidden
  if(y<(gap?82:115)||cy-y>Math.min(h*.36,213)||w<=700&&x+r>w-155&&y<165)return
  frames.push({x,y,r,el,wait:0})
  shown.add(el);showPin(el,x,y)
 })
 for(const el of pins)if(!shown.has(el)&&!el.hidden)el.hidden=true
 clearFaces()
}
function cancelHand(cancelled=true){if(drag)place?.up(cancelled);drag=null}
function closeHello(){tale.hidden=true;if(walk)walk.speaker=null}
function speak(id,u){
 const seen=met.get(id)||0
 const line=conversation(id,record,seen)
 if(!line)return
 if(toSupper&&local&&seen%3===0){
  if(id==='silk')line.text=record.pattern?'이 무늬를 기억해요. 경회루에서 보자기를 펼치면 찾아볼래요?':'떡을 싸 갈 보자기가 필요해요. 천에 무늬를 찍어 볼까요?'
 }
 if(id==='jar'){
  const no=activities.jar.number
  line.text=no?('여기 '+no+'호를 놓았어. 이번엔 목을 길게 빚어 볼래?'):'잔칫상에 어울릴 그릇은 어떤 모양일까? 물레로 빚어서 우리 가게에 놓아 보자.'
  line.to='jar';line.button=no?'내 그릇 보기':'물레로 빚기'
 }
 silence();met.set(id,seen+1)
 if(!record.met?.includes(id))save({meet:id})
 tale.dataset.actor=id;tale.dataset.side=u<.5?'right':'left'
 tale.querySelector('strong').textContent=line.name
 tale.querySelector('p').textContent=line.text
 const go=$('see')
 if(line.to){go.dataset.place=line.to;go.textContent=line.button}
 else{go.removeAttribute('data-place');go.textContent='반가워요!'}
 walk.speaker=id;tale.hidden=false;poseTime=t
}
function closeMessage(){$('message').hidden=true;$('robot').setAttribute('aria-expanded','false')}
function silence(){
 cancelHand();closeHello();closeMessage();clearTimeout(timer);$('toast').hidden=true
 $('tip').hidden=true;$('pad').firstElementChild.style.transform=''
}
function fade(){if(!reduced)$('shade').animate([{opacity:.47},{opacity:0}],{duration:350,easing:'ease-out'})}
function showInShop(){
 if(record.pattern&&!local){
  try{sessionStorage.setItem('road.temporary.textile',JSON.stringify(record.pattern))}
  catch{return false}
 }
 location.assign('/road/?at=shop&made=1')
 return true
}
function back(look){
 silence();walk.resetMotion()
 if(place){reader.exit();place.exit();walk.day.resume();$(focus.id+'UI').hidden=true;place=null;focus=null}
 document.body.dataset.mode='street'
 $('game').hidden=true;$('street').hidden=false
 $('pausePath').hidden=true
 if(look==='cloth'){
  walk.displayCloth()
  if(returnFabric&&!showInShop())notify('기기에 저장할 수 없어서 여기 옷감집에 걸었어요.')
 }
 if(look==='jar')walk.showJar()
 if(look==='wheel')walk.restore({x:2.71,z:11.995,yaw:1.363,pitch:-.226})
 if(look==='woodcut')walk.showPrint()
 fade()
}
function open(p){
 walk.resetMotion();silence()
 if(p.id==='avenue'){
  if(!departed){departed=true;location.assign(toSupper?forPalace:'/road/')}
  return
 }
 if(p.id==='tale'){
  try{sessionStorage.setItem('backHere',JSON.stringify({...walk.pos,light:walk.day.street}))}catch{}
  location.assign('/story');return
 }
 focus=p;place=activities[p.id];poseTime=t;refreshWorld=true
 camera=new T.PerspectiveCamera(50,innerWidth/innerHeight,.025,160)
 document.body.dataset.mode=p.id;$('game').hidden=false;$('street').hidden=true
 const going=p.id==='cloth'&&returnFabric
 $('exit').lastChild.textContent=going?'큰길로':'거리로'
 $('exit').setAttribute('aria-label',going?'보자기 가게로 돌아가기':'거리로')
 $(p.id+'UI').hidden=false;$('zone').textContent=p.name
 walk.day.arrive(p.id);place.enter({pattern:activities.cloth.pattern(),lens:p.lens});reader.enter(p.id,place);fade()
}
function visit(p){
 if(plan.open)plan.close()
 silence()
 if(p.id==='gate'&&Math.abs(walk.pos.z+11.9)<3.16){open(p);return}
 if(Math.hypot(p.x-walk.pos.x,p.z-walk.pos.z)<(p.id==='river'?1.9:2.4)){open(p);return}
 if(!walk.to(p))notify('조금 옆으로 걸어 볼까요?')
}
// Show the two optional shops only on the banquet walk. Keep the
// map's original hit boxes, activity IDs, artwork and destinations.
function showTableHints(){
 const paper=$('paper')
 for(const [place,made,task,ready,short] of [
  ['cloth',record.pattern,'천 찍기','내 보자기','내 무늬'],
  ['jar',record.pot,'그릇 굽기','내 그릇','내 그릇']
 ]){
  const sign=paper.querySelector('[data-place="'+place+'"]')
  const desc=sign.querySelector('small')
  const packed=!!(local&&made)
  sign.dataset.supper=!local?'here':packed?'mine':'try'
  const prefix=document.createElement('i')
  prefix.textContent=!local?'이 장터에서만':packed?'새 상에 ':'잔칫상 · '
  const brief=document.createElement('em')
  brief.textContent=!local?'장터만':packed?short:'잔칫상'
  const detail=document.createElement('strong')
  detail.textContent=!local?'':packed?ready:task
  if(place==='jar'&&local&&!packed){
   const mine=activities.jar.number
   prefix.textContent='장터 · '
   brief.textContent=mine?'내 작품':'물레'
   detail.textContent=mine?'내 작품':'그릇 빚기'
   desc.replaceChildren(brief,prefix,detail)
   sign.setAttribute('aria-label','그릇집 · '+(mine?'내 작품 보기':'물레로 빚어 장터에 전시하기'))
   continue
  }
  desc.replaceChildren(brief,prefix,detail)
  sign.setAttribute('aria-label',sign.querySelector('b').textContent+' · '+(!local?'기기에 저장되지 않아 장터에서만 쓸 수 있어요':packed?'새 잔칫상에 쓸 '+ready:'잔칫상에 쓸 '+task)+' · 선택')
 }
 if($('locationNow').textContent==='장터'){
  $('locationTry').textContent=!local?'기기에 저장되지 않아요. 여기에서만 쓸 수 있어요.':
   record.pattern&&record.pot?'내 보자기와 그릇이 있어요. 새 잔칫상에서 찾아보세요.':
   record.pattern?'천은 준비됐어요. 잔칫상 그릇은 그릇집 ‘분청 도장’에서 만들어요.':
   record.pot?'내 그릇이 있네요. 떡을 쌀 보자기도 꾸며 볼까요?':
   '물레로 빚으면 장터에 전시해요. 잔칫상 그릇은 ‘분청 도장’에서 만들어요.'
 }
}
function showMap(){
 silence();walk.resetMotion()
 notebookUI.show(local)
 guide.draw(walk.pos)
 plan.showModal()
 showPosition(walk.pos)
 if(toSupper)showTableHints()
 if(field.enabled)field.park(true)
}
function help(){
 closeHello()
 if(!$('message').hidden){closeMessage();return}
 $('toast').hidden=true
 $('message').textContent=place?place.hint():record.salgu?
  '살구와 놀았네요! 엽서에 고양이 도장을 찍어 보세요. 실뭉치는 보자기에 마지막으로 찍은 도장 색을 따라가요.':
  '반가워요! 고양이 살구를 만나 봤나요? 궁금한 곳의 그림을 누르면 그쪽으로 걸어가요. 다른 곳은 산책 지도에서 골라요.'
 $('message').hidden=false;$('robot').setAttribute('aria-expanded','true');poseTime=t
}
document.addEventListener('click',e=>{
 const el=e.target.closest('button');if(!el)return
 if(el.dataset.place){
  if(el.id==='tokenGo'&&el.dataset.place==='salgu'){$('home').click();return}
  if(el.dataset.fly){visit(spool);return}
  const p=places.find(p=>p.id===el.dataset.place)
  if(!p)return
  const detail=el.id==='tokenGo'?$('entries').dataset.detail:''
  const folk=p.id==='gam'&&record.dried&&(detail==='folk'||detail==='fruit'&&!record.tiger||el.id==='see'&&['gam','chat','listen'].includes(tale.dataset.actor)&&el.textContent.includes('호랑이'))
  const lens=p.id==='kites'&&detail?'last':p.id==='garden'&&detail?detail:folk?'folk':detail==='fruit'?'dry':detail==='animals'?'animals':detail==='shadows'?'compare':''
  visit(lens?{...p,lens}:p);return
 }
 switch(el.id){
  case 'where':showMap();break
  case 'shutter':if(field.enabled)field.park(true);break
  case 'compose':open({id:'card',name:'한양 엽서'});break
  case 'home':plan.close();walk.faceHome();guide.reset(walk.pos);fade();break
  case 'quiet':case 'see':closeHello();break
  case 'robot':help();break
  case 'message':closeMessage();break
  case 'exit':{
   const returnTrip=returnFabric&&focus?.id==='cloth'
   back()
   if(returnTrip&&!showInShop())location.assign('/road/?at=shop')
   break
  }
  case 'pausePath':walk.resetMotion();break
  case 'findCat':walk.findKitten();break
 }
})
// The direction of a turn follows the pointer by default. This is deliberately
// separate from manipulating the wheel, boats, cloth and other tangible objects.
const sight=$('sight'),prefName='aha.walk.view-direction.1'
let orientation=1
function setDirection(mode,persist){
 orientation=mode==='scenery'?-1:1
 for(const b of sight.querySelectorAll('[data-look]'))b.setAttribute('aria-pressed',String(b.dataset.look===mode))
 if(persist)try{localStorage.setItem(prefName,mode)}catch{}
}
let previousMode
try{previousMode=localStorage.getItem(prefName)}catch{}
setDirection(previousMode==='scenery'?'scenery':'direct')
$('lookSettings').onclick=()=>sight.showModal()
for(const b of sight.querySelectorAll('[data-look]'))b.onclick=()=>setDirection(b.dataset.look,true)

function followPointer(e){
 if(!drag.turning&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<=7)return
 drag.turning=true
 walk.turn((e.clientX-drag.x)*.005*orientation,(drag.y-e.clientY)*.0037*orientation)
 drag.x=e.clientX;drag.y=e.clientY
 $('tip').hidden=true
}

// A touch on the world may reveal controls directly underneath the finger.
// Consume the compatibility mouse click on the canvas only. Buttons and the
// native sliders outside it retain ordinary touch and keyboard behavior.
world.addEventListener('touchstart',e=>{if(e.cancelable)e.preventDefault()},{passive:false})
world.onpointerdown=e=>{
 if(!walk||drag||e.button!==0)return
 if(!$('message').hidden){closeMessage();return}
 if(!place){closeHello();walk.stop()}
 world.setPointerCapture(e.pointerId)
 drag={id:e.pointerId,x:e.clientX,y:e.clientY,turning:false}
 if(place){$('toast').hidden=true;place.tap(e.clientX/innerWidth,e.clientY/innerHeight)}
}
world.onpointermove=e=>{
 if(drag?.id!==e.pointerId)return
 if(place){place.move(e.clientX/innerWidth,e.clientY/innerHeight);return}
 followPointer(e)
}
world.onpointerup=e=>{
 if(e.pointerId!==drag?.id)return
 const wasInside=!!place
 if(!place)followPointer(e)
 const {x,y,turning}=drag;cancelHand(false)
 if(wasInside||turning)return
 $('tip').hidden=true
 const u=x/innerWidth,v=y/innerHeight
 touchRay.setFromCamera({x:2*u-1,y:1-2*v},walk.cam)
 // First test the visible props. A person between the child and an object
 // must be able to wave back even if their two outlines overlap.
 const options=[]
 const add=(p,dist)=>{if(dist&&dist<=(p.id==='gate'?13.7:9.8))options.push({p,dist})}
 add({id:'salgu'},walk.kitten.hit(touchRay))
 add(places.find(p=>p.id==='gate'),walk.gate.pick(touchRay))
 add(places.find(p=>p.id==='chime'),walk.ward.pendant.pick(touchRay))
 const line=walk.ward.tether.pick(touchRay)
 if(line)options.push({p:spool,dist:line})
 const string=walk.ward.kiteShop.pick(touchRay)
 if(string)add({...places.find(p=>p.id==='kites'),lens:string.lens},string.dist)
 const book=walk.ward.shop.pick(touchRay)
 if(book)add({...places.find(p=>p.id==='woodcut'),lens:book.lens},book.dist)
 const produce=walk.pantry.pick(touchRay)
 if(produce)add({...places.find(p=>p.id==='garden'),lens:produce.id},produce.dist)
 add(roadExit,walk.laneHit(touchRay))
 add(places[1],walk.signHit(u,v,walk.cam))
 add(places[3],walk.meetDistance(touchRay))
 const sunHit=walk.day.cast(touchRay)
 if(sunHit){
  const sun=places.find(p=>p.id==='sun')
  add(sunHit.lens==='stick'?{...sun,x:1.88,y:.77,z:6.15,px:.69,pz:7.49,lens:'stick'}:sun,sunHit.dist)
 }
 for(const id of ['cloth','jar','gam'])add(places.find(p=>p.id===id),activities[id].pick(touchRay))
 if(touchRay.ray.distanceSqToPoint(birdZone)<3.5&&walk.cam.position.distanceToSquared(birdZone)<87){
  const group=walk.scene.getObjectByName('한양 장터 · 닭 가족')
  for(const m of group.children){
   if(!m.isInstancedMesh||m.material.transparent)continue
   m.computeBoundingSphere();add(places[0],touchRay.intersectObject(m,false)[0]?.distance)
  }
 }
 const physical=options.sort((a,b)=>a.dist-b.dist)[0]
 // A generous tap margin belongs to a visible label. A label suppressed by
 // a face, the edge of the screen, or another pin cannot summon an activity.
 // The precise 3D tests above work independently of the labels.
 const nearby=hits.filter(({p,el,cx,cy,rad})=>!el.hidden&&!el.classList.contains('passer')&&Math.abs(x-cx)<rad*(p.id==='yard'?1.7:.9)&&Math.abs(y-cy-rad*.43)<rad*1.04).sort((a,b)=>a.dist-b.dist)[0]
 if(walk.greet(u,v,physical?.dist??7.6)){
  walk.resetMotion();speak(walk.greeted,u)
 }else if(physical?.p.id==='salgu'){
  walk.resetMotion();if(walk.kitten.play(t,walk.pos,reduced))field.cue('paw',u)
 }else if(physical||nearby)visit((physical||nearby).p)
 else walk.groundTap(u,v)
}
world.onpointercancel=world.onlostpointercapture=e=>{if(drag?.id===e.pointerId)cancelHand()}
const pad=$('pad')
function slide(e){
 const r=pad.getBoundingClientRect(),x=(e.clientX-r.left-r.width/2)/(.31*r.width),y=(e.clientY-r.top-r.height/2)/(.31*r.height)
 const d=Math.max(1,Math.hypot(x,y))
 walk.axis.x=x/d;walk.axis.y=y/d
 pad.firstElementChild.style.transform='translate('+x/d*.28*r.width+'px,'+y/d*.28*r.height+'px)'
}
pad.onpointerdown=e=>{closeHello();walk.stop();$('tip').hidden=true;pad.setPointerCapture(e.pointerId);slide(e)}
pad.onpointermove=e=>{if(pad.hasPointerCapture(e.pointerId))slide(e)}
pad.onpointercancel=pad.onlostpointercapture=()=>{walk.axis.x=walk.axis.y=0;pad.firstElementChild.style.transform=''}
window.addEventListener('keydown',e=>{
 if(!walk||document.querySelector('dialog[open]')||lookAround?.key(e))return
 if(e.code==='Escape'){
  if(!$('message').hidden)closeMessage()
  else if(!tale.hidden)closeHello()
  else if(reader.open)reader.dismiss()
  else if(place)$('exit').click()
  else walk.resetMotion()
 }
 if(!place&&/^(Key[WASD]|Arrow(Up|Down|Right|Left))$/.test(e.code)){
  e.preventDefault();closeHello();walk.keys.add(e.code);$('tip').hidden=true
 }
})
window.addEventListener('keyup',e=>walk?.keys.delete(e.code))
function interrupt(){
 cancelHand();walk?.resetMotion()
 pad.firstElementChild.style.transform=''
}
window.addEventListener('blur',interrupt)
world.addEventListener('webglcontextlost',interrupt)
let refreshWorld=true,routeWork,replies=null
function sizePixels(w,h){
 const ratio=pacing.ratio(w,h,devicePixelRatio)
 if(renderer.getPixelRatio()!==ratio||world.width!==Math.floor(w*ratio)||world.height!==Math.floor(h*ratio)){
  renderer.setDrawingBufferSize(w,h,ratio)
 }
}
function resize(){
 reader.layout()
 refreshWorld=true
 const w=innerWidth,h=innerHeight,a=w/h
 pacing.rest();sizePixels(w,h)
 walk.size(a)
 if(!place&&previous){walk.cam.updateMatrixWorld();drawMarkers()}
 if(camera){camera.aspect=a;camera.updateProjectionMatrix()}
}
function loop(now){
 const dt=previous?Math.min(.06,(now-previous)*.001):.016
 previous=now
 const stalled=window.hanyangScreen?.lost
 const readingNow=inBook()
 const idle=!!(readingNow||lookAround?.active||stalled||replies?.active||plan.open||place?.paused||reader.paused||place?.capturing)
 if(field.enabled)field.park(idle)
 if(pacing.observe(performance.now(),focus?.id||'street',!idle&&!document.hidden))sizePixels(innerWidth,innerHeight)
 if(stalled){requestAnimationFrame(loop);return}
 if(lookAround?.active){
  if(!readingNow){lookAround.draw(t,refreshWorld);refreshWorld=false}
  requestAnimationFrame(loop);return
 }
 if(readingNow||!refreshWorld&&(plan.open||place?.paused||reader.paused)){requestAnimationFrame(loop);return}
 refreshWorld=false
 t+=dt
 let cam=walk.cam
 if(replies?.active&&!place){
  walk.prepareStreet(cam)
  renderer.render(walk.scene,cam)
  replies.draw(dt)
  requestAnimationFrame(loop)
  return
 }
 if(!place){
  const offer=!record.salgu&&!$('tip').hidden&&t<3.75
  walk.kitten.invite(offer)
  const arrive=walk.tick(dt,t,reduced)
  if(walk.kitten.seen&&!record.salgu)save({salgu:1})
  if(reduced)$('findCat').hidden=!walk.kitten.offer(t)
  guide.tick(walk)
  if(offer){
   if($('tip').textContent!=='실뭉치를 톡 눌러 봐요')$('tip').textContent='실뭉치를 톡 눌러 봐요'
  }else if(t>14)$('tip').hidden=true
  else if(!$('tip').hidden&&t>3.75){
   const tip=toSupper?(t>9.46?'왼쪽 위 꽃수레 길로 가요':local?'지도에서 잔칫상도 준비해요':'물건은 이 장터에만 남아요'):t>10.16?'사람을 눌러 인사해요':t>7.13?(orientation>0?'보고 싶은 쪽으로 밀어 봐요':'화면을 당겨 둘러봐요'):(record.salgu?'고양이를 톡 눌러 봐요':'길을 톡 누르면 걸어가요')
   if($('tip').textContent!==tip)$('tip').textContent=tip
  }
  drawMarkers()
  lookAround?.invite(now)
  if(arrive)open(arrive)
  else if(walk.pos.x< -6.12&&!departed)open(roadExit)
 }
 if(place){
  cam=camera;place.tick(dt,t,cam,reduced);reader.update()
  if(!place.scene)walk.sceneTick(t,reduced,cam)
  if(place===activities.card)activities.cloth.ambient(reduced?0:t)
 }else activities.cloth.ambient(reduced?0:t)
 if(!place?.scene&&place!==activities.yard)activities.yard.ambient(dt,t,reduced)
 if(!place?.scene)walk.prepareStreet(cam)
 place?.waterImage?.(renderer,cam)
 activities.jar.near(cam,!place)
 if(field.enabled)field.frame(walk.pos,focus?.id??'street')
 if(!place&&!plan.open)routeWork.spend()
 prepareRigs(renderer,place?.scene||walk.scene)
 if(place?.render)place.render(renderer,cam)
 else renderer.render(place?.scene||walk.scene,cam)
 place?.after?.(renderer,cam)
 pilot.draw({t,elapsed:t-poseTime,reduced,pose:!$('message').hidden?'point':walk.moving?'fly':t<2?'welcome':'watch',scene:'ground',side:-1,x:.86,y:place?.09:.82})
 requestAnimationFrame(loop)
}
async function start(){
 renderer=new T.WebGLRenderer({canvas:world,antialias:true,powerPreference:'high-performance'})
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap
 walk=promenade()
 walk.ward.tether.set(record.kiteTag)
 walk.kitten.dye(dyes[record.pattern?.marks.at(-1)?.[3]])
 if(!stopFor(query))try{const p=sessionStorage.getItem('backHere');if(p){const pos=JSON.parse(p);walk.restore(pos);walk.day.set(pos?.light);walk.day.keep();$('tip').hidden=true;sessionStorage.removeItem('backHere')}}catch{}
 if(query.get('from')==='road'){
  walk.restore({x:-5.64,z:-2.46,yaw:1.32,pitch:-.056})
  $('tip').hidden=true
 }
 if(query.get('meal')==='done'&&query.get('from')==='road'){
  import('./banquet/replyBook.js').then(({answers})=>{
   const note=answers(window)
   if(!note)return
   setTimeout(()=>{
    if(!place&&!walk.moving&&!plan.open&&!replies?.active&&answers(window)?.thanks===note.thanks)notify(note.thanks)
   },1400)
   return import('./banquet/letters.js').then(({letters})=>{
    replies=letters({render:renderer,reduced,notify,
     before(){
      if(place||plan.open||!$('load').hidden||window.hanyangScreen?.lost)return false
      silence();interrupt();pacing.rest()
      return true
     },
     after(){refreshWorld=true;pacing.rest()},
     toSun(){const p=places.find(p=>p.id==='sun');if(p)visit({...p,lens:'bowl'})}
    })
   })
  }).catch(()=>{})
 }
 if(query.get('view')==='bridge'){
  walk.restore({x:0,z:10.13,yaw:-.039,pitch:-.061})
  $('tip').hidden=true
 }
 if(query.get('view')==='west'){
  walk.restore({x:-.37,z:-2.469,yaw:-1.511,pitch:-.045})
  $('tip').hidden=true
 }
 for(const [id,api] of Object.entries({yard:makeYard,river:makeRiver,cloth:makeCloth,jar:makePot,gam:makeGam,sun:makeSun,card:makePhoto,gate:skySong,garden,woodcut,kites,chime})){
  activities[id]=api({walk,scene:walk.scene,THREE:T,ui:$(id+'UI'),notify,save,journal,cue:field.cue,tableware:()=>activities.jar.tableware(),fabrics:(...args)=>activities.cloth.fabrics(...args),print:walk.print,record:record.pattern,back,goAcross(id,lens){const goal=places.find(p=>p.id===id);if(!goal)return;back();visit({...goal,lens})},continueTo(){walk.moveTo(0,-17.758)},river(){back();visit(places[2])}})
 }
 world.addEventListener('webglcontextlost',()=>{routeWork?.reset();releaseSurfaces(walk.scene,activities)})
 prepareRigs(renderer,walk.scene)
 walk.prepareMarket(renderer)
 pilot=await createPilot($('pal'));resize()
 routeWork=alongPath(renderer,walk,activities,places)
 window.addEventListener('resize',resize)
 lookAround=streetLook({walk,query,renderer,activities,age:getAge,setAge,sign:()=>orientation,
  allowed:()=>!place&&!plan.open&&!walk.moving&&!drag&&!replies?.active&&tale.hidden&&$('message').hidden&&!document.querySelector('dialog[open]'),
  before(){silence();walk.resetMotion();pacing.rest()},
  after(){refreshWorld=true;lastProjection='';pacing.rest();fade()},
  play(key){
   const p=places.find(s=>s.id===key)
   if(!p)return
   walk.restore({x:p.px,z:p.pz,yaw:Math.atan2(p.x-p.px,p.pz-p.z),pitch:-.086})
   open(p)
  }})
 loop(performance.now());if(window.hanyangScreen)window.hanyangScreen.ready();else $('load').hidden=true
 const destination=new URLSearchParams(location.search).get('visit')
 const placeToSee=places.find(p=>p.id===destination&&activities[destination])
 // 그릇집 바로 열기 (2027-01-02): a page opened with ?visit= starts at that place's door and opens it,
 // wherever the last walk or a saved 'backHere' spot left the walker, so the camera never shows another street
 if(placeToSee&&!lookAround.active){
  const p=placeToSee
  if(Number.isFinite(p.px)&&Number.isFinite(p.pz)){walk.restore({x:p.px,z:p.pz,yaw:Math.atan2(p.x-p.px,p.pz-p.z),pitch:-.086});$('tip').hidden=true;open(p)}
  else visit(p)
 }
}
start().catch(e=>{
 console.error(e)
 if(window.hanyangScreen)window.hanyangScreen.failure()
 else $('load').lastElementChild.textContent='3D 화면을 열지 못했어요. 다시 열어 보세요.'
})
