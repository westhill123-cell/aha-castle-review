// A single articulated mesh. Local forward is +Z, height is in metres.
// All of the colour changes are painted on vertices, including the calico patches.
import * as T from './lib/three.module.js'
import {field} from './town/coat.js'
const {PI,sin,cos,max,min,abs,hypot,atan2,sqrt,exp}=Math,tau=2*PI
const clamp=(x,a=0,b=1)=>max(a,min(b,x)),mix=(a,b,v)=>a+v*(b-a)
const smooth=(x,a=0,b=1)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)}
const cream=0xfff1dc,white=0xfffbeb,ink=0x371e23,nut=0x643223,ginger=0xe76723,
      amber=0xffa83b,chestnut=0x98401f,sole=0xd28757,apricot=0xffbc69,coal=0x523a38
const hex=new Map()
function tint(n){
 if(!hex.has(n))hex.set(n,new T.Color(n))
 return hex.get(n)
}
function makeRig(){
 const p=[],n=[],c=[],j=[],w=[],ix=[],bones=[],hair=[],v=new T.Vector3(),vn=new T.Vector3()
 const normal=new T.Matrix3(),mat=new T.Matrix4(),rot=new T.Quaternion(),sca=new T.Vector3()
 const geom=new T.BufferGeometry(),matte=new T.MeshStandardMaterial({vertexColors:true,roughness:.81})
 const skin=new T.SkinnedMesh(geom,matte)
 function joint(base,name,x=0,y=0,z=0){
  const bone=new T.Bone();bone.position.set(x,y,z);base.add(bone)
  bone.name=name;bone.slot=bones.length;bones.push(bone)
  return bone
 }
 const root=joint(skin,'살구 · 발걸음')
 function attach(node,g,col,x=0,y=0,z=0,sx=1,sy=1,sz=1,rx=0,ry=0,rz=0,skinAt=null){
  node.updateWorldMatrix(true,false)
  mat.compose(v.set(x,y,z),rot.setFromEuler(new T.Euler(rx,ry,rz)),sca.set(sx,sy,sz)).premultiply(node.matrixWorld)
  normal.getNormalMatrix(mat)
  const a=g.attributes.position,d=g.attributes.normal,start=p.length/3
  const region=field(node.name,col,sx,a.count)
  for(let k=0;k<a.count;k++){
   v.fromBufferAttribute(a,k)
   hair.push(v.x,v.y,v.z,region)
   const paint=typeof col==='function'?col(v.x,v.y,v.z,k):col
   const color=typeof paint==='number'?tint(paint):paint
   const blend=skinAt?skinAt(v,k):null
   v.applyMatrix4(mat);vn.fromBufferAttribute(d,k).applyMatrix3(normal).normalize()
   const light=.955+.069*vn.y
   c.push(color.r*light,color.g*light,color.b*light);p.push(v.x,v.y,v.z);n.push(vn.x,vn.y,vn.z)
   j.push(blend?blend[0]:node.slot,blend?blend[1]:0,0,0);w.push(blend?1-blend[2]:1,blend?blend[2]:0,0,0)
  }
  if(g.index)for(const id of g.index.array)ix.push(start+id)
  else for(let k=0;k<a.count;k++)ix.push(start+k)
 }
 const library=new Map()
 function blob(node,col,x,y,z,w,h,d,rx=0,ry=0,rz=0,res=12){
  if(!library.has(res))library.set(res,new T.SphereGeometry(1,res,Math.max(6,Math.round(res*.67))))
  attach(node,library.get(res),col,x,y,z,w,h,d,rx,ry,rz)
 }
 function line(node,col,r,pts,segments=9){
  const curve=new T.CatmullRomCurve3(pts.map(a=>new T.Vector3(...a)))
  attach(node,new T.TubeGeometry(curve,segments,r,5),col)
 }
 function finish(){
  geom.setAttribute('pelage',new T.Float32BufferAttribute(hair,4))
  geom.setAttribute('position',new T.Float32BufferAttribute(p,3));geom.setAttribute('normal',new T.Float32BufferAttribute(n,3))
  geom.setAttribute('color',new T.Float32BufferAttribute(c,3));geom.setAttribute('skinIndex',new T.Uint16BufferAttribute(j,4))
  geom.setAttribute('skinWeight',new T.Float32BufferAttribute(w,4));geom.setIndex(ix)
  skin.updateMatrixWorld(true);skin.bind(new T.Skeleton(bones))
  skin.castShadow=skin.receiveShadow=true
  skin.name='살구 · 삼색 고양이'
  skin.boundingSphere=new T.Sphere(new T.Vector3(0,.31,0),.99)
  return skin
 }
 return {attach,joint,blob,line,finish,root}
}
function tailOf({joint,attach},body){
 const joints=[],size=.055,steps=8
 let last=joint(body,'살구 · 꼬리뿌리',0,.021,-.137)
 joints.push(last)
 for(let i=1;i<=steps;i++)joints.push(last=joint(last,'꼬리 '+i,0,size,0))
 const rings=steps*4,axis=10,pts=[],idx=[],rows=[]
 for(let i=0;i<=rings;i++){
  const t=i/rings,r=(.032+.003*sin(PI*t*1.2))*(i===rings?.08:i===rings-1?.81:i===rings-2?.94:1)
  for(let m=0;m<axis;m++){
   const a=m*tau/axis
   pts.push(r*sin(a),steps*size*t,r*cos(a));rows.push(t)
   if(i<rings){
    const s=i*axis+m,b=i*axis+(m+1)%axis
    idx.push(s,b,b+axis,s,b+axis,s+axis)
   }
  }
 }
 const shape=new T.BufferGeometry()
 shape.setAttribute('position',new T.Float32BufferAttribute(pts,3))
 shape.setIndex(idx);shape.computeVertexNormals()
 const color=(x,y,z,k)=>{
  const t=rows[k]
  return t>=.904?cream:t>=.79||t>.51&&t<.612||t>.20&&t<.30?coal:t>.624?ginger:amber
 }
 attach(joints[0],shape,color,0,0,0,1,1,1,0,0,0,(v,k)=>{
  const t=rows[k]*steps,i=min(steps-1,Math.floor(t))
  return [joints[i].slot,joints[i+1].slot,t-i]
 })
 return joints
}
function earOf({joint,blob,attach},head,s){
 const ear=joint(head,'살구 · 귀 '+s,.096*s,.077,-.01)
 const wall=new T.SphereGeometry(1,18,12),P=wall.attributes.position
 for(let i=0;i<P.count;i++){
  const h=(P.getY(i)+1)/2
  P.setXYZ(i,P.getX(i)*(.99-.8*h)*.092+s*(h-.32)*.076,(h-.26)*.16,P.getZ(i)*(.83-.64*h)*.067)
 }
 wall.computeVertexNormals()
 attach(ear,wall,(x,y,z)=>y>.105?chestnut:s===1?coal:ginger)
 const inside=new T.SphereGeometry(1,14,9),v=inside.attributes.position
 for(let i=0;i<v.count;i++){
  const h=(v.getY(i)+1)/2
  v.setXYZ(i,v.getX(i)*(.056-.043*h)+s*h*.042,h*.10+.003,.042-.019*h+v.getZ(i)*.009)
 }
 inside.computeVertexNormals();attach(ear,inside,(x,y)=>y>.071?0xe47255:0xffb78b)
 blob(ear,cream,.046*s,.015,.025,.017,.036,.012,0,0,-s*.49,8)
 return ear
}
function faceOf(rig,spine){
 const {joint,blob,line}=rig,head=joint(spine,'살구 · 얼굴',0,.126,.144),eyes=[],ears=[]
 // Wide soft cheeks and an asymmetrical white blaze.
 const patch=(x,y,z)=>{
  const side=x>.105?coal:ginger
  if(z<.04&&y<-.41)return cream
  const mark=max(.043,.34-.35*y)
  if(y>.22&&abs(x-.11)>mark||abs(x)>.84&&y>-.19||z<.02&&y>.12){
   if(x<-.32&&y>.33&&y<.42||x<-.32&&y>.58&&y<.67)return chestnut
   if(x>.36&&y>.51&&y<.6)return nut
   return side
  }
  return y<-.63?cream:white
 }
 blob(head,patch,0,0,0,.16,.138,.143,0,0,0,42)
 for(const s of [-1,1]){
  ears.push(earOf(rig,head,s))
  blob(head,white,s*.065,-.038,.047,.096,.077,.094,0,s*.1,s*.11,18)
  const eye=joint(head,'살구 · 눈 '+s,s*.069,.011,.121)
  eye.rotation.y=s*.38;eyes.push(eye)
  blob(eye,0x532719,0,0,0,.0325,.041,.012,0,0,s*-.075,18)
  blob(eye,(x,y)=>y<-.54?0xd78a2d:y<-.23?0x824d24:0x321e1d,0,-.004,.005,.0298,.0375,.013,0,0,0,18)
  blob(eye,0x1e151b,-s*.001,.002,.011,.0208,.0303,.012,0,0,0,14)
  blob(eye,0xffffff,-.009,.016,.022,.0095,.0106,.004,0,0,0,10)
  blob(eye,0xffefbc,.014,-.012,.021,.0045,.0045,.003,0,0,0,8)
  line(head,s===1?0x4e3022:chestnut,.0041,[[.052*s,.061,.119],[.067*s,.069,.111],[.086*s,.066,.095]],6)
  blob(head,0xffb992,.1*s,-.039,.134,.023,.012,.005,0,.45*s,0,10)
  blob(head,white,.024*s,-.041,.128,.0395,.03,.033,0,.3*s,0,16)
  line(head,ink,.0024,[[0,-.036,.165],[.008*s,-.047,.164],[.018*s,-.05,.163],[.028*s,-.045,.162]],7)
  for(const k of [-1,1]){
   line(head,0x85553e,.00129,[[.119*s,-.045+k*.009,.113],[.157*s,-.045+k*.015,.123],[.199*s,-.049+k*.027,.103]],5)
  }
 }
 blob(head,0x7b3823,0,-.028,.159,.015,.011,.009)
 blob(head,0xf68e71,-.002,-.025,.166,.011,.0068,.004)
 return {head,eyes,ears}
}
export function calico(){
 const f=makeRig(),{root,joint,blob,attach}=f
 const spine=joint(root,'살구 · 몸',0,.207,0)
 blob(spine,(x,y,z)=>y<-.28||z>.55?cream:z<-.34?coal:y>.44&&z<.26?ginger:white,0,.012,0,.119,.126,.213,0,0,0,28)
 blob(spine,white,0,.058,.119,.111,.115,.102,0,0,0,16)
 const tie=joint(spine,'살구 · 깃',0,.081,.15)
 attach(tie,new T.TorusGeometry(.093,.017,8,22),0x13827e,0,0,0,1,1,1,1.37,0,0)
 const bell=joint(spine,'살구 · 방울',0,.036,.199)
 blob(bell,0xf29d1f,0,-.016,.01,.024,.026,.022)
 blob(bell,0xfff0a0,-.008,-.009,.029,.009,.006,.005)
 blob(bell,0x925021,0,-.022,.032,.009,.004,.003,0,0,0,8)
 const {head,eyes,ears}=faceOf(f,spine)
 const tail=tailOf(f,spine)
 const legs=[]
 for(const side of [-1,1])for(const fore of [-1,1]){
  const x=.068*side,z=fore*.129
  const leg=joint(root,'살구 · 다리',x,.2,z),shin=joint(leg,'살구 · 발목',0,-.115,0),paw=joint(shin,'살구 · 발',0,-.114,0)
  blob(leg,fore===1?(side===1?cream:ginger):coal,0,-.044,0,.049,.091,fore===1?.053:.076,0,0,0,15)
  blob(shin,side===1&&fore===-1?ginger:white,0,-.049,.002,.033,.079,.035,0,0,0,12)
  blob(paw,cream,0,.001,.009,.042,.034,.056,0,0,0,14)
  blob(paw,white,0,-.005,.026,.041,.027,.039,0,0,0,10)
  legs.push({leg,shin,paw,side,fore,x,z})
 }
 const skin=f.finish()
 // Solve the two segments in the root's frame, then leave the toe horizontal.
 const axis=new T.Vector3(0,-1,0),a=new T.Vector3(),b=new T.Vector3(),u=new T.Vector3(),knee=new T.Vector3()
 const q=new T.Quaternion(),qi=new T.Quaternion()
 function foot(k,h,dx,dy,dz){
  const {leg,shin,paw,x,z,fore}=k
  leg.position.set(x,h,z)
  a.set(dx,dy-h,dz)
  let d=a.length()
  const len=clamp(d,.012,.2289)
  if(d>.2289||d<.012){a.setLength(len);d=len}
  const reach=(d*d+.115**2-.114**2)/(2*d),bend=sqrt(max(0,.115**2-reach**2))
  u.copy(a).normalize()
  b.set(0,0,-fore).addScaledVector(u,fore*u.z).normalize()
  knee.copy(u).multiplyScalar(reach).addScaledVector(b,bend)
  leg.quaternion.setFromUnitVectors(axis,knee.normalize())
  qi.copy(leg.quaternion).invert()
  a.addScaledVector(knee,-.115).normalize()
  q.setFromUnitVectors(axis,a)
  shin.quaternion.copy(qi).multiply(q)
  paw.quaternion.copy(q).invert()
 }
 function pose({t,x,z,yaw,distance,length,energy,crouch,reach,side,lift,curious,look,calm,blink}){
  root.position.set(x,0,z);root.rotation.y=yaw
  const breathe=calm?0:.004*sin(t*3.17)
  const stride=length/7,phase=distance/stride
  const bob=-.014*energy*(.6+.4*cos(phase*4*PI))
  const height=.207+breathe+bob-.041*crouch+.018*lift
  spine.position.y=height
  spine.rotation.x=-.025+.23*crouch-.06*lift+.036*sin(phase*tau)*energy
  spine.rotation.z=(.041*sin(phase*tau)+.018)*energy-.046*reach*side
  bell.rotation.z=calm?0:.1*sin(t*3)+.17*energy*sin(phase*tau)
  head.rotation.order='YXZ'
  head.rotation.y=clamp(look,-.82,.82)+energy*.029*sin(phase*tau)
  head.rotation.x=-.192+.553*crouch-.042*lift+.074*energy
  head.rotation.z=curious*.205+.031*energy*cos(phase*tau)
  for(let i=0;i<2;i++){
   const s=i*2-1
   ears[i].rotation.z=s*(calm?0:.29*max(0,sin(i*1.7+4.44*t))**18+.18*crouch)
   ears[i].rotation.x=.24*reach
   eyes[i].scale.y=max(.033,1-blink)
  }
  for(let i=0;i<tail.length;i++){
   const bone=tail[i]
   bone.rotation.x=i===0?-1.22-.44*energy:i<6?.281-.058*energy:-.075
   const twist=.77*energy*side+(1-energy)*(1.08*cos(yaw)+.119*curious)
   bone.rotation.z=i===0?twist:i>5?-.431*twist:.063*sin(3*t-.59*i)
  }
  for(const k of legs){
   const f=k.fore,s=k.side,u=(phase+(s*f>0?.23:.73))%1
   const strike=clamp((u-.5)*2)
   const strideOffset=(.25-u+smooth(strike))*stride*energy
   const up=sin(strike*PI)*.047*energy
   const swat=f>0&&s===-side?reach:0
   foot(k,height-.005-.021*f*crouch,.059*s*swat,
    .034+up+.083*swat+.028*lift*Number(f===1),
    strideOffset+swat*.012+.017*f*crouch)
  }
  skin.boundingSphere.center.set(x,.259,z)
 }
 return {skin,pose}
}