// Dimensions are local wheel units. A shape is a continuous meridian, not a shape ID.
// 미리보기 스위치(2027-01-03): 주소 끝 ?preview=1 일 때만 원장님께 여쭐 권장안(7·8·9)이 켜짐. 시험판(주문판)에서만 씀
export const preview=(()=>{try{return /[?&]preview=1(&|$)/.test(location.search)&&/[?&]orders=1(&|$)/.test(location.search)}catch{return false}})()
export const clamp=(v,a,b)=>Math.min(b,Math.max(a,v))
export const wrap=x=>x-Math.floor(x)
export const tau=Math.PI*2
export const N=40,HMIN=.86,HMAX=2.57
export const finite=(v,a,b)=>Number.isFinite(v)&&v>=a&&v<=b
export const slip=[
 ['흰 흙','#f2e3c9'],['비취','#92c5b4'],['물빛','#a5ccde'],['연분홍','#efc8bd'],['흙빛','#ce8556'],['짙은 쪽빛','#324b6e'],
 ['감빛','#e59a52'],['먹빛','#3b3430'],['연둣빛','#cfe3a8'],
 ['백자 흙','#f8f6f0']
]
export const inks=[
 ['먹빛','#29313a'],['흰 흙','#fff6db'],['쪽빛','#22549a'],['비취','#228478'],['풀잎','#719842'],['노랑','#f7b625'],['다홍','#d7482e'],['분홍','#ec79a1'],['보라','#8555a4'],['밤색','#86432a'],
 ['금빛','#a8772a'],['옥색','#63b8a0'],['은빛','#c3c8cf'],
 ['철화','#6b2e1a']
]
const knots=[[0,.53],[.06,.64],[.16,.79],[.31,.93],[.46,.965],[.60,.918],[.73,.806],[.86,.652],[.94,.59],[1,.629]]
function initial(u){
 let j=1
 while(j<knots.length-1&&knots[j][0]<u)j++
 const [a,r]=knots[j-1],[b,t]=knots[j]
 return r+(t-r)*(u-a)/(b-a)
}
export function smooth(values,n=1){
 let a=values.slice()
 for(let k=0;k<n;k++)a=a.map((r,i)=>i&&i<N?(a[i-1]+2*r+a[i+1])*.25:r)
 return a
}
export function blank(){
 return {height:2.04,r:smooth(Array.from({length:N+1},(_,i)=>initial(i/N)),2),slip:0,marks:[]}
}
// 큰 물레판 (도공 도구 7닢): with it the clay can go about 17% wider and 15% taller
let BIG=1
export function setBig(on){BIG=on?1.17:1}
export const bigOn=()=>BIG>1
export const hmax=()=>BIG>1?2.95:HMAX
export function bounds(t){
 return [.225+Math.max(0,1-t*7)*.15, (.85+.515*Math.min(1,t*6))*BIG]
}
export function radius(a,t){
 const x=clamp(t,0,1)*N,k=Math.min(N-1,Math.floor(x)),v=x-k
 const A=a[Math.max(0,k-1)],B=a[k],C=a[k+1],D=a[Math.min(N,k+2)]
 const u=(C-A)*.5,w=(D-B)*.5
 return clamp(B+v*(u+v*(3*(C-B)-2*u-w+v*(2*(B-C)+u+w))),Math.min(B,C),Math.max(B,C))
}
export function push(original,t,by,spread){
 const a=original.map((r,i)=>{
  const d=(i/N-t)/spread,s=Math.exp(-d*d*1.5)
  // End the soft falloff at 1.82 contact widths. Outside rows are bit-identical.
  const edge=clamp((1.82-Math.abs(d))/.55,0,1)
  if(!edge)return r
  return clamp(r+by*s*edge*edge*(3-2*edge),...bounds(i/N))
 })
 // Limit the local inclination. Retain a wall even at the foot and neck.
 for(let pass=0;pass<2;pass++){
  for(let j=1;j<=N;j++)a[j]=clamp(a[j],a[j-1]-.116,a[j-1]+.116)
  for(let j=N-1;j>=0;j--)a[j]=clamp(a[j],a[j+1]-.116,a[j+1]+.116)
 }
 return a
}
export const counts=p=>p.marks.reduce((n,m)=>n+m.xy.length/2,0)
// fire: the kiln heat the child chose (0 gentle, 1 clear, 2 strong). Older works have none and read as 1.
// 붓질 수(솜씨 덤·도장·첫 주문 솜씨 별): 붓으로 그은 것만 셈. 전체 칠하기·도장·귀얄은 세지 않음 (2027-01-02 원장님 확정)
export const strokesOf=p=>(p?.marks||[]).filter(x=>x.tool==='brush').length
export const fireOf=p=>[0,1,2].includes(p?.fire)?p.fire:1
// temp: where the kiln needle stopped (orders only use it for the fire 덤); older works have none
// 흙가래 붙이기 (3차): parts stuck onto the pot, {kind,t,a,s}; see parts.js
export const PART_KINDS=['loop','spout','ear'],T_MIN=.2,T_MAX=.9
export function cleanParts(v){
 if(v===undefined)return []
 if(!Array.isArray(v)||v.length>3)return null
 const out=[]
 for(const q of v){
  if(!q||!PART_KINDS.includes(q.kind)||!finite(q.t,T_MIN,T_MAX)||!finite(q.a,0,1)||![0,1,2].includes(q.s))return null
  if(out.some(o=>o.kind===q.kind))return null
  out.push({kind:q.kind,t:+q.t.toFixed(3),a:+q.a.toFixed(4),s:q.s})
 }
 return out
}
export function copy(p){const c={height:p.height,r:p.r.slice(),slip:p.slip,line:finite(p.line,.015,.93)?p.line:.18,marks:p.marks.slice(),fire:fireOf(p)};if(finite(p.temp,0,1.5))c.temp=p.temp;if(Number.isInteger(p.goodLogs)&&p.goodLogs>=0&&p.goodLogs<50)c.goodLogs=p.goodLogs;if(Array.isArray(p.parts)&&p.parts.length)c.parts=p.parts.map(q=>({...q}));return c}
export function clean(p){
 if(!p||!finite(p.height,HMIN,2.96)||!Array.isArray(p.r)||p.r.length!==N+1||
  !p.r.every(x=>finite(x,.20,1.62))||!Number.isInteger(p.slip)||!slip[p.slip]||
  !Array.isArray(p.marks)||p.marks.length>240||p.fire!==undefined&&![0,1,2].includes(p.fire))return null
 let total=0
 for(const m of p.marks){
  if(!m||!['brush','ring','rub','petal','fill','star','band','fish','lotus','inlay'].includes(m.tool)||!Number.isInteger(m.ink)||!inks[m.ink]||
     ![.026,.057,.102,.15].includes(m.size)||!Array.isArray(m.xy)||!m.xy.length||m.xy.length%2||
     (total+=m.xy.length)>20000||m.xy.some(x=>!Number.isInteger(x)||x<0||x>10000))return null
 }
 const c=copy(p),parts=cleanParts(p.parts)
 if(parts&&parts.length)c.parts=parts;else delete c.parts
 return c
}
export function angleWrap(a){return wrap(a/tau+.5)*tau-Math.PI}
export const version=1
export const fresh=()=>({version,items:[],chosen:'',seq:0})
export const keys={shelf:'han.clay.workshop.1.shelf',desk:'han.clay.workshop.1.desk',sound:'han.clay.workshop.1.sound'}
export const maximum=8
export const sid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,9)
export function readShelf(){
 try{
  const text=localStorage.getItem(keys.shelf)
  if(!text)return fresh()
  const j=JSON.parse(text)
  if(j?.version===version&&Number.isSafeInteger(j.seq)&&Array.isArray(j.items)&&j.items.length<=maximum&&
    j.items.every(m=>m&&typeof m.id==='string'&&/^[0-9a-z]{5,40}$/.test(m.id)&&Number.isInteger(m.no)&&finite(m.angle,-10,10)&&
    clean(m.piece)&&typeof m.image==='string'&&m.image.length<70000&&/^data:image\/(webp|png|jpeg);base64,/.test(m.image))&&
    (!j.chosen||j.items.some(m=>m.id===j.chosen)))return j
 }catch{}
 return {...fresh(),unavailable:true}
}
export function shown(){
 const shelf=readShelf()
 return shelf.items.find(x=>x.id===shelf.chosen)
}
export function readDesk(){
 try{
  const j=JSON.parse(localStorage.getItem(keys.desk))
  if(j?.version===version&&clean(j.piece)&&finite(j.angle,-10,10)&&['shape','paint','ready'].includes(j.stage))return j
 }catch{}
 return null
}
export function write(key,v){
 try{
  const t=JSON.stringify(v)
  localStorage.setItem(key,t)
  return localStorage.getItem(key)===t
 }catch{return false}
}
export function saveShelf(v){return !v.unavailable&&v.items.length<=maximum&&write(keys.shelf,v)}
