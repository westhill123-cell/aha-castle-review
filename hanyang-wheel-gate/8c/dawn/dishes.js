// A small tabletop model in the garden. The dial is fixed. Its needle,
// beam, pan hooks, dishes and produce occupy separate coordinate frames.
import * as T from '../lib/three.module.js'
import {Kit,TAU,blend,rng,wash,ease} from './atelier.js'
import {post,block,W} from './cedar.js'
import {spindle,radius,suspension} from './arms.js'
import {marketPaint} from './pigment.js'
import {crop} from './crops.js'
const {cos,sin,PI,abs,pow,max,min}=Math
const gold=0xf3b540,brown=0x803618,shadow=0x64301d,teal=0x13766e,rust=0x9f3423
const tone=[0x197797,0xd7522c]
const lacquer=[0x245878,0x9a3722]
const cx=-2.609,cz=.083
export const placesForFood=Object.freeze([{x:0,z:.112},{x:-.176,z:-.047},{x:.176,z:-.047}])
export const scalePose={eye:[cx,1.385,cz+2.874],at:[cx,.863,cz],height:1.564,width:2.297}

function pin(g,x,y,z,r,deep,ink=gold,material=W.gilt){
 g.at([x,y,z],[PI/2,0,0],1,()=>{
  g.lathe(24,5,material,(v,j)=>[
   r*[.876,.963,1,.957,.841,.00021][j],deep*[0,.18,.61,.878,.98,1][j],
   ink,[.64,.855,1.,1.063,1.033,.924][j]])
 })
}
function band(g,x,y,z,w,d,c){
 g.at([x,y,z],[],1,()=>g.lathe(20,5,W.gilt,(v,j)=>[
  w*[.91,.98,1,1,.98,.91][j],d*v,c,.767+.283*v]))
}
function sunBeam(g){
 block(g,0,0,0,radius*2+.023,.076,.079,0x134c4c,W.jade,.008)
 for(let s of [-1,1]){
  const side=s>0?1:0
  g.at([s*.39,0,0],[0,0,0],1,()=>{
   block(g,0,0,.043,.472,.046,.013,tone[side],W.jade,.004)
   for(let i of [-1,1])block(g,0,.032*i,.048,.517,.009,.011,gold,W.gilt,.003)
   for(let i=0;i<6;i++){
    let x=(i-2.5)*.0771
    g.at([x,.0,.053],[0,0,PI*.25],1,()=>{
     block(g,0,0,0,.025,.025,.008,i%2?0xffcf73:0xffebba,W.gilt,.002)
    })
   }
  })
  for(let d of [.135,.619]){
   block(g,s*d,0,0,.026,.092,.096,brown,W.cedar,.008)
   for(let u of [-1,1])block(g,s*d+.012*u,0,.016,.007,.097,.078,gold,W.gilt,.002)
  }
  pin(g,s*radius,0,-.062,.057,.121,0x86401e,W.cedar)
  pin(g,s*radius,0,.052,.041,.019,gold)
  pin(g,s*radius,0,.069,.019,.014,0x563220,W.iron)
  g.bulb(s*(radius+.06),0,0,.031,.026,.027,0xdf9e32,12,7,W.gilt)
 }
 // A brass sight rises from the axle. It points to the lower side.
 g.at([0,0,.096],[],1,()=>{
  g.patch(2,11,W.coral,(u,v)=>[(u*2-1)*(.006+.017*(1-v)),v*.272,
    .016*(1.-abs(u*2-1)),0xd34623,1.-.24*abs(.5-u)])
  g.at([0,.263,.012],[0,0,.7854],1,()=>{
   block(g,0,0,0,.044,.044,.013,0xffea9f,W.gilt,.006)
   block(g,0,0,.01,.029,.029,.009,0xbb260e,W.coral,.003)
  })
 })
 pin(g,0,0,-.142,.116,.276,0x632c17,W.cedar)
 pin(g,0,0,.139,.102,.032,gold)
 pin(g,0,0,.166,.081,.017,0x145d52,W.jade)
 pin(g,0,0,.179,.058,.019,0xffbe38,W.gilt)
 for(let i=0;i<8;i++){
  const a=TAU*i/8
  g.bulb(.071*sin(a),.071*cos(a),.185,.005,.006,.005,0xffedaf,7,4,W.gilt)
 }
}
function plinth(g){
 // Four boards, mortised legs and brass corner caps.
 for(let j=0;j<5;j++){
  let z=(j-2)*.188
  block(g,0,.177,z,2.407,.074,.185,j%2?0x9c4b22:0xab5228,W.cedar,.007)
  for(let s of [-1,1]){
   block(g,s*1.191,.181,z,.036,.076,.187,0x4b3225,W.iron,.004)
   g.bulb(s*1.19,.219,z,.011,.0046,.011,gold,8,4,W.gilt)
  }
 }
 for(let x of [-1,1])for(let z of [-1,1]){
  block(g,x*1.027,.055,z*.328,.125,.194,.123,0x6b301d,W.cedar,.011)
  block(g,x*1.027,.106,z*.328,.147,.036,.142,0xd29031,W.gilt,.006)
 }
 block(g,0,.133,.405,2.219,.096,.073,0x7f2918,W.coral,.008)
 for(let j=0;j<27;j++){
  pin(g,(j-13)*.081,.139,.442,.011,.006,gold)
 }
 // Weighted foot, dark upright and chiseled collars.
 block(g,0,.259,0,.55,.094,.427,0x503027,W.cedar,.017)
 block(g,0,.323,0,.422,.037,.338,0xe4a343,W.gilt,.009)
 g.lathe(52,11,W.jade,(v,j)=>[
  [.195,.202,.183,.156,.131,.119,.11,.101,.097,.096,.083,.079][j],
  .334+.016*j,0x23685f,.891+.162*cos(v*TAU),0,-.032])
 post(g,0,.394,-.113,.088,.799,0x82331a,W.coral,16)
 for(let h of [.521,.552,.947,.987,1.103])band(g,0,h,-.113,.096,.022,gold)
 block(g,0,.754,-.024,.062,.333,.018,0x582315,W.cedar,.007)
 for(let j=0;j<3;j++){
  g.at([0,.641+j*.109,-.013],[0,0,PI*.25],1,()=>{
   block(g,0,0,0,.043,.043,.008,0xffd364,W.gilt,.004)
   pin(g,0,0,.004,.008,.01,0x47614d,W.jade)
  })
 }
 // Graduated fan in front of the center post.
 g.at([0,spindle,-.126],[0,0,0],1,()=>{
  for(let j=0;j<3;j++){
   g.patch(26,1,j===1?W.hanji:W.gilt,(u,v)=>{
    const a=.984*(u-.5),r=[.082,.182,.282][j]+v*[.105,.103,.018][j]
    return [sin(a)*r,cos(a)*r,-j*.002,[teal,0xffeda8,0xe69d26][j],.89+.11*cos(13*u)]
   })
  }
  for(let k=-6;k<=6;k++){
   const a=k*.0731
   g.at([0,0,.011],[0,0,-a],1,()=>{
    block(g,0,.252,0,k===0?.015:.007,k%2?.027:.046,.01,k===0?rust:0x653718,W.cedar,.002)
   })
  }
  for(let s of [-1,1]){
   g.strand([[.008*s,.059,-.007],[.071*s,.147,.001],[.142*s,.268,-.003]],.011,gold,9,11,W.gilt)
   g.bulb(.142*s,.268,0,.017,.018,.015,gold,11,7,W.gilt)
  }
 })
}
function tray(g,j){
 // Hand-shaped brass pan. Its floor is at y = 0, with a small outer lip.
 g.lathe(56,14,W.gilt,(v,i)=>{
  const R=[.001,.143,.244,.294,.313,.322,.328,.328,.321,.305,.285,.244,.196,.152,.00001][i]
  const Y=[-.043,-.048,-.035,-.009,.018,.048,.053,.061,.067,.062,.035,.015,.007,.001,.001][i]
  return [R,Y,0xd3963e,.651+.264*sin(v*PI)]
 })
 g.hoop(0,.063,0,.32,.32,.009,0xffda6a,52,7,W.gilt)
 g.hoop(0,-.016,0,.278,.278,.009,0x99451a,52,6,W.cedar)
 g.lathe(53,3,W.jade,v=>[.314+.009*v,.014+.033*v,tone[j],1.084])
 for(let a=0;a<24;a++){
  const t=TAU*a/24
  g.bulb(.32*sin(t),.031,.32*cos(t),.008,.008,.008,0xffe298,7,4,W.gilt)
 }
 // Three fixed reed-lined cradles. A cucumber and a radish can lean
 // against the rim instead of appearing to stand on their tips.
 for(let i=0;i<3;i++){
  const {x,z}=placesForFood[i]
  g.at([x,0,z],[],1,()=>{
   g.lathe(29,9,W.cedar,(v,k)=>[
    [.032,.064,.074,.082,.087,.084,.074,.06,.048,.00001][k],
    [-.002,.012,.027,.051,.066,.074,.069,.049,.032,.031][k],
    0x9a5527,.797+.157*sin(TAU*v)])
   for(let k=0;k<3;k++){
    const r=.074+k*.004
    g.hoop(0,.034+.014*k,0,r,r,.0064,k===1?0xad6238:0xe4a451,29,5,W.cedar,.0018,13)
   }
   g.hoop(0,.071,0,.082,.082,.0064,0xffcc71,28,6,W.gilt)
   for(let j=0;j<10;j++){
    const a=j*TAU/10
    g.at([0,0,0],[0,a],1,()=>{
     g.strand([[0,.029,.073],[0,.066,.089],[0,.079,.081],[0,.064,.067]],
      .0041,0xf6c063,4,5,W.cedar)
    })
   }
  })
 }
 // An open arch lets a small hand see and reach everything on the plate.
 for(const s of [-1,1]){
  const x=.321*s
  const path=[[x,.053,0],[x+.009*s,.213,-.028],[.292*s,.392,-.039],
   [.199*s,.479,-.022],[.066*s,.537,-.006],[.016*s,.555,0]]
  g.strand(path,v=>.009+.005*pow(abs(2*v-1),7),0x71421f,8,27,W.iron)
  g.strand(path.map(([a,b,c])=>[a-.0031*s,b,c+.008]),.0037,0xffdd7c,6,27,W.gilt)
  g.bulb(x,.057,.007,.027,.028,.023,0x96431e,12,6,W.cedar)
  pin(g,x,.057,.019,.013,.012,gold)
  band(g,x,.083,-.008,.018,.033,0xffc551)
 }
 g.at([0,.558,.006],[PI/2,0,0],1,()=>g.hoop(0,0,0,.025,.025,.0077,0xdda641,24,7,W.gilt))
 g.strand([[0,.575,.005],[0,.591,.002],[0,suspension,.001]],.011,0xaa6030,8,6,W.gilt)
 g.at([0,.017,.324],[],1,()=>{
  pin(g,0,0,0,.047,.016,gold)
  pin(g,0,0,.011,.039,.013,lacquer[j],W.jade)
  g.at([0,0,.025],[0,0,.7854],1,()=>block(g,0,0,0,.022,.022,.005,0xffe678,W.gilt,.003))
 })
}
function emblem(){
 const g=new Kit(2)
 g.bulb(0,0,0,.113,.113,.023,0xffb41f,36,12)
 for(let i=0;i<12;i++){
  const a=TAU*i/12
  g.at([0,0,0],[0,0,a],1,()=>{
   g.bulb(.0,.142,-.016,.017,.038,.008,i%2?0xffce31:0xffee83,10,6)
  })
 }
 for(let s of [-1,1]){
  g.strand([[s*.023,.013,.025],[s*.042,.031,.024],[s*.059,.013,.023]],.0049,0x703421,6,9)
  g.bulb(s*.068,-.019,.021,.018,.012,.006,0xf35d32,10,5)
 }
 g.strand([[-.026,-.011,.025],[0,-.039,.026],[.026,-.011,.025]],.005,0x6e3421,7,13)
 return g.mesh(new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}),'나란해진 저울의 해',false)
}
function paperStars(){
 const group=new T.Group()
 const r=rng(88541),geo=new T.OctahedronGeometry(1),pieces=[]
 const inks=[0xffd96e,0xffad4e,0xfffaca,0x6fd5b8,0xff925c].map(color=>new T.MeshBasicMaterial({color}))
 for(let i=0;i<16;i++){
  const angle=i*TAU/16,d=.32+r()*.34
  const obj=new T.Mesh(geo,inks[i%5])
  const w=.014+.005*r(),speed=.781+.442*r()
  group.add(obj)
  pieces.push({obj,w,speed,vx:d*cos(angle),vy:.27+.27*sin(angle),z:r()*.19+.138})
 }
 function at(t){
  group.visible=t>=0&&t<1.39
  if(!group.visible)return
  for(let p of pieces){
   const u=t*p.speed
   const size=p.w*ease(.0,.138,u)*(1.-ease(.36,1.061,u))
   p.obj.visible=size>.0002
   p.obj.scale.set(size,1.51*size,.289*size)
   p.obj.position.set(p.vx*(.17+u*1.29),spindle+u*(2.316*p.vy-u*1.61),p.z)
   p.obj.rotation.set(u*6,p.vx+u*4.,u*4+p.vy)
  }
 }
 return {group,at}
}
function produceStock(){
 const ready=new Map(),m=marketPaint()
 m.userData.wet.value=.416
 const sizes={mu:.842,baechu:.778,cucumber:.86,eggplant:.883}
 function make(kind){
  const g=new Kit(2)
  crop(g,kind,184,'basket')
  const o=g.mesh(m,'양팔저울의 '+kind)
  const b=o.geometry.boundingBox,top=b.max.y,base=kind==='mu'?-.019:b.min.y
  const spot=new T.Vector3((b.max.x+b.min.x)*.5,base,(b.min.z+b.max.z)*.5)
  if(kind==='mu'){spot.x=.021;spot.z=0}
  // Center the supporting end on the inside of the plate.
  const unit=new T.Group()
  o.position.copy(spot).multiplyScalar(-sizes[kind])
  o.scale.setScalar(sizes[kind])
  unit.add(o)
  unit.userData.height=(top-base)*sizes[kind]
  ready.set(kind,unit)
 }
 return id=>{
  if(!ready.has(id))make(id)
  return ready.get(id).clone()
 }
}
export function dressing(env){
 const rack=new T.Group()
 rack.position.set(cx,0,cz);rack.name='뒤뜰 양팔저울'
 const stand=new Kit(1)
 plinth(stand)
 const post=stand.mesh(env.beams,'작은 저울상')
 rack.add(post)
 const support=new Kit(1)
 sunBeam(support)
 const bar=support.mesh(env.beams,'양팔과 바늘')
 bar.position.y=spindle
 rack.add(bar)
 const pans=tone.map((color,i)=>{
  const holder=new T.Group(),g=new Kit(1)
  tray(g,i)
  const body=g.mesh(env.beams,i?'오른쪽 접시':'왼쪽 접시')
  holder.add(body)
  const hot=new T.Mesh(new T.TorusGeometry(.317,.0081,8,64),
   new T.MeshBasicMaterial({color:0xfffbc1,transparent:true,opacity:.792,depthWrite:false}))
  hot.position.y=.073;hot.rotation.x=-PI*.5
  holder.add(hot)
  rack.add(holder)
  return {holder,body,hot}
 })
 const smile=emblem()
 smile.position.set(0,spindle,.216)
 const stars=paperStars()
 rack.add(smile,stars.group)
 env.scene.add(rack)
 function pose(toy,hover=-1,success=0,age=-1,still=false){
  bar.rotation.z=toy.angle
  for(let i=0;i<2;i++){
   const p=toy.pan(i),{holder,hot}=pans[i]
   holder.position.set(p.x,p.y,0)
   holder.rotation.z=p.roll
   hot.visible=hover===i||success>.5
   if(hot.visible)hot.material.opacity=still?.853:.789+.137*cos(8.*age)
  }
  smile.visible=success>.017
  if(smile.visible){
   smile.scale.setScalar(success*(still?1:1+.082*sin(age*8.)*ease(.81,.19,age)))
   smile.rotation.z=still?0:.117*sin(age*4.8)
  }
  stars.at(still?-1:age)
  rack.updateMatrixWorld()
 }
 return {rack,bar,pans,post,pose,stock:produceStock(),smile}
}
