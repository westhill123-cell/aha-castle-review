// Scene pieces around the rinse basin. The lip, handles, wet boards,
// waterline and wood scoop all share a single physical origin in metres.
import * as T from '../lib/three.module.js'
import {Kit,TAU,ease,rng,blend,wash} from './atelier.js'
import {W,block,post,facet} from './cedar.js'
import {marketPaint} from './pigment.js'
import {tray} from './greengrocer.js'

const {PI,sin,cos,sqrt,pow,abs}=Math
export const tub=new T.Vector3(1.979,0,.127)
export const waterline=.338
export const rinseView={eye:[2.011,1.231,1.731],at:[1.973,.688,.12],width:1.118,height:1.175}

function plank(g,j,n,seed){
 const A=j*TAU/n,B=(j+1)*TAU/n
 const h=.409+.007*seed()
 const widths=[.374,.393,.422,.452,.453,.449,.423,.419,.387,.381,.343]
 const heights=[.0,.01,.205,h-.024,h-.006,h,h,h-.005,.207,.141,.037]
 const tone=wash(0x9d552b,0xe99647,.768*seed())
 for(let section of [0,3,6,9]){
  const end=section===9?10:section+3
  g.patch(4,end-section,W.cedar,(u,v,i,k)=>{
   const a=blend(A+.00127,B-.00127,u),index=k+section
   const r=widths[index]+.0031*sin(PI*u)
   const y=heights[index]
   const light=.73+.38*ease(.14,h,y)+.178*ease(.3,h,y)
   const dark=index>7?.519:index<2?.862:1
   return [r*sin(a),y,r*cos(a),tone,light*dark*(.827+.173*sin(PI*u))]
  })
 }
 for(const a of [A+.00127,B-.00127]){
  const q=(l,v)=>[v*sin(a),l,v*cos(a)]
  facet(g,W.cedar,[q(.018,.341),q(.018,.41),q(h,.453),q(h,.419)],0x5e321d)
 }
}
function staves(g){
 const r=rng(7314)
 const n=28
 for(let i=0;i<n;i++)plank(g,i,n,r)
 g.lathe(36,1,W.cedar,v=>[.389*(1-v)+.0001,.047,0x552815,.774])
 for(let [y,w] of [[.071,.406],[.314,.4415]]){
  g.lathe(56,5,W.iron,(v,j)=>[w+[.001,.003,.006,.007,.003,.001][j],y+.041*v,0x49332a,.881+.138*v])
  for(let d of [-1,1])g.hoop(0,y+.019+d*.018,0,w+.004+d*.003,w+.004+d*.003,.0046,0xd28637,56,5,W.gilt)
  for(let i=0;i<n;i++){
   const a=TAU*(i+.5)/n
   g.bulb((w+.006)*sin(a),y+.021,(w+.006)*cos(a),.009,.009,.009,0xd59742,7,5,W.gilt)
  }
 }
 for(const side of [-1,1]){
  // An open handhold composed of two woven fibres and ferrules.
  g.at([0,0,0],[0,side*PI/2],1,()=>{
   for(const a of [-1,1]){
    const x=.138*a
    block(g,x,.279,.423,.045,.074,.054,0x67321c,W.iron,.006)
    g.bulb(x,.284,.448,.018,.018,.018,0xc9954e,9,5,W.gilt)
   }
   const rope=(u,phase)=>{
    const a=u*PI,b=phase+u*TAU*23
    return [.138*cos(a)+.0053*cos(b),.289+.13*pow(sin(a),.84)+.005*sin(b),
        .438+.093*sin(a)+.0037*cos(b)]
   }
   for(const p of [0,PI])g.strand(Array.from({length:116},(_,i)=>rope(i/115,p)),.01,p?0xab682e:0xdfa452,5,110,1)
  })
 }
}
function scoop(g){
 // A shallow gourd with a bent wooden stem. The lip point for pouring in
 // local coordinates is (.146,.069,0), shared by the stream simulator.
 g.lathe(36,18,1,(v,i)=>{
  const t=i<=9?i/9:1-(i-9)/9
  const angle=t*1.491
  const r=i<=9?.148:.139
  return [r*(.002+sin(angle)),.075-(r-.019)*cos(angle),i<=9?0xda8230:0xffc25e,.641+.32*t]
 },(a,t)=>1+.015*cos(a*12+.3*t))
 g.hoop(0,.064,0,.145,.145,.006,0xf9c96b,36,6,W.cedar)
 const branch=[[-.124,.021,0],[-.176,.052,0],[-.216,.079,0],[-.263,.083,-.019],[-.334,.119,-.012]]
 g.strand(branch,v=>.022+.009*cos(v*TAU)+.009*ease(0,.271,v),0xac5b21,11,14,1)
 g.bulb(-.333,.118,-.012,.034,.032,.031,0xc98032,9,7,1)
 for(let i=0;i<7;i++){
  g.at([-.233-.009*i,.081+.00195*i,-.015],[0,0,1.302],1,()=>{
   g.hoop(0,0,0,.036+.00077*i,.036+.00077*i,.0047,i%2===1?0x5d3523:0xe2af59,13,5,1)
  })
 }
 g.at([-.331,.144,-.011],[PI*.5],1,()=>g.hoop(0,0,0,.034,.024,.005,0x623723,14,5,2))
}
function carpentry(env){
 const g=new Kit(1)
 staves(g)
 block(g,0,-.023,0,1.04,.069,.977,0xb69978,W.granite,.026)
 // Tray of recently washed vegetables on a low stand to one side.
 block(g,.749,.091,-.264,.516,.057,.524,0x965927,W.cedar,.013)
 for(let s of [-1,1])block(g,.749+s*.178,.012,-.285,.06,.144,.359,0x673418,W.cedar,.011)
 const body=g.mesh(env.beams,'나무 물통과 받침돌')
 body.position.copy(tub)
 env.scene.add(body)
 const h=new Kit(1)
 h.at([.751,.123,-.264],[0,-.406],.984,()=>tray(h,84,true))
 const fresh=h.mesh(marketPaint(),'씻은 채소를 놓는 채반')
 fresh.position.copy(tub)
 env.scene.add(fresh)
 const k=new Kit(1)
 scoop(k)
 const spoon=k.mesh(env.beams,'표주박 손잡이')
 env.scene.add(spoon)
 const liquid=new T.Mesh(new T.CircleGeometry(1,40).rotateX(-PI*.5),
  new T.ShaderMaterial({side:T.DoubleSide,
    vertexShader:'varying vec2 st;void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`varying vec2 st;
    void main(){
     vec2 p=st-.5;
     float radius=length(p);
     vec3 c=mix(vec3(.052,.357,.429),vec3(.024,.154,.193),smoothstep(.271,.55,radius));
     float shine=.781*(1.-smoothstep(.053,.071,length(st-vec2(.362,.717))));
     shine+=.714*(1.-smoothstep(.032,.041,length(st-vec2(.27,.617))));
     shine+=(1.-smoothstep(.002,.029,abs(radius-.439)))*smoothstep(.265,.823,st.x+.212*st.y)*.781;
     c+=vec3(.236,.495,.327)*pow(max(0.,cos(14.*p.x+p.y*3.)*sin(p.y*26.)),4.)*.459;
     gl_FragColor=vec4(c+vec3(shine),1.);
     #include <colorspace_fragment>
    }`
   }))
 liquid.name='표주박 안의 물'
 const cavity=new T.Group()
 cavity.position.y=.075
 cavity.scale.set(.138,.119,.138)
 spoon.add(cavity);cavity.add(liquid)
 return {spoon,liquid}
}

const waterSource=`
uniform float clock;
uniform vec4 rings[8];
varying vec2 puddle;
varying float shine;
float drift(vec2 p){
 float t=clock;
 return sin(21.*p.x+12.5*p.y+.97*t)*.00198+sin(-47.1*p.x+16.5*p.y+2.03*t)*.00128;
}
float waves(vec2 p){
 float f=drift(p);
 for(int i=0;i<8;i++){
  vec4 ring=rings[i];
  float age=clock-ring.z;
  if(age>0.&&age<1.67){
   float r=distance(p,ring.xy);
   float head=r-.617*age;
   float up=exp(-195.*head*head)*exp(-2.97*age);
   f+=ring.w*(.021*sin(head*103.)+.009*cos(head*62.3))*up;
  }
 }
 return f;
}
`
const waterVertex=waterSource+`
void main(){
 puddle=position.xz;
 float wave=waves(puddle);
 shine=wave;
 vec3 pt=position;
 pt.y+=wave;
 gl_Position=projectionMatrix*modelViewMatrix*vec4(pt,1.);
}
`
const waterFragment=waterSource+`
float thread(vec2 p){
 float a=sin(13.177*p.x+12.521*p.y+clock*.773);
 float b=cos(-21.73*p.y+7.003*p.x+clock*1.133);
 float c=sin(52.3*p.x-27.48*p.y+clock*.986+.147*a);
 float ray=abs(a+.39*b-.713*c+.21);
 return pow(1.-smoothstep(.031,.427,ray),2.);
}
void main(){
 vec2 p=puddle;
 float edge=length(p);
 vec2 pp=p+vec2(.006,0.);
 float f=shine;
 vec2 n=vec2((waves(pp)-f),(waves(p+.006*vec2(0.,1.))-f))/.006;
 float border=smoothstep(.206,.413,edge);
 vec3 hue=mix(vec3(.056,.417,.499),vec3(.018,.149,.169),border);
 hue=mix(hue,vec3(.013,.172,.131),smoothstep(.075,.516,-p.y+p.x*.218));
 float caustic=thread(p*.921+n*.401);
 hue+=vec3(.246,.682,.461)*caustic*.341*(1.-border);
 vec3 glare=vec3(.681,.819,.885);
 float spark=pow(clamp(.619+.511*n.y-.486*n.x,0.,1.),11.);
 hue=mix(hue,glare*.748,.341*smoothstep(.018,.247,-p.y+.291*p.x+.14*n.x));
 hue+=vec3(.88,.956,1.)*(.716*spark+.048*smoothstep(.17,.421,abs(n.x+n.y)));
 hue+=vec3(.614,.714,.859)*(1.-smoothstep(.001,.005,abs(.401-edge+.009*n.y)));
 hue+=vec3(.136,.211,.277)*smoothstep(.102,.328,abs(n.y)+abs(n.x));
 hue*=1.-.33*smoothstep(.34,.435,edge);
 gl_FragColor=vec4(hue,.879);
 #include <colorspace_fragment>
}
`
function springWater(scene){
 const g=new Kit(1)
 g.lathe(92,43,0,(v,j)=>[.001+v*.431,0,0xffffff])
 const rings=Array.from({length:8},()=>new T.Vector4(0,0,-15,0))
 const time={value:0}
 const m=new T.ShaderMaterial({
  uniforms:{rings:{value:rings},clock:time},side:T.DoubleSide,
  vertexShader:waterVertex,fragmentShader:waterFragment,transparent:true,depthWrite:true
 })
 m.forceSinglePass=true
 const obj=g.mesh(m,'잔물결과 물빛',false)
 obj.position.copy(tub);obj.position.y=waterline
 obj.renderOrder=1;scene.add(obj)
 let i=0
 function ring(x,z,power=.829){
  const dx=x-tub.x,dz=z-tub.z
  if(dx*dx+dz*dz>.174)return false
  rings[i++%8].set(dx,dz,time.value,power)
  return true
 }
 return {mesh:obj,ring,tick(t){time.value=t},
         reset(){for(const v of rings)v.w=0}}
}

export function washBasin(env){
 const {spoon,liquid}=carpentry(env)
 const pond=springWater(env.scene)
 const lip=new T.Vector3()
 const up=new T.Vector3(0,1,0),level=new T.Vector3(),inv=new T.Quaternion()
 function pose(u,t,empty,still){
  const idle=(1-u)*(still?0:1)
  const arc=.111*sin(PI*u)
  spoon.rotation.order='YXZ'
  spoon.rotation.set(.015-.008*u,.476-.429*u+.031*sin(t*.832)*idle,
    -.062+.014*sin(t*2.1)*idle-1.063*ease(.44,1,u),'YXZ')
  spoon.position.set(tub.x-.267+.037*u-arc*.44,.346+.601*u+arc+.0031*idle*cos(t*2.27),tub.z+.041+.012*u)
  spoon.updateMatrixWorld()
  lip.set(.146,.068,.0).applyMatrix4(spoon.matrixWorld)
  // A horizontal cross-section through the actual ellipsoidal hollow.
  // Lower the water to the lowest point of the lip before tips spill.
  level.copy(up).applyQuaternion(inv.copy(spoon.quaternion).invert())
  const rim=-.138*Math.hypot(level.x,level.z)-.014*level.y
  level.multiply(liquid.parent.scale)
  const q=Math.max(-1,Math.min(-.034,rim-.0011)/level.length())
  const d=blend(q,-1,ease(.543,.935,empty))
  level.normalize()
  liquid.visible=d>-.999
  liquid.position.copy(level).multiplyScalar(d)
  liquid.quaternion.setFromUnitVectors(up,level)
  liquid.scale.setScalar(sqrt(Math.max(0,1-d*d)))
  return lip
 }
 pose(0,0,0,true)
 return {spoon,pond,pose}
}
