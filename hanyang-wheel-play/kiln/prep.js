// Preparing the clay beside the wheel: knead the lump, wet it from the bowl,
// carry it onto the wheel. Everything is a real object in the stand's space.
// Stand space: +Z is the right of the screen, -X is toward the camera.
import * as T from '../lib/three.module.js'
import {clamp} from './clay.js'
import {buzz} from './feel.js'

export const spots={board:new T.Vector3(-.06,.787,-.68),bowl:new T.Vector3(-.08,.787,.66),wheel:new T.Vector3(0,.787,0)}
const R=.13,FLAT=-.58,NEED=3
const up=new T.Vector3(0,1,0),down=new T.Vector3(0,-1,0),away=new T.Vector3(1,0,0)
function bumps(x,y,z){
 return .5*Math.sin(3.1*x+1.7)*Math.sin(2.3*y+.4)*Math.sin(2.9*z+2.2)+
  .32*Math.sin(5.3*x+2.9*z+.8)*Math.cos(4.1*y-1.3)+.18*Math.sin(8.7*y+3.3*x)*Math.sin(7.9*z+.5)
}
export function makePrep({stand,hand,drops,cue,say,buzzOn=true}){
 const group=new T.Group();group.name='그릇집 · 흙 준비';stand.add(group);group.visible=false
 const dark=new T.MeshStandardMaterial({color:0x6f3a21,roughness:.85})
 function stool(at,top){
  const leg=new T.Mesh(new T.CylinderGeometry(.075,.1,at.y-.03,20),dark);leg.position.set(at.x,(at.y-.03)/2,at.z);group.add(leg)
  top.position.copy(at);group.add(top)
 }
 // kneading board: pale fresh wood with a light cloth, so the brown lump stands out from the
 // dark counter and the pots behind it
 const pale=new T.MeshStandardMaterial({color:0xe0b57c,roughness:.75})
 const board=new T.Mesh(new T.BoxGeometry(.3,.05,.32),pale);stool(spots.board.clone().setY(.762),board)
 const cloth=new T.Mesh(new T.CylinderGeometry(.128,.128,.006,32),new T.MeshStandardMaterial({color:0xf4ead6,roughness:.95}))
 cloth.position.set(spots.board.x,.789,spots.board.z);group.add(cloth)
 // water bowl and its water
 const bowlShape=[[0,0],[.06,0],[.09,.015],[.115,.05],[.125,.085],[.118,.088],[.106,.055],[.08,.024],[0,.02]].map(([x,y])=>new T.Vector2(x,y))
 const bowl=new T.Mesh(new T.LatheGeometry(bowlShape,40),new T.MeshStandardMaterial({color:0x3e4a55,roughness:.35}))
 stool(spots.bowl.clone().setY(.737),bowl)
 const water=new T.Mesh(new T.CircleGeometry(.104,36),new T.MeshStandardMaterial({color:0x7fb7cf,roughness:.08,metalness:.1,transparent:true,opacity:.86}))
 water.rotation.x=-Math.PI/2;water.position.set(spots.bowl.x,.737+.066,spots.bowl.z);group.add(water)
 // the lump
 const geo=new T.SphereGeometry(1,40,28),base=geo.attributes.position.array.slice()
 geo.attributes.position.setUsage(T.DynamicDrawUsage)
 const dry=new T.Color(0xc07a4e),moist=new T.Color(0x8e4f30)
 const clayMat=new T.MeshStandardMaterial({color:dry.clone(),roughness:.92})
 const lump=new T.Mesh(geo,clayMat);lump.name='그릇집 · 흙덩이';lump.castShadow=true;group.add(lump)
 const L={kneads:0,wet:0,amp:.2,squash:0,dent:0,dc:new T.Vector3(0,1,0),home:spots.board.clone(),pos:spots.board.clone(),
  mode:null,press:0,maxPress:0,sx:0,sy:0,anim:null,placed:false,splash:0,dirty:true}
 function shape(){
  const a=geo.attributes.position.array,s=L.squash,sy=1-.42*s,sxz=1+.26*s
  for(let i=0;i<a.length;i+=3){
   const x=base[i],y=base[i+1],z=base[i+2]
   let r=1+L.amp*bumps(x*1.3,y*1.3,z*1.3)
   const d=x*L.dc.x+y*L.dc.y+z*L.dc.z
   r-=L.dent*Math.exp(-(1-d)*9)
   let py=y*r*.92
   if(py<FLAT)py=FLAT+(py-FLAT)*.12
   a[i]=x*r*sxz*1.05;a[i+1]=py*sy;a[i+2]=z*r*sxz
  }
  geo.attributes.position.needsUpdate=true;geo.computeVertexNormals()
  geo.boundingSphere=new T.Sphere(new T.Vector3(),1.7)
  L.dirty=false
 }
 function place(p){
  L.pos.copy(p);lump.scale.setScalar(R)
  lump.position.set(p.x,p.y-FLAT*R*(1-.42*L.squash),p.z)
 }
 function tintClay(){
  clayMat.color.copy(dry).lerp(moist,L.wet*.85)
  clayMat.roughness=.92-.5*L.wet
 }
 function reset(){
  Object.assign(L,{kneads:0,wet:0,amp:.2,squash:0,dent:0,mode:null,press:0,maxPress:0,anim:null,placed:false,splash:0})
  tintClay();shape();place(L.home);lump.visible=true
 }
 reset()
 const ray=new T.Raycaster(),plane=new T.Plane(new T.Vector3(0,1,0),-.9),hit=new T.Vector3(),local=new T.Vector3()
 function onPlane(caster,y=.9){
  plane.setFromNormalAndCoplanarPoint(up,stand.localToWorld(hit.set(0,y,0)))
  if(!caster.ray.intersectPlane(plane,hit))return null
  return stand.worldToLocal(local.copy(hit))
 }
 // the open palm faces down, fingers point away and to the left, so the arm comes from the lower right
 const FWD=new T.Vector3(.55,.25,-.8),DOWN=new T.Vector3(0,-1,0),AWAY=new T.Vector3(1,0,0)
 function showHand(at){hand.ghost(1);hand.show('press',at,FWD,DOWN,.24)}
 const tmp=new T.Vector3(),tmp2=new T.Vector3()
 function tap(caster,px,py){
  if(L.anim?.kind==='home'){L.anim=null;place(L.home)}
  if(L.anim||L.placed)return false
  const onLump=caster.intersectObject(lump,false)[0]
  if(onLump){
   L.mode='knead';L.sx=px;L.sy=py;L.press=L.maxPress=0
   lump.worldToLocal(tmp.copy(onLump.point));L.dc.copy(tmp).normalize()
   if(L.dc.y<.25){L.dc.y=.25;L.dc.normalize()}
   cue('rub',.3);return true
  }
  if(caster.intersectObject(bowl,false)[0]||caster.intersectObject(water,false)[0]){
   L.mode='water';L.sx=px;L.sy=py
   const p=spots.bowl.clone().setY(.83)
   hand.ghost(1);hand.show('press',tmp2.copy(p).setY(p.y+.24),DOWN,AWAY,.24,true)
   for(let i=0;i<5;i++)drops.spawn(tmp.copy(p),tmp2.set(0,.6,0),0x6ec3ee,.4)
   cue('water',.8);return true
  }
  return false
 }
 function move(caster,px,py,pxPerUnit){
  if(L.mode==='knead'){
   const dist=Math.hypot(px-L.sx,py-L.sy),rad=R*pxPerUnit
   if(dist>rad*1.9){L.mode='carry';L.dent=0;L.squash=0;L.dirty=true;cue('rub',.4);return}
   L.press=clamp(dist/(rad*.95),0,1);L.maxPress=Math.max(L.maxPress,L.press)
   L.squash=L.press*.8;L.dent=.18*L.press;L.dirty=true
   if(L.press>.3)cue('rub',.35)
   // palm presses down on the top of the lump
   const top=tmp.set(L.pos.x,L.pos.y+R*1.85*(1-.42*L.squash)-.012,L.pos.z)
   showHand(top)
   return
  }
  if(L.mode==='carry'){
   const p=onPlane(caster,.9);if(!p)return
   p.x=clamp(p.x,-.4,.2);p.z=clamp(p.z,-.95,.95)
   place(tmp.set(p.x,.85,p.z))
   showHand(tmp2.set(p.x,.85+R*1.75,p.z))
   return
  }
  if(L.mode==='water'){
   const p=onPlane(caster,.95);if(!p)return
   // fingers down: the sticker's fingertips sit on the finger and the water drips from them
   hand.ghost(1);hand.show('press',tmp.set(p.x,p.y+.24,p.z),DOWN,AWAY,.24,true)
   // water drips just past the fingertips. The camera looks down over the back of the hand,
   // so a drop right under the fingers is hidden by them; past their tips it is in the open.
   const tip=tmp2.set(p.x,p.y-.03,p.z)
   for(let i=0;i<3;i++)if(Math.random()<.8)drops.spawn(tip,tmp.set(0,-.25,0),0x5bb8f0,.1)
  }
 }
 function upEnd(caster,cancel){
  const mode=L.mode;L.mode=null;hand.hide()
  if(!mode)return
  if(cancel){L.squash=L.dent=0;L.dirty=true;place(L.home);return}
  if(mode==='knead'){
   L.squash=0;L.dent=0;L.dirty=true
   if(L.maxPress<.42){say('손바닥으로 꾹 눌러서 밀어 봐.');return}
   L.kneads++;L.amp=Math.max(.035,L.amp*.55);L.dirty=true
   buzzOn&&buzz(14)
   for(let i=0;i<6;i++)drops.spawn(tmp.copy(L.pos).setY(L.pos.y+.05),tmp2.set((Math.random()-.5)*.8,.7,(Math.random()-.5)*.8),0xb26a42,.3)
   const left=NEED-L.kneads
   say(left>0?'흙 속 공기가 빠지고 있어. '+left+'번 더 주물러 봐.':
    L.wet<.5?'매끈해졌어! 물그릇을 짚어 흙에 물을 묻혀 봐. 아니면 바로 물레로 옮겨도 돼.':'좋아, 촉촉하고 매끈해! 흙을 끌어 물레 가운데에 놓아 봐.')
   return
  }
  if(mode==='water'){
   const p=onPlane(caster,.95)
   if(p&&Math.hypot(p.x-L.pos.x,p.z-L.pos.z)<.2){
    L.wet=Math.min(1,L.wet+.5);tintClay();cue('water',.3);buzzOn&&buzz(10)
    for(let i=0;i<10;i++)drops.spawn(tmp.copy(L.pos).setY(L.pos.y+.2),tmp2.set((Math.random()-.5)*1.1,.5,(Math.random()-.5)*1.1),0x6ec3ee,.3)
    say(L.wet>=1?'흙이 촉촉해! 물 묻힌 흙은 물레에서 더 잘 밀려.':'흙 빛이 짙어졌지? 한 번 더 묻혀도 돼.')
   }else say('물그릇에서 흙덩이 위까지 끌어다 놓아 봐.')
   return
  }
  if(mode==='carry'){
   if(Math.hypot(L.pos.x-spots.wheel.x,L.pos.z-spots.wheel.z)<.33){
    if(L.kneads<NEED){
     L.anim={kind:'home',t:0,from:L.pos.clone()}
     say('흙을 '+NEED+'번은 주물러야 기포가 빠져. 나무판에서 더 주물러 봐.');cue('wood',.5);return
    }
    L.anim={kind:'drop',t:0,from:L.pos.clone()};return
   }
   L.anim={kind:'home',t:0,from:L.pos.clone()}
  }
 }
 let done=null
 function tick(dt,calm){
  if(L.anim){
   const A=L.anim;A.t+=dt
   if(A.kind==='home'){
    const k=Math.min(1,A.t/.35),e=k*k*(3-2*k)
    place(tmp.copy(A.from).lerp(L.home,e).setY(A.from.y+(L.home.y-A.from.y)*e+Math.sin(Math.PI*k)*.06))
    if(k>=1)L.anim=null
   }else if(A.kind==='drop'){
    const k=Math.min(1,A.t/.22)
    place(tmp.copy(A.from).lerp(spots.wheel,k).setY(A.from.y+(spots.wheel.y-A.from.y)*k*k))
    if(k>=1){
     A.kind='thud';A.t=0;cue('wood',.5);buzzOn&&buzz(30)
     if(!calm)for(let i=0;i<10;i++)drops.spawn(tmp.set(0,.8,0),tmp2.set((Math.random()-.5)*1.4,.6,(Math.random()-.5)*1.4),0xb26a42,.3)
    }
   }else if(A.kind==='thud'){
    L.squash=Math.min(1,A.t/.12)*.9;L.dirty=true;place(spots.wheel)
    if(A.t>.32){L.anim=null;L.placed=true;lump.visible=false;done?.(L.wet)}
   }
  }
  if(L.dirty)shape()
  if(L.mode==='knead')place(L.pos)
 }
 return {group,lump,
  enter(){group.visible=true;reset()},
  hide(){group.visible=false;hand.hide();L.mode=null;L.anim=null},
  tap,move,up:upEnd,tick,
  set onPlaced(f){done=f},
  get wet(){return L.wet},get kneads(){return L.kneads},get busy(){return !!L.mode||!!L.anim},
  hint(){return L.kneads<NEED?'흙덩이를 손바닥으로 꾹 눌러 주물러요.':'흙덩이를 끌어 물레 가운데에 놓아요.'},
  // named places for the review probe, in stand space
  target(name){
   if(name==='lump')return L.pos.clone().setY(L.pos.y+R*1.2)
   if(name==='lumpPress')return L.pos.clone().setY(L.pos.y+R*.2).setZ(L.pos.z+R*1.4)
   if(name==='bowl')return spots.bowl.clone().setY(.83)
   if(name==='wheel')return spots.wheel.clone().setY(.9)
   return null
  }
 }
}
