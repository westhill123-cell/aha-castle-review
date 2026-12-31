import * as T from './lib/three.module.js'
import {lanes} from './scenery.js'
import {makeGirl} from './friend/girl.js'
import {buildMarket} from './promenade/market.js'
import {buildWalk} from './walk.js'
import {threadGame} from './thread.js'
import {divideStreet} from './district.js'
import {swatchbook} from './town/merchant.js'
import {gateWorks} from './dawn/portal.js'
import {streetWeather} from './dawn/light.js'
import {innerWard} from './dawn/north.js'
import {grocer} from './dawn/greengrocer.js'
import {marketLight} from './town/autumn.js'
const {sin,cos,atan2,hypot,min,max,abs}=Math
const clamp=(x,a,b)=>max(a,min(b,x)),wrap=x=>atan2(sin(x),cos(x))
export const places=[
 {id:'yard',name:'닭 가족',label:'모이 주기',x:-1.34,y:.67,z:15.34,px:-.64,pz:17.52},
 {id:'cloth',name:'옷감집',label:'보자기 꾸미기',x:4.32,y:1.58,z:16.18,px:2.37,pz:16.52},
 {id:'river',name:'개울가',label:'잎배 띄우기',x:2.42,y:1.15,z:7.89,px:1.27,pz:8.02},
 {id:'tale',name:'다솜이',label:'한낮의 약속',x:-2.86,y:1.58,z:12.74,px:-1.81,pz:14.13},
 {id:'jar',name:'그릇집',label:'그릇 빚기',x:4.28,y:1.49,z:11.62,px:2.14,pz:11.73},
 {id:'gam',name:'감 가게',label:'곶감과 호랑이',x:-4.57,y:1.58,z:11.18,px:-2.04,pz:11.43},
 {id:'sun',name:'해시계',label:'그림자 움직이기',x:0,y:1.74,z:0,px:0,pz:1.96},
 {id:'gate',name:'성문',label:'천장 올려다보기',x:.01,y:2.74,z:-10.71,px:0,pz:-9.454},
 {id:'garden',name:'텃밭',label:'채소 거두기',x:-4.623,y:1.636,z:16.71,px:-2.379,pz:16.091},
 {id:'woodcut',name:'그림전',label:'목판화 찍기',x:-3.733,y:1.916,z:-24.35,px:-1.943,pz:-23.997},
 {id:'kites',name:'연 가게',label:'연 만들고 날리기',x:3.872,y:1.928,z:-23.733,px:1.767,pz:-23.429},
 {id:'chime',name:'팔각정',label:'물고기 풍경 울리기',x:1.323,y:2.834,z:-37.452,px:1.023,pz:-34.287}
]
import {route,ok,stepOnRoad} from './dawn/footpath.js'
export function promenade(){
 const env=buildWalk(scene=>buildMarket(scene,swatchbook()))
 const {scene,cam,town,market,sky}=env
 const gate=gateWorks(scene),pantry=grocer(scene)
 const decor=lanes(scene),kitten=threadGame(scene)
 const girl=makeGirl(),g=girl.group
 scene.add(g);g.position.set(-2.86,0,12.74)
 // Keep the full reach of both hands across the waving animation. Only the
 // street copy uses this envelope. The companion in the story has its own rig.
 const greeting=g.getObjectByName('Dasom · 한양 1434')
 greeting.boundingSphere=new T.Sphere(new T.Vector3(0,.619,0),1.06)
 greeting.frustumCulled=true
 const rim=new T.DirectionalLight(0xffd7ae,.72);rim.position.set(-8,4,-7);scene.add(rim)
 let speaker=null
 let x=0,z=19.38,yaw=innerWidth/innerHeight<.72?-.328:-.094,pitch=-.143,vx=0,vz=0,phase=0,pace=0,angularRate=0,path=[],dest=null,arriving=0
 const keys=new Set(),axis={x:0,y:0}
 const weather=streetWeather(env)
 const ward=innerWard(scene),prepareStreet=divideStreet(scene,market,env.key)
 const prepareMarket=marketLight(env,rim,decor.sign)
 const ground=new T.Plane(new T.Vector3(0,1,0),0)
 const ray=new T.Raycaster(),at=new T.Vector3()
 const step=new T.Mesh(new T.RingGeometry(.19,.216,48).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:0xfff3aa,transparent:true,depthWrite:false}))
 scene.add(step);step.visible=false
 // Keep the same light count on the walk, in the workshop and by the creek.
 // A change to the light count recompiles the whole village on smaller GPUs.
 let previousFill='walk'
 function bounce(camera){
  const opt=camera.userData,heat=opt.kilnLight||0
  const next=heat?'kiln':opt.loom?.site==='jar'?'jar':opt.picnic?'picnic':'walk'
  if(next===previousFill&&next!=='kiln')return
  previousFill=next
  if(next==='kiln'){
   rim.color.setHex(0xffae68);rim.intensity=.7+heat*1.87;rim.position.set(-.5,.61,.52)
  }else if(next==='jar'){
   rim.color.setHex(0xffe3bd);rim.intensity=1.43;rim.position.set(-7.5,5,-4.4)
  }else if(next==='picnic'){
   rim.color.setHex(0xffdfb3);rim.intensity=.93;rim.position.set(-7.6,5.5,-5.3)
  }else{
   rim.color.setHex(0xffd7ae);rim.intensity=.72;rim.position.set(-8,4,-7)
  }
 }
 function sceneTick(t,reduced,activeCamera){
  bounce(activeCamera)
  pantry.tick(activeCamera)
  const time=reduced?0:t
  const strolling=activeCamera===cam||activeCamera.userData.looking===true
  gate.tick(time)
  ward.tick(activeCamera,time,strolling&&!activeCamera.userData.flying)
  weather(time,strolling,activeCamera)
  market.update(time,strolling?activeCamera.position:null,t,reduced,activeCamera.userData.loom,speaker);town.update(time);decor.tick(time,strolling,activeCamera)
  sky.position.copy(activeCamera.position)
  const dir=atan2(x-g.position.x,z-g.position.z)
  const close=hypot(x-g.position.x,z-g.position.z)<.64
  g.rotation.y=.5+clamp(wrap(dir-.5),-.85,.85)*.77
  g.visible=!close&&strolling
  girl.update(time,{happy:.8,wave:reduced?0:T.MathUtils.smoothstep(cos(time*1.07),.28,.79),lookX:clamp(wrap(dir-g.rotation.y),-1,1),lookY:.15})
  kitten.update(t,activeCamera.position,reduced,strolling)
 }
 function stop(){
  path=[];dest=null;arriving=0;angularRate=0;step.visible=false;kitten.stop()
 }
 function resetMotion(){
  stop();vx=vz=pace=0;keys.clear();axis.x=axis.y=0
 }
 function to(p){
  resetMotion()
  path=route([x,z],[p.px,p.pz])
  if(path.length)dest=p
  return !!dest
 }
 function moveTo(x2,z2){
  if(!ok(x2,z2))return false
  resetMotion();path=route([x,z],[x2,z2])
  step.visible=path.length>0
  step.position.set(x2,.028,z2)
  return !!path.length
 }
 function groundTap(u,v){
  ray.setFromCamera({x:u*2-1,y:1-v*2},cam)
  if(!ray.ray.intersectPlane(ground,at)||at.distanceTo(cam.position)>34)return false
  let end=[at.x,at.z]
  if(!ok(...end)){
   const dx=at.x-x,dz=at.z-z
   let a=1
   while(a>0&&!ok(x+dx*a,z+dz*a))a-=.02
   if(a<=0)return false
   end=[x+dx*a,z+dz*a]
  }
  return moveTo(...end)
 }
 function turn(dx,dy){
  stop();yaw=wrap(yaw+dx);pitch=clamp(pitch+dy,-1.079,1.522)
 }
 function tick(dt,t,reduced){
  const k=c=>Number(keys.has(c))
  const f=k('KeyW')+k('ArrowUp')-k('KeyS')-k('ArrowDown')-axis.y,s=k('KeyD')-k('KeyA')+axis.x
  const da=k('ArrowRight')-k('ArrowLeft')
  if(f||s||da)turn(da*dt*1.95,0)
  let ux=sin(yaw)*f+cos(yaw)*s,uz=-cos(yaw)*f+sin(yaw)*s,speed=1.92
  const n=max(1,hypot(ux,uz));ux/=n;uz/=n
  let dir=null,tilt=-.134
  if(path.length){
   let [a,b]=path[0],d=hypot(x-a,z-b)
   if(d<(path.length>1?.115:.054)){path.shift();if(!path.length)step.visible=false}
   else{
    dir=atan2(a-x,z-b)
    const turnCost=abs(wrap(dir-yaw))
    // Turn toward the next stretch of road a little before a corner.
    const following=path[1]||dest&&[dest.x,dest.z]
    if(following){
     const angle=atan2(following[0]-a,b-following[1])
     const lead=path.length>1?.59:.84
     dir=wrap(dir+lead*T.MathUtils.smoothstep(1.22-d,0,1.22)*wrap(angle-dir))
    }
    const easeOut=path.length>1?1.73:Math.sqrt(7.4*d)
    speed=min(2.34,.93+d*1.42,easeOut)*(reduced?1:clamp(1.65-turnCost*.85,.19,1))
    ux=(a-x)/d;uz=(b-z)/d
   }
  }
  // The little cat only turns our gaze after a tap. A drag, key or map
  // action cancels the look immediately. No path or position is imposed.
  const look=kitten.follow(t)
  if(look&&!path.length&&!dest&&!reduced){
   dir=atan2(look.x-x,z-look.z)
   tilt=clamp(atan2(look.y-1.37,hypot(look.x-x,z-look.z)),-.535,-.093)
  }
  let arrived=null
  if(!path.length&&dest){
   dir=atan2(dest.x-x,z-dest.z)
   tilt=atan2(dest.y-1.43,hypot(dest.x-x,dest.z-z))-.11
   arriving+=dt
   if(arriving>(reduced?.04:.25)&&(reduced||abs(wrap(dir-yaw))<.085||arriving>1.72)){arrived=dest;stop()}
  }
  if(dir!==null){
   const e=wrap(dir-yaw)
   const speedLimit=2.55,accel=10.7
   const target=clamp(e*5.3,-speedLimit,speedLimit)
   angularRate+=clamp(target-angularRate,-accel*dt,accel*dt)
   yaw=wrap(yaw+(reduced?e:Math.sign(e)===Math.sign(angularRate)?Math.sign(e)*min(abs(e),dt*abs(angularRate)):angularRate*dt))
   pitch+=reduced?tilt-pitch:clamp((tilt-pitch)*(1-Math.exp(-dt*6)),-.92*dt,.92*dt)
   if(arrived)angularRate=0
  }
  const alpha=1-Math.exp(-dt*(path.length?17:12))
  vx+=(speed*ux-vx)*alpha;vz+=(speed*uz-vz)*alpha
  let dx=vx*dt,dz=vz*dt
  const oldX=x,oldZ=z
  const pos=stepOnRoad(x,z,dx,dz,!path.length&&!dest&&(!!f||!!s))
  x=pos[0];z=pos[1]
  const dist=hypot(x-oldX,z-oldZ)
  if(dist<.0001&&path.length&&dt>.009&&hypot(ux,uz)>.4)path=route([x,z],path.at(-1))
  phase+=dist*4.11
  pace+=(min(1,dist/max(.00001,dt)/1.82)-pace)*(1-Math.exp(-dt*7))
  const wave=reduced?0:pace,sw=.014*wave*sin(phase)
  cam.position.set(x+sw*cos(yaw),1.38+.012*wave*sin(phase*2-.6),z+sw*sin(yaw))
  cam.rotation.set(pitch,-yaw,-sw*.18,'YXZ')
  cam.updateMatrixWorld()
  step.scale.setScalar(1+.1*sin(t*6))
  sceneTick(t,reduced,cam)
  return arrived
 }
 function displayCloth(){
  x=1.77;z=16.54
  yaw=atan2(4.13-x,z-15.99);pitch=.037
 }
 function showPrint(){
  if(z< -20&&z> -28&&x<0&&hypot(-3.58-x,z+24.35)<3.19){
   yaw=atan2(-3.58-x,z+24.35);pitch=-.092
  }
 }
 function showJar(){
  x=1.91;z=12.46
  yaw=atan2(4.37-x,z-12.23);pitch=-.158
 }
 function findKitten(){
  const spot=kitten.find()
  resetMotion();yaw=atan2(spot.x-x,z-spot.z)
  pitch=clamp(atan2(spot.y-1.38,hypot(spot.x-x,spot.z-z)),-.74,-.09)
 }
 function faceHome(){resetMotion();kitten.home();x=0;z=19.38;yaw=innerWidth/innerHeight<.72?-.328:-.094;pitch=-.143}
 return {cam,scene,prepareStreet,prepareMarket,gate,pantry,ward,kitten,findKitten,keys,axis,resetMotion,stop,to,tick,sceneTick,turn,moveTo,groundTap,faceHome,displayCloth,showJar,showPrint,day:env.day,portraits:market.portraits,signHit:decor.signHit,laneHit:decor.laneHit,print:market.print,
 set speaker(id){speaker=id},
 get greeted(){return market.greeted},
 meetDistance(cast){
  if(!g.visible||g.position.distanceToSquared(cast.ray.origin)>98)return 0
  return cast.intersectObject(g,true).find(hit=>hit.object.visible)?.distance||0
 },
 greet(u,v,limit=7.6,viewer=cam){
  ray.setFromCamera({x:u*2-1,y:1-v*2},viewer)
  return market.greet(ray.ray,limit)
 },
 get moving(){return !!path.length||!!dest},
 get destination(){return dest},
 get remaining(){
  let a=x,b=z,length=0
  for(const p of path){length+=hypot(a-p[0],b-p[1]);a=p[0];b=p[1]}
  return length
 },
 get pos(){return {x,z,yaw,pitch}},
 restore(p){if(p&&ok(p.x,p.z)&&[p.x,p.z,p.yaw,p.pitch].every(Number.isFinite)){x=p.x;z=p.z;yaw=p.yaw;pitch=p.pitch}},
 size(a){cam.aspect=a;cam.fov=a<.77?73:60;cam.updateProjectionMatrix()}}
}
