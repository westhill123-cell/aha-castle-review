import * as T from './lib/three.module.js'
import {buildTown} from './town/world.js'
import {buildMarket} from './promenade/market.js'
import {divideStreet} from './district.js'
import {observation} from './14_Shadow/sundial.js'
import {journey} from './story.js'
import {daylight} from './daylight.js'
import {makeClock} from './clock/model.js'
export const stops=[
 {name:'장터',x:-4.22,z:11.796,y:1.645,px:-1.88,pz:13.55},
 {name:'혜정교',x:1.88,z:6.15,y:.717,px:.7,pz:7.49},
 {name:'앙부일구',x:0,z:0,y:1.26,px:.16,pz:2.82}]
const clamp=T.MathUtils.clamp
const tau=Math.PI*2,wrap=a=>Math.atan2(Math.sin(a),Math.cos(a))
function mesh(parent,g,color,x,y,z,opts={}){
 const m=new T.Mesh(g,new T.MeshStandardMaterial({color,...opts}))
 m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;parent.add(m);return m
}
function plinth(scene,x,z,s){
 const group=new T.Group();group.position.set(x,0,z);group.scale.setScalar(s);scene.add(group)
 for(const [h,r1,r2,y,c] of [[.12,.93,1,.06,0x8a8780],[.065,.83,.94,.1525,0xc8c1af],[.31,.71,.8,.34,0xbcb4a4],[.08,.85,.73,.53,0xebe1c9],[.06,.89,.9,.6,0xd6ccbb]]){
  mesh(group,new T.CylinderGeometry(r1,r2,h,12),c,0,y,0)
 }
 return group
}
export function buildWalk(promMarket=null){
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(60,1,.055,160)
 scene.background=new T.Color(0xa4d5e6)
 scene.fog=new T.FogExp2(0xc6e2e4,.017)
 const sky=new T.Mesh(new T.SphereGeometry(122,48,24),new T.ShaderMaterial({
 side:T.BackSide,depthWrite:false,uniforms:{source:{value:new T.Vector3()},warmth:{value:1},disc:{value:promMarket?1:0}},
 vertexShader:'varying vec3 dir; void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec3 dir;uniform vec3 source;uniform float warmth;uniform float disc;
 float hash(vec2 p){return fract(sin(dot(p,vec2(177.1,37.2)))*41342.71);}
 float n(vec2 p){vec2 a=floor(p),b=fract(p);b=b*b*(3.-2.*b);return mix(mix(hash(a),hash(a+vec2(1,0)),b.x),mix(hash(a+vec2(0,1)),hash(a+1.),b.x),b.y);}
 void main(){
 vec3 d=normalize(dir);float y=max(0.,d.y);
 vec3 sky=mix(vec3(1.,.934,.747),vec3(.135,.608,.84),smoothstep(.0,.55,pow(y,.85)));
 vec2 p=d.xz/(y+.08)*2.1;
 float cloud=n(p)*.54+n(p*2.8)*.28+n(p*5.7)*.13+n(p*13.)*.05;
 if(disc>.1)cloud*=.57+.43*smoothstep(.13,.55,length(d-normalize(source)));
 sky=mix(sky,vec3(1.,.991,.934),smoothstep(.52,.74,cloud)*.93*smoothstep(.01,.18,y));
 float v=max(0.,dot(d,normalize(source)));sky+=vec3(.68,.44,.19)*pow(v,13.)*(1.-disc*.51);
 if(disc>.1){
  float a=length(d-normalize(source));
  sky=mix(sky,vec3(1.,.708,.269),.93*exp(-a*5.));
  sky+=vec3(.4,.016,-.14)*exp(-abs(a-.087)*92.);
  sky=mix(sky,vec3(1.,.985,.727),1.-smoothstep(.069,.074,a));
 }
 gl_FragColor=vec4(sky+vec3(.072,.008,-.063)*warmth*(1.-y),1.);}`}))
 sky.renderOrder=-100;scene.add(sky)
 const fill=new T.HemisphereLight(0xfff9ee,0xcdbbb4,2.06);scene.add(fill)
 const key=new T.DirectionalLight(0xffedcc,2.35);key.position.set(-10,19,15);key.target.position.set(0,0,5)
 key.castShadow=true;key.shadow.mapSize.set(2048,2048)
 Object.assign(key.shadow.camera,{left:-19,right:19,top:19,bottom:-19,near:.2,far:60});key.shadow.camera.updateProjectionMatrix()
 key.shadow.bias=-.00023;key.shadow.normalBias=.017;scene.add(key,key.target)
 const town=buildTown(scene,!!promMarket),market=(promMarket||buildMarket)(scene)
 const sun=makeClock();sun.update(10,0)
 const dial=plinth(scene,0,0,1)
 sun.group.position.y=.63;dial.add(sun.group)
 const table=plinth(scene,1.88,6.15,.76)
 mesh(table,new T.CylinderGeometry(.8,.8,.115,48),0xa06531,0,.69,0)
 mesh(table,new T.CylinderGeometry(.73,.73,.042,48),0xffdf99,0,.77,0)
 mesh(table,new T.CylinderGeometry(.024,.042,.345,16),0x653320,0,.961,0)
 mesh(table,new T.SphereGeometry(.041,16,10),0xffb542,0,1.142,0)
 const line=mesh(table,new T.BoxGeometry(.047,.005,1),0x624e38,0,.798,0)
 const point=mesh(table,new T.CylinderGeometry(.042,.042,.005,24),0x624e38,0,.799,0)
 for(const o of [line,point])o.castShadow=false
 for(const r of [.26,.45,.69]){const circle=mesh(table,new T.RingGeometry(r-.005,r,72),0xc08946,0,.793,0);circle.rotation.x=-Math.PI/2;circle.castShadow=false}
 const records=[9,12,15].map((h,i)=>{
  const pos=observation(37.57,h,.35).shadow
  const gem=mesh(table,new T.CylinderGeometry(.063,.063,.008,32),[0xc23e1c,0x006350,0x572488][i],pos.east,.807,-pos.north)
  const path=new T.Shape()
  for(let k=0;k<10;k++){
   const a=k*Math.PI/5,d=k%2?.022:.049
   path[k?'lineTo':'moveTo'](Math.sin(a)*d,Math.cos(a)*d)
  }
  path.closePath()
  const star=new T.Mesh(new T.ShapeGeometry(path),new T.MeshBasicMaterial({color:0xfff5bc,side:T.DoubleSide}))
  star.rotation.x=-Math.PI/2;star.position.y=.006;gem.add(star);gem.castShadow=false;gem.visible=false
  return gem
 })
 if(promMarket){
  const day=daylight({sun,dial,table,records,line,point,key,sky,fill})
  return {scene,cam,market,town,sky,key,fill,day}
 }
 const story=journey(scene,cam,market,key,sky,sun,fill)
 const prepareStreet=divideStreet(scene,market,key)
 let freeFov=56
 const leaves=[]
 for(let i=0;i<34;i++){
  const m=mesh(scene,new T.OctahedronGeometry(.071),i%3===0?0xc25527:0xffbc3b,0,0,0)
  m.scale.set(1,.19,.52);m.castShadow=m.receiveShadow=false;leaves.push(m)
 }
 let x=-1.44,z=14.55,yaw=-.53,pitch=-.135,route=null,target=-1,aim=null,bob=0,angular=0
 const lookPoint=new T.Vector3()
 const keys=new Set()
 let axis={x:0,y:0}
 function reset(){x=-1.44;z=14.55;yaw=-.53;pitch=-.135;route=null;aim=null;keys.clear();axis.x=axis.y=0}
 function turn(dx,dy){
  route=null;aim=null;yaw=wrap(yaw+dx);pitch=clamp(pitch+dy,-1.05,.66)
 }
 function face(j){
  const p=stops[j]
  aim={yaw:Math.atan2(p.x-x,z-p.z),pitch:Math.atan2(p.y-1.66,Math.hypot(p.x-x,p.z-z))-.065}
 }
 function distance(j){const p=stops[j];return Math.hypot(p.x-x,p.z-z)}
 function navigate(j){
  target=j;aim=null;route=[]
  const p=stops[j],north=p.pz<z
  if(z<1.55&&Math.abs(x)>1&&p.pz>2)route.push([x,2])
  if(p.pz<9.3&&z>9.3)route.push([0,9.45])
  if(p.pz>=9.3&&z<9.3)route.push([0,9.45])
  if(north&&p.pz<3.5&&z>3.5)route.push([0,3.3])
  if(!north&&p.pz>3.5&&z<=3.5)route.push([0,3.15])
  if(j===2&&z<=.5&&Math.abs(x)<1.3)route.unshift([1.75,-1.35],[1.75,1.5])
  if(j===2&&z<1&&Math.abs(x)>=1.3)route.unshift([x,1.7])
  if(z<1.6){
   const side=x<0?-1:1
   route=[[1.85*side,z],[1.85*side,1.9],[0,2.87]]
   if(j===0)route.push([0,9.45])
  }
  if(z>3.25&&z<8.75&&x>.78){
   const south=z>6.15?1:-1
   route=[[x,6.15+south*1.32],[0,6.15+south*1.32]]
   if(j===0)route.push([0,9.45])
  }
  if(z>=8.75&&j!==0)route=[[0,9.55]]
  route.push([p.px,p.pz])
 }
 function move(dx,dz,auto){
  let a=x+dx,b=clamp(z+dz,-4.8,19.3)
  if(Math.abs(a)>2.26&&((z<3.3&&b>=3.3)||(z>8.7&&b<=8.7)))b=z
  const limit=b>3.25&&b<8.75?2.26:4.08
  a=clamp(a,-limit,limit)
  for(const [mx,mz,r] of [[0,0,1.37],[1.88,6.15,1.02],[-4.22,12,.78]]){
   const d=Math.hypot(a-mx,b-mz)
   if(d<r){a=mx+(d>1e-6?(a-mx)/d:1)*r;b=mz+(d>1e-6?(b-mz)/d:0)*r}
  }
  x=clamp(a,-limit,limit);z=b
 }
 function tick(dt,t,reduce,j,arrived){
  const k=v=>Number(keys.has(v))
  let forward=k('KeyW')+k('ArrowUp')-k('KeyS')-k('ArrowDown')-axis.y,right=k('KeyD')-k('KeyA')+axis.x
  angular=k('ArrowRight')-k('ArrowLeft')
  const amount=Math.min(1,Math.hypot(forward,right))
  if(amount||angular){aim=null;route=null}
  if(angular)turn(angular*1.65*dt,0)
  let walking=false
  if(route?.length){
   const [a,b]=route[0],d=Math.hypot(a-x,b-z),v=Math.min(d,dt*(reduce?3.64:1.54))
   if(d>.033){
    const heading=Math.atan2(a-x,z-b)
    yaw=wrap(yaw+wrap(heading-yaw)*(1-Math.exp(-dt*5.2)))
    pitch+=(-.145-pitch)*(1-Math.exp(-dt*4))
    move((a-x)/d*v,(b-z)/d*v,true);walking=true
   }else{
    route.shift()
    if(!route.length){route=null;face(target);arrived(target)}
   }
  }else if(amount){
   const v=2.35*dt/Math.max(1,Math.hypot(forward,right))
   move((Math.sin(yaw)*forward+Math.cos(yaw)*right)*v,(-Math.cos(yaw)*forward+Math.sin(yaw)*right)*v)
   walking=true
  }
  if(aim){
   const f=1-Math.exp(-dt*6.5)
   yaw=wrap(yaw+wrap(aim.yaw-yaw)*f);pitch+=(aim.pitch-pitch)*f
  }
  bob+=(Number(walking&&!reduce)-bob)*Math.min(dt*9,1)
  cam.position.set(x,1.62+Math.sin(t*10)*.034*bob,z)
  cam.rotation.set(pitch,-yaw,0,'YXZ')
  cam.updateMatrixWorld()
  sky.position.copy(cam.position)
  market.update(reduce?0:t,null,t,reduce)
  story.update(t,dt,reduce,x,z,freeFov)
  prepareStreet(cam)
  const u=key.position.clone().sub(key.target.position).multiplyScalar(-.35/key.position.y)
  line.scale.z=Math.hypot(u.x,u.z);line.rotation.y=Math.atan2(u.x,u.z);line.position.set(u.x/2,.798,u.z/2);point.position.set(u.x,.799,u.z)
  town?.update?.(reduce?0:t)
  leaves.forEach((m,i)=>{
   const u=reduce?i/34:(t*.112+i*.615)%1
   m.position.set(-5.7+((i*1.31)%10)+Math.sin(i+u*8),7*(1-u),-5+(i*3.81)%25)
   m.rotation.set(u*12,i+u*7,u*16)
  })
  const p=stops[j]
  lookPoint.set(p.x,p.y+.62,p.z).applyMatrix4(cam.matrixWorldInverse)
  const front=lookPoint.z<-.2;lookPoint.applyMatrix4(cam.projectionMatrix)
  return {front,u:(lookPoint.x+1)/2,v:(1-lookPoint.y)/2,moving:!!route,walking,d:distance(j),yaw}
 }
 function pick(x,y){
  let best=-1,r=.155
  for(const [i,p] of stops.entries()){
   const v=new T.Vector3(p.x,p.y,p.z).project(cam)
   if(v.z>1||v.z<0)continue
   const d=Math.hypot((x-(1+v.x)/2)*cam.aspect,y-(1-v.y)/2)
   if(d<r){best=i;r=d}
  }
  return best
 }
 return {story,scene,cam,axis,
  marks(hours){records.forEach((m,i)=>m.visible=hours.includes(9+3*i))},
  orient(i){face(i);yaw=aim.yaw;pitch=aim.pitch},keys,reset,tick,turn,face,distance,navigate,pick,
 stop(){route=null;keys.clear();axis.x=axis.y=0},get moving(){return !!route},
 resize(w,h){cam.aspect=w/h;freeFov=cam.fov=w<h?68:56;cam.updateProjectionMatrix()}}
}
