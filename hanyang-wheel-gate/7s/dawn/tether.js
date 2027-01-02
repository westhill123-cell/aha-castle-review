// A spool outside the right edge of the path. The child's last paper
// returns to this line, even after they print something else in the shop.
import * as T from '../lib/three.module.js'
import {Kit} from './atelier.js'
import {block,post,W} from './cedar.js'
import {makeKite,spool,tow} from './bamboo.js'
import {cord,streamers} from './silks.js'
import {reelHeight} from './flight.js'
const {sin,cos,PI,min,max}=Math
const x=3.537,z=-28.681
export const spoolPoint={x,y:1.466,z,px:1.476,pz:-28.341,lens:'launch'}
function display(mat){
 const g=new Kit(),gold=0xf1b643,red=0xba3c1b,jade=0x155e5c
 g.at([x,0,z],[0,-.751,0],1,()=>{
  block(g,0,.093,0,.659,.182,.593,0x88745e,W.granite,.033)
  block(g,0,.217,0,.557,.079,.489,0xa29477,W.granite,.015)
  block(g,0,.563,0,.139,.737,.129,0x923918,W.cedar,.012)
  for(const y of [.254,.41,.803,.877])block(g,0,y,0,.194,.055,.182,jade,W.jade,.006)
  for(let j of [-1,1]){
   g.strand([[0,.388,0],[.27*j,.676,0],[.306*j,.844,0],[.306*j,.939,0]],.046,0x9d491a,7,9,W.cedar)
   g.bulb(.306*j,.94,0,.057,.057,.057,gold,10,6,W.gilt)
  }
  block(g,0,.837,0,.682,.093,.149,red,W.cedar,.01)
  block(g,0,.994,0,.677,.05,.229,0xe3a052,W.cedar,.007)
  g.at([0,.593,.106],[0,0,PI*.25],1,()=>{
   for(const [size,hue,depth] of [[.297,red,.046],[.264,0xffc665,.061],[.235,0xfaf1c1,.073]]){
    block(g,0,0,depth,size,size,.024,hue,1,.004)
   }
   block(g,-.034,.034,.094,.119,.119,.012,red,0)
   block(g,.035,-.035,.094,.109,.109,.012,jade,0)
   g.bulb(.0,0,.103,.038,.038,.012,gold,10,5,3)
  })
  g.at([0,1.126,0],[],1.53,()=>spool(g))
 })
 // Shade contact under the foot.
 const n=new T.PlaneGeometry(1.44,1.44)
 const m=new T.ShaderMaterial({transparent:true,depthWrite:false,
  vertexShader:'varying vec2 uv0;void main(){uv0=uv-.5;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'varying vec2 uv0;void main(){float v=smoothstep(.167,.489,length(uv0));gl_FragColor=vec4(.216,.111,.04,.38*(1.-v));}'})
 const shadow=new T.Mesh(n,m)
 shadow.rotation.x=-PI/2
 shadow.position.set(x,.022,z)
 const o=g.mesh(mat,'마당 입구의 팔모얼레')
 o.add(shadow)
 return o
}
export function keepsake(world,beams){
 const root=new T.Group(),wheel=display(beams),line=cord(root,z)
 root.name='바람마당의 연'
 root.add(wheel);world.add(root)
 const step={x0:x,length:9.086,air:4.31,cross:0,tension:3.37}
 let silk=null,sail=null,tag=null,prev=0,needs=true
 const knot=new T.Vector3(),off=new T.Vector3(),here=new T.Vector3(),eye=new T.Vector3()
 function set(paper){
  if(paper===tag)return
  tag=paper;needs=true
 }
 function renew(){
  needs=false
  const key=tag?.key||'ray'
  if(sail?.key===key){
   if(key==='art')sail.update(tag?.proof)
   return
  }
  silk?.free()
  sail?.dispose()
  sail=makeKite(key,beams,{line:true,proof:tag?.proof})
  sail.root.scale.setScalar(1.247)
  knot.fromArray(tow(key).knot).multiplyScalar(1.247)
  root.add(sail.root);silk=streamers(root,sail)
 }
 function tick(cam,t,stroll){
  root.visible=stroll
  if(!root.visible)return
  if(needs)renew()
  const dt=max(0,min(.056,t-prev))
  prev=t
  const lean=.34+.112*sin(t*.89)+.075*sin(.653*t+.806)
  const up=.676+.046*cos(1.224*t)+.032*sin(1.787*t+.93)
  const hz=step.length*cos(up)
  step.x=x-hz*sin(lean);step.s=hz*cos(lean)
  step.y=reelHeight+step.length*sin(up)
  step.cross=.481*cos(.581*t+.261)
  const obj=sail.root
  obj.rotation.set(.438+.066*sin(2.439*t),lean*.914,sin(t*1.347)*.159+.064*cos(t*2.952),'YXZ')
  here.set(step.x,step.y,z-step.s)
  obj.position.copy(here).sub(off.copy(knot).applyQuaternion(obj.quaternion))
  obj.updateWorldMatrix(true,true)
  line.sync(step,cam)
  silk.tick(dt,step,t,!t,true)
 }
 function pick(ray){
  if(!root.visible||!sail||ray.ray.origin.z> -18.52)return 0
  const item=ray.intersectObject(wheel,false)[0]
  if(item)return item.distance
  const dist=ray.ray.origin.distanceTo(sail.root.position)
  if(dist>17.2)return 0
  // A child's touch still catches a distant kite when its silhouette
  // has moved by a few pixels between pressing and releasing.
  ray.ray.closestPointToPoint(sail.root.position,eye)
  if(eye.distanceTo(sail.root.position)<max(.608,dist*.043))return dist
  return 0
 }
 return {set,tick,pick,root,wheel,get sail(){return sail}}
}
