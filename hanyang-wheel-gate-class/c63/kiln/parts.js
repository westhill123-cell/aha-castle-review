import * as T from '../lib/three.module.js'
import {radius,tau,slip,clamp} from './clay.js'
import {foot} from './form.js'
// 흙가래 붙이기 (3차, 2027-01-03): parts stuck onto the turned pot are kept beside it, as
// {kind,t,a,s}: height on the pot (0 foot .. 1 rim), angle round it (0..1, in the pot's own turn) and size 0..2.
// 1단계 고리 손잡이(loop), 2단계 귀때(spout, a pouring lip at the rim) and 항아리 귀(ear, a pair of small lugs
// on the shoulder, opposite each other). The pot's own profile is never changed.
export {PART_KINDS as KINDS,cleanParts} from './clay.js'
export const PROT={loop:[.30,.38,.45],spout:[.18,.24,.30],ear:[.12,.15,.18]}
export const NAME={loop:'고리 손잡이',spout:'귀때',ear:'항아리 귀'}
export const SIZE=['작게','보통','크게']
// where each part goes when it is first stuck on, relative to the side of the pot facing the right of the screen
export const START={loop:{t:.55,turn:0},spout:{t:.9,turn:.5},ear:{t:.8,turn:.75}}
// how far past the widest part of the pot its parts reach, in pot units
export const protOf=p=>Math.max(0,...(p?.parts||[]).map(q=>PROT[q.kind]?.[q.s]??0))
export const widthOf=p=>Math.max(...p.r)+protOf(p)
// a ring of clay from the wall out and back, following the wall where it sits, so a reshaped pot carries it along
function ring(p,a,t,span,pr){
 const th=tau*a,dx=Math.sin(th),dz=Math.cos(th),h=p.height
 const t1=clamp(t+span,.05,.98),t2=clamp(t-span,.03,.95)
 const at=(tt,out)=>{const r=radius(p.r,tt)+out;return new T.Vector3(dx*r,foot+h*tt,dz*r)}
 const top=radius(p.r,t1),bot=radius(p.r,t2),mid=Math.max(top,bot,radius(p.r,t))
 const pt=(r,y)=>new T.Vector3(dx*r,y,dz*r)
 return new T.CatmullRomCurve3([at(t1,-.04),pt(top+pr*.55,foot+h*t1+span*.35),pt(mid+pr,foot+h*t),pt(bot+pr*.6,foot+h*t2-span*.25),at(t2,-.04)])
}
// the pouring lip: a short open funnel leaning out and a little up from the rim
function spout(p,q,mat){
 const th=tau*q.a,dir=new T.Vector3(Math.sin(th),0,Math.cos(th)),L=PROT.spout[q.s]+.06,rim=radius(p.r,1)
 const g=new T.CylinderGeometry(.11+.02*q.s,.07+.012*q.s,L,14,1,true)
 const m=new T.Mesh(g,mat)
 const axis=dir.clone().multiplyScalar(Math.cos(.45)).add(new T.Vector3(0,Math.sin(.45),0)).normalize()
 m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),axis)
 m.position.copy(dir.clone().multiplyScalar(rim-.05)).add(new T.Vector3(0,foot+p.height-.03,0)).addScaledVector(axis,L/2)
 return m
}
export function makeParts(){
 const group=new T.Group();group.name='붙인 흙가래'
 const mat=new T.MeshStandardMaterial({color:0xf2e3c9,roughness:.78,metalness:0,side:T.DoubleSide})
 let key=''
 function sync(p){
  const parts=p?.parts||[]
  const k=parts.length?JSON.stringify([parts,p.r,p.height,p.slip,p.fire,p.line]):''
  if(k===key)return;key=k
  for(const c of group.children.slice()){c.geometry.dispose();group.remove(c)}
  if(!parts.length)return
  mat.color.set(slip[p.slip]?.[1]||'#f2e3c9')
  // a glazed and fired part picks up a little shine
  mat.roughness=(p.line??0)>.5&&p.fire!==undefined?.45:.78
  for(const q of parts){
   if(q.kind==='loop')group.add(new T.Mesh(new T.TubeGeometry(ring(p,q.a,q.t,.13,PROT.loop[q.s]),28,.05+.008*q.s,8,false),mat))
   else if(q.kind==='ear')for(const a of [q.a,(q.a+.5)%1])group.add(new T.Mesh(new T.TubeGeometry(ring(p,a,q.t,.06,PROT.ear[q.s]),16,.034+.005*q.s,7,false),mat))
   else if(q.kind==='spout')group.add(spout(p,q,mat))
  }
 }
 return {group,sync,count:()=>group.children.length}
}
// where a part is on the screen: its outer point, in pot units, for the pot turned by rho.
// For the pair of lugs, the one nearer the front.
export function reach(p,q,rho){
 const one=a=>{const th=tau*a+rho,r=Math.max(radius(p.r,q.t),radius(p.r,clamp(q.t+.1,.05,.98)))+PROT[q.kind][q.s];return {side:Math.cos(th)*r,front:Math.sin(th),y:foot+p.height*(q.kind==='spout'?1:q.t)}}
 if(q.kind!=='ear')return one(q.a)
 const A=one(q.a),B=one((q.a+.5)%1);return A.front<=B.front?A:B
}
