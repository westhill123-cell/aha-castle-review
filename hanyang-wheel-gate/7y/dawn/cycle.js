import {playWidth as innerWidth,playHeight as innerHeight} from './viewport.js'
// A visitor in the vegetable patch. Touch it for four large observations.
// This is a page-by-page view over time. Nothing grows in real time and
// returning to any earlier page never changes the child's picked crops.
import * as T from '../lib/three.module.js'
import {sat,ease,blend} from './atelier.js'
import {spring} from './tug.js'
import {fieldView} from './garden-world.js'
import {mixPose} from './rinse.js'
import {findNectar} from './nectar.js'
import {curledWings} from './white.js'
import {underside,leafZ} from './rib.js'
import {littleEgg,sleeping,crawling} from './moult.js'
import {growArt} from './spots.js'
const {min,max,sin,cos,PI,hypot}=Math
const clamp=T.MathUtils.clamp
const $=id=>document.getElementById(id)
const names=['알','애벌레','번데기','나비']
const stage=['egg','larva','pupa','adult']
const notes=['배추 잎에 작은 알 하나가 붙어 있어요.','애벌레가 배추 잎을 갉아 먹어요.',
 '가느다란 실이 번데기를 받쳐 줘요.','앞날개 끝에 검은 무늬가 보여요.']
const ideas=['알 하나의 길이는 1밀리미터쯤 돼요. 아주 작아서 크게 그렸어요.',
 '잎을 누르면 애벌레가 꼬물꼬물 앞으로 가요. 먹은 자리에 구멍이 보여요.',
 '번데기 안에서는 몸이 달라지고 있어요. 실이 몸을 어떻게 받치는지 옆으로 돌려 보세요.',
 '갓 나온 나비는 날개를 펴고 기다려요. 날개가 마르면 날아올라 꽃을 찾아가요.']
const closer={eye:[.026,.871,2.043],at:[0,.737,1.015],height:.662,width:.862}
export function cycleUI(){
 return `<button id="findWing" hidden aria-label="배추흰나비 따라가기"><i></i><i></i><i></i></button>
 <div id="tinySign" hidden><span>배추흰나비</span><small>크게 본 모습</small></div>`
}
export function timeStrip(replay){
 return '<div class="budChoices" id="leafClock" hidden><button id="bedReturn" class="navy">'+replay+'텃밭</button>'+
  '<div class="seedBox" role="group" aria-label="시간을 넘겨 볼까요?">'+names.map((name,i)=>
   '<button class="seed" data-tick="'+i+'" aria-pressed="false">'+growArt(i)+'<span>'+name+'</span></button>'
  ).join('')+'</div>'+
  '<button id="turnSun" class="honey"><svg viewBox="0 0 48 48" width="32" height="32" aria-hidden="true"><g fill="none" stroke-linecap="round"><circle cx="24" cy="24" r="11" fill="#ffbc1d" stroke="#934200" stroke-width="2.5"/><path stroke="#a5581b" stroke-width="3.8" d="M24 3V7M24 41V45M3 24H7M41 24H45M9 9L12 12M39 9L36 12M9 39L12 36M39 39L36 36"/></g></svg><span>다음</span></button></div>'
}
export function visitor(env,emit,cue,save,onArrive,onReturn){
 const wing=curledWings(),butterfly=wing.root
 const scratch=new T.Vector3(),xTurn=spring(0),yTurn=spring(0)
 const fieldButton=$('findWing'),sign=$('tinySign'),bar=$('leafClock')
 const buttons=Array.from(bar.querySelectorAll('[data-tick]'))
 const sun=$('turnSun')
 let stageIndex=0,ready=false,group,leaf,egg,grub,pupa,blossom,sipping=false,gap=-1
 let age=0,arrival=0,time=0,still=false,active=false
 let free=-9,food=0,target=0
 let pointer=null,ax=0,ay=0,pulse=-10,seen=false
 env.scene.add(butterfly)
 function init(){
  if(ready)return
  group=new T.Group()
  group.name='배추 잎 아래 작은 세상'
  group.position.set(0,.694,1.001)
  env.scene.add(group)
  leaf=underside();egg=littleEgg();grub=crawling();pupa=sleeping()
  group.add(leaf.group,egg,grub.group,pupa)
  egg.position.set(-.021,.019,leafZ(-.021,.019))
  egg.rotation.set(.437,.232,.193)
  pupa.position.set(0,.023,.049)
  pupa.rotation.set(.006,.372,-.292)
  blossom=findNectar(group,wing)
  ready=true
 }
 function leave(){
  active=false;pointer=null
  fieldButton.hidden=sign.hidden=bar.hidden=true
  butterfly.visible=false
  if(group)group.visible=false
  blossom?.reset()
  if(butterfly.parent!==env.scene)env.scene.add(butterfly)
 }
 function switchTo(i){
  if(!active||i<0||i>3)return
  stageIndex=i;sipping=false;gap=-1
  blossom.reset();sun.disabled=false
  pointer=null;age=0;free=pulse=-10;food=target=0;ax=ay=0
  xTurn.reset();yTurn.reset()
  for(let j=0;j<buttons.length;j++)buttons[j].setAttribute('aria-pressed',String(i===j))
  sign.firstElementChild.textContent='배추흰나비'+(i===3?'':'의 '+names[i])
  sun.lastElementChild.textContent=i===3?'날려 보기':'시간 넘기기'
  egg.visible=i===0;grub.group.visible=i===1
  pupa.visible=i===2;butterfly.visible=i===3
  emit(stage[i],notes[i])
  if(i===3){
   cue('wing',.63)
   if(!seen){seen=true;save({butterfly:1})}
  }else cue('rub',.498)
 }
 function enter(which=0){
  if(active)return
  init();onArrive()
  active=true;arrival=0;seen=false
  group.visible=true;fieldButton.hidden=true;sign.hidden=bar.hidden=false
  group.add(butterfly)
  switchTo(which)
 }
 function fly(){
  if(!active||stageIndex!==3||free>=0&&age-free<2.44&&!still)return
  if(sipping){switchTo(3);return}
  free=age;cue('wing',.494)
  ax=ay=0;pointer=null
  sun.disabled=true
  sun.lastElementChild.textContent='팔랑팔랑'
  emit('adult','배추흰나비가 꽃을 찾아 날아올라요!')
 }
 function field(dt,cam,motion,visible){
  if(active)return
  fieldButton.hidden=!visible
  butterfly.visible=visible
  if(!visible)return
  const steady=motion||fieldButton.matches(':focus-visible')
  if(!steady)time+=dt
  const t=time
  // Pauses on each side provide a stationary selection interval. Motion
  // stays in the opening between the cucumber and the eggplant.
  const sweep=sin(t*.886)+.244*sin(t*1.88)
  const x=.124*sweep-.015
  const y=.899+.079*sin(t*1.344)+.032*sin(3.426*t)
  const z=.209+.072*sin(.948*t)
  butterfly.position.set(x,y,z)
  butterfly.rotation.set(-.393+.139*sin(1.126*t),sin(1.339*t)*.478,
    -.287-.291*cos(t*.941),'ZXY')
  const flutter=steady?0:.54+.355*cos(t*.918)
  butterfly.scale.setScalar(.222)
  wing.fold(t,flutter,steady)
  scratch.copy(butterfly.position).project(cam)
  const cx=(.5+.5*scratch.x)*innerWidth,cy=(.5-.5*scratch.y)*innerHeight
  const width=clamp(.0903*min(innerWidth,innerHeight),50,95)
  fieldButton.style.cssText='left:'+cx+'px;top:'+cy+'px;width:'+width+'px;height:'+width+'px'
 }
 function tap(u,v){
  if(active)pointer={u,v,x:ax,y:ay,len:0}
 }
 function move(u,v){
  if(!pointer||!active)return
  const du=innerWidth*(u-pointer.u),dv=innerHeight*(v-pointer.v)
  pointer.len=max(pointer.len,hypot(du,dv))
  const f=min(innerWidth,innerHeight)
  ax=clamp(pointer.x+du/f*1.676,-.781,.781)
  ay=clamp(pointer.y+dv/f*1.461,-.449,.587)
 }
 function release(cancel=false){
  const p=pointer
  pointer=null
  if(!p||!active)return
  if(cancel){ax=p.x;ay=p.y;return}
  if(p.len<9){
   pulse=age
   if(stageIndex===1){
    if(food<2.994){
     target=min(3,max(Math.ceil(food),1))
     if(target-food<.3)target=min(3,target+1)
    }else{target=1;food=0}
    cue('rub',.48)
   }else if(stageIndex===3)fly()
   else{cue('seeds',.436);emit(stage[stageIndex],ideas[stageIndex].split('. ')[0]+'.')}
  }
 }
 function land(t,still){
  const wait=free<0?-1:age-free
  gap=blossom.drink(wait,t,age,still)
  if(gap>=0&&!sipping){
   emit('adult','긴 입으로 꽃꿀을 쪽쪽 빨아 먹어요.')
   sun.lastElementChild.textContent='다시 보기'
   sun.disabled=false
   sipping=true;save({nectar:1})
  }
 }
 function update(dt,moment,reduced){
  still=reduced
  arrival+=dt;age+=dt
  if(still)arrival=1
  const approach=ease(0,.537,arrival)
  const turn=still?1:ease(0,.315,age)
  const t=still?.241:moment
  const sx=xTurn.to(ax,dt,22),sy=yTurn.to(ay,dt,22)
  const scale=[1.428,1.049,1.293,.911][stageIndex]
  const beat=still?0:sin(PI*ease(0,.552,age-pulse))
  group.scale.setScalar((.962+.038*turn)*(.26+.74*approach)*scale)
  group.rotation.set(-.123+sy,-.019+sx,-.07-.083*(1.-turn)+.012*beat,'YXZ')
  group.position.z=1.001-.282*(1.-approach)
  group.position.x=stageIndex===1?.059:stageIndex===0?.061:0
  group.position.y=stageIndex===0?.587:.722
  if(stageIndex===0){
   egg.rotation.y=.232+sin(t*.67)*.032+.63*beat
   egg.rotation.z=.193-.083*beat
  }
  if(stageIndex===1){
   target=max(target,min(3,age*.292))
   const before=food
   food=min(3,max(food,min(target,food+dt*1.965)))
   if(Math.floor(before+.291)<Math.floor(food+.291))cue('rub',.61)
   grub.draw(food,t,still)
  }
  for(let i=0;i<3;i++){
   const q=stageIndex===0?0:stageIndex>1?1:ease(.59,.976,food-i)
   leaf.nibbles.setComponent(i,q*(.023+i*.0009))
  }
  if(stageIndex===2)pupa.rotation.y=.372+beat*.357
  if(stageIndex===3)land(t,still)
  group.updateMatrixWorld()
  return mixPose(fieldView,closer,approach)
 }
 function next(){
  if(!active)return
  if(stageIndex===3)fly()
  else switchTo(stageIndex+1)
 }
 fieldButton.onclick=()=>enter(0)
 for(const b of buttons)b.onclick=()=>switchTo(+b.dataset.tick)
 sun.onclick=next
 $('bedReturn').onclick=()=>{leave();onReturn()}
 return {field,enter,leave,tap,move,release,update,hint:()=>ideas[stageIndex],
  get index(){return stageIndex},get eaten(){return food},get live(){return active},
  get depth(){return blend(2.12,.961,ease(0,.537,arrival))},get nectarGap(){return gap},get display(){return group},get wings(){return butterfly}}
}
