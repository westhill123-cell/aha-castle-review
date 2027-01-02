// Small hanok components for the market garden and the north road.
// Coordinates right/up/towards the viewer. Direction changes at the caller.
import {TAU,ease,blend,wash,rng} from './atelier.js'
import {W,block,post,facet} from './cedar.js'
const {sin,cos,pow,PI,abs,max,min}=Math
const choice=(r,arr)=>arr[Math.floor(r()*arr.length)]
const roofClays=[0x475363,0x3e4c5f,0x46536b,0x404557,0x576078,0x303945]
const rock=[0xae9283,0x9c897d,0x8d7969,0xa99582,0xc3ad91,0xb8a598]
const cedar=[0x985133,0x70351e,0x853c20,0x8b4128,0x893d22]
const moss=[0x748934,0x4e6e3a,0x425d2d,0x617528]

export function rubble(g,rand,w,y,h,d,courses=3,withIvy=false){
 block(g,0,y+.49*h,-.021,w-.003,h*.98,d,0x6a584b,W.granite)
 for(let i=0;i<courses;i++){
  let x=-w*.5
  const head=y+i*h/courses
  while(x<w*.5-.016){
   const step=h/courses*(1.32+rand()*2.01)
   const a=w*.5-x
   const L=a<step+h/courses*.55?a:step
   const t=choice(rand,rock)
   const offset=.008+rand()*.021
   block(g,x+L*.5,head+h*.5/courses,0,L-.006,h/courses-.007,d+offset,t,W.granite,.015,true)
   if(withIvy&&i===0){
    for(let k=0;k<3;k++){
     const px=x+L*(.45+.19*k),l=(.05+.11*rand())
     g.bulb(px,head+.011,d*.49+offset*.72,l,.014+.029*rand(),l*.69,choice(rand,moss),6,4,0)
    }
   }
   x+=L
  }
 }
}

// Paired concave pans and rounded tile covers follow a shallow, curving
// eave. Vertex shading under the rolls and exposed ends prevents a flat lip.
export function tiled(g,w,d,top,span,options={}){
 const {pitch=.186,rise=.187,seed=2246,near=true,back=true,finish=true}=options
 const rand=rng(seed),fine=g.lod>0&&near
 const n=Math.ceil(w/pitch),e=w/n,rows=fine?8:3
 const up=x=>pow(min(1,abs(x)*2/w),3.13)*rise
 const plane=(x,t,s)=>[
  x,top-t*(1.44-.44*t)*span+up(x)*(.302+.698*t),s*t*d/2
 ]
 const tail=choice(rand,cedar)
 for(let side of back?[-1,1]:[1]){
  const detailed=fine&&side>0
  for(let j=0;j<n;j++){
   const left=j*e-w/2
   const ink=choice(rand,roofClays)
   const lip=.021
   g.patch(detailed?4:2,rows,W.tile,(u,v)=>{
    const x=left+e*u
    const [xx,yy,zz]=plane(x,v,side)
    const dark=(detailed?.962-.117*cos(v*PI*8):1)
    return [xx,yy-(detailed?.034:.016)*sin(PI*u)+.003,zz+side*lip*v,ink,(.59+.46*sin(PI*u))*dark]
   })
   const mid=left+.5*e,yt=plane(mid,1,side)[1],zt=side*d*.5
   facet(g,W.tile,[[left,plane(left,1,side)[1],zt],[left+e,plane(left+e,1,side)[1],zt],[left+e,yt-.071,zt],[left,yt-.071,zt]],0x303045,.734)
   if(detailed&&j%2===0){
    const height=u=>plane(mid,1-u*.52,side)[1]-.103
    g.strand([[mid,height(1),zt*.48],[mid,height(.5),zt*.74],[mid,height(0),zt-.031]],.049,tail,6,3,W.cedar)
   }
  }
  for(let j=0;j<=n;j++){
   const x=e*j-w*.5
   const cap=choice(rand,roofClays)
   const r=e*.203
   g.patch(detailed?6:3,rows,W.tile,(u,t)=>{
    const a=PI*u
    const [xx,yy,zz]=plane(x,t,side)
    return [xx+r*cos(a),yy+r*sin(a),zz+side*.046*t,cap,.841+.339*sin(a)-.091*(1.-cos(8*PI*t))]
   })
   if(detailed){
    const height=plane(x,1,side)[1]
    g.bulb(x,height+.002,d*.5+.047,r*1.146,r*1.15,.014,0x283548,8,4,W.tile)
    g.bulb(x,height+.002,d*.5+.06,r*.661,r*.647,.008,0x70777b,7,4,0)
    if(finish&&j%2===0)g.bulb(x,height+.002,d*.5+.066,r*.36,r*.362,.008,0xd4b765,6,3,3)
   }
  }
  const count=fine?13:7
  for(const [drop,ink] of [[.05,0x3c2f2e],[.092,0x8f4c29]]){
   g.patch(count,1,W.cedar,(u,v)=>{
    const [x,y,z]=plane((u-.5)*w,1,side)
    return [x,y-drop-.043*v,z-side*.018,ink,.84+.16*v]
   })
  }
  g.patch(count,4,1,(u,v)=>{
   const [x,y,z]=plane((u-.5)*w,v,side)
   return [x,y-.095,z*.97,0x623622,.618]
  })
  for(let h of [-1,1]){
   const points=[]
   for(let i=0;i<=4;i++)points.push(plane(h*w/2,i/4,side))
   g.strand(points,.062,0x445267,7,5,W.tile)
  }
 }
 const high=top+rise*.315+.054
 block(g,0,high,0,w+.101,.137,.204,0x394254,W.tile,.012)
 for(const side of [-1,1]){
  g.strand([[side*(w*.5-.231),high+.048,0],[side*(w*.5-.086),high+.064,0],[side*(w*.5+.062),high+.123,0]],v=>.048-.029*v,0x40526a,6,6,5)
 }
}

export function wall(g,r,w,h=1.36,rich=false){
 rubble(g,r,w,0,.27,.287,2,rich)
 block(g,0,.21+(h-.21)*.5,0,w,h-.21,.254,0xdbbf99,W.plaster,.01)
 const k=Math.ceil(w/1.939)
 for(let j=0;j<k;j++){
  block(g,(j+.5)*w/k-w*.5,h-.096,.121,w/k-.015,.136,.059,0xb69b78,W.granite,.006)
  if(j>0)block(g,j*w/k-w*.5,(h+.258)*.5,.041,.124,h-.27,.246,0xb8a281,W.granite,.005)
 }
 block(g,0,h-.024,0,w+.113,.079,.312,0x845a3e,W.cedar,.005)
 tiled(g,w+.12,.545,h+.213,.171,{rise:.031,near:rich,seed:349})
}
export function screen(g,width,height,style=0,shutters=false){
 const tray=width*.5
 const light=[0xf8e1ae,0xf3c891,0xffe0a2,0xf8d69c][style%4]
 const frame=[0x7e391f,0x83341e,0x522414,0x854624][style%4]
 if(!shutters)block(g,0,height*.5,0,width-.012,height-.017,.043,light,W.hanji,.006)
 else for(let i=0;i<6;i++)block(g,(i-2.5)*width/6,height*.5,0,width/6-.006,height,.043,0x814128,W.cedar,.004)
 for(const s of [-1,1]){
  block(g,(tray-.024)*s,height/2,.005,.056,height,.097,frame,W.cedar,.004)
  block(g,0,s===1?height-.03:.03,.029,width,.065,.079,frame,W.cedar,.005)
 }
 if(shutters){
  for(const yp of [.189,.809])block(g,0,height*yp,.052,width,.062,.06,frame,W.cedar,.005)
  g.bulb(tray*.699,height*.479,.107,.066,.067,.042,0x382327,10,6,W.iron)
  g.at([tray*.699,height*.445,.148],[PI/2],1,()=>g.hoop(0,0,0,.054,.054,.009,0xe2a351,16,5,3))
  return
 }
 const n=Math.max(3,Math.round(width/.113))
 for(let i=1;i<n;i++)block(g,width*i/n-tray,height*.5,.036,.021,height-.127,.032,frame,W.cedar)
 for(let v of [.14,.191,.504,.811,.86])block(g,0,height*v,.044,width,.026,.035,frame,W.cedar)
 if(style===1){
  for(let j=0;j<2;j++)for(let i=1;i<n;i+=2){
   g.at([width*i/n-tray,(j?.674:.347)*height,.056],[0,0,PI*.25],1,()=>{
    for(let s of [-1,1]){
     block(g,.052*s,0,0,.021,.13,.02,frame,W.cedar)
     block(g,0,.052*s,0,.13,.021,.02,frame,W.cedar)
    }
   })
  }
 }
}

export function lodge(g,r,w=4.8,d=2.4,opts={}){
 const {high=2.46,bays=3,open=-1,slate=0x394755,join=0,shop=false,ornate=false,soft=0xf2cd99}=opts
 const L=w/bays,front=d*.5
 const make=choice(r,cedar)
 // Platform, plaster and eave plate.
 const floor=.389
 g.at([0,0,.195],[],1,()=>rubble(g,r,w+.446,0,floor,d+.17,2))
 block(g,0,floor,.203,w+.49,.118,d+.278,0xba9b7c,W.granite,.014)
 block(g,0,high-.071,0,w+.3,.242,d+.225,make,W.cedar,.029)
 block(g,0,high-.028,0,w+.41,.103,d+.371,ornate?0x256453:0x5e3224,W.cedar,.009)
 block(g,0,(high+floor)/2,-front,w,high-floor,.147,soft,W.plaster,.011)
 for(const s of [-1,1]){
  block(g,w*.5*s,(high+floor)/2,0,.151,high-floor,d,soft,W.plaster,.009)
  block(g,w*.5*s,floor+.14,0,.191,.198,d+.173,make,W.cedar,.006)
  post(g,s*w/2,floor,-front,.109,high-floor,make,W.cedar,9)
 }
 for(let i=0;i<=bays;i++){
  const x=-w/2+L*i
  post(g,x,floor,front,.116,high-floor-.047,make,W.cedar,12)
  block(g,x,floor+.093,front,.283,.193,.308,0xaaa091,W.granite,.016)
  for(let n=0;n<(ornate?3:2);n++){
   block(g,x,high-.236-.088*n,front,.448-.098*n,.096,.38-.042*n,ornate?([0x286654,0xa8431c,0x195052])[n]:make,ornate?7:1,.014)
  }
  if(i===bays)continue
  const center=x+L*.5
  const glass=i%2===join,door=glass&&!shop&&i===Math.floor(bays/2)
  if(i===open){
   block(g,center,high-.382,front-.093,L,.237,.175,make,W.cedar,.004)
   block(g,center,.41,front+.415,L-.162,.087,.268,make,W.cedar,.007)
   block(g,center,.192,front+.677,L-.226,.206,.363,0xb79e80,W.granite,.02)
   block(g,center,.333,front+.391,L-.184,.176,.36,0xc2ab8a,W.granite,.014)
   continue
  }
  block(g,center,(high+floor)/2,front-.178,L,high-floor,.171,soft,W.plaster,.006)
  block(g,center,.684,front-.073,L,.071,.137,make,W.cedar,.007)
  block(g,center,high-.372,front-.052,L,.095,.169,make,W.cedar,.007)
  for(const sign of [-1,1])g.at([center+sign*L*.218,door?.492:.815,front-.095],[0,0,0],[sign<0?1:-1,1,1],()=>{
   screen(g,L*.43,high-(door?.93:1.274),ornate?1:(join+i)%4,door)
  })
 }
 const top=high+.713
 tiled(g,w+.87,d+1.052,top,.537,{rise:.203,near:g.lod!==0,seed:Math.floor(600*r())})
 if(ornate)block(g,0,top+.13,0,w*.81,.088,.192,slate,W.tile,.01)
}

export function crock(g,x,y,z,h=.713,c=0x6d3422,lid=true){
 const n=g.lod===0?14:24
 g.at([x,y,z],[],h,()=>{
  const profile=[.269,.303,.314,.397,.444,.457,.441,.413,.357,.313,.314,.335,.331,.312,.292,.291,.369,.391,.382,.315,.257,.003]
  const ys=[0,.021,.119,.277,.468,.546,.657,.731,.813,.842,.864,.872,.91,.923,.922,.809,.722,.553,.414,.224,.052,.054]
  g.lathe(n,profile.length-1,8,(t,j)=>[profile[j],ys[j],c,j>=15?.319:.687+.244*ease(0,.31,t)+.104*sin(ys[j]*20)],
   (a,t)=>1+.008*sin(7*a+t)+.006*cos(4*a-t))
  g.hoop(0,.857,0,.319,.319,.012,0x4c2013,n,5,8)
  g.hoop(0,.696,0,.428,.428,.006,0x925635,n,4,8,.008,7)
  if(lid){
   const d=[.0001,.387,.404,.394,.343,.139,.008]
   g.lathe(n,6,8,(t,j)=>[d[j],[.931,.917,.939,.956,.975,1,1][j],0x4f2f21,.713+.352*t])
   g.hoop(0,.99,0,.134,.134,.012,0x673c24,n,4,8)
  }
 })
}
