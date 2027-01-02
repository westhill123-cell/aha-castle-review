// 전시 보상 (2027-01-02 원장님 확정 1차, 시험판 ?orders=1 만): 자유 작품을 판매대에 걸면 정해진 순서의
// 장터 행인 3명이 차례로 보고 각자 취향 하나로 별 1~3개를 매긴다. 별 2개 1닢, 별 3개 2닢, 작품당 한 번,
// 하루 15닢(기기 날짜). 누가 올지는 걸기 전에 보이고, 같은 작품은 늘 같은 별이다. 칭호 점수에는 넣지 않는다.
import {metrics,kindsOf,SABAL,FIRE_MIDDLE,FIRE_NEAR} from './orders.js'
import {fireOf} from './clay.js'
import {purse} from '../purse.js'
export const KEY='han.wheel.market.v1.show',PER_PIECE=3,COIN=[0,0,1,2],DAY_CAP=15
const inkCount=p=>new Set((p.marks||[]).filter(m=>m.tool!=='rub').map(m=>m.ink)).size
const facts=p=>({kinds:kindsOf(p),slip:p.slip,fire:fireOf(p),inks:[...new Set((p.marks||[]).filter(m=>m.tool!=='rub').map(m=>m.ink))]})
export const VIEWERS=[
 {id:'seonbi',name:'선비',likes:'무늬를 좋아해요',score:p=>{const n=(p.marks||[]).filter(m=>m.tool!=='rub'&&m.tool!=='fill').length,c=inkCount(p);return n>=8&&c>=2?3:n>=3?2:1},
  low:'무늬가 있으면 참 좋겠네.',good:'무늬가 곱구려!'},
 {id:'madam',name:'양반댁 마님',likes:'빛깔을 좋아해요',score:p=>{const a=p.slip!==0,c=1+inkCount(p);return a&&c>=3?3:a||c>=3?2:1},
  low:'바탕흙 색을 바꿔 보면 어떨까?',good:'빛깔이 참 곱네요.'},
 {id:'potter',name:'늙은 도공',likes:'불 솜씨를 봐요',score:p=>{const a=(p.goodLogs||0)>=2,t=p.temp,b=Number.isFinite(t)&&Math.abs(t-FIRE_MIDDLE[fireOf(p)])<=FIRE_NEAR;return a&&b?3:a||b?2:1},
  low:'장작은 불구멍이 환할 때 넣어 보게.',good:'불을 잘 다뤘구먼.'},
 {id:'merchant',name:'장사꾼',likes:'크고 쓸모 있는 그릇을 좋아해요',score:p=>{const v=metrics(p).vol;return v>=3*SABAL?3:v>=2*SABAL?2:1},
  low:'조금 더 크면 팔기 좋겠어.',good:'많이 담기겠는걸!'},
 {id:'painter',name:'도화서 화원',likes:'모양의 멋을 봐요',score:p=>{const k=kindsOf(p);return k.some(x=>['moon','maebyeong','onggi'].includes(x))?3:k.length?2:1},
  low:'사발이나 항아리 모양을 닮게 빚어 보렴.',good:'모양이 멋지구나.'},
 {id:'kids',name:'동네 아이들',likes:'처음 보는 그릇을 좋아해요',score:(p,seen)=>{const f=facts(p);if(!seen.any)return 3;let n=0
   if(f.kinds.some(k=>!seen.kinds.includes(k)))n++;if(!seen.slips.includes(f.slip))n++;if(!seen.fires.includes(f.fire))n++;if(f.inks.some(i=>!seen.inks.includes(i)))n++;return n>=2?3:n===1?2:1},
  low:'전에 본 거랑 비슷해!',good:'우와, 이런 건 처음 봐!'}
]
const today=(d=new Date())=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')
function load(){
 try{const s=JSON.parse(localStorage.getItem(KEY));if(s?.v===1&&Number.isInteger(s.next)&&s.paid&&typeof s.paid==='object')
  return {v:1,next:((s.next%6)+6)%6,paid:s.paid,day:typeof s.day==='string'?s.day:'',dayCoins:Number.isSafeInteger(s.dayCoins)&&s.dayCoins>=0?s.dayCoins:0,
   seen:{any:!!s.seen?.any,kinds:Array.isArray(s.seen?.kinds)?s.seen.kinds:[],slips:Array.isArray(s.seen?.slips)?s.seen.slips:[],fires:Array.isArray(s.seen?.fires)?s.seen.fires:[],inks:Array.isArray(s.seen?.inks)?s.seen.inks:[]}}}catch{}
 return {v:1,next:0,paid:{},day:'',dayCoins:0,seen:{any:false,kinds:[],slips:[],fires:[],inks:[]}}
}
const save=s=>{try{localStorage.setItem(KEY,JSON.stringify(s))}catch{}}
// 본뜬 작품이 원본에서 바뀐 점이 있는지(부피 10%, 키·입 비율 0.08, 바탕흙, 불, 붓질 3번 넘게)
export function changed(p,o){
 if(!o)return true
 const a=metrics(p),b=metrics(o)
 return Math.abs(a.vol-b.vol)>.1*b.vol||Math.abs(a.tall-b.tall)>.08||Math.abs(a.mouth-b.mouth)>.08||p.slip!==o.slip||fireOf(p)!==fireOf(o)||Math.abs((p.marks||[]).length-(o.marks||[]).length)>3
}
export function makeShow(now=()=>new Date()){
 return {
  // the next three passers-by, for the card before hanging
  upcoming(){const s=load();return [0,1,2].map(i=>VIEWERS[(s.next+i)%6])},
  dayLeft(){const s=load();return DAY_CAP-(s.day===today(now())?s.dayCoins:0)},
  // hang one work: returns {rows,coins,note,day} and pays once
  visit(work,original){
   const s=load(),d=today(now());if(s.day!==d){s.day=d;s.dayCoins=0}
   const p=work.piece
   if(s.paid[work.id]){const r=s.paid[work.id];return {rows:[],coins:0,seenBefore:true,stars:r.stars,note:'지난번에 봤던 그릇이네! 장터 엽전은 작품마다 한 번만 받아요.',day:s.dayCoins}}
   const who=[0,1,2].map(i=>VIEWERS[(s.next+i)%6])
   const rows=who.map(v=>{const st=v.score(p,s.seen);return {id:v.id,name:v.name,stars:st,coin:COIN[st],say:st>=2?v.good:v.low}})
   let coins=rows.reduce((n,r)=>n+r.coin,0),note=''
   if(!changed(p,original)){coins=0;note='똑같은 그릇은 한 번만 값을 쳐 줘요. 조금 바꿔서 걸어 봐.'}
   const left=DAY_CAP-s.dayCoins
   if(coins>left){coins=Math.max(0,left);note='오늘 장터 엽전은 다 받았어. 내일 또 와요.'}
   if(coins>0&&!purse.earn('pottery','장터 손님 '+who.map(v=>v.name).join('·'),coins,'pottery-show-'+work.id))coins=0
   s.dayCoins+=coins;s.next=(s.next+PER_PIECE)%6
   s.paid[work.id]={stars:rows.map(r=>r.stars),coins,at:Date.now()}
   const f=facts(p);s.seen.any=true
   for(const k of f.kinds)if(!s.seen.kinds.includes(k))s.seen.kinds.push(k)
   if(!s.seen.slips.includes(f.slip))s.seen.slips.push(f.slip)
   if(!s.seen.fires.includes(f.fire))s.seen.fires.push(f.fire)
   for(const i of f.inks)if(!s.seen.inks.includes(i))s.seen.inks.push(i)
   save(s)
   return {rows,coins,note,day:s.dayCoins}
  }
 }
}
