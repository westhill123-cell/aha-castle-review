// Stage 2 and 3 of the pottery workshop: customer orders, a 3D check of the finished pot,
// handing it over and being paid in 엽전 (조선통보). Off unless ?orders=1 (or the switch below
// is on), so the stage 1 workshop for the 4 January class is not touched.
// Rules kept: clay and wood stay free, prices are fixed and shown before, no chance, no debt,
// no fines, a finite list of orders so coins cannot be farmed by repeating one pot.
import * as T from '../lib/three.module.js'
import {radius,clamp,fireOf,strokesOf,preview} from './clay.js'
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
// 게임성 (2027-01-02, 원장님 승인): no order fails. Every pot can be handed over; the closer it is to
// the order, the more stars (1~3) and coins. Each thing asked for gives a closeness 0..1 with wide
// margins; 1 means it is met. Orders grow step by step: shape only, then shape and size, then colour too.
const soft=(x,lo,hi,m)=>x<lo?clamp(1-(lo-x)/m,0,1):x>hi?clamp(1-(x-hi)/m,0,1):1
export const SHAPES={
 jar:{name:'항아리',test:m=>Math.min(soft(m.mouth,.45,.86,.22),soft(m.tall,.68,1.55,.3))},
 bottle:{name:'병',test:m=>Math.min(soft(m.mouth,0,.53,.22),soft(m.tall,.95,9,.35))},
 bowl:{name:'사발',test:m=>Math.min(soft(m.tall,0,.82,.3),soft(m.mouth,.76,9,.25))}
}
export const COLOURS=['살구빛','흰빛','옥빛'],FIRE_OF=['은은한','맑은','센']
const NUM=['','한','두','세','네']
const NEED={
 shape:k=>[SHAPES[k].name+' 모양',m=>SHAPES[k].test(m)],
 cap:n=>['물 '+NUM[n]+' 사발이 담길 것',m=>soft(m.vol,n*SABAL*.9,1e9,n*SABAL*.5)],
 narrow:()=>['입이 좁을 것',m=>soft(m.mouth,0,.55,.22)],
 wide:()=>['입이 넓을 것',m=>soft(m.mouth,.8,9,.25)],
 tall:()=>['키가 클 것',m=>soft(m.tall,1.1,99,.35)],
 low:()=>['키가 낮을 것',m=>soft(m.tall,0,.86,.3)],
 fire:n=>[COLOURS[n]+'('+FIRE_OF[n]+' 불)으로 구울 것',m=>m.fire===n?1:Math.abs(m.fire-n)===1?.5:0],
 art:()=>['그림이 있을 것',m=>m.marks>=1?1:0]
}
// stars from closeness: all met = 3, about half way or more = 2, otherwise 1 (never 0, never a fail)
export function starsOf(scores){if(scores.every(x=>x>=.999))return 3;const a=scores.reduce((n,x)=>n+x,0)/scores.length;return a>=.5?2:1}
// 주문 단계: 1 모양, 2 모양·크기, 3 모양·크기·색. Coins = stars x level, shown on the slip beforehand.
export const LEVELS=[null,{name:'모양',at:0},{name:'모양·크기',at:4},{name:'모양·크기·색',at:10}]
export const ORDERS=[
 {id:'jumak',level:1,who:'주막 주인',say:'물 항아리 하나 부탁해요. 손님들이 마실 물이에요.',needs:[['shape','jar']]},
 {id:'yakbang',level:1,who:'약방 의원',say:'병 하나 부탁해요. 약물을 담아 둘 거예요.',needs:[['shape','bottle']]},
 {id:'seodang',level:1,who:'서당 훈장',say:'사발 하나 부탁해요. 먹 갈 물을 떠 둘 거예요.',needs:[['shape','bowl']]},
 {id:'tteok',level:2,who:'떡집 아주머니',say:'떡 담을 사발이에요. 물 두 사발이 담겨야 해요.',needs:[['shape','bowl'],['cap',2]]},
 {id:'naru',level:2,who:'나루 뱃사공',say:'배에 싣고 갈 병이에요. 키가 커야 해요.',needs:[['shape','bottle'],['tall']]},
 {id:'daegam',level:2,who:'대감댁 찬모',say:'장을 담을 항아리예요. 물 세 사발이 담겨야 해요.',needs:[['shape','jar'],['cap',3]]},
 {id:'hwawon',level:3,who:'도화서 화원',say:'키 큰 병을 옥빛으로 구워 주세요. 매화를 꽂을 거예요.',needs:[['shape','bottle'],['tall'],['fire',2]]},
 {id:'seunim',level:3,who:'절 스님',say:'낮은 사발을 살구빛으로 구워 주세요. 공양 때 써요.',needs:[['shape','bowl'],['low'],['fire',0]]},
 {id:'janchi',level:3,who:'잔칫집 숙수',say:'큰 사발을 흰빛으로 구워 주세요. 잔칫날 국을 담아요.',needs:[['shape','bowl'],['cap',4],['fire',1]]},
 {id:'suldo',level:3,who:'술도가 주인',say:'큰 항아리를 옥빛으로 구워 주세요. 술을 익힐 거예요.',needs:[['shape','jar'],['cap',4],['fire',2]]}
].map(o=>({...o,ask:o.say.split(/(?<=[.!?요])\s/)[0],pay:[1,2,3].map(n=>n*o.level),price:3*o.level,lines:o.needs.map(([k,n])=>NEED[k](n)[0])}))
// the target shape drawn as a faint line while shaping (pot units: t from foot to lip, radius)
export const TARGETS={
 jar:{h:2.0,r:[[0,.5],[.2,.8],[.45,.95],[.7,.86],[.88,.62],[1,.6]]},
 bottle:{h:2.35,r:[[0,.5],[.25,.78],[.45,.8],[.65,.52],[.83,.3],[1,.33]]},
 bowl:{h:.95,r:[[0,.45],[.3,.8],[.6,1.0],[.85,1.1],[1,1.15]]}
}
// dashes along both sides of the target shape, in stand space (the plane through the axis facing the child)
export function outlinePoints(t,S,base){
 const pts=[],K=28,rr=v=>{const a=t.r;let k=0;while(k<a.length-2&&a[k+1][0]<v)k++;const [v0,r0]=a[k],[v1,r1]=a[k+1];return r0+(r1-r0)*clamp((v-v0)/(v1-v0),0,1)}
 for(const side of [-1,1])for(let i=0;i<K;i+=2)for(const j of [i,i+1]){const v=j/K;pts.push(-.01,base+S*(foot+t.h*v),side*S*rr(v))}
 // the lip, a short dash across the top on each side
 return pts
}
// the same dashes as small flat bars, thick enough to see on a phone (a WebGL line is always 1px)
export function makeOutline(S,base,name){
 const mat=new T.MeshBasicMaterial({color:0xf0b030,transparent:true,opacity:.8,depthTest:false,depthWrite:false})
 const geo=new T.CylinderGeometry(.0075,.0075,1,6),group=new T.Group();group.name=name;group.renderOrder=9
 const bars=[];for(let i=0;i<30;i++){const m=new T.Mesh(geo,mat);m.renderOrder=9;m.visible=false;group.add(m);bars.push(m)}
 const a=new T.Vector3(),b=new T.Vector3(),up=new T.Vector3(0,1,0)
 return {group,mat,set(t,col){
  const p=t?outlinePoints(t,S,base):[];let k=0
  for(let i=0;i+5<p.length&&k<bars.length;i+=6,k++){a.set(p[i],p[i+1],p[i+2]);b.set(p[i+3],p[i+4],p[i+5]);const m=bars[k],d=b.clone().sub(a);m.visible=true;m.position.copy(a).add(b).multiplyScalar(.5);m.scale.set(1,d.length(),1);m.quaternion.setFromUnitVectors(up,d.normalize())}
  for(;k<bars.length;k++)bars[k].visible=false
  if(col!=null)mat.color.set(col)
 }}
}
export function targetOf(o){
 if(!o)return null
 const k=o.needs.find(([a])=>a==='shape')?.[1];if(!k)return null
 const t=TARGETS[k],h=o.needs.some(([a])=>a==='tall')?2.6:o.needs.some(([a])=>a==='low')?.8:t.h
 const cap=o.needs.find(([a])=>a==='cap'),grow=cap?Math.max(1,Math.sqrt(cap[1]*SABAL/(k==='bowl'?1.5:2.7))):1
 return {kind:k,h,r:t.r.map(([a,b])=>[a,b*grow])}
}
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
 // 장작 타이밍: logs put in while the stoke hole flared yellow-white (the kiln counts them)
 const good=piece.goodLogs||0
 out.push({key:'logs',ok:good>=2,text:good>=2?'장작을 좋은 때에 '+good+'번 넣었구나! 덤 1닢':'좋은 때 장작 '+good+'번. (2번부터 덤)'})
 const strokes=strokesOf(piece),art=strokes>=ART_STROKES
 out.push({key:'art',ok:art,text:art?'그림을 정성껏 그렸구나! 붓질 '+strokes+'번. 덤 1닢':'붓질 '+strokes+'번. ('+ART_STROKES+'번부터 덤)'})
 // things bought in the shop, used on this pot: the customer is even more pleased
 const used=(goods||[]).filter(g=>owns(g.id)&&(g.unlock[0]==='ink'?piece.marks?.some(m=>m.ink===g.unlock[1]):g.unlock[0]==='slip'?piece.slip===g.unlock[1]:g.unlock[0]==='stamp'?piece.marks?.some(m=>g.unlock[1]===2?(m.tool==='fish'||m.tool==='lotus'):(m.tool==='petal'||m.tool==='star')):g.unlock[0]==='tool'?(g.unlock[1]==='stand2'||g.unlock[1]==='kilnslot'?false:g.unlock[1]==='coil'?!!piece.parts?.length:g.unlock[1]==='gupkal'?radius(piece.r,.06)<=.55*Math.max(...piece.r):g.unlock[1]==='bigwheel'?piece.height>2.58||Math.max(...piece.r)>1.37:piece.marks?.some(m=>m.tool===g.unlock[1])):piece.marks?.some(m=>m.size===.15)))
 if(used.length)out.push({key:'tool',ok:true,text:'가게에서 산 '+used[0].name+'(으)로 꾸민 그릇이라 손님이 더 기뻐해. 덤 1닢'})
 return out
}
export const BONUS_NOTE='덤(별 2개부터): 좋은 때 장작 2번 1닢, 불 칸 가운데에 바늘을 멈추면 1닢, 붓질 '+ART_STROKES+'번 이상이면 1닢, 가게에서 산 재료를 쓰면 1닢'
// harder orders and dearer goods open as the child's title grows (their own record only)
// 칭호 승급: 도제 -> 도공 -> 명장. Each title opens the next step of orders (and the dearer goods).
// 2027-01-02 원장님 확정: 도공 10점·명장 30점 (주문 단계 열림 0/4/10은 그대로)
export const TITLES=[[0,'도제'],[10,'도공'],[30,'명장']]
// 그릇 도감: the kinds of Joseon pot a child can make on this wheel; each fills the first time one is made
export const DEX=[
 // story: one line a 7~13 year old can read, the first time the kind is made (well-known facts only)
 {id:'bowl',name:'사발',hint:'낮고 입이 넓게',story:'사발은 밥이나 국을 담던 그릇이야. 조선 밥상에 늘 있었어.'},
 {id:'jar',name:'항아리',hint:'배가 불룩, 입은 알맞게',story:'항아리는 물과 곡식, 장을 담았어. 배가 불룩해서 많이 담겨.'},
 {id:'bottle',name:'병',hint:'키 크고 입은 좁게',story:'병은 입이 좁아. 술이나 기름이 잘 안 날아가. 조금씩 따르기도 좋아.'},
 {id:'moon',name:'달항아리',hint:'보름달처럼 둥글게',story:'달항아리는 보름달처럼 둥근 흰 백자야. 너무 커서 위아래를 따로 빚어 붙였어.'},
 {id:'maebyeong',name:'매병',hint:'어깨는 넓고 아래는 날씬, 입은 작게',story:'매병은 어깨가 넓고 입이 작은 병이야. 고려 때부터 술이나 꿀을 담았어.'},
 {id:'onggi',name:'옹기',hint:'아주 크게, 물 네 사발 넘게',story:'옹기에는 아주 작은 숨구멍이 있어. 그래서 "숨 쉬는 그릇"이라고 해. 김치와 장이 잘 익어.'},
 // 미리보기(?preview=1) 권장안 7: 흙가래를 붙인 그릇 세 칸
 ...(preview?[
  {id:'loopjar',name:'손잡이 단지',hint:'고리 손잡이를 붙여',story:'손잡이가 있으면 들기 쉬워. 뜨거운 것도 옮겨.'},
  {id:'spoutbowl',name:'귀때 사발',hint:'귀때를 붙여',story:'귀때는 물을 따르는 주둥이야. 흘리지 않고 따라.'},
  {id:'lugjar',name:'귀 달린 항아리',hint:'항아리 귀를 붙여',story:'귀에 끈을 꿰어 들거나 매달았어.'}]:[])
]
// which kinds this pot counts as (a pot can fill more than one: a big jar is also an 옹기)
export function kindsOf(piece){
 const m=metrics(piece),out=[]
 let top=0,rm=0;for(let i=0;i<=40;i++){const r=radius(piece.r,i/40);if(r>rm){rm=r;top=i/40}}
 for(const k of ['bowl','jar','bottle'])if(SHAPES[k].test(m)>=.999)out.push(k)
 const foot=radius(piece.r,.1)/rm
 if(m.tall>=.8&&m.tall<=1.0&&m.mouth>=.42&&m.mouth<=.7&&top>=.35&&top<=.62&&foot<=.7)out.push('moon')
 if(m.tall>=1.15&&m.mouth<=.4&&top>=.45&&foot<=.68)out.push('maebyeong')
 if(m.vol>=4*SABAL&&m.mouth>=.4)out.push('onggi')
 if(preview)for(const [k,id] of [['loop','loopjar'],['spout','spoutbowl'],['ear','lugjar']])if(piece.parts?.some(q=>q.kind===k))out.push(id)
 return out
}
export const titleOf=pts=>TITLES.filter(([n])=>pts>=n).pop()[1]
// 단골: a customer who got a 3-star pot comes back once more (after two other orders) with a second
// order of the same kind; the slip says so and pays one coin more. Finite: each comes back only once.
export const REGULARS=ORDERS.map(o=>({...o,id:'again-'+o.id,of:o.id,regular:true,say:'지난번 그릇이 참 좋았어요! 하나 더 부탁해요. '+o.say,pay:o.pay.map(n=>n+1)}))
const byId=Object.fromEntries([...ORDERS,...REGULARS].map(o=>[o.id,o]))

// does this pot meet every line of an order (used by tests and the probe)
export function fits(piece,id){const m=metrics(piece);return byId[id].needs.map(([k,n])=>NEED[k](n)[1](m)>=.999)}
// closeness of the things the hands decide (shape and size), for the live target line while shaping
// 빚는 중 한 줄 힌트 (2027-01-02): the first thing that does not match the order yet, in words a child can act on
export function shapeHint(piece,id){
 const m=metrics(piece),o=byId[id];if(!o)return ''
 const lo=(x,a)=>x<a,hi=(x,b)=>x>b
 const say={narrow:'입이 넓어. 입 가까운 옆을 안쪽으로 밀어 좁혀 봐.',wide:'입이 좁아. 입 옆을 바깥쪽으로 밀어 넓혀 봐.',up:'키가 작아. 입을 위로 당겨 키를 키워 봐.',down:'키가 커. 입을 아래로 눌러 낮춰 봐.',big:'조금 더 커야 해. 배를 바깥으로 밀어 키워 봐.'}
 for(const [k,n] of o.needs){
  if(k==='shape'){
   if(n==='jar'){if(hi(m.mouth,.86))return say.narrow;if(lo(m.mouth,.45))return say.wide;if(lo(m.tall,.68))return say.up;if(hi(m.tall,1.55))return say.down}
   if(n==='bottle'){if(hi(m.mouth,.53))return say.narrow;if(lo(m.tall,.95))return say.up}
   if(n==='bowl'){if(hi(m.tall,.82))return say.down;if(lo(m.mouth,.76))return say.wide}
  }
  if(k==='narrow'&&hi(m.mouth,.55))return say.narrow
  if(k==='wide'&&lo(m.mouth,.8))return say.wide
  if(k==='tall'&&lo(m.tall,1.1))return say.up
  if(k==='low'&&hi(m.tall,.86))return say.down
  if(k==='cap'&&lo(m.vol,n*SABAL*.9))return say.big
 }
 return ''
}
export function shapeScores(piece,id){const m=metrics(piece);return byId[id].needs.filter(([k])=>k!=='fire'&&k!=='art').map(([k,n])=>NEED[k](n)[1](m))}
export function starsFor(piece,id){const m=metrics(piece);return starsOf(byId[id].needs.map(([k,n])=>NEED[k](n)[1](m)))}
export function metrics(p){
 const h=p.height,K=120
 let vol=0,rmax=0
 for(let i=0;i<K;i++){
  const v=.072+.928*(i+.5)/K,ri=Math.max(.114,radius(p.r,v)-(.076+.024*(1-v)))
  vol+=Math.PI*ri*ri*h*.928/K
 }
 for(let i=0;i<=100;i++)rmax=Math.max(rmax,radius(p.r,i/100))
 return {vol,h,rmax,mouth:radius(p.r,1)/rmax,tall:h/(2*rmax),fire:fireOf(p),marks:strokesOf(p)}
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
  if(s?.v===1&&typeof s.done==='object'&&Number.isSafeInteger(s.coins)&&s.coins>=0)return {v:1,active:byId[s.active]?s.active:null,done:s.done,coins:s.coins,seen:Number.isSafeInteger(s.seen)?s.seen:0,tools:Array.isArray(s.tools)?s.tools.filter(x=>typeof x==='string'):[],dex:s.dex&&typeof s.dex==='object'?s.dex:{},top:Number.isSafeInteger(s.top)&&s.top>=0&&s.top<1000?s.top:0,showPts:Number.isSafeInteger(s.showPts)&&s.showPts>=0&&s.showPts<10000?s.showPts:0}
 }catch{}
 return {v:1,active:null,done:{},coins:0,seen:0,tools:[],dex:{}}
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
 const cloth=new T.Mesh(new T.BoxGeometry(.36,.006,.38),new T.MeshStandardMaterial({color:0x7a2418,roughness:.9}));cloth.position.set(-.3,.796,-.04);cloth.visible=false;group.add(cloth)
 const coins=[];for(let i=0;i<9;i++){const c=new T.Mesh(coinGeo,coinMat);c.visible=false;group.add(c);coins.push(c)}
 // the order's target shape as a dashed outline (both sides of the pot, in the plane facing the child)
 const ghostLine=makeOutline(S,base,'그릇집 · 맞춰 보기 목표선'),ghost=ghostLine.group;ghost.visible=false;group.add(ghost)
 function outline(t,col){if(t)ghostLine.set(t,col)}
 const parts=[water,stream,jar,stopper,ladleBowl,ladleHandle,stick,band,cloth,ghost]
 const R={mode:'idle',steps:[],i:0,t:0,result:null,spill:0,give:null,coinT:-1,paid:0,order:null}

 function regularDue(){
  const order=Object.entries(st.done).sort((a,b)=>(a[1].at||0)-(b[1].at||0)).map(([id])=>id)
  for(const id of order){const d=st.done[id];if(byId[id]?.regular||d.stars!==3||st.done['again-'+id])continue;if(order.length-1-order.indexOf(id)>=2)return byId['again-'+id]}
  return null
 }
 function offer(){
  // the next order not yet delivered, starting from the one the child last looked at
  const back=regularDue();if(back)return back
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
  return o.needs.map(([k,n])=>{const [line,ok]=NEED[k](n),score=ok(m);return {k,n,line,score,pass:score>=.999}})
 }
 // the line the child reads after each 3D check: met (green), close (amber), or still far (amber, gentle)
 function lineOf(s){
  const ok=s.pass,near=s.score>=.5
  switch(s.k){
   case 'shape':{const n=SHAPES[s.n].name;return ok?'주문한 '+n+' 모양이야!':near?n+' 모양에 가까워. 조금만 더 닮게 하면 별이 늘어.':n+' 모양이 아니야. 손님이 다시 만들어 달래.'}
   case 'cap':return ok?'물 '+NUM[s.n]+' 사발이 넉넉히 담겼어.':near?'물이 거의 다 담겼어. 조금만 더 크면 꼭 맞아.':'물을 붓자 넘쳤어. 더 크면 별이 늘어.'
   case 'narrow':return ok?'마개가 입에 꼭 맞아.':near?'마개가 입에 살짝 걸쳐. 입을 조금만 더 좁히면 꼭 맞아.':'마개가 쏙 빠져. 입이 좁으면 별이 늘어.'
   case 'wide':return ok?'국자가 쑥 들어가.':near?'국자가 빠듯하게 들어가. 입을 조금만 더 넓히면 꼭 맞아.':'국자가 입에 걸려. 입이 넓으면 별이 늘어.'
   case 'tall':return ok?'잣대의 빨간 띠보다 키가 커.':near?'빨간 띠에 거의 닿았어.':'빨간 띠보다 낮아. 키가 크면 별이 늘어.'
   case 'low':return ok?'잣대의 빨간 띠보다 낮아.':near?'빨간 띠와 거의 같아.':'빨간 띠보다 높아. 키가 낮으면 별이 늘어.'
   case 'fire':return ok?COLOURS[s.n]+'으로 곱게 구워졌어.':near?COLOURS[s.n]+'과 비슷한 빛이야.':COLOURS[s.n]+'과는 다른 빛이야. 다음엔 '+FIRE_OF[s.n]+' 불로 구워 봐.'
   case 'art':return ok?'그림이 있어.':'그림이 없어. 다음엔 그림도 그려 봐.'
  }
 }
 const api={
  get state(){return st},get mode(){return R.mode},get result(){return R.result},get busy(){return R.mode==='check'||R.mode==='paying'},
  get order(){return st.active?byId[st.active]:null},get extra(){return R.extra||0},
  // while the ruler is out, how tall the view must be (in pot units above the wheel) to show its red band
  get reach(){const x=R.mode==='check'&&R.steps[R.i];return x&&(x.k==='tall'||x.k==='low')?foot+(x.k==='tall'?1.25:.75)*2*R.m.rmax+.2:0},
  // the best score ever reached: a title never goes down, even if an order is dropped later
  get rank(){const p=api.points;if(!(st.top>=p)){st.top=p;save(st)}return st.top},
  // 솜씨 점수 from works sold to 선비·늙은 도공·화원·동네 아이들 at the stall (limited per day by exhibit.js)
  addShow(n){if(!Number.isSafeInteger(n)||n<=0)return false;st.showPts=(st.showPts||0)+n;save(st);return true},
  get points(){return (st.showPts||0)+Object.entries(st.done).reduce((n,[id,d])=>n+(!byId[id]||d?.skipped?0:Number.isSafeInteger(d?.stars)?d.stars:byId[id].needs.length)+(Number.isSafeInteger(d?.bonus)?d.bonus:0),0)},
  get coins(){return purse.balance()},get bonus(){return R.bonus||[]},
  locked(o){return api.points<LEVELS[o.level].at},get stars(){return R.result?.stars||0},get pay(){return R.result?api.order?.pay[R.result.stars-1]||0:0},get lines(){return R.lines||[]},get paid(){return R.paid},get paidTo(){return R.order},get paidStars(){return R.paidStars||0},
  offer,
  // spend: only when there are enough coins and the thing is not owned yet; never below zero
  buy(id,price,name){if(st.tools.includes(id)||!purse.spend('pottery',name||id,price))return false;st.tools.push(id);save(st);return true},
  owns(id){return st.tools.includes(id)},
  gave(workId){const e=Object.entries(st.done).find(([,d])=>d.work===workId);return e?byId[e[0]]:null},
  take(id){if(byId[id]&&!st.done[id]&&!api.locked(byId[id])){st.active=id;save(st)}R.result=null;R.mode='idle'},
  skip(){const o=offer();if(o?.regular){st.done[o.id]={skipped:true,at:Date.now(),stars:0};save(st);R.result=null;return}st.seen=(ORDERS.indexOf(o)+1)%ORDERS.length;save(st);R.result=null},
  // 그릇 도감: fill the kinds this pot counts as; returns the ones filled just now
  dex(){return {...st.dex}},
  fillDex(piece,workId){const got=kindsOf(piece).filter(k=>!st.dex[k]);for(const k of got)st.dex[k]=workId||true;if(got.length)save(st);return got},
  drop(){st.active=null;save(st);R.result=null;R.mode='idle';hideRig()},
  // 다시 만들기: the order stays, the check is cleared; the clay goes back to the wheel
  remake(){R.result=null;R.mode='idle';R.give=null;hideRig();body.position.z=0},
  // start the check on the pot now on the wheel
  // a pot that was already handed to a customer cannot be sold again
  sold(workId){return !!workId&&Object.values(st.done).some(d=>d.work===workId)},
  check(piece,workId){
   const o=api.order;if(!o||api.sold(workId))return false
   R.piece=piece;R.m=metrics(piece);R.steps=plan(piece,o);R.i=0;R.t=0;R.spill=0;R.result=null;R.mode='check';R.lines=[];R.bonus=null
   group.visible=true;return true
  },
  // hand the pot to the customer: drag it to the right
  giveStart(){if(R.mode!=='give')return false;R.give={z:0};return true},
  giveMove(dz){if(!R.give)return;R.give.z=clamp(dz,0,.8);body.position.z=R.give.z},
  giveEnd(workId,cancel=false){
   if(!R.give)return null
   const far=!cancel&&workId&&!api.sold(workId)&&R.give.z>.55;R.give=null
   if(!far){body.position.z=0;return 'back'}
   const o=api.order
   const extra=(R.bonus||[]).filter(b=>b.ok).length,stars=R.result?.stars||1,total=o.pay[stars-1]+extra
   if(!purse.earn('pottery',o.who+' 주문'+(extra?' (덤 '+extra+'닢)':''),total,'pottery-order-'+o.id))return 'back'
   st.done[o.id]={work:workId,at:Date.now(),bonus:extra,stars};st.active=null;save(st)
   R.mode='paying';R.t=0;R.paid=total;R.extra=extra;R.order=o;R.paidStars=stars
   group.visible=true;cloth.visible=true;for(let i=0;i<coins.length;i++)coins[i].visible=i<Math.min(coins.length,total)
   cue?.('wood',.8);buzz?.(20)
   return 'sold'
  },
  reset(){R.mode='idle';R.result=null;R.give=null;hideRig();body.position.z=0;body.visible=true},
  tick(dt,calm){
   if(R.mode==='check'){
    const s=R.steps[R.i];if(!s){
     // a pot of another shape altogether (a bowl for a bottle order) is not taken: the customer asks for
     // it to be made again. Otherwise the child chooses: hand it over (fewer stars) or make it again.
     // 원장님 (2027-01-02): after two refusals of the same order the third pot is taken with 1 star, so a
     // child is never stuck on one customer
     const oid=api.order?.id,tries=(st.tries||={})[oid]||0
     let stars=starsOf(R.steps.map(x=>x.score)),refuse=R.steps.some(x=>x.k==='shape'&&x.score<.5),mercy=false
     // 첫 주문(원장님 2027-01-02): never refused, and the stars follow the child's craft: 1 for a finished pot,
     // +1 when the shape matches the order, +1 for 솜씨 (good logs twice or five brush strokes)
     if(oid===ORDERS[0].id){const shapeOk=R.steps.filter(x=>x.k==='shape').every(x=>x.score>=.999),g=R.piece.goodLogs||0,mk=strokesOf(R.piece),craft=g>=2||mk>=5
      refuse=false;stars=1+(shapeOk?1:0)+(craft?1:0)
      R.lines.push({line:'솜씨',text:craft?'솜씨 별! '+(g>=2?'좋은 때 장작 '+g+'번':'붓질 '+mk+'번')+'.':'좋은 때 장작 2번이나 붓질 5번이면 솜씨 별이 하나 더.',pass:craft,score:craft?1:0})
      for(const l of R.lines)if(l.text)l.text=l.text.replace('손님이 다시 만들어 달래.','그래도 첫 주문이라 받아 준대.')}
     if(refuse&&tries>=2){refuse=false;mercy=true;stars=1;for(const l of R.lines)if(l.text)l.text=l.text.replace('손님이 다시 만들어 달래.','세 번째라 이번엔 받아 준대.')}
     if(refuse)st.tries[oid]=tries+1;else if(oid)delete st.tries[oid]
     save(st)
     R.bonus=!refuse&&stars>=2?bonusOf(R.piece,api.order,id=>st.tools.includes(id),goods):[]
     R.mode=refuse?'idle':'give';R.result={pass:!refuse,refuse,stars,all:stars===3,mercy,lines:R.lines.slice()};hideRig();return 'done'}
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
    }else if(s.k==='shape'){
     outline(targetOf(api.order),s.pass?0x5fbf5f:0xf0b030);ghost.visible=true
     if(R.t>1.6)next()
    }else if(R.t>1.1)next()
    return null
    function next(){see(false);R.lines.push({line:s.line,text:lineOf(s),pass:s.pass,score:s.score});R.i++;R.t=0;R.spill=0;buzz?.(s.pass?12:30);cue?.(s.pass?'water':'wood',.5)}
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
     const zEnd=-.14+(i%3)*.1,xEnd=[-.41,-.3,-.19][Math.floor(i/3)]
     c.position.set(-.34+(xEnd+.34)*k,1.2+(.8-1.2)*k+Math.sin(Math.PI*k)*.2,.95+(zEnd-.95)*k)
     c.rotation.set(Math.PI/2*Math.min(1,k*1.4),0,k*2)
    }
    if(R.t>1.6+n*.18){R.mode='paid';if(!handoff){body.position.z=0;body.visible=true};return 'paid'}
    return null
   }
   return null
  },
  hide:hideRig,outline
 }
 return api
}
