import {playWidth as innerWidth,playHeight as innerHeight} from './viewport.js'
// The front of the shop doubles as the work area. The hanging centre
// kite comes off its hook while the child examines the paper close up.
import * as T from '../lib/three.module.js'
import {Kit,ease,sat} from './atelier.js'
import {block,W,post} from './cedar.js'
import {frame} from './garden-world.js'
import {makeKite} from './bamboo.js'
import {workFocus} from './focus.js'
const {PI,sin,cos,abs,hypot,min,max,exp}=Math
const amber=0xedaf44,brown=0x612619,bark=0x9b5232
function stand(root,beams){
 const g=new Kit()
 for(let j of [-1,1]){
  block(g,j*.657,-.752,-.304,.216,.05,.348,brown,W.cedar,.009)
  block(g,j*.657,-.006,-.328,.071,1.516,.081,bark,W.cedar,.012)
  block(g,j*.657,-.089,-.288,.025,1.048,.002,0x87321a,W.cedar)
  for(let side of [-1,1]){
   block(g,j*.657,.603*side-.014,-.338,.08,.144,.106,0x602418,W.cedar,.006)
   block(g,j*.657,.603*side-.014,-.292,.072,.11,.026,0x294137,W.jade,.006)
   g.at([j*.657,.603*side-.014,-.271],[0,0,PI*.25],1,()=>{
    block(g,0,0,0,.046,.046,.006,amber,W.gilt,.002)
    g.bulb(0,0,.004,.014,.014,.008,0xef6024,10,5,8)
   })
  }
  for(let i=0;i<7;i++){
   const y=(i-3)*.121
   g.at([j*.657,y,-.279],[0,0,.785],1,()=>{
    block(g,0,0,0,.022,.022,.007,i%2?0xfbb643:0x4aa18b,W.gilt)
   })
  }
  g.bulb(j*.657,.716,-.333,.052,.048,.05,0xc34c18,18,9,W.coral)
 }
 block(g,0,.613,-.334,1.38,.057,.064,0x66261c,W.cedar,.008)
 block(g,0,-.664,-.334,1.343,.091,.083,0x672316,W.cedar,.007)
 block(g,0,-.662,-.286,1.38,.012,.01,amber,W.gilt)
 // A deep teal felt hanging lets the child's hands and bamboo stand out.
 g.patch(42,22,W.hanji,(u,v)=>[(u-.5)*1.284,(v-.5)*1.281-.028,
  -.36-.018*cos(u*26)+.012*sin(u*18+v*.51),0x114740,
  .941-.153*sin(u*28)+.087*cos(v*11)])
 post(g,0,.592,-.332,.044,.051,amber,W.gilt,14)
 // Pivot arms make it possible to see both sides; they sit behind the edges.
 for(let j of [-1,1]){
  g.strand([[0,.591*j,-.34],[0,.551*j,-.15],[0,.508*j,.0]],.012,brown,8,7,1)
  post(g,0,.502*j-.023,.0,.021,.043,amber,3,10)
 }
 root.add(g.mesh(beams,'연집의 작은 틀'))
}
function trail(root,spar){
 const k=new Kit()
 const r=spar.r,spots=[]
 for(let j=0;j<26;j++){
  spots.push(k.positions.length/3)
  const t=j/25,tip=j===0||j===25
  const c=tip?0xffe171:0x704419
  const [x,y,z]=spar.trace(t)
  if(tip){
   k.bulb(x,y,z-.018,.034,.034,.006,0x693927,18,6)
   k.bulb(x,y,z-.024,.028,.028,.006,c,18,6)
   k.bulb(x,y,z-.03,.014,.014,.006,0x0c6960,14,6)
  }else{
   k.bulb(x,y,z-.027,r+.0036,r+.0036,.005,c,8,4)
   k.bulb(x,y,z-.032,r+.0009,r+.0009,.004,0xfab133,8,4)
  }
 }
 const m=new T.MeshBasicMaterial({vertexColors:true})
 const mesh=k.mesh(m,'대나무 살을 붙일 자리',false)
 spots.push(k.positions.length/3)
 mesh.userData={spots,original:mesh.geometry.attributes.color.array.slice()}
 root.add(mesh)
 return mesh
}
export function fitting(walk){
 const root=new T.Group(),beams=walk.ward.beams
 root.name='연집에서 연을 뒤집어 살펴보는 자리'
 root.position.set(3.313,1.496,-23.735)
 root.rotation.y=-PI/2
 root.visible=false
 stand(root,beams)
 walk.scene.add(root)
 const hook=walk.ward.kiteShop.sails.find(s=>s.key==='art').pin
 const focus=workFocus()
 const center=root.position
 const work={eye:[1.683,1.529,-23.716],at:center.toArray(),width:1.344,height:1.118}
 const m=new T.Vector3()
 let sail=null,dots=null,back=false,rot=0,turn=0,present=0,progress=0
 let elapsed=0,nextTime=0,last=-1,busy=false,onBench=false
 function clearDots(){
  if(!dots)return
  dots.removeFromParent();dots.geometry.dispose()
  dots.material.dispose();dots=null
 }
 function close(){
  hook.visible=true;root.visible=false;onBench=false;busy=false
  clearDots();sail?.dispose();sail=null
  focus.release()
 }
 function select(key,proof){
  clearDots();sail?.dispose()
  sail=makeKite(key,beams,{proof,detail:true,lesson:true})
  root.add(sail.root)
  // Tie the bridle at the flying field. Leave the picture unobstructed here.
  sail.cords.visible=false
  const h=(key==='shield'?.416:key==='ray'?.443:.399)
  // The two attachment pins meet the outer paper at its midline.
  const tabs=new Kit()
  for(const j of [-1,1]){
   const y=j*h
   const z=-.024+j*.008
   tabs.strand([[0,.503*j,0],[0,.466*j,z*.6],[0,y,z]],.0043,0xd98a34,7,4,1)
   tabs.bulb(0,y,z+.01,.013,.015,.034,0xe99a28,8,5,3)
  }
  sail.root.add(tabs.mesh(beams,'종이를 잡아 주는 핀'))
  back=false;rot=-.124;turn=0;present=0;progress=0
  nextTime=0;last=-1;busy=false;onBench=false
  hook.visible=false;root.visible=true
 }
 function flip(){
  if(!sail||onBench)return
  back=!back
  const to=back?PI:0
  rot=to+Math.atan2(sin(rot-to),cos(rot-to))
  turn=to
  return back
 }
 function rotate(angle,end=false){
  if(!sail||onBench)return
  if(!end){
   rot=angle;turn=angle
  }else{
   turn=Math.round(angle/PI)*PI
   back=!!(Math.abs(Math.round(angle/PI))%2)
   const r=turn-(back?PI:0);rot-=r;turn-=r
  }
  return back
 }
 function build(){
  onBench=true;present=0;progress=0;back=true;busy=false
  turn=PI
  rot=Math.atan2(sin(rot),cos(rot))
  if(rot<0)rot+=2*PI
  last=-1
  sail.cords.visible=false
  for(const {mesh} of sail.sparRows)mesh.visible=false
  dots=trail(sail.root,sail.sparRows[0])
  nextTime=elapsed+.405
 }
 function attach(){
  if(!onBench||busy||!sail||present===sail.sparRows.length)return false
  clearDots()
  busy=true;last=present++;progress=0
  const rod=sail.sparRows[last]
  rod.mesh.visible=true
  return true
 }
 function advance(dt,t,cam,rm,rect){
  frame(cam,work,rect)
  const f=rm?1:1.-exp(-dt*9.26)
  elapsed+=dt
  rot+=f*(turn-rot)
  if(abs(rot-turn)<.00062)rot=turn
  const moving=busy&&present>0
  if(moving){
   progress=rm?1:min(1,progress+dt*3.21)
   const rod=sail.sparRows[last]
   const inv=1.-ease(0,1,progress)
   rod.mesh.position.set(-.065*inv,.111*inv,-.187*inv)
   rod.mesh.rotation.z=inv*.255
   if(progress>=1){
    busy=false
    if(present===sail.sparRows.length){
     onBench=false;back=false;turn=0
     sail.cords.visible=false
    }else dots=trail(sail.root,sail.sparRows[present])
   }
  }
  if(dots){
   dots.visible=elapsed>=nextTime-.22||rm
   dots.material.color.setScalar(!rm ? .933+.067*sin(t*6.447):1)
  }
  sail.root.rotation.set(0,rot,0)
  root.updateWorldMatrix(true,true)
  return !onBench&&last!==-1
 }
 function guides(cam){
  if(!dots||busy||!sail||!cam||abs(rot-PI)>.225)return null
  const active=sail.sparRows[present]
  const coords=t=>{
   m.fromArray(active.trace(t)).applyMatrix4(sail.root.matrixWorld).project(cam)
   return [(m.x+1)*innerWidth*.5,(1.-m.y)*innerHeight*.5]
  }
  return [coords(0),coords(1)]
 }
 function trace(u,v,cam){
  const list=guides(cam)
  if(!list)return false
  const [a,b]=list,x=b[0]-a[0],y=b[1]-a[1]
  const p=u*innerWidth-a[0],q=v*innerHeight-a[1]
  const t=sat((p*x+q*y)/max(.01,x*x+y*y))
  if(hypot(p-x*t,q-y*t)>=max(39,min(innerHeight,innerWidth)*.099))return false
  const n=Math.round(25*t)
  const {userData:d,geometry:g}=dots
  const colors=g.attributes.color
  if(d.from===undefined){d.from=n;d.to=n}
  d.from=min(n,d.from);d.to=max(n,d.to)
  const lo=d.spots[max(0,d.from-1)],hi=d.spots[min(25,d.to+1)+1]
  for(let i=lo;i<hi;i++)colors.setXYZ(i,.235,.989,.671)
  colors.needsUpdate=true
  return true
 }
 function cancelTrace(){
  if(!dots||dots.userData.from===undefined)return
  const attr=dots.geometry.attributes.color
  attr.array.set(dots.userData.original);attr.needsUpdate=true
  delete dots.userData.from
 }
 function draw(renderer,cam){focus.render(renderer,walk.scene,cam,1.624,.72)}
 return {select,flip,rotate,build,attach,advance,match:trace,cancelTrace,guides,draw,close,root,discardSurfaces:focus.release,
  get angle(){return rot},get back(){return back},get busy(){return busy},
  get count(){return present},get max(){return sail?.sparRows.length||0},get sail(){return sail}}
}
