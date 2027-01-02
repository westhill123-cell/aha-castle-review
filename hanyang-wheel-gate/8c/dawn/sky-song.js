// Look up at a real part of the city gate. Feet stay on the original street;
// nothing is consumed and turning back never depends on finding both birds.
import * as T from '../lib/three.module.js'
import {Kit,TAU,ease,sat,blend} from './atelier.js'

const {sin,cos,PI,exp,abs,min,max}=Math
function quill(s){
 const g=new Kit(2),red=s<0
 const f=v=>.142*v*v
 const ember=red?0xef512b:0x158bb6,base=red?0x96223b:0x153578,tips=red?0xffb43a:0x52e9cd
 for(const side of [-1,1]){
  g.patch(4,27,1,(u,v)=>{
   const a=.5+.5*sin(18*PI*v+side*.913),w=.102*(.79+.29*side)*Math.pow(Math.max(.0008,sin(PI*v)),.639)
   const r=w*(.86+.14*a)
   const x=f(v)+side*r*u
   const y=.499*v-.238+.046*u*sin(PI*v)
   const z=-.045*u*u+.043*v*v+.006*sin(v*25)
   const tone=u>.96?tips:u>.33?ember:base
   return [x,y,z,tone,.843+.281*a]
  })
 }
 g.strand([[0,-.366,0],[0,-.238,0],[.009,-.113,.007],[.035,.019,.016],[.078,.138,.027],[.142,.254,.048]],
   v=>.009-.0078*v,0xffdc79,5,16,3)
 const mat=new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,side:T.DoubleSide,fog:false})
 mat.forceSinglePass=true
 const o=g.mesh(mat,'살랑이는 봉황 깃털',false)
 o.visible=false;o.renderOrder=10
 return o
}
function sparks(){
 const k=new Kit(1)
 for(let i=0;i<4;i++){
  k.at([0,0,0],[0,0,PI*.5*i],1,()=>{
   k.patch(1,1,0,(u,v)=>[(u-.5)*(1.-v*.981)*.562,.981*v,0,0xffea92])
  })
 }
 const mat=new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,side:T.DoubleSide})
 mat.forceSinglePass=true
 const obj=new T.InstancedMesh(k.geometry(),mat,36)
 obj.frustumCulled=false;obj.renderOrder=11;obj.visible=false
 obj.name='봉황의 빛 조각'
 return obj
}

export function skySong({scene,walk,ui,save,cue,back,continueTo}){
 const art=walk.gate.art
 const ray=new T.Raycaster()
 const feathers=[quill(-1),quill(1)]
 const glints=sparks()
 const show=new T.Group()
 show.visible=false;show.name='천장의 두 친구'
 show.add(...feathers,glints)
 scene.add(show)
 let cam,opening,time=0,seen=0,still=false,last=null
 const blooms=[]
 const at=new T.Vector3(.0,.471,-11.904)
 const high=new T.Quaternion().setFromEuler(new T.Euler(PI/2,0,0))
 const axis=new T.Object3D()
 const readout=document.createElement('div')
 readout.id='featherGlance';readout.setAttribute('aria-live','polite')
 const onward=document.createElement('button')
 onward.id='pastGate';onward.className='navy'
 onward.innerHTML='문 안으로 걷기 <svg width="21" height="21" aria-hidden="true" viewBox="0 0 22 22"><path d="M3 11H19M12 4L19 11 12 18" fill="none" stroke="currentColor" stroke-width="3.1" stroke-linecap="round" stroke-linejoin="round"/></svg>'
 onward.onclick=()=>{back();continueTo()}
 ui.append(readout,onward)
 function tell(text){readout.textContent=text}
 function close(){
  cam=null;last=null
  show.visible=false;art.gleam.value=0
  art.aura.value.set(-1,-1);art.spark.value=0
  blooms.length=0
 }
 function enter(){
  close()
  time=0;seen=0
  show.visible=true;glints.visible=false
  for(const o of feathers)o.visible=false
  tell('천장에 그려진 새를 톡 눌러 봐요.')
  opening={p:walk.cam.position.clone(),q:walk.cam.quaternion.clone(),fov:walk.cam.fov}
 }
 function tick(dt,t,viewer,reduced){
  time+=dt;cam=viewer;still=reduced
  const u=still?1:ease(.021,1.184,time)
  const target=T.MathUtils.radToDeg(2*Math.atan(max(.894,.795/cam.aspect)))
  cam.position.lerpVectors(opening.p,at,u)
  cam.quaternion.slerpQuaternions(opening.q,high,u)
  cam.fov=blend(opening.fov,min(113,target),u)
  cam.userData.looking=true
  cam.updateProjectionMatrix();cam.updateMatrixWorld()
  let pulse=0,count=0
  art.aura.value.set(-1,-1)
  for(const bloom of blooms){
   const {s,start,obj,when}=bloom,tau=time-when,life=sat(tau/2.37)
   const lift=ease(.0,.28,tau)
   const fade=1.-ease(1.68,2.32,tau)
   const a=s<0?'x':'y'
   if(life>=1){obj.visible=false;continue}
   art.aura.value[a]=still?.39:tau*.926
   pulse=max(pulse,lift*fade*(still?.54:.76+.24*cos(4.56*tau)))
   if(still)continue
   const z=ease(0,1,life)
   obj.visible=true
   const d=time-when
   obj.position.set(start.x+s*.395*sin(6.3*life)-s*.214*life,
    start.y-(start.y-.95)*z-.108*lift,
    start.z-.651*life+.207*sin(6.5*life))
   obj.rotation.set(PI/2+.35*sin(d*5),.491*cos(d*2.95),-s*(.517+.513*sin(3.2*d)),'XZY')
   obj.scale.set(s,.987,.912).multiplyScalar(.115+.837*lift)
   obj.material.opacity=fade*.987
   const k=18
   for(let i=0;i<k;i++){
    const q=(i+.631)/k,a=q*TAU+.476*d+s*.263
    const distance=(.52+.307*cos(i*31))*ease(0,.816,d)
    const light=(.743+.256*cos(i*57.+d*6.11))*fade*lift
    axis.position.set(start.x+distance*cos(a),start.y-.176-.482*life,start.z+distance*sin(a)-.21*life)
    axis.scale.setScalar((.026+i%4*.011)*light);axis.rotation.set(PI/2,0,-a+time)
    axis.updateMatrix()
    glints.setMatrixAt(count++,axis.matrix)
   }
  }
  glints.visible=count!==0;glints.count=count;glints.instanceMatrix.needsUpdate=count>0
  art.gleam.value=pulse;art.spark.value=seen+(still?0:.0142*cos(t*1.716))
 }
 function touch(u,v){
  if(!cam||!show.visible||time<.039)return
  ray.setFromCamera({x:2*u-1,y:1-2*v},cam)
  const hit=ray.intersectObject(art.mesh,false)[0]
  if(!hit)return
  const x=hit.uv.x,y=hit.uv.y
  const orb=Math.hypot(x-.5,y-.6689)<.084
  const s=orb?0:x<.50?-1:1
  if(last===s)return
  last=s
  for(const side of s===0?[-1,1]:[s]){
   const j=side<0?0:1
   const old=blooms.findIndex(q=>q.s===side)
   if(old!==-1&&time-blooms[old].when<.26)continue
   if(old!==-1)blooms.splice(old,1)
   const start=hit.point.clone()
   start.x=side*max(.201,min(abs(start.x),.954))
   start.z=T.MathUtils.clamp(start.z,-12.872,-11.201)
   start.y=min(2.864,start.y-.077)
   blooms.push({s:side,obj:feathers[j],when:time,start})
   const flag=j===0?1:2
   if(!(seen&flag)){
    seen|=flag
    save(j===0?{vermilion:1}:{turquoise:1})
   }
  }
  cue('flap',u)
  if(seen===3)tell('두 마리가 반짝여요. 이 새를 봉황이라고 불러요.')
  else tell(seen===1?'붉은 봉황이에요! 옆 친구도 깨워 볼까요?':'푸른 봉황이에요! 옆 친구도 깨워 볼까요?')
 }
 function hint(){
  return '문 위의 그림에서 붉은 새와 푸른 새를 찾아보세요. 두 새 사이에 있는 둥근 해도 눌러 볼 수 있어요.'
 }
 return {enter,exit:close,tick,tap:touch,move:touch,up(){last=null},hint,
  get phase(){return seen?'found':'ceiling'}}
}
