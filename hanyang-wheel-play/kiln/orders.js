// Stage 2 and 3 of the pottery workshop: customer orders, a 3D check of the finished pot,
// handing it over and being paid in 엽전 (조선통보). Off unless ?orders=1 (or the switch below
// is on), so the stage 1 workshop for the 4 January class is not touched.
// Rules kept: clay and wood stay free, prices are fixed and shown before, no chance, no debt,
// no fines, a finite list of orders so coins cannot be farmed by repeating one pot.
import * as T from '../lib/three.module.js'
import {radius,clamp,fireOf} from './clay.js'
import {foot} from './form.js'
import {purse} from '../purse.js'

const KEY='han.wheel.market.v1.orders',SWITCH='han.wheel.market.v1.orders.on'
export function ordersOn(){
 try{
  const q=new URLSearchParams(location.search).get('orders')
  if(q==='1')localStorage.setItem(SWITCH,'1')
  if(q==='0')localStorage.removeItem(SWITCH)
  return localStorage.getItem(SWITCH)==='1'
 }catch{return false}
}
// one 사발 (a rice bowl of water) in pot units; the first pot off the wheel holds about 2.6
export const SABAL=1.25
const NEED={
 cap:n=>['물 '+['','한','두','세','네'][n]+' 사발이 담길 것',m=>m.vol>=n*SABAL],
 narrow:()=>['입이 좁을 것',m=>m.mouth<=.5],
 wide:()=>['입이 넓을 것',m=>m.mouth>=.85],
 tall:()=>['키가 클 것',m=>m.tall>=1.25],
 low:()=>['키가 낮을 것',m=>m.tall<=.75],
 fire:n=>[['은은한','맑은','센'][n]+' 불로 구울 것',m=>m.fire===n],
 art:()=>['그림이 있을 것',m=>m.marks>=1]
}
// fixed list, fixed prices: 2 엽전 for each thing the customer asks for
export const ORDERS=[
 {id:'jumak',who:'주막 주인',say:'손님들 마실 물을 담을 항아리가 필요해요. 물이 세 사발은 담겨야 해요.',needs:[['cap',3]]},
 {id:'yakbang',who:'약방 의원',say:'약물을 담아 둘 병이 필요해요. 입이 좁아야 약이 날아가지 않아요.',needs:[['narrow']]},
 {id:'seodang',who:'서당 훈장',say:'아이들 먹 갈 물을 떠 둘 낮은 사발을 맑은 불로 구워 주세요.',needs:[['low'],['fire',1]]},
 {id:'tteok',who:'떡집 아주머니',say:'떡을 담을 입 넓은 그릇에 예쁜 그림이 있으면 좋겠어요.',needs:[['wide'],['art']]},
 {id:'naru',who:'나루 뱃사공',say:'배에 싣고 갈 키 큰 병을 센 불로 단단하게 구워 주세요.',needs:[['tall'],['fire',2]]},
 {id:'daegam',who:'대감댁 찬모',say:'장을 담을 병이에요. 물 두 사발, 입은 좁게, 은은한 불로 부탁해요.',needs:[['cap',2],['narrow'],['fire',0]]},
 // 4단계: harder orders, three things at once or two that pull against each other. The child picks
 // them with '다른 손님'; nothing forces the order, and free making stays open the whole time.
 {id:'hwawon',who:'도화서 화원',say:'매화 가지를 꽂을 꽃병이 필요해요.',needs:[['tall'],['wide'],['fire',1]],pull:'키는 크게, 입은 넓게'},
 {id:'seunim',who:'절 스님',say:'공양 때 밥을 담을 바리가 필요해요.',needs:[['low'],['wide'],['fire',0]],pull:'키는 낮게, 입은 넓게'},
 {id:'janchi',who:'잔칫집 숙수',say:'잔칫날 국을 듬뿍 담을 큰 그릇이 필요해요.',needs:[['cap',4],['wide'],['art']]},
 {id:'suldo',who:'술도가 주인',say:'식초를 익힐 큰 병을 단단하게 구워 주세요.',needs:[['cap',4],['narrow'],['fire',2]],pull:'크게, 그래도 입은 좁게'}
].map(o=>({...o,ask:o.say.split(/(?<=[.!?요])\s/)[0],price:2*o.needs.length,stars:o.needs.length+(o.pull?1:0),lines:o.needs.map(([k,n])=>NEED[k](n)[0])}))
// 솜씨 점수: one point for each thing a delivered order asked for. It only grows, and the child
// compares with their own record; no ranking, nothing lost.
// 덤: extra coins for care, set by fixed, measurable rules written on the order slip beforehand.
// Only when the order itself is met, once per order (the order is paid once), no chance involved.
export const ART_STROKES=5,FIRE_MIDDLE=[.21,.59,.88],FIRE_NEAR=.07
const FIRE_NAME=['은은한','맑은','센']
export function bonusOf(piece,o,owns,goods){
 const out=[],fireNeed=o.needs.find(([k])=>k==='fire')
 if(fireNeed){
  const n=fireNeed[1],t=piece.temp,ok=Number.isFinite(t)&&Math.abs(t-FIRE_MIDDLE[n])<=FIRE_NEAR
  out.push({key:'fire',ok,text:ok?'불을 잘 맞췄구나! 바늘이 '+FIRE_NAME[n]+' 불 칸 한가운데에 멈췄어. 덤 1닢':'바늘이 '+FIRE_NAME[n]+' 불 칸 가운데에서 조금 비켜 멈췄어. (가운데 근처면 덤)'})
 }
 const strokes=piece.marks?.length||0,art=strokes>=ART_STROKES
 out.push({key:'art',ok:art,text:art?'그림을 정성껏 그렸구나! 붓질 '+strokes+'번. 덤 1닢':'붓질 '+strokes+'번. ('+ART_STROKES+'번부터 덤)'})
 // things bought in the shop, used on this pot: the customer is even more pleased
 const used=(goods||[]).filter(g=>owns(g.id)&&(g.unlock[0]==='ink'?piece.marks?.some(m=>m.ink===g.unlock[1]):g.unlock[0]==='slip'?piece.slip===g.unlock[1]:piece.marks?.some(m=>m.size===.15)))
 if(used.length)out.push({key:'tool',ok:true,text:'가게에서 산 '+used[0].name+'(으)로 꾸민 그릇이라 손님이 더 기뻐해. 덤 1닢'})
 return out
}
export const BONUS_NOTE='덤: 주문한 불 칸 가운데에 바늘을 멈추면 1닢, 붓질 '+ART_STROKES+'번 이상이면 1닢, 가게에서 산 재료를 쓰면 1닢'
// harder orders and dearer goods open as the child's title grows (their own record only)
export const UNLOCK_ORDERS=3,UNLOCK_GOODS=8
export const TITLES=[[0,'새내기 도공'],[3,'도공'],[8,'솜씨 좋은 도공'],[15,'그릇집 장인'],[23,'한양 으뜸 장인']]
export const titleOf=pts=>TITLES.filter(([n])=>pts>=n).pop()[1]
const byId=Object.fromEntries(ORDERS.map(o=>[o.id,o]))

// does this pot meet every line of an order (used by tests and the probe)
export function fits(piece,id){const m=metrics(piece);return byId[id].needs.map(([k,n])=>NEED[k](n)[1](m))}
export function metrics(p){
 const h=p.height,K=120
 let vol=0,rmax=0
 for(let i=0;i<K;i++){
  const v=.072+.928*(i+.5)/K,ri=Math.max(.114,radius(p.r,v)-(.076+.024*(1-v)))
  vol+=Math.PI*ri*ri*h*.928/K
 }
 for(let i=0;i<=100;i++)rmax=Math.max(rmax,radius(p.r,i/100))
 return {vol,h,rmax,mouth:radius(p.r,1)/rmax,tall:h/(2*rmax),fire:fireOf(p),marks:p.marks?.length||0}
}
// how high (0..1 of the pot) a given amount of water stands inside; >1 means it spills
function level(p,amount){
 const h=p.height,K=200
 let vol=0
 for(let i=0;i<K;i++){
  const v0=.072+.928*i/K,v=v0+.928*.5/K,ri=Math.max(.114,radius(p.r,v)-(.076+.024*(1-v)))
  vol+=Math.PI*ri*ri*h*.928/K
  if(vol>=amount)return v0+.928/K
 }
 return 1.01
}

function load(){
 try{
  const s=JSON.parse(localStorage.getItem(KEY))
  if(s?.v===1&&typeof s.done==='object'&&Number.isSafeInteger(s.coins)&&s.coins>=0)return {v:1,active:byId[s.active]?s.active:null,done:s.done,coins:s.coins,seen:Number.isSafeInteger(s.seen)?s.seen:0,tools:Array.isArray(s.tools)?s.tools.filter(x=>typeof x==='string'):[]}
 }catch{}
 return {v:1,active:null,done:{},coins:0,seen:0,tools:[]}
}
function save(s){try{localStorage.setItem(KEY,JSON.stringify(s))}catch{}}

export function makeOrders({stand,body,S,base,drops,cue,buzz,goods,handoff=false}){
 const st=load()
 // coins kept here before the shared 한양맵 purse existed move into it once
 if(st.coins>0){purse.adopt('pottery',st.coins,'pottery-legacy');st.coins=0;save(st)}
 const group=new T.Group();group.name='그릇집 · 주문 맞춰 보기';group.visible=false;stand.add(group)
 const waterMat=new T.MeshStandardMaterial({color:0x6fb6d6,roughness:.15,transparent:true,opacity:.86})
 const water=new T.Mesh(new T.CylinderGeometry(1,1,.012,40),waterMat);group.add(water)
 const stream=new T.Mesh(new T.CylinderGeometry(.012,.016,1,10),waterMat);group.add(stream)
 // a brown water jar that tips over the pot
 const jarShape=[[0,0],[.055,0],[.085,.02],[.108,.05],[.118,.085],[.112,.12],[.092,.15],[.066,.172],[.056,.186],[.06,.198],[.07,.206],[.066,.212],[.05,.208],[0,.205]].map(([a,b])=>new T.Vector2(a,b))
 const jar=new T.Mesh(new T.LatheGeometry(jarShape,36),new T.MeshStandardMaterial({color:0x9a5a34,roughness:.55}));group.add(jar)
 const wood=new T.MeshStandardMaterial({color:0xb98a50,roughness:.75})
 const stopper=new T.Mesh(new T.CylinderGeometry(1,.9,1,28),wood);group.add(stopper)
 const ladleBowl=new T.Mesh(new T.SphereGeometry(1,24,12,0,Math.PI*2,Math.PI/2,Math.PI/2),new T.MeshStandardMaterial({color:0x8d5a2b,roughness:.6,side:T.DoubleSide}));group.add(ladleBowl)
 const ladleHandle=new T.Mesh(new T.CylinderGeometry(.012,.012,.5,8),wood);group.add(ladleHandle)
 const stick=new T.Mesh(new T.CylinderGeometry(.013,.013,1,10),new T.MeshStandardMaterial({color:0xc9b071,roughness:.7}));group.add(stick)
 const band=new T.Mesh(new T.CylinderGeometry(.02,.02,.018,12),new T.MeshStandardMaterial({color:0xd33a1f,roughness:.5}));group.add(band)
 // 조선통보: a round bronze coin with a square hole
 const coinShape=new T.Shape();coinShape.absarc(0,0,.045,0,Math.PI*2)
 const hole=new T.Path();hole.moveTo(-.013,-.013);hole.lineTo(.013,-.013);hole.lineTo(.013,.013);hole.lineTo(-.013,.013);hole.lineTo(-.013,-.013);coinShape.holes.push(hole)
 const coinGeo=new T.ExtrudeGeometry(coinShape,{depth:.008,bevelEnabled:false,curveSegments:20})
 // a brighter bronze with a little glow, so the coins stand out from the wooden wheel board
 const coinMat=new T.MeshStandardMaterial({color:0xf0c060,roughness:.28,metalness:.5,emissive:0x4a3000})
 // a dark red cloth where the coins land, so they stand out from the wooden board
 const cloth=new T.Mesh(new T.BoxGeometry(.36,.006,.38),new T.MeshStandardMaterial({color:0x7a2418,roughness:.9}));cloth.position.set(-.19,.796,-.22);cloth.visible=false;group.add(cloth)
 const coins=[];for(let i=0;i<9;i++){const c=new T.Mesh(coinGeo,coinMat);c.visible=false;group.add(c);coins.push(c)}
 const parts=[water,stream,jar,stopper,ladleBowl,ladleHandle,stick,band,cloth]
 const R={mode:'idle',steps:[],i:0,t:0,result:null,spill:0,give:null,coinT:-1,paid:0,order:null}

 function offer(){
  // the next order not yet delivered, starting from the one the child last looked at
  for(let k=0;k<ORDERS.length;k++){const o=ORDERS[(st.seen+k)%ORDERS.length];if(!st.done[o.id])return o}
  return null
 }
 // while water is poured the pot is drawn see-through, so the water level shows even in a big pot
 function see(on){const u=body.material.uniforms?.see;if(!u)return;u.value=on?1:0;body.material.transparent=on;body.material.depthWrite=!on;water.renderOrder=on?2:0}
 function hideRig(){for(const m of parts)m.visible=false;for(const c of coins)c.visible=false;group.visible=false;see(false)}
 function pot(){return {p:R.piece,m:R.m}}
 // one 3D check per thing the customer asked for
 function plan(piece,o){
  const m=metrics(piece)
  return o.needs.map(([k,n])=>{const [line,ok]=NEED[k](n);return {k,n,line,pass:ok(m)}})
 }
 function lineOf(s){
  const ok=s.pass
  switch(s.k){
   case 'cap':return ok?'물 '+['','한','두','세','네'][s.n]+' 사발이 넉넉히 담겼어.':'물을 붓자 넘쳤어. 조금 더 커야 해.'
   case 'narrow':return ok?'마개가 입에 꼭 맞아.':'마개가 쏙 빠져 버렸어. 입을 더 좁혀야 해.'
   case 'wide':return ok?'국자가 쑥 들어가.':'국자가 입에 걸렸어. 입을 더 넓혀야 해.'
   case 'tall':return ok?'잣대의 빨간 띠보다 키가 커.':'잣대의 빨간 띠보다 낮아. 키를 더 키워야 해.'
   case 'low':return ok?'잣대의 빨간 띠보다 낮아.':'잣대의 빨간 띠보다 높아. 키를 낮춰야 해.'
   case 'fire':return ok?['은은한','맑은','센'][s.n]+' 불로 구운 그릇이야.':['은은한','맑은','센'][s.n]+' 불이 아니야. 다시 빚어 그 불로 구워 봐.'
   case 'art':return ok?'그림이 있어.':'그림이 없어. 다시 빚어 그림을 그려 봐.'
  }
 }
 const api={
  get state(){return st},get mode(){return R.mode},get result(){return R.result},get busy(){return R.mode==='check'||R.mode==='paying'},
  get order(){return st.active?byId[st.active]:null},get extra(){return R.extra||0},
  // while the ruler is out, how tall the view must be (in pot units above the wheel) to show its red band
  get reach(){const x=R.mode==='check'&&R.steps[R.i];return x&&(x.k==='tall'||x.k==='low')?foot+(x.k==='tall'?1.25:.75)*2*R.m.rmax+.2:0},
  get points(){return Object.entries(st.done).reduce((n,[id,d])=>n+(byId[id]?.needs.length||0)+(Number.isSafeInteger(d?.bonus)?d.bonus:0),0)},
  get coins(){return purse.balance()},get bonus(){return R.bonus||[]},
  locked(o){return (o.stars>=4&&api.points<UNLOCK_ORDERS)},get lines(){return R.lines||[]},get paid(){return R.paid},get paidTo(){return R.order},
  offer,
  // spend: only when there are enough coins and the thing is not owned yet; never below zero
  buy(id,price,name){if(st.tools.includes(id)||!purse.spend('pottery',name||id,price))return false;st.tools.push(id);save(st);return true},
  owns(id){return st.tools.includes(id)},
  gave(workId){const e=Object.entries(st.done).find(([,d])=>d.work===workId);return e?byId[e[0]]:null},
  take(id){if(byId[id]&&!st.done[id]&&!api.locked(byId[id])){st.active=id;save(st)}R.result=null;R.mode='idle'},
  skip(){st.seen=(ORDERS.indexOf(offer())+1)%ORDERS.length;save(st);R.result=null},
  drop(){st.active=null;save(st);R.result=null;R.mode='idle';hideRig()},
  // start the check on the pot now on the wheel
  check(piece){
   const o=api.order;if(!o)return false
   R.piece=piece;R.m=metrics(piece);R.steps=plan(piece,o);R.i=0;R.t=0;R.spill=0;R.result=null;R.mode='check';R.lines=[];R.bonus=null
   group.visible=true;return true
  },
  // hand the pot to the customer: drag it to the right
  giveStart(){if(R.mode!=='give')return false;R.give={z:0};return true},
  giveMove(dz){if(!R.give)return;R.give.z=clamp(dz,0,.8);body.position.z=R.give.z},
  giveEnd(workId,cancel=false){
   if(!R.give)return null
   const far=!cancel&&workId&&R.give.z>.55;R.give=null
   if(!far){body.position.z=0;return 'back'}
   const o=api.order
   const extra=(R.bonus||[]).filter(b=>b.ok).length,total=o.price+extra
   if(!purse.earn('pottery',o.who+' 주문'+(extra?' (덤 '+extra+'닢)':''),total,'pottery-order-'+o.id))return 'back'
   st.done[o.id]={work:workId,at:Date.now(),bonus:extra};st.active=null;save(st)
   R.mode='paying';R.t=0;R.paid=total;R.extra=extra;R.order=o
   group.visible=true;cloth.visible=true;for(let i=0;i<coins.length;i++)coins[i].visible=i<Math.min(coins.length,total)
   cue?.('wood',.8);buzz?.(20)
   return 'sold'
  },
  reset(){R.mode='idle';R.result=null;R.give=null;hideRig();body.position.z=0;body.visible=true},
  tick(dt,calm){
   if(R.mode==='check'){
    const s=R.steps[R.i];if(!s){const pass=R.steps.every(x=>x.pass);R.bonus=pass?bonusOf(R.piece,api.order,id=>st.tools.includes(id),goods):null;R.mode=pass?'give':'idle';R.result={pass,lines:R.lines.slice()};hideRig();return 'done'}
    R.t+=dt;const p=R.piece,m=R.m,top=base+S*(foot+p.height),rimR=S*radius(p.r,1)
    for(const x of parts)x.visible=false
    if(s.k==='cap'){
     see(true)
     // the jar tips and water rises inside; if the pot is too small it reaches the rim and spills
     const want=level(p,s.n*SABAL),e=Math.min(1,R.t/1.8),v=.072+(Math.min(want,1)-.072)*e
     const ri=Math.max(.114,radius(p.r,v)-(.076+.024*(1-v)))
     water.visible=true;water.scale.set(S*ri,1,S*ri);water.position.set(0,base+S*(foot+p.height*v),0)
     jar.visible=true;jar.position.set(-.05,top+.12,-.24);jar.rotation.set(1.25,0,0)
     stream.visible=R.t<2.1;const sy=top+.07,ey=water.position.y;stream.scale.set(1,Math.max(.01,sy-ey),1);stream.position.set(-.05,(sy+ey)/2,-.02)
     if(want>1&&e>=1&&!calm&&R.spill<1.2){R.spill+=dt;for(let k=0;k<2;k++){const a=Math.random()*Math.PI*2;drops.spawn(new T.Vector3(Math.sin(a)*rimR,top,Math.cos(a)*rimR),new T.Vector3(Math.sin(a)*.5,.2,Math.cos(a)*.5),0x6ec3ee,.15)}}
     if(R.t>2.6)next()
    }else if(s.k==='narrow'||s.k==='wide'){
     const narrow=s.k==='narrow',r=S*m.rmax*(narrow?.5:.85)*(narrow?1:.96)
     const e=Math.min(1,R.t/1.3),fall=s.pass===narrow?0:1
     // the stopper stops on a narrow mouth and drops in through a wide one; the ladle is the reverse
     let vIn=.55;for(let v=.98;v>.55;v-=.01)if(radius(p.r,v)-.076<r/S*1.02){vIn=v+.01;break}
     const stopAt=top+.02,deep=base+S*(foot+p.height*Math.min(1,vIn)),y0=top+.25
     const y=e<.75?y0+(stopAt-y0)*e/.75:(fall?stopAt+(deep-stopAt)*(e-.75)/.25:stopAt)
     if(narrow){stopper.visible=true;stopper.scale.set(r,.06,r);stopper.position.set(0,y+.03,0)}
     else{ladleBowl.visible=true;ladleBowl.scale.set(r,r*.32,r);ladleBowl.position.set(0,y+r*.32,0);ladleHandle.visible=true;ladleHandle.scale.set(1.3,.85,1.3);ladleHandle.position.set(0,y+r*.32+.11,-r*.8-.18);ladleHandle.rotation.set(-1.05,0,0)}
     if(R.t>2.2)next()
    }else if(s.k==='tall'||s.k==='low'){
     const mark=base+S*(foot+(s.k==='tall'?1.25:.75)*2*m.rmax),z=S*m.rmax+.09,e=Math.min(1,R.t/.8)
     const h=Math.max(mark+.12,top+.1)-base
     stick.visible=true;stick.scale.set(1,h*e,1);stick.position.set(0,base+h*e/2,z)
     band.visible=e>=1;band.position.set(0,mark,z)
     if(R.t>2)next()
    }else if(R.t>1.1)next()
    return null
    function next(){see(false);R.lines.push({line:s.line,text:lineOf(s),pass:s.pass});R.i++;R.t=0;R.spill=0;buzz?.(s.pass?12:30);cue?.(s.pass?'water':'wood',.5)}
   }
   if(R.mode==='paying'){
    R.t+=dt
    // the pot goes out to the right; the customer's coins arc onto the counter beside the wheel
    // with a customer in the shop the pot goes into their hands (turn.js moves it); otherwise out to the right
    if(!handoff){body.position.z=Math.min(2.2,body.position.z+dt*2.4);if(body.position.z>1.6)body.visible=false}
    const n=Math.min(coins.length,R.paid)
    for(let i=0;i<n;i++){
     const k=clamp((R.t-.35-i*.18)/.55,0,1),c=coins[i]
     c.visible=k>0
     // they land in a row on the front of the wheel board, lying flat, easy to count
     // rows of three on the left half of the wheel head, where the customer's pot never passes over them
     const zEnd=-.32+(i%3)*.1,xEnd=[-.3,-.19,-.08][Math.floor(i/3)]
     c.position.set(-.34+(xEnd+.34)*k,1.2+(.8-1.2)*k+Math.sin(Math.PI*k)*.2,.95+(zEnd-.95)*k)
     c.rotation.set(Math.PI/2*Math.min(1,k*1.4),0,k*2)
    }
    if(R.t>1.6+n*.18){R.mode='paid';if(!handoff){body.position.z=0;body.visible=true};return 'paid'}
    return null
   }
   return null
  },
  hide:hideRig
 }
 return api
}
