import {playWidth as innerWidth,playHeight as innerHeight} from './viewport.js'
import {pendulum} from './pendulum.js'
import {mount,size} from './bronze.js'
import {frame} from './garden-world.js'
import {workFocus} from './focus.js'
const {sin,cos,min,max,abs,exp}=Math
const $=k=>document.getElementById(k)
const soundOn=()=>$('foley').getAttribute('aria-pressed')==='true'
export function chime({walk,ui,cue,save}){
 const chime=walk.ward.pendant
 const focus=workFocus(),lab=pendulum()
 const p=lab.state
 let hand=null,holding=false,under=false,tilt=0,delay=0,saved=false,depth=1.56
 let showing=false,dragOrigin=0,scale=4
 ui.innerHTML='<div id="bellDock"><span id="bellHint" role="status"></span><div id="bellActions">'+
   '<button type="button" id="dingNow" class="navy">살짝 톡</button>'+
   '<button type="button" id="bellWind">바람 불기</button>'+
   '<button type="button" class="navy" id="bellLook" aria-pressed="false">안쪽 보기</button>'+
   '<button type="button" class="navy" id="stopBell">멈추기</button></div></div>'
 function caption(text,seconds=1.92){
  if($('bellHint').textContent!==text)$('bellHint').textContent=text
  delay=seconds
 }
 function view(){
  $('bellLook').setAttribute('aria-pressed',String(under))
  $('bellLook').textContent=under?'옆에서 보기':'안쪽 보기'
 }
 function mark(){
  if(!saved){saved=true;save({heardBell:1})}
 }
 function enter(){
  lab.hush()
  tilt=0;under=saved=holding=false;hand=null;showing=true
  chime.engage(true);view()
  caption('물고기를 옆으로 끌어 봐요.',3.241)
 }
 function stop(){
  holding=false;hand=null;lab.hush()
  cue('stillBell')
 }
 function exit(){
  showing=false;stop();chime.engage(false);focus.release()
 }
 function swing(){
  lab.swing()
  caption('물고기를 톡 건드렸어요.',.713)
 }
 function click(e){
  const b=e.target.closest('button')
  if(!showing||!b||b.hidden||b.disabled||!ui.contains(b))return
  if(b.id==='bellLook'){
   under=!under;view()
   caption(under?'안쪽에 동그란 쇠알이 있어요.':'풍경 아래에 물고기가 달려 있어요.',2.77)
   return
  }
  hand=null
  if(b.id==='dingNow')swing()
  if(b.id==='bellWind'){lab.breathe();caption('후우! 바람에 물고기가 흔들려요.',1.55)}
  if(b.id==='stopBell'){stop();caption('가만히 잡으니 울림도 멎어요.',2.357)}
 }
 ui.addEventListener('click',click)
 function tap(u,v){
  dragOrigin=p.handle;hand={u,v,started:false};holding=false;delay=0
 }
 function move(u,v){
  if(!hand)return
  const dx=u-hand.u
  if(!hand.started&&abs(dx)*innerWidth<4)return
  hand.started=true;holding=true
  lab.grasp(dragOrigin+dx*scale)
 }
 function up(cancel=false){
  if(!hand)return
  if(cancel)lab.letgo()
  else if(!hand.started)swing()
  else{
   lab.letgo()
   if(p.rang<p.clock-.85)caption('이번에는 조금 더 멀리 당겨 볼까요?',2.159)
  }
  hand=null;holding=false
 }
 function tick(dt,t,cam,rm){
  const n=p.count
  lab.advance(dt)
  delay=max(0,delay-dt)
  if(p.count!==n){
   cue('tint',.5+p.side*.119,p.peak)
   mark()
   caption(under?'쇠알이 풍경 안쪽에 부딪쳤어요.':soundOn()?'댕! 울림이 점점 작아져요.':'댕! 위에서 소리를 켜고 또 해 봐요.',2.23)
  }
  if(delay<=0)caption(holding?'왼쪽, 오른쪽으로 흔들어 봐요.':under?'바람을 불면 쇠알이 어떻게 움직일까요?':
    !soundOn()&&saved?'소리 단추를 누르고 울려 봐요.':saved?'안쪽도 들여다볼까요?':'살짝 톡! 물고기를 건드려 보세요.',0)
  tilt+=((under?1:0)-tilt)*(rm?1:1.-exp(-dt*6.614))
  if(abs(tilt-(under?1:0))<.0008)tilt=under?1:0
  chime.pose(p,rm,tilt>.57)
  const w=innerWidth,h=innerHeight
  const roof=min(86,max(55,.115*h))
  const floor=$('bellDock').getBoundingClientRect().top-5
  const height=max(121,floor-roof)
  const rect={x:0,y:roof,w,h:height}
  const target=[mount[0],mount[1]-size*(.242+.033*tilt),mount[2]]
  const angle=.14+.942*tilt,spin=.237-.425*tilt
  depth=1.393+.416*tilt
  const eye=[target[0]+sin(spin)*depth*cos(angle),target[1]-depth*sin(angle),target[2]+cos(spin)*depth*cos(angle)]
  const width=1.194+.241*tilt,extent=1.148-.242*tilt
  scale=max(2.68,max(width,w*extent/height)/(.69-.24*tilt))
  frame(cam,{eye,at:target,width,height:extent},rect)
 }
 function render(renderer,cam){
  focus.render(renderer,walk.scene,cam,depth,.943)
 }
 function hint(){
  return under?'물고기가 흔들리면 줄에 매달린 쇠알도 따라 움직여요. 쇠알이 쇠로 된 몸통에 닿을 때를 잘 보세요.':
  '처마에 매달아 바람이 불면 소리 나는 작은 종을 풍경이라고 해요. 물고기를 살짝 밀거나 바람 불기를 눌러 봐요.'
 }
 window.addEventListener('blur',()=>{if(showing)up(true)})
 return {prepare(){chime.prepare();return walk.scene},tap,move,up,enter,exit,tick,render,hint,discardSurfaces:focus.release,
  get state(){return p},get stage(){return under?'inside':'front'}}
}
