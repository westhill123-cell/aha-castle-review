// Optional sights are part of the one local journey. Keep only the actions
// that the child finished, never an image or hand position.
export const newSight=()=>({gates:0,panels:0,bank:0,errand:0})
export function readSights(s){
 // 0 outbound, 1 on the axis, 2 seen south, 3 seen both, 4 sent, 5 passed by.
 // Saves made before this activity belong on their previous route.
 const gates=s.gates===undefined?5:s.gates
 const panels=s.panels===undefined?0:s.panels
 if(!Number.isInteger(gates)||gates<0||gates>5)return
 if(!Number.isInteger(panels)||panels<0||panels>3)return
 if(gates>=1&&gates<=3&&(s.phase!=='bridge'||s.here))return
 if((gates<3||gates===5)&&panels||gates===4&&panels!==3)return
 const bank=s.bank===undefined?0:s.bank
 if(!Number.isInteger(bank)||bank<0||bank>4)return
 if(bank>0&&bank<3&&(s.phase!=='bridge'||!s.here))return
 if(bank&&s.phase==='bridge'&&(!s.here||bank===4))return
 // Before the yard errand, people=1 meant that the east side was
 // already solved. Never ask for it again on a restored visit.
 const here=s.people??0
 const errand=s.errand===undefined?(here===1?2:here===3?3:0):s.errand
 if(!Number.isInteger(errand)||errand<0||errand>3||[0,1,1,3][errand]!==here)return
 if(errand>0&&errand<3&&s.phase!=='court')return
 return {gates,panels,bank,errand}
}
export function wantsDoors(s){
 return s.phase==='bridge'&&!s.here&&s.gates<4
}
export const names=['광화문','홍례문']
export const bearing=['남','북']
export const pivot=[0,-101,0,.195]
export const doors=[-76,-128]
export const postcard=i=>new URL('./review/doors/'+(i?'north':'south')+'.jpg',import.meta.url).href
export const crew=(s,i)=>s.team>1?(1+i%s.team)+'번 · ':''
export const facing=a=>Math.cos(a)>.958?1:Math.cos(a)<-.958?0:-1
export const points=a=>['북','북서','서','남서','남','남동','동','북동'][(Math.round(a*4/Math.PI)%8+8)%8]
export const angle=(a,b=0)=>Math.atan2(Math.sin(a-b),Math.cos(a-b))
export function toGate(value,sign=0){
 const q=value/Math.PI
 return Math.PI*(sign>0?Math.floor(q+.08)+1:sign<0?Math.ceil(q-.08)-1:Math.round(q))
}
