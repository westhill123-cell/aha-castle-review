import {playWidth as W,playHeight as H} from '../dawn/viewport.js'
import {list,store,hang,current} from './records.js'
import {kiln} from './oven.js'
import {addPoint} from './pattern.js'
import {counts,inks,slip} from './clay.js'
import {simpleStand} from '../shops.js'
import {blank,push,clamp,radius,copy,smooth,HMIN,HMAX,angleWrap,bounds,N,fireOf,tau} from './clay.js'
import {makeDrops,buzz} from './feel.js'
import {makeSticker} from './sticker.js'
import {makePrep} from './prep.js'
import {makeFiring,fires,WINDOW,classify,KILN,WIDE,FLOOR} from './firing.js'
import {lathe,directions,foot} from './form.js'
import {glaze,grain} from './glaze.js'
const glyph={zoom:'M10.5 4a6.5 6.5 0 1 0 0 13a6.5 6.5 0 1 0 0-13M15.5 15.5L21 21M7.5 10.5h6M10.5 7.5v6',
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
 const css=document.createElement('link');css.rel='stylesheet';css.href='kiln/turn.css';document.head.append(css)
 const panel=document.createElement('section');panel.id='turner';panel.hidden=true;ui.after(panel)
 const x=4.023,z=11.64,S=.272,base=.787
 const {stand,disc,shadow}=simpleStand(T,scene,x,z)
 const A={piece:blank(),stage:'prep',angle:0,spin:true,palm:false,open:false,wet:.5}
 Object.assign(A,{pen:'brush',size:.057,ink:2})
 const mesh=lathe(A.piece),ink=glaze(grain()),body=new T.Mesh(mesh.geometry,ink.material)
 body.name='그릇집 · 손물레';body.scale.setScalar(S);body.position.y=base;stand.add(body)
 let hearth,firing=null
 const kilnStage=s=>s==='load'||s==='heating'||s==='unload'
 // the child's hand, drops and the clay preparation live in the stand and are reused
 const feel=makeSticker(),drops=makeDrops()
 stand.add(drops.points);drops.floor=.74
 drops.points.layers.enable(4)
 const buzzOn=true
 const prep=makePrep({stand,hand:feel,drops,cue:(k,u)=>cue?.(k,u),say:t=>say(t),buzzOn})
 prep.onPlaced=wet=>{
  A.wet=wet;stack.length=redo.length=0;parentID=null;stored=null
  A.piece=blank();A.angle=0;restore({piece:A.piece,angle:0});grow=1
  // first a short centring step: press the turning lump three times to gather it into the middle
  centre.n=0;centre.k=0;centre.press=0;centre.idle=0;A.stage='center';A.spin=true;layout()
 }
 const centre={n:0,k:0,press:0,idle:0}
 // the clay lump for the centring step: a closed, lumpy ball that grows rounder and taller with each press
 const lumpGeo=new T.SphereGeometry(1,36,18),lumpBase=lumpGeo.attributes.position.array.slice()
 // smooth bumps from each point's direction, so the lump looks hand-made rather than jagged
 const lumpNoise=Array.from({length:lumpBase.length/3},(_,i)=>{const x=lumpBase[i*3],y=lumpBase[i*3+1],z=lumpBase[i*3+2];return (Math.sin(3*x+1)*Math.sin(2.2*y+.4)+.7*Math.cos(2.6*z+.5)*Math.sin(1.7*x+2)+.45*Math.sin(6.3*x+2.1)*Math.cos(5.7*z+.7)*Math.sin(4.9*y+1.3))/2.1})
 const lumpMat=new T.MeshStandardMaterial({color:0xc07a4e,roughness:.95})
 const lump=new T.Mesh(lumpGeo,lumpMat);lump.visible=false;stand.add(lump)
 let lumpE=-1
 function shapeLump(e){
  if(Math.abs(e-lumpE)<.004)return;lumpE=e
  const a=lumpGeo.attributes.position.array,amp=.06+(1-e)*.22
  for(let i=0;i<lumpNoise.length;i++){const k=1+amp*lumpNoise[i];a[i*3]=lumpBase[i*3]*k;a[i*3+1]=lumpBase[i*3+1]*(1+amp*.6*lumpNoise[i]);a[i*3+2]=lumpBase[i*3+2]*k}
  lumpGeo.attributes.position.needsUpdate=true;lumpGeo.computeVertexNormals()
 }
 let grow=1,glow=0,idle=0,hinted=false,scale=1,lastSplash=0,lastBuzz=0
 const wob={amp:0,t:0,phase:0}
 const v3=new T.Vector3(),v3b=new T.Vector3(),UP=new T.Vector3(0,1,0)
 // hand placement: action point, main direction, palm direction. Size in stand units.
 const H1=new T.Vector3(),H2=new T.Vector3(),H3=new T.Vector3(),DOWN=new T.Vector3(0,-1,0),HS=.15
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
  const burnt=fires[fireOf(A.piece)]
  const desc=stored?(parent?parent.no+'호를 본떠 빚었어. 두 점이 모두 남아 있어.':burnt.name+'로 구운 작품이야. 물레를 돌려 뒷면도 봐. 다른 모양으로 빚어도 원작은 남아.'):burnt.say+' 돌려서 앞에 보일 그림을 정한 다음 전시해 봐.'
  const browseUI=stored&&works.length>1?'<div class="pair">'+btn('prev','이전','back')+btn('next','다음','next')+'</div>':''
  const act=placed?btn('street','거리에서 보기','next','fire'):btn('hang',stored?'이 작품 전시':'보관하고 전시','next','fire')
  const tag='<em class="fireTag f'+fireOf(A.piece)+'">'+burnt.name+'</em>'
  return '<div class="advice"><b>'+title+tag+'</b><span class="say">'+desc+'</span>'+browseUI+'</div>'+
   '<div class="kit">'+btn('spin','물레')+(draft?btn('draft','작업대로'):btn('revise',stored?'본떠 빚기':'더 빚기','palm'))+
   (stored&&!draft?btn('fresh','새 흙','reset'):'')+'</div><div class="lower">'+act+'</div>'
 }
 function scenery(){
  const phase=A.stage,kilned=kilnStage(phase)
  if(phase==='prep')prep.enter();else prep.hide()
  if(!kilned){firing?.leave();hearth?.(null);disc.visible=true;body.position.set(0,base,0)}
  else disc.visible=false
  lump.visible=phase==='center'
  body.visible=phase!=='prep'&&phase!=='center';shadow.visible=phase!=='prep'
  feel.hide();feel.ghost(1);drops.clear();idle=0
  ink.u.press.value.z=0;ink.u.wobble.value.x=0;wob.amp=0
  ink.u.burn.value=fireOf(A.piece)
 }
 const gauge='<div class="gauge" aria-label="가마 온도"><div class="bar"><span class="hit"></span><i></i></div><div class="marks"><span>은은한 불</span><span>맑은 불</span><span>센 불</span></div></div>'
 // once the time is up, the band where the needle stopped lights up, so a needle on a border is not confusing
 function markBand(){const g=panel.querySelector('.gauge');if(!g)return;const b=firing.clock>WINDOW?String(classify(firing.needle)):'';if(g.dataset.band!==b)g.dataset.band=b}
 let zoom=1
 function layout(){
  if(A.stage!=='paint'&&A.stage!=='glass')zoom=1
  const changed=panel.dataset.stage!==A.stage
  panel.dataset.stage=A.stage
  if(changed||A.stage==='prep')scenery()
  const phase=A.stage
  const heating=kilnStage(phase),glass=phase==='glass'
  ink.u.fired.value=phase==='ready'||phase==='unload'?1:0
  ink.u.boundary.value=A.piece.line??.18
  ink.u.coated.value=glass||heating?1:0
  ink.u.heat.value=0
  if(phase==='center'){
   ui.dataset.step='shape';ink.u.painted.value=0
   panel.innerHTML='<div class="advice"><b>흙 가운데 모으기 '+centre.n+'/3</b><span class="say">'+['돌아가는 흙덩이를 손바닥으로 꾹 눌러 가운데로 모아 봐.','한 번 더! 흙이 가운데로 모이고 있어.','거의 다 됐어. 한 번만 더 눌러 봐.','가운데로 모였어!'][centre.n]+'</span></div>'
   return
  }
  if(phase==='prep'){
   ui.dataset.step='shape'
   panel.innerHTML='<div class="advice"><b>흙 준비</b><span class="say">나무판 위 흙덩이를 손바닥으로 꾹 눌러 주물러 봐.</span></div>'
   const aux=document.createElement('div');aux.className='shelf'
   const n=list().length
   aux.innerHTML=btn('old','분청 도장')+(n?btn('browse','내 선반 '+n):'')
   panel.append(aux);return
  }
  if(glass||heating||phase==='ready'){
   ui.dataset.step=glass?'wipe':heating?'kiln':'ready'
   ink.u.painted.value=1
   if(glass){
    panel.innerHTML='<div class="advice"><b>유약 입히기</b><span class="say">그릇을 짚고 위아래로 밀어 봐. 물빛 유약이 덮인 곳은 불 세기에 따라 빛깔이 달라져. 두 손가락으로 돌리고 크게 볼 수 있어.</span></div><div class="kit">'+btn('zoom',zoom>1?'작게':'크게')+btn('spin','물레')+'</div><div class="lower">'+btn('paint','그리기','back')+btn('bake','가마에 넣기','next','fire')+'</div>'
    history()
   }else if(phase==='load'){
    panel.innerHTML='<div class="advice"><b>가마에 넣기</b><span class="say">나무판 위 그릇을 끌어 가마 안 받침에 놓아 봐.</span></div><div class="lower">'+btn('unbake','유약으로','back')+'</div>'
   }else if(phase==='heating'){
    panel.innerHTML='<div class="advice"><b>불 때기 · 시간을 줄인 모습</b><span class="say">오른쪽 장작을 끌어 가마 아래 불구멍에 넣어 봐.</span>'+gauge+'<progress max="'+WINDOW+'" value="0"></progress></div>'
   }else if(phase==='unload'){
    panel.innerHTML='<div class="advice"><b>꺼내기</b><span class="say">불이 사그라들었어. 그릇을 끌어 가마 밖 나무판으로 꺼내 봐.</span>'+gauge+'</div>'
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
   '<div class="kit">'+btn('rub','지우개')+btn('zoom',zoom>1?'작게':'크게')+btn('spin','물레')+btn('undo','되돌리기')+btn('redo','다시','undo')+'</div>'+
   '<div class="lower">'+btn('back','빚기')+btn('glass','유약 입히기','next','fire')+'</div><span class="strokeTip say">한 손가락으로 그려. 두 손가락으로 옆으로 밀면 그릇이 돌고, 벌리면 크게 보여. 그릇 밖을 밀어도 돌아가!</span>'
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
  A.open=true;stand.visible=true;panel.hidden=false;delete panel.dataset.stage;key=''
  if(first||stored&&!draft){
   first=false
   const choice=current()||list().at(-1)
   if(choice){view(choice);return}
  }
  ink.redraw(A.piece);layout();mark();rotate()
 }
 function exit(){
  if(kilnStage(A.stage)){A.stage='glass';firing?.leave();hearth?.(null);disc.visible=true}
  prep.hide();feel.hide();drops.clear()
  up(true);stand.visible=A.open=false;panel.hidden=true;panel.replaceChildren();cam=null
 }

 // 화면 배치 규칙 (2027-01-02): the page's boxes keep fixed places (order slip / goal / book at the top
 // left, hint card at the bottom left, purse at the top right, button column at the right, lower buttons
 // at the bottom right, speech bubble beside the customer's head). The 3D work (clay, wheel, pot, kiln,
 // customer) must stay clear of every box: after a view is set, its key points are measured on screen
 // and the view slides, or steps back, until none of them sits under a box. The same boxes and points
 // are what the overlap check (qa-browser.js) judges.
 function uiBoxes(){
  const out=[];if(!ui)return out
  for(const e of document.querySelectorAll('#turner .order,#turner .advice,#turner .kit,#turner .lower,#turner .shelf,#turner .climbSteps,#turner .paints,#turner .strokeTip,.purse')){
   if(e.hidden)continue;const st=window.getComputedStyle(e);if(st.display==='none'||st.visibility==='hidden')continue
   const b=e.getBoundingClientRect();if(b.width>2&&b.height>2)out.push(b)
  }
  return out
 }
 function workPoints(mode){
  const P=A.piece,pts=[]
  if(mode==='tight'){const rm=S*Math.max(...P.r)+.02;pts.push([0,base+.02,-Math.max(rm,.3)],[0,base+.02,Math.max(rm,.3)],[0,base+S*(foot+P.height)+.04,-S*radius(P.r,1)-.02],[0,base+S*(foot+P.height)+.04,S*radius(P.r,1)+.02])}
  else if(mode==='wide'){for(const n of ['lump','bowl']){const q=prep.target(n);if(q)pts.push([q.x,q.y,q.z])}pts.push([0,base,-.3],[0,base,.3])}
  else if((mode==='kiln'||mode==='climb')&&firing){for(const n of ['pot','logs','firebox','door','mouth','bricks']){const q=firing.target(n);if(q)pts.push([q.x,q.y,q.z])}}
  return pts.map(a=>new T.Vector3(...a))
 }
 function fitWork(c,mode,place,get,set){
  const pts=workPoints(mode);if(!pts.length)return
  for(let i=0;i<4;i++){
   const boxes=uiBoxes();if(!boxes.length)return
   stand.updateMatrixWorld(true)
   let l=1e9,r=-1e9,t=1e9,b=-1e9
   for(const q of pts){const v=stand.localToWorld(q.clone()).project(c),x=(v.x+1)/2*W,y=(1-v.y)/2*H;l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y)}
   l-=10;r+=10;t-=6;b+=6
   let push=0,hit=false
   for(const q of boxes){
    const ow=Math.min(r,q.right)-Math.max(l,q.left),oh=Math.min(b,q.bottom)-Math.max(t,q.top)
    if(ow<=0||oh<=0)continue;hit=true
    // a box on the left half pushes the work right, one on the right half pushes it left
    if((q.left+q.right)/2<W/2)push=Math.max(push,q.right-l);else push=Math.min(push,q.left-r)
   }
   if(!hit)return
   const {cx:x0,pixels:p0}=get(),room=W-16-r,roomL=l-8
   if(push>0&&push<=room)set(x0+push,p0)
   else if(push<0&&-push<=roomL)set(x0+push,p0)
   else set(x0+push*.5,p0*.9)
   place()
  }
 }
 function frame(c,mode){
  // tight: the wheel close up. wide: board, wheel and bowl. kiln: the kiln mouth with its board and logs.
  const portrait=H>W*1.04,wideScreen=W>=810
  cx=W*(portrait?.50:wideScreen?.486:.45)
  cy=H*(portrait?.53:.532)
  let pixels=Math.min((H-(portrait?279:117))/.838,W*(portrait?.88:.58)/.96)
  if(mode==='tight'&&!portrait){
   // landscape: the tallest pot (2.57) with the pinching hand above its lip must stay below the
   // top bar (back, title and the picture-book button, about 64px). Lower the wheel first,
   // then step back if lowering alone is not enough.
   const bar=72,reach=foot+HMAX+.25-.322/S,far=H*.64
   cy=Math.min(far,Math.max(cy,bar+pixels*S*reach))
   pixels=Math.min(pixels,(cy-bar)/(S*reach))
  }
  unit=pixels*S
  let pitch=.354,y=base+.322
  // 그림 그리기 close-up: two fingers or the 크게 button bring the pot nearer, centred on its belly
  if(mode==='tight'&&(A.stage==='paint'||A.stage==='glass')&&zoom>1){pixels*=zoom;unit=pixels*S;y=base+S*(foot+A.piece.height*.5);cy=H*.52}
  if(mode==='wide'){pixels=Math.min(pixels*.78,(portrait?W*.47:W*.4)/.93);pitch=.5;y=.86;cy=H*(portrait?.56:H<600?.61:.58)}
  // landscape kiln: a little lower and further back so the arch top clears the top bar
  if(mode==='kiln'){pixels=Math.min(pixels*(portrait?.66:.56),(portrait?W*.4:W*.4)/.9);pitch=.14;y=base+.2;cy=H*(portrait?.57:.66);if(!portrait){
   // the board with the pot stands left of the kiln wall; keep it clear of the hint card at
   // the lower left (about min(23vw,236px) wide plus its margin)
   // the hint card is wider than its max-width by its padding and border (about 30px)
   cx=W*.56;const card=Math.min(W*.23,236)+Math.min(Math.max(W*.021,10),30)+38
   pixels=Math.min(pixels,(cx-card)/1.38)
  }}
  const place=()=>{
   scale=pixels
   const d=H/(2*Math.tan(Math.PI*14/180)*pixels)
   c.userData.loom={site:'jar'};c.position.set(x-d*Math.cos(pitch),y+d*Math.sin(pitch),z)
   c.fov=28;c.lookAt(x,y,z);c.setViewOffset(W,H,W/2-cx,H/2-cy,W,H)
   c.updateProjectionMatrix();c.updateMatrixWorld()
  }
  place()
  if(!portrait&&!((A.stage==='paint'||A.stage==='glass')&&zoom>1)&&(mode==='tight'||mode==='wide'||mode==='kiln'))fitWork(c,mode,place,()=>({cx,pixels}),(x,px)=>{cx=x;pixels=px;if(mode==='tight')unit=px*S})
 }
 // Where the child's hand touches the turning wall, in stand space.
 function contact(t,side,out=v3){
  const p=A.piece
  return out.set(0,base+S*(foot+p.height*t),side*S*radius(p.r,t))
 }
 function feelTick(dt,t,calm){
  const g=grab,u=ink.u
  // the pressed spot stays under the finger while the clay turns past it
  if(g&&A.stage==='shape'&&(g.kind==='side'||g.kind==='height'||g.kind==='lip')){
   const lip=g.kind!=='side',tt=lip?1:g.t??g.h
   const press=g.changed?.03+.05*Math.min(1,g.force||0):.018
   u.press.value.set(lip?.985:tt,(g.side>0?0:Math.PI)-body.rotation.y,lip?press*.6:press,A.palm?.13:.065)
   contact(tt,g.side)
   feel.ghost(1)
   if(lip){
    // thumb and index pinch the lip, the arm comes up from below and outside
    feel.show('pinch',H1.set(v3.x-.006,v3.y+.006,v3.z-g.side*.004),H2.set(-.1,1,-.3*g.side),H3.set(.3,-.2,-g.side),HS)
   }else{
    // the open palm presses the turning wall, fingers up, sleeve toward the bottom of the screen
    feel.show('press',H1.set(v3.x-.006,v3.y,v3.z+g.side*.004),H2.set(-.1,1,-.25*g.side),H3.set(.45,0,-g.side),HS)
   }
   // slip flies off the wheel where the finger rubs it
   if(!calm&&g.changed&&A.spin&&t-lastSplash>.09){
    lastSplash=t
    contact(tt,g.side,v3b)
    for(let i=0;i<2;i++)drops.spawn(v3b,v3.set(g.side>0?.55:-.55,.35,g.side*.25),A.wet>=.5?0xe6b98c:0xd9a37a,.2)
   }
   if(g.changed&&t-lastBuzz>.28&&(g.force||0)>.15){lastBuzz=t;buzzOn&&buzz(6);cue?.('rub',g.pan)}
   if(g.force)g.force*=Math.max(0,1-dt*6)
  }else if(g&&A.stage==='glass'&&g.kind==='glaze'){
   // glazing: the brush sticker sits on the glaze line at the front of the pot
   const p=A.piece,tt=p.line
   feel.ghost(1);feel.show('brush',H1.set(-S*radius(p.r,tt)*.98,base+S*(foot+p.height*tt),0),H2.set(-1,.5,.45),UP,HS)
  }else if(g&&A.stage==='paint'&&g.kind==='brush'&&g.lastQ){
   // the brush tip sits on the spot being painted, the hand comes from the lower right
   const p=A.piece,q=g.lastQ,a=tau*(q.u-.5),r=radius(p.r,q.v)
   body.updateWorldMatrix(true,false)
   stand.worldToLocal(body.localToWorld(H1.set(r*Math.sin(a),foot+p.height*q.v,r*Math.cos(a))))
   feel.ghost(1);feel.show('brush',H1,H2.set(-1,.5,.45),UP,HS)
  }else if(A.stage==='shape'&&!g){
   u.press.value.z*=Math.max(0,1-dt*10)
   // a ghost hand shows where to push, until the child has changed the clay once
   idle+=dt
   if(!hinted&&idle>1.6){
    const s=(t*.8)%1,push=Math.max(0,Math.sin(s*Math.PI*2))
    contact(.42,1)
    feel.ghost(.62)
    feel.show('point',H1.set(v3.x-.004,v3.y,v3.z+.004+.06*(1-push)),H2.set(-.2,.3,-1),DOWN,HS*1.25)
    u.press.value.set(.42,-body.rotation.y,.02*push,.065)
   }else if(!g&&feel.visible&&!kilnStage(A.stage))feel.hide()
  }
  if(wob.amp>0){
   wob.t+=dt
   const a=calm?0:wob.amp*Math.exp(-wob.t*3.2)*Math.cos(wob.t*15)
   u.wobble.value.set(a,wob.phase)
   if(wob.t>1.6){wob.amp=0;u.wobble.value.x=0}
  }
  if(glow>0&&!g){glow=Math.max(0,glow-dt*1.3);u.guide.value=glow}
  if(A.stage==='center')centring(dt,t,calm)
  if(grow<1){grow=Math.min(1,grow+dt/.45);const e=1-(1-grow)**3;body.scale.set(S*(1.25-.25*e),S*(.25+.75*e),S*(1.25-.25*e))}
  drops.tick(calm?dt*3:dt)
 }
 function kick(amount){wob.amp=amount;wob.t=0;wob.phase=Math.random()*6.28}
 function tick(dt,t,c,calm){
  cam=c
  const kilned=kilnStage(A.stage),hot=A.stage==='heating'
  if(kilned&&firing){
   const ev=firing.tick(dt,t,calm)
   const level=A.stage==='load'?.05:Math.max(.05,firing.temp)
   hearth(Math.min(1,level),t,calm)
   ink.u.heat.value=A.stage==='load'?0:Math.min(1,firing.temp)*.88
   if(hot){
    ink.u.fired.value=clamp((firing.clock-2)/5,0,1)
    if(firing.started)ink.u.burn.value=classify(firing.needle)
    const bar=panel.querySelector('progress');if(bar)bar.value=Math.min(WINDOW,firing.clock)
    const i=panel.querySelector('.gauge i');if(i)i.style.setProperty('--t',Math.min(1,firing.needle).toFixed(3))
    markBand()
    const band=firing.temp<.42?'불이 은은해. 장작을 더 넣으면 세져.':firing.temp<.76?'맑은 불이야! 유약이 녹기 시작했어.':'센 불이야! 그릇이 붉게 달아올랐어.'
    // the result is the band the needle is in when the time bar ends, so say so near the end
    const words=!firing.started?'오른쪽 장작을 끌어 가마 아래 불구멍에 넣어 봐.':firing.clock>WINDOW?fires[firing.result].name+'로 구워졌어. 가마가 식는 중이야.':WINDOW-firing.clock<3?'곧 끝나! 끝날 때 바늘이 있는 칸으로 구워져.':band
    const sayNode=panel.querySelector('.say');if(sayNode&&sayNode.textContent!==words)sayNode.textContent=words
   }else if(A.stage==='unload'){
    const i=panel.querySelector('.gauge i');if(i)i.style.setProperty('--t',Math.min(1,firing.needle).toFixed(3))
    markBand()
   }
   if(ev==='loaded'){A.stage='heating';firing.enter('heating');layout();buzzOn&&buzz(20)}
   else if(ev==='cooled'){A.piece.fire=firing.result;A.stage='unload';firing.enter('unload');layout()}
   else if(ev==='unloaded'){A.stage='ready';A.spin=false;layout();say(fires[fireOf(A.piece)].say+' 물레를 돌려 보고 전시해 봐.')}
  }
  if(A.stage==='prep')prep.tick(dt,calm)
  const view=A.stage==='prep'?'wide':kilned?'kiln':'tight'
  c.layers.set(kilned?4:0);c.userData.kilnLight=kilned?ink.u.heat.value:0
  const now=W+'x'+H+'-'+view+((A.stage==='paint'||A.stage==='glass')&&zoom>1?'-z'+zoom.toFixed(2):'')
  if(key!==now){
   if(grab)up(true)
   key=now
   frame(c,view)
  }
  apply()
  const drag=grab&&A.stage==='shape'&&grab.kind!=='turn'
  if(A.spin&&(!calm||A.asked)&&!kilned&&A.stage!=='prep'&&(!grab||drag))A.angle=angleWrap(A.angle+dt*1.18*(drag?.48:1)*(calm?.6:1))
  rotate()
  feelTick(dt,t,calm)
  feel.place(c,stand)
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
  g.lastQ=q
  const n=g.line.xy.length
  if(g.count<10000&&addPoint(g.line,q.u,q.v)){
   ink.draw(A.piece,g.line,n);g.count++;g.changed=true
  }
 }
 function guide(h){ink.u.height.value=h;ink.u.guide.value=1}
 function aim(u,v){ray.setFromCamera(mouse.set(u*2-1,1-v*2),cam);return ray}
 // the lump sits squat and a little off centre; each press gathers it, the third makes the pot shape
 function centring(dt,t,calm){
  centre.k+=(centre.n/3-centre.k)*Math.min(1,dt*5);centre.press=Math.max(0,centre.press-dt*2.5);centre.idle+=dt
  const e=centre.k,sq=centre.press*.07
  body.visible=false;lump.visible=true;shapeLump(e)
  // the clay colour of 11th round, which the capture measured close to the pot it turns into
  lumpMat.color.setHex(0xc07a4e).lerp(new T.Color(0x8e4f30),(A.wet||0)*.85)
  const rx=S*(1.08-.22*e+sq),ry=S*(.55+.45*e-sq),off=calm?0:(1-e)*.028
  lump.scale.set(rx,ry,rx);lump.position.set(off*Math.cos(t*5),base+S*foot*.4+ry*.8,off*Math.sin(t*5));lump.rotation.y+=dt*(A.spin?3:0)
  const top=base+S*foot*.4+ry*1.72
  if(grab?.kind==='center'||centre.press>.2){feel.ghost(1);feel.show('press',H1.set(0,top+.015,0),DOWN,H3.set(1,0,0),HS*1.25)}
  else if(centre.n===0&&centre.idle>1.6){const s=(t*.8)%1;feel.ghost(.62);feel.show('press',H1.set(0,top+.015+.05*(1-Math.max(0,Math.sin(s*Math.PI*2))),0),DOWN,H3.set(1,0,0),HS*1.25)}
  else if(feel.visible)feel.hide()
  if(centre.n>=3&&e>.97){
   // the gathered lump becomes the pot shape: hide the lump and let the pot grow up out of it
   lump.visible=false;body.visible=true;body.position.set(0,base,0);grow=0;feel.hide();A.stage='shape';layout()
   say(A.wet>=.5?'가운데로 잘 모였어! 이제 돌아가는 흙의 옆을 밀어 봐.':'가운데로 모였어. 물을 안 묻혀서 조금 뻑뻑할 거야. 옆을 꾹 밀어 봐.')
  }
 }
 function tap(u,v){
  if(!cam||grab)return
  idle=0
  if(A.stage==='prep'){if(prep.tap(aim(u,v),u*W,v*H))grab={kind:'prep',u,v};return}
  if(kilnStage(A.stage)){
   if(firing?.tap(aim(u,v))){grab={kind:'kiln',u,v};firing.stopHint()}
   return
  }
  if(A.stage==='center'){if(centre.n<3&&(point(u,v)||Math.abs(u*W-cx)<unit*1.6)){grab={kind:'center'};centre.press=1;centre.idle=0}return}
  const px=u*W,py=v*H,hit=point(u,v),p=A.piece
  const t=clamp(((cy-py)/unit+.322/S-foot)/p.height,0,1)
  const edge=Math.abs(px-cx)<unit*(radius(p.r,t)+.15)&&py<cy+unit*1.26&&py>cy-unit*(p.height-1.1+.26)
  const h=hit?.v??t
  const kind=A.stage==='ready'?'turn':A.stage==='glass'?(hit||edge?'glaze':'turn'):A.stage==='paint'?(hit?'brush':'turn'):hit||edge?(h>.80?'lip':'side'):'turn'
  // the clay changes shape only while the wheel turns: on a still wheel a touch leaves it as it is, says so,
  // and makes the 물레 button blink
  if(A.stage==='shape'&&!A.spin&&(kind==='lip'||kind==='side')){
   grab={kind:'still'};say('물레를 먼저 돌려요. 돌아가는 흙만 모양이 바뀌어.')
   const b=panel.querySelector('[data-w="spin"]');if(b){b.classList.remove('pulse');void b.offsetWidth;b.classList.add('pulse')}
   return
  }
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
  if(g.kind==='center'||g.kind==='still')return
  if(g.kind==='prep'){g.u=u;g.v=v;prep.move(aim(u,v),u*W,v*H,scale);return}
  if(g.kind==='kiln'){g.u=u;g.v=v;firing.move(aim(u,v));return}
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
  const before=g.last??[dx,dy];g.force=Math.min(1,(g.force||0)+Math.hypot(dx-before[0],dy-before[1])/(unit*.12));g.last=[dx,dy];g.pan=u
  let limit=''
  if(g.kind==='height'){
   const want=old.height-dy/unit
   A.piece.height=clamp(want,HMIN,HMAX);guide(1)
   if(want>HMAX+.02)limit='high';else if(want<HMIN-.02)limit='low'
  }else{
   const t=clamp(g.h-dy/(unit*old.height)*.44,0,1),by=dx/unit*g.side*.92*(.86+.28*Math.min(1,A.wet))
   A.piece.r=push(old.r,t,by,A.palm?.395:.193);guide(t);g.t=t
   const k=Math.round(t*N),[lo,hi]=bounds(k/N)
   if(by<0&&A.piece.r[k]<=lo+.004)limit='thin';else if(by>0&&A.piece.r[k]>=hi-.004)limit='wide'
  }
  if(limit&&g.limit!==limit){
   g.limit=limit;kick(.06);cue?.('wood',g.pan);buzzOn&&buzz(28)
   say({high:'흙이 이만큼이 가장 높아. 더 당기면 끊어져!',low:'더 낮추면 바닥만 남아. 여기까지만!',thin:'벽이 너무 얇아지면 무너져. 여기까지만!',wide:'더 넓히면 흙이 갈라져. 여기까지만!'}[limit])
  }
  g.changed=true;mark()
 }
 function up(cancel=false){
  const g=grab;grab=null;ink.u.guide.value=0
  if(!g||g.kind==='still')return
  if(g.kind==='center'){if(!cancel){centre.n=Math.min(3,centre.n+1);buzzOn&&buzz(14);cue?.('rub',.5);layout()}return}
  if(g.kind==='prep'){prep.up(aim(g.u,g.v),cancel);return}
  if(g.kind==='kiln'){firing.up(aim(g.u,g.v),cancel);return}
  if(A.stage==='shape')feel.hide()
  if(cancel){A.spin=g.spin;restore(g.start);ink.u.boundary.value=A.piece.line??.18;return}
  if(g.kind==='glaze'){say('물빛 위쪽이 유약을 입은 곳이야. 아래쪽은 흙의 결이 남아.');return}
  if(g.kind==='brush'){feel.hide();if(g.changed)keep(g.start);A.spin=g.spin;history();return}
  if(g.kind==='turn'){if(g.changed){A.spin=false;history()}return}
  if(!g.changed){say('흙에 손을 대고 옆으로 밀어 봐.');return}
  if(A.piece.marks.length)ink.redraw(A.piece)
  keep(g.start);apply()
  hinted=true;glow=1;ink.u.guide.value=1;kick(g.limit?.04:.03);cue?.('water',g.pan??.5)
  if(!g.limit)say(g.kind==='height'?'높이가 달라졌네! 이번엔 그릇의 허리를 눌러 볼까?':'빙글 돌며 같은 높이의 흙이 한 바퀴 다 바뀌었어.')
 }
 panel.onclick=e=>{
  const k=e.target.closest('button')?.dataset.w
  if(!k||grab)return
  if(k==='glass'){A.stage='glass';A.spin=false;layout();return}
  if(k==='bake'){
   if(!hearth){
    hearth=kiln(T,chamber)
    // a bigger kiln, grown around its floor so the logs and the board still rest on it
    chamber.scale.set(KILN,KILN,WIDE);chamber.position.y=FLOOR*(1-KILN)
    chamber.traverse(m=>m.layers.enable(4));body.layers.enable(4)
    scene.traverse(m=>{if(m.isLight)m.layers.enable(4)})
   }
   if(!firing){
    firing=makeFiring({stand,body,base,hand:feel,drops,cue:(k,u)=>cue?.(k,u),say:t=>say(t),buzzOn,piece:()=>A.piece,S})
    firing.group.traverse(m=>m.layers.enable(4))
   }
   A.stage='load';A.spin=false;layout();firing.enter('load');return
  }
  if(k==='unbake'){A.stage='glass';layout();return}
  if(k==='hang'){exhibit();return}
  if(k==='street'){back('wheel');notify(stored.no+'호를 그릇집 앞에 놓았어. 다시 누르면 볼 수 있어.');return}
  if(k==='draft'){bring();return}
  if(k==='browse'||k==='next'||k==='prev'){browse(k==='prev'?-1:1);return}
  if(k==='fresh'||k==='revise'){
   if(stored)parentID=stored.id
   stored=null
   if(k==='fresh'){parentID=null;stack.length=redo.length=0;restore({piece:blank(),angle:0});A.stage='prep';A.spin=true;layout();return}
   // back to shaping: the wheel turns, so the clay can be shaped at once
   A.stage='shape';A.spin=true;layout();return
  }
  if(k==='paint'||k==='back'){
   A.stage=k==='paint'?'paint':'shape';A.spin=A.stage==='shape';layout();return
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
  if(k==='zoom'){zoom=zoom>1?1:1.7;layout();return}
  if(k==='rub'){A.pen=A.pen==='rub'?'brush':'rub';tools();say(A.pen==='rub'?'지울 곳을 문질러 봐.':'다시 붓으로 그려 봐.');return}
  if(k==='old'){classic();return}
  // a press of 물레 turns it even when the device asks for less motion: the child chose it
  if(k==='spin'){A.spin=!A.spin;A.asked=A.spin;say(A.spin?'물레가 돌고 있어.':'나무판을 옆으로 밀면 뒷면을 볼 수 있어.')}
  if(k==='palm'){A.palm=!A.palm;say(A.palm?'손바닥으로 넓게 밀어 봐.':'손끝으로 한 곳만 오목하게 눌러 봐.')}
  if(k==='undo'||k==='redo'){
   const [a,b]=k==='undo'?[stack,redo]:[redo,stack]
   if(a.length){b.push(snapshot());restore(a.pop());say(k==='undo'?'한 번 전으로 돌아왔어.':'방금 모양을 되살렸어.')}
  }
  if(k==='reset'){keep(snapshot());restore({piece:blank(),angle:0});say('새 흙이야. 되돌리면 아까 모양도 다시 볼 수 있어.')}
  history()
 }
 const cancel=()=>up(true)
 // Review copy only: ?probe=1 lets the capture script move a finger through the same
 // tap, move and up paths that a real touch uses. Without it nothing is exposed.
 if(/[?&]probe=1(&|$)/.test(location.search)){
  const at=p=>{const w=stand.localToWorld(p.clone()).project(cam);return {u:(w.x+1)/2,v:(1-w.y)/2}}
  const named=n=>typeof n!=='string'?n:A.stage==='prep'?prep.target(n):kilnStage(A.stage)?firing?.target(n):null
  function gesture(points,ms=700){
   if(!cam||grab)return false
   const list=points.map(named);if(list.some(p=>!p))return false
   const steps=Math.max(8,Math.round(ms/16));let i=0
   const path=f=>{const seg=(list.length-1)*f,k=Math.min(list.length-2,Math.floor(seg));return list[k].clone().lerp(list[k+1],seg-k)}
   const s=at(path(0));tap(s.u,s.v)
   const run=()=>{i++;const q=at(path(Math.min(1,i/steps)));move(q.u,q.v);if(i<steps)setTimeout(run,16);else setTimeout(()=>up(false),40)}
   setTimeout(run,16);return true
  }
  const wall=(t,side,inset=0)=>contact(t,side,new T.Vector3()).multiply(new T.Vector3(1,1,1-inset))
  const front=(t,dz=0)=>{const p=A.piece;return new T.Vector3(-S*radius(p.r,t)*.98,base+S*(foot+p.height*t),dz)}
  // automatic checks (probe only): where the child must touch now, and the pot's rectangle on screen
  function box2(obj,pad=0){const b=new T.Box3().setFromObject(obj);if(b.isEmpty())return null;const c=[];for(const x of [b.min.x,b.max.x])for(const y of [b.min.y,b.max.y])for(const z of [b.min.z,b.max.z])c.push(new T.Vector3(x,y,z).project(cam));const xs=c.map(q=>(q.x+1)/2),ys=c.map(q=>(1-q.y)/2);return {u0:Math.min(...xs)-pad,v0:Math.min(...ys)-pad,u1:Math.max(...xs)+pad,v1:Math.max(...ys)+pad}}
  function qaTargets(){
   if(!cam)return null
   const st=A.stage,t=[],add=(name,p)=>{if(p){const q=at(p.clone?p.clone():p);t.push({name,u:q.u,v:q.v})}}
   if(st==='prep'){add('흙덩이',prep.target('lump'));add('물그릇',prep.target('bowl'))}
   else if(st==='center')add('흙덩이',lump.position)
   else if(st==='shape'){add('그릇 왼쪽',wall(.45,-1));add('그릇 오른쪽',wall(.45,1));add('그릇 입',wall(1,1,.04))}
   else if(st==='paint'||st==='glass')add('그릇 앞',front(.5))
   else if(kilnStage(st)&&firing){const names={load:['pot'],heating:['logs','firebox'],unload:['pot']}[st]||[];for(const n of names)add(n==='pot'?'내 그릇':n==='logs'?'장작':'불구멍',firing.target(n))}
   else if(st==='ready')add('그릇',new T.Vector3(0,base+.25,0))
   const rects={}
   // the pot's real outline on screen (points round its surface), not its loose bounding box
   if(body.visible){const P=A.piece,v=new T.Vector3();let u0=9,v0=9,u1=-9,v1=-9
    for(let i=0;i<=10;i++){const t=i/10,r=S*radius(P.r,t),y=S*(foot+P.height*t);for(let j=0;j<12;j++){const a=j/12*Math.PI*2;v.set(Math.cos(a)*r,y,Math.sin(a)*r);body.localToWorld(v.divideScalar(S));v.project(cam);const uu=(v.x+1)/2,vv=(1-v.y)/2;u0=Math.min(u0,uu);u1=Math.max(u1,uu);v0=Math.min(v0,vv);v1=Math.max(v1,vv)}}
    rects.pot={u0,v0,u1,v1}}
   return {stage:st,targets:t,rects}
  }
  window.__wheel={
   view:()=>({angle:A.angle,zoom,unit}),
   targets:()=>qaTargets(),
   stage:()=>A.stage,fire:()=>fireOf(A.piece),marks:()=>A.piece.marks.length,temp:()=>firing?firing.temp:0,clock:()=>firing?firing.clock:0,kneads:()=>prep.kneads,wet:()=>prep.wet,
   busy:()=>!!grab||prep.busy||!!firing?.busy,
   knead:()=>gesture(['lump','lumpPress','lump'],520),
   water:()=>gesture(['bowl','lump'],650),
   carry:()=>gesture(['lump','wheel'],700),
   centre:()=>A.stage==='center'&&centre.n<3&&gesture([lump.position.clone(),lump.position.clone().setY(lump.position.y-.01)],160),
   push:(side=1,t=.45,inset=.22)=>gesture([wall(t,side),wall(t,side,inset)],650),
   widen:(side=-1,t=.62,out=.18)=>gesture([wall(t,side),wall(t,side,-out)],650),
   lip:(rise=.12)=>gesture([wall(1,1,.04),wall(1,1,.04).setY(base+S*(foot+A.piece.height)+rise)],600),
   // stroke across the widest part of the pot, well inside its outline
   paint:()=>{const r=A.piece.r,k=r.indexOf(Math.max(...r.slice(4,N-3))),t=k/N,w=S*radius(r,t)*.38;return gesture([front(t,-w),front(t+.06,0),front(t,w)],600)},
   glaze:()=>gesture([front(.7),front(.35)],500),
   load:()=>gesture(['pot','plate'],700),loadPart:(dz=.5)=>gesture(['pot',firing.target('pot').add(new T.Vector3(0,0,dz))],700),kiln:()=>firing?.stage||'',
   log:()=>gesture(['logs','firebox'],420),
   unload:()=>gesture(['pot','outside'],700)
  }
 }
 window.addEventListener('resize',cancel)
 document.addEventListener('pointerdown',e=>{if(grab)cancel()},true)
 // 그림 그리기: two fingers turn the pot (slide sideways together) and zoom (spread or pinch).
 // One finger still paints; the second finger cancels that stroke (the line above) and the two
 // fingers then steer the view.
 const fingers=new Map();let pinch=null
 const two=()=>{const [a,b]=[...fingers.values()];return {x:(a.x+b.x)/2,d:Math.hypot(a.x-b.x,a.y-b.y)}}
 document.addEventListener('pointerdown',e=>{if(panel.hidden||!(A.stage==='paint'||A.stage==='glass')||e.pointerType==='mouse')return;fingers.set(e.pointerId,{x:e.clientX,y:e.clientY});if(fingers.size===2){const m=two();pinch={x:m.x,d:Math.max(m.d,24),angle:A.angle,zoom}}},true)
 document.addEventListener('pointermove',e=>{if(!fingers.has(e.pointerId))return;fingers.set(e.pointerId,{x:e.clientX,y:e.clientY});if(pinch&&fingers.size===2&&(A.stage==='paint'||A.stage==='glass')){const m=two();A.angle=angleWrap(pinch.angle+(m.x-pinch.x)/Math.max(unit,1)*1.28);rotate();const z=clamp(pinch.zoom*m.d/pinch.d,1,2.4);if(Math.abs(z-zoom)>.02){zoom=z<1.05?1:z;const zb=panel.querySelector('[data-w="zoom"]');if(zb)zb.lastChild.textContent=zoom>1?'작게':'크게'}}},true)
 const lift=e=>{fingers.delete(e.pointerId);if(fingers.size<2)pinch=null}
 document.addEventListener('pointerup',lift,true);document.addEventListener('pointercancel',lift,true)
 return {enter,exit,tick,tap,move,up,hint:()=>'물레가 돌 때 그릇의 옆을 눌러 봐요. 입구를 위로 당기면 키가 커져요.'}
}
