import * as T from '../lib/three.module.js'
import {blocked} from './visibility.js'
import {gateZ} from '../history/palace/approach.js'
const v=(...a)=>new T.Vector3(...a)
const clamp=T.MathUtils.clamp
// The Sejong mesh batches its roof strips. Sample the same front slope as gate.js,
// not the centre of the building and not individual invisible hit meshes.
function tile(upper,s,t,offset=0,front=0){
 const S=.91, W=(upper?12.55:13.53)*S, D=(upper?6.5:7.23)*S
 const W1=(upper?6.7:8.93)*S,D1=(upper?0:2.88)*S,h=(upper?3.94:1.86)*S
 const Y=5.9+(upper?9.12:4.18)*S
 return v((W+(W1-W)*t)*s,Y+h*(.49*t+.51*t*t)+S*Math.abs(s)**3*((1-t)*1.16+t*.34)+offset,gateZ+D+(D1-D)*t+front)
}
function rib(s,upper=true,groove=false){
 const count=Math.round((upper?12.55:13.53)*.91*7.86)
 const unit=groove?.49:0
 return 2*(Math.round((s+1)*count*.5-unit)+unit)/count-1
}
const spread=(id,point,dx,dy)=>({id,point,dx,dy})
const gate=[
 spread('eaves',tile(true,-.94,0,-.13,.07),-.56,-.64),
 spread('am',tile(true,rib(-.37,true,true),.57,.012),-.36,-1),
 spread('su',tile(true,rib(.32),.57,.083),.34,-1),
 spread('end',tile(true,rib(.853),0,.025,.069),.63,-.61),
 spread('rafter',tile(false,rib(-.66,false),0,-.335,-.06),-.49,.72),
 spread('paint',v(5,8.73,gateZ+4.9),.42,.73)
]
export function anchors(key,sack){
 if(key==='gate')return gate
 if(!['hojo','yejo'].includes(key))return []
 const z=key==='hojo'?9:-14
 const flag=v(2.9,2.95,z-2.25)
 const note=v(2.67,.954,z+1.565)
 return key==='hojo'?
  [spread('hojo',flag,-.76,-.55),spread('rice',sack||v(.19,.47,z-1.58),-.7,.55),spread('ledger',note,.94,.3)]:
  [spread('yejo',flag,-.7,-.55),spread('guest',note,.94,.57),spread('feast',sack||v(1.1,1.24,z+.42),-.74,.88)]
}
export function cameraFor(view,key,delta){
 const ratio=innerWidth/innerHeight
 const gateView=key==='gate',z=key==='gong'?34:key==='hojo'?9:-14
 let yaw,pitch
 if(gateView){
  const dist=clamp(16.8/ratio,18.5,50)
  view.position.set(0,11.8,gateZ+6+dist)
  view.fov=2*Math.atan(Math.max(.308,14.7/(dist*ratio)))*180/Math.PI
  pitch=-Math.atan2(.4,dist);yaw=0
 }else{
  view.position.set(-4.54,2.12,z+.36)
  view.fov=2*Math.atan(Math.max(.39,.65/ratio))*180/Math.PI
  pitch=-.116;yaw=-1.445
 }
 view.aspect=ratio;view.zoom=delta.zoom
 view.rotation.set(pitch+delta.up,yaw+delta.yaw,0,'YXZ')
 view.clearViewOffset();view.updateProjectionMatrix();view.updateMatrixWorld(true)
}
export function visibleMark(item,cam,gateMesh,checkWall){
 const a=item.point.clone().project(cam)
 if(Math.abs(a.x)>.988||Math.abs(a.y)>.98||a.z< -1||a.z>1)return
 if(checkWall&&gateMesh){
  const direction=item.point.clone().sub(cam.position)
  const distance=direction.length()
  if(distance>67)return
  // Other tiers and the stone platform occlude details from too close or behind.
  if(blocked(gateMesh,item,cam.position,direction,distance))return
 }
 return [(1+a.x)*.5*innerWidth,(1-a.y)*.5*innerHeight]
}
const gap=4
export function intersects(a,b,margin=gap){
 return a.x+a.w+margin>b.x&&b.x+b.w+margin>a.x&&a.y+a.h+margin>b.y&&b.y+b.h+margin>a.y
}
// Preserve screen-edge access without pointing at something behind the viewer.
export function labelAt(item,pt,width,height,taken,small){
 const w=innerWidth,h=innerHeight,min=Math.min(w,h)
 const sx=Math.min(.15*w,Math.max(68,min*.23)),sy=Math.max(56,min*.148)
 const [x,y]=pt
 const choices=small?[[0,0]]:[[item.dx,item.dy],[item.dx*1.4,item.dy*.7],[item.dx*.3,Math.sign(item.dy)],[Math.sign(item.dx),.12],[0,-1],[0,1],[-.8,.2],[.8,.2],[-.7,-1.2],[.7,1.2]]
 const candidates=[]
 for(const [dx,dy] of choices){
  const box={x:Math.round(clamp(x-width/2+dx*sx,7,w-width-7)),y:Math.round(clamp(y-height/2+dy*sy,7,h-height-7)),w:width,h:height}
  if(taken.some(b=>intersects(b,box)))continue
  const len=Math.hypot(box.x+width/2-x,box.y+height/2-y)
  if(small&&len>21)continue
  if(small||len>Math.min(49,width*.54))return box
  candidates.push(box)
 }
 return candidates[0]
}
