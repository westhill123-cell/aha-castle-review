// Cabbage white life stages are different models with their own scales.
// A leaf is the point of reference. The small egg gets an extra close-up.
import * as T from '../lib/three.module.js'
import {Kit,TAU,wash,blend,rng,ease} from './atelier.js'
import {feedX,feedY,leafZ} from './rib.js'
const {PI,sin,cos,pow,atan2,abs,max,min}=Math
const matte=()=>new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.748})
function profile(k,v){
 const x=v*(k.length-1),i=min(k.length-2,Math.floor(x)),t=x-i
 return blend(k[i],k[i+1],t)
}
export function littleEgg(){
 const g=new Kit(2)
 const h=.194
 const r=[.036,.047,.051,.049,.044,.038,.033,.029,.024,.016,.001]
 const color=v=>wash(0xf1ab26,0xfffbd7,ease(0,.95,v))
 function at(a,v){
  const w=profile(r,v)+.0017*cos(13*a)+.00078*sin(TAU*29*v)
  return [w*sin(a),h*v,w*cos(a)]
 }
 g.patch(78,72,0,(u,v)=>{
  const p=at(u*TAU,v)
  return [...p,color(v),.874+.088*cos(13*TAU*u)+.029*sin(19*TAU*v)]
 },true)
 for(let j=0;j<13;j++){
  const path=[]
  for(let k=0;k<=10;k++)path.push(at(j*TAU/13,k*.0994))
  g.strand(path,v=>.00194*(1-.629*v),0xffeeaf,6,13)
 }
 g.bulb(0,.005,0,.042,.009,.044,0xf5db87,30,8)
 const o=g.mesh(new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.328,emissive:0x493009,emissiveIntensity:.49}),'세로줄이 있는 알')
 return o
}
export function crawling(){
 const group=new T.Group(),mat=matte()
 const r=rng(1379),segments=[]
 // A small dark marking on each side of the head, then three thoracic
 // segments and the softer abdominal segments with fleshy prolegs.
 for(let j=0;j<14;j++){
  const a=new Kit(2)
  const R=.0286*(j===0?.879:j===13?.724:j===1||j===12?.916:1.)
  const d=j===0?.029:.0227
  const tint=j===0?0x81962b:j%2?0x82bd34:0x73ad32
  const round=(v)=>pow(max(.00001,sin(v*PI)),.578)
  if(j===0){
   a.bulb(0,0,0,d,R,R,tint,22,16)
   a.bulb(.008,.006,.004,.019,.016,.019,0x829d31,16,10)
   for(const s of [-1,1]){
    for(let i=0;i<5;i++){
     const angle=i*.673
     a.bulb(.015+cos(angle)*.0056,s*.019,.005+sin(angle)*.0052,
       .0023,.0019,.0021,0x27331c,7,5)
    }
    a.strand([[.017,s*.009,-.009],[.022,s*.006,-.012],[.027,s*.002,-.016]],.004,0x63451d,6,5)
   }
  }else{
   a.patch(36,14,0,(u,v)=>{
    const b=u*TAU,w=R*round(v)*(.962+.038*sin(6*PI*v))
    const line=pow(max(0,cos(b)),92)
    const stripe=pow(max(0,cos(4*b)),27)
    const dye=wash(tint,0xedd942,line*.976+stripe*.187)
    return [(v*2-1)*d,-sin(b)*w,w*cos(b),dye,.73+.232*round(v)+.034*cos(26*v)]
   },true)
   for(let s of [-1,1]){
    a.bulb(.001,s*R*.936,.003,.0065,.0022,.0034,0xd3d94b,8,4)
    a.bulb(-.002,s*R*.946,.006,.0022,.0016,.0025,0x535929,7,5)
    if(j<=3){
     a.strand([[.003,s*R*.58,-.004],[.008,s*R*.939,-.019],[.005,s*R*1.104,-.026],
      [.014,s*R*.897,-.033]],v=>.006-.0044*v,0x688025,6,9)
    }else if((j>=6&&j<=9)||j===13){
     a.bulb(0,s*.012,-.021,.009,.01,j===13?.01:.013,0x9ac536,9,6)
     a.bulb(0,s*.014,-.032,.0071,.0084,.0032,0xb0a839,8,4)
    }
   }
  }
  // Numerous short pale hairs give the larva its soft outline.
  for(let i=0;i<66;i++){
   const b=PI*(r()*1.253-.623)
   const f=r()-.5,y=sin(b),z=cos(b)
   const w=R*(.859+.13*cos(f*PI)),x=d*f*1.178
   const h=.0023+.0035*r()
   a.strand([[x,y*w*.92,z*w*.92],[x-h*.256,y*w,z*w],[x-.0015,y*(w+h),z*(w+h)]],
    v=>.000467*(1-v*.891),0xd9e396,3,2)
  }
  const o=a.mesh(mat,j?'애벌레의 마디':'애벌레의 머리')
  segments.push(o)
  group.add(o)
 }
 function draw(f,t,still){
  const index=min(2,Math.floor(f))
  const a=index===0?.014:feedX[index-1]
  const b=feedX[index]
  const reach=ease(.028,.629,f-index)
  const lead=blend(a,b,reach)
  const bite=!still&&f-index>.559&&f<3
  const advance=sin(PI*reach)
  for(let i=0;i<segments.length;i++){
   const phase=f*PI*3.917-.607*i
   const s=segments[i]
   const x=lead-.027*i-.0047*advance*sin(phase)+(bite&&i===0?.0036*sin(t*27):0)
   // Carry the body below each new bite so the gap is already visible
   // while the next bite is being taken.
   const y=feedY(x)+.00388*sin(phase)*advance-.062*ease(0,3.7,i)
   const z=leafZ(x,y)+.0314+.0038*cos(phase)*advance
   s.position.set(x,y,z+(i===0?.003*sin(t*3.11):0))
   const slope=atan2(feedY(x+.003)-feedY(x),.003)+(i>0&&i<4?.361:0)
   const pitch=atan2(leafZ(x,y)-leafZ(x+.009,y+.009*sin(slope)),.009)
   s.rotation.set(0,pitch,slope+(i===0&&bite?.087*sin(t*19.31):0),'ZXY')
  }
 }
 return {group,draw}
}
export function sleeping(){
 // Tail at -Y, head horn at the top of an angular thorax. A fine
 // girdle spans from one side of the leaf to the other.
 const g=new Kit(2),r=rng(425)
 const w=[.005,.022,.032,.039,.039,.032,.034,.055,.062,.051,.051,.037,.03,.016,.009,.001]
 const z=[.005,.012,.017,.018,.018,.026,.028,.037,.043,.041,.036,.031,.021,.016,.007,.002]
 function point(v,a){
  const p=profile(w,v),q=profile(z,v)
  const ridge=pow(max(0,cos(a*5+.25)),3)*.0019
  const x=(p+ridge)*sin(a),height=(q+ridge)*cos(a)
  return [x,.322*v-.161,height+.014+v*.046]
 }
 g.patch(45,70,0,(u,v)=>{
  const a=u*TAU
  const crease=sin(v*TAU*12.54)*(.5-v)*ease(.54,.456,v)
  const ink=.732+.181*cos(5*a+.25)+.233*sin(a+1.09)+.236*crease
  const [x,y,z]=point(v,a)
  const fleck=.85+.18*r()
  return [x*(1-.094*crease),y,z,wash(0x9cb96a,0x75984a,ease(.23,.91,v)),ink*fleck]
 },true)
 for(let s of [-1,1]){
  const trace=[]
  for(let k=0;k<=18;k++){
   const u=k/18
   trace.push(point(.248+.482*u,s*(.375+.452*sin(u*PI))))
  }
  g.strand(trace,v=>.0029-.0019*v,0xd6ba54,6,21)
  for(let j=0;j<109;j++){
   const v=r()*.84+.04
   const [x,y,z]=point(v,s*(.137+1.22*r()))
   const q=.000671+.00159*r()
   g.bulb(x,y,z,q,q*(.89+r()),q,r()>.69?0xeeeb97:0x574628,5,3)
  }
 }
 let spine=[]
 for(let j=0;j<=18;j++)spine.push(point(j/18,0))
 g.strand(spine,v=>.00109+.00166*sin(v*PI),0xd3d75e,6,24)
 g.bulb(0,-.16,.012,.021,.009,.009,0xf3f4ca,11,5)
 const band=[]
 for(let j=0;j<=27;j++){
  const a=(j/27-.5)*PI*.956
  const [x,y,z]=point(.617+.042*(j/27-.5),a)
  band.push([1.054*x,y,z+.006*cos(a)])
 }
 band.unshift([-.146,.026,-.047],[-.109,.03,.013],[-.077,.034,.05])
 band.push([.079,.047,.042],[.109,.061,.003],[.139,.076,-.051])
 g.strand(band,.00155,0xffefad,6,46)
 return g.mesh(matte(),'번데기와 가느다란 실')
}
