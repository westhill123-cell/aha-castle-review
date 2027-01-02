// The kiln, run by the child: slide the work in, feed logs, watch the heat,
// slide the work out. A short time-lapse, never a long wait.
// Stand space: +Z is the right of the screen, -X is toward the camera.
import * as T from '../lib/three.module.js'
import {clamp,radius} from './clay.js'
import {foot} from './form.js'
import {buzz} from './feel.js'

export const fires=[
 {name:'은은한 불',say:'은은한 불로 구웠어. 유약이 덜 녹아 따뜻한 흙빛이 비쳐.'},
 {name:'맑은 불',say:'맑은 불로 구웠어. 유약이 고르게 녹아 맑고 매끈해.'},
 {name:'센 불',say:'센 불로 구웠어. 유약이 깊이 녹아 옥빛이 돌아.'}
]
export const WINDOW=9
// The kiln is drawn 1.25 times its old size around its floor, so the tallest pot (about 0.72)
// stands inside the opening (about 0.87 high, 1.3 wide) with room to spare. The plate inside
// rises with it, so a pot set inside stands a little higher than on the wheel.
export const KILN=1.25,WIDE=1.1,FLOOR=.737
const OUT=new T.Vector3(-.36,.775,-1.1),PILE=new T.Vector3(-.36,.737,.62)
const slots=[-.27,-.09,.09,.27]
const up=new T.Vector3(0,1,0),away=new T.Vector3(1,0,0),DOWN=new T.Vector3(0,-1,0)
export function classify(mean){return mean<.42?0:mean<.76?1:2}
export function makeFiring({stand,body,base:wheel,hand,drops,cue,say,buzzOn=true,piece,S}){
 const base=wheel+.053*(KILN-1)
 const group=new T.Group();group.name='그릇집 · 가마 앞';stand.add(group);group.visible=false
 const wood=new T.MeshStandardMaterial({color:0xa65a2e,roughness:.8})
 const bark=new T.MeshStandardMaterial({color:0x6b3b22,roughness:.95,emissive:new T.Color(0xff5a14),emissiveIntensity:0})
 const peel=new T.Mesh(new T.BoxGeometry(.34,.05,.34),wood);peel.position.copy(OUT).setY(.75);group.add(peel)
 const logGeo=new T.CylinderGeometry(.045,.05,.25,10)
 // the pile and the log in the hand are big, thick logs, easy to see and to touch
 const bigLog=new T.CylinderGeometry(.06,.067,.42,12)
 const pile=[]
 for(const [y,z] of [[0,-.135],[0,0],[0,.135],[.115,-.068],[.115,.068]]){
  const m=new T.Mesh(bigLog,bark);m.rotation.z=Math.PI/2;m.position.set(PILE.x,PILE.y+.066+y,PILE.z+z);group.add(m);pile.push(m)
 }
 // a finger-sized touch area around the pile, never drawn
 const reach=new T.Mesh(new T.BoxGeometry(.46,.4,.5),new T.MeshBasicMaterial({visible:false}));reach.position.set(PILE.x,PILE.y+.14,PILE.z);group.add(reach);pile.push(reach)
 // the log in the fist is a long one, so it shows well past the fist at both ends
 const held=new T.Mesh(new T.CylinderGeometry(.06,.067,.8,12),bark);held.visible=false;group.add(held)
 // it lies across the screen; the fist holds it from below near its right end, so the log shows
 held.rotation.x=Math.PI/2
 const burning=slots.map(z=>{
  const mat=bark.clone(),m=new T.Mesh(logGeo,mat)
  m.rotation.x=Math.PI/2;m.position.set(-.5,.775,z);m.visible=false;group.add(m)
  return {m,mat,age:0,life:0}
 })
 const F={off:[0,0],stage:null,mode:null,potAt:new T.Vector3(),temp:0,clock:0,started:false,sum:0,n:0,cool:0,result:1,idle:0,anim:null,peak:0}
 const ray=new T.Raycaster(),plane=new T.Plane(new T.Vector3(1,0,0),.4),hit=new T.Vector3(),local=new T.Vector3()
 const tmp=new T.Vector3(),tmp2=new T.Vector3()
 function onFace(caster){
  // a vertical sheet across the kiln mouth, facing the camera, in world space
  plane.setFromNormalAndCoplanarPoint(away,stand.localToWorld(hit.set(-.4,0,0)))
  if(!caster.ray.intersectPlane(plane,hit))return null
  return stand.worldToLocal(local.copy(hit))
 }
 function setPot(p){F.potAt.copy(p);body.position.copy(p)}
 function inside(p){return Math.abs(p.z)<.24&&p.y<1.2}
 function enter(stage){
  group.visible=true;F.stage=stage;F.mode=null;F.anim=null;hand.hide()
  for(const b of burning){b.m.visible=false;b.life=0}
  held.visible=false
  if(stage==='load'){Object.assign(F,{temp:0,clock:0,started:false,sum:0,n:0,cool:0,idle:0,peak:0,end:0});setPot(OUT)}
  else setPot(tmp.set(0,base,0))
 }
 function leave(){group.visible=false;hand.hide();F.mode=null;F.anim=null;held.visible=false;body.position.set(0,wheel,0)}
 function grabPot(caster){
  return caster.intersectObject(body,false)[0]
 }
 function tap(caster){
  if(F.anim)return false
  if((F.stage==='load'||F.stage==='unload')&&grabPot(caster)){
   const p=onFace(caster);if(!p)return false
   F.mode='pot';F.off=[F.potAt.y-p.y,F.potAt.z-p.z];cue('wood',.4);return true
  }
  if(F.stage==='heating'&&F.clock<WINDOW&&caster.intersectObjects(pile,false)[0]){
   F.mode='log';held.visible=true;cue('wood',.7);return true
  }
  return false
 }
 function move(caster){
  const p=onFace(caster);if(!p)return
  if(F.mode==='pot'){
   p.y=clamp(p.y+F.off[0],base-.03,1.15);p.z=clamp(p.z+F.off[1],-1.15,1.15)
   const k=1-clamp((Math.abs(p.z)-.24)/.5,0,1)
   setPot(tmp.set(-.36*(1-k),Math.max(p.y,k>.5?base:OUT.y),p.z))
   // a fist holds the pot's lower belly from the side it came from; the knuckles touch the
   // clay and the sleeve runs out sideways to the edge of the picture, above the kiln floor
   const side=p.z<0?-1:1,pc=piece()
   // the widest point of the lower half, so the knuckles sit on the belly whatever the shape
   let t=.3;for(let k=.12;k<=.5;k+=.02)if(radius(pc.r,k)>radius(pc.r,t))t=k
   hand.ghost(1)
   hand.show('grip',tmp.set(F.potAt.x-.03,F.potAt.y+S*(foot+pc.height*t),F.potAt.z+side*(S*radius(pc.r,t)+.04)),tmp2.set(.1,.3,-side),DOWN,.2,false)
   return
  }
  if(F.mode==='log'){
   p.y=clamp(p.y,.7,1.2);p.z=clamp(p.z,-.85,.85);F.logY=p.y
   // the log lies across the screen with both ends well out of the fist sticker
   held.position.set(-.45,Math.max(p.y,.95),p.z)
   hand.ghost(1);hand.show('grip',tmp2.copy(held.position).add(tmp.set(-.03,-.06,.29)),up,away,.17)
  }
 }
 function feed(){
  const free=burning.find(b=>b.life<=0)||burning.reduce((a,b)=>a.life<b.life?a:b)
  free.life=3.2;free.age=0;free.m.visible=true;free.m.scale.set(1,1,1)
  if(!F.started){F.started=true;F.clock=0}
  F.idle=0;cue('wood',.5);buzzOn&&buzz(18)
  for(let i=0;i<8;i++)drops.spawn(tmp.copy(free.m.position),tmp2.set((Math.random()-.5)*.5,1.1,(Math.random()-.5)*.5),0xffb43a,.35)
 }
 function upEnd(caster,cancel){
  const mode=F.mode;F.mode=null;hand.hide()
  if(!mode)return null
  if(mode==='log'){
   held.visible=false
   if(cancel)return null
   const p=held.position
   if(Math.abs(p.z)<.55&&(F.logY??p.y)<1.02){feed();return 'fed'}
   say('장작을 가마 아래 불구멍까지 끌어다 놓아 봐.');return null
  }
  if(mode==='pot'){
   if(cancel){setPot(F.stage==='load'?OUT:tmp.set(0,base,0));return null}
   if(F.stage==='load'){
    // a wide catch (2027-01-02): a drag that takes the pot a good way toward the kiln mouth counts;
    // the pot then slides in by itself
    if(inside(F.potAt)||F.potAt.z>OUT.z+.35){F.anim={kind:'in',t:0,from:F.potAt.clone()};return null}
    F.anim={kind:'back',t:0,from:F.potAt.clone(),to:OUT.clone()};say('그릇을 가마 안 받침까지 밀어 넣어 봐.');return null
   }
   if(F.stage==='unload'){
    if(Math.abs(F.potAt.z)>.45){F.anim={kind:'out',t:0,from:F.potAt.clone()};return null}
    F.anim={kind:'back',t:0,from:F.potAt.clone(),to:tmp.set(0,base,0).clone()};say('그릇을 가마 밖 나무판까지 꺼내 봐.');return null
   }
  }
  return null
 }
 let event=null
 function tick(dt,t,calm){
  let out=null
  if(F.anim){
   const A=F.anim;A.t+=dt;const k=Math.min(1,A.t/.3),e=k*k*(3-2*k)
   const to=A.kind==='in'?tmp2.set(0,base,0):A.kind==='out'?OUT:A.to
   setPot(tmp.copy(A.from).lerp(to,e).setY(A.from.y+(to.y-A.from.y)*e+Math.sin(Math.PI*k)*.03))
   if(k>=1){
    F.anim=null;cue('wood',.5);buzzOn&&buzz(22)
    if(A.kind==='in')out='loaded'
    if(A.kind==='out')out='unloaded'
   }
  }
  if(F.stage==='heating'){
   let target=0
   for(const b of burning){
    if(b.life<=0)continue
    b.life-=dt;b.age+=dt
    const env=Math.min(1,b.age/.45)*Math.min(1,Math.max(0,b.life)/1.1)
    target+=.31*env
    b.mat.emissiveIntensity=.3+1.6*env
    b.m.scale.set(1,.35+.65*Math.max(0,b.life)/3.2,1)
    if(b.life<=0)b.m.visible=false
   }
   target=Math.min(1.1,target)
   if(F.clock>WINDOW)target*=Math.max(0,1-F.cool/1.1)
   F.temp+=(target-F.temp)*Math.min(1,dt*1.7)
   if(F.started){
    F.clock+=dt
    // the result is the band the needle is in when the firing time ends; the needle then
    // stays there through the cooling, so what the child sees and what comes out always match
    if(F.clock<=WINDOW){if(F.temp>.12){F.sum+=F.temp*dt;F.n+=dt}F.peak=Math.max(F.peak,F.temp);F.end=F.temp}
    else{
     if(F.cool===0)F.result=classify(F.end)
     F.cool+=dt
     if(F.cool>1.4&&F.temp<.12){
      out='cooled'
      for(const b of burning){b.life=0;b.m.visible=false}
     }
    }
   }else{
    F.idle+=dt
    if(F.idle>3.2&&!F.mode){
     // show where the logs go
     const s=(t*.9)%1,e=s*s*(3-2*s)
     // above and in front of the pile, pointing from the logs toward the fire hole
     hand.ghost(.62)
     hand.show('point',tmp.set(-.5,1+.04*Math.sin(Math.PI*s),.46+(.1-.46)*e),tmp2.set(-.1,.2,-1),DOWN,.22,false)
    }
   }
   if(!calm&&F.temp>.35&&Math.random()<F.temp*dt*14)
    drops.spawn(tmp.set(-.45,.8,(Math.random()-.5)*.6),tmp2.set(0,.9+F.temp,0),0xffc058,.25)
  }
  if(F.mode||F.idle<=3.2||F.stage!=='heating')hand.ghost(1)
  return out
 }
 return {group,enter,leave,tap,move,up:upEnd,tick,
  get temp(){return F.temp},get needle(){return F.clock>WINDOW?F.end:F.temp},get clock(){return F.clock},get started(){return F.started},get result(){return F.result},
  get busy(){return !!F.mode||!!F.anim},
  stopHint(){F.idle=0;if(!F.mode)hand.hide()},
  target(name){
   if(name==='pot')return F.potAt.clone().setY(F.potAt.y+.18)
   if(name==='plate')return tmp.set(-.36,base+.18,0).clone()
   if(name==='outside')return OUT.clone().setY(OUT.y+.18).setZ(OUT.z-.04)
   if(name==='logs')return PILE.clone().setY(PILE.y+.06)
   if(name==='firebox')return tmp.set(-.45,.8,.0).clone()
   return null
  }
 }
}
