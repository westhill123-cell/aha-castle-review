// A fictional city gate. Stone wedges carry the curve all the way through,
// with matching joints visible on the reverse and a painted soffit overhead.
import * as T from '../lib/three.module.js'
import {ornaments} from './dancheong.js'
import {ceiling} from './phoenix.js'
import {Kit,rng,wash,TAU} from './atelier.js'
import {W,block,facet,joinery,post} from './cedar.js'

const {PI,abs,cos,sin,min,max,sqrt}=Math
const wallZ=-11.9,rock=W.granite,brass=0xdd9b43
const chalk=[0xd0bfa6,0xc3b59f,0xd3c3b1,0xbeac95,0xcebaa0]
const ashlar=[0xa59287,0xab9e95,0xb8a997,0xc1af97,0xa08f80,0xb1a694,0xa19086,0xb19d86]
const pick=(array,r)=>array[Math.floor(r()*array.length)]
const R=1.846,H=1.41,span=5.68,R2=2.274,N=21
const arch=(rad,t,z,value=1)=>[rad*cos(t),H+rad*sin(t),z,value]

// Roughly chamfered joints which catch a fine light line at the outer edge.
function voussoir(g,i,depth,back,rand){
 const a=i*PI/N+.0025,b=(i+1)*PI/N-.0025
 const ze=depth+rand()*.012+(i===10?.039:0)
 const z=ze-.012
 const x=i===10?0xe2ca9f:pick(chalk,rand)
 const outer=R2+(i===10?.126:0)
 const p=[arch(R,a,z),arch(outer,a,z),arch(outer,b,z),arch(R,b,z)]
 const q=[arch(R+.012,a+.006,ze),arch(outer-.012,a+.006,ze),arch(outer-.012,b-.006,ze),arch(R+.012,b-.006,ze)]
 facet(g,rock,q,x)
 for(let k=0;k<4;k++){
  const n=(k+1)%4
  facet(g,0,[p[k],p[n],q[n],q[k]],x,k===1?1.193:k===3?.737:.809)
  facet(g,0,[[...p[k].slice(0,2),back],[...p[n].slice(0,2),back],p[n],p[k]],x,.703)
 }
}
// A flat stone face fills the small triangles over the arch on both sides.
function outerSkin(g,rand,front){
 const relief=front?2.607:2.618
 for(const side of [-1,1]){
  for(let j=0;j<9;j++){
   const lo=j*3.97/9,hi=(j+1)*3.97/9
   const xMin=y=>y<=H?1.861:y>.61+2.688?0:sqrt(max(0,1.861**2-(y-H)**2))
   let left=xMin(lo)
   while(left<span-.008){
    const rem=span-left
    const width=rem<1.362?rem:min(rem-.32,.68+rand()*.704)
    const d=relief+rand()*.019
    block(g,side*(left+width*.5),(hi+lo)*.5,d-.055,width-.008,hi-lo-.011,.11,pick(ashlar,rand),rock,.012+rand()*.008,true)
    left+=width
   }
  }
  for(let j=0;j<4;j++)block(g,side*(R+R2)/2,(j+.5)*H/4,relief+.013,R2-R,H/4-.008,.258,pick(chalk,rand),rock,.012)
  block(g,side*2.059,.106,relief+.026,.516,.208,.316,0xb2a087,rock,.024)
 }
 for(let i=0;i<N;i++){
  const a=i*PI/N,b=(i+1)*PI/N,y=3.948
  const pa=arch(1.867,a,2.589),pb=arch(1.867,b,2.589)
  facet(g,rock,[pa,[pa[0],y,pa[2]],[pb[0],y,pb[2]],pb],0xab9986)
  voussoir(g,i,relief+.151,2.52,rand)
 }
 for(const y of [3.89,4.12]){
  block(g,0,y,2.765,11.631,.071,.216,y<4?0x948376:0xb0a188,rock,.012)
 }
 // Capped parapet in front of the wooden gallery.
 for(let j=0;j<27;j++){
  if(abs(j-13)<5)continue
  const x=(j-13)*.411
  block(g,x,4.217,2.729,.401,.185,.238,pick(ashlar,rand),rock,.009)
  block(g,x,4.345,2.729,.421,.087,.286,0x434856,W.tile,.008)
 }
}

function vault(g,r){
 for(let side of [-1,1]){
  g.at([side*1.855,0,0],[0,-side*PI/2],1,()=>{
   for(let j=0;j<4;j++){
    const n=j%2?6:5
    for(let i=0;i<n;i++)block(g,((i+.5)/n-.5)*5.26,(j+.5)*H/4,0,5.26/n-.009,H/4-.008,.103,pick(ashlar,r),rock,.011)
   }
  })
 }
 for(let j=0;j<8;j++)for(let i=0;i<N;i++){
  const z1=-2.681+.67*j+.004,z2=z1+.66
  const a=i*PI/N+.0027,b=(i+1)*PI/N-.0027
  const radius=1.834+r()*.007
  const c=pick(ashlar,r)
  const shade=.617+.24*abs(j-3.5)/3.5
  facet(g,rock,[arch(radius,a,z2),arch(radius,b,z2),arch(radius,b,z1),arch(radius,a,z1)],c,shade)
  facet(g,0,[arch(radius,b,z2),arch(radius,a,z2),arch(radius+.023,a,z2),arch(radius+.023,b,z2)],c,.56)
 }
 // Large, separate paving blocks underfoot. Low enough for walking and the old tap ring.
 for(let row=0;row<10;row++)for(let i=0;i<6;i++){
  const x=(i-2.5)*.622,z=(row-4.5)*.582
  g.at([x,.008,z],[-PI/2],1,()=>block(g,0,0,0,.614,.576,.022,pick(ashlar,r),rock,.009,true))
 }
}
function door(g,side,r){
 const gold=0xc67933
 g.at([1.703*side,0,1.312],[0,-side*PI/2],1,()=>{
  block(g,0,1.069,-.018,2.224,2.067,.137,0x432220,W.cedar,.022)
  for(let i=0;i<12;i++){
   const stain=wash(0x872819,0xb54126,r())
   block(g,(i-5.5)*.1843,1.084,.046,.182,2.031,.083,stain,W.cedar,.008)
  }
  for(const s of [-1,1]){
   block(g,s*1.074,1.074,.087,.083,2.068,.071,0x67231f,W.cedar,.012)
   for(const y of [.133,2.031])block(g,0,y,.085,2.217,.069,.068,0x592226,W.cedar,.008)
  }
  for(let i=0;i<4;i++){
   const y=.321+i*.521
   block(g,0,y-.023,.091,2.19,.154,.012,0x552222,W.cedar,.005,true)
   block(g,0,y,.123,2.222,.103,.063,0x432d2a,W.iron,.014)
   for(let j=0;j<7;j++){
    const x=.318*(j-3)
    g.bulb(x,y,.156,.06,.06,.021,0x281c21,9,5,2)
    g.bulb(x,y,.176,.045,.045,.03,wash(brass,gold,r()),10,6,3)
   }
  }
  const x=-side*.612
  block(g,x,1.109,.113,.271,.269,.055,0x432d30,W.iron,.016)
  g.bulb(x,1.109,.131,.137,.137,.034,0x793e23,21,8,2)
  g.bulb(x,1.109,.156,.094,.094,.039,0xb97429,17,9,3)
  for(let j=0;j<10;j++){
   const a=TAU*j/10
   g.bulb(x+cos(a)*.095,1.109+.095*sin(a),.168,.029,.029,.015,brass,7,5,3)
  }
  g.at([x,1.031,.199],[PI/2],1,()=>g.hoop(0,0,0,.091,.091,.016,brass,24,7,3))
  g.bulb(x,1.11,.193,.038,.032,.036,brass,12,7,3)
  for(let j=0;j<3;j++){
   const y=.168+.865*j,z=.132
   post(g,1.075*side,y-.087,z,.048,.196,0x392020,W.iron,8)
   g.hoop(1.075*side,y,z,.047,.047,.008,0x9a5327,9,5,3)
  }
 })
}

export function gateWorks(scene){
 const g=new Kit(1),r=rng(92372)
 outerSkin(g,r,true)
 g.at([0,0,0],[0,PI],1,()=>outerSkin(g,r,false))
 vault(g,r)
 door(g,-1,r);door(g,1,r)
 const fringe=ornaments(scene,g,wallZ)
 const m=joinery(scene)
 const archway=g.mesh(m,'성문 · 문고리와 홍예')
 archway.position.z=wallZ
 scene.add(archway)
 const art=ceiling(scene,wallZ)
 return {archway,paint:m,art,tick:fringe.tick,pick(ray){
  const d=fringe.pick(ray)||art.pick(ray)
  if(!d)return 0
  const closer=ray.intersectObject(archway,false)[0]?.distance
  return closer&&closer<d-.018?0:d
 }}
}
