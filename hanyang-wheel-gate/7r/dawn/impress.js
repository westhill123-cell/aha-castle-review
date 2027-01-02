import {playWidth as innerWidth,playHeight as innerHeight} from './viewport.js'
import * as T from '../lib/three.module.js'
import {ease} from './atelier.js'
import {frame} from './garden-world.js'
import {names,subjects,impression} from './woodcuts.js'
import {paints} from './traces.js'
import {edge,carving} from './relief.js'
import {pair} from './pair.js'
import {workshop} from './desk.js'
import {prepareInParts} from './approach.js'

const {min,max,sin,hypot,PI,floor}=Math
const $=id=>document.getElementById(id)
const skins=['호랑이','살구','닭 가족']
const charge=(key,text,important=false)=>'<button class="printKey '+(important?'sunny':'navy')+'" id="'+key+'">'+text+'</button>'
const point=new T.Vector3(),cast=new T.Raycaster()
const flat=new T.Plane(new T.Vector3(0,1,0),-.003)
const spot={eye:[.016,1.426,.486],at:[0,0,.012],width:.857,height:.807}
const hue=['먹빛','쪽빛','다홍']
const cards=subjects.map((key,i)=>'<button type="button" data-block="'+key+'" aria-label="'+names[key]+' 목판"><canvas width="130" height="130"></canvas><span>'+skins[i]+'</span></button>').join('')
const paint=paints.map((p,i)=>'<button type="button" data-paint="'+i+'" aria-label="'+hue[i]+'"><i style="--tone:#'+p.color.toString(16)+'"></i><span>'+hue[i]+'</span></button>').join('')
function chrome(ui){
 ui.innerHTML='<div id="pressStock"><div id="pressCards" class="pressSet">'+cards+'</div><div id="pressColor" class="pressSet">'+paint+'</div></div>'+
 '<div id="printFoot"><div id="pressNote" role="status"></div><div id="printTools">'+
 charge('pressClear','새로 칠하기')+charge('sweep','쓱쓱 도와줘요')+charge('laySheet','한지 덮기',true)+
 charge('backToInk','더 칠하기')+charge('peel','종이 뒤집기',true)+charge('rubAgain','다시 문지르기')+
 charge('showBlock','나란히 보기')+charge('showResult','그림으로',true)+
 charge('postArt','가게에 걸기',true)+charge('nextArt','한 장 더')+charge('seeArt','보러 가기',true)+charge('sendPrint','연에 붙이기')+'</div></div>'
 for(let el of $('pressCards').children)el.querySelector('canvas').getContext('2d').drawImage(impression(el.dataset.block,true),0,0,130,130)
}
export function woodcut({walk,ui,journal,save,back,cue,notify,goAcross}){
 const drafts=new Map()
 let duo=null
 let env=null,plate=null,camera=null,down=null
 let stage='ink',time=0,lastTone=0,stroke=null
 let previous={},changed=true
 let cover=0,rotation=0,tool=null,pulse=0,modelTime=0,chime=0
 let travel=0,flip=false
 const query=new URLSearchParams(location.search)
 const chamber=query.get('visit')==='woodcut'&&query.get('next')==='chamber'
 const grade=/^[0-3]$/.test(query.get('level'))?Number(query.get('level')):1
 const recent=journal.record.pressProof
 walk.ward.shop.hang(recent)
 walk.ward.kiteShop.hang(recent)
 const firstCut=lens=>subjects.includes(lens)?lens:journal.record.pressProof?.kind||'tiger'
 let cutting=null
 // Only one pending cut. A different choice or leaving the workbench
 // drops it. It never owns any ink from a pupil's previous visit.
 function blockReady(key){
  if(!env){
   chrome(ui)
   if(chamber){
    ui.dataset.route='chamber'
    $('printTools').insertAdjacentHTML('beforeend',charge('bookPrint','강녕전 책으로'))
    $('bookPrint').hidden=true
   }
   env=workshop(walk.scene)
  }
  if(cutting?.key===key)return cutting
  plate?.free();plate=null
  cutting={key,...prepareInParts(function*(){
   yield
   plate=yield* carving(env.scene,key,(navigator.deviceMemory||4)>3)
  })}
  return cutting
 }
 function prepare({lens}){
  return blockReady(firstCut(lens)).step()?env.scene:null
 }
 function press(key){
  if(!plate||plate.kind!==key){
    blockReady(key).finish()
  }else{plate.pad.reset();plate.update()}
  style()
 }
 function style(){
  for(const b of $('pressCards').children)b.setAttribute('aria-pressed',String(b.dataset.block===plate.kind))
  for(const b of $('pressColor').children)b.setAttribute('aria-pressed',String(+b.dataset.paint===lastTone))
 }
 function transition(next){
  stage=next;time=0;pulse=0;changed=true;stroke=null;down=null;flip=false
  if(next==='lay'||next==='remove'||next==='peel'||next==='return')cue('flap')
  if(next==='art'||next==='posted')cue('wood')
  if(next==='ink'){plate.pad.lift();plate.update()}
  ui.dataset.sheet=stage
  update()
 }
 function update(){
  if(!changed)return
  changed=false
  const {dyed,passed,rubbed}=plate.pad.amount()
  previous={dyed,passed,rubbed}
  const show=stage==='ink'
  $('pressStock').hidden=!show
  const ended=stage==='posted',done=stage==='art',rub=stage==='rub'
  const wet=dyed>.004,has=passed>.002
  const finished=dyed>.976
  const notice=stroke?(show?'붓이 쓱쓱, 목판에 색이 올라와요.':'종이 뒤로 그림이 비쳐요.')
   :show?(finished?'목판 위에 한지를 덮어 보세요.':wet?'다른 색도 칠해 볼까요?':'손가락으로 목판을 쓱쓱 칠해요.')
   :rub?(has&&passed>dyed*.934?'종이를 뒤집어 앞면을 볼까요?':has?'빈 곳을 더 문질러 보세요.':'한지를 문지르면 그림이 나타나요.')
   :ended?'내가 찍은 그림이 가게에 걸렸어요!'
   :done?(flip?'한쪽을 짚으면 두 동그라미가 함께 움직여요.':passed<.788?'덜 찍힌 곳이 있어요. 이대로 걸어도 좋아요.':'그림의 왼쪽과 오른쪽이 바뀌었어요!')
   :stage==='lay'?'목판에 한지를 살포시 덮어요.'
   :stage==='remove'?'종이를 걷어 올려요.'
   :stage==='return'?'찍은 자리에 다시 맞춰요.':'종이를 살살 떼어 내요.'
  const tip=!chamber?notice:ended?(journal.local?'내 그림이 강녕전 상상 책에 실렸어요!':'지금은 이 창에서만 볼 수 있어요.'):
   show&&!wet&&!stroke?'책에 넣을 그림을 골라 쓱쓱 칠해요.':
   done&&!flip&&passed>=.788?'가게에 걸면 책 첫 장에도 실려요.':notice
  if($('pressNote').textContent!==tip)$('pressNote').textContent=tip
  const states={
   pressClear:show&&wet,sweep:show||rub,laySheet:show,backToInk:rub,peel:rub,
   rubAgain:done&&!flip,showBlock:done&&!flip,showResult:done&&flip,postArt:done&&!flip,
   nextArt:ended,seeArt:ended,sendPrint:ended
  }
  if(chamber)states.bookPrint=ended&&journal.local
  for(let key in states)$(key).hidden=!states[key]
  $('laySheet').disabled=!wet||!!stroke
  $('peel').disabled=!has||!!stroke
  $('sweep').textContent=stroke?'멈추기':(show?'함께 칠하기':'함께 문지르기')
  $('sweep').hidden=(!stroke&&(show&&finished||rub&&passed>dyed*.988))||!states.sweep
 }
 function choose(i){
  lastTone=i
  cue('ink')
  stroke=null;style();changed=true
 }
 function reset(k){
  press(k);rotation=cover=0
  tool=null;travel=0
  transition('ink')
 }
 function enter({lens}){
  const k=firstCut(lens)
  lastTone=0
  drafts.clear();reset(k)
 }
 function exit(){
  drafts.clear();duo?.end(plate)
  down=stroke=tool=null;camera=null
  plate?.free();plate=null;cutting=null;env.tool.paint.visible=false
 }
 function startSweep(){
  if(stroke){stroke=null;changed=true;return}
  down=null;stroke={age:0,last:null};changed=true
 }
 function commit(){
  const proof=plate.pad.proof(plate.kind)
  if(!proof){notify('그림 위를 조금 더 문질러 보세요.');return}
  saveAndDisplay(proof)
  transition('posted')
 }
 function saveAndDisplay(proof){
  save({pressProof:proof})
  walk.ward.shop.hang(proof)
  walk.ward.kiteShop.hang(proof)
  if(!journal.local)notify('이 창을 열어 둔 동안 그림을 볼 수 있어요.')
 }
 function click(e){
  const b=e.target.closest('button')
  if(!b||!ui.contains(b)||b.hidden||b.disabled||!plate)return
  if(stage==='ink'){
   if(b.dataset.block){
    if(plate.kind===b.dataset.block)return
    drafts.set(plate.kind,plate.pad.data.slice())
    reset(b.dataset.block)
    if(drafts.has(plate.kind)){
     plate.pad.data.set(drafts.get(plate.kind))
     plate.update();changed=true
    }
    cue('wood');return
   }
   if(b.dataset.paint!==undefined){choose(+b.dataset.paint);return}
  }
  switch(b.id){
   case 'sweep':startSweep();break
   case 'pressClear':reset(plate.kind);cue('wood');break
   case 'laySheet':transition('lay');break
   case 'backToInk':transition('remove');break
   case 'peel':transition('peel');break
   case 'rubAgain':transition('return');break
   case 'showBlock':case 'showResult':
    flip=!flip;changed=true;cue('flap')
    if(flip){
     if(!duo)duo=pair(env,ui)
     duo.separate(plate)
    }else duo.end(plate)
    break
   case 'postArt':commit();break
   case 'nextArt':reset(plate.kind);break
   case 'seeArt':back('woodcut');break
   case 'bookPrint':
    if(chamber&&stage==='posted'&&journal.local)location.assign('/road/?feast=1&at=arch&visit=9&level='+grade+'&event=light')
    break
   case 'sendPrint':goAcross('kites','art');break
  }
 }
 ui.addEventListener('click',click)
 function toBoard(u,v){
  if(!camera)return null
  cast.setFromCamera({x:2*u-1,y:1-2*v},camera)
  if(!cast.ray.intersectPlane(flat,point))return null
  return {x:point.x/edge+.5,y:point.z/edge+.5}
 }
 function colorAt(q){
  return env.wells.findIndex(([x,z])=>hypot((q.x-.5)*edge-x,(q.y-.5)*edge-z)<.09)
 }
 function strokeTo(q,last,auto=false){
  if(!q||q.x<-.17||q.y<-.17||q.x>1.17||q.y>1.17)return null
  const k=stage==='ink'?lastTone:3
  const size=auto?.192:(k===3?.185:.149)
  if(last){
   travel+=hypot(q.x-last.x,q.y-last.y)
   plate.pad.stroke(last,q,k,size,auto)
  }else plate.pad.dab(q.x,q.y,k,size,auto)
  if((!last||modelTime>chime)&&(!auto||tool||modelTime>chime)){
   chime=modelTime+.196
   cue(k===3?'rub':'ink',q.x)
  }
  plate.update();changed=true;tool={q,k};pulse=1
  return q
 }
 function tap(u,v){
  if(flip){duo.chase(toBoard(u,v));return}
  if(!['ink','rub'].includes(stage))return
  const q=toBoard(u,v)
  if(!q)return
  stroke=null
  if(stage==='ink'&&colorAt(q)>-1){choose(colorAt(q));return}
  down={q:strokeTo(q,null)}
 }
 function move(u,v){
  if(flip){duo.chase(toBoard(u,v));return}
  if(down)down.q=strokeTo(toBoard(u,v),down.q)
 }
 function up(){
  down=null
 }
 function sweep(dt){
  if(dt>.042){const n=Math.ceil(dt/.04);for(let i=0;i<n&&stroke;i++)sweep(dt/n);return}
  stroke.age+=dt
  // Follow alternate passes with a broad brush, including the four corners.
  const y=min(4.99999,stroke.age*2.152)
  const j=floor(y),v=y-j
  const u=j%2?1-v:v
  const end={x:.025+.95*u,y:.065+j*.218}
  stroke.last=strokeTo(end,stroke.last,true)
  if(y>=4.9999){stroke=null;changed=true}
 }
 function rect(){
  const w=innerWidth,h=innerHeight
  const foot=$('printFoot').getBoundingClientRect()
  const short=h<=540&&w>h
  const stack=matchMedia('(orientation:portrait),(max-width:687px) and (min-height:541px)').matches
  const top=stack?min(193,81+min(96,w*.197)):short?54:77
  const side=stack?1:short?76:92
  return {x:side,y:top,w:max(118,w-side*2),h:max(117,foot.top-top-5)}
 }
 function tick(dt,t,cam,rm){
  camera=cam;modelTime=t;time+=dt
  if(stroke)sweep(rm?2.51:dt)
  const p=rm?1:ease(0,stage==='peel'||stage==='return'?.974:.71,time)
  let tremor=0
  if(stage==='lay'){
   cover=p;tremor=sin(p*PI)
   if(p===1)transition('rub')
  }else if(stage==='remove'){
   cover=1-p;tremor=sin(p*PI)
   if(p===1)transition('ink')
  }else if(stage==='peel'){
   rotation=p
   if(p===1)transition('art')
  }else if(stage==='return'){
   rotation=1-p
   if(p===1)transition('rub')
  }
  const curl=!rm&&stage==='rub'&&previous.passed>.01&&!down&&!stroke ? .4+.175*sin(t*3.71):0
  plate.turn(cover,rotation,tremor,curl)
  if(tool)env.tool.show(tool.q,tool.k,pulse,travel*7)
  else env.tool.paint.visible=false
  if(!down&&!stroke)pulse=max(0,pulse-(rm?1:dt*5.1))
  update()
  if(flip){
   const r=rect(),top=innerHeight<535?52:79
   duo.layOut(plate,cam,{x:1,y:top,w:innerWidth-2,h:r.h+r.y-top},t,rm)
  }else frame(cam,spot,rect())
 }
 function hint(){
  if(flip)return '목판과 종이를 맞대고 찍은 자리가 어디일까요? 그림을 천천히 짚어 보세요.'
  if(stage==='ink')return '볼록한 선에 색이 묻어요. 붓을 바꾸고 싶을 땐 옆에 있는 색을 누르세요.'
  if(stage==='rub')return '한지는 우리나라에서 오래전부터 만들어 온 종이예요. 그림이 찍히게 모서리까지 쓱쓱 문질러요.'
  return '목판에서 거꾸로 보이던 한양 두 글자가 종이에서는 어떻게 보일까요?'
 }
 return {prepare,enter,tick,tap,move,up,exit,hint,
  discardSurfaces(){plate?.discardSurface()},
  get sheet(){return plate},get scene(){return env?.scene},get phase(){return stage},
  get compare(){return flip?duo.position:null},get trace(){return {...previous,rotation,cover,flip,sweeping:!!stroke}}}
}
