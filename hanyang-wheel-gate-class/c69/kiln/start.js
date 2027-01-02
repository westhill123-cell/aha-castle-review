import {blank,copy,smooth,clean,keys,readShelf,readDesk,write,saveShelf,version,sid,angleWrap,maximum,clamp} from './clay.js'
import {drawIcons} from './glyphs.js'
import {studio} from './bench.js'
import {hands} from './hands.js'
import {effects} from './sound.js'
import {library} from './library.js'
import {interfaceFor,el,all,hide} from './interface.js'
drawIcons()
function fail(msg){
 hide('safe',true);hide('firing',true);hide('guide',true)
 hide('loading',false);hide('retry',false)
 el('startup').textContent=msg
 el('retry').onclick=()=>location.reload()
}
function start(){
 const calm=matchMedia('(prefers-reduced-motion:reduce)').matches
 const canvas=el('bench'),previous=readDesk()
 const A={
  canvas,piece:previous?.piece||blank(),angle:previous?.angle||0,
  stage:previous?.stage||'shape',active:'',viewer:null,
  spin:!calm&&(!previous||previous.stage==='shape'),hand:'fine',pen:'brush',ink:2,tip:1,
  past:[],future:[],frozen:false,velocity:0,target:null,
  sound:effects(el('sound'))
 }
 if(A.stage==='ready'&&previous?.active){
  const saved=readShelf().items.find(x=>x.id===previous.active)
  if(saved)A.active=saved.id
 }
 const bench=A.bench=studio(canvas,A.piece)
 let frame=0,before=0,dirty=true,firedAngle=0,anim=0,storeWarn=false,view=0,desired=0,loss=false
 const paint=bench.paint,u=paint.u,normalTilt=.204
 const show=()=>{dirty=true;if(!frame&&!A.frozen&&!loss&&!document.hidden)frame=requestAnimationFrame(tick)}
 A.dirty=show
 Object.assign(A,interfaceFor(A))
 function save(){
  if(A.viewer||A.stage==='kiln')return true
  const ok=write(keys.desk,{version,piece:A.piece,angle:angleWrap(A.angle),stage:A.stage,active:A.active})
  if(!ok&&!storeWarn){A.toast('저장 공간이 부족해요. 닫으면 작업이 사라질 수 있어요.',4500);storeWarn=true}
  return ok
 }
 A.save=save
 function snapshot(){return {piece:copy(A.piece),stage:A.stage,angle:angleWrap(A.angle)}}
 A.snapshot=snapshot
 function keep(old){
  if(!old)return
  if(A.past.length>=50)A.past.shift()
  A.past.push(old);A.future=[];A.undoUI()
 }
 A.keep=keep
 const freeze=()=>{A.hands?.cancel();A.frozen=true;if(frame)cancelAnimationFrame(frame);frame=0}
 const unfreeze=()=>{before=0;A.frozen=false;show()}
 function clearMotion(){
  A.target=null;A.velocity=0;view=desired=0;bench.tilt(normalTilt)
  el('tilt').lastChild.textContent='위에서'
 }
 function sync(){
  bench.model(A.piece);paint.redraw(A.piece);bench.rot(A.angle)
  bench.kiln(A.stage==='kiln')
  u.painted.value=A.stage==='shape'?0:1
  u.heat.value=0;u.fired.value=A.stage==='ready'?1:0;u.guide.value=0
  A.ui();show()
 }
 function restore(v){
  clearMotion();A.piece=copy(v.piece);A.angle=v.angle;A.stage=v.stage
  A.spin=A.stage==='shape'&&!calm
  A.active=v.active||''
  sync();save()
 }
 function history(from,to){
  if(!from.length||A.stage==='ready'||A.stage==='kiln'||A.hands.active)return
  const target=from.pop()
  to.push(snapshot())
  restore(target)
  A.sound.hit('tap')
 }
 function turn(delta){
  A.spin=false;A.velocity=0
  A.target=A.angle+delta
  if(calm){A.angle=angleWrap(A.target);A.target=null;bench.rot(A.angle);save()}
  A.spinUI();show()
 }
 A.turn=turn
 A.hands=hands(A)
 function newWork(p=blank(),angle=0,stage='shape'){
  A.viewer=null;A.past=[];A.future=[];A.ink=2;A.tip=1;A.pen='brush';A.hand='fine'
  restore({piece:p,angle,stage})
 }
 function leaveView(){
  const old=A.viewer
  if(!old)return
  A.viewer=null
  restore(old)
 }
 function look(m){
  if(!A.viewer)A.viewer={...snapshot(),active:A.active}
  clearMotion();A.stage='ready';A.active=m.id;A.angle=m.angle
  A.piece=copy(m.piece);A.spin=false;sync()
 }
 function removed(id){
  if(A.viewer?.active===id)A.viewer={stage:'shape',piece:blank(),angle:0,active:''}
  if(A.active===id){
   if(A.viewer)leaveView()
   else newWork()
  }
  const draft=readDesk()
  if(draft?.active===id){if(A.viewer){A.viewer={stage:'shape',piece:blank(),angle:0,active:''};write(keys.desk,{version,...A.viewer})}else save()}
  A.counts()
 }
 A.library=library({freeze,unfreeze,show:look,removed,update:A.counts})
 function askNew(fn){
  const d=A.viewer
  if(d&&d.stage!=='ready'&&(JSON.stringify(d.piece)!==JSON.stringify(blank()))){
   A.library.confirm('작업대를 새로 쓸까요?','굽기 전에 두었던 흙은 사라져요. 선반에 구워 둔 작품은 그대로 남아요.','시작하기',fn)
  }else if(d?d.stage==='ready'&&!d.active:!A.active&&A.stage==='ready'){
   A.library.confirm('새로 빚을까요?','이 그릇은 아직 선반에 없어요. 새로 시작하면 이 작품은 사라져요.','새로 빚기',fn)
  }else fn()
 }
 function putAway(){
  const s=readShelf()
  if(s.unavailable){A.toast('기기에 저장할 수 없어요. 이 창에서 작품을 볼 수 있어요.',4300);return false}
  if(s.items.length>=maximum){
   A.toast('선반이 가득 찼어요. 작품 관리에서 한 자리를 비워 주세요.',4400)
   return false
  }
  if(!clean(A.piece)){A.toast('모양을 확인할 수 없어요. 작업대에 작품을 남겨 둘게요.');return false}
  const rec={id:sid(),no:s.seq+1,angle:angleWrap(A.angle),piece:copy(A.piece),image:bench.thumbnail(A.piece)}
  s.seq=rec.no;s.items.unshift(rec)
  if(!saveShelf(s)){A.toast('저장 공간을 확인해 주세요. 아직 선반에 올리지 못했어요.',4700);return false}
  A.active=rec.id
  A.ui();save()
  return true
 }
 function place(){
  const s=readShelf(),m=s.items.find(i=>i.id===A.active)
  if(!m){A.toast('저장한 작품을 찾을 수 없어요. 선반을 다시 열어 보세요.');return}
  s.chosen=A.active
  if(!saveShelf(s)){A.toast('기기에 전시 선택을 저장하지 못했어요.');return}
  save()
  location.assign('/stroll.html?view=jar&put=1')
 }
 const words=['흙을 천천히 말려요','가마에서 먼저 구워요','유약을 입혀요','다시 굽고 식혀요']
 function warmKiln(){
  if(!el('hearth').style.backgroundImage){
   el('hearth').style.backgroundImage='url(/pot/hearth.webp)'
  }
 }
 function fire(){
  if(A.stage==='kiln'||A.stage==='ready'||A.hands.active)return
  save();firedAngle=angleWrap(A.angle);clearMotion();warmKiln()
  anim=0;A.stage='kiln';A.spin=false
  A.sound.hit('fire')
  el('phase').textContent=words[0];el('pass').style.transform='scaleX(0)'
  hide('toast',true)
  sync()
 }
 function fired(){
  if(A.stage!=='kiln')return
  A.angle=firedAngle;A.stage='ready';A.spin=false
  A.past=[];A.future=[];A.active=''
  sync()
  bench.render()
  if(!putAway())save()
  A.sound.hit('finish');show()
 }
 function tick(t){
  frame=0
  if(A.frozen||loss||document.hidden)return
  const dt=before?Math.max(0,Math.min(.06,(t-before)/1000)):0
  before=t
  const firing=A.stage==='kiln'
  if(firing){
   const duration=calm?3.6:5.8
   anim+=dt
   const f=Math.min(1,anim/duration)
   const phase=Math.min(3,Math.floor(f*4))
   if(el('phase').textContent!==words[phase]){
    el('phase').textContent=words[phase]
    if(phase===3)A.sound.hit('fire')
   }
   el('pass').style.transform='scaleX('+f+')'
   const temp=Math.sin(Math.PI*(f*4%1))*((phase===1||phase===3)?.94:.08)
   u.heat.value=calm?.18:temp*(.96+.036*Math.sin(19*anim));u.fired.value=clamp((f-.5)*2.5,0,1)
   if(!calm)A.angle+=dt*(Math.PI*2/duration)
   if(f===1){fired();return}
  }else if(A.target!==null){
   A.angle+=(A.target-A.angle)*(1-Math.exp(-dt*9))
   if(Math.abs(A.target-A.angle)<.004){A.angle=angleWrap(A.target);A.target=null;save()}
  }else if(A.spin)A.angle=angleWrap(A.angle+dt*(A.stage==='shape'?1.46:A.stage==='paint'?.7:.39))
  else if(!A.hands.active&&Math.abs(A.velocity)>.015){
   A.angle=angleWrap(A.angle+A.velocity*dt);A.velocity*=Math.exp(-4.8*dt)
   if(Math.abs(A.velocity)<=.015){A.velocity=0;save()}
  }
  if(Math.abs(view-desired)>.001){
   view=calm?desired:view+(desired-view)*(1-Math.exp(-dt*10))
   if(Math.abs(view-desired)<=.001)view=desired
   bench.tilt(normalTilt+view)
  }
  bench.rot(A.angle)
  A.hands.stationary();bench.render()
  dirty=false
  if(!frame&&(firing||A.spin||A.target!==null||Math.abs(view-desired)>.001||(!A.hands.active&&Math.abs(A.velocity)>.015)))frame=requestAnimationFrame(tick)
 }
 function mode(next){
  if(A.stage===next||A.hands.active||A.stage==='kiln'||A.stage==='ready')return
  if(next==='kiln'){fire();return}
  clearMotion()
  A.stage=next
  if(A.stage==='paint'){A.pen='brush';warmKiln()}
  A.spin=next==='shape'&&!calm
  sync();A.sound.hit('tap');save()
 }
 for(const b of all('[data-go]'))b.onclick=()=>mode(b.dataset.go)
 el('next').onclick=()=>{
  if(A.hands.active)return
  if(A.stage==='ready'){if(A.active)place();else putAway()}
  else mode(A.stage==='shape'?'paint':'kiln')
 }
 for(const b of all('[data-tool]'))b.onclick=()=>{
  A.hand=b.dataset.tool;A.tools()
  el('hint').textContent=A.hand==='fine'?'손끝으로 한 곳만 살짝 밀어요.':'넓은 곳을 한꺼번에 밀어요.'
 }
 for(const b of all('[data-pen]'))b.onclick=()=>{
  if(A.hands.active)return
  A.pen=b.dataset.pen;A.tools();A.sound.hit('tap')
 }
 for(const b of all('[data-tip]'))b.onclick=()=>{A.tip=Number(b.dataset.tip);A.tools()}
 el('smooth').onclick=()=>{
  if(A.hands.active)return
  const last=snapshot()
  A.piece.r=smooth(A.piece.r,6);bench.model(A.piece);keep(last);A.guides();show();save()
  el('hint').textContent='울퉁불퉁한 곡선을 부드럽게 다듬었어요.'
 }
 el('spin').onclick=()=>{
  if(A.hands.active)return
  A.spin=!A.spin;A.target=null;A.velocity=0;A.spinUI();A.sound.hit('tap');show()
  if(!A.spin)save()
  if(A.stage==='paint')el('hint').textContent=A.spin?'붓을 한곳에 대고 기다려 봐요.':'이제 멈춘 채로 그려요.'
 }
 el('flip').onclick=()=>{if(!A.hands.active)turn(Math.PI)}
 el('undo').onclick=()=>history(A.past,A.future)
 el('redo').onclick=()=>history(A.future,A.past)
 el('reset').onclick=()=>A.library.confirm('처음 흙으로 돌아갈까요?','지금 빚은 모양과 무늬를 지워요. 선반에 있는 작품은 그대로예요.','처음 흙으로',()=>{
  const old=snapshot();restore({piece:blank(),stage:'shape',angle:0});keep(old);A.toast('되돌리기를 누르면 다시 가져올 수 있어요.')
 })
 el('copy').onclick=()=>askNew(()=>{newWork(A.piece,A.angle,'paint');A.toast('원래 작품은 그대로예요. 빚기에서 모양도 바꿔요.',2900)})
 el('another').onclick=()=>askNew(()=>newWork())
 el('tilt').onclick=()=>{
  desired=desired?0:.54
  el('tilt').lastChild.textContent=desired?'옆에서':'위에서'
  show()
 }
 el('resume').onclick=leaveView
 el('how').onclick=A.library.tips
 el('shelf').onclick=()=>A.library.shelf()
 el('skip').onclick=fired
 // A fast stroke can suppress Chrome's next generated click even though
 // the toolbar receives a complete tap. Only intercept the fixed toolbar.
 // The clay, draggable guides and the scrollable dialog keep native handling.
 function tapControls(host){
  let touch=null
  host.addEventListener('touchstart',e=>{
   const b=e.target.closest('button,a')
   touch=null
   if(e.touches.length!==1||!b||b.disabled||A.hands.active)return
   const t=e.changedTouches[0]
   touch={b,id:t.identifier,x:t.clientX,y:t.clientY}
  },{passive:true})
  host.addEventListener('touchcancel',()=>{touch=null},{passive:true})
  host.addEventListener('touchend',e=>{
   const down=touch;touch=null
   if(!down||!e.cancelable)return
   e.preventDefault()
   const t=e.changedTouches[0]
   if(e.touches.length||t.identifier!==down.id||down.b.disabled||A.hands.active)return
   if(Math.hypot(t.clientX-down.x,t.clientY-down.y)>18)return
   if(down.b.contains(document.elementFromPoint(t.clientX,t.clientY)))down.b.click()
  },{passive:false})
 }
 tapControls(el('safe'))
 tapControls(el('firing'))
 el('leave').addEventListener('click',save)
 for(let i=0;i<28;i++){
  const spark=document.createElement('i')
  const side=(i%2?1:-1)
  spark.style.left=(50+side*(24+(i*7%23)))+'%'
  spark.style.animationDuration=(1.63+(i%7)*.18)+'s'
  spark.style.animationDelay=(-i*.78)+'s'
  el('flames').append(spark)
 }
 function resize(){A.hands.cancel();A.size()}
 addEventListener('resize',resize)
 addEventListener('keydown',e=>{
  if(e.key==='Escape'&&A.hands.active){A.hands.cancel();return}
  if(A.library.open||A.stage==='kiln'||A.hands.active)return
  if(e.key==='Escape'&&A.viewer){leaveView();return}
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'){
   e.preventDefault();el(e.shiftKey?'redo':'undo').click()
  }
 })
 addEventListener('blur',()=>A.hands.cancel())
 addEventListener('pagehide',()=>{A.hands.cancel();save()})
 addEventListener('pageshow',e=>{if(e.persisted){A.counts();resize();unfreeze()}})
 document.addEventListener('visibilitychange',()=>{
  if(document.hidden){A.hands.cancel();save();if(frame)cancelAnimationFrame(frame);frame=0}
  else{before=0;show()}
 })
 addEventListener('storage',e=>{if(e.key===keys.shelf)A.counts()})
 canvas.addEventListener('webglcontextlost',e=>{
  e.preventDefault();loss=true;A.hands.cancel();save()
  fail('그림 연결이 잠시 끊겼어요. 다시 열어 주세요.')
 })
 canvas.addEventListener('webglcontextrestored',()=>{loss=false;hide('loading',true);if(A.stage==='kiln')fired();else sync()})
 if(A.stage==='paint')warmKiln()
 if(new URLSearchParams(location.search).get('from')==='stall'){
  const s=readShelf(),pick=s.items.find(m=>m.id===s.chosen)
  if(pick)look(pick)
  historyState()
 }
 function historyState(){try{window.history.replaceState(null,'','/')}catch{}}
 sync();bench.render()
 hide('loading',true)
 if(previous?.stage==='ready'&&!A.active)A.toast('아직 선반에 저장하지 않은 작품이에요.')
}
try{start()}catch(e){console.error(e);fail('물레를 열지 못했어요. 브라우저에서 3D 화면을 사용할 수 있는지 확인해 주세요.')}
