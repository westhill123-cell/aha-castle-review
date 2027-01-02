import {playWidth as innerWidth,playHeight as innerHeight} from './viewport.js'
import {cuts,miniature} from './kite-paper.js'
import {fitLabel} from './wind-signs.js'
import {fitting} from './kite-frame.js'
import {playground} from './breeze.js'
import {longLine,shortLine} from './flight.js'

const $=id=>document.getElementById(id)
const {abs,min,max}=Math
const cloths=['방패연','가오리연','그림연']
const boards=['머리살을 붙여요.','가운데를 세로로 이어요.','허리살을 가로로 붙여요.','한쪽 모서리까지 이어요.','반대쪽도 붙여요.']
const rods={shield:boards,ray:['위에서 아래로 이어요.','양쪽 날개를 이어요.'],art:['위에서 아래로 이어요.','양쪽을 가로질러요.','모서리를 이어요.','반대쪽도 붙여요.']}
const first={shield:'한가운데 구멍이 뻥 뚫렸어요.',ray:'제비가 날개를 활짝 폈어요.',art:'그림전의 그림으로 만든 연이에요.'}
const choices=cuts.map((id,i)=>'<button data-wings="'+id+'" type="button"><canvas aria-hidden="true" width="165" height="165"></canvas><span>'+cloths[i]+'</span></button>').join('')
const command=(id,verb,go=false)=>'<button type="button" id="'+id+'" class="kiteKey '+(go?'sunny':'navy')+'">'+verb+'</button>'
const labels=['멈춤','살랑','쌩쌩']
const winds=labels.map((s,i)=>'<button type="button" data-air="'+i+'" aria-label="바람 '+s+'">'+fitLabel('air'+i)+'<b>'+s+'</b></button>').join('')
const views=['follow','reel','aloft'].map((s,i)=>'<button data-watch="'+s+'" type="button">'+fitLabel(s)+'<b>'+['연 옆','땅에서','하늘에서'][i]+'</b></button>').join('')
function build(ui){
 ui.innerHTML='<div class="kiteStack" id="wingPicks" aria-label="연 고르기">'+choices+'</div>'+
 '<div id="flyKeys"><div id="airBox" class="kiteStack" aria-label="바람 바꾸기"><span>바람</span>'+winds+'</div>'+
 '<div id="viewBox" class="kiteStack" aria-label="시선 바꾸기">'+views+'</div></div>'+
 '<div id="kiteDock"><div id="kiteHint" role="status"></div><div id="skyButtons">'+
 command('turnKite','뒤집기')+command('fitSpars','연 만들기')+command('goFly','연 날리기',true)+
 command('ribsBack','연 고르기')+'<b id="slatCount"></b>'+command('setRib','대나무 살 붙이기',true)+
 command('kiteChoose','다른 연')+command('reelDown','실 감기')+
 '<div id="threadScale"><div class="gaugeTop">'+fitLabel('spool')+'<span></span></div><div class="gaugeLine"><i></i></div></div>'+
 command('reelUp','실 풀기',true)+'</div></div>'+
 command('toPrinter','내 그림 찍기')
}
const mark=key=>key==='shield'?'kShield':key==='ray'?'kRay':'kArt'
function speak(node,line){if(node.textContent!==line)node.textContent=line}
export function kites({walk,ui,journal,cue,save,goAcross}){
 const record=journal.record
 let bench=null,yard=null,active=false
 let stage='pick',kind='shield',hand=null,drag=null,delay=0,sceneTime=0,cam=null,lastCue=-2
 let lastSeen=''
 let currentProof
 const echo=()=>currentProof
 const oldPaper=()=>!!record.pressProof&&(currentProof?.kind!==record.pressProof.kind||currentProof?.press!==record.pressProof.press)
 function refresh(){
  for(const b of $('wingPicks').children)miniature(b.querySelector('canvas'),b.dataset.wings,echo())
 }
 const pulse=(key)=>{
  if(sceneTime-lastCue>.167){cue(key);lastCue=sceneTime}
 }
 function init(){
  if(bench)return
  bench=fitting(walk);yard=playground(walk)
  build(ui)
  const prepare=(e,dir)=>{
   e.onpointerdown=event=>{
    if(!active||stage!=='flight'||event.button!==0||hand)return
    event.preventDefault()
    const key=event.pointerId
    hand={key,e,dir,time:0,on:false}
    e.setPointerCapture(key)
   }
   const letgo=event=>{
    if(!hand||event.pointerId!==hand.key)return
    const temp=hand
    hand=null
    if(stage==='flight'){
     if(temp.on)yard.session.releaseKey()
     else if(event.type==='pointerup')shortTurn(temp.dir)
    }
   }
   e.onpointerup=e.onpointercancel=e.onlostpointercapture=letgo
   e.onclick=event=>{if(!event.detail&&active&&stage==='flight')shortTurn(dir)}
  }
  prepare($('reelDown'),-1);prepare($('reelUp'),1)
 }
 function say(s,hold=2.4){
  delay=hold;speak($('kiteHint'),s)
 }
 function shortTurn(dir){
  const session=yard.session
  const {length,goal}=session.state
  if(dir===1&&length>=longLine-.04||dir===-1&&length<=shortLine+.04){
   session.pull(dir*longLine)
   say(dir===1?'실을 끝까지 풀었어요.':'실을 다 감았어요.',1.2)
   return
  }
  // Quick successive taps keep paying out line. Reversing the direction
  // on a moving spool starts from the actual current length.
  session.pull((dir*(goal-length)>0?0:length-goal)+dir*1.637)
  pulse('wood')
  say(dir===1?'얼레에서 실이 스르르 풀려요.':'실을 감으면 연이 가까워져요.',1.569)
 }
 function hud(){
  const flight=stage==='flight',making=stage==='make'
  ui.dataset.page=stage
  $('wingPicks').hidden=flight||making
  $('flyKeys').hidden=!flight
  for(const el of $('wingPicks').children)el.setAttribute('aria-pressed',String(el.dataset.wings===kind))
  for(const k of ['turnKite','fitSpars','goFly'])$(k).hidden=flight||making
  for(const k of ['slatCount','ribsBack','setRib'])$(k).hidden=!making
  for(const k of ['kiteChoose','reelUp','reelDown','threadScale'])$(k).hidden=!flight
  $('toPrinter').hidden=kind!=='art'||flight||making
  $('toPrinter').textContent=oldPaper()?'새 그림 붙이기':'내 그림 찍기'
  $('turnKite').textContent=bench.back?'앞면 보기':'뒤집기'
  $('fitSpars').textContent=stage==='done'?'다시 만들기':'연 만들기'
  $('zone').textContent=flight?'바람마당':stage==='make'?'연 가게':cloths[cuts.indexOf(kind)]
  if(flight){
   const {state}=yard.session
   for(const el of $('airBox').querySelectorAll('button'))el.setAttribute('aria-pressed',String(+el.dataset.air===state.wind))
   for(const el of $('viewBox').children)el.setAttribute('aria-pressed',String(el.dataset.watch===yard.mode))
  }
 }
 function select(key){
  if(stage==='flight')yard.clear()
  kind=key;hand=drag=null;stage='pick';lastSeen=''
  bench.select(key,echo())
  hud()
  say(key==='art'&&echo()?'직접 찍은 그림이 연에 붙었어요.':first[key],4)
 }
 function enter({lens}){
  init();active=true
  // A notebook page keeps the actual press marks used for that kite.
  // The shop itself displays the latest impression.
  const saved=(lens==='last'||lens==='launch')&&record.kiteTag
  currentProof=saved?.key==='art'?saved.proof:record.pressProof
  refresh()
  const key=cuts.includes(lens)?lens:saved?saved.key:lens==='launch'?'ray':echo()?'art':record.kiteTag?.key||'shield'
  select(key)
  if(lens==='launch')launch()
 }
 function stop(){
  if(stage==='flight'&&yard?.session){
   yard.session.loosen()
   if(hand?.on)yard.session.releaseKey()
  }
  if(drag?.make)bench.cancelTrace()
  drag=hand=null
 }
 function exit(){
  active=false;stop();bench?.close();yard?.clear();cam=null
 }
 function feedback(){
  const n=bench.count
  speak($('slatCount'),n+' / '+bench.max)
  if(n<bench.max)say('점선을 톡! '+rods[kind][n],64)
  else say('마지막 살을 붙여요.',2)
 }
 function placeRib(){
  if(stage!=='make')return
  if(!bench.attach())return
  cue('wood');feedback()
 }
 function tag(){return kind==='art'&&echo()?{key:kind,proof:echo()}:{key:kind}}
 function launch(){
  bench.close()
  hand=drag=null;stage='flight'
  yard.start(kind,echo())
  lastSeen=''
  hud()
  cue('flap')
  say('연이 둥실! 실을 더 풀어 볼까요?',3.94)
 }
 function learn(){
  if(stage!=='flight')return
  const p=yard.session.state
  if(p.y>2.5&&!lastSeen){
   save({[mark(kind)]:1,kiteTag:tag()})
   lastSeen=kind
  }
  if(p.y>2.5&&yard.mode==='aloft'&&!record.windLook)save({windLook:1})
  if(p.wind===0&&p.y<.66&&p.highest>2.5&&!record.windPause)save({windPause:1})
 }
 function steady(dt){
  const p=yard.session.state
  if(hand){
   hand.time+=dt
   if(hand.time>.213&&!hand.on){
    yard.session.hold(hand.dir);hand.on=true;delay=0
   }
  }
  if(abs(p.rate)>.1)pulse('rub')
  const meter=$('threadScale')
  const number=Math.round(p.length*10)/10
  speak(meter.querySelector('span'),number.toFixed(1)+' m')
  meter.style.setProperty('--amount',(p.length/longLine*100).toFixed(2)+'%')
  meter.style.setProperty('--rotation',-p.rolled.toFixed(3)+'rad')
  if(delay>0)return
  const text=p.wind===0?p.y<.71?'바람을 다시 불게 해 볼까요?':'바람이 잦아들자 연이 내려와요.'
   :hand?.on&&hand.dir===1&&p.length>longLine-.04?'실을 끝까지 풀었어요.'
   :hand?.on&&hand.dir===-1&&p.length<shortLine+.04?'실을 다 감았어요.'
   :yard.mode==='aloft'?'연이 보는 한양이에요. 성문이 보이나요?'
   :p.length>8.929?'하늘에서 한양을 내려다볼까요?'
   :p.length<1.985?'실 풀기를 길게 눌러 보세요.'
   :yard.mode==='reel'?'실을 감고 풀 때 얼레를 보세요.'
   :p.wind===2?'바람이 세요. 연줄을 한번 당겨 봐요.'
   :'연을 옆으로 끌어 보세요.'
  speak($('kiteHint'),text)
 }
 function click(e){
  const b=e.target.closest('button')
  if(!active||!b||b.hidden||b.disabled||!ui.contains(b))return
  if(b.dataset.wings){
   if(!['pick','done'].includes(stage))return
   if(kind!==b.dataset.wings){
    select(b.dataset.wings);cue('flap')
   }
   return
  }
  if(stage==='flight'){
   if(b.dataset.air!==undefined){
    const which=Number(b.dataset.air)
    yard.session.setWind(which);cue('flap')
    say(['바람을 멈췄어요. 연줄도 살펴봐요.','바람이 살랑살랑 불어요.','쌩쌩 부는 바람에 연줄이 팽팽해져요.'][which],2.5)
    hud()
   }
   if(b.dataset.watch){
    const name=b.dataset.watch
    if(name===yard.mode)return
    stop();yard.setView(name)
    hud();delay=0;cue('flap')
   }
   if(b.id==='kiteChoose')select(kind)
   return
  }
  switch(b.id){
   case 'turnKite':
    bench.flip();cue('flap');hud();delay=0;break
   case 'fitSpars':
    stage='make';bench.build();cue('flap');hud();feedback();break
   case 'setRib':placeRib();break
   case 'ribsBack':select(kind);break
   case 'goFly':launch();break
   case 'toPrinter':
    if(oldPaper()){
     currentProof=record.pressProof;refresh();select('art');cue('flap')
    }else goAcross('woodcut')
    break
  }
 }
 ui.addEventListener('click',click)
 window.addEventListener('blur',stop)
 function tap(u,v){
  if(stage==='make'){
   drag={make:true,hit:bench.match(u,v,cam)}
  }else if(stage==='flight')drag={u,v}
  else drag={u,v,angle:bench.angle}
 }
 function move(u,v){
  if(!drag)return
  if(drag.make){
   drag.hit=bench.match(u,v,cam)||drag.hit
   return
  }
  const dx=u-drag.u,dy=v-drag.v
  if(stage==='flight'){
   yard.session.tug(dx*4.3,Math.min(.6,abs(dx)*1.65+abs(dy)*1.21))
   if(abs(dx)>.099&&!drag.tugged&&yard.session.state.wind>0){
    drag.tugged=true;pulse('flap')
    say(dx>0?'오른쪽으로 줄을 당겼어요.':'왼쪽으로 줄을 당겼어요.',1.23)
   }
  }else{
   bench.rotate(drag.angle+dx*6.53)
   drag.moved=abs(dx)>.023||drag.moved
  }
 }
 function up(cancel=false){
  if(!drag)return
  if(drag.make){if(!cancel&&drag.hit)placeRib();else bench.cancelTrace()}
  else if(stage==='flight')yard.session.loosen()
  else{
    if(!cancel&&!drag.moved){bench.flip();cue('flap')}
    else bench.rotate(cancel?drag.angle:bench.angle,true)
    hud();delay=0
  }
  drag=null
 }
 function box(){
  // CSS places the controls at the sides even when a book makes the remaining scene taller.
  const w=innerWidth,h=innerHeight,land=!matchMedia('(orientation:portrait),(max-width:480px)').matches
  const flight=stage==='flight'
  const h0=h<493&&land?53:78
  let top=h0
  if(!land&&stage!=='make'){
   const a=$(flight?'viewBox':'wingPicks').getBoundingClientRect()
   top=max(h0,a.bottom+6)
  }
  const bottom=!land&&!$('toPrinter').hidden?$('toPrinter').getBoundingClientRect().top:$('kiteDock').getBoundingClientRect().top
  const offset=land?(h<520?76:min(138,.144*w)):2
  return {x:offset,y:top,w:max(119,w-2*offset),h:max(146,bottom-top-7)}
 }
 function tick(dt,t,camera,rm){
  cam=camera;delay=max(0,delay-dt);sceneTime=t
  if(stage==='flight'){
   steady(dt)
   yard.tick(dt,t,cam,box(),rm)
   learn()
  }else{
   if(delay<=0&&stage!=='make')speak($('kiteHint'),bench.back?'연을 받치는 대나무를 연살이라고 해요.':'손가락으로 돌려 볼 수 있어요.')
   const done=bench.advance(dt,t,cam,rm,box())
   if(stage==='make'){
    $('setRib').disabled=bench.busy
    if(done){
     stage='done';save({frameKite:1,kiteTag:tag()});hud()
     say('연살을 다 붙였어요. 이제 날려 봐요!',4)
     cue('flap')
    }
   }
  }
 }
 function render(renderer,cam){
  if(stage==='flight')renderer.render(walk.scene,cam)
  else bench.draw(renderer,cam)
 }
 function hint(){
  if(stage==='make')return '동그라미 두 개를 잇는 점선을 짚으면 대나무 살이 붙어요. 아래 버튼을 눌러도 돼요.'
  if(stage==='flight')return '실을 감는 도구를 얼레라고 해요. 바람을 멈추면 어떻게 될까요? 연줄도 잘 살펴보세요.'
  return '바로 날려도 좋아요. 연 만들기를 누르면 종이 뒤에 대나무 살을 붙여 볼 수 있어요.'
 }
 return {prepare(){init();return walk.scene},enter,exit,tap,move,up,tick,render,hint,
  discardSurfaces(){bench?.discardSurfaces()},
  get phase(){return stage},get sheet(){return currentProof},get key(){return kind},get yard(){return yard},get table(){return bench},
  get guides(){return bench.guides(cam)}}
}
