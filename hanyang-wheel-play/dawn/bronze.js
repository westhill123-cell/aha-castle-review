// Fictional fish chime hung from a corner beam. All parts are modelled
// in metres about the joining pin. Gold lines and fish scales are raised.
import * as T from '../lib/three.module.js'
import {Kit,TAU,ease,blend,wash} from './atelier.js'
import {post,W} from './cedar.js'
import {courtZ} from './veranda.js'
import {dimensions} from './pendulum.js'
const {sin,cos,sqrt,max,min,hypot,PI,exp}=Math
const deep=0x155754,sea=0x298575,patina=0x62a284,bronze=0x96642a,shadow=0x3a3221,
 gold=0xe4a846,honey=0xf7c663,shine=0xffde91,red=0xb42615,tangerine=0xf85d19
const {arm,hammer,inside,fin}=dimensions
export const mount=[1.321,3.412,courtZ+3.277]
export const size=1.376
const anchorPoint=new T.Vector3(...mount)
const finish=3,casting=12,stain=13

// In the shaded eaves metal reflects strips of sky and the red balustrade.
// One material is used across parts. The patina is bound to the casting.
function copper(beams){
 const metal=beams.clone()
 metal.name='처마 아래 비친 청동'
 metal.customProgramCacheKey=()=>'Hanyang.fish-patina.1'
 metal.onBeforeCompile=s=>{
  beams.onBeforeCompile(s)
  s.vertexShader='varying vec3 bronzeLocal;\n'+s.vertexShader.replace('handInk=brush;','handInk=brush;bronzeLocal=position;')
  s.fragmentShader='varying vec3 bronzeLocal;\n'+s.fragmentShader.replace('diffuseColor.rgb=max(vec3(.001),timber);',`
    vec2 daub=(bronzeLocal.xy+bronzeLocal.z*vec2(.671,.118))*3.;
    vec3 age=texture2D(bast,daub*vec2(1.382,1.162)).rgb-.5;
    vec3 dotage=texture2D(bast,daub*vec2(3.37,2.725)).rgb-.5;
    if(medium==12.||medium==13.){
     soft=.314+age.r*.177;
     metal=.496;
     polish=.13;
     if(medium==12.){
      float oxide=smoothstep(.116,.469,age.g+.82*age.r+.42*dotage.b);
      timber=mix(timber,vec3(.027,.183,.147),oxide*.621);
      soft+=oxide*.18;
     }
     timber*=.996+.427*age.r+.286*age.b+.235*dotage.g;
    }
    diffuseColor.rgb=max(vec3(.001),timber);`)
  s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
    if(medium==3.||medium==12.||medium==13.){
     vec3 ws=inverseTransformDirection(reflec,viewMatrix);
     float rail=pow(.5+.5*cos((ws.x+ws.z*.358)*18.427),6.);
     float sky=smoothstep(-.26,.49,ws.y);
     float floorLight=1.-smoothstep(.026,.411,abs(ws.y+.63));
     vec3 worldTint=mix(vec3(.306,.093,.041),vec3(.53,.974,1.44),sky);
     float door=smoothstep(-.162,.06,ws.z)*(.43+.52*rail)*smoothstep(-.45,.19,ws.y);
     worldTint+=vec3(1.57,1.272,.733)*door;
     worldTint+=vec3(.894,.493,.245)*floorLight;
     vec3 oil=worldTint*(diffuseColor.rgb+vec3(.096,.071,.036));
     outgoingLight+=oil*(edge*.43+.284)+diffuseColor.rgb*.242;
     outgoingLight+=vec3(1.,.796,.524)*.42*pow(max(0.,dot(ws,normalize(vec3(-.71,.463,.754)))),52.);
    }
    #include <opaque_fragment>`)
 }
 return metal
}

const crown=0x2e6c61
function top(g,fine){
 // Hook and a short, alternating chain. The hook goes into the timber.
 const n=fine?27:10
 const loop=(a,y,z,rx,ry,d,c,k=finish)=>{
  g.at([a,y,z],[PI/2],1,()=>g.hoop(0,0,0,rx,ry,d,c,n,5,k))
 }
 loop(0,.224,0,.032,.041,.0093,bronze)
 post(g,0,.236,0,.012,.069,shadow,2,n)
 g.hoop(0,.272,0,.031,.031,.006,gold,16,6,finish)
 for(let i=0;i<4;i++){
  const y=.162-.047*i
  g.at([0,y,0],[0,i%2?.091:1.448],1,()=>loop(0,0,0,.018,.031,.0054,i%2?gold:bronze))
 }
}
function skin(g,fine){
 const n=fine?64:19
 // Exterior and interior meet at the thick bottom rim. The entire hollow
 // is preserved when looking up from underneath the tongue.
 const profile=[
  [.116,-.196,0xc48734],[inside,-.239,0xa76d21],[inside+.002,-.246,0x985925],
  [.126,-.249,bronze],[.134,-.248,honey],[.139,-.243,bronze],
  [.139,-.236,bronze],[.134,-.232,shadow],[.13,-.224,shadow],
  [.128,-.211,0x805827],[.124,-.19,0xb87d38],[.119,-.152,0x9f6427],
  [.115,-.114,bronze],[.111,-.084,crown],[.108,-.064,deep],
  [.102,-.043,sea],[.092,-.03,sea],[.076,-.019,bronze],
  [.055,-.012,gold],[.017,-.008,bronze],[.001,-.008,0x9f7848]
 ]
 g.lathe(n,profile.length-1,casting,(v,i)=>profile[i],(a,v)=>1.+.0051*sin(a*16)*sin(PI*v))
 const inner=[
  [.001,-.019,shadow],[.047,-.021,shadow],[.084,-.036,0x443221],[.097,-.066,0x554020],
  [.1,-.113,0x61451c],[.107,-.153,0x806031],[.116,-.196,0x966221]
 ]
 g.lathe(n,inner.length-1,stain,(v,i)=>inner[i])
 const border=(r,y,t,c,k=finish)=>g.hoop(0,y,0,r,r,t,c,n,fine?7:4,k)
 border(.131,-.236,.0077,bronze)
 border(.131,-.223,.0031,honey)
 border(.123,-.191,.0034,0x7f4516)
 border(.124,-.188,.002,honey)
 border(.112,-.088,.0032,shadow)
 border(.112,-.091,.0022,shine)
 border(.113,-.106,.0023,gold)
 border(.103,-.045,.0031,honey)
 border(.05,-.013,.0048,bronze)
 border(.037,-.009,.0048,gold)
 g.at([0,.018,0],[PI/2,0,.086],1,()=>g.hoop(0,0,0,.023,.031,.0077,bronze,n,6,finish))
 // Turquoise scallops circle the skirt, separated by little bosses.
 g.patch(n,2,casting,(u,v)=>{
  const a=TAU*u,y=-.217+.022*v,r=.129-.0039*v
  return [r*sin(a),y,r*cos(a),v===0?0x233e3a:sea]
 },true)
 for(let j=0;j<(fine?28:14);j++)g.at([0,0,0],[0,j*TAU/(fine?28:14)],1,()=>{
  g.bulb(0,-.205,.129,.0042,.0042,.0039,gold,7,4,finish)
 })
 for(let j=0;j<10;j++){
  g.at([0,0,0],[0,(j+.5)*TAU/10],1,()=>{
   g.bulb(0,-.0644,.109,.0056,.0056,.004,shine,8,4,finish)
   if(!fine)return
   for(let i=0;i<2;i++)g.bulb((i?1:-1)*.015,-.063,.108,.003,.003,.003,gold,6,4,finish)
   const a=.0081
   for(let m=0;m<4;m++)g.bulb((m-1.5)*a,-.098,.114,.0016,.0016,.0019,patina,5,3,stain)
  })
 }
 for(let i=0;i<8;i++){
  g.at([0,0,0],[0,i*TAU/8],1,()=>{
   if(!fine){
    g.bulb(0,-.143,.119,.027,.027,.005,gold,8,4,finish)
    return
   }
   // A flattened brass rosette on the casting, with a raised copper heart.
   g.at([0,-.145,.119],[-.116],1,()=>{
    g.bulb(0,0,.004,.038,.038,.0054,0x513917,20,6,casting)
    g.bulb(0,0,.005,.0351,.0351,.0051,deep,20,6,casting)
    g.at([0,0,.0064],[PI/2],1,()=>g.hoop(0,0,0,.0354,.0354,.00123,honey,29,4,finish))
    for(let j=0;j<8;j++){
     const a=TAU*j/8
     g.at([0,0,0],[0,0,a],1,()=>{
      g.bulb(0,.0188,.009,.0057,.0113,.0032,j%2?gold:honey,7,4,finish)
      g.bulb(0,.0177,.0112,.0019,.0062,.0011,j%2?0xa8612c:red,5,3,stain)
     })
    }
    g.bulb(0,0,.012,.0093,.0093,.0049,honey,10,6,finish)
    g.bulb(0,0,.015,.0067,.0067,.0032,red,10,4,stain)
   })
  })
 }
}
// Shallow embossed metal plate. The tail is forked on its outer edge,
// with its copper wires converging on the narrow root.
function plate(g,fine){
 const fill=0xcb3919,ink=0x171e20,frost=0xffefc7
 const face=(s,d,color)=>{
  const n=fine?35:14
  g.patch(n,6,stain,(u,v)=>{
   const f=sin(u*PI),spread=.011+.053*max(.013,f)**.637*(1.157-u*.526)
   const x=-.167+.257*u
   const y=.003+sin(u*TAU-.61)*.011+(2*v-1)*spread
   const z=.005+d+.003*sin(PI*v)*f
   const dye=color??wash(wash(0xc03817,tangerine,v),0xffd270,1.-ease(.046,.522,v))
   return [x,y,z*s,dye,.76+.25*sin(PI*v)]
  },false,s<0)
 }
 // The face, outline and sides have matching contours.
 for(let s of [-1,1]){
  const base=s*.004
  g.patch(fine?12:6,11,stain,(u,v)=>{
   const edge=1.-sin(PI*v)
   const x=.061+u*(.072+edge*.061)
   const y=sin(u*PI)*.008-.006+(.014+u*.054)*(2*v-1)
   return [x,y,s*(.004+.0012*sin(8*v*PI)),wash(0x1b6863,0x43afa0,u)]
  },false,s<0)
  for(let j=0;j<5;j++){
   const y=2*j/4-1
   g.strand([[.066,-.005+y*.009,base*1.28],[.103,.002+y*.035,base*1.36],[.132+.058*(1.-cos(.5*y*PI)),-.006+y*.067,base*1.34]],
     j%2?.00174:.00252,j%2?0xf1aa43:honey,5,6,finish)
  }
  // Upper and lower fins.
  for(let j of [-1,1]){
   g.patch(11,4,casting,(u,v)=>{
    const x=-.086+.137*u+v*.041
    const y=.006+j*(.019+sin(u*PI*.86)*(.018+v*(.029+.012*cos(13.37*u))))
    return [x,y,base*.81,v<.82?deep:gold]
   },false,j*s<0)
  }
  face(s,0)
  const line=(p,w=.0025,c=gold,depth=.009)=>g.strand(p.map(([x,y])=>[x,y,s*depth]),w,c,6,fine?14:6,finish)
  for(const v of [1,-1]){
   line(Array.from({length:15},(_,i)=>{
    const u=i/14,f=sin(u*PI)
    const a=.011+.053*max(.013,f)**.637*(1.157-u*.526)
    return [-.167+.257*u,.003+sin(u*TAU-.61)*.011+v*a]
   }),.0023,honey,.005)
  }
  for(const [r,c,d] of [[.0234,ink,.009],[.0208,honey,.0109],[.0177,frost,.0127],[.012,ink,.0151]]){
   g.bulb(-.119,.018,s*d,r,r,.0027,c,fine?21:10,5,stain)
  }
  g.bulb(-.123,.022,s*.0179,.0044,.0044,.0018,frost,9,5,6)
  line([[-.167,.001],[-.155,-.004],[-.143,-.002]],.0019,shadow)
  line([[-.098,-.051],[-.08,-.019],[-.076,.012],[-.084,.044],[-.101,.064]],.0031,0x964421)
  line([[-.096,-.046],[-.083,-.018],[-.079,.015],[-.088,.046],[-.104,.065]],.0018,shine,.011)
  if(!fine)continue
  // Half-moons punched into the copper and bright flecks of enamel.
  for(let j=0;j<5;j++){
   const n=[3,4,3,2,1][j]
   for(let k=0;k<n;k++){
    const cx=-.058+.025*j,cy=.008-.0041*j+(k-(n-1)*.5)*.023
    const arc=Array.from({length:7},(_,a)=>{
     const angle=(a/6-.5)*PI*.901
     return [cx+.013*cos(angle),cy+.0127*sin(angle)]
    })
    line(arc,.00142,0xffc75f,.0091)
    g.bulb(cx+.004,cy,.0091*s,.00231,.00234,.00157,j%2?0xffa441:shine,6,4,finish)
   }
  }
  g.at([-.062,-.007,.012*s],[0,0,-.419],1,()=>{
   g.bulb(.019,0,0,.027,.013,.0028,0xb53312,13,5,stain)
   g.bulb(.019,0,.0021*s,.023,.01,.0017,gold,11,4,finish)
   g.bulb(.017,0,.0031*s,.0146,.005,.0016,red,10,4,stain)
  })
 }
 g.bulb(-.166,-.001,0,.0042,.011,.0075,bronze,10,6,finish)
 // Rolled edge makes its thinness legible when a breeze turns the plate.
 for(let j of [0,1]){
  g.patch(28,1,casting,(u,v)=>{
   const f=sin(u*PI)
   const a=.011+.053*max(.013,f)**.637*(1.157-u*.526)
   return [-.167+.257*u,.003+sin(u*TAU-.61)*.011+(2*j-1)*a,(v-.5)*.01,bronze]
  })
 }
 g.at([-.015,.072,0],[PI/2],1,()=>g.hoop(0,0,0,.012,.018,.0033,honey,12,6,finish))
}
function rod(g,fine){
 post(g,0,-arm,0,.006,arm,deep,casting,fine?14:6)
 g.bulb(0,-arm,0,hammer,hammer,hammer,0x074043,fine?30:13,fine?19:8,stain)
 g.hoop(0,-arm,0,hammer,.039,.0011,shine,fine?26:12,5,finish)
 post(g,0,-arm-.043,0,.0098,.022,bronze,finish,fine?12:7)
 g.at([0,-arm-.056,0],[PI/2],1,()=>g.hoop(0,0,0,.01,.017,.0032,bronze,12,6,finish))
 const low=-fin+.078
 g.strand([[0,-arm-.069,0],[0,-.362,0],[0,low,0]],.0024,bronze,6,7,finish)
 for(let j=0;j<3;j++)g.bulb(0,-.347+j*.017,0,.0075,.0083,.0075,[deep,gold,red][j],9,5,finish)
}
function rings(root){
 const shells=new T.Group()
 shells.name='울림을 보여 주는 선'
 root.add(shells)
 const mesh=new T.RingGeometry(.975,1.,80)
 const bands=[]
 for(let i=0;i<3;i++){
  const m=new T.MeshBasicMaterial({color:i===0?0xffffcd:0xffdf70,depthWrite:false,side:T.DoubleSide,transparent:true})
  const obj=new T.Mesh(mesh,m)
  obj.visible=false;obj.renderOrder=3+i
  shells.add(obj);bands.push(obj)
 }
 function wave(t,vol,rm){
  shells.visible=t>=0&&t<1.26&&vol>.1
  if(!shells.visible)return
  bands.forEach((obj,j)=>{
   const q=(t-j*.137)/.81
   obj.visible=q>=0&&q<1&&(!rm||j===0)
   if(!obj.visible)return
   const r=rm?.17:.126+.34*sqrt(q)*(.49+.51*vol)
   obj.position.set(0,-.232-.012*j,0)
   obj.scale.set(r,r*(.85+.111*q),1)
   obj.material.opacity=(.64+.32*vol)*(1.-q)**1.459
  })
 }
 return {wave,shells}
}

export function hangingFish(world,beams){
 const set=new T.Group(),shell=new T.Group(),cast=new T.Group()
 const tongue=new T.Group(),fish=new T.Group(),m=copper(beams)
 set.name='정자 처마의 물고기 풍경'
 world.add(set)
 set.position.fromArray(mount)
 set.scale.setScalar(size)
 set.add(shell);shell.add(cast,tongue);tongue.add(fish)
 fish.position.set(.015,-fin,0)
 const visuals=rings(shell)
 const objects=[]
 function tier(isNear){
  const nodes=[]
  for(const [name,make,root] of [['매다는 고리',top,set],['풍경의 몸통',skin,cast],['안쪽 쇠알',rod,tongue],['얇은 물고기',plate,fish]]){
   const g=new Kit(isNear?1:0)
   make(g,isNear)
   const obj=g.mesh(isNear?m:beams,name,false)
   obj.visible=false
   root.add(obj);nodes.push(obj)
   objects.push(obj)
  }
  return nodes
 }
 let small=tier(false),large=null,active=false,near=false
 function choose(hi){
  if(hi&&!large)large=tier(true)
  near=hi
  for(const o of small)o.visible=!hi
  if(large)for(const o of large)o.visible=hi
 }
 choose(false)
 function engage(on){
  active=on
  if(on&& !near)choose(true)
  if(!on)visuals.shells.visible=false
 }
 function pose(p,rm,inside=false){
  shell.rotation.z=p.shell
  cast.rotation.z=rm?0:p.timbre*.0096*sin(89.45*p.clock)
  tongue.rotation.z=p.handle
  fish.rotation.z=p.tip
  fish.rotation.y=rm?0:.176*p.rate+.267*p.wind+.114*sin(3.77*p.clock)
  visuals.wave(p.clock-p.rang,p.peak,rm)
  if(inside)visuals.shells.visible=false
  const glow=p.timbre*.077+(inside?.018:.015)
  m.emissive.setRGB(glow,.555*glow,.158*glow)
 }
 function tick(cam,t){
  const d=cam.position.distanceTo(anchorPoint)
  if(active)return
  const hi=d<(near?6.3:5.32)
  if(near!==hi)choose(hi)
  m.emissive.setRGB(.038,.018,.007)
  shell.rotation.z=.054*sin(1.735*t)
  cast.rotation.z=0
  tongue.rotation.z=.161*sin(t*2.975)
  fish.rotation.z=.071*sin(3.541*t)
  fish.rotation.y=.341*sin(t*2.783)
 }
 const q=new T.Vector3(),test=new T.Vector3()
 function pick(ray){
  if(!set.visible||ray.ray.origin.z> -26.83)return 0
  const objects=near?large:small
  const hit=ray.intersectObjects(objects,false)[0]
  if(hit)return hit.distance
  for(let o of [fish,tongue]){
   o.getWorldPosition(test)
   if(o===tongue)test.y-=.162
   ray.ray.closestPointToPoint(test,q)
   if(test.distanceTo(q)<.289)return ray.ray.origin.distanceTo(test)
  }
  return 0
 }
 return {set,fish,shell,tongue,tick,pose,pick,engage,prepare(){large??=tier(true)},get near(){return near}}
}
