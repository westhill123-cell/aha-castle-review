// A made-up octagonal rest pavilion. The eight bays share one set of
// radii for platform, lintels, rafters, eaves, ridge trim and finial.
import {TAU,rng,ease,blend,wash} from './atelier.js'
import {block,post,facet,W} from './cedar.js'
const {cos,sin,PI,abs,pow,floor}=Math
const t8=Math.tan(PI/8)
const jade=0x15605c,dark=0x104142,mint=0x4d9c82,grass=0x71ab69
const red=0xa22717,beam=0x842d1e,orange=0xdd4c23,cream=0xffdb8f,butter=0xf5a53e
const blue=0x225070,stone=0xbaab94
const wood=0x9d5030,roof=0x354356
const size=2.367
const width=2*size*t8
const span=3.437
export const courtZ=-40.729

function tiles(g,near,r){
 const count=near?15:12
 const pitch=2*span*t8/count
 function corner(x,z,h=0){
  const t=z/span,xu=x*z*t8
  const y=5.647-1.977*(1.-pow(Math.max(0,1.-t),1.85))+.272*pow(abs(x),2.67)*t*t+.093*t+h
  return [xu,y,z]
 }
 // Slate, mortar, painted wood under the eave and green barge board.
 g.patch(near?17:7,near?11:6,W.cedar,(u,t)=>[...corner(2*u-1,.05+t*(span-.081),-.17),beam,.33+.493*t])
 g.patch(near?21:9,2,W.jade,(u,t)=>[...corner(2*u-1,span,-.223+.169*t),t<.37?dark:jade,.876+.183*t])
 for(const [off,fill] of [[-.057,orange],[-.189,butter],[-.216,0x5b1d1b]]){
  g.patch(near?21:9,1,W.cedar,(u,t)=>[...corner(2*u-1,span+.003,.019*t+off),fill])
 }
 if(!near){
  g.patch(count*2,6,W.tile,(u,v,i)=>[...corner(2*u-1,span*(.001+.999*v),i%2?-.036:.02),roof,i%2?.428:1.657],false,true)
 }else for(let j=0;j<count;j++){
  const lo=2*j/count-1,hi=lo+2/count
  const tile=wash(0x1e2a3b,0x4b6170,r()*.73+.11)
  const codeT=v=>sin(v*PI*17)
  // A dipped pan flanked by the semicircular covers. The exposed ends
  // face the sitter on the street.
  g.patch(4,11,W.tile,(u,v)=>{
   const rise=-.036*sin(PI*u)
   const point=corner(blend(lo,hi,u),span*(.014+.986*v),rise)
   return [...point,tile,(.821+.513*sin(u*PI))*(.819+.231*v-.147*codeT(v))]
  },false,true)
  g.patch(4,1,W.tile,(u,v)=>[...corner(blend(lo,hi,u),span+.002,-.037-.038*sin(PI*u)+.037*v),0x3a4556,.688+.31*v])
  const rad=pitch*.211
  g.patch(5,12,W.tile,(u,v)=>{
   const h=1.-.519*(1.-v)
   const p=corner(lo,span*(.018+.982*v)+.028*v,rad*h*sin(PI*u)+.007)
   p[0]+=h*rad*cos(PI*u)
   return [...p,tile,.95+.312*sin(PI*u)-.091*codeT(v)]
  })
  const [x,y,z]=corner(lo,span+.029)
  g.bulb(x,y,z,rad,rad,.019,0x222b39,7,4,W.tile)
  g.bulb(x,y,z+.016,rad*.695,rad*.7,.009,0x57838a,6,3,W.tile)
  if(!(j%2))g.bulb(x,y,z+.027,rad*.379,rad*.38,.006,cream,5,3,W.gilt)
  if(j%2===0){
   const arc=Array.from({length:4},(_,k)=>corner(lo,span*(.615+.123*k),-.193))
   const [xx,yy,zz]=arc.at(-1)
   g.strand(arc,.066,j%4?jade:mint,6,3,W.jade)
   g.bulb(xx,yy,zz+.032,.052,.048,.023,cream,6,3,W.hanji)
  }
 }
 const rib=Array.from({length:9},(_,i)=>corner(1,span*i/8,.073))
 const p=rib.at(-1)
 rib.push([p[0]+.061,p[1]+.065,p[2]+.144],[p[0]+.098,p[1]+.211,p[2]+.197])
 g.strand(rib,u=>.148-.035*u-.086*ease(.866,1,u),0x394658,near?9:6,near?18:9,W.tile)
 if(near){
  const pale=rib.map(([x,y,z])=>[x-.042,y+.096,z-.015])
  g.strand(pale,u=>.049-.027*u,0x657986,6,19,W.tile)
 }
}

function bay(g,side,near,r){
 // pillars and a painted stepped bracket at every corner
 const x=width*.5,z=size
 block(g,x,.638,z,.355,.177,.365,stone,W.granite,.033)
 post(g,x,.693,z,.126,2.567,red,W.coral,near?12:8)
 block(g,0,3.086,z,width+.004,.208,.248,dark,W.jade,.014)
 block(g,0,3.229,z,width+.008,.087,.264,beam,W.coral)
 block(g,0,3.317,z,width+.006,.114,.206,grass,W.jade)
 for(let i=0;i<4;i++){
  const k=[jade,red,mint,beam][i]
  const d=.382+.177*i
  block(g,x,2.856+.139*i,z,.231,.14,d,k,W.jade,near?.019:0)
  block(g,x,2.87+.139*i,z,.397+.108*i,.096,.228,k,W.jade,near?.011:0)
 }
 block(g,0,3.578,z+.04,width,.179,.313,beam,W.cedar)
 block(g,0,3.486,z+.017,width,.044,.274,blue,W.jade)
 block(g,0,3.754,z+.054,width,.232,.273,0x4a2b20,W.cedar)
 block(g,x,3.489,z,.273,.271,.476,jade,W.jade,.012)
 block(g,0,3.381,z,width,.029,.176,red,W.coral)
 block(g,0,3.423,z,width,.066,.127,cream,W.cedar)
 if(near){
  for(let q of [-1,1]){
   const u=.764*q
   g.strand([[q*x,2.769,z],[u,2.921,z],[u*.84,3.023,z]],.054,mint,6,4,W.jade)
   g.strand([[q*x,3.26,z],[q*x,3.467,z+.329],[q*x,3.715,z+.598]],.089,red,6,3,W.coral)
  }
 }
 if(near){
  for(let j=-3;j<=3;j++){
   g.at([j*.241,3.085,z+.129],[0,0,PI/4],1,()=>{
    block(g,0,0,0,.132,.132,.015,j%2?orange:cream,0)
    block(g,0,0,.009,.095,.095,.018,j%2?cream:blue,0)
    block(g,0,0,.024,.055,.055,.015,j%2?red:butter,0)
   })
  }
  for(const h of [.837,2.74,2.799])g.hoop(x,h,z,.126,.126,.01,cream,12,4,W.gilt)
  g.hoop(x,2.869,z,.126,.126,.049,dark,12,4,W.jade)
 }
 // The two openings in the rail line up with the stairs.
 if(side%4){
  block(g,0,1.269,z,width,.103,.163,red,W.coral,.015)
  block(g,0,1.341,z,width,.041,.113,dark,W.jade)
  block(g,0,.764,z,width,.116,.127,wood,1,.016)
  block(g,0,.603,z-.26,width,.121,.611,wood,1,.013)
  for(let j=-2;j<=2;j++)block(g,j*.309,1,z,.061,.485,.073,red,8,.009)
  if(near)for(let j=-2;j<=1;j++){
   g.at([j*.309+.1545,1.001,z],[0,0,PI/4],1,()=>{
    block(g,.082,0,0,.037,.198,.055,grass,W.jade)
    block(g,-.082,0,0,.037,.198,.055,grass,W.jade)
    block(g,0,.082,0,.196,.037,.058,grass,W.jade)
    block(g,0,-.082,0,.196,.037,.058,grass,W.jade)
   })
  }
 }else{
  for(let j=0;j<3;j++){
   const z=2.597+j*.314
   block(g,0,.092*(3-j),z,1.663,.184*(3-j),.337,stone,W.granite,.021)
   if(near)for(let s of [-1,1]){
    block(g,s*.904,.104*(3-j),z,.18,.207*(3-j),.351,0xae9272,W.granite,.019)
   }
  }
 }
 const end=2.612
 const a=end*t8
 facet(g,W.granite,[[-a,0,end],[a,0,end],[a,.41,end],[-a,.41,end]],stone,.91)
 facet(g,W.granite,[[-a,.406,end],[a,.406,end],[a,.513,end],[-a,.513,end]],0x846853)
 facet(g,W.cedar,[[-a,.51,end],[a,.51,end],[a,.57,end],[-a,.57,end]],0x69362a)
 g.patch(near?5:1,near?17:4,W.cedar,(u,v)=>[(u-.5)*2*a*(.009+.991*v),.5692,end*(.009+.991*v),wood,.8+.06*sin(v*137)],false,true)
 if(near)for(let i=0;i<5;i++){
  block(g,(i-2)*a*.4,.21,end+.001,a*.4-.007,.39,.051,wash(0x8c7969,0xc2a797,r()),4,.022)
 }
}

export function veranda(g){
 const fine=g.lod!==0
 const r=rng(50922)
 g.at([0,0,courtZ],[],1,()=>{
  for(let i=0;i<8;i++)g.at([0,0,0],[0,TAU*i/8],1,()=>{
   bay(g,i,fine&&i!==4,r)
   tiles(g,fine&&(i<3||i>5),r)
  })
  block(g,0,.55,0,.088,.038,.088,wood,W.cedar)
  post(g,0,5.441,0,.248,.222,roof,W.tile)
  g.bulb(0,5.732,0,.175,.193,.175,0x465568,12,8,W.tile)
  g.hoop(0,5.761,0,.173,.173,.022,0xcf9443,18,6,W.gilt)
  g.bulb(0,5.913,0,.089,.101,.089,0x324967,9,5,W.tile)
  post(g,0,5.93,0,.044,.196,0xb48235,W.gilt)
 })
}
