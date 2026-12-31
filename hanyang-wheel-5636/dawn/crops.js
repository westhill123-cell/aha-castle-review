// Vegetable models share a local root, centred in X and Z with the picked
// end low. The same silhouette is kept on the counter, in the bed and in hand.
// lod 0 = distance, 1 = the stall, 2 = nearby plants, 3 = held in the hand.
import {TAU,blend,ease,rng,wash} from './atelier.js'

const {sin,cos,PI,pow,abs}=Math
const plan=(g,...values)=>values[g.lod]
const base=(t,floor=.49)=>floor+(1-floor)*ease(0,.54,t)
const fat=(x,p)=>pow(Math.max(.00001,sin(x*PI)),p)

// Glossy aubergines, each with its own curve, petalled calyx and a little stem.
function aubergine(g,r,style){
 const b=.026+.029*r(),h=.286+.024*r(),w=.068+.009*r(),f=r()*TAU
 const navy=wash(0x4f236e,0x3d246b,r())
 const axis=v=>b*pow(v,2.276)-.013
 const crown=axis(1)
 g.lathe(plan(g,8,13,19,31),plan(g,7,12,16,25),1,v=>{
  const r=w*fat(v,.437)*(1.228-v*.631)
  const hue=wash(navy,0xa653ac,.27*ease(.10,.643,v)+.137*ease(.71,.5,v))
  return [r,v*h,hue,base(v,.78)*(.865+.181*sin(v*PI)),axis(v),0,r*.96]
 },(a,v)=>1+.035*sin(4*a+f)*v*v+.013*cos(a*3.))
 // The sepals sit on the actual outer profile instead of floating above it.
 g.patch(plan(g,9,24,40,60),plan(g,2,4,5,8),6,(u,v)=>{
  const a=u*TAU,frill=pow(.5+.5*cos(a*5+f),2),s=blend(.888-.13*frill,1,v)
  const R=w*fat(s,.437)*(1.228-s*.631)+.0026+.0025*frill*(1-v)+.009*v*v
  return [axis(s)+R*sin(a),s*h+.0009*cos(v*PI*.5)+.011*v,R*cos(a)*.956,
   wash(0x5c8a35,0x304f2c,v),.876+.17*frill+.052*sin(10*a)]
 },true)
 g.strand([[crown-.003,h-.014,0],[crown+.005,h+.014,0],[crown+.015,h+.027,.006],[crown+.014,h+.048,.017]],
  t=>.0149-.0079*t,0x4f7030,plan(g,4,7,8,11),plan(g,3,4,6,8),6)
 if(g.lod>0)g.bulb(crown+.014,h+.048,.017,.0069,.004,.0073,0x99ab4d,6,4,6)
}

// Raphanus. Each leaf's central rib continues from a crescent of stems.
// Lobes change the shape of the outline, not just the colour of a flat card.
export function tops(g,r,amount=1){
 const count=plan(g,4,6,7,9)
 for(let i=0;i<count;i++){
  const a=i*2.399963+.37,side=i/count
  const angle=(.271+side*.831+.09*r())*amount
  const h=(.135+.046*r())*amount,spread=.031+.018*r()
  const len=(.135+.05*r())*amount
  const dark=wash(0x367139,0x73b339,r())
  const startX=.007*sin(a),startZ=.009*cos(a)
  const reach=t=>.003+sin(angle)*(.028*t+spread*pow(t,1.74))
  const spine=t=>h*t*(1.03-.268*side*t)
  g.at([startX,0,startZ],[0,a],1,()=>{
   if(g.lod!==0)g.strand([[0,-.018,0],[0,spine(.22),reach(.22)],[0,spine(.58),reach(.58)],[0,spine(.76),reach(.76)]],
    t=>.0055-.003*t,0xaccc52,plan(g,3,4,5,7),plan(g,2,3,4,5),5)
   const start=g.lod===0?-.1:.239
   const y0=spine(start),d0=reach(Math.max(0,start))
   g.patch(plan(g,2,4,8,12),plan(g,5,10,15,22),5,(u,v)=>{
    const p=u*2-1,wave=.77+.27*cos(6.6*PI*v+.481*p+.14*sin(a))+.161*v
    const width=(g.lod===0?.005:0)+(.588+.417*v)*spread*fat(v,.51)*wave
    const s=angle*(.152+.695*v+.233*v*v)
    const x=width*p+sin(a)*.017*v*v
    const y=y0+len*v*cos(.528*s+.077*side)-.009*abs(p)*sin(PI*v)-.022*side*v*v
    const z=d0+len*v*sin(.666*s)+.047*side*v*v+.009*p*p*sin(PI*v)+.0038*cos(16*v+a+p)*sin(PI*v)
    return [x,y,z,wash(0xc9d94f,dark,ease(.018,.43,v)),.727+.33*v+.064*cos(v*PI*7+a)]
   })
  })
 }
}
function radish(g,r,style){
 const f=r()*TAU,w=.081+r()*.008,h=.236+r()*.032,b=.014+r()*.021
 g.lathe(plan(g,8,13,18,34),plan(g,8,13,16,25),2,v=>{
  const a=blend(.755,.309,ease(.0,.583,v))
  const radius=w*fat(v,a)*(.926+.134*v)
  return [radius,h*v,wash(0xfff8dd,0x98c34b,ease(.554,.961,v)),base(v,.651),b*(1-v)*(1-v),0,.958*radius]
 },(a,v)=>1+.019*cos(6*a+f)*v*v+.018*sin(3*a+v*2))
 if(g.lod>0){
  g.strand([[b+.015,-.062,.006],[b+.003,-.04,.007],[b,-.004,.001],[b*.87,.017,0]],
   t=>.00081+.013*t*t,0xf7dca4,plan(g,4,5,6,8),plan(g,3,5,7,10))
  if(g.lod>1)for(let j=0;j<5;j++){
   const a=f+2.4*j,y=.019+.016*j
   const v=y/h,R=w*fat(v,blend(.755,.309,ease(.0,.583,v)))*(.926+.134*v)
   const x=b*(1-v)*(1-v)+sin(a)*R*.849,z=cos(a)*R*.83
   g.strand([[x,y,z],[x+.011*sin(a),y-.012,z+.012*cos(a)],[x+.015*sin(a),y-.024,z+.015*cos(a)]],
    t=>.0022-.00181*t,0xdcb47f,4,4)
  }
 }
 if(style!=='root')g.at([0,h-.014,0],[],1,()=>tops(g,r,style==='planted'?1.28:.921))
 return h
}

function cabbage(g,r,style){
 const h=.301+r()*.034,w=.105+r()*.009
 const f=TAU*r()
 // A short basal plate continues below the white leaf ribs. Its shadow is
 // also visible when a child turns the specimen upside down.
 g.lathe(plan(g,8,12,18,30),4,0,v=>{
  const radius=w*(.12+Math.pow(v,.341)*.361)
  return [radius,.049*v,0xeee4a9,.76+.116*v]
 },a=>1+.06*cos(6*a+f))
 g.bulb(0,.006,0,.038,.006,.037,0xdcc492,plan(g,7,10,15,24),4)
 if(style==='planted'){
  // The outer leaves have a fractional material tag. They keep the
  // cabbage pigment, but fall outside the solid, closely packed head.
  for(let j=0;j<5;j++)g.at([0,.008,0],[0,f+1.257*j],1,()=>{
   const len=j%2===0?.227:.172
   g.patch(plan(g,4,7,12,15),plan(g,6,9,13,19),4.25,(u,v)=>{
    const p=2*u-1,d=pow(v,1.42),w=.029+.057*fat(v,.421)
    const wrinkles=.0044*sin(22*p+v*5)+.006*sin(17*v+7*p)
    const shape=pow(v,.79)
    const z=v*.298-.139*d+.013*v-.011*p*p
    const y=(.054+len)*shape-.127*d-.024*p*p*sin(PI*v)+wrinkles+.019*pow(v,3)
    const side=w*p*(.961+.049*sin(14*v+p))
    const col=wash(0xffefc7,j%2===0?0x518935:0x639834,ease(.183,.786,v))
    return [side,y,z,col,.789+.21*v]
   })
  })
 }
 // Round the tightly folded yellow heart underneath the open outer leaves.
 g.lathe(plan(g,8,12,16,24),plan(g,5,8,12,18),4,v=>{
  const radius=w*.729*fat(v,.394)*(1.056-.142*v)
  return [radius,.019+v*(h-.02), wash(0xfff5bd,0xcfdd5c,ease(.43,.92,v)),base(v,.74),0,0,radius*.956]
 },(a,v)=>1+.051*cos(9*a+v*4))
 const nl=plan(g,5,8,11,15)
 for(let i=0;i<nl;i++){
  const factor=(i+1)/nl,turn=f+i*2.39996,bend=.126*(r()-.5)
  const hue=wash(0xc7d843,0x368036,factor)
  const lift=blend(.986,.836,factor)+.046*r()
  const open=.954+.236*factor,outer=factor*factor
  g.at([0,0,0],[0,turn],1,()=>{
   g.patch(plan(g,4,10,16,26),plan(g,5,10,13,20),4,(u,v)=>{
    const p=u*2-1,shoulder=p*p,curl=ease(.53,1,v)
    const edge=Math.sin(p*9.4+turn)+.37*sin(p*18.+v*3.)
    const wave=.57*sin(11*v+p*8+turn)+.38*sin(7*v+p*17.)+.18*sin(31*p+3*v)
    const leaf=.539+.446*ease(.0,.32,v)+.069*sin(PI*v)
    const sweep=Math.pow(1.-v,2)
    const fold=pow(v,4.3)*(.717-.561*outer)
    const basin=(.573+.493*factor)*leaf-fold*.59+.091*outer*curl
    const angular=p*(.68+.399*sin(PI*v)+.01*factor)*open+bend*v
    const crinkle=(.073+.326*shoulder+.71*curl)*.0112*wave
    const seam=.0047*cos(12*p+v*.213)+.0041*cos(5*p)
    const radius=w*basin+crinkle-.007*shoulder+seam*(1.-sweep)
    const y=.013+v*(1+.116*sin(v*PI))*(h-.013)*lift-.034*shoulder*curl+.004*shoulder*sin(v*PI)+(.0023+.002*factor)*curl*edge
    const xx=sin(angular)*radius,zz=cos(angular)*radius
    const tone=.61+.42*ease(0,.397,v)+.086*curl+.078*wave-.146*shoulder*(1.-curl)
    return [xx,y,zz,wash(0xfff1c6,hue,ease(.209,.714,v)),tone]
   })
  })
 }
}
function cucumber(g,r){
 const bend=(.011+.021*r()),w=.043+.009*r(),h=.312+.049*r()
 const hue=wash(0x246647,0x40853d,r()),f=r()*TAU
 const axis=v=>bend*(4*(v-.5)*(v-.5)-.431)
 g.lathe(plan(g,8,13,21,32),plan(g,8,13,19,31),3,v=>{
  const R=w*fat(v,.302)*(1.081-.181*v+.026*sin(v*14+f))
  return [R,v*h,wash(0x91bf56,hue,ease(.011,.423,v)),base(v,.66),axis(v),0,.974*R]
 },(a,v)=>1+.041*sin(9*a+.74*sin(v*6))+.021*cos(4*a+.77*v))
 const xr=axis(1)
 g.strand([[xr-.013,h-.013,0],[xr+.012,h+.014,0],[xr+.022,h+.03,-.008]],
  t=>.011-.006*t,0x607735,5,4,6)
 if(g.lod>0){
  // Spent flower at the end opposite the stem.
  g.bulb(axis(0),.001,0,.012,.006,.012,0x8a592a,6,4,6)
  for(let i=0;i<5;i++){
   const a=i*TAU/5
   g.at([axis(0),0,0],[0,a],1,()=>g.bulb(0,-.002,.011,.006,.004,.011,0xe2a539,5,3))
  }
 }
}
export function crop(g,id,seed=19,style='basket'){
 const r=rng(seed*32101)
 if(id==='eggplant')return aubergine(g,r,style)
 if(id==='mu')return radish(g,r,style)
 if(id==='baechu')return cabbage(g,r,style)
 if(id==='cucumber')return cucumber(g,r)
 throw Error('채소 이름을 확인해 주세요.')
}
