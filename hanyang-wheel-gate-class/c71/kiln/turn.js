import {playWidth as W,playHeight as H} from '../dawn/viewport.js'
import {list,store,hang,current,selected as onStand} from './records.js'
import {makeShow} from './exhibit.js'
import {rowAdd} from './stall.js'
import {kiln} from './oven.js'
import {addPoint} from './pattern.js'
import {counts,inks,slip} from './clay.js'
import {simpleStand} from '../shops.js'
import {blank,push,clamp,radius,copy,smooth,HMIN,HMAX,angleWrap,bounds,N,fireOf,strokesOf,tau,setBig,hmax,clean,preview} from './clay.js'
import {makeDrops,buzz} from './feel.js'
import {makeSticker} from './sticker.js'
import {makePrep} from './prep.js'
import {makeFiring,fires,WINDOW,classify,KILN,WIDE,FLOOR} from './firing.js'
import {lathe,directions,foot} from './form.js'
import {makeParts,widthOf,reach,NAME,SIZE} from './parts.js'
import {START} from './parts.js'
import {glaze,grain} from './glaze.js'
import {makeOrders,ordersOn,metrics,titleOf,BONUS_NOTE,TITLES,LEVELS,DEX,targetOf,makeOutline,starsFor,shapeScores,shapeHint} from './orders.js'
import {makeToolshop,GOODS} from './toolshop.js'
import {makeUses,PLACES,SETS} from './uses.js'
import {makeVisitor} from './visitor.js'
import {makeClimb} from './climb.js'
const glyph={zoom:'M10.5 4a6.5 6.5 0 1 0 0 13a6.5 6.5 0 1 0 0-13M15.5 15.5L21 21M7.5 10.5h6M10.5 7.5v6',
 undo:'M9 4L3 10l6 6M4 10h11a6 6 0 0 1 0 12h-5',
 reset:'M4 11a9 9 0 1 1 2 8M4 4v7h7',
 spin:'M6 9C-3 13 5 19 13 18c12 0 12-7 5-9M9 15l4 3-4 4M8 4h8l-1 3 3 6H6l3-6z',
 palm:'M6 12V5a1.5 1.5 0 0 1 3 0v5-7a1.5 1.5 0 0 1 3 0v7-6a1.5 1.5 0 0 1 3 0v7-4a1.5 1.5 0 0 1 3 0v8q0 7-6 7H9Q7 22 5 18l-3-5q-1-4 4-1z',
 brush:'M7 14L18 3Q22 1 21 5L11 17M11 17Q11 22 3 21Q5 20 5 17Q5 14 8 14Z',
 back:'M14 5l-7 7 7 7', next:'M9 5l7 7-7 7',
 petal:'M12 9a3 3 0 1 0 0 6a3 3 0 1 0 0-6M12 9C9 2 15 2 12 9M15 12c7-3 7 3 0 0M12 15c3 7-3 7 0 0M9 12c-7 3-7-3 0 0',
 ring:'M3 14c4-3 14-3 18 0M3 10c4-3 14-3 18 0M6 18l2-8M12 18V9M18 18l-2-8',
 star:'M12 3l2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.6 6.6 19.5l1.2-6L3.3 9.3l6.1-.7z',
}
export const icon=k=>glyph[k]?'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="'+glyph[k]+'"/></svg>':''
const STAMPS=['petal','star','band','fish','lotus']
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
 // 흙가래 붙이기 (3차 1단계): handles ride on the pot as its children, so they turn, fire and travel with it
 const parts=makeParts();body.add(parts.group)
 // 미리보기 권장안 9 (?preview=1): before the first part, the child rolls a coil of clay by rubbing sideways;
 // the coil lies in front of the wheel and grows with each rub
 const PV=()=>preview&&!!orders
 const rope=new T.Mesh(new T.CylinderGeometry(.016,.016,1,10),new T.MeshStandardMaterial({color:0xd9a37a,roughness:.85}))
 rope.rotation.x=Math.PI/2;rope.position.set(-.34,base+.02,0);rope.visible=false;stand.add(rope)
 let rolled=0
 let hearth,firing=null
 // the trial's 오름가마 adds closing the door, lighting the firebox, a night of cooling and opening the door
 const KILN_STAGES=['travel','load','seal','light','heating','night','unseal','unload','home','back']
 const kilnStage=s=>KILN_STAGES.includes(s)
 let climbing=false,trip=null
 const climbKiln=!/[?&]climb=0(&|$)/.test(location.search)
 // the child's hand, drops and the clay preparation live in the stand and are reused
 const feel=makeSticker(),drops=makeDrops()
 stand.add(drops.points);drops.floor=.74
 drops.points.layers.enable(4)
 const buzzOn=true
 const prep=makePrep({stand,hand:feel,drops,cue:(k,u)=>cue?.(k,u),say:t=>say(t),buzzOn})
 // stages 2 and 3 (orders, handing over, 엽전) only with ?orders=1; stage 1 is unchanged without it
 const orders=ordersOn()?makeOrders({stand,body,S,base,drops,cue:(k,u)=>cue?.(k,u),buzz:ms=>buzzOn&&buzz(ms),goods:GOODS,handoff:true}):null
 const show=orders?makeShow():null
 let offering=false,orderLines=0,beforeShop='ready',usesFor='jumak'
 // the room showing a sold pot in use is kept but switched off: the customer's visit shows the sale instead
 const USES=false
 const visitor=orders?makeVisitor({stand,host:panel}):null
 // 목표선: while shaping for an order, the order's shape as a faint dashed line; it turns green and
 // the phone taps once when the clay comes close enough (wide margins, so a child gets there)
 const goalDraw=orders?makeOutline(S,base,'그릇집 · 목표선'):null
 const goal={line:goalDraw?.group,id:'',t:0,near:false}
 if(goal.line){goal.line.visible=false;stand.add(goal.line)}
 function goalTick(dt){
  const o=orders?.order,on=!!o&&A.stage==='shape'
  goal.line.visible=on;if(!on){goal.id='';return}
  if(goal.id!==o.id){goal.id=o.id;goal.near=false;goal.hint='';goal.t=.25;goalDraw.set(targetOf(o),0xf0b030);goalDraw.mat.opacity=.7}
  goal.t+=dt;if(goal.t<.25)return;goal.t=0
  const sc=shapeScores(A.piece,o.id),near=sc.every(x=>x>=.999)
  if(near!==goal.near){goal.near=near;goalDraw.mat.color.set(near?0x59c15a:0xf0b030);goalDraw.mat.opacity=near?.95:.7
   if(near){say('딱 좋아! 주문한 모양과 크기야.');buzzOn&&buzz([12,30,12]);cue?.('water',.6)}}
  // one line on which way to push, once the hands are off the clay for a moment; only when it changes
  goal.rest=grab?0:(goal.rest||0)+.25
  if(!near&&goal.rest>=1.5){const h=shapeHint(A.piece,o.id);if(h&&h!==goal.hint&&(goal.said??9)>4){goal.hint=h;goal.said=0;say(h)}}
  goal.said=(goal.said??9)+.25
  if(near)goal.hint=''
 }
 const shop=orders?makeToolshop({stand}):null,uses=orders&&USES?makeUses({stand}):null
 const purse=document.createElement('div');purse.className='purse';purse.hidden=true;panel.after(purse)
 // while an order slip is open, it sits above every other card, and on a phone the hint card shrinks
 if(orders&&window.MutationObserver)new window.MutationObserver(()=>panel.classList.toggle('slip',!!panel.querySelector('.order:not(.slim)'))).observe(panel,{childList:true})
 const coin='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="#c99645" stroke="#6b4519" stroke-width="2"/><rect x="9" y="9" width="6" height="6" fill="#fff3dc" stroke="#6b4519" stroke-width="1.6"/></svg>'
 function showPurse(){if(A.stage!=='ready'&&A.stage!=='prep')A.dexOpen=false;purse.hidden=!orders||!A.open;if(orders){const n=Object.keys(orders.dex()).length;purse.innerHTML=coin+'<span>엽전 '+orders.coins+'닢</span><small>'+titleOf(orders.rank)+'</small>'+(A.stage==='ready'||A.stage==='prep'?'<button type="button" class="dexBtn" data-w="dex" aria-pressed="'+!!A.dexOpen+'">도감 '+n+'/'+DEX.length+'</button>':'')}}
 // 그릇 도감: the purse carries a small button; the book opens where the order slip sits
 purse.onclick=e=>{if(e.target.closest('[data-w="dex"]')&&!grab){A.dexOpen=!A.dexOpen;layout()}}
 function dexCard(){
  const got=orders.dex(),n=Object.keys(got).length
  return '<div class="order dex"><b>그릇 도감 '+n+'/'+DEX.length+'</b><ul>'+DEX.map(d=>got[d.id]?'<li class="ok" title="'+d.story+'">'+d.name+'<small>'+d.story+'</small></li>':'<li class="far">'+d.name+' · '+d.hint+'</li>').join('')+'</ul>'+(n===DEX.length?'<p class="skill">도감을 모두 채웠어! 한양 으뜸 그릇집이야.</p>':'<p class="note">처음 만든 그릇이 구워지면 채워져요.</p>')+'<div class="pair">'+btn('dexClose','닫기','back')+'</div></div>'
 }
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
 let partsOpen=false,partSel=0,dried=0,drying=(()=>{try{const d=JSON.parse(localStorage.getItem('han.wheel.market.v1.drying'));return d&&clean(d.piece)?{piece:clean(d.piece),angle:Number.isFinite(d.angle)?d.angle:0}:null}catch{return null}})(),selling=null,buying=null,spunTold=false,voiceOn=(()=>{try{return localStorage.getItem('han.wheel.voice')==='1'}catch{return false}})(),spoken='',heard='',lastShow=null,parade=null,calmNow=false,paintsMini=false,still=0,nudgedAt=-9,grow=1,glow=0,idle=0,hinted=false,scale=1,lastSplash=0,lastBuzz=0
 const wob={amp:0,t:0,phase:0}
 const v3=new T.Vector3(),v3b=new T.Vector3(),v3c=new T.Vector3(),UP=new T.Vector3(0,1,0)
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
  mesh.reshape(A.piece);shadow.scale.setScalar((A.piece.r[0]+.04)*S/.29);dirty=false;parts.sync(A.piece)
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
 function restore(v){A.piece=v.piece;parts.sync(A.piece);ink.u.painted.value=A.stage==='shape'&&!A.piece.marks.length?0:1;A.angle=v.angle;mark();rotate();ink.redraw(A.piece);history()}
 // colours and the extra-large brush from the tool shop appear only after the child has bought them
 // 바탕 고르기에서 황토색(흙빛, 4번)은 뺌 (원장님 2027-01-02). 예전에 흙빛으로 만든 작품은 그대로 열림
 const owned=(kind,i)=>kind==='slip'?i<6&&i!==4:kind==='ink'?i<10:kind==='tip'?i<3:false
 const have=(kind,i)=>owned(kind,i)||!!orders&&GOODS.some(g=>g.unlock[0]===kind&&g.unlock[1]===i&&orders.owns(g.id))
 const SIZES=[.026,.057,.102,.15]
 const swatches=(key,colors,selected)=>colors.map(([label,color],i)=>!have(key,i)?'':'<button type="button" data-w="'+key+i+'" style="--pigment:'+color+'" aria-label="'+(key==='slip'?'바탕 ':'붓 ')+label+'" aria-pressed="'+(i===selected)+'"></button>').join('')
 function tools(){
  for(const el of panel.querySelectorAll('[data-w^=ink],[data-w^=slip],[data-w^=tip]')){
   const k=el.dataset.w
   const active=k.startsWith('ink')?A.ink===+k.slice(3)&&A.pen==='brush':k.startsWith('tip')?SIZES[+k.slice(3)]===A.size:A.piece.slip===+k.slice(4)
   el.setAttribute('aria-pressed',String(active))
  }
  get('rub')?.setAttribute('aria-pressed',String(A.pen==='rub'))
  get('petal')?.setAttribute('aria-pressed',String(A.pen==='petal'))
  get('star')?.setAttribute('aria-pressed',String(A.pen==='star'))
  get('ring')?.setAttribute('aria-pressed',String(A.pen==='ring'))
  get('inlay')?.setAttribute('aria-pressed',String(A.pen==='inlay'))
  get('band')?.setAttribute('aria-pressed',String(A.pen==='band'))
  get('fish')?.setAttribute('aria-pressed',String(A.pen==='fish'))
  get('lotus')?.setAttribute('aria-pressed',String(A.pen==='lotus'))
 }
 let stored=null,parentID=null,draft=null,first=true
 function view(item){
  if(!item)return
  orders?.reset()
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
 // a sold pot has gone with its customer: the next one starts from new clay, still in order mode
 function freshAfterSale(){stored=null;parentID=null;stack.length=redo.length=0;restore({piece:blank(),angle:0});A.stage='prep';A.spin=true;A.goal='order';visitor?.hide()}
 function viewersLine(){const v=show.upcoming(),left=show.dayLeft();return '<p class="viewers"><b>전시하면 지나갈 사람</b> '+v.map(x=>x.name+'('+x.likes.replace(/를 좋아해요|을 좋아해요|을 봐요|를 봐요/,'')+')').join(' · ')+(left<=0?' · 오늘 장터 엽전은 다 받았어':'')+'</p>'}
 function showReward(){
  if(!show||!stored)return
  // 주문 그릇은 손님 몫: 전시 보상은 자유 작품에만 (엽전을 두 번 받지 않게)
  if(orders.order){notify?.('주문받은 그릇은 손님께 드려요. 장터 손님 별은 자유 작품에만 있어요.');return}
  const orig=stored.recipe?.from?list().find(w=>w.id===stored.recipe.from)?.piece:null
  const r=show.visit(stored,orig);lastShow=r
  if(r.seenBefore){notify?.(r.note);return}
  if(!calmNow&&visitor&&A.open){parade={r,i:0,phase:'want'};showPurse();layout();say('지나가던 장터 사람들이 '+stored.no+'호를 보러 들렀어. 한 사람씩 별을 줄 거야.');return true}
  startSelling(r);return true
 }
 function showSummary(r){
  const line=r.rows.map(x=>x.name+' '+'★'.repeat(x.stars)).join(' · ')
  notify?.('장터 손님: '+line+(r.note?' '+r.note:''))
 }
 // 팔기 (원장님 2027-01-02 "추천대로"): after the three have looked, the child sells to one of them or keeps the work
 // the pot that was drying came out of the same fire: it goes onto the shelf as a finished work
 function bakeDried(){
  if(!drying)return
  const p=copy(drying.piece);p.fire=A.piece.fire;p.goodLogs=A.piece.goodLogs;p.temp=A.piece.temp
  const w=store(p,drying.angle,null);drying=null;try{localStorage.removeItem('han.wheel.market.v1.drying')}catch{}
  if(w){dried=w.no;notify?.('말려 둔 그릇도 구워졌어. 선반 '+w.no+'호')}
 }
 function startSelling(r){
  showSummary(r);if(!stored){drop();layout();return}
  selling={id:stored.id,note:r.note||''};A.stage='ready';showPurse();layout()
  say('누구에게 팔까? 선비·늙은 도공·화원은 솜씨 점수를, 장사꾼·마님은 엽전을 줘. 간직해도 돼.')
 }
 function sellCard(){
  const offers=show.offers(selling.id)
  const gift=o=>{const a=[];if(o.pts)a.push('솜씨 '+o.pts+'점');if(o.coins)a.push('엽전 '+o.coins+'닢');return a.length?a.join(' + '):(selling.note?'같은 그릇이라 값 없음':'오늘 한도가 다 찼어')}
  return '<div class="order sell"><b>누구에게 팔까?</b>'+offers.map(o=>'<div class="sellRow"><span>'+o.name+' '+'★'.repeat(o.stars)+'</span><small>'+gift(o)+'</small>'+btn('sell'+o.i,'팔기','next')+'</div>').join('')+
   '<p class="skill">오늘 전시로 받은 것: 솜씨 '+(6-show.ptsLeft())+'/6점 · 엽전 '+(15-show.dayLeft())+'/15닢</p><div class="pair">'+btn('keep','간직하기','back')+'</div></div>'
 }
 // the buyer comes back in, takes the pot in both hands, bows and walks out with it
 function buyTick(dt,t,c){
  const B=buying
  visitor.quiet(false);visitor.room(false)
  visitor.want({id:'view-'+B.r.id})
  if(B.phase==='want'&&visitor.here){visitor.receive();B.phase='recv';B.t=0}
  if(B.phase==='recv'){B.t+=dt;if(B.t>.7){const a=[];if(B.r.pts)a.push('솜씨 '+B.r.pts+'점');if(B.r.coins)a.push('엽전 '+B.r.coins+'닢');visitor.happy((B.r.name+': 잘 쓸게요!')+(a.length?' '+a.join(' + '):''),3);B.phase='happy';cue?.('wood',.5);buzzOn&&buzz(16)}}
  if(visitor.carrying){const h=visitor.hands(v3b),ks=body.scale.x,R=ks*Math.max(...A.piece.r);h.x-=.9*R*.88;h.z-=.43*R*.88;h.setY(h.y-ks*(foot+A.piece.height)*.58)
   if(c){for(let i=0;i<40;i++){stand.updateMatrixWorld(true);const q=stand.localToWorld(v3c.copy(h)).project(c);if((1-q.y)/2<=1-40/H)break;h.y+=.03}}
   body.position.lerp(h,Math.min(1,dt*7));body.visible=true}
  const gone=visitor.tick(dt*1.6,t,false,c,true)==='gone'
  if(B.phase==='happy'&&!visitor.who){
   buying=null;visitor.want(null);body.position.set(0,base,0)
   try{if(localStorage.getItem(onStand)===B.id)localStorage.removeItem(onStand)}catch{}
   const a=[];if(B.r.pts)a.push('솜씨 점수 '+B.r.pts+'점');if(B.r.coins)a.push('엽전 '+B.r.coins+'닢')
   notify?.(B.r.name+'에게 팔았어'+(a.length?': '+a.join(', '):'')+'.')
   freshAfterSale();A.goal='show';showPurse();layout();say(B.r.name+'에게 팔았어. 선반에 기록이 남아. 새 흙으로 또 빚어 봐.')
  }
 }
 // 전시 장면: 행인 셋이 차례로 그릇 앞에 와서 멈추고, 별과 한마디를 남기고 떠난다 (한 명 약 2.5초)
 function paradeTick(dt,t,c){
  const P=parade,row=P.r.rows[P.i]
  // 지나가다 들른 행인 (원장님 2027-01-02): comes in at the shop door, stands back a little to look at the pot,
  // nods, leaves a star and a word, and goes on down the street
  visitor.quiet(false);visitor.room(true);panel.classList.remove('giving')
  if(row){
   visitor.want({id:'view-'+row.id})
   if(P.phase==='want'&&P.door!==P.i&&visitor.busy){P.door=P.i;cue?.('wood',.15);cue?.('tint',.2,.5)}
   if(P.phase==='want'&&visitor.here){const coin=P.r.coins&&row.coin?' '+row.coin+'닢':'';visitor.happy(row.name+': '+row.say+coin,row.stars);P.phase='happy';cue?.('tint',.5,.35);if(coin){cue?.('wood',.5);buzzOn&&buzz(12)}}
   else if(P.phase==='happy'&&!visitor.who){P.i++;P.phase='want'}
  }else{
   parade=null;visitor.want(null);startSelling(P.r);return
  }
  visitor.tick(dt*2.2,t,false,c,true)
 }
 function exhibit(){
  if(stored&&show?.soldTo(stored.id)){say('이 그릇은 '+show.soldTo(stored.id)+'에게 팔았어. 새 흙으로 빚어 봐.');return}
  if(stored&&orders?.sold(stored.id)){say('이 그릇은 이미 손님께 드렸어. 새 흙으로 빚어 봐.');return}
  if(!stored){
   const work=store(A.piece,A.angle,parentID)
   if(!work){say('저장하지 못했어. 이 화면을 닫지 말고 다시 눌러 봐.');return}
   stored=work;parentID=work.id
  }
  const ok=hang(stored.id)
  if(ok&&have('tool','stand2'))rowAdd(stored.id)
  if(ok&&showReward())return
  drop();layout()
  if(!ok)say(stored.no+'호는 보관했어. 전시 자리는 바꾸지 못했어.')
 }
 // 솜씨 도장 (수업판, 원장님 2027-01-02): 완성 1개, 좋은 때 장작 2번 이상 1개, 붓질 5번 이상 1개. 엽전과 무관
 function stampsOf(p){const g=p.goodLogs||0,m=strokesOf(p);return {n:1+(g>=2?1:0)+(m>=5?1:0),g,m}}
 function stampRow(p){const s=stampsOf(p);return '<p class="stamps"><b>솜씨 도장</b> '+[0,1,2].map(i=>'<i class="'+(i<s.n?'on':'')+'"></i>').join('')+'<small>완성 · 좋은 장작 '+Math.min(s.g,2)+'/2 · 붓질 '+Math.min(s.m,5)+'/5</small></p>'}
 function cabinet(){
  if(selling&&show)return sellCard()
  const works=list(),n=stored?.no,placed=!!stored&&current()?.id===stored.id
  const parent=works.find(w=>w.id===stored?.recipe.from)
  const title=stored?(n+'호'+(placed?' · 장터 전시 중':' · 내 선반')):'그릇집 주인'
  const burnt=fires[fireOf(A.piece)]
  const desc=stored?(parent?parent.no+'호를 본떠 빚었어. 두 점이 모두 남아 있어.':burnt.name+'로 구운 작품이야. 물레를 돌려 뒷면도 봐. 다시 빚어도 지금 그릇은 선반에 남아.'):burnt.say+' 돌려서 앞에 보일 그림을 정한 다음 전시해 봐.'
  const browseUI=stored&&works.length>1?'<div class="pair">'+btn('prev','이전','back')+btn('next','다음','next')+'</div>':''
  const gone=orders&&stored?orders.gave(stored.id):null
  const act=gone&&USES?btn('visit',gone.who+'에게 가 보기','next','fire'):placed?btn('street','거리에서 보기','next','fire'):btn('hang',stored?'이 작품 전시':'보관하고 전시','next','fire')
  const tag='<em class="fireTag f'+fireOf(A.piece)+'">'+burnt.name+'</em>'
  const given=(orders&&stored?orders.gave(stored.id):null)||(show&&stored&&show.soldTo(stored.id)?{who:show.soldTo(stored.id)}:null)
  return (orders?orderCard():'')+'<div class="advice"><b>'+(given?n+'호 · '+given.who+'께 드림':title)+tag+'</b><span class="say">'+desc+'</span>'+(orders?'':stampRow(A.piece))+(show&&!given&&!placed&&!orders.order&&act.includes('data-w="hang"')?viewersLine():'')+browseUI+'</div>'+
   '<div class="kit">'+btn('spin','물레')+(draft?btn('draft','작업대로'):btn('revise',stored?'본떠 빚기':'더 빚기','palm'))+
   (stored&&!draft?btn('fresh','새 흙','reset'):'')+(show&&stored&&!given&&show.offers(stored.id).length?btn('sellNow','팔기','next'):'')+(orders?btn('shop','도구 가게','next'):'')+'</div><div class="lower">'+act+'</div>'
 }
 // the customer's order slip: who asks, what for, the price in 엽전, and each thing asked for
 function orderCard(){
  if(A.dexOpen)return dexCard()
  const o=orders.order,r=orders.result,mode=orders.mode
  const price=k=>'<span class="price">'+coin+k.pay[0]+'~'+k.pay[2]+'닢</span>'
  const starRow=n=>'<span class="starRow" aria-label="별 '+n+'개">'+'★'.repeat(n)+'<span class="e">'+'☆'.repeat(3-n)+'</span></span>'
  const payNote=k=>'<p class="note">별 1개 '+k.pay[0]+'닢 · 2개 '+k.pay[1]+'닢 · 3개 '+k.pay[2]+'닢</p>'
  const asks=(k,done=true)=>'<ul>'+k.lines.map((l,i)=>{const d=done&&orders.lines[i];return '<li class="'+(d?(d.pass?'ok':d.score>=.5?'near':'far'):'')+'">'+(d?d.text:l)+'</li>'}).join('')+'</ul>'
  if(mode==='paid'){
   const t=orders.paidTo,pts=orders.points,before=pts-orders.paidStars-orders.extra,was=titleOf(before),now=titleOf(Math.max(pts,orders.rank)),newTools=now!==was?GOODS.filter(x=>x.level&&titleOf(x.level)===now).map(x=>x.name):[]
   // the child's own record grows: 솜씨 점수 and a title, compared only with their earlier self
   const extra=orders.bonus.filter(b=>b.ok).map(b=>'<li class="ok">'+b.text+'</li>').join('')
   const lv=LEVELS.findIndex(l=>l&&before<l.at&&pts>=l.at),opens=lv>0?'<p class="skill">새 주문이 열렸어: '+LEVELS[lv].name+' 주문!</p>':''
   return '<div class="order"><b>'+t.who+'</b>'+starRow(orders.paidStars)+'<p>고마워요! 엽전 '+orders.paid+'닢 받아요.</p>'+(extra?'<ul class="bonus">'+extra+'</ul>':'')+'<p class="skill">솜씨 점수 '+pts+'점'+(now!==was?' · 새 칭호 <b>'+now+'</b>!':' · '+now)+'</p>'+(newTools.length?'<p class="skill">새 도구가 열렸어: '+newTools.join(', ')+'</p>':'')+opens+'<div class="pair">'+(USES?btn('visit','쓰이는 모습 보기','next','fire'):'')+btn('order','다음 손님','next')+'</div></div>'}
  if(!o){
   const k=offering?orders.offer():null
   if(!k)return offering?'<div class="order"><b>손님이 없어요</b><p>주문을 모두 해냈어! 이제 마음껏 빚어 봐.</p></div>':'<div class="order slim">'+btn('order','손님 주문 보기','next')+'</div>'
   const tag=k.regular?'<span class="lv reg">단골</span>':'<span class="lv">'+LEVELS[k.level].name+' 주문</span>'
   const locked=orders.locked(k)
   return '<div class="order"><b>'+k.who+tag+price(k)+'</b><p>'+k.say+'</p>'+asks(k,false)+payNote(k)+(locked?'<p class="no">솜씨 점수 '+LEVELS[k.level].at+'점이 되면 받을 수 있는 주문이에요. 지금 '+orders.points+'점</p>':'')+'<div class="pair">'+(locked?'':btn('take','주문 받기','next','fire'))+btn('skip','다른 손님','next')+'</div></div>'
  }
  // the two buttons side by side, so a long slip still fits above the hint card on a phone
  let end='<div class="pair">'+btn('check','주문에 맞춰 보기','next','fire')+btn('drop','주문 그만두기','back')+'</div>'
  // before the pot is made, the slip only reminds what to make
  if(A.stage!=='ready'){
   // while making the pot the slip folds to a small tab at the top left, so it never gets in the way of the hands
   if(!A.slipOpen)return '<div class="order fold">'+btn('slipOpen','주문서 · '+o.who,'next')+'</div>'
   end='<p class="note">그릇을 빚고 구운 다음, 완성 화면에서 주문에 맞춰 봐요.</p><div class="pair">'+btn('slipFold','접기','back')+btn('drop','주문 그만두기','back')+'</div>'
  }
  if(A.stage==='ready'&&stored&&orders.sold(stored.id)&&mode!=='give'&&!(r&&r.refuse))end='<p class="no">이 그릇은 이미 손님께 드렸어. 새 흙으로 빚어 와요.</p><div class="pair">'+btn('fresh','새 흙으로 빚기','next','fire')+btn('drop','주문 그만두기','back')+'</div>'
  if(mode==='check')end='<p class="wait">맞춰 보는 중…</p>'
  else if(mode==='give'){const n=orders.stars;end='<p class="starBig">'+starRow(n)+' 별 '+n+'개 · 엽전 '+orders.pay+'닢</p>'+(orders.bonus.length?'<ul class="bonus">'+orders.bonus.map(b=>'<li class="'+(b.ok?'ok':'')+'">'+b.text+'</li>').join('')+'</ul>':'')+'<p class="go">'+(orders.result?.mercy?'세 번째라 별 1개로 받아 줄게요. 손님 쪽으로 끌어 건네 봐.':n===3?'주문에 꼭 맞아! 그릇을 오른쪽 손님 쪽으로 끌어서 건네 봐.':'건네면 별 '+n+'개로 받아 줘. 다시 만들면 이번 흙으로 물레부터 다시 빚어.')+'</p>'+(n<3?'<div class="pair">'+btn('remake','다시 만들기','back')+btn('drop','주문 그만두기','back')+'</div>':'')}
  else if(r&&r.refuse){const k=o.needs.find(([a])=>a==='shape'),name=k?{jar:'항아리',bottle:'병',bowl:'사발'}[k[1]]:'그릇';end='<p class="no">'+o.who+': "'+name+'을(를) 부탁했는데 모양이 달라요. 다시 만들어 주세요."</p><p class="note">엽전을 잃지 않아. 이번 흙으로 물레부터 다시 빚어 보자.</p><div class="pair">'+btn('remake','다시 만들기','next','fire')+btn('drop','주문 그만두기','back')+'</div>'}
  return '<div class="order"><b>'+o.who+price(o)+'</b>'+asks(o,mode==='check'||!!r)+end+'</div>'
 }
 // the 오름가마 steps: what the child does at each one, in the order Joseon potters fired
 // 성 밖 가마터: the kiln stood on a slope outside the city wall, so the child walks there and back
 const TRIP={out:['그릇집 뒷문으로 나가요','성문을 지나 성 밖으로','비탈 가마터에 도착!'],back:['가마터를 떠나요','성문을 지나 성안으로','그릇집에 돌아왔어!']}
 const road='<svg viewBox="0 0 600 150" aria-hidden="true"><rect width="600" height="150" fill="#cfe0e8"/><path d="M0 92 Q120 60 220 88 T430 70 T600 52 V150 H0Z" fill="#9db396"/><path d="M430 150 L600 38 V150Z" fill="#7f9a74"/>'+
  '<path d="M0 122 H600 V150 H0Z" fill="#b89a72"/><path d="M60 124 C200 124 380 124 470 116 S560 80 575 70" fill="none" stroke="#f3e6c9" stroke-width="6" stroke-dasharray="10 8"/>'+
  '<rect x="28" y="84" width="84" height="38" fill="#efdcb8" stroke="#6b4a2e" stroke-width="2"/><path d="M18 88 L70 64 L122 88Z" fill="#4a3b36"/><rect x="58" y="100" width="18" height="22" fill="#6b4a2e"/><text x="70" y="79" font-size="11" text-anchor="middle" fill="#fff">그릇집</text>'+
  '<rect x="230" y="92" width="150" height="30" fill="#d3cab6" stroke="#8e8573" stroke-width="2"/><path d="M288 122 V106 Q305 92 322 106 V122Z" fill="#3d3a3c"/><rect x="276" y="76" width="58" height="16" fill="#9b3b2c"/><path d="M266 78 L305 62 L344 78Z" fill="#3d3a3c"/><text x="305" y="140" font-size="11" text-anchor="middle" fill="#4a2a12">성문</text>'+
  '<path d="M478 104 q14 -18 28 0 M498 92 q14 -18 28 0 M518 80 q14 -18 28 0" fill="#9a5a3c" stroke="#6b3424" stroke-width="3"/><circle cx="560" cy="48" r="8" fill="#e5e1da"/><circle cx="570" cy="34" r="10" fill="#eeeae4"/><text x="520" y="128" font-size="11" text-anchor="middle" fill="#4a2a12">가마터</text></svg>'
 function tripCard(){
  const words=TRIP[trip.dir],i=Math.min(2,Math.floor(trip.t/.8))
  return '<div class="trip" style="--p:'+tripAt().toFixed(3)+'"><p class="tripNote">가마는 한양 성안이 아니라 성 밖 산비탈 가마터에 있었어.</p><div class="tripRoad">'+road+'<i class="walker"></i></div><b class="tripSay">'+words[i]+'</b>'+btn('skipTrip','건너뛰기','back')+'</div>'
 }
 function tripAt(){const k=Math.min(1,trip.t/2.4);return trip.dir==='out'?k:1-k}
 function endTrip(){
  const dir=trip.dir;trip=null
  if(dir==='out'){A.stage='load';layout();firing.enter('load');firing.hold?.(false);say('비탈 가마터에 왔어. 내 그릇을 끌어서 가마 칸에 넣어 봐.')}
  else{A.stage='ready';A.spin=false;const got=orders?orders.fillDex(A.piece,stored?.id):[];layout();say(got.length?'그릇 도감에 새 그릇을 채웠어: '+got.map(k=>DEX.find(d=>d.id===k).name).join(', ')+'! '+DEX.find(d=>d.id===got[got.length-1]).story:fires[fireOf(A.piece)].say+' 물레를 돌려 보고 전시해 봐.')}
 }
 // 꺼내기 순간: the colour the child's own fire gave, big in the middle of the screen
 function revealCard(){
  const f=firing?.result??fireOf(A.piece),good=firing?.good||0
  const name=['살구빛','흰빛','옥빛'][f],fire=['은은한','맑은','센'][f],sw=['#f3c9a0','#fbf6ea','#cfe8dc'][f]
  return '<div class="reveal"><i style="background:'+sw+'"></i><b>'+name+'</b><span>'+fire+' 불로 구워졌어!'+(good?' 좋은 때 장작 '+good+'번':'')+'</span>'+(orders?'':stampRow(Object.assign({},A.piece,{goodLogs:good})))+'</div>'
 }
 function climbCard(phase){
  // by hand: 그릇 넣기, 입구 막기, 불 지피기, 장작 넣기(불빛 보기), 꺼내기; 식히기만 저절로
  const steps=['그릇 넣기 ✋','입구 막기 ✋','불 지피기 ✋','장작 넣기 ✋','식히기','꺼내기 ✋'],at={load:0,seal:1,light:2,heating:3,night:4,unseal:5,unload:5,home:6,back:6}[phase]
  const road='<ol class="climbSteps">'+steps.map((w,i)=>'<li class="'+(i<at?'done':i===at?'now':'')+(w.includes('✋')?' hand':'')+'">'+w+'</li>').join('')+'</ol>'
  const legend='<p class="fireKey"><span><i style="background:#c42a12"></i>빨강 은은한 불</span> <span><i style="background:#ff7a18"></i>주황 맑은 불</span> <span><i style="background:#fff0b8"></i>노란 흰빛 센 불</span></p>'
  const card=(title,words,extra='')=>road+'<div class="advice climb"><b>'+title+'</b><span class="say">'+words+'</span>'+extra+'</div>'
  if(phase==='load')return card('오름가마 · 그릇 넣기','산비탈을 따라 칸이 이어진 큰 가마야. 나무판 위 내 그릇을 가마 입구 쪽으로 끌어 넣어.')
  if(phase==='seal')return card('입구 막기','흙벽돌 더미를 눌러 칸 입구를 막아. 한 번 누를 때마다 한 줄씩 쌓여. ('+(firing?.bands||0)+'/3)')
  if(phase==='light')return card('불 지피기','맨 아래 아궁이를 두 번 눌러 불씨를 튀겨 불을 붙여.')
  if(phase==='heating')return card('장작 넣기 · 불빛 보기','장작을 불구멍에 끌어 넣어. 노랗게 환할 때 넣으면 좋아! 마지막 불빛 색이 그릇 빛깔이 돼.',gauge+'<progress max="'+WINDOW+'" value="0"></progress>'+legend)
  if(phase==='night')return card('식히기','하룻밤이 지나도록 가마가 천천히 식어.')
  if(phase==='home')return card('다 구웠어!','그릇을 안고 성안 그릇집으로 돌아가자.',gauge)+revealCard()+'<div class="lower">'+btn('goHome','그릇집으로 돌아가기','next','fire')+'</div>'
  if(phase==='travel'||phase==='back')return trip?tripCard():''
  if(phase==='unseal')return card('꺼내기','다 식었어. 입구 흙벽돌을 눌러 헐고 내 그릇을 꺼내 봐!',gauge)
  return card('꺼내기','내 그릇이 나왔어!',gauge)+revealCard()
 }
 function scenery(){
  const phase=A.stage,kilned=kilnStage(phase)
  if(phase==='prep')prep.enter();else prep.hide()
  if(!kilned){firing?.leave();hearth?.(null);disc.visible=true;body.position.set(0,base,0)}
  else disc.visible=false
  lump.visible=phase==='center'
  body.visible=phase!=='prep'&&phase!=='center'&&phase!=='shop'&&phase!=='uses';shadow.visible=phase!=='prep'
  if(uses){if(phase==='uses'){uses.show(A.piece,usesFor,A.angle);uses.group.traverse(m=>m.layers.enable(4));scene.traverse(m=>{if(m.isLight)m.layers.enable(4)})}else uses.hide()}
  if(shop){if(phase==='shop'){shop.show(orders.state.tools);shop.group.traverse(m=>m.layers.enable(4));scene.traverse(m=>{if(m.isLight)m.layers.enable(4)})}else shop.hide()}
  feel.hide();feel.ghost(1);drops.clear();idle=0
  ink.u.press.value.z=0;ink.u.wobble.value.x=0;wob.amp=0
  ink.u.burn.value=fireOf(A.piece)
 }
 const gauge='<div class="gauge" aria-label="가마 온도"><div class="bar"><span class="hit"></span><i></i></div><div class="marks"><span>은은한 불</span><span>맑은 불</span><span>센 불</span></div></div>'
 // once the time is up, the band where the needle stopped lights up, so a needle on a border is not confusing
 function markBand(){const g=panel.querySelector('.gauge');if(!g)return;const b=firing.clock>WINDOW?String(classify(firing.needle)):'';if(g.dataset.band!==b)g.dataset.band=b}
 let zoom=1,tapped={},hintOn=false,hintStage=''
 const hintKey=()=>A.stage+(A.stage==='prep'&&prep.kneads>=3?':carry':'')+(orders?.mode==='give'?':give':'')
 function layout(){
  if(A.stage==='prep'&&rolled){rolled=0}
  if(A.stage!=='shape'||!partsOpen)rope.visible=false
  if(A.stage!=='paint'&&A.stage!=='glass')zoom=1
  const changed=panel.dataset.stage!==A.stage
  if(orders&&changed&&A.stage!=='ready'){orders.reset();offering=offering&&A.stage==='prep'&&A.goal==='order'&&!orders.order}
  showPurse()
  panel.dataset.stage=A.stage
  if(changed||A.stage==='prep')scenery()
  const phase=A.stage
  const heating=kilnStage(phase),glass=phase==='glass'
  ink.u.fired.value=phase==='ready'||phase==='unload'||phase==='night'||phase==='unseal'||phase==='home'||phase==='back'?1:0
  ink.u.boundary.value=A.piece.line??.18
  ink.u.coated.value=glass||heating?1:0
  ink.u.heat.value=0
  if(phase==='uses'){
   ui.dataset.step='ready'
   const o=PLACES[usesFor]||PLACES.jumak,w=stored?stored.no+'호':'내 그릇'
   panel.innerHTML='<div class="advice"><b>'+w+' · '+SETS[o.set]+'</b><span class="say">'+o.say+'</span></div><div class="lower">'+btn('leave','그릇집으로','back')+'</div>'
   return
  }
  if(phase==='shop'){
   ui.dataset.step='ready'
   const g=GOODS.find(x=>x.id===shop.picked),coins=orders.coins
   const shut=g&&g.level&&orders.rank<g.level
   const card=g?'<div class="order"><b>'+g.name+'<span class="price">'+coin+g.price+'닢</span></b>'+(orders.owns(g.id)?'<p>이미 산 물건이야. 그림 단계에서 써 봐.</p>':shut?'<p>'+titleOf(g.level)+'이 되면 살 수 있어. 솜씨 점수 '+orders.rank+'/'+g.level+'점</p>':coins>=g.price?'<p>다음 그릇에서 바로 써 볼 수 있어.</p>'+btn('buy','엽전 '+g.price+'닢 내고 사기','next','fire'):'<p>엽전이 '+(g.price-coins)+'닢 더 있어야 해. 손님 주문을 해내면 모을 수 있어.</p>')+'</div>':''
   const mine=GOODS.filter(x=>orders.owns(x.id)).map(x=>x.name)
   panel.innerHTML=card+'<div class="advice"><b>이웃 도구 가게</b><span class="say">'+(mine.length?'산 물건: '+mine.join(', ')+'. ':'')+'물건 앞 엽전 수가 값이야. 사고 싶은 물건을 눌러 봐.</span></div><div class="lower">'+btn('leave','그릇집으로','back')+'</div>'
   return
  }
  if(phase==='center'){
   ui.dataset.step='shape';ink.u.painted.value=0
   panel.innerHTML='<div class="advice"><b>흙 가운데 모으기 '+centre.n+'/3</b><span class="say">'+['돌아가는 흙덩이를 손바닥으로 꾹 눌러 가운데로 모아 봐.','한 번 더! 흙이 가운데로 모이고 있어.','거의 다 됐어. 한 번만 더 눌러 봐.','가운데로 모였어!'][centre.n]+'</span></div>'
   return
  }
  if(phase==='prep'){
   ui.dataset.step='shape'
   // orders on: first pick what this pot is for, a pot for the stall or a customer's order
   const goal=!orders?'':!A.goal?'<div class="order goal"><b>무엇을 만들까?</b><p>그릇을 빚어서 가게에 전시하거나, 손님 주문에 맞춰 만들어 팔 수 있어.</p><div class="pair">'+btn('goalShow','전시할 그릇 만들기','next')+btn('goalOrder','손님 주문 받기','next','fire')+'</div></div>':A.goal==='order'?orderCard():''
   panel.innerHTML=goal+'<div class="advice"><b>흙 준비</b><span class="say">나무판 위 흙덩이를 손바닥으로 꾹 눌러 주물러 봐.</span></div>'
   const aux=document.createElement('div');aux.className='shelf'+(orders?' ord':'')
   const n=list().length
   aux.innerHTML=btn('old','분청 도장')+(n?btn('browse','내 선반 '+n):'')+(orders?btn('shop','도구 가게','next'):'')
   panel.append(aux);return
  }
  if(glass||heating||phase==='ready'){
   ui.dataset.step=glass?'wipe':heating?'kiln':'ready'
   ink.u.painted.value=1
   if(glass){
    panel.innerHTML='<div class="advice"><b>유약 입히기</b><span class="say">그릇을 짚고 위아래로 밀어 봐. 유약 덮인 곳은 불에 따라 빛깔이 달라져.</span>'+(drying?'<small class="dryTag">말려 둔 그릇 1 · 함께 구워져</small>':'')+'</div><div class="kit">'+btn('zoom',zoom>1?'작게':'크게')+btn('spin','물레')+'</div><div class="lower">'+btn('paint','그리기','back')+(have('tool','kilnslot')&&!drying?btn('dry','말려 두기','back'):'')+btn('bake',orders?(drying?'두 그릇 굽기':'가마터로 가기'):'가마에 넣기','next','fire')+'</div>'
    history()
   }else if(climbing&&heating){
    panel.innerHTML=climbCard(phase)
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
   const cur=inks[A.ink]||inks[0]
   panel.innerHTML=(paintsMini?'<div class="paints mini"><button type="button" data-w="paintsOpen" style="--pigment:'+(A.pen==='rub'?'#ffffff':cur[1])+'" aria-label="색 고르기 펼치기"></button><small>색</small></div>':'<div class="paints"><button type="button" class="fold" data-w="paintsFold" aria-label="색 고르기 접기">접기</button><b>바탕</b><div>'+swatches('slip',slip,A.piece.slip)+'</div><b>붓 색</b><div>'+swatches('ink',inks,A.ink)+'</div><div class="tips">'+[0,1,2,3].filter(n=>have('tip',n)).map((n)=>'<button data-w="tip'+n+'" aria-label="'+['가는 붓','중간 붓','굵은 붓','아주 굵은 붓'][n]+'"><i style="width:'+(6+7*n)+'px"></i></button>').join('')+'</div></div>')+
   '<div class="kit">'+btn('fill','전체 칠하기','base')+(have('tool','ring')?btn('ring','귀얄 붓'):'')+(have('tool','inlay')?btn('inlay','상감 칼','brush'):'')+(have('tool','band')?btn('band','국화 띠','petal'):'')+(have('stamp',1)?btn('petal','꽃 도장')+btn('star','별 도장'):'')+(have('stamp',2)?btn('fish','물고기 도장','petal')+btn('lotus','연꽃 도장','petal'):'')+btn('rub','지우개')+btn('zoom',zoom>1?'작게':'크게')+btn('spin','물레')+btn('undo','되돌리기')+btn('redo','다시','undo')+'</div>'+
   '<div class="lower">'+btn('back','빚기')+btn('glass','유약 입히기','next','fire')+'</div><span class="strokeTip say">한 손가락은 그리기, 두 손가락은 돌리기·크게 보기야.</span>'
   history();tools();return
  }
  panel.innerHTML='<div class="advice"><b>그릇집 주인</b><span class="say">배를 살짝 밀어 봐. 입구를 위로 당기면 키가 커져!</span></div>'+
  '<div class="kit">'+(partsOpen&&have('tool','coil')?(PV()&&rolled<1?'<button type="button" class="rollTag" disabled>흙가래 '+Math.round(rolled*100)+'%</button>':'')+['loop','spout','ear'].filter(()=>!(PV()&&rolled<1)).map(k=>btn(k,(A.piece.parts||[]).some(q=>q.kind===k)?NAME[k]+' 떼기':NAME[k],'smooth')).join('')+(A.piece.parts?.length?btn('psize','크기 '+SIZE[A.piece.parts[Math.min(partSel,A.piece.parts.length-1)].s],'smooth'):'')+btn('undo','되돌리기')+btn('redo','다시','undo')+btn('coilDone','다 붙였어','smooth'):btn('palm','손바닥')+(have('tool','gupkal')?btn('gup','굽 깎기','smooth'):'')+(have('tool','coil')?btn('coil','흙가래 붙이기','smooth'):'')+btn('spin','물레')+btn('undo','되돌리기')+btn('redo','다시','undo'))+'</div>'+
  (partsOpen?'':'<div class="lower">'+btn('reset','새 흙')+btn('paint','그림 그리기','brush','fire')+'</div>')
  const aux=document.createElement('div');aux.className='shelf'
  const n=list().length
  aux.innerHTML=btn('old','분청 도장')+(n?btn('browse','내 선반 '+n):'')
  panel.append(aux)
  if(parentID)say('처음 그릇은 선반에 그대로 있어. 두 번째 그릇은 어디를 바꿔 볼까?')
  if(orders?.order){const t=document.createElement('span');t.className='orderTip';t.textContent='주문 · '+orders.order.who+': '+orders.order.lines.join(', ');panel.querySelector('.advice')?.append(t)}
  history()
 }
 function enter(){
  A.goal=null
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
  if(A.stage==='shop'||A.stage==='uses')A.stage=beforeShop==='shop'||beforeShop==='uses'?'ready':beforeShop
  uses?.hide()
  prep.hide();feel.hide();drops.clear()
  up(true);stand.visible=A.open=false;panel.hidden=true;panel.replaceChildren();cam=null
  if(orders){orders.reset();purse.hidden=true;visitor?.hide();body.position.set(0,base,0)}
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
 let serving=false,homeT=0
 function frame(c,mode){
  // tight: the wheel close up. wide: board, wheel and bowl. kiln: the kiln mouth with its board and logs.
  const portrait=H>W*1.04,wideScreen=W>=810
  cx=W*(portrait?.50:wideScreen?.486:.45)
  cy=H*(portrait?.53:.532)
  let pixels=Math.min((H-(portrait?279:117))/.838,W*(portrait?.88:.58)/.96)
  const need=mode.startsWith('tight:')?+mode.slice(6):0
  if(need)mode='tight'
  // serve: the finished pot and the customer who came for it, both whole on screen
  const serve=serving&&mode==='tight'
  if(mode==='tight'&&!portrait){
   // with customers coming in (orders), the wheel sits a little left so the customer at the right stays in view
   if(orders)cx=W*(W>=1100?.37:wideScreen?.45:.43)
   // landscape: the tallest pot (2.57) with the pinching hand above its lip must stay below the
   // top bar (back, title and the picture-book button, about 64px). Lower the wheel first,
   // then step back if lowering alone is not enough.
   const bar=72,reach=Math.max(foot+hmax()+.25,need)-.322/S,far=H*.64
   cy=Math.min(far,Math.max(cy,bar+pixels*S*reach))
   pixels=Math.min(pixels,(cy-bar)/(S*reach))
  }
  unit=pixels*S
  let pitch=.354,y=base+.322
  // 그림 그리기 close-up: two fingers or the 크게 button bring the pot nearer, centred on its belly
  if(mode==='tight'&&(A.stage==='paint'||A.stage==='glass')&&zoom>1){pixels*=zoom;unit=pixels*S;y=base+S*(foot+A.piece.height*.5);cy=H*.52}
  if(mode==='wide'){pixels=Math.min(pixels*.78,(portrait?W*.47:W*.4)/.93);pitch=.5;y=.86;cy=H*(portrait?.56:H<600?.61:.58)}
  // the tool shop counter, seen from the front, all seven things in view
  // landscape: the counter sits right of centre so the hint card at the lower left covers no price
  if(mode==='shop'){pixels=Math.min(pixels*.85,W*(portrait?.94:.6)/2);pitch=.3;y=.93;cy=H*(portrait?.5:.6);if(!portrait)cx=W*.6}
  // landscape kiln: a little lower and further back so the arch top clears the top bar
  // the trial's 오름가마: further back so three chambers, the firebox and the logs are all in view
  if(mode==='climb'){pixels=Math.min(pixels*(portrait?.42:.5),W*(portrait?.3:.36)/1.0);pitch=.16;y=base+.34;cy=H*(portrait?.55:.62);if(!portrait){cx=W*.53;const card=Math.min(W*.23,236)+Math.min(Math.max(W*.021,10),30)+8;pixels=Math.min(pixels,(cx-card)/1.38)}}
  if(mode==='kiln'){pixels=Math.min(pixels*(portrait?.66:.56),(portrait?W*.4:W*.4)/.9);pitch=.14;y=base+.2;cy=H*(portrait?.57:.66);if(!portrait){
   // the board with the pot stands left of the kiln wall; keep it clear of the hint card at
   // the lower left (about min(23vw,236px) wide plus its margin)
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
  if(serve&&!portrait&&visitor){
   // from the pot's left side to the customer's far shoulder must fit between the hint card at the
   // left and the right edge: shrink about the wheel, then slide right to clear the card
   // the page's own boxes set the room: the order slip and hint card at the left, the button column at the right
   const rightOf=sel=>{let x=0;for(const e of panel.querySelectorAll(sel)){const b=e.getBoundingClientRect();if(b.width>0)x=Math.max(x,b.right)}return x}
   const leftOf=sel=>{let x=W;for(const e of panel.querySelectorAll(sel)){const b=e.getBoundingClientRect();if(b.width>0)x=Math.min(x,b.left)}return x}
   const card=Math.max(Math.min(W*.23,236)+Math.min(Math.max(W*.021,10),30)+38,rightOf('.order,.advice')+10),kit=leftOf('.kit'),edge=(kit<W&&kit>W*.5?kit-12:W-16)
   const sx=p=>{stand.updateMatrixWorld(true);const w=stand.localToWorld(p.clone()).project(c);return (w.x+1)/2*W}
   const potR=S*Math.max(...A.piece.r)+.03
   for(let i=0;i<4;i++){
    const l=sx(new T.Vector3(0,base+.2,-potR)),r=Math.max(sx(new T.Vector3(0,base+.6,visitor.spot.z+visitor.reach+.3)),sx(new T.Vector3(-.15,base+1.15,visitor.spot.z+visitor.reach+.32)))
    if(l>=card-1&&r<=edge+1)break
    const k=Math.min(1,(edge-card)/(r-l));pixels*=k
    const l2=cx+(l-cx)*k;cx+=Math.max(0,card-l2);const r2=cx+(r-cx)*k;if(r2>edge)cx-=r2-edge
    place()
   }
   unit=pixels*S
  }
  // 흙 준비 (wide) with a customer waiting at the stall: on a narrower screen (a tablet) the customer stood
  // half outside the right edge. Step back until the head is in view.
  if(mode==='wide'&&!portrait&&orders&&visitor?.who){for(let i=0;i<4;i++){stand.updateMatrixWorld(true);const w=stand.localToWorld(v3c.set(-.15,base+1.15,visitor.spot.z+.35)).project(c),r=(w.x+1)/2*W;if(r<=W-16)break;pixels*=Math.max(.6,(W-16-cx)/(r-cx));place()}}
  if(!portrait&&!serve&&!((A.stage==='paint'||A.stage==='glass')&&zoom>1)&&(mode==='tight'||mode==='wide'||mode==='kiln'||mode==='climb'))fitWork(c,mode,place,()=>({cx,pixels}),(x,px)=>{cx=x;pixels=px;if(mode==='tight')unit=px*S})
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
  }else if(g&&g.kind==='give'){
   // handing over: a gripping hand on the left of the pot pushes it to the customer on the right
   const p=A.piece,t2=.6,r=radius(p.r,t2)
   feel.ghost(1);feel.show('grip',H1.set(-.03,base+S*(foot+p.height*t2),body.position.z-(S*r+.04)),H2.set(0,1,.25),DOWN,HS*1.1,false)
  }else if(!g&&!tapped[hintKey()]&&(A.stage==='paint'||A.stage==='glass'||A.stage==='prep'||(A.stage==='ready'&&orders?.mode==='give'))){
   // 첫 사용 안내 (2027-01-02): a faint hand shows what to do in every step where the child has not
   // touched anything yet; the first touch in that step ends it
   idle+=dt
   if(idle>2&&!prep.busy){
    const s=(t*.7)%1,P=A.piece;feel.ghost(.62);hintOn=true
    const fr=(tt,dz=0)=>H1.set(-S*radius(P.r,tt)*.98-.01,base+S*(foot+P.height*tt),dz)
    if(A.stage==='paint'){const w=S*radius(P.r,.5)*.45;feel.show('brush',fr(.5,-w+2*w*s),H2.set(-1,.2,0),DOWN,HS*1.2,false)}
    else if(A.stage==='glass')feel.show('brush',fr(.78-.42*s),H2.set(-1,.2,0),DOWN,HS*1.2,false)
    else if(A.stage==='prep'){const l=prep.target('lump');if(l){if(prep.kneads<3)feel.show('press',l.setY(l.y+.06*Math.abs(Math.cos(s*Math.PI))),DOWN,H3.set(1,0,0),HS*1.3);else{const w=prep.target('wheel');if(w)feel.show('grip',l.lerp(w,s),DOWN,H3.set(1,0,0),HS*1.3)}}}
    else{const r=radius(P.r,.6);feel.show('grip',H1.set(-.03,base+S*(foot+P.height*.6),-(S*r+.04)+.7*s),H2.set(0,1,.25),DOWN,HS*1.1,false)}
   }else if(hintOn){feel.hide();hintOn=false}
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
  // a pot made on the big wheel is shown a little smaller inside the kiln chamber, so it never pokes through
  if((kilnStage(A.stage)||visitor?.carrying)&&grow>=1){const p=A.piece,k=Math.min(1,1.365/Math.max(...p.r),1.815/widthOf(p),2.57/p.height);body.scale.setScalar(S*k)}else if(grow>=1&&body.scale.x!==S)body.scale.setScalar(S)
  if(grow<1){grow=Math.min(1,grow+dt/.45);const e=1-(1-grow)**3;body.scale.set(S*(1.25-.25*e),S*(.25+.75*e),S*(1.25-.25*e))}
  drops.tick(calm?dt*3:dt)
 }
 function kick(amount){wob.amp=amount;wob.t=0;wob.phase=Math.random()*6.28}
 // 다음 단계 반짝 (2027-01-02): once the child has done this step and then rests 4 s, the button
 // for the next step pulses, again every 8 s while nothing is touched
 function nextBtn(){
  if(panel.hidden||trip||grab)return null
  const q=k=>{const b=panel.querySelector('[data-w="'+k+'"]');return b&&!b.disabled?b:null}
  if(A.stage==='shape')return hinted?q('paint'):null
  if(A.stage==='paint')return tapped.paint?q('glass'):null
  if(A.stage==='glass')return tapped.glass?q('bake'):null
  if(A.stage==='ready'&&!(orders&&(orders.mode==='check'||orders.mode==='give')))return q('check')||q('order')||q('hang')||q('visit')||q('street')
  return null
 }
 function nudge(dt,t){
  const b=nextBtn()
  if(!b){still=0;return}
  still+=dt
  if(still>4&&t-nudgedAt>8){nudgedAt=t;b.classList.remove('pulse');void b.offsetWidth;b.classList.add('pulse')}
 }
 document.addEventListener('pointerdown',()=>{still=0},true)
 // 음성 안내 (원장님 2027-01-02): off by default; the speaker button on the guide card turns it on, and then
 // each new guide line and each customer's words are read aloud in the phone's own Korean voice
 const voiceOK=typeof speechSynthesis!=='undefined'&&typeof SpeechSynthesisUtterance!=='undefined'
 function speak(text){
  if(!voiceOK||!text)return
  try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(text.replace(/★/g,'').replace(/·/g,', ').trim());u.lang='ko-KR';u.rate=1.02;u.pitch=1.05;speechSynthesis.speak(u);heard=text}catch{}
 }
 function voiceTick(){
  if(!voiceOK||panel.hidden)return
  const hd=panel.querySelector('.advice > b')
  if(hd&&!hd.querySelector('.voiceBtn'))hd.insertAdjacentHTML('beforeend','<button type="button" class="voiceBtn" data-w="voice" aria-pressed="'+voiceOn+'" aria-label="'+(voiceOn?'소리 안내 끄기':'소리로 듣기')+'">'+(voiceOn?'🔊':'🔈')+'</button>')
  if(!voiceOn)return
  const bub=document.querySelector('.visitBubble'),bt=bub&&!bub.hidden?bub.textContent:''
  const line=bt&&bt!==spoken?bt:(panel.querySelector('.advice .say')||panel.querySelector('.say'))?.textContent||''
  if(line&&line!==spoken){spoken=line;speak(line)}
 }
 function tick(dt,t,c,calm){
  voiceTick()
  setBig(have('tool','bigwheel'))
  if(hintKey()!==hintStage){hintStage=hintKey();idle=0;still=0;if(hintOn){feel.hide();hintOn=false}}
  nudge(dt,t)
  cam=c
  const kilned=kilnStage(A.stage),hot=A.stage==='heating'
  if(trip&&A.stage===(trip.dir==='out'?'travel':'back')){
   trip.t+=dt
   const box=panel.querySelector('.trip');if(box){box.style.setProperty('--p',tripAt().toFixed(3));const w=TRIP[trip.dir][Math.min(2,Math.floor(trip.t/.8))],b=box.querySelector('.tripSay');if(b&&b.textContent!==w)b.textContent=w}
   if(trip.t>=2.4)endTrip()
  }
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
    const band=climbing?(firing.temp<.42?'불구멍 불빛이 빨개. 은은한 불이야. 장작을 더 넣으면 세져.':firing.temp<.76?'불빛이 주황빛이야! 맑은 불이야.':'불빛이 노랗게 하얘! 센 불이야.'):firing.temp<.42?'불이 은은해. 장작을 더 넣으면 세져.':firing.temp<.76?'맑은 불이야! 유약이 녹기 시작했어.':'센 불이야! 그릇이 붉게 달아올랐어.'
    // the result is the band the needle is in when the time bar ends, so say so near the end
    const words=climbing&&firing.cheer?'좋아! 불빛이 노랗게 환할 때 딱 맞춰 넣었어. ('+firing.good+'번)':climbing&&firing.flaring&&firing.clock<WINDOW-1?'지금! 불구멍이 노랗게 환해. 장작을 넣어 봐.':!firing.started?(climbing?'장작을 끌어 가마 옆 불구멍(작은 네모 구멍)에 넣어 봐. 불구멍이 노랗게 환해질 때 넣으면 좋아!':'오른쪽 장작을 끌어 가마 아래 불구멍에 넣어 봐.'):firing.clock>WINDOW?fires[firing.result].name+'로 구워졌어. 가마가 식는 중이야.':WINDOW-firing.clock<3?'곧 끝나! 끝날 때 바늘이 있는 칸으로 구워져.':band
    const sayNode=panel.querySelector('.say');if(sayNode&&sayNode.textContent!==words)sayNode.textContent=words
   }else if(A.stage==='unload'||A.stage==='unseal'||A.stage==='home'){
    const i=panel.querySelector('.gauge i');if(i)i.style.setProperty('--t',Math.min(1,firing.needle).toFixed(3))
    markBand()
   }
   const NEXT={loaded:'seal',sealed:'light',lit:'heating',morning:'unseal',opened:'unload'}
   if(climbing&&A.stage==='seal'){const s=panel.querySelector('.say'),w='흙벽돌 더미를 눌러 칸 입구를 막아. 한 번 누를 때마다 한 줄씩 쌓여. ('+firing.bands+'/3)';if(s&&s.textContent!==w)s.textContent=w}
   if(climbing&&NEXT[ev]){A.stage=NEXT[ev];layout();firing.enter(A.stage);buzzOn&&buzz(20)}
   else if(climbing&&ev==='unloaded'){A.stage='home';layout();firing.enter('home');say('다 구웠어! 그릇을 안고 성안 그릇집으로 돌아가자.')}
   else if(ev==='loaded'){A.stage='heating';firing.enter('heating');layout();buzzOn&&buzz(20)}
   else if(ev==='cooled'){A.piece.fire=firing.result;A.piece.goodLogs=firing.good||0;A.piece.temp=+Math.min(1.5,Math.max(0,firing.needle)).toFixed(3);bakeDried();A.stage=climbing?'night':'unload';firing.enter(A.stage);layout()}
   else if(ev==='unloaded'){A.stage='ready';A.spin=false;layout();say(fires[fireOf(A.piece)].say+' 물레를 돌려 보고 전시해 봐.')}
  }
  if(A.stage==='prep')prep.tick(dt,calm)
  if(orders)goalTick(dt)
  // 꺼내기: the pot turns in the light while it comes out; then the walk home starts by itself
  if(climbing&&A.stage==='unload'){A.angle=angleWrap(A.angle+dt*2.2);rotate()}
  if(climbing&&A.stage==='home'&&!grab){homeT+=dt;if(homeT>1.4){homeT=0;A.stage='back';trip={dir:'back',t:0};layout();firing.enter('back')}}else homeT=0
  const shopping=A.stage==='shop'||A.stage==='uses'
  if(A.stage==='shop')shop.tick(dt,t)
  const reach=orders?.reach||0
  const view=A.stage==='prep'?'wide':kilned?(climbing?'climb':'kiln'):shopping?'shop':reach?'tight:'+reach.toFixed(2):'tight'
  c.layers.set(kilned||shopping?4:0);c.userData.kilnLight=kilned?ink.u.heat.value:0
  serving=!!(orders&&A.stage==='ready'&&visitor?.who)
  const now=W+'x'+H+'-'+view+(serving?'-serve':'')+(view==='wide'&&orders&&visitor?.who?'-v':'')+((A.stage==='paint'||A.stage==='glass')&&zoom>1?'-z'+zoom.toFixed(2):'')
  if(key!==now){
   if(grab)up(true)
   key=now
   frame(c,view)
  }
  apply()
  const drag=grab&&A.stage==='shape'&&grab.kind!=='turn'
  if(A.spin&&(!calm||A.asked)&&!kilned&&A.stage!=='prep'&&(!grab||drag||grab.spinning))A.angle=angleWrap(A.angle+dt*1.18*(drag?.48:grab?.spinning?1.35:1)*(calm?.6:1))
  if(grab?.spinning&&A.stage==='paint'){rotate();const [a,b]=grab.prev;dab(grab,point(a/W,b/H))}
  rotate()
  feelTick(dt,t,calm)
  if(orders&&A.stage==='ready'){
   const r=orders.tick(dt,calm)
   if(r==='paid'){const glad={fire:'불을 잘 맞췄구나!',logs:'불빛이 참 곱게 들었네!',art:'그림이 정말 곱네!',tool:'새 물감이 참 예뻐요!'};visitor?.happy([...orders.bonus.filter(b=>b.ok).map(b=>glad[b.key]),['','고마워요. 잘 쓸게요.','좋은 그릇이네요. 고마워요!','딱 제가 바라던 그릇이에요! 또 올게요!'][orders.paidStars||1]].join(' '),orders.paidStars||1)}
   if(r==='done'&&orders.result?.refuse){layout();say('모양이 달라서 손님이 다시 만들어 달래. 엽전은 그대로야.');buzzOn&&buzz(30);cue?.('wood',.5)}
   else if(r==='done'){const n=orders.stars;layout();say(n===3?'별 3개! '+orders.order.who+'의 주문에 꼭 맞아!':n===2?'별 2개! 주문에 가까워. 손님이 좋아해.':'별 1개. 손님이 받아 줘. 다음엔 주문서의 모양을 더 닮게 빚어 봐.');buzzOn&&buzz(n===3?[20,40,20,40,30]:16);cue?.(n===3?'water':'wood',.7)}
   else if(r==='paid'){showPurse();layout();say('엽전 '+orders.paid+'닢을 받았어. 그릇은 손님이 가져가. 다음 손님을 맞으면 새 흙으로 빚어.')}
   else if(orders.mode==='check'&&orders.lines.length!==orderLines){orderLines=orders.lines.length;layout()}
  }
  if(visitor)visitTick(dt,t,calm,c)
  feel.place(c,stand)
 }
 // the customer in the shop follows the order: offered or taken, paid, then leaving with the pot
 function visitTick(dt,t,calm,c){
  calmNow=!!calm
  if(parade){paradeTick(dt,t,c);return}
  if(buying){buyTick(dt,t,c);return}
  const open=A.open&&(A.stage==='ready'||A.stage==='prep')
  const m=orders.mode,who=m==='paying'||m==='paid'?orders.paidTo:orders.order||(offering?orders.offer():null)
  visitor.want(open?who:null)
  // while the ruler of a height check is up, the bubble steps aside so the red band shows
  // while the pot is being checked (water, ladle, ruler) the bubble and the customer step aside so the check shows
  visitor.quiet(!!orders.reach||m==='check'||(m==='give'&&grab?.kind==='give'))
  visitor.room(m==='give')
  // while handing over, the buttons on the right step away so the pot and the customer stay in view
  panel.classList.toggle('giving',m==='give'&&open)
  if(who&&m!=='paying'&&m!=='paid')visitor.say(m==='give'?'이리 주세요!':orders.result?.refuse?'모양이 달라요. 다시 만들어 주세요.':who.ask)
  if(visitor.carrying&&open){
   // the pot rests in the customer's hands: its foot a little below them
   // held low in both arms, so the customer's face stays in view above the pot
   // the pot sits just in front of the hands (toward the way the customer faces), so the fingers touch its sides and never poke through
   // the pot shrinks when it is big (body.scale), so the hands hold its real, smaller size
   const h=visitor.hands(v3b),ks=body.scale.x,R=ks*Math.max(...A.piece.r)
   // clearly in front of the hands (they hold it from behind, so no finger pokes through) and higher, so its foot stays on screen
   h.x-=.9*R*.88;h.z-=.43*R*.88
   h.setY(h.y-ks*(foot+A.piece.height)*.58)
   // a tall pot held this low can drop below the bottom edge: lift it until its foot is on screen
   if(c){for(let i=0;i<40;i++){stand.updateMatrixWorld(true);const q=stand.localToWorld(v3c.copy(h)).project(c);if((1-q.y)/2<=1-40/H)break;h.y+=.03}}
   body.position.lerp(h,Math.min(1,dt*7));body.visible=true
  }
  // the customer walked out with the pot: the wheel stays empty until the next clay
  if(visitor.tick(dt,t,calm,c,open)==='gone'){body.position.set(0,base,0);body.visible=A.stage!=='prep'&&!(stored&&orders.sold(stored.id)&&A.stage==='ready')}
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
   if(STAMPS.includes(A.pen)&&A.piece.marks.filter(m=>STAMPS.includes(m.tool)).length>=30){say('도장이 너무 많으면 무늬가 어지러워져. 되돌리거나 지워 봐.');g.line=null;return}
   g.line={tool:A.pen,ink:A.ink,size:A.size,xy:[]}
   A.piece.marks.push(g.line)
   cue?.(A.pen==='rub'||A.pen==='ring'?'rub':STAMPS.includes(A.pen)?'wood':'ink',q.u);buzzOn&&buzz(STAMPS.includes(A.pen)||A.pen==='ring'?12:6)
  }
  if(STAMPS.includes(g.line.tool)&&g.line.xy.length)return
  g.lastQ=q
  const n=g.line.xy.length
  if(g.count<10000&&addPoint(g.line,q.u,q.v)){
   ink.draw(A.piece,g.line,n);g.count++;g.changed=true;if(g.count%6===0)cue?.(g.line.tool==='rub'?'rub':'ink',q.u)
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
  idle=0;still=0;tapped[hintKey()]=true;if(hintOn){feel.hide();hintOn=false}
  if(A.stage==='prep'){if(prep.tap(aim(u,v),u*W,v*H))grab={kind:'prep',u,v};return}
  if(A.stage==='uses')return
  if(A.stage==='shop'){const id=shop.pick(aim(u,v));if(id){shop.select(id);layout()}return}
  if(kilnStage(A.stage)){
   if(firing?.tap(aim(u,v))){grab={kind:'kiln',u,v};firing.stopHint()}
   return
  }
  if(A.stage==='center'){if(centre.n<3&&(point(u,v)||Math.abs(u*W-cx)<unit*1.6)){grab={kind:'center'};centre.press=1;centre.idle=0}return}
  const px=u*W,py=v*H,hit=point(u,v),p=A.piece
  if(orders&&A.stage==='ready'&&orders.mode==='give'&&(hit||Math.abs(px-cx)<unit*1.2)&&orders.giveStart()){grab={kind:'give',px,py};return}
  const t=clamp(((cy-py)/unit+.322/S-foot)/p.height,0,1)
  const edge=Math.abs(px-cx)<unit*(radius(p.r,t)+.15)&&py<cy+unit*1.26&&py>cy-unit*(p.height-1.1+.26)
  const h=hit?.v??t
  const kind=A.stage==='ready'?'turn':A.stage==='glass'?(hit||edge?'glaze':'turn'):A.stage==='paint'?(hit?'brush':'turn'):hit||edge?(h>.80?'lip':'side'):'turn'
  // the clay changes shape only while the wheel turns: on a still wheel a touch leaves it as it is, says so,
  // and makes the 물레 button blink
  if(A.stage==='shape'&&partsOpen&&PV()&&rolled<1){grab={kind:'roll',px,last:px,start:snapshot(),spin:A.spin};A.spin=false;return}
  if(A.stage==='shape'&&partsOpen&&p.parts?.length){
   // the nearest part under the finger, only while the coil menu is open, so pushing the turning wall never
   // catches a handle going by; the pouring lip stays on the rim, a touch only picks it for 크기
   let best=-1,bd=unit*.55
   p.parts.forEach((q,i)=>{const at=reach(p,q,body.rotation.y),d=Math.hypot(px-(cx+unit*at.side),py-(cy-unit*(at.y-.322/S)));if(at.front<.45&&d<bd){bd=d;best=i}})
   if(best>=0){const q=p.parts[best];if(partSel!==best){partSel=best;layout()}grab={kind:'part',i:best,py,t0:q.t,start:snapshot(),spin:A.spin,pan:u,fixed:q.kind==='spout'};A.spin=false;cue?.('rub',u,.4);return}
  }
  if(A.stage==='shape'&&!A.spin&&(kind==='lip'||kind==='side')){
   grab={kind:'still'};say('물레를 먼저 돌려요. 돌아가는 흙만 모양이 바뀌어.')
   const b=panel.querySelector('[data-w="spin"]');if(b){b.classList.remove('pulse');void b.offsetWidth;b.classList.add('pulse')}
   return
  }
  grab={px,py,h,kind,side:px>=cx?1:-1,start:snapshot(),spin:A.spin}
  if(kind==='glaze'){
   A.piece.line=clamp(h,.015,.93);ink.u.boundary.value=A.piece.line;guide(A.piece.line);cue?.('water',u,.6);buzzOn&&buzz(8)
  }else if(kind==='brush'){
   grab.prev=[px,py];grab.count=counts(p)
   // 물레 띠 (원장님 2027-01-02): if the wheel is turning, it keeps turning under the still brush and draws a line round the pot
   grab.spinning=!!A.spin&&A.stage==='paint'&&A.pen==='brush'
   if(grab.spinning&&!spunTold){spunTold=true;say('물레가 돌면 붓만 대도 띠가 그려져! 위아래로 움직이면 나선이야.')}
   if(!grab.spinning)A.spin=false;dab(grab,hit)
  }else if(kind!=='turn')guide(h)
 }
 function move(u,v){
  const g=grab;if(!g)return
  if(g.kind==='center'||g.kind==='still')return
  if(g.kind==='prep'){g.u=u;g.v=v;prep.move(aim(u,v),u*W,v*H,scale);return}
  if(g.kind==='kiln'){g.u=u;g.v=v;firing.move(aim(u,v));return}
  if(g.kind==='give'){orders.giveMove((u*W-g.px)*S/unit);return}
  if(g.kind==='roll'){
   const d=Math.abs(u*W-g.last);g.last=u*W
   if(d>0&&rolled<1){rolled=Math.min(1,rolled+d/(unit*7));rope.visible=true;rope.scale.set(1+rolled*.5,.15+rolled*.55,1);if(Math.random()<.2)cue?.('rub',u,.3)
    if(rolled>=1){buzzOn&&buzz(16);cue?.('wood',.6);say('흙가래가 다 됐어! 붙일 것을 골라 봐.');layout()}}
   return
  }
  if(g.kind==='part'){
   const q=A.piece.parts?.[g.i];if(!q||g.fixed)return
   const t=Math.min(.9,Math.max(.2,g.t0-(v*H-g.py)/(unit*A.piece.height)))
   if(Math.abs(t-q.t)>.002){q.t=+t.toFixed(3);g.changed=true;parts.sync(A.piece);guide(t)}
   return
  }
  const dx=u*W-g.px,dy=v*H-g.py,old=g.start.piece
  if(g.kind==='glaze'){
   const line=point(u,v)?.v??g.h-dy/unit/old.height
   A.piece.line=clamp(line,.015,.93);guide(A.piece.line);ink.u.boundary.value=A.piece.line
   if(Math.abs(line-(g.lastSound??g.h))>.08){g.lastSound=line;cue?.('water',u,.4)}
   return
  }
  if(g.kind==='brush'){
   const [a,b]=g.prev,d=u*W-a,e=v*H-b
   const n=Math.min(22,Math.ceil(Math.hypot(d,e)/6))
   for(let i=1;i<=n;i++)dab(g,point((a+d*i/n)/W,(b+e*i/n)/H))
   g.prev=[u*W,v*H];return
  }
  if(!g.changed&&Math.hypot(dx,dy)<1.5)return
  if(g.kind==='lip')g.kind=Math.abs(dy)>.74*Math.abs(dx)?'height':'side'
  if(g.kind==='turn'){A.angle=angleWrap(g.start.angle+dx/unit*1.28);rotate();g.changed=true;return}
  const before=g.last??[dx,dy];g.force=Math.min(1,(g.force||0)+Math.hypot(dx-before[0],dy-before[1])/(unit*.12));g.last=[dx,dy];g.pan=u
  let limit=''
  if(g.kind==='height'){
   const want=old.height-dy/unit
   A.piece.height=clamp(want,HMIN,hmax());guide(1)
   if(want>hmax()+.02)limit='high';else if(want<HMIN-.02)limit='low'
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
  if(g.kind==='roll'){A.spin=g.spin;if(rolled<1){const b=panel.querySelector('.rollTag');if(b)b.textContent='흙가래 '+Math.round(rolled*100)+'%'}return}
  if(g.kind==='part'){
   A.spin=g.spin
   if(cancel){restore(g.start);return}
   if(g.changed){keep(g.start);history();cue?.('wood',g.pan??.5,.5);buzzOn&&buzz(8);{const q=A.piece.parts[g.i];say(NAME[q.kind]+(q.t>.7?'를 어깨 쪽에 붙였어.':q.t<.35?'를 아래쪽에 붙였어.':'를 허리에 붙였어.'))}}
   return
  }
  if(g.kind==='give'){
   feel.hide()
   // keep the work on the shelf first, so the record can say who it went to
   if(!stored){const w=store(A.piece,A.angle,parentID);if(w){stored=w;parentID=w.id}}
   const r=cancel||!stored?orders.giveEnd(null,true):orders.giveEnd(stored.id)
   if(r==='sold')visitor?.receive()
   layout();if(r==='back')say('조금 더 오른쪽으로 끌어야 손님이 받을 수 있어.');return
  }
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
  if(k==='voice'){voiceOn=!voiceOn;try{localStorage.setItem('han.wheel.voice',voiceOn?'1':'0')}catch{};for(const b of panel.querySelectorAll('.voiceBtn'))b.remove();spoken='';if(!voiceOn&&voiceOK)speechSynthesis.cancel();voiceTick();return}
  if(!k||grab||parade||buying)return
  cue?.('tint',.5,.2)
  if(k==='dexClose'){A.dexOpen=false;layout();return}
  if(shop&&k==='shop'){beforeShop=A.stage;A.stage='shop';shop.select(null);layout();return}
  if(uses&&k==='visit'){const o=orders.paidTo&&orders.mode==='paid'?orders.paidTo:stored?orders.gave(stored.id):null;if(!o)return;usesFor=o.id;beforeShop='ready';A.stage='uses';layout();return}
  if(shop&&k==='leave'){A.stage=beforeShop==='shop'||beforeShop==='uses'?'ready':beforeShop;layout();return}
  if(shop&&k==='buy'){
   const g=GOODS.find(x=>x.id===shop.picked)
   if(g&&!(g.level&&orders.rank<g.level)&&orders.buy(g.id,g.price,g.name)){shop.bought(g.id);showPurse();cue?.('wood',.6);buzzOn&&buzz(16);layout();say(g.name+((g.name.charCodeAt(g.name.length-1)-0xac00)%28?'을':'를')+' 샀어! 그림 그리기에서 써 봐.')}
   return
  }
  if(orders&&(k==='goalShow'||k==='goalOrder')){A.goal=k==='goalShow'?'show':'order';offering=A.goal==='order'&&!orders.order;layout();if(A.goal==='order')say('손님이 찾아왔어. 주문서를 보고 받을지 정해 봐.');return}
  // 다시 만들기: the order stays; this clay goes back onto the wheel to be shaped again (fire and glaze
  // start over, the painting stays), with no coin lost
  if(orders&&k==='remake'){if(orders.busy)return;orders.remake();if(stored)parentID=stored.id;stored=null;delete A.piece.fire;delete A.piece.temp;delete A.piece.goodLogs;A.stage='shape';A.spin=true;layout();say('다시 빚어 보자. 주문서의 점선 모양을 따라 빚으면 별이 늘어.');return}
  if(orders&&['order','take','skip','check','drop'].includes(k)){
   if(orders.busy)return
   // draw the panel first, then the words, so the new line is not wiped by the redraw
   let words=''
   if(k==='order'){if(orders.mode==='paid'){orders.reset();freshAfterSale()}offering=true}
   else if(k==='take'){orders.take(orders.offer()?.id);offering=false;A.slipOpen=false;words=A.stage==='ready'?'주문을 받았어. 그릇이 주문에 맞는지 맞춰 봐.':'주문을 받았어. 주문서를 보며 그릇을 빚어 봐.'}
   else if(k==='skip')orders.skip()
   else if(k==='drop'){orders.drop();offering=false}
   else if(k==='check'){if(stored&&orders.sold(stored.id)){layout();say('이 그릇은 이미 손님께 드렸어. 새 흙으로 빚어 봐.');return}A.spin=false;orderLines=0;orders.check(A.piece,stored?.id);words='손님 물건으로 맞춰 보는 중이야. 잘 봐!'}
   layout();if(words)say(words);return
  }
  if(k==='glass'){A.stage='glass';A.spin=false;layout();return}
  if(k==='bake'){
   if(climbKiln){
    // 원장님 (2027-01-02): the pot is always fired in the 3단 오름가마 outside the walls, in stage 1
    // too. The small kiln below stays only for the class version (?climb=0 brings it back for a check).
    if(!climbing){
     firing=makeClimb({stand,body,base,hand:feel,drops,cue:(k,u)=>cue?.(k,u),say:t=>say(t),buzzOn,piece:()=>A.piece,S})
     firing.group.traverse(m=>m.layers.enable(4));body.layers.enable(4)
     scene.traverse(m=>{if(m.isLight)m.layers.enable(4)})
     hearth=()=>{};climbing=true
    }
    firing.enter('load');firing.hold?.(true);A.stage='travel';A.spin=false;trip={dir:'out',t:0};layout();return
   }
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
  if(k==='skipTrip'){if(trip)endTrip();return}
  if(k==='slipOpen'||k==='slipFold'){A.slipOpen=k==='slipOpen';layout();return}
  if(k==='goHome'){if(A.stage==='home'){A.stage='back';trip={dir:'back',t:0};layout();firing.enter('back')}return}
  if(k==='unbake'){A.stage='glass';layout();return}
  if(k==='hang'){exhibit();return}
  if(k==='street'){back('wheel');notify(stored.no+'호를 그릇집 앞에 놓았어. 다시 누르면 볼 수 있어.');return}
  if(k==='draft'){bring();return}
  if(k==='browse'||k==='next'||k==='prev'){browse(k==='prev'?-1:1);return}
  if(k==='paint'||k==='fresh'||k==='reset')partsOpen=false
  if(k==='fresh'||k==='reset'){rolled=0;rope.visible=false}
  if(k==='fresh'||k==='revise'){
   if(stored)parentID=stored.id
   stored=null
   if(k==='fresh'){A.goal=null;parentID=null;stack.length=redo.length=0;restore({piece:blank(),angle:0});A.stage='prep';A.spin=true;layout();return}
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
  if(k.startsWith('tip')){A.size=SIZES[+k.slice(3)];tools();return}
  if(k.startsWith('slip')){
   const id=+k.slice(4)
   if(A.piece.slip!==id){keep(snapshot());A.piece.slip=id;ink.tint(A.piece);tools()}
   say(slip[id][0]+' 바탕 위에 선을 그어 봐.');return
  }
  if(k==='zoom'){zoom=zoom>1?1:1.7;layout();return}
  if(k==='paintsFold'||k==='paintsOpen'){paintsMini=k==='paintsFold';layout();return}
  if(selling&&k==='keep'){const shelf=selling.shelf;selling=null;if(!shelf)drop();layout();return}
  if(k==='sellNow'&&show&&stored&&show.offers(stored.id).length){selling={id:stored.id,note:'',shelf:true};layout();say('그때 보고 간 세 사람 중에 누구에게 팔까?');return}
  if(selling&&/^sell\d$/.test(k)){
   const r=show.sell(selling.id,+k.slice(4),n=>orders.addShow(n));if(!r)return
   const id=selling.id;selling=null;buying={r:{...r},id,phase:'want'};showPurse();layout();say(r.name+'이(가) 그릇을 가지러 와.');return
  }
  if(k==='dry'&&have('tool','kilnslot')&&!drying){
   // 가마 칸 하나 더 (명장 14닢, 원장님 "권장안대로"): the glazed pot is set aside to dry, the child makes one more,
   // and both go into the kiln together, side by side in the same fire
   drying={piece:copy(A.piece),angle:A.angle};try{localStorage.setItem('han.wheel.market.v1.drying',JSON.stringify(drying))}catch{}
   stored=null;parentID=null;stack.length=redo.length=0;restore({piece:blank(),angle:0});A.stage='prep';A.spin=true;prep.reset?.();layout()
   say('그릇을 말려 두었어. 하나 더 빚어 같이 구워 봐!');cue?.('wood',.4);return
  }
  // the coil parts live behind one button, so the phone's button column stays short (at most 7)
  if(k==='coil'&&have('tool','coil')&&A.stage==='shape'){partsOpen=true;A.spin=false;say(PV()&&rolled<1?'먼저 흙가래를 밀어 봐. 화면을 옆으로 쓱쓱 문질러!':'붙일 것을 골라 봐. 붙인 건 끌어서 옮겨.');layout();return}
  if(k==='coilDone'){partsOpen=false;say(A.piece.parts?.length?'다 붙였어! 그림을 그리거나 더 빚어 봐.':'다음에 붙여도 돼.');layout();return}
  if((k==='loop'||k==='spout'||k==='ear')&&have('tool','coil')&&A.stage==='shape'){
   rope.visible=false
   // 흙가래 붙이기 (명장 12닢): a rolled coil becomes a ring handle on the right side, a pouring lip on the rim at
   // the left, or a pair of lugs on the shoulder. The child drags a handle or lug up and down; pressing again takes it off.
   const before=snapshot(),list2=A.piece.parts||[],has=list2.findIndex(q=>q.kind===k)
   if(has>=0){
    list2.splice(has,1);if(!list2.length)delete A.piece.parts;partSel=Math.max(0,(A.piece.parts?.length||1)-1)
    keep(before);parts.sync(A.piece);cue?.('rub',.5);say(NAME[k]+'를 떼었어.');layout();return
   }
   A.spin=false
   const s0=START[k],a=(((-body.rotation.y/tau)+s0.turn)%1+1)%1
   A.piece.parts=[...list2,{kind:k,t:s0.t,a:+a.toFixed(4),s:1}];partSel=A.piece.parts.length-1;keep(before);parts.sync(A.piece)
   kick(.03);cue?.('wood',.7);buzzOn&&buzz(14)
   say(k==='loop'?'고리 손잡이를 붙였어! 잡고 위아래로 끌어 봐.':k==='spout'?'귀때를 붙였어. 물이 여기로 흘러.':'항아리 귀를 붙였어. 끈을 꿸 수 있어.');layout();return
  }
  if(k==='psize'&&A.piece.parts?.length&&A.stage==='shape'){
   // 크기: the part touched last gets a size smaller, middle or bigger, in turn
   const before=snapshot(),q=A.piece.parts[Math.min(partSel,A.piece.parts.length-1)]
   q.s=(q.s+1)%3;keep(before);parts.sync(A.piece);cue?.('wood',.5);buzzOn&&buzz(8)
   say(NAME[q.kind]+' 크기: '+SIZE[q.s]);layout();return
  }
  if(k==='gup'){
   // 굽칼 (명장 10닢): each press pares the foot a little slimmer, down to the clay's own limit
   // the foot may go down to about half the pot's widest part, less so higher up, so a few presses finish it
   const r=A.piece.r,lo=i=>bounds(i/N)[0],before=r.slice(),top=Math.max(...r)
   for(let i=0;i<=8;i++){const k2=.16*(1-i/9),floor=Math.max(lo(i),top*(.45+.055*i));if(r[i]>floor)r[i]=Math.max(floor,r[i]*(1-k2))}
   if(r.every((x,i)=>Math.abs(x-before[i])<.006)){for(let i=0;i<=8;i++)r[i]=before[i];say('굽이 가장 날씬해. 더 깎으면 못 서.');return}
   keep({piece:{...copy(A.piece),r:before},angle:A.angle});mark();kick(.03);cue?.('rub',.5);buzzOn&&buzz(10)
   say('굽칼로 그릇 발을 깎았어. 그릇이 가벼워 보여!');return
  }
  if(k==='fill'){
   // 전체 칠하기 (2027-01-02): the chosen ink covers the whole pot; pressing again only changes the colour
   const last=A.piece.marks.at(-1)
   if(last?.tool==='fill'&&last.ink===A.ink){say('벌써 이 색으로 다 칠했어. 다른 색을 골라 봐.');return}
   if(A.piece.marks.length>=240){say('붓자국이 가득 찼어. 되돌리거나 구워 보자.');return}
   keep(snapshot())
   if(last?.tool==='fill')last.ink=A.ink
   else A.piece.marks.push({tool:'fill',ink:A.ink,size:.057,xy:[5000,5000]})
   A.pen='brush';ink.u.painted.value=1;ink.redraw(A.piece);tools();kick(.02);cue?.('water',.5);navigator.vibrate?.(12)
   {const nm=inks[A.ink]?.[0]||'고른 색',j=(nm.charCodeAt(nm.length-1)-0xAC00)%28;say('그릇 전체를 '+nm+(j===0||j===8?'로':'으로')+' 칠했어. 붓으로 무늬를 더 그려 봐.')}
   return
  }
  if(k==='ring'){
   // 귀얄 붓 (2027-01-02, 도공 5닢): one sweep lays a wide band of slip all round the pot at that height
   A.pen=A.pen==='ring'?'brush':'ring';if(A.pen==='ring'&&A.ink!==1&&have('ink',1))A.ink=1
   tools();say(A.pen==='ring'?'그릇의 한 높이를 누르면 흰 흙물 띠가 한 바퀴 둘러져. 분청사기는 이렇게 꾸몄어.':'다시 붓으로 그려 봐.');return
  }
  if(k==='inlay'){
   // 상감 칼 (명장 10닢): the line is cut into the clay and filled with white (or black) clay, so it shows crisp and clear
   A.pen=A.pen==='inlay'?'brush':'inlay';if(A.pen==='inlay'&&A.ink!==0&&A.ink!==1)A.ink=1
   tools();say(A.pen==='inlay'?'그릇에 선을 긋면 칼로 파고 흰 흙을 메운 것처럼 또렷해. 먹빛을 고르면 검은 흙으로 메워.':'다시 붓으로 그려 봐.');return
  }
  if(k==='band'){
   // 국화 도장 띠 (도공 6닢): one press stamps twelve little chrysanthemums all round at that height (인화)
   A.pen=A.pen==='band'?'brush':'band';tools();say(A.pen==='band'?'그릇의 한 높이를 누르면 작은 국화가 한 바퀴 촘촘히 찍혀. 이걸 인화라고 해.':'다시 붓으로 그려 봐.');return
  }
  if(k==='fish'||k==='lotus'){
   // 물고기·연꽃 도장 (명장 8닢): 분청사기에 자주 나오는 무늬, 한 번 누르면 하나
   A.pen=A.pen===k?'brush':k;tools();say(A.pen===k?'그릇을 누르면 '+(k==='fish'?'물고기':'연꽃')+'가 하나 찍혀. 분청사기에 자주 나오는 무늬야.':'다시 붓으로 그려 봐.');return
  }
  if(k==='petal'||k==='star'){
   // 꽃·별 도장 (2027-01-02, 가게 5닢): each touch stamps one flower or star in the chosen ink
   A.pen=A.pen===k?'brush':k;tools();say(A.pen===k?'그릇을 누르면 '+(k==='petal'?'꽃':'별')+'이 하나 찍혀. 색을 바꿔 찍어도 돼.':'다시 붓으로 그려 봐.');return
  }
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
  // screen points (0..1 of the play area) of what the child is meant to touch in this step, and screen boxes of the pot and
  // the customer's face, for the automatic touch and overlap checks in a real browser
  function box2(obj,pad=0){const b=new T.Box3().setFromObject(obj);if(b.isEmpty())return null;const c=[];for(const x of [b.min.x,b.max.x])for(const y of [b.min.y,b.max.y])for(const z of [b.min.z,b.max.z])c.push(new T.Vector3(x,y,z).project(cam));const xs=c.map(q=>(q.x+1)/2),ys=c.map(q=>(1-q.y)/2);return {u0:Math.min(...xs)-pad,v0:Math.min(...ys)-pad,u1:Math.max(...xs)+pad,v1:Math.max(...ys)+pad}}
  function qaTargets(){
   if(!cam)return null
   const st=A.stage,t=[],add=(name,p)=>{if(p){const q=at(p.clone?p.clone():p);t.push({name,u:q.u,v:q.v})}}
   if(st==='prep'){add('흙덩이',prep.target('lump'));add('물그릇',prep.target('bowl'))}
   else if(st==='center')add('흙덩이',lump.position)
   else if(st==='shape'){add('그릇 왼쪽',wall(.45,-1));add('그릇 오른쪽',wall(.45,1));add('그릇 입',wall(1,1,.04))}
   else if(st==='paint'||st==='glass')add('그릇 앞',front(.5))
   else if(kilnStage(st)&&firing){const names={load:['pot'],seal:['bricks'],light:['mouth'],heating:['logs','firebox'],unseal:['door'],unload:['pot']}[st]||[];for(const n of names)add(n==='pot'?'내 그릇':n==='bricks'?'흙벽돌':n==='mouth'?'아궁이':n==='logs'?'장작':n==='firebox'?'불구멍':'입구',firing.target(n))}
   else if(st==='ready')add('그릇',new T.Vector3(0,base+.25,0))
   else if(st==='shop'&&shop)for(const g of GOODS){const p=shop.target(g.id);if(p)add(g.name,p)}
   const rects={}
   // the pot's real outline on screen (points round its surface), not its loose bounding box
   if(body.visible){const P=A.piece,v=new T.Vector3();let u0=9,v0=9,u1=-9,v1=-9
    for(let i=0;i<=10;i++){const t=i/10,r=S*radius(P.r,t),y=S*(foot+P.height*t);for(let j=0;j<12;j++){const a=j/12*Math.PI*2;v.set(Math.cos(a)*r,y,Math.sin(a)*r);body.localToWorld(v.divideScalar(S));v.project(cam);const uu=(v.x+1)/2,vv=(1-v.y)/2;u0=Math.min(u0,uu);u1=Math.max(u1,uu);v0=Math.min(v0,vv);v1=Math.max(v1,vv)}}
    if(parts.count()){const b=box2(parts.group);if(b){u0=Math.min(u0,b.u0);v0=Math.min(v0,b.v0);u1=Math.max(u1,b.u1);v1=Math.max(v1,b.v1)}}
    rects.pot={u0,v0,u1,v1}}
   const f=visitor&&visitor.who?visitor.face?.():null
   if(f)rects.face=f
   return {stage:st,targets:t,rects}
  }
  window.__wheel={
   stamps:()=>stampsOf(A.piece).n,stage:()=>A.stage,fire:()=>fireOf(A.piece),marks:()=>A.piece.marks.length,temp:()=>firing?firing.temp:0,clock:()=>firing?firing.clock:0,kneads:()=>prep.kneads,wet:()=>prep.wet,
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
   glaze:()=>gesture([front(.7),front(.35)],500),holdBrush:(ms=2000,t=.5)=>gesture([front(t),front(t)],ms),
   uses:()=>uses?.shown||'',useAs:id=>{if(!uses||!PLACES[id])return false;usesFor=id;beforeShop='ready';const was=A.stage;A.stage='uses';layout();if(was==='uses'){uses.show(A.piece,id,A.angle);uses.group.traverse(m=>m.layers.enable(4))}return true},orderMode:()=>orders?orders.mode:'off',metrics:()=>metrics(A.piece),coins:()=>orders?orders.coins:0,points:()=>orders?orders.points:0,rank:()=>orders?orders.rank:0,title:()=>orders?titleOf(orders.rank):'',purseText:()=>purse.textContent,order:()=>orders?.order?.id||'',
   pick:id=>A.stage==='shop'&&!!shop.target(id)&&gesture([shop.target(id),shop.target(id)],80),picked:()=>shop?.picked||'',pickGood:id=>{if(shop){shop.select(id);layout()}},lastShow:()=>lastShow,preview:()=>PV(),rolled:()=>rolled,rollRub:n=>{const a=new T.Vector3(-.34,base+.3,-.25),b=new T.Vector3(-.34,base+.3,.25),pts=[];for(let i=0;i<n;i++)pts.push(i%2?a:b);return gesture([a,...pts],250*n)},parts:()=>A.piece.parts?.length||0,pieceNow:()=>copy(A.piece),partT:(i=0)=>A.piece.parts?.[i]?.t??-1,partList:()=>JSON.parse(JSON.stringify(A.piece.parts||[])),partMeshes:()=>parts.count(),width:()=>widthOf(A.piece),bodyScale:()=>body.scale.x/S,
   partDrag:(dt,i=0)=>{const q=A.piece.parts?.[i];if(!q)return false;const P=A.piece,th=tau*q.a,pt=tt=>{const r=Math.max(radius(P.r,tt),radius(P.r,Math.min(.98,Math.max(.05,tt+.13))))+.38;body.updateWorldMatrix(true,false);return stand.worldToLocal(body.localToWorld(new T.Vector3(Math.sin(th)*r,foot+P.height*tt,Math.cos(th)*r)))};return gesture([pt(q.t),pt(Math.min(.9,Math.max(.2,q.t+dt)))],500)},drying:()=>!!drying,dried:()=>dried,selling:()=>!!selling,buying:()=>!!buying,voice:()=>voiceOn,heard:()=>heard,shapeNow:()=>({height:A.piece.height,r:A.piece.r.slice(),slip:A.piece.slip,marks:A.piece.marks.slice()}),parade:()=>parade?parade.i+':'+parade.phase:'',visitorWho:()=>visitor?.who||'',viewers:()=>show?show.upcoming().map(v=>v.id).join(','):'',tools:()=>orders?orders.state.tools.slice():[],
   give:()=>orders?.mode==='give'&&gesture([new T.Vector3(0,base+.25,0),new T.Vector3(0,base+.25,1.05)],700),
   load:()=>gesture(['pot','plate'],700),loadPart:(dz=.5)=>gesture(['pot',firing.target('pot').add(new T.Vector3(0,0,dz))],700),kiln:()=>firing?.stage||'',
   log:()=>gesture(['logs','firebox'],420),logTo:(dy=0,dz=0)=>gesture(['logs',firing.target('firebox').add(new T.Vector3(0,dy,dz))],420),bands:()=>firing?.bands||0,fed:()=>firing?.fed||0,flaring:()=>!!firing?.flaring,good:()=>firing?.good||0,
   unload:()=>gesture(['pot','outside'],700),
   seal:()=>A.stage==='seal'&&gesture(['bricks','bricks'],120),
   light:()=>A.stage==='light'&&gesture(['mouth','mouth'],120),
   open:()=>A.stage==='unseal'&&gesture(['door','door'],120),
   colour:()=>firing?.colour?.()||'',
   skipTrip:()=>{if(!trip)return false;endTrip();return true},
   // the automatic checks read these: the customer's path, and screen points of what the child touches now
   visitor:()=>visitor,stand:()=>stand,pot:()=>({body,S,base,foot,r:Math.max(...A.piece.r),h:A.piece.height}),
   view:()=>({angle:A.angle,zoom,unit}),hint:()=>feel.visible?feel.kind:'',pulsed:()=>[...panel.querySelectorAll('button.pulse')].map(b=>b.dataset.w).join(','),kilnKind:()=>climbing?'climb':firing?'small':'',
   targets:()=>qaTargets()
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
