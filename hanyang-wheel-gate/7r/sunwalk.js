import {playWidth as innerWidth,playHeight as innerHeight} from './dawn/viewport.js'
import {icon} from './symbols.js'
import {animalFace} from './animals.js'
import {animalHours,timeStamp} from './almanac.js'
import {observation} from './14_Shadow/sundial.js'

const hourName=h=>{
 const min=Math.round(h*60),a=Math.floor(min/60),m=min%60
 if(a===12&&m===0)return '한낮 12시'
 return (a<12?'오전 ':'오후 ')+(a>12?a-12:a)+'시'+(m?' '+m+'분':'')
}
const picture=(type,draw)=>'<svg aria-hidden="true" viewBox="0 0 64 64">'+draw+'</svg>'+type
const stick=picture('막대','<path fill="#904f2d" d="M5 35v9c0 18 54 18 54 0v-9"/><ellipse cx="32" cy="35" rx="27" ry="15" fill="#ffde83" stroke="#a7662a" stroke-width="3"/><path stroke="#88412e" stroke-width="4" stroke-linecap="round" d="M32 36l-17 -2"/><path stroke="#622d13" stroke-width="6" d="M32 36V12"/><circle fill="#e9641f" cx="32" cy="11" r="6"/>')
const sky=picture('하늘','<circle cx="32" cy="32" r="29" fill="#4299ad"/><circle cx="36" cy="24" r="14" fill="#ffbb34" stroke="#ffeb94" stroke-width="4"/><path fill="#fff" d="M8 42Q4 33 15 33C12 23 33 20 35 32Q47 30 45 40Q54 40 50 45H9"/>')
const uiText='<div class="sunHeading"><div class="cue" id="sunCue" aria-live="off"></div><button id="hours" aria-haspopup="dialog"><i></i><strong>동물 시계</strong></button></div><div class="bench"><div class="action lensRow">'+
 '<button data-lens="bowl">'+icon('sun')+'앙부일구</button><button data-lens="stick">'+stick+'</button><button data-lens="sky">'+sky+'</button></div>'+
 '<div class="timeDial"><input type="range" aria-label="해의 시각" min="540" max="900" step="1" id="sunSlider" value="600">'+
 '<div class="solarTimes"><button data-hour="9">아침</button><button data-hour="12">한낮</button><button data-hour="15">오후</button></div></div>'+
 '<div class="action"><button id="sunPrint" class="edit">겹쳐 보기</button><button id="sunRide" class="next">아침부터 보기</button></div></div>'
const clamp=(a,l,h)=>Math.max(l,Math.min(h,a))
export function makeSun({ui,walk,journal,save,THREE:T}){
 ui.innerHTML=uiText
 const panel=s=>ui.querySelector(s),buttons=ui.querySelectorAll('[data-lens]'),choices=ui.querySelectorAll('[data-hour]')
 const cue=panel('#sunCue'),dial=panel('#sunSlider'),ride=panel('#sunRide'),overlay=panel('#sunPrint')
 const light=walk.day,tip=new T.Vector3()
 const hours=panel('#hours'),clock=animalHours(h=>{
  change(lens==='stick'?'stick':'bowl')
  set(h);activeCam?.updateMatrixWorld()
 },()=>note('sunDay'))
 let lastAnimal=-1
 let activeCam=null
 let hour=10,lens='bowl',playing=false,compare=false,hand=false,stage=0
 let lookAt=0,base=10,seen,previous='',cx=0,radius=1,framing='',angle=0,handsOn=false
 function note(key){if(!journal.record[key])save({[key]:1})}
 function setText(obj,s){if(obj.textContent!==s)obj.textContent=s}
 function paint(){
  const title=hourName(hour)
  const explain=compare?(lens==='bowl'?'동그라미와 그림자 끝을 봐요':'어느 그림자가 가장 짧아요?'):
   lens==='sky'?(hour===12?'해가 가장 높이 떴어요':hour<12?'해가 점점 높이 떠요':'해가 서쪽으로 기울어요'):
   lens==='stick'?(hour===12?'지금 그림자가 가장 짧아요':handsOn?'그림자 끝이 어디로 갈까요?':'그림자 끝을 옆으로 밀어 봐요'):
   (handsOn?'주황 점이 그림자 끝을 따라가요':'주황 점을 옆으로 밀어 봐요')
  const line='<b>'+title+'</b><span>'+explain+'</span>'
  if(previous!==line){cue.innerHTML=line;previous=line}
  const v=Math.round(hour*60)
  const stamp=timeStamp(v)
  if(stamp.i!==lastAnimal){
   lastAnimal=stamp.i
   hours.firstElementChild.innerHTML=animalFace(stamp.i,'hourButton')
   hours.setAttribute('aria-label',stamp.source+'의 '+stamp.animal+' · 열두 동물 시계 열기')
  }
  if(+dial.value!==v)dial.value=v
  dial.setAttribute('aria-valuetext',title)
  dial.style.setProperty('--pct',((hour-9)/6*100).toFixed(1)+'%')
  ride.setAttribute('aria-pressed',String(playing))
  setText(ride,playing?'잠깐 멈추기':'아침부터 보기')
  overlay.setAttribute('aria-pressed',String(compare))
  setText(overlay,lens==='sky'?'막대 그림자':compare?'하나만 보기':'겹쳐 보기')
  for(const el of buttons)el.setAttribute('aria-pressed',String(el.dataset.lens===lens))
  for(const el of choices)el.setAttribute('aria-pressed',String(+el.dataset.hour===hour))
  light.compare(compare)
  ui.dataset.lens=lens;ui.dataset.compare=String(compare)
 }
 function set(h,action=true){
  hour=clamp(Math.round(h*60)/60,9,15)
  light.set(hour)
  if(action){
   handsOn=true
   seen.min=Math.min(seen.min,hour);seen.max=Math.max(seen.max,hour)
   if(seen.max-seen.min>=1.5)note('sunTrack')
   if(lens==='bowl'&&Math.abs(hour-base)>.2)note('sunBowl')
   if(lens==='sky'&&Math.abs(hour-base)>.2)note('sunLane')
  }
  paint()
 }
 function change(v){
  playing=hand=false;compare=false;lens=v;base=hour;handsOn=false;framing=''
  set(hour,false)
 }
 ui.addEventListener('click',e=>{
  const el=e.target.closest('button')
  if(!el)return
  if(el===hours){playing=hand=false;paint();clock.open(hour);return}
  if(el.dataset.lens)change(el.dataset.lens)
  if(el.dataset.hour){playing=false;set(+el.dataset.hour)}
  if(el===overlay){
   if(lens==='sky'){change('stick');return}
   playing=false;compare=!compare
   if(compare)note('sunCompare')
   paint()
  }
  if(el===ride){
   playing=!playing
   if(playing){stage=0;compare=false;set(9)}
   else paint()
  }
 })
 dial.addEventListener('input',()=>{playing=false;set(+dial.value/60)})
 // Match the fingertip to the projected end of the shadow. A bowl and
 // a flat table have very different, non-linear scales near the rim.
 function aim(h){
  const {sun:p,shadow:q}=observation(37.57,h,.35)
  if(lens==='bowl')tip.set(-.555*p.east,1.48-.555*p.up,.555*p.north)
  else tip.set(1.88+.76*q.east,.76*.799,6.15-.76*q.north)
  return innerWidth*.5*(1+tip.project(activeCam).x)
 }
 function point(x,begin=false){
  const px=x*innerWidth
  if(begin){playing=false;hand=true;lookAt=px;angle=hour}
  if(!hand||!activeCam)return
  if(lens==='sky'){
   if(begin)paint()
   else set(angle+(px-lookAt)*4.7/radius)
  }else{
   let lo=9,hi=15
   for(let n=0;n<11;n++){
    const h=(lo+hi)/2
    if(aim(h)<px)lo=h;else hi=h
   }
   set((lo+hi)/2)
  }
 }
 function compose(cam){
  const w=innerWidth,h=innerHeight
  // Leave the entire diameter above the controls (or to their left in landscape).
  const dual=w>=990&&w/h>=1.25
  // Move the controls and the dial together across layout breakpoints.
  if(ui.hasAttribute('data-two-columns')!==dual)ui.toggleAttribute('data-two-columns',dual)
  const rect=ui.getBoundingClientRect(),wide=h<=570&&w/h>=1.3||dual
  const hash=[w,h,lens,rect.top,rect.left,lens==='sky'?hour:0].join('/')
  if(framing===hash)return
  framing=hash
  const top=wide?(h<500?55:78):h<600?66:81,end=wide?h-9:rect.top-7
  const room=Math.max(90,end-top),mid=top+room*.5
  cx=wide?rect.left*.5+3:w*.5
  activeCam=cam;cam.userData.loom={site:'sun'}
  radius=Math.min(room*.464,cx*.86)
  if(lens==='sky'){
   const p=observation(37.57,hour).sun,az=Math.atan2(p.east,-p.north)
   const desired=clamp(.79*room,.6*cx,1.42*cx)
   const dir=az*.64
   const pitch=.423
   cam.up.set(0,1,0)
   cam.position.set(-.1,3.64,-1.8)
   cam.lookAt(cam.position.x+Math.sin(dir),cam.position.y+Math.tan(pitch),cam.position.z+Math.cos(dir))
   cam.fov=2*Math.atan(h/(desired*2))*180/Math.PI
   cam.setViewOffset(w,h,w/2-cx,h/2-mid-room*.118,w,h)
  }else{
   const bowl=lens==='bowl',x=bowl?0:1.88,z=bowl?0:6.15
   const y=bowl?1.42:.598
   const span=bowl?.698:.643,tilt=bowl?1.34:2.03
   cam.up.set(0,0,-1)
   const focus=radius/span
   cam.fov=36
   const distance=h/(2*Math.tan(Math.PI/10)*focus)
   cam.position.set(x,y+distance*Math.sin(tilt),z+distance*Math.cos(tilt))
   cam.lookAt(x,y,z)
   cam.setViewOffset(w,h,w/2-cx,h/2-mid+(bowl?0:radius*.055),w,h)
  }
  cam.updateProjectionMatrix();cam.updateMatrixWorld()
 }
 function tick(dt,t,cam,reduced){
  if(playing){
   stage+=dt
   const s=stage<.6?0:stage<4?3*(stage-.6)/3.4:stage<5.1?3:stage<8.5?3+3*(stage-5.1)/3.4:6
   const next=reduced?s<1.5?9:s<4.5?12:15:Math.round((9+s)*60)/60
   if(hour!==next)set(next)
   if(stage>=9){playing=false;paint()}
  }
  compose(cam)
 }
 return {
  enter({lens:at}){
   hour=light.street;seen={min:hour,max:hour}
   change(at==='stick'||at==='compare'?'stick':'bowl')
   if(at==='compare'){compare=true;paint()}
   if(at==='animals')clock.open(hour)
  },
  exit(){hand=playing=false;activeCam=null;light.keep()},
  get paused(){return clock.openNow},
  tick,tap(x){point(x,true)},move(x){point(x)},up(){hand=false},
  hint(){
   if(lens==='stick')return '나무 막대를 똑바로 세웠어요. 아침과 한낮을 눌러 보세요. 바닥에 생긴 그림자가 언제 더 짧은가요?'
   if(lens==='sky')return '여기는 한양이에요. 동쪽에서 떠오른 해가 남쪽 하늘을 지나 서쪽으로 가요. 해가 가장 높이 떴을 때를 낮 12시로 잡았어요.'
   return '한양 길가에 둔 해시계예요. 시간 옆의 동물 그림을 눌러 보세요. 낮과 밤이 비슷한 날의 한양을 그려 놓았어요.'
  }
 }
}
