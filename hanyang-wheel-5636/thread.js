// A continuous path between two quiet patches of ground. Keep feet, shadows,
// rolling yarn and the length of the laid-out thread in one physical space.
import * as T from './lib/three.module.js'
import {calico} from './calico.js'
const {PI,sin,cos,min,max,hypot,abs,atan2}=Math,tau=PI*2
const clamp=(x,a=0,b=1)=>max(a,min(b,x)),wrap=a=>atan2(sin(a),cos(a))
const smooth=(v,a=0,b=1)=>{v=clamp((v-a)/(b-a));return v*v*(3-2*v)}
const distance=3.33,angle=1.755,dx=sin(angle),dz=cos(angle),radius=.108,lead=.224
const x0=-.599,z0=17.245,range=distance-2*lead
function road(at,offset=0,y=0){
 return new T.Vector3(x0+dx*at-dz*offset,y,z0+dz*at+dx*offset)
}
function thread(at){
 return road(lead+range*at,.265+.023*sin(at*tau*2)+.013*sin(at*tau*4.5),.017)
}
function yarn(){
 const shape=new T.SphereGeometry(.988,48,32),a=shape.attributes.position
 // A canvas ball of cotton thread with crossing groups of tightly wound strands.
 const cols=[],ridge=new Float32Array(a.count),axis=[new T.Vector3(.47,.8,.3),new T.Vector3(-.7,.34,-.2),new T.Vector3(.6,.44,-.65),new T.Vector3(.49,-.86,-.04)]
 axis.forEach(k=>k.normalize())
 const p=new T.Vector3(),color=new T.Color(),ruby=new T.Color(0xba1e31),red=new T.Color(0xf54127),salmon=new T.Color(0xff9072)
 for(let k=0;k<a.count;k++){
  p.fromBufferAttribute(a,k)
  const band=axis.map(v=>p.dot(v))
  let lane=0
  for(let i=1;i<4;i++)if(abs(band[i])<.215)lane=i
  const glow=.5+.5*cos(band[lane]*64)
  ridge[k]=glow
  color.copy(ruby).lerp(red,.44+.48*glow).lerp(salmon,.34*glow*glow)
  cols.push(...color.toArray());p.setLength(radius*(.968+glow*.032));a.setXYZ(k,p.x,p.y,p.z)
 }
 shape.setAttribute('color',new T.Float32BufferAttribute(cols,3));shape.computeVertexNormals()
 const ball=new T.Mesh(shape,new T.MeshStandardMaterial({vertexColors:true,roughness:.94}))
 ball.castShadow=ball.receiveShadow=true;ball.name='도르르 실뭉치'
 const path=new T.CatmullRomCurve3(Array.from({length:60},(_,j)=>thread(j/59)))
 const line=new T.Mesh(new T.TubeGeometry(path,128,.0075,6,false),new T.MeshStandardMaterial({color:0xe53c26,roughness:.93}))
 line.receiveShadow=true;line.name='옷감집에 닿은 실'
 let previous
 function dye(ink){
  if(!ink||previous===ink)return
  previous=ink
  red.set(ink);ruby.copy(red).multiplyScalar(.31)
  salmon.copy(red).lerp(new T.Color(0xfff2d6),.41)
  const attr=shape.attributes.color
  for(let i=0;i<ridge.length;i++){
   const f=ridge[i]
   color.copy(ruby).lerp(red,.33+.67*f).lerp(salmon,.34*f*f)
   attr.setXYZ(i,color.r,color.g,color.b)
  }
  attr.needsUpdate=true;line.material.color.copy(red)
 }
 return {ball,line,dye}
}
function shades(parent){
 const shape=new T.PlaneGeometry(2,2).rotateX(-PI/2)
 shape.setAttribute('yarn',new T.InstancedBufferAttribute(new Float32Array([0,1]),1))
 const spark={value:0}
 const m=new T.InstancedMesh(shape,
  new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{spark},
   vertexShader:`attribute float yarn;varying vec2 q;varying float ball;
    void main(){
     q=uv*2.-1.;ball=yarn;
     gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);
    }`,
   fragmentShader:`varying vec2 q;varying float ball;uniform float spark;
    void main(){
     float d=length(q),s=1.-smoothstep(.03,1.,d*(1.+.67605634*ball));
     float shade=.54*s*s;
     float ring=abs(d-(.54+.405*spark));
     float bloom=(1.-smoothstep(.008,.039,ring))+.31*(1.-smoothstep(.02,.125,ring));
     float lit=ball*.73*bloom*sin(3.141592*spark);
     gl_FragColor=vec4(mix(vec3(.16,.075,.045),vec3(1.,.934,.573),lit/max(.001,shade+lit)),shade+lit);
    }`
  }),2)
 m.frustumCulled=false;m.instanceMatrix.setUsage(T.DynamicDrawUsage)
 const mat=new T.Matrix4();parent.add(m)
 return (x,z,wind,phase)=>{
  spark.value=phase
  m.setMatrixAt(0,mat.makeScale(.32,1,.325).setPosition(x,.013,z))
  m.setMatrixAt(1,mat.makeScale(.238,1,.238).setPosition(wind.x,.013,wind.z))
  m.instanceMatrix.needsUpdate=true
 }
}
export function threadGame(scene){
 const group=new T.Group(),cat=calico(),{ball,line,dye}=yarn()
 group.name='살구와 실뭉치';scene.add(group);group.add(cat.skin,ball,line)
 const shade=shades(group)
 const pivot=new T.Vector3(dz,0,-dx),nose=new T.Vector3()
 const turn=angle-PI,ends=[.43,-1.026]
 let offered=false,rest=0
 let since=-12,side=-1,found=true,together=false,showAfter=false,unwound=false,played=false
 function sample(t){
  const u=t-since
  const q=clamp((u-.645)/2.172),edge=.17
  const run=(q<edge?.5*q*q/edge:q>1-edge?1-edge-.5*(1-q)**2/edge:q-edge/2)/(1-edge)
  const tossed=clamp((u-.48)/2.016)
  const ballStep=1-(1-tossed)**1.205
  const active=side===1
  const walk=active?run:1-run,spin=active?ballStep:1-ballStep
  return {u,run,spin,walk}
 }
 function hit(ray){
  if(!group.visible||ray.ray.origin.distanceToSquared(nose)>43)return 0
  const a=ray.intersectObject(ball,false)[0]
  const b=ray.intersectObject(cat.skin,false)[0]
  if(a||b)return min(a?.distance??99,b?.distance??99)
  // Round small paws and the rolled ball up to a comfortable touch target.
  const d=ray.ray.origin.distanceTo(nose)
  const h=ray.ray.distanceToPoint(nose),g=ray.ray.distanceToPoint(ball.position)
  if(h<min(.257,.147+.026*d))return d
  if(g<min(.244,.113+.03*d))return ray.ray.origin.distanceTo(ball.position)
  return 0
 }
 function play(t,viewer,reduced){
  if(t-since<3.12)return
  side=found?1:-1
  found=!found;since=t;played=true;showAfter=reduced
  together=!reduced&&viewer.z>18.28&&viewer.x<1.78&&viewer.x>-2.37
  return true
 }
 function follow(t){
  if(!together)return null
  // Aim between them and compensate for the smoothed 0.18 s turn of the head.
  const {walk,spin,u}=sample(t+.175)
  if(u>=3.61){together=false;return null}
  const settle=smooth(u,2.54,3.25)
  const target=road(walk*distance-(side===1?.191:-.113),0,.585).lerp(thread(spin),side===1?.376:.47)
  return target.lerp(side===1?road(distance+1.34,0,1.015):road(0,0,.926),settle)
 }
 function update(t,viewer,reduced,visible){
  group.visible=visible
  if(!visible)return
  const {u,run,spin,walk}=sample(t)
  if(played&&side===1&&spin===1)unwound=true
  const energy=smooth(run,.01,.075)*(1-smooth(run,.925,.99))
  const to=side===1?angle:turn,begin=ends[side===1?0:1],end=ends[side===1?1:0]
  const yaw=begin+wrap(to-begin)*smooth(u,0,.385)+wrap(end-to)*smooth(u,2.778,3.189)
  const crouch=smooth(u,.087,.33)*(1-smooth(u,.512,.724))
  const reach=smooth(u,.29,.47)*(1-smooth(u,.505,.646))
  const lift=smooth(u,.62,.743)*(1-smooth(u,.74,.97))
  const v=road(walk*distance),time=reduced?0:t
  const gaze=clamp(wrap(atan2(viewer.x-v.x,viewer.z-v.z)-yaw),-.78,.78)
  const cur=reduced?0:.77*max(0,sin(1.38*t))**4-.31*max(0,cos(1.81*t))**6
  const blink=reduced?0:max(0,cos(.11+t*2.13))**134
  // Once, at the entrance, let the kitten glance from its visitor to the
  // ball. As soon as the visitor takes over, the normal chase has priority.
  if(offered&&!played&&!reduced&&t<3.1)rest=t
  const first=rest>0&&t<3.1
  const peek=first?(1-smooth(t-rest,0,.21))*smooth(t,.875,1.442)*(1-smooth(t,1.965,2.494)):0
  const focus=smooth(u,0,.328)*(1-smooth(u,2.56,3.22))
  cat.pose({t:time,x:v.x,z:v.z,yaw,distance:walk*distance,length:distance,energy,crouch:crouch+.768*peek,reach,lift,
   side,curious:cur*(1-focus),look:(gaze*(1.-peek)+.738*peek)*(1-focus)-side*focus*(.17+.408*crouch),calm:reduced,blink})
  nose.copy(v);nose.y=.327;nose.x+=.144*sin(yaw);nose.z+=.144*cos(yaw)
  ball.position.copy(thread(spin));ball.position.y=radius+.012+.041*max(0,sin(PI*clamp((u-.485)/.336)))
  ball.quaternion.setFromAxisAngle(pivot,spin*range/radius)
  line.geometry.setDrawRange(0,Math.round(spin*128)*6*6);line.visible=spin>0
  shade(v.x,v.z,ball.position,first?clamp((t-1.236)/1.023+(t-rest)*4.):0)
 }
 function home(){
  since=-12;side=-1;found=true;together=showAfter=played=false
 }
 return {update,play,follow,hit,dye,home,stop:()=>{together=showAfter=false},
  get seen(){return unwound},
  invite(yes){offered=yes},
  offer(t){return showAfter&&t-since>2.96},
  find(){return side===1?road(distance+1.26,0,1):road(0,0,.926)}
 }
}