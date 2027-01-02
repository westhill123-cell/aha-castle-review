// Printing bench. In reach of the page are three little ceramic dishes,
// an inkstone and a cloth-covered print pad. Shadows follow the lifted edge.
import * as T from '../lib/three.module.js'
import {Kit,TAU,ease,rng} from './atelier.js'
import {W,block,post,joinery} from './cedar.js'
import {woodblock,account,inkstone,brushes} from './station.js'
import {paints} from './traces.js'
import {edge} from './relief.js'

const {sin,cos,PI,min,max,atan2}=Math
const floor=-.085
const gold=0xf4c461,dye=0x872c15,teak=0x773314,deep=0x281b20
const silk=0x134c4d,coral=0xc63222,melon=0x78c1b1
const wells=[[-.529,-.154],[-.532,.027],[-.535,.204]]
function floret(g,x,y,z,r,color,turn=0){
 for(let i=0;i<5;i++)g.at([x,y,z],[0,turn+i*TAU/5],r,()=>{
  g.bulb(0,0,.58,.331,.023,.457,color,10,5,W.hanji)
  g.bulb(0,.024,.261,.057,.011,.175,gold,6,4)
 })
 g.bulb(x,y+r*.043,z,r*.217,r*.09,r*.217,gold,12,5,W.gilt)
}
function board(g,r){
 for(let j=-12;j<=12;j++){
  block(g,0,floor-.073-.018,j*.181,9,.099,.180,j%2===0?0x91411f:0x964623,W.cedar,.001)
  for(let i=-25;i<=25;i++){
   const x=.053*i+r()*.069,z=j*.181+r()*.162-.081
   const length=r()*.721+.089
   g.patch(8,1,W.cedar,(u,v)=>[x+length*u,floor-.041+sin(j+i)*.00018,z+.003*sin(12*x+u*9.45)+.0021*(v-.5),i%3?0x874120:0x793517],false,true)
  }
 }
 // A long cloth in the colour of the owner's jacket, cut in stitched bands.
 const height=floor-.036
 block(g,0,height,0,1.913,.006,.935,silk,W.hanji)
 for(let s of [-1,1]){
  let z=.459*s
  for(let [dz,w,c] of [[.003,.005,gold],[-.024,.032,0x176362],[-.024,.003,0xb8b554],[-.056,.004,melon]]){
   z=.459*s
   block(g,0,height+.00354,z+s*dz,1.912,.00086,w,c,W.hanji)
  }
  for(let j=-27;j<=27;j++){
   g.at([j*.035,height+.0041,z-.024*s],[0,PI/4],1,()=>{
    block(g,0,.0006,0,.02,.001,.02,j%2?melon:gold,0)
    block(g,0,.0013,0,.011,.001,.011,j%2?silk:coral,0)
   })
  }
  for(let j=0;j<59;j++){
   const z=(j-29)*.0157
   g.strand([[.948*s,height,z],[.976*s,height-.004,z+.002],[1.013*s,height-.008,z-.005]],.00386,j%7===0?gold:melon,5,3,6)
  }
  for(let i=0;i<21;i++)floret(g,s*(.488+r()*.41),height+.0038,r()*.731-.368,.011+r()*.017,i%2?0x18615b:0x19716a,.21*i)
 }
 // Backing to separate the block from the cloth and cast a narrow shadow.
 block(g,0,floor-.014,0,.788,.024,.772,0x53201b,W.cedar,.003)
 block(g,0,floor-.003,0,.799,.006,.786,0xb0672b,W.cedar,.004)
 woodblock(g,.708,.716,.085)
 for(const s of [-1,1]){
  for(const j of [-1,1]){
    const x=s*.373,z=j*.307
    block(g,x,.009,z,.034,.009,.107,0x4c3930,W.iron,.006)
    block(g,x,.014,z,.027,.002,.093,teak,W.cedar)
    for(let k of [-1,1])g.bulb(x,.016,z+k*.028,.006,.002,.006,gold,8,4,W.gilt)
    floret(g,x,.016,z,.0096,gold)
    block(g,s*.35,-.0065,j*.366,.085,.028,.01,0x44352f,W.iron,.002)
    block(g,s*.351,.002,j*.364,.084,.01,.013,gold,W.gilt,.002)
  }
  block(g,s*.37,.0075,0,.006,.003,.482,0xba6420,1)
  for(let k=0;k<9;k++){
   g.at([s*.37,.009,(k-4)*.052],[0,PI/4],1,()=>{
    block(g,0,.001,0,.012,.002,.012,k%2?0xea9851:gold,3)
   })
  }
 }
}
function dish(g,n){
 const c=paints[n].color
 const rr=[.003,.045,.049,.052,.072,.079,.077,.075,.072,.069,.068,.053,.005]
 const h=[0,0,.006,.015,.029,.046,.053,.054,.054,.047,.036,.026,.02]
 const col=[deep,silk,0x12836f,0x9bdec5,0xfcf1d0,0xf2dfbc,gold,0x357276,0xffeec6,0xfff0dd,0xacbaa3,0xb8b9af,0xa1aca2]
 g.lathe(42,12,W.jade,(_,i)=>[rr[i],h[i],col[i]])
 g.lathe(39,3,W.jade,(v,i)=>[[.069,.065,.054,.0001][i],[.044,.041,.0413,.041][i],c,.837+sin(v*PI)*.22])
 const r=rng(46+n)
 for(let j=0;j<7;j++){
  const a=.4*j-1.57,x=sin(a)*.069,z=cos(a)*.067
  g.bulb(x,.049,z,.001+.005*r(),.0021,.0045*r(),c,7,4,7)
 }
 for(let k of [-1,1])g.at([0,0,0],[0,-.9],1,()=>{
  g.bulb(-.028*k,.0425,-.041,.003,.00097,.007,0xffe9bc,9,4,7)
 })
}
function ornaments(g,r){
 const h=floor-.031
 // Inkstone, paper, folding books and rolls lie flat and clear of the plate.
 block(g,-.531,h+.017,.024,.194,.037,.559,0x733623,W.cedar,.009)
 block(g,-.531,h+.024,.024,.183,.034,.549,0xda9b51,W.cedar,.008)
 for(let [i,[x,z]] of wells.entries())g.at([x,h+.043,z],[0,i*.72],1,()=>dish(g,i))
 g.at([-.547,h,-.323],[0,-.159],.672,()=>inkstone(g))
 g.at([-.734,h,-.258],[],.714,()=>brushes(g,91,true))
 for(const j of [0,1]){
  g.at([.638+j*.008,h+.049*j,-.209],[0,.21-.113*j],1,()=>account(g,.33,.27,.041,j?0x15555d:dye,true))
  g.at([.728,h+.048,.132+j*.095],[PI/2,.07,1.52-.097*j],1,()=>{
   post(g,0,-.212,0,.044,.424,0xffe8bd,W.hanji,23)
   for(let s of [-1,1]){
    post(g,0,s*.209,0,.032,.009,0xdec59b,W.hanji,23)
    post(g,0,s*.211,0,.021,.011,0xb38b63,W.cedar,23)
    post(g,0,s*.132,0,.0446,.017,j?dye:0xae631c,W.hanji,23)
   }
  })
 }
 // Red seals, cinnabar box and several maples at the edge of the desk.
 g.at([.477,h,.322],[0,-.218],1,()=>{
   block(g,0,.036,0,.067,.072,.067,0xb74224,W.jade,.003)
   block(g,0,.02,0,.069,.01,.069,gold,W.gilt,.002)
   g.bulb(0,.087,0,.031,.026,.022,0x992118,18,9,W.coral)
   g.strand([[-.019,.099,0],[-.095+.008,.053,.008],[-.072,.01,.044]],.003,0xdb7248,6,15,W.hanji)
 })
 g.at([.654,h,.348],[],.66,()=>dish(g,2))
 for(let [x,z,w,a] of [[-.537,.346,.067,.16],[.48,-.332,.053,.063],[.416,-.384,.032,1.1],[-.31,-.528,.057,-.311],[-.738,.166,.081,1.907]]){
  const c=r()>.362?0xee6422:0xe53914
  g.at([x,h+.009,z],[0,a],w,()=>{
   g.strand([[0,.069,-.638],[0,.093,-.288],[0,.187,0]],.021,0x6c3515,6,4,1)
   for(let j=-3;j<=3;j++)g.at([0,.186,0],[0,j*.633],1-.15*Math.abs(j),()=>{
    g.patch(4,10,6,(u,v)=>{
     const side=(u-.499)*.439*powSin(v)
     const level=-sin(v*PI)*.168+.34*side*side+.079*v
     return [side,level,v,c,.74+.48*v-.03*j+.15*sin(u*PI)]
    })
    g.strand([[0,.014,.04],[0,-.116,.321],[0,-.087,.55],[0,.011,.833]],.012,0xe49626,4,5)
   })
  })
 }
}
const powSin=v=>Math.pow(max(.001,sin(PI*v)),.86)
function handTool(material){
 const paint=new T.Group(),inks=[]
 for(let k=0;k<3;k++){
  const g=new Kit(1)
  const tone=paints[k].color,r=rng(126)
  g.lathe(36,6,W.cedar,(v,i)=>[[.033,.073,.062,.043,.038,.03,.023][i],.146*v,i<3?tone:0x694121,1-.33*v,0,0,[.031,.058,.047,.037,.033,.03,.023][i]],
    (a,v)=>1+.094*sin(15*a)*sin(v*PI))
  for(let i=0;i<41;i++){
   const x=(r()-.5)*.094,z=(r()-.5)*.044
   g.strand([[x,.007,z],[x,.041,z-.005],[x*.163,.132,0]],.0043,i%3?tone:0x392436,6,5)
  }
  post(g,0,.115,0,.03,.054,0x28171d,W.iron,18)
  for(let i of [0,1])post(g,0,.126+i*.03,0,.031,.008,gold,W.gilt,20)
  post(g,0,.167,0,.021,.306,0xbc722a,W.cedar,18)
  post(g,0,.423,0,.0214,.037,deep,W.iron,18)
  const obj=g.mesh(material,'물감 붓 '+k)
  paint.add(obj);inks.push(obj)
 }
 const bundle=new Kit(1)
 bundle.lathe(38,9,6,(v,i)=>[.077*(.036+.989*powSin(v)),v*.107,0xfcdf9c,1,0,0,.073*(.032+powSin(v))],(a,v)=>1+.039*cos(21*a))
 post(bundle,0,.064,0,.059,.057,dye,W.cedar,20)
 post(bundle,0,.078,0,.061,.009,gold,W.gilt,20)
 bundle.strand([[-.048,.112,0],[-.033,.165,0],[.031,.165,0],[.049,.114,0]],.012,0x8c421c,12,16,W.cedar)
 const rub=bundle.mesh(material,'한지를 누르는 도구')
 paint.add(rub);inks.push(rub)
 paint.visible=false
 function show(point,tone,amount,speed){
  paint.visible=amount>.001
  if(!paint.visible)return
  for(let i=0;i<inks.length;i++)inks[i].visible=i===tone
  const smooth=tone===3
  paint.position.set((point.x-.5)*edge,(smooth?.007:.023)+(1-amount)*.128,(point.y-.5)*edge)
  paint.rotation.set(smooth?-.034:-.571+.038*sin(speed),.131*sin(speed),smooth?.061:-.556)
  paint.scale.setScalar(.671+amount*.329)
 }
 return {paint,show}
}

export function workshop(street){
 const scene=new T.Scene(),material=joinery(street)
 scene.background=new T.Color(0x673315)
 const g=new Kit(1),r=rng(93)
 board(g,r)
 const h=new Kit(1)
 ornaments(h,r)
 const props=h.mesh(material,'붓과 연적, 책과 종이')
 scene.add(props)
 const detail=g.mesh(material,'그림전 장인의 책상')
 scene.add(detail)
 const fill=new T.HemisphereLight(0xfff9ef,0xf5d5bf,1.176)
 const sun=new T.DirectionalLight(0xffefdb,2.212)
 const rim=new T.DirectionalLight(0xb5dafd,.86)
 sun.position.set(-.832,1.387,.649)
 rim.position.set(.87,.93,-1.213)
 sun.castShadow=true;sun.shadow.mapSize.set(1536,1536)
 Object.assign(sun.shadow.camera,{left:-1.037,right:1.037,top:1.037,bottom:-1.037,near:.42,far:3.5})
 sun.shadow.bias=-.000358;sun.shadow.normalBias=.00174;sun.shadow.camera.updateProjectionMatrix()
 sun.shadow.radius=2.3
 scene.add(fill,sun,sun.target,rim)
 const tool=handTool(material)
 scene.add(tool.paint)
 return {scene,wells,tool,props,material}
}
