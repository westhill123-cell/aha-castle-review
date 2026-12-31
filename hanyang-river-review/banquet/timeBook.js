// Optional study. It cannot change whether the food was shared.
// A saved bell is one completed mechanical stroke, never a running timer.
export const steps=['sun','cloud','pipe','beads','run','bind','send','done']
const duty=['그림자 끝','구름 옮기기','물길 잇기','구슬 놓기','시각 알리기','기록 묶기','소식 전하기','보고 마침']
export function timeDuty(step){return [0,0,1,2,2,3,3,3][steps.indexOf(step)]??0}
export const postTrip=h=>!!h&&['send','done'].includes(h.step)
export const inTime=s=>!!s.hours&&s.phase==='thanks'
export const yetToSend=h=>!!h&&h.step!=='done'
export function timeRole(s){
 const k=steps.indexOf(s.hours.step)
 return (1+timeDuty(s.hours.step)%s.team)+'번 · '+duty[k]
}
export function timePage(){
 return {v:1,step:'sun',side:0,pins:0,bells:0}
}
export function readTime(o){
 if(!o||o.v!==1||![0,1].includes(o.side))return
 const {v,step,side,pins,bells}=o
 const n=steps.indexOf(step)
 if(n<0||![0,1,2,3].includes(pins)||![0,1,2].includes(bells))return
 if(n<3?pins!==0:n===3?pins===3:pins!==3)return
 if(n<4?bells!==0:n===4?bells===2:bells!==2)return
 return {v,step,side,pins,bells}
}
export function actOnTime(src,act,value){
 const h=readTime(src)
 if(!h)return
 switch(act){
  case 'turn':
   if(h.step!=='sun'||![0,1].includes(value)||h.side===value)return
   h.side=value;break
  case 'mark':
   if(h.step!=='sun'||value!==(h.side?0:2))return
   h.step='cloud';break
  case 'overcast':
   if(h.step!=='cloud')return
   h.step='pipe';break
  case 'pipe':
   if(h.step!=='pipe')return
   h.step='beads';break
  case 'bead':
   if(h.step!=='beads'||![0,1].includes(value)||(h.pins&(1<<value)))return
   h.pins|=1<<value
   if(h.pins===3)h.step='run'
   break
  case 'sound':
   if(h.step!=='run'||h.bells!==value)return
   h.bells++
   if(h.bells===2)h.step='bind'
   break
  case 'tie':
   if(h.step!=='bind')return
   h.step='send';break
  case 'receive':
   if(h.step!=='send')return
   h.step='done';break
  default:return
 }
 return readTime(h)
}
export const bench=[-88,-274,.241,.107],office=[0,-283,-.105,.121]
const lane=[-56,-281],opening=[-56,-286],inner=[-43,-286],south=[-56,-246],bend=[-44,-246],line=[0,-186]
const leave=[south,bend,line,[0,-34]]
const match=(p,[x,z])=>Math.hypot(p.x-x,p.z-z)<.396
export function timeRoad(p,i){
 if(i===6){
  if(match(p,[-88,-281]))return [bench.slice(0,2)]
  if(match(p,[0,-34]))return [line,bend,south,lane,bench.slice(0,2)]
 }
 if(i===7){
  if(match(p,bench))return [lane,opening,inner,office.slice(0,2)]
  if(match(p,[0,-34]))return [line,bend,south,opening,inner,office.slice(0,2)]
 }
 if(i===4){
  if(match(p,bench))return [lane,...leave]
  if(match(p,office))return [inner,opening,...leave]
 }
}