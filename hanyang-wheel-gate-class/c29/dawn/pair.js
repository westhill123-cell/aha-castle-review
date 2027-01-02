import {playWidth as innerWidth,playHeight as innerHeight} from './viewport.js'
// The comparison uses the same two live objects, now beside one another.
// Both rings share a point in block coordinates; the paper is reflected.
import * as T from '../lib/three.module.js'
import {Kit,sat} from './atelier.js'
import {W,block} from './cedar.js'
import {frame} from './garden-world.js'
import {edge} from './relief.js'
import {grid} from './traces.js'

function bestMark({coverage,data}){
 let best=-1,where=[.13,.129]
 for(let j=0;j<grid;j++)for(let i=0;i<grid;i++){
  const k=j*grid+i,p=4*k
  const u=(i+.5)/grid,v=(j+.5)/grid
  const amount=coverage[k]*(data[p]+data[p+1]+data[p+2])*data[p+3]
  const distance=Math.hypot(u-.126,v-.132)
  const weight=amount/(1+6*distance)
  if(weight>best){where=[u,v];best=weight}
 }
 return where
}
function mount(scene,material){
 const kit=new Kit(1)
 block(kit,0,-.049,0,.754,.077,.765,0x75291a,W.cedar,.007)
 block(kit,0,-.012,0,.748,.015,.749,0xeaad3f,W.gilt)
 block(kit,0,-.006,0,.735,.018,.735,0x4b2926,W.cedar)
 for(let j=0;j<3;j++){
  kit.at([0,.0022+j*.00063,0],[0,.014-j*.008],1,()=>{
   block(kit,0,-.001,0,.703,.0017,.706,0xf7c985,W.hanji)
  })
 }
 const obj=kit.mesh(material,'종이를 놓는 자리')
 obj.visible=false
 scene.add(obj)
 return obj
}
function highlight(scene){
 const w=new T.Group()
 for(const [color,a,b] of [[0x482217,.078,.087],[0xffd53f,.067,.078],[0x522a19,.061,.067],[0xfff0b2,.058,.061]]){
  const ring=new T.Mesh(new T.RingGeometry(a,b,64),new T.MeshBasicMaterial({color,side:T.DoubleSide}))
  ring.rotation.x=-.5*Math.PI
  w.add(ring)
 }
 w.visible=false
 scene.add(w)
 return w
}
export function pair(env,ui){
 const {scene}=env
 const show=mount(scene,env.material)
 const aim=[highlight(scene),highlight(scene)]
 const labels=['새긴 목판','찍은 그림'].map(s=>{
  const a=document.createElement('span')
  a.className='pairLabel';a.textContent=s;a.hidden=true
  ui.appendChild(a)
  return a
 })
 const ruler=new T.Vector3()
 let point=[.118,.133],l=0,d=0
 function separate(plate){
  point=bestMark(plate.pad)
 }
 function chase(q){
  if(!q)return
  const x=q.x-.5,y=q.y-.5,a=l/edge,b=d/edge
  const sheet=Math.hypot(x-a,y-b)<Math.hypot(x,y)
  const u=sheet?a-x:x,v=sheet?y-b:y
  if(Math.max(Math.abs(u),Math.abs(v))>.623)return
  point=[sat(u+.5),sat(v+.5)]
 }
 function end(plate){
  env.props.visible=true;show.visible=false
  for(const w of aim)w.visible=false
  for(const label of labels)label.hidden=true
  if(plate)plate.print.position.set(0,0,0)
 }
 function layOut(plate,cam,rect,t,rm){
  const side=rect.w>=rect.h*.992
  l=side?.864:0;d=side?0:.917
  env.props.visible=false;show.visible=true
  show.position.set(l,0,d);plate.print.position.set(l,0,d)
  frame(cam,{eye:[l*.5,2.618,d*.5+.331],at:[l*.5,.0,d*.5-.036],width:side?1.796:.954,height:side?.99:1.94},rect)
  const [u,v]=point
  for(let i=0;i<2;i++){
   const w=aim[i]
   w.visible=true
   w.position.set(l*i+(i?.5-u:u-.5)*edge,.025,d*i+(v-.5)*edge)
   w.scale.setScalar(rm?1:.891-.093*Math.cos(3.6*t))
   ruler.set(l*i,.027,d*i-.444).project(cam)
   const b=labels[i]
   b.hidden=false
   b.style.left=(1+ruler.x)*innerWidth*.5+'px';b.style.top=(1-ruler.y)*innerHeight*.5+'px'
  }
 }
 return {separate,chase,layOut,end,get position(){return [...point,l,d]}}
}
