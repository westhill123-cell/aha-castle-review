import {playWidth as innerWidth,playHeight as innerHeight} from './dawn/viewport.js'
import {fruit} from './harvest.js'
import {theatre} from './folk.js'
import {workView} from './shops.js'
import {carved} from './puppets.js'
const {sin,cos,abs,min,max,hypot,PI,exp}=Math
const unit=x=>max(0,min(1,x))
const ease=x=>unit(x)**2*(3-2*unit(x))
const action=s=>'<div class="action">'+s+'</div>'
const key=(id,label,c='')=>'<button type="button" class="'+c+'" data-gam="'+id+'">'+label+'</button>'
const steps=['peel','tie','dry','tale']
const guides=[
 '단단한 감이에요. 감을 이쪽저쪽 문지르거나 톡톡 눌러요. 주황 껍질이 길게 벗겨져요.',
 '감 위에 남아 있는 초록 잎 모양이 감꼭지예요. 감꼭지에 줄을 걸어 말려 봐요.',
 '바람이 통하는 곳에서 감을 말리면 물기가 줄어요. 처음 크기와 지금 크기를 비교해 볼까요?',
 '옛이야기 속 호랑이는 곶감을 처음 봤나 봐요. 같은 곶감을 보고 아기는 어떤 얼굴을 할까요?'
]
function tools(T,frame){
 const p=carved(T),{g,rod,ring,box,orb,ribbon,merge}=p
 const stand=g(frame)
 // A dyed screen calms the rows of fruit and bars directly behind the work.
 const cv=document.createElement('canvas');cv.width=594;cv.height=560
 const c=cv.getContext('2d')
 const fade=c.createRadialGradient(297,286,5,297,286,386)
 fade.addColorStop(0,'#266366');fade.addColorStop(.85,'#123c49');fade.addColorStop(1,'#092939')
 c.fillStyle=fade;c.fillRect(0,0,594,560)
 for(let i=0;i<296;i++){c.fillStyle=i%3?'#fffcdd0a':'#120d220c';c.fillRect(2*i,0,1,560)}
 for(let j=0;j<15;j++)for(let i=0;i<10;i++){
  const d=(j%2)*32+i*64
  for(let k=0;k<3;k++){c.beginPath();c.arc(d,j*44,31-6*k,PI*1.09,PI*1.91);c.lineWidth=1.5;c.strokeStyle='#ffdd9f15';c.stroke()}
 }
 for(const y of [12,19,531,538]){c.fillStyle='#cfb479';c.fillRect(0,y,594,2)}
 for(let i=0;i<19;i++){
  c.save();c.translate(9+i*32,512);c.rotate(PI/4);c.fillStyle='#d5a05a';c.fillRect(-5,-5,10,10);c.restore()
 }
 const banner=new T.CanvasTexture(cv);banner.colorSpace=T.SRGBColorSpace
 const cloth=new T.Mesh(new T.PlaneGeometry(1.104,.944),new T.MeshBasicMaterial({map:banner}))
 cloth.position.set(0,.005,-.187);stand.add(cloth)
 const cocoa=0x663221,edge=0x9c5425,gold=0xf7b94a,green=0x1a7568,reed=0xe3c486
 for(const s of [-1,1]){
  const x=s*.535
  rod(stand,cocoa,x,.025,-.146,.035,.04,1.16)
  rod(stand,gold,x,.589,-.146,.018,.048,.094)
  orb(stand,cocoa,x,.64,-.146,.026)
  for(let i=-1;i<=1;i++)ring(stand,reed,x,.47+.015*i,-.146,.039,.007).rotation.x=PI/2
  box(stand,cocoa,x,-.483,-.114,.113,.08,.32)
  box(stand,gold,x,-.45,-.114,.12,.008,.32)
 }
 rod(stand,edge,0,.465,-.12,.032,.032,1.23).rotation.z=PI/2
 for(const s of [-1,1]){
  for(let i=0;i<3;i++)ring(stand,reed,s*(.45+i*.016),.465,-.12,.035,.008).rotation.y=PI/2
  // Wind streamers fastened to the pole.
  const k=g(stand,s*.402,.461,-.112)
  rod(k,gold,0,-.073,0,.006,.006,.146)
  orb(k,green,0,-.151,0,.027,.025,.027)
  rod(k,0xc43f2a,0,-.206,0,.017,.029,.073)
  ring(k,gold,0,-.173,0,.017,.005).rotation.x=PI/2
 }
 box(stand,cocoa,0,-.554,0,1.325,.094,.93)
 box(stand,gold,0,-.529,0,1.342,.016,.94)
 for(let i=0;i<6;i++)box(stand,i%2?0xc98040:0xd7904a,0,-.483,i*.156-.39,1.349,.053,.155)
 const dish=g(stand,0,-.459,0)
 rod(dish,cocoa,0,.04,0,.126,.151,.074)
 ring(dish,gold,0,.076,0,.143,.014).rotation.x=PI/2
 rod(dish,green,0,.113,0,.278,.133,.084)
 rod(dish,0x68ad96,0,.164,0,.281,.268,.032)
 ring(dish,0xf5d88e,0,.179,0,.267,.011).rotation.x=PI/2
 ring(dish,0x367063,0,.177,0,.19,.008).rotation.x=PI/2
 for(let j=0;j<14;j++){
  const a=PI*j/7
  const q=box(dish,0xffe5a2,.235*sin(a),.18,.235*cos(a),.02,.005,.031);q.rotation.y=a
 }
 const support=g(frame,0,.465,0)
 ribbon(support,reed,[[.025,.008,-.12],[.008,.028,-.089],[0,.011,-.037],[0,-.015,0]],.008)
 rod(support,reed,0,-.061,0,.007,.007,.123)
 ring(support,0xf6c673,0,-.146,0,.037,.0064)
 rod(support,0xb5492d,0,-.11,0,.014,.013,.035)
 const target=g(frame,0,.317,0)
 ring(target,0xffed90,0,0,.01,.075,.009,p.ink)
 for(let j=0;j<2;j++)ribbon(target,0xffeea2,[[-.05,-.173-j*.043,.02],[0,-.129-j*.043,.02],[.05,-.173-j*.043,.02]],.01,p.ink)
 const outline=g(frame,0,.058,-.062)
 for(let i=0;i<36;i++){
  const a=i*PI/18
  const line=orb(outline,0xfff4c5,.288*sin(a),.214*cos(a),0,.013,.0035,.004,p.ink,10)
  line.rotation.z=-a
 }
 const stream=g(frame)
 for(const s of [-1,1])for(let j=0;j<3;j++){
  const x=-.37+.64*(s+1)*.5,y=.211-j*.169
  ribbon(stream,0xfff5d3,[[x,y,0],[x+.067,y+.013,0],[x+.127,y,0],[x+.159,y+.024,0],[x+.146,y+.044,0],[x+.127,y+.041,0]],.0038,p.ink)
 }
 merge(stand);merge(support);merge(target);merge(outline);merge(stream)
 const shade=new T.Mesh(new T.CircleGeometry(.228,56),new T.MeshBasicMaterial({color:0x57280a,transparent:true,opacity:.26,depthWrite:false}))
 shade.rotation.x=-PI/2;shade.position.y=-.274;frame.add(shade)
 return {dish,support,target,outline,stream,shade}
}
function joint(T,scene,x,y,z){
 const k=new T.Group();scene.add(k);k.position.set(x,y,z);k.rotation.y=PI/2
 return k
}
export function makeGam({scene,THREE:T,ui,notify,save,journal,cue,back}){
 const X=-3.373,Y=1.212,Z=11.08
 const frame=joint(T,scene,X,Y,Z);frame.visible=false
 const model=fruit(T),work=tools(T,frame)
 frame.add(model.group)
 let show
 const sample=fruit(T,true)
 const display=joint(T,scene,-4.296,1.483,11.064)
 const p=carved(T)
 for(let i=0;i<3;i++){
  const k=i===0?sample.group:sample.group.clone()
  display.add(k);k.scale.setScalar(.388);k.position.set(.267-i*.263,-.068-.10*(i%2),0)
  k.rotation.y=i*.61
  const h=.79+.10*(i%2)
  p.rod(display,0xe1be78,k.position.x,k.position.y+.091+h*.5,0,.005,.005,h)
  p.ring(display,0xf4ca78,k.position.x,k.position.y+.089,0,.024,.005)
 }
 p.rod(display,0x774425,0,.805,0,.021,.021,.862).rotation.z=PI/2
 for(const s of [-1,1])p.rod(display,0xc48f41,s*.346,.805,-.16,.013,.013,.31).rotation.x=PI/2
 p.merge(display)
 display.visible=!!journal.record.dried
 let mode=0,cut=0,want=0,tie=0,level=0,direction=0,line=0,age=0
 let showSize=true,finished=false,grab,camRef,view,reacted=false
 let calm=false,place=0,aim=0
 const $=s=>ui.querySelector(s)
 function words(){
  if(mode===0)return cut<=.05?'문질러서 감의 <b>껍질</b>을 벗겨 봐요.':cut<.94?'길게 벗겨져요. <b>한 번 더 쓱쓱!</b>':'껍질 속은 <b>노란빛</b>이에요.'
  if(mode===1)return '감을 <b>위로</b> 쭉 올려 줄에 걸어요.'
  if(mode===2){
   if(level>=1)return '작아지고 주름진 <b>곶감</b>이 됐어요!<span>시간을 되돌려 처음 모습도 살펴봐요.</span>'
   if(level>.58)return '감에 <b>주름</b>이 생겼어요. 물기가 줄고 있어요.'
   if(level>.09)return '바람이 솔솔. 감이 <b>조금씩 작아져요.</b>'
   return '<b>시간</b>을 움직여 감을 말려 봐요.'
  }
  return [
   '옛날에 호랑이가 우는 아기를 봤대요.<span>호랑이를 눌러 볼까요?</span>',
   '호랑이가 <b>어흥!</b> 해도 아기는 계속 울어요.<span>그때, “얘야, 여기 곶감이 있단다.”</span>',
   '곶감을 보자 아기가 <b>울음을 뚝!</b> 그쳤어요.<span>“저 곶감이 나보다 더 무서운 걸까?”</span>',
   reacted?'호랑이가 곶감을 무서워해요!<span>곶감을 좌우로 움직여 두 얼굴을 봐요.</span>':'<b>곶감</b>을 호랑이 쪽으로 밀어 보세요.'
  ][line]
 }
 function updateLabel(){
  const text=words()
  if(ui.dataset.note!==text){ui.dataset.note=text;$('.cue').innerHTML=text}
  if(mode===2){
   const slider=$('#gamTime')
   slider.value=Math.round(level*100);slider.style.setProperty('--pct',slider.value+'%')
   slider.setAttribute('aria-valuetext',level===0?'처음':level===1?'다 말랐을 때':level<.5?'말리기 시작':'많이 마른 감')
   const play=$('[data-gam=play]')
   const label=direction?'잠깐 멈추기':level>=1?'다시 보기':'말려 보기'
   if(play.textContent!==label)play.textContent=label
   $('[data-gam=folk]').hidden=!finished
  }
 }
 function layout(){
  ui.dataset.step=steps[mode];ui.dataset.note=''
  document.getElementById('zone').textContent=mode===3?'호랑이와 곶감':'감 가게'
  let buttons
  if(mode===0)buttons=action(key('peel','한 번에 벗기기','next')+(journal.record.dried?key('folk','옛이야기 보기'):''))
  else if(mode===1)buttons=action(key('restart','처음 감 보기')+key('hang','줄에 걸기','next'))
  else if(mode===2)buttons='<div class="time-row"><span>처음</span><input id="gamTime" type="range" min="0" max="100" value="0" step="1" aria-label="감을 말리는 시간"><span>한참 뒤</span></div>'+
   action(key('play','말려 보기','next')+key('size',showSize?'점선 끄기':'점선 켜기')+key('folk','호랑이 만나기','edit'))
  else if(line===0)buttons=action(key('roar','호랑이가 어흥!','next'))
  else if(line===1)buttons=action(key('gift','내 곶감 보여 주기','next'))
  else if(line===2)buttons=action(key('slide','곶감을 움직여 보기','next'))
  else buttons=action(key('left','아기 쪽으로')+key('right','호랑이 쪽으로','next'))+action(key('folk','이야기 다시 보기')+key('again','감 다시 말리기'))
  ui.innerHTML='<div class="cue" role="status"></div><div class="bench">'+buttons+'</div>'
  updateLabel()
 }
 function change(n){
  mode=n;grab=null;direction=0
  if(n===0){cut=want=tie=0;finished=false;level=0;showSize=true}
  if(n===1){cut=want=1;tie=0}
  if(n===2){tie=1;level=0}
  if(n===3){
   if(!show)show=theatre(T,frame)
   line=age=0;reacted=false;aim=place=0
  }
  layout()
 }
 function setLevel(v){
  level=unit(v)
  if(level>=1&&!finished){finished=true;save({dried:1})}
  if(level>=1)direction=0
  updateLabel()
 }
 function turnPage(){
  if(line===3)return
  cue?.(line===0?'wood':'flap');line++;age=0;aim=place=line===3?-.094:-.037
  if(line===2)save({tiger:1})
  layout()
 }
 function point(v){
  aim=max(-.094,min(.105,v))
  if(!reacted&&aim>.076){reacted=true;age=0;updateLabel()}
 }
 function press(key){
  grab=null
  if(key==='peel'){cue?.('rub');want=1;return}
  if(key==='restart'||key==='again'){change(0);return}
  if(key==='hang'){change(2);return}
  if(key==='play'){
   if(direction)direction=0
   else{if(level>=1)setLevel(0);direction=1}
   updateLabel();return
  }
  if(key==='size'){
   showSize=!showSize;$('[data-gam=size]').textContent=showSize?'점선 끄기':'점선 켜기'
   return
  }
  if(key==='folk'){change(3);return}
  if(key==='roar'||key==='gift'||key==='slide'){turnPage();return}
  if(key==='left'||key==='right'){point(key==='left'?-.094:.104)}
 }
 ui.addEventListener('click',e=>{
  const el=e.target.closest('[data-gam]')
  if(el&&!el.hidden)press(el.dataset.gam)
 })
 ui.addEventListener('input',e=>{if(e.target.id==='gamTime'){direction=0;setLevel(+e.target.value*.01)}})
 function enter({lens}={}){
  frame.visible=true;display.visible=false
  grab=null;view=null;direction=0
  if(lens==='folk'&&journal.record.dried)change(3)
  else if(lens==='dry'&&journal.record.dried){cut=want=1;showSize=finished=true;change(2);setLevel(1)}
  else layout()
 }
 function exit(){
  frame.visible=false;display.visible=!!journal.record.dried;grab=null;camRef=null;ui.innerHTML=''
  if(show)show.stage.visible=false
 }
 function tick(dt,t,cam,reduced){
  camRef=cam;calm=reduced
  const tt=calm?0:t
  const play=mode===3
  if(show)show.stage.visible=play
  cam.layers.set(play?5:0)
  view=workView(cam,ui,'gam',X,Y+(play?.046:0),Z,play?1.146:1.21,play?1.314:1.13,1,play?.012:.121)
  if(play){
   age+=dt
   place=calm?aim:place+(aim-place)*(1-exp(-dt*12))
   if(reacted&&place>.055&&!journal.record.tigerMoved)save({tigerMoved:1})
   show.pose(tt,age,line,place,calm);return
  }
  if(mode===0&&want>cut){
   // Drag distance changes the cut. Taps turn the fruit by a short amount.
   cut=calm?want:min(want,cut+dt*1.008)
   if(cut>=1)change(1)
   else updateLabel()
  }
  if(mode===2){
   if(direction)setLevel(level+dt*.148)
  }
  const d=mode===2?level:0
  const suspended=mode===2?1:mode===1?tie:0
  model.peel(cut);model.dry(d)
  model.group.position.y=-.084+.152*suspended
  model.group.position.z=.062*(1-suspended)
  model.group.rotation.z=.045*sin(tt*2.76)*suspended
  if(mode!==0)model.group.rotation.y=.83+.15*sin(tt*.87)
  work.shade.material.opacity=.38-.255*suspended
  work.shade.scale.setScalar(1-.21*suspended)
  work.outline.visible=mode===2&&showSize
  work.target.visible=mode===1
  work.target.position.y=.317+.019*sin(tt*4.32)
  work.support.visible=mode>0
  work.stream.visible=mode===2&&d>0&&d<1
  work.stream.position.set(.049*sin(3*tt),.027*sin(5*tt),.064)
 }
 function tap(u,v){
  if(!view)return
  const x=u*innerWidth,y=v*innerHeight
  const rx=(x-view.cx)/view.pixels,ry=(view.mid-y)/view.pixels
  if(mode===0&&(abs(rx)>.451||abs(ry+.04)>.402))return
  grab={x,y,mx:x,my:y,level,ry,dist:0}
  if(mode===2){direction=0;updateLabel()}
  if(mode===3&&line===3)point(rx)
 }
 function move(u,v){
  if(!grab||!view)return
  const x=u*innerWidth,y=v*innerHeight
  const amt=hypot(x-grab.mx,y-grab.my);grab.dist+=amt
  grab.mx=x;grab.my=y
  if(mode===0){if(amt>1&&want<1)cue?.('rub',u);want=min(1,want+amt/(view.pixels*.835))}
  if(mode===1)tie=unit((grab.y-y)/(view.pixels*.156))
  if(mode===2)setLevel(grab.level+(x-grab.x)/(view.pixels*.48))
  if(mode===3&&line===3)point((x-view.cx)/(view.pixels*1.07))
 }
 function up(){
  if(!grab)return
  if(mode===0&&grab.dist<12)want=min(1,want+.216)
  if(mode===1){
   if((grab.ry>.112&&grab.dist<12)||tie>.57)change(2)
   else{tie=0;if(grab.dist<12)notify('줄 끝의 동그라미까지 올려 봐요.')}
  }else if(mode===2&&grab.dist<12)setLevel(level>=1?0:level+.218)
  else if(mode===3&&line<3&&grab.dist<12)turnPage()
  grab=null
 }
 const pick=cast=>display.visible?cast.intersectObject(display,true)[0]?.distance||0:0
 return {enter,exit,tick,tap,move,up,pick,hint:()=>guides[mode]}
}
