// The flower is set in the same coordinate frame as the proboscis.
// Both share the exact landing transform. Flight and folding are separate.
import * as T from '../lib/three.module.js'
import {Kit,TAU,blend,ease,rng,wash} from './atelier.js'
const {min,max,sin,cos,PI,sqrt,pow}=Math

function blossom(){
 const r=rng(4479),g=new Kit(2)
 g.strand([[.141,-.554,.014],[.143,-.434,.018],[.088,-.291,.009],
  [.029,-.199,0],[0,-.109,0]],t=>.013-t*.004,0x4e8427,10,15)
 for(let i=0;i<3;i++){
  const sign=i%2?1:-1
  g.at([[.081,.117,.035][i],[-.274,-.357,-.211][i],.016],[0,.34,-sign*.311],1,()=>{
   g.patch(19,14,0,(v,u)=>{
    const t=2*u-1
    const a=pow(.007+sin(v*PI),.834)*(.821+.181*cos(7*TAU*v))
    return [v*sign*.174,.073*sin(PI*.786*v)+t*.036*a,.051*v-.014*t*t,
      0x579038,.778+.134*sin(v*71.)]
   })
  })
 }
 g.bulb(0,-.106,0,.067,.064,.067,0x587537,19,12)
 for(let j=0;j<5;j++){
  const count=9+j*2
  for(let k=0;k<count;k++){
   const a=TAU*k/count+j*.796
   const base=.034+.0074*j,y=-.165+.016*j
   g.at([sin(a)*base,y,cos(a)*base],[.33,a,0],1,()=>{
    g.patch(6,7,0,(u,v)=>{
     const q=2*u-1,x=.018*q*pow(1.-v,.619)
     return [x,.042*v,.0034*sin(v*PI)+.013*v-.0064*q*q,
       wash(0x416925,0xb7c14f,v),1.-.161*Math.abs(q)]
    })
   })
  }
 }
 const contacts=[]
 const N=134
 for(let j=0;j<N;j++){
  const a=j*2.399963,x=cos(a),z=sin(a),d=sqrt(j/N)
  const h=.006+.016*r()-.041*d*d
  const span=.083+.041*r()
  const color=wash(0xd54988,0xb644b2,r())
  const q=[span*d*x,h,span*d*z]
  g.strand([[x*d*.045,-.091,z*d*.045],[x*d*.062,-.066,z*d*.062],
   [x*d*span*.91,h-.031,z*d*span*.91],q],
   v=>.0019+.0029*v,v=>wash(color,0xffb8cc,pow(v,2)),5,5)
  const l=.003+.009*r()
  contacts.push(new T.Vector3(q[0]+.009*x,h+l,q[2]+.008*z))
  g.strand([q,[q[0]+.003*x,h+.434*l,q[2]+.004*z],
    [q[0]+.009*x,h+l,q[2]+.008*z]],v=>.00196-.00127*v,
   v=>wash(0xff82b0,j%3?0xf8f2cc:0xffd17f,v),4,3)
  if(j%3===0)g.bulb(q[0]+.009*x,h+l,q[2]+.008*z,.0023,.0026,.0023,0xffde79,5,3)
 }
 const mesh=g.mesh(new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.66}),'자주색 꽃')
 mesh.userData.contacts=contacts
 return mesh
}
export function findNectar(group,wing){
 const flower=blossom()
 group.add(flower)
 const body=wing.root
 const root=new T.Vector3(.015,.018,.114),tip=new T.Vector3(0,.169,-.105)
 const center=new T.Vector3(.157,-.083,.151)
 const at=new T.Euler(-1.177,.062,-1.704,'XYZ')
 const end=new T.Quaternion().setFromEuler(at)
 const scale=.793
 const perch=center.clone().sub(tip.clone().applyQuaternion(end).multiplyScalar(scale))
 const seed=new T.Vector3(.065,.002,0)
 const weight=new T.Matrix4().makeBasis(new T.Vector3(0,1,0),new T.Vector3(0,0,1),new T.Vector3(1,0,0))
 const qb=end.clone().multiply(new T.Quaternion().setFromRotationMatrix(weight))
 const flowerBase=center.clone().sub(seed.clone().applyQuaternion(qb))
 flower.quaternion.copy(qb)
 const contacts=[]
 for(let s of [-1,1])for(let j=0;j<3;j++){
  const want=new T.Vector3(.043-j*.056,.001,.049*s)
  let chosen=null,best=Infinity
  for(const point of flower.userData.contacts){
   const d=point.distanceToSquared(want)
   if(d<best){chosen=point;best=d}
  }
  const leg=chosen.clone().applyQuaternion(qb).add(flowerBase).sub(perch)
  leg.applyQuaternion(end.clone().invert()).multiplyScalar(1/scale)
  contacts.push({leg,anchor:chosen})
 }
 wing.feet.prepare(contacts.map(a=>a.leg))
 const tongue=new Kit(2)
 tongue.strand([[0,.076,-.008],[0,.103,-.013],[0,.144,-.03],[0,.167,-.064],tip.toArray()],
  v=>.0036-.00146*v,0x402b1e,7,21)
 const tube=tongue.mesh(new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.511}),'빨대처럼 긴 입')
 body.add(tube)
 const tipLocal=tube.geometry.attributes.position
 const original=tipLocal.array.slice()
 const temp=new T.Euler()
 function drink(wait,t,age,still){
  const done=wait>=1.997
  const moving=wait>=0&&wait<2.15
  const span=still?Number(done||moving):ease(0,2.133,wait)
  const down=still?span:ease(1.096,2.141,wait)
  const slow=still?span:ease(.547,1.884,wait)
  const lift=still?0:sin(PI*span)
  const open=still?0:1.-ease(0,.753,age)
  const sip=still?span:ease(1.91,2.439,wait)
  const buzz=min(1,lift*2.115)
  const fold=down*(.864+.082*sin(4*t))+open*.597
  wing.fold(t,buzz,still,fold)
  body.position.lerpVectors(root,perch,span)
  body.position.z+=lift*.073
  body.position.y+=lift*.019*sin(wait*5.91)
  body.position.x-=lift*.074*sin(wait*4.718)
  temp.set(-.138+.132*buzz*sin(wait*7.64),-.122+.143*buzz*cos(wait*6.432),
    -.179-.354*buzz*cos(wait*5.734),'XYZ')
  body.quaternion.setFromEuler(temp).slerp(end,slow)
  body.scale.setScalar(blend(.914,scale,span)-.238*lift)
  flower.visible=span>.002
  flower.position.copy(flowerBase)
  flower.position.y-=.491*(1.-ease(0,.697,span))
  wing.feet.place(down)
  tube.visible=sip>.002
  if(tube.visible){
   for(let i=0;i<original.length;i+=3){
    const y=original[i+1],z=original[i+2]
    tipLocal.array[i+1]=.076+(y-.076)*sip
    tipLocal.array[i+2]=-.008+(z+.008)*(.23+.77*sip)
   }
   tipLocal.needsUpdate=true
  }
  if(sip>.998){
   body.updateMatrix()
   flower.updateMatrix()
   const check=(tip,anchor)=>tip.clone().applyMatrix4(body.matrix).distanceTo(anchor.clone().applyMatrix4(flower.matrix))
   return Math.max(check(tip,seed),...contacts.map(({leg,anchor})=>check(leg,anchor)))
  }
  return -1
 }
 function reset(){flower.visible=false;tube.visible=false;wing.feet.place(0)}
 reset()
 return {drink,reset,flower,tube}
}
