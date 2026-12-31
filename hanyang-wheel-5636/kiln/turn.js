import {playWidth as W,playHeight as H} from '../dawn/viewport.js'
import {list,store,hang,current} from './records.js'
import {kiln} from './oven.js'
import {addPoint} from './pattern.js'
import {counts,inks,slip} from './clay.js'
import {simpleStand} from '../shops.js'
import {blank,push,clamp,radius,copy,smooth,HMIN,HMAX,angleWrap} from './clay.js'
import {lathe,directions,foot} from './form.js'
import {glaze,grain} from './glaze.js'
const glyph={
 undo:'M9 4L3 10l6 6M4 10h11a6 6 0 0 1 0 12h-5',
 reset:'M4 11a9 9 0 1 1 2 8M4 4v7h7',
 spin:'M6 9C-3 13 5 19 13 18c12 0 12-7 5-9M9 15l4 3-4 4M8 4h8l-1 3 3 6H6l3-6z',
 palm:'M6 12V5a1.5 1.5 0 0 1 3 0v5-7a1.5 1.5 0 0 1 3 0v7-6a1.5 1.5 0 0 1 3 0v7-4a1.5 1.5 0 0 1 3 0v8q0 7-6 7H9Q7 22 5 18l-3-5q-1-4 4-1z',
 brush:'M7 14L18 3Q22 1 21 5L11 17M11 17Q11 22 3 21Q5 20 5 17Q5 14 8 14Z',
 back:'M14 5l-7 7 7 7', next:'M9 5l7 7-7 7',
}
export const icon=k=>glyph[k]?'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="'+glyph[k]+'"/></svg>':''
export const btn=(k,text,art=k,css='')=>'<button type="button" data-w="'+k+'" class="'+css+'">'+icon(art)+text+'</button>'
export function build({THREE:T,scene,ui,notify,cue,back},classic,drop){
 const css=document.createElement('link');css.rel='stylesheet';css.href='/kiln/turn.css';document.head.append(css)
 const panel=document.createElement('section');panel.id='turner';panel.hidden=true;ui.after(panel)
 const x=4.023,z=11.64,S=.272,base=.787
 const {stand,disc,shadow}=simpleStand(T,scene,x,z)
 const A={piece:blank(),stage:'shape',angle:0,spin:true,palm:false,open:false}
 Object.assign(A,{pen:'brush',size:.057,ink:2})
 const mesh=lathe(A.piece),ink=glaze(grain()),body=new T.Mesh(mesh.geometry,ink.material)
 body.name='그릇집 · 손물레';body.scale.setScalar(S);body.position.y=base;stand.add(body)
 let hearth,timer=0
 const chamber=new T.Group();stand.add(chamber)
 const ray=new T.Raycaster(),mouse=new T.Vector2()
 let cam,grab=null,key='',cx=0,cy=0,unit=0,dirty=true
 const stack=[],redo=[]
 const get=k=>panel.querySelector('[data-w="'+k+'"]')
 const say=t=>{const node=panel.querySelector('.say');if(node)node.textContent=t}
 const mark=()=>{dirty=true}
 function rotate(){
  disc.rotation.y=body.rotation.y=A.angle-Math.PI/2
 }
 function apply(){
  if(!dirty)return
  mesh.reshape(A.piece);shadow.scale.setScalar((A.piece.r[0]+.04)*S/.29);dirty=false
 }
 function snapshot(){return {piece:copy(A.piece),angle:A.angle}}
 function history(){
  if(get('undo'))get('undo').disabled=!stack.length
  if(get('redo'))get('redo').disabled=!redo.length
  if(A.stage==='paint')tools()
  if(get('palm'))get('palm').setAttribute('aria-pressed',String(A.palm))
  if(get('spin'))get('spin').setAttribute('aria-pressed',String(A.spin))
 }
 function keep(v){stack.push(v);if(stack.length>24)stack.shift();redo.length=0;history()}
 function restore(v){A.piece=v.piece;ink.u.painted.value=A.stage==='shape'&&!A.piece.marks.length?0:1;A.angle=v.angle;mark();rotate();ink.redraw(A.piece);history()}
 const swatches=(key,colors,selected)=>colors.map(([label,color],i)=>'<button type="button" data-w="'+key+i+'" style="--pigment:'+color+'" aria-label="'+(key==='slip'?'바탕 ':'붓 ')+label+'" aria-pressed="'+(i===selected)+'"></button>').join('')
 function tools(){
  for(const el of panel.querySelectorAll('[data-w^=ink],[data-w^=slip],[data-w^=tip]')){
   const k=el.dataset.w
   const active=k.startsWith('ink')?A.ink===+k.slice(3)&&A.pen==='brush':k.startsWith('tip')?[.026,.057,.102][+k.slice(3)]===A.size:A.piece.slip===+k.slice(4)
   el.setAttribute('aria-pressed',String(active))
  }
  get('rub')?.setAttribute('aria-pressed',String(A.pen==='rub'))
 }
 let stored=null,parentID=null,draft=null,first=true
 function view(item){
  if(!item)return
  stored=item;parentID=item.id
  A.stage='ready';A.spin=false
  stack.length=redo.length=0;restore(item);layout()
 }
 function browse(step){
  const works=list()
  if(!works.length)return say('기기에 남은 작품을 찾지 못했어.')
  if(!stored){
   draft={stage:A.stage,parentID,state:snapshot(),undo:stack.slice(),redo:redo.slice()}
  }
  const i=works.findIndex(r=>r.id===stored?.id)
  view(i<0?current()||works.at(-1):works[(i+step+works.length)%works.length])
 }
 function bring(){
  const d=draft;draft=stored=null
  A.stage=d.stage;parentID=d.parentID
  stack.length=redo.length=0
  stack.push(...d.undo);redo.push(...d.redo);restore(d.state);layout()
 }
 function exhibit(){
  if(!stored){
   const work=store(A.piece,A.angle,parentID)
   if(!work){say('저장하지 못했어. 이 화면을 닫지 말고 다시 눌러 봐.');return}
   stored=work;parentID=work.id
  }
  const ok=hang(stored.id)
  drop();layout()
  if(!ok)say(stored.no+'호는 보관했어. 전시 자리는 바꾸지 못했어.')
 }
 function cabinet(){
  const works=list(),n=stored?.no,placed=!!stored&&current()?.id===stored.id
  const parent=works.find(w=>w.id===stored?.recipe.from)
  const title=stored?(n+'호'+(placed?' · 장터 전시 중':' · 내 선반')):'그릇집 주인'
  const desc=stored?(parent?parent.no+'호를 본떠 빚었어. 두 점이 모두 남아 있어.':'물레를 돌려 네가 그린 뒷면도 봐. 다른 모양으로 빚어도 원작은 남아.'):'다 구웠어! 돌려서 앞에 보일 그림을 정한 다음 전시해 봐.'
  const browseUI=stored&&works.length>1?'<div class="pair">'+btn('prev','이전','back')+btn('next','다음','next')+'</div>':''
  const act=placed?btn('street','거리에서 보기','next','fire'):btn('hang',stored?'이 작품 전시':'보관하고 전시','next','fire')
  return '<div class="advice"><b>'+title+'</b><span class="say">'+desc+'</span>'+browseUI+'</div>'+
   '<div class="kit">'+btn('spin','물레')+(draft?btn('draft','작업대로'):btn('revise',stored?'본떠 빚기':'더 빚기','palm'))+
   (stored&&!draft?btn('fresh','새 흙','reset'):'')+'</div><div class="lower">'+act+'</div>'
 }
 function layout(){
  panel.dataset.stage=A.stage
  const phase=A.stage
  const heating=phase==='heating',glass=phase==='glass'
  ink.u.fired.value=phase==='ready'?1:0
  ink.u.boundary.value=A.piece.line??.18
  ink.u.coated.value=glass||heating?1:0
  ink.u.heat.value=0
  if(!heating){hearth?.(null);disc.visible=true}
  if(glass||heating||phase==='ready'){
   ui.dataset.step=glass?'wipe':heating?'kiln':'ready'
   ink.u.painted.value=1
   if(glass){
    panel.innerHTML='<div class="advice"><b>유약 입히기</b><span class="say">그릇을 짚고 위아래로 밀어 봐. 물빛 유약이 덮인 곳은 구우면 반짝여.</span></div><div class="kit">'+btn('spin','물레')+'</div><div class="lower">'+btn('paint','그리기','back')+btn('bake','가마에 넣기','next','fire')+'</div>'
    history()
   }else if(heating){
    panel.innerHTML='<div class="advice"><b>가마 속 · 시간을 줄인 모습</b><span class="say">불이 올라와요</span><progress max="5"></progress></div>'
   }else{
    panel.innerHTML=cabinet()
    history()
   }
   return
  }
  ui.dataset.step=A.stage==='shape'?'shape':'stamp'
  ink.u.painted.value=A.stage==='shape'&&!A.piece.marks.length?0:1
  if(A.stage==='paint'){
   panel.innerHTML='<div class="paints"><b>바탕</b><div>'+swatches('slip',slip,A.piece.slip)+'</div><b>붓 색</b><div>'+swatches('ink',inks,A.ink)+'</div><div class="tips">'+[0,1,2].map((n)=>'<button data-w="tip'+n+'" aria-label="'+['가는 붓','중간 붓','굵은 붓'][n]+'"><i style="width:'+(6+7*n)+'px"></i></button>').join('')+'</div></div>'+
   '<div class="kit">'+btn('rub','지우개')+btn('spin','물레')+btn('undo','되돌리기')+btn('redo','다시','undo')+'</div>'+
   '<div class="lower">'+btn('back','빚기')+btn('glass','유약 입히기','next','fire')+'</div><span class="strokeTip say">그릇에 직접 그려 봐. 나무판을 밀면 뒷면이 보여!</span>'
   history();tools();return
  }
  panel.innerHTML='<div class="advice"><b>그릇집 주인</b><span class="say">배를 살짝 밀어 봐. 입구를 위로 당기면 키가 커져!</span></div>'+
  '<div class="kit">'+btn('palm','손바닥')+btn('spin','물레')+btn('undo','되돌리기')+btn('redo','다시','undo')+'</div>'+
  '<div class="lower">'+btn('reset','새 흙')+btn('paint','그림 그리기','brush','fire')+'</div>'
  const aux=document.createElement('div');aux.className='shelf'
  const n=list().length
  aux.innerHTML=btn('old','분청 도장')+(n?btn('browse','내 선반 '+n):'')
  panel.append(aux)
  if(parentID)say('원작은 선반에 있어. 두 번째 그릇은 어디를 바꿔 볼까?')
  history()
 }
 function enter(){
  A.open=true;stand.visible=true;panel.hidden=false;panel.dataset.stage=A.stage;key=''
  if(first||stored&&!draft){
   first=false
   const choice=current()||list().at(-1)
   if(choice){view(choice);return}
  }
  ink.redraw(A.piece);layout();mark();rotate()
 }
 function exit(){
  if(A.stage==='heating'){A.stage='glass';hearth?.(null);disc.visible=true}
  up(true);stand.visible=A.open=false;panel.hidden=true;panel.replaceChildren();cam=null
 }
 function tick(dt,t,c,calm){
  cam=c
  let hot=A.stage==='heating'
  if(hot){
   timer+=Math.min(dt,.09)
   if(timer>=5){
    hot=false;A.stage='ready';A.spin=false;layout()
   }else{
    const power=Math.min(1,Math.sin(timer*Math.PI/5)*1.32)
    hearth(power,timer,calm)
    ink.u.heat.value=power*.88;ink.u.fired.value=clamp((timer-2)/1.9,0,1)
    const bar=panel.querySelector('progress')
    if(Math.floor(bar.value*8)!==Math.floor(timer*8))bar.value=timer
    const words=timer<1.5?'가마가 뜨거워지고 있어.':timer<3.6?'유약이 녹아 흙을 감싸고 있어.':'식을수록 빛이 반사돼!'
    if(panel.querySelector('.say').textContent!==words)say(words)
   }
  }
  c.layers.set(hot?4:0);c.userData.kilnLight=hot?ink.u.heat.value:0
  const now=W+'x'+H+'-'+hot
  if(key!==now){
   if(grab)up(true)
   key=now
   const portrait=H>W*1.04,wide=W>=810
   cx=W*(portrait?.50:wide?.486:.45)
   cy=H*(portrait?.53:.532)
   const pixels=Math.min((H-(portrait?279:117))/.838,W*(portrait?.88:.58)/.96)
   unit=pixels*S
   const d=H/(2*Math.tan(Math.PI*14/180)*pixels),pitch=hot?.115:.354,y=base+.322
   c.userData.loom={site:'jar'};c.position.set(x-d*Math.cos(pitch),y+d*Math.sin(pitch),z)
   c.fov=28;c.lookAt(x,y,z);c.setViewOffset(W,H,W/2-cx,H/2-cy,W,H)
   c.updateProjectionMatrix();c.updateMatrixWorld()
  }
  apply()
  if(A.spin&&!calm&&!hot&&(!grab||A.stage==='shape'&&grab.kind!=='turn'))A.angle=angleWrap(A.angle+dt*1.18)
  rotate()
 }
 function point(X,Y){
  if(!cam)return
  apply();body.updateWorldMatrix(true,false)
  return directions(body,cam,mouse.set(X*2-1,1-Y*2),ray)
 }
 function dab(g,q){
  if(!q){g.line=null;return}
  if(!g.line){
   if(g.count>=10000||A.piece.marks.length>=240){say('붓자국이 가득 찼어. 되돌리거나 구워 보자.');return}
   g.line={tool:A.pen,ink:A.ink,size:A.size,xy:[]}
   A.piece.marks.push(g.line)
  }
  const n=g.line.xy.length
  if(g.count<10000&&addPoint(g.line,q.u,q.v)){
   ink.draw(A.piece,g.line,n);g.count++;g.changed=true
  }
 }
 function guide(h){ink.u.height.value=h;ink.u.guide.value=1}
 function tap(u,v){
  if(!cam||grab||A.stage==='heating')return
  const px=u*W,py=v*H,hit=point(u,v),p=A.piece
  const t=clamp(((cy-py)/unit+.322/S-foot)/p.height,0,1)
  const edge=Math.abs(px-cx)<unit*(radius(p.r,t)+.15)&&py<cy+unit*1.26&&py>cy-unit*(p.height-1.1+.26)
  const h=hit?.v??t
  const kind=A.stage==='ready'?'turn':A.stage==='glass'?(hit||edge?'glaze':'turn'):A.stage==='paint'?(hit?'brush':'turn'):hit||edge?(h>.80?'lip':'side'):'turn'
  grab={px,py,h,kind,side:px>=cx?1:-1,start:snapshot(),spin:A.spin}
  if(kind==='glaze'){
   A.piece.line=clamp(h,.015,.93);ink.u.boundary.value=A.piece.line;guide(A.piece.line)
  }else if(kind==='brush'){
   grab.prev=[px,py];grab.count=counts(p)
   A.spin=false;dab(grab,hit)
  }else if(kind!=='turn')guide(h)
 }
 function move(u,v){
  const g=grab;if(!g)return
  const dx=u*W-g.px,dy=v*H-g.py,old=g.start.piece
  if(g.kind==='glaze'){
   const line=point(u,v)?.v??g.h-dy/unit/old.height
   A.piece.line=clamp(line,.015,.93);guide(A.piece.line);ink.u.boundary.value=A.piece.line
   return
  }
  if(g.kind==='brush'){
   const [a,b]=g.prev,d=u*W-a,e=v*H-b
   const n=Math.min(22,Math.ceil(Math.hypot(d,e)/6))
   for(let i=1;i<=n;i++)dab(g,point((a+d*i/n)/W,(b+e*i/n)/H))
   g.prev=[u*W,v*H];return
  }
  if(!g.changed&&Math.hypot(dx,dy)<3)return
  if(g.kind==='lip')g.kind=Math.abs(dy)>.74*Math.abs(dx)?'height':'side'
  if(g.kind==='turn'){A.angle=angleWrap(g.start.angle+dx/unit*1.28);rotate();g.changed=true;return}
  if(g.kind==='height'){
   A.piece.height=clamp(old.height-dy/unit,HMIN,HMAX);guide(1)
  }else{
   const t=clamp(g.h-dy/(unit*old.height)*.44,0,1)
   A.piece.r=push(old.r,t,dx/unit*g.side*.92,A.palm?.395:.193);guide(t)
  }
  g.changed=true;mark()
 }
 function up(cancel=false){
  const g=grab;grab=null;ink.u.guide.value=0
  if(!g)return
  if(cancel){A.spin=g.spin;restore(g.start);ink.u.boundary.value=A.piece.line??.18;return}
  if(g.kind==='glaze'){say('물빛 위쪽이 유약을 입은 곳이야. 아래쪽은 흙의 결이 남아.');return}
  if(g.kind==='brush'){if(g.changed)keep(g.start);A.spin=g.spin;history();return}
  if(g.kind==='turn'){if(g.changed){A.spin=false;history()}return}
  if(!g.changed){say('흙에 손을 대고 옆으로 밀어 봐.');return}
  if(A.piece.marks.length)ink.redraw(A.piece)
  keep(g.start);apply()
  say(g.kind==='height'?'높이가 달라졌네! 이번엔 그릇의 허리를 눌러 볼까?':'빙글 돌며 같은 높이의 흙이 한 바퀴 다 바뀌었어.')
 }
 panel.onclick=e=>{
  const k=e.target.closest('button')?.dataset.w
  if(!k||grab)return
  if(k==='glass'){A.stage='glass';A.spin=false;layout();return}
  if(k==='bake'){
   if(!hearth){
    hearth=kiln(T,chamber)
    chamber.traverse(m=>m.layers.enable(4));body.layers.enable(4)
    scene.traverse(m=>{if(m.isLight)m.layers.enable(4)})
   }
   disc.visible=false;timer=0;A.stage='heating';layout();return
  }
  if(k==='hang'){exhibit();return}
  if(k==='street'){back('wheel');notify(stored.no+'호를 그릇집 앞에 놓았어. 다시 누르면 볼 수 있어.');return}
  if(k==='draft'){bring();return}
  if(k==='browse'||k==='next'||k==='prev'){browse(k==='prev'?-1:1);return}
  if(k==='fresh'||k==='revise'){
   if(stored)parentID=stored.id
   stored=null
   if(k==='fresh'){parentID=null;stack.length=redo.length=0;restore({piece:blank(),angle:0})}
   A.stage='shape';A.spin=false;layout();return
  }
  if(k==='paint'||k==='back'){
   A.stage=k==='paint'?'paint':'shape';A.spin=false;layout();return
  }
  if(k.startsWith('ink')){A.ink=+k.slice(3);A.pen='brush';
   const hue=inks[A.ink][0],tail=(hue.charCodeAt(hue.length-1)-0xac00)%28
   say(hue+(tail===0||tail===8?'로':'으로')+' 그려 볼까?');tools();return
  }
  if(k.startsWith('tip')){A.size=[.026,.057,.102][+k.slice(3)];tools();return}
  if(k.startsWith('slip')){
   const id=+k.slice(4)
   if(A.piece.slip!==id){keep(snapshot());A.piece.slip=id;ink.tint(A.piece);tools()}
   say(slip[id][0]+' 바탕 위에 선을 그어 봐.');return
  }
  if(k==='rub'){A.pen=A.pen==='rub'?'brush':'rub';tools();say(A.pen==='rub'?'지울 곳을 문질러 봐.':'다시 붓으로 그려 봐.');return}
  if(k==='old'){classic();return}
  if(k==='spin'){A.spin=!A.spin;say(A.spin?'물레가 돌고 있어.':'나무판을 옆으로 밀면 뒷면을 볼 수 있어.')}
  if(k==='palm'){A.palm=!A.palm;say(A.palm?'손바닥으로 넓게 밀어 봐.':'손끝으로 한 곳만 오목하게 눌러 봐.')}
  if(k==='undo'||k==='redo'){
   const [a,b]=k==='undo'?[stack,redo]:[redo,stack]
   if(a.length){b.push(snapshot());restore(a.pop());say(k==='undo'?'한 번 전으로 돌아왔어.':'방금 모양을 되살렸어.')}
  }
  if(k==='reset'){keep(snapshot());restore({piece:blank(),angle:0});say('새 흙이야. 되돌리면 아까 모양도 다시 볼 수 있어.')}
  history()
 }
 const cancel=()=>up(true)
 window.addEventListener('resize',cancel)
 document.addEventListener('pointerdown',e=>{if(grab)cancel()},true)
 return {enter,exit,tick,tap,move,up,hint:()=>'물레가 돌 때 그릇의 옆을 눌러 봐요. 입구를 위로 당기면 키가 커져요.'}
}
