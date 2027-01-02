import * as T from '../lib/three.module.js'
import {radius,tau,slip,clamp,T_MIN,T_MAX} from './clay.js'
import {foot} from './form.js'
// 흙가래 붙이기 (3차 1단계, 2027-01-03): parts stuck onto the turned pot are kept beside it, as
// {kind,t,a,s}: height on the pot (0 foot .. 1 rim), angle round it (0..1, in the pot's own turn) and size 0..2.
// Only the ring handle ('loop') exists in this step. The pot's own profile is never changed.
export {PART_KINDS as KINDS,cleanParts} from './clay.js'
export const PROT={loop:[.30,.38,.45]}
// how far past the widest part of the pot its parts reach, in pot units
export const protOf=p=>Math.max(0,...(p?.parts||[]).map(q=>PROT[q.kind]?.[q.s]??0))
export const widthOf=p=>Math.max(...p.r)+protOf(p)
// the attached handle keeps to the wall where it sits, so a reshaped pot carries it along
function loopCurve(p,q){
 const th=tau*q.a,dx=Math.sin(th),dz=Math.cos(th),span=.13,h=p.height
 const t1=clamp(q.t+span,.05,.98),t2=clamp(q.t-span,.03,.95),pr=PROT.loop[q.s]
 const at=(t,out)=>{const r=radius(p.r,t)+out;return new T.Vector3(dx*r,foot+h*t,dz*r)}
 const top=radius(p.r,t1),bot=radius(p.r,t2),mid=Math.max(top,bot,radius(p.r,q.t))
 const pt=(r,y)=>new T.Vector3(dx*r,y,dz*r)
 return new T.CatmullRomCurve3([at(t1,-.04),pt(top+pr*.55,foot+h*t1+.05),pt(mid+pr,foot+h*q.t),pt(bot+pr*.6,foot+h*t2-.03),at(t2,-.04)])
}
export function makeParts(){
 const group=new T.Group();group.name='붙인 흙가래'
 const mat=new T.MeshStandardMaterial({color:0xf2e3c9,roughness:.78,metalness:0})
 let key=''
 function sync(p){
  const parts=p?.parts||[]
  const k=parts.length?JSON.stringify([parts,p.r,p.height,p.slip,p.fire,p.line]):''
  if(k===key)return;key=k
  for(const c of group.children.slice()){c.geometry.dispose();group.remove(c)}
  if(!parts.length)return
  const col=new T.Color(slip[p.slip]?.[1]||'#f2e3c9')
  // a glazed and fired handle picks up a little shine where the glaze line reaches it
  mat.color.copy(col);mat.roughness=(p.line??0)>.5&&p.fire!==undefined?.45:.78
  for(const q of parts){
   if(q.kind!=='loop')continue
   const g=new T.TubeGeometry(loopCurve(p,q),28,.05+.008*q.s,8,false)
   const m=new T.Mesh(g,mat);m.castShadow=false;group.add(m)
  }
 }
 return {group,sync,count:()=>group.children.length}
}
// where the handle is on the screen: its outer point, in pot units, for the pot turned by rho
export function reach(p,q,rho){
 const th=tau*q.a+rho,r=Math.max(radius(p.r,q.t),radius(p.r,clamp(q.t+.13,.05,.98)))+PROT.loop[q.s]
 return {side:Math.cos(th)*r,front:Math.sin(th),y:foot+p.height*q.t}
}
