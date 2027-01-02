import {playWidth as innerWidth,playHeight as innerHeight} from './viewport.js'
// One space, several freely repeatable actions. Keep the garden out of the
// initial GPU budget. All picks, water and balance use the same world camera.
import {rearGarden,frame,cameraBox,fieldView} from './garden-world.js'
import {prepareInParts} from './approach.js'
import {visitor,timeStrip,cycleUI} from './cycle.js'
import {scales} from './scale.js'
import {weighingButton,rail,bottomTray} from './shelf.js'
import {observation} from './observe.js'
import {rinsing} from './rinse.js'
import {workFocus} from './focus.js'
import {located} from './crop-book.js'
import {picking} from './picking.js'
import {vignette,noun} from './leaf-print.js'

const order=['mu','baechu','eggplant','cucumber']
const $=s=>document.getElementById(s)
const arrow='<svg class="plumeArrow" viewBox="0 0 40 60" width="40" height="60" aria-hidden="true"><path d="M5 22L20 5 35 22 M20 6V47" stroke="#6f3a14" stroke-width="10" stroke-linejoin="round" stroke-linecap="round" fill="none"/><path d="M5 22L20 5 35 22 M20 6V47" stroke="#ffeb83" stroke-width="6" stroke-linejoin="round" stroke-linecap="round" fill="none"/><circle cx="20" cy="53" r="3.7" fill="#fff4b5"/></svg>'
const replay='<svg viewBox="0 0 32 32" width="27" height="27" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="3" aria-hidden="true"><path d="M6 16A10 10 0 1 1 8 22M4 9L5 17 13 15"/></svg>'
const hand='<svg viewBox="0 0 50 50" width="39" height="39" aria-hidden="true"><circle cx="16" cy="16" r="12" fill="#fff1ae" stroke="#bd5419" stroke-width="2.4"/><path d="M20 33L13 18Q11 12 16 12Q19 12 20 15L24 23Q27 19 31 22Q35 20 38 24Q44 24 46 34C48 46 32 51 24 45L11 37Q7 31 13 31Z" stroke-width="2.8" stroke="#844117" fill="#ffd897" stroke-linejoin="round"/><path d="M24 23L26 27M31 22L33 26M38 24L39 27" stroke="#d57725" stroke-width="2.2" stroke-linecap="round" /></svg>'

export function garden({scene:street,ui,journal,notify,save,cue}){
 let env,field,water,showcase,bug,balance,intent=null,focus=workFocus(),cam,still=false,id='mu',phase='field',elapsed=0,where='plot',lastMsg=''
 const clean=()=>journal.record
 ui.innerHTML=cycleUI()+rail()+`
 <div class="glassHandle" id="littleGlass" hidden aria-hidden="true"><canvas></canvas></div>
 <div id="sowCue" aria-hidden="true"><span>`+arrow+`</span><i></i></div>
 <div id="tussleBar" class="gardenDock">
  <div id="leafHint" role="status" aria-live="polite"></div>
  <div id="greens">
    <div class="seedBox" role="group" aria-label="채소 고르기">`+order.map(key=>
     '<button class="seed" aria-label="'+noun[key]+' 고르기" data-seed="'+key+'" aria-pressed="false">'+vignette(key)+'<span>'+noun[key]+'</span></button>'
    ).join('')+`</div>
    <button id="pluck" class="honey">`+hand+`<span></span></button>`+weighingButton('weighBed')+`
  </div>
  <div id="justPicked" class="budChoices" hidden>
    <button id="backToField" class="navy">`+replay+`다른 채소</button>
    <button id="washHere" class="honey"><svg width="37" height="37" viewBox="0 0 48 48" aria-hidden="true"><path d="M26 3C24 12 9 19 9 31A15 14 0 0 0 39 31C39 21 28 12 26 3Z" fill="#2498b3" stroke="#23373f" stroke-width="2.5"/><path d="M26 14Q12 29 20 37Q25 41 31 37Q39 28 26 14" fill="#79d6e8"/><path d="M23 19Q17 24 17 29" stroke-linecap="round" stroke="#f5fff5" stroke-width="4"/></svg>씻어 보기</button>
    <button id="tipScoop" class="honey"><svg width="39" height="39" viewBox="0 0 50 50" aria-hidden="true"><path d="M22 22Q33 20 37 11Q39 6 44 9Q50 12 42 15Q35 21 26 28" stroke="#61331e" stroke-width="2.8" fill="#db8332"/><path d="M4 26Q2 43 18 43Q35 42 34 26Z" fill="#d57a26" stroke="#682f17" stroke-width="2.6"/><ellipse cx="19" cy="26" rx="15.6" ry="7" fill="#78dde3" stroke="#7a3e18" stroke-width="2.3"/><path d="M11 26Q19 23 23 25" stroke="#fffce4" stroke-width="2.8" fill="none" stroke-linecap="round"/></svg>물 붓기</button>
    `+weighingButton('weighNow')+`
    <button id="insideVeg" class="honey"><svg width="37" height="37" viewBox="0 0 48 48" aria-hidden="true"><g transform="rotate(-18 12 24)"><ellipse cx="13" cy="24" rx="9" ry="18" fill="#ffffbb" stroke="#427131" stroke-width="3.4"/><path d="M12 11Q6 26 12 37" fill="none" stroke="#d2c050" stroke-width="3"/><path d="M14 13L15 16M14 21L15 24M14 29L15 32" fill="none" stroke="#9f8226" stroke-linecap="round" stroke-width="2.5"/></g><g transform="rotate(18 35 24)"><ellipse cx="35" cy="24" rx="9" ry="18" fill="#fbf8ac" stroke="#486b27" stroke-width="3.4"/><path d="M36 12Q42 26 36 37" fill="none" stroke="#c0b33d" stroke-width="3"/><path d="M34 13L33 16M34 21L33 24M34 29L33 32" fill="none" stroke="#997a22" stroke-linecap="round" stroke-width="2.5"/></g></svg>속 보기</button>
    <button id="flipVeg" class="navy"><span></span></button>
    <button id="lensVeg" class="honey" aria-pressed="false"><svg width="34" height="34" viewBox="0 0 48 48" aria-hidden="true"><path d="M29 28L42 41" stroke="#5d3016" stroke-width="10" stroke-linecap="round"/><path d="M29 28L42 41" stroke="#cc7835" stroke-width="5" stroke-linecap="round"/><circle cx="19" cy="19" r="16" fill="#6fb9c9" stroke="#522914" stroke-width="3"/><circle cx="19" cy="19" r="12.6" fill="#85dce2" stroke="#f7e8ad" stroke-width="2.1"/><path d="M11 17Q12 11 19 10" stroke="#fff8da" fill="none" stroke-width="3" stroke-linecap="round"/></svg><span>돋보기</span></button>
  </div>`+timeStrip(replay)+bottomTray(replay)+`
 </div>`
 const message=$('leafHint'),pop=$('pluck'),seeds=$('greens'),choices=$('justPicked')
 const finger=$('sowCue'),badges=[...seeds.querySelectorAll('.seed')]
 function tell(note){
  if(note!==lastMsg){
   message.textContent=note;lastMsg=note
  }
 }
 function refresh(){
  for(let b of badges){
   b.setAttribute('aria-pressed',String(b.dataset.seed===id))
   b.classList.toggle('gathered',!!clean()[located[b.dataset.seed]])
  }
 }
 function put(state,key,note){
  const changed=phase!==state||id!==key
  id=key;phase=state
  ui.dataset.phase=phase;ui.dataset.vegetable=key
  $('zone').dataset.garden=where
  if(changed)elapsed=0
  tell(note)
  pop.querySelector('span').textContent=noun[key]+(key==='mu'?' 뽑기':key==='baechu'?' 거두기':' 따기')
  seeds.hidden=!['field','tug'].includes(phase)
  choices.hidden=!['held','wash','pour','clean','slice','skin','open'].includes(phase)
  $('washHere').hidden=phase!=='held'
  $('tipScoop').hidden=!['wash','pour'].includes(phase)
  $('tipScoop').disabled=phase==='pour'
  $('insideVeg').hidden=phase!=='clean'
  $('weighBed').disabled=phase!=='field'
  $('weighNow').hidden=!['held','clean'].includes(phase)
  $('flipVeg').hidden=!['skin','open'].includes(phase)
  $('flipVeg').querySelector('span').textContent=phase==='open'?'겉 보기':'속 보기'
  $('lensVeg').hidden=phase!=='open'
  const glass=!!showcase?.lens.active
  $('lensVeg').setAttribute('aria-pressed',String(glass))
  $('lensVeg').querySelector('span').textContent=glass?'내려놓기':'돋보기'
  refresh()
 }
 for(const b of badges)b.onclick=()=>{
  if(phase==='field'){cue('wood',.42);field.select(b.dataset.seed)}
 }
 pop.onclick=()=>{if(phase==='field')field.collect(id)}
 $('backToField').onclick=()=>{cue('wood',.39);reset(id)}
 $('washHere').onclick=rinse
 function rinse(){
  if(phase!=='held'||where!=='plot')return
  cue('wood',.57)
  where='basin';ui.dataset.placeName=where
  water.begin(field.leave())
 }
 $('tipScoop').onclick=()=>water.pour()
 $('insideVeg').onclick=()=>{
  if(phase!=='clean'||where!=='basin')return
  cue('flap',.481)
  where='table';ui.dataset.placeName=where
  showcase.start(water.leave())
 }
 $('flipVeg').onclick=()=>showcase.swap()
 $('lensVeg').onclick=()=>showcase.toggle()
 function compare(previous=null){
  if(!['field','held','clean'].includes(phase))return
  const source=where
  const object=phase==='held'?field.leave():phase==='clean'?water.leave():null
  cue('wood',.39)
  bug.leave();intent=null
  if(source==='plot')water.reset()
  where='scale';ui.dataset.placeName=where
  finger.hidden=true
  balance.begin(id,source,object,previous)
 }
 $('weighBed').onclick=()=>compare()
 $('weighNow').onclick=()=>compare()
 function reset(key){
  intent=null
  balance?.reset()
  bug?.leave()
  showcase?.reset()
  water?.reset()
  where='plot'
  ui.dataset.placeName=where
  field.reset(key)
  elapsed=0
 }
 let firstCrop=null
 const building=prepareInParts(function*(){
  env=yield* rearGarden(street)
  yield
  field=picking(env,put,cue,save)
  yield
  field.prepare(firstCrop)
  yield
  water=rinsing(env,put,cue,save)
  yield
  showcase=observation(env,put,cue,save,$('littleGlass'))
  yield
  bug=visitor(env,(stage,label)=>put(stage,id,label),cue,save,()=>{
   where='leaf';ui.dataset.placeName=where;finger.hidden=true;water.reset();intent=null
  },()=>reset(id))
  yield
  balance=scales(env,put,cue,save,reset)
 })
 function prepare(d){
  firstCrop??=order.includes(d.lens)?d.lens:'mu'
  return building.step()?env.scene:null
 }
 function enter({lens}){
  firstCrop??=order.includes(lens)?lens:'mu'
  building.finish()
  reset(order.includes(lens)?lens:'mu')
  if(lens==='butterfly')bug.enter(0)
  if(lens==='scales')compare(clean().scaleProof||null)
 }
 function exit(){
  intent=null
  field?.leave();water?.reset();bug?.leave();balance?.reset()
  showcase?.reset();showcase?.lens.release()
  focus.release();cam=null;finger.hidden=true
  delete $('zone').dataset.garden
 }
 function tap(u,v){
  if(where==='plot'){
   if(phase==='field'||phase==='held'){
    const pool=water.inReach(cam,u,v)
    if(pool||balance.visibleAt(cam,u,v)){intent={u,v,pool,range:0,phase};return}
   }
   field.begin(u,v)
  }
  if(where==='basin')water.tap(u,v)
  if(where==='table')showcase.tap(u,v)
  if(where==='leaf')bug.tap(u,v)
  if(where==='scale')balance.tap(u,v)
 }
 function move(u,v){
  if(intent){
   intent.range=Math.max(intent.range,Math.hypot((u-intent.u)*innerWidth,(v-intent.v)*innerHeight))
   if(intent.phase==='held'&&intent.range>=11){
    field.begin(intent.u,intent.v);intent=null
   }else return
  }
  if(where==='plot')field.move(u,v)
  if(where==='basin')water.move(u,v)
  if(where==='table')showcase.move(u,v)
  if(where==='leaf')bug.move(u,v)
  if(where==='scale')balance.move(u,v)
 }
 function up(cancelled=false){
  if(intent){
   const act=!cancelled&&intent.range<11&&where==='plot'&&phase===intent.phase
   const {pool}=intent
   intent=null
   if(!act)return
   if(!pool)compare()
   else if(phase==='held')rinse()
   else{
    water.disturb(pool)
    tell('여기서 씻을 채소를 하나 골라 봐요.')
   }
   return
  }
  if(where==='plot')field.release(cancelled)
  if(where==='basin')water.release(cancelled)
  if(where==='table')showcase.release(cancelled)
  if(where==='leaf')bug.release(cancelled)
  if(where==='scale')balance.release(cancelled)
 }
 function tick(dt,t,view,reduced){
  cam=view;still=reduced
  elapsed+=dt;env.wind(still?0:t)
  const rect=cameraBox()
  if(where==='scale'){
   balance.tick(dt,t,cam,still,rect)
   finger.hidden=true
   return
  }
  if(where==='leaf'){
   const pose=bug.update(dt,t,still)
   if(innerHeight>540){
    rect.y+=34;rect.h-=34
   }
   frame(cam,pose,rect)
   finger.hidden=true
   return
  }
  if(where==='table'){
   const pose=showcase.update(dt,t,cam,still)
   frame(cam,pose,rect)
   showcase.afterFrame(rect)
   finger.hidden=true
   return
  }
  if(where==='basin'){
   const pose=water.update(dt,t,cam,still)
   frame(cam,pose,rect)
   finger.hidden=true
   return
  }
  frame(cam,fieldView,rect)
  field.update(dt,t,cam,still)
  water.idle(dt,t,still)
  bug.field(dt,cam,still,phase==='field'&&!field.dragging)
  finger.hidden=phase!=='field'||field.dragging
  if(!finger.hidden){
   const pt=field.ring(),x=pt.x,y=pt.y
   const size=Math.max(52,Math.min(112,Math.min(rect.h,rect.w)*.188))
   const side=x<rect.w*.51?-1:1
   finger.style.cssText='left:'+x+'px;top:'+y+'px;--span:'+size+'px;--lean:'+side
   finger.classList.toggle('pullDown',!pt.up)
  }
 }
 function render(renderer){
  focus.render(renderer,env.scene,cam,where==='scale'?balance.depth:where==='leaf'?bug.depth:where==='table'?showcase.depth:where==='basin'?water.depth:field.focusDepth)
  if(where==='basin')showcase.prepare(water.current,id,renderer,cam,focus)
  if(where==='table')showcase.lens.draw(renderer,env.scene,cam)
 }
 function hint(){
  if(where==='leaf')return bug.hint()
  if(where==='scale')return balance.hint()
  if(where==='table')return showcase.hint()
  if(phase==='clean')return '반짝반짝 깨끗해졌어요. 손가락으로 돌려 가며 살펴보세요.'
  if(where==='basin')return '흙 묻은 곳을 손가락으로 문질러 보세요. 표주박을 누르면 물이 쏟아져요.'
  if(phase==='held')return '채소를 옆으로 밀면 빙글빙글 돌아가요. 위아래로도 돌려 보세요.'
  return '무와 배추는 위로 쑥! 가지와 오이는 아래로 톡! 채소를 한 번만 눌러도 제가 도와드릴게요.'
 }
 return {prepare,enter,exit,tick,tap,move,up,hint,render,
  discardSurfaces(){focus.release();showcase?.discard()},
  get scene(){return env?.scene},get phase(){return phase},get vegetable(){return id},
  get garden(){return env},get held(){return field.current},get basin(){return water?.basin},get viewPair(){return showcase},get bug(){return bug},get scale(){return balance}}
}
