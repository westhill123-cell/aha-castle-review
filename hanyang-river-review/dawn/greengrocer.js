import * as T from '../lib/three.module.js'
import {Kit,TAU,ease,rng,wash} from './atelier.js'
import {species,noun} from './leaf-print.js'
import {marketPaint} from './pigment.js'
import {crop} from './crops.js'

const {cos,PI}=Math
// Oval split-bamboo trays. The handle bindings follow the outer hoop.
// The base is solid and shadowed, with a rim you can see from above.
export function tray(g,seed,handle=false){
 const r=rng(seed)
 const wood=wash(0xb86c34,0xd48c42,.216+.43*r())
 const high=g.lod>0,n=high?40:19
 const lip=0xf5be6c
 g.lathe(n,high?5:3,7,v=>[.221+.101*Math.pow(v,.57),.015+.14*v,wood,.583+v*.42])
 g.lathe(n,4,7,v=>[.199+.113*(1-v*v),.153-.129*v,0xa25729,.682-.373*v])
 g.lathe(20,1,0,v=>[.222*(1-v)+.00012,.019+.004*v,0x90451d,.411+.213*v])
 g.lathe(19,3,7,v=>[.271*(1.-v)+.00021,.084+.033*v,0x9c5c28,.462+.117*v],(a,v)=>1+.024*cos(6*a+v))
 g.hoop(0,.153,0,.316,.316,high?.014:.016,lip,n,high?7:4,8)
 g.hoop(0,.018,0,.222,.222,.014,0xb06430,n,5,8)
 if(high){
  g.hoop(0,.13,0,.307,.307,.0068,0x9d5025,n,5,8,.0023,17)
  g.hoop(0,.075,0,.286,.286,.0052,0xe9a75a,n,4,8)
  for(let j=0;j<12;j++){
   const a=j*TAU/12
   g.at([0,0,0],[0,a],1,()=>{
    for(const x of [-.007,.007])g.strand([[x,.108,.288],[x,.138,.325],[x,.155,.333],[x,.168,.316],[x,.15,.299],[x,.12,.28]],
     .0055,j%3===1?0xb0612e:0xf4bb61,4,6,8)
   })
  }
 }
 if(handle)for(const d of [-1,1]){
  g.at([0,0,0],[0,d*1.507],1,()=>{
   const p=[[-.115,.142,.288],[-.074,.237,.34],[.006,.256,.354],[.088,.22,.331],[.112,.142,.298]]
   g.strand(p,.014,lip,high?7:4,high?15:7,8)
  })
 }
}

// Offset, pitch, yaw and roll for individual fruit. The taller items are
// kept at the edges so the seller's hands remain in view while he greets us.
const arrange={
 eggplant:[
  [-.145,.104,-.121,-.12,-.74,.43,.916],
  [.032,.137,-.163,-.235,.34,.13,.974],
  [.169,.099,-.051,-.143,1.41,-.22,1.074],
  [-.157,.083,.093,.362,-.13,.28,1.027],
  [.036,.071,.174,.42,-1.36,-.06,.969],
  [.151,.057,.076,.212,-.42,-.32,.937],
  [-.012,.117,.015,.023,-.409,.027,1.014]],
 mu:[
  [-.103,.114,-.12,-.37,-.661,.137,.94],
  [.109,.085,-.096,-.14,.119,-.224,.999],
  [-.021,.127,.008,-.068,-1.371,.113,.99],
  [-.168,.062,.069,.305,-.22,.434,.978],
  [.126,.062,.054,.251,.31,-.382,.924],
  [-.026,.056,.17,.34,.01,-.08,.926]],
 baechu:[
  [.008,.076,-.125,-.225,-.1,.028,1.036],
  [-.104,.084,.073,.14,-.613,.236,1.059],
  [.093,.081,.076,.226,.216,-.288,1.072]],
 cucumber:[
  [-.155,.117,-.111,-.164,-.45,.256,1.016],
  [-.019,.107,-.126,-.32,1.47,.132,1.009],
  [.128,.122,-.097,-.06,.84,-.436,1.008],
  [-.179,.054,.044,.241,.553,.448,.964],
  [-.064,.079,.111,.167,-.213,.389,.951],
  [.108,.069,.067,.443,.162,-.3,.918],
  [-.014,.125,-.003,.055,.44,.134,.995],
  [.126,.171,.212,-.06,.003,1.237,.854]]
}
function offer(g,id,seed,floor){
 tray(g,seed,floor)
 const list=arrange[id]
 // Crisp contact at the rim and a tighter shadow where two vegetables meet.
 // Sample a few ellipsoids once here, avoiding another shadow draw per fruit.
 const shapes=[],center=new T.Vector3(),v=new T.Vector3()
 const radius={eggplant:.079,mu:.084,baechu:.102,cucumber:.052}[id]
 for(let i=0;i<list.length;i++){
  const [x,y,z,rx,ry,rz,s]=list[i]
  g.at([x,y,z],[rx,ry,rz],s,()=>{
   const start=g.positions.length
   crop(g,id,i+seed)
   shapes.push({p:new T.Vector3(0,.137,0).applyMatrix4(g.mat),start,end:g.positions.length})
  })
 }
 center.set(0,.134,0).applyMatrix4(g.mat)
 if(g.lod>0)for(const item of shapes){
  for(let j=item.start;j<item.end;j+=3){
   v.fromArray(g.positions,j)
   const dy=v.y-center.y
   let shade=.734+.266*ease(.0,.077,dy)
   for(const around of shapes){
    if(item===around)continue
    const x=around.p.x-v.x,z=around.p.z-v.z,y=(around.p.y-v.y)*.639
    shade*=.788+.212*ease(radius*.861,radius+.065,Math.sqrt(x*x+z*z+y*y))
   }
   g.colors[j]*=shade;g.colors[j+1]*=shade;g.colors[j+2]*=.08+.92*shade
  }
 }
}
// A painted wood-carving which can be recognized from the height of the path.
// No writing and no separate image plane. The carving is also a touch target.
export function radishShop(g){
 const antique=0x88481f,amber=0xe29945,gold=0xffda79
 const jade=0x136650,leaf=0x94cc54,pale=0xffefc9
 const n=g.lod?32:16
 g.at([0,.386,.931],[PI*.5],1,()=>{
  g.lathe(n,5,11,(v,j)=>[
   [.204,.229,.236,.226,.21,.194][j],[-.049,-.032,-.008,.008,.012,.013][j],
   [antique,antique,amber,gold,amber,antique][j]
  ])
  g.lathe(n,1,11,v=>[.2*(1.-v)+.0004,.014+.001*v,jade])
  g.hoop(0,.009,0,.218,.218,.0095,amber,n,5,8)
  g.hoop(0,.015,0,.192,.192,.0045,gold,n,4,12)
 })
 for(const s of [-1,1]){
  for(let i=0;i<4;i++){
   const a=s*(1.01+.37*i)
   g.bulb(.172*Math.sin(a),.386+.172*Math.cos(a),.947,.0072,.0072,.004,gold,7,4,12)
  }
  if(!g.lod)continue
  g.strand([[s*.192,.48,.883],[s*.262,.545,.9],[s*.294,.573,.901],[s*.31,.608,.918]],
    .0085,0xd8974c,5,6,8)
  g.bulb(s*.309,.616,.919,.019,.02,.016,antique,8,6,12)
  g.bulb(s*.31,.616,.932,.014,.014,.007,amber,8,6,12)
 }
 // Carved leaves rise from a pale shoulder and curve back towards the board.
 g.at([0,.389,.953],[0,0,-.198],1,()=>{
  g.lathe(g.lod?21:11,10,12,v=>{
   const radius=.085*Math.pow(Math.sin(v*PI)+.000001,.431)*(.6+.67*v)
   return [radius,v*.178-.116,wash(0xfffbdd,0xb9dd6d,ease(.735,1,v)),1,.028*(v-1),0,radius*.293]
  })
  g.strand([[-.019,-.086,.006],[-.026,-.117,.008],[-.02,-.141,.003],[-.04,-.158,.001]],v=>.011-.01*v,pale,6,7,12)
  for(let i=-1;i<=1;i++)g.at([0,.042,.001],[0,0,-.903*i],1,()=>{
   g.strand([[0,0,0],[0,.026,0],[0,.054,.002]],.0062,leaf,5,3,12)
   g.bulb(0,.06,0,.026,.048,.008,i===0?leaf:0x58ae5a,10,6,12)
   g.bulb(.015,.085,0,.017,.024,.008,i===0?leaf:0x58ae5a,9,5,12)
   g.bulb(-.015,.074,0,.019,.021,.008,i===0?leaf:0x58ae5a,9,5,12)
   if(g.lod)g.strand([[0,.026,.007],[0,.06,.009],[.004,.087,.006]],v=>.0028-.0016*v,pale,4,4,12)
  })
  for(const side of [-1,1]){
   const x=side*.034-.013
   g.bulb(x,-.007,.0215,.0091,.0121,.0056,0x3e2624,9,6,12)
   g.bulb(x-.0016,-.0046,.0269,.00236,.0023,.0017,pale,6,4,12)
   g.bulb(side*.055-.017,-.026,.017,.011,.0064,.0035,0xf88d62,9,5,12)
  }
  g.strand([[-.03,-.022,.024],[-.021,-.028,.024],[-.012,-.029,.024],[-.003,-.022,.024]],.0028,0x6b341b,5,6,12)
 })
}

// Indexed meshes in millimetre-scale local coordinates. One material and one
// batch for the entire counter. Picking reads the visible, current LOD only.
// Interleave the two silhouettes in the middle distance. The complementary
// masks retain depth writes and stable shadow coverage without blending twice.
// No time-dependent noise and no material swap in the close view.
const interleave=`
uniform float detailShare;
uniform float finePass;
float step2(vec2 p){
 vec2 q=mod(p,2.);
 return 2.*q.x + 3.*q.y - 4.*q.x*q.y;
}
float threshold8(vec2 p){
 return (16.*step2(p)+4.*step2(floor(p*.5))+step2(floor(p*.25))+.5)/64.;
}
`
function graded(mat,level,weight){
 const prepare=mat.onBeforeCompile
 mat.onBeforeCompile=shader=>{
  prepare.call(mat,shader)
  shader.uniforms.detailShare=weight
  shader.uniforms.finePass={value:level}
  shader.fragmentShader=interleave+shader.fragmentShader.replace('#include <clipping_planes_fragment>',
    `#include <clipping_planes_fragment>
     if(detailShare>0.&&detailShare<1.){
       bool nearPixel=threshold8(floor(gl_FragCoord.xy))<detailShare;
       if(nearPixel!=(finePass>.5))discard;
     }`)
 }
 const tag=mat.isMeshDepthMaterial?'depth':'paint'
 mat.customProgramCacheKey=()=>'Dawn.grocer.transition.'+tag
 return mat
}
export function grocer(scene){
 const stand=new T.Group()
 stand.name='나물전 · 텃밭에서 온 네 채소'
 stand.position.set(-5.365,0,16);stand.rotation.y=PI*.5
 scene.add(stand)
 const weight={value:1}
 function display(lod){
  const g=new Kit(lod),index=[]
  for(let i=0;i<5;i++){
   const floor=i===4
   const id=floor?'baechu':species[i]
   const xyz=floor?[1.141,.004,.995]:[(i-1.5)*.679,.748,.57]
   g.at(xyz,[0,floor?-.256:0],floor?.937:.991,()=>offer(g,id,561+i*91,floor))
   index.push([g.tri.length/3,id])
  }
  radishShop(g)
  index.push([g.tri.length/3,'mu'])
  const paint=graded(marketPaint(),lod,weight)
  const obj=g.mesh(paint,lod?'무, 배추, 가지와 오이':'채소 바구니')
  obj.customDepthMaterial=graded(new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,side:T.DoubleSide}),lod,weight)
  stand.add(obj)
  return {obj,index}
 }
 const low=display(0),high=display(1)
 const from=new T.Vector3(-4.747,1.173,16)
 let current=high
 low.obj.visible=false
 function tick(cam){
  const d=from.distanceTo(cam.position)
  const cut=ease(13.01,8.11,d)
  weight.value=cut
  high.obj.visible=cut>0
  low.obj.visible=cut<1
  current=cut>=.5?high:low
 }
 function pick(ray){
  if(from.distanceToSquared(ray.ray.origin)>144)return null
  let target=current,hit=ray.intersectObject(current.obj,false)[0]
  if(!hit&&low.obj.visible&&high.obj.visible){
   target=current===high?low:high
   hit=ray.intersectObject(target.obj,false)[0]
  }
  if(!hit||hit.distance>9.8)return null
  const id=target.index.find(([end])=>hit.faceIndex<end)[1]
  return {id,label:noun[id],dist:hit.distance}
 }
 return {tick,pick}
}
