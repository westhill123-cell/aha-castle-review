// These replies are a reading of a completed visit. There is no separate
// inventory, score, progress field or "already opened" flag to keep in sync.
import {slot,medal,checked} from './ledger.js'
const sender=['주홍빛 옷 사신','자줏빛 옷 사신']
export function replyFor(s){
 if(!s||s.phase!=='home'||!s.here||s.offered!==3)return
 const {goods,hours}=s
 const cake=!goods.cart?'떡전의 떡':goods.imprint===2?'수레바퀴 떡':goods.imprint===1?'꽃떡':'장인이 만든 떡'
 const mark=goods.imprint===2?2:1
 const guests=sender.map((name,i)=>({
   name,side:s.rows.indexOf(i),high:s.order[i]===1,fill:s.drinks[i]/100
 }))
 const water=guests.filter(g=>g.fill>0)
 const compare=water.length===2?'두 손님 모두 떡과 함께 물도 받았어요.':water.length?water[0].name+'이 물도 받았어요.':'세 빛깔 떡을 두 손님이 나누어 먹었어요.'
 const ready=hours?.step==='done'
 const later=!!hours&&!ready
 const note=ready?'옥은 '+(hours.side?'왼쪽':'오른쪽')+', 종은 두 번! 혜정교의 앙부일구와 비교할까요?':
   later?'남겨 둔 관찰은 광화문에서 이어 갈 수 있어요.':
   goods.cloth?'장에서 꾸민 보자기도 답장 밑에 깔아 뒀어요.':
   s.gates===4?'두 문을 그린 덕분에 길도 쏙 알았어요.':'덕분에 둘 다 세 빛깔을 맛봤어요!'
 return {cake,mark,guests,goods,ready,later,team:s.team,level:s.level,
  thanks:water.length?'“물도 건네주어 고맙소. 목이 시원해졌구려!”':'“'+cake+'을 나누어 주어 세 가지 맛을 다 보았소!”',
  compare,
  note}
}
export function answers(host){
 try{
  const raw=host.localStorage.getItem(slot)
  if(!raw||raw.length>=28000||host.localStorage.getItem(medal)!=='two-guests')return
  return replyFor(checked(JSON.parse(raw)))
 }catch{return}
}
export function pull(start,fromLeft,width,dx){
 const travel=Math.min(175,Math.max(46,width*.216))
 return Math.max(0,Math.min(1,start+(fromLeft?dx:-dx)/travel))
}