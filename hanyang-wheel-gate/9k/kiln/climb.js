// 오름가마 (trial only, ?orders=1): a long kiln of chambers climbing a slope, as Joseon potters
// fired it. The child's pot goes into one chamber among the village potters' pots, the doors are
// closed with clay bricks, a small fire is lit in the firebox at the bottom, then big logs go in
// through the chamber's side stoke hole while the child reads the fire's colour through the peep
// hole (red, orange, yellow-white). A night passes while it cools, the door is broken open and
// the pot comes out. The firing rule (the band the needle is in when the time bar ends) and the
// timing are the same as the small kiln of stage 1 (firing.js).
// Stand space: +Z is the right of the screen, -X is toward the camera.
import * as T from '../lib/three.module.js'
import {clamp,radius} from './clay.js'
import {foot} from './form.js'
import {buzz} from './feel.js'
import {WINDOW,classify} from './firing.js'

export const FLOOR=.737
// the board with the child's pot stands left of the chamber door, in front of the kiln wall
const OUT=new T.Vector3(-.62,.775,-.92)
const FACE=-.4,DOOR_W=.48,DOOR_H=.8,VAULT_W=.72,VAULT_H=.98,DEPTH=1.25
// the chambers climb up and away to the left; the firebox is at the bottom, right of the child's chamber
const CHAMBERS=[[0,0,0],[.95,.42,-1.22],[1.9,.84,-2.44]]
const MOUTH=new T.Vector3(-.36,.6,1.05),STOKE=new T.Vector3(-.5,FLOOR+.25,.57),PEEP=new T.Vector3(-.535,FLOOR+.4,0)
const PILE=new T.Vector3(-.5,.44,1.42),BRICKS=new T.Vector3(-.78,.44,-.6)
const up=new T.Vector3(0,1,0),away=new T.Vector3(1,0,0),DOWN=new T.Vector3(0,-1,0)
// the fire's colour through the peep hole: dull red, red, orange, yellow-white, in the same bands as the needle
const FIRE=[[0,0x5a1608],[.3,0xc42a12],[.5,0xff7a18],[.68,0xffa630],[.86,0xfff0b8]]
export function fireColour(t,out=new T.Color()){
 let a=FIRE[0],b=FIRE[FIRE.length-1]
 for(let i=0;i<FIRE.length-1;i++)if(t>=FIRE[i][0]&&t<=FIRE[i+1][0]){a=FIRE[i];b=FIRE[i+1];break}
 if(t>=b[0])return out.setHex(b[1])
 return out.setHex(a[1]).lerp(new T.Color(b[1]),(t-a[0])/Math.max(.001,b[0]-a[0]))
}
function arch(w,h,segs=24){
 const s=new T.Shape();s.moveTo(-w,0)
 for(let i=1;i<=segs;i++){const a=Math.PI-Math.PI*i/segs;s.lineTo(w*Math.cos(a),h*Math.sin(a))}
 s.lineTo(-w,0);return s
}
function archPath(w,h,segs=20,clockwise=false){
 const p=new T.Path();const pts=[]
 for(let i=0;i<=segs;i++){const a=Math.PI-Math.PI*i/segs;pts.push([w*Math.cos(a),h*Math.sin(a)])}
 if(clockwise)pts.reverse()
 p.moveTo(...pts[0]);for(const q of pts.slice(1))p.lineTo(...q);p.closePath();return p
}
// a shape drawn in the (z, height) plane becomes a wall facing the camera, thick toward -X
function wall(shape,depth,mat){
 const g=new T.ExtrudeGeometry(shape,{depth,bevelEnabled:false,curveSegments:16})
 const m=new T.Mesh(g,mat);m.rotation.y=-Math.PI/2;return m
}
const PROFILES=[
 [[0,0],[.09,0],[.13,.08],[.15,.2],[.12,.32],[.07,.38],[.08,.42]],
 [[0,0],[.06,0],[.11,.04],[.16,.1],[.18,.14]],
 [[0,0],[.07,0],[.11,.1],[.1,.2],[.04,.32],[.035,.4],[.05,.44]],
 [[0,0],[.06,0],[.1,.06],[.12,.16],[.12,.24]],
 [[0,0],[.1,0],[.15,.12],[.15,.24],[.11,.3],[.12,.33]]
]
const GLAZES=[0x9fc7b0,0xeadfc6,0x4a3428,0xc9b79c,0xb8d4c8,0x7f5a3c]
export function makeClimb({stand,body,base:wheel,hand,drops,cue,say,buzzOn=true,piece,S}){
 const group=new T.Group();group.name='그릇집 · 오름가마';stand.add(group);group.visible=false
 const brickMat=[0x8e4f38,0x7a4030,0xa05a3c,0x864a34].map(c=>new T.MeshStandardMaterial({color:c,roughness:.92}))
 const earth=new T.MeshStandardMaterial({color:0x5a3f2a,roughness:1})
 const soot=new T.MeshStandardMaterial({color:0x2a1a16,roughness:1})
 const sky=new T.Mesh(new T.PlaneGeometry(40,14),new T.MeshBasicMaterial({color:0x8fa6b4}))
 sky.rotation.y=-Math.PI/2;sky.position.set(8,3.5,-1);group.add(sky)
 const hill=new T.Mesh(new T.PlaneGeometry(24,10),new T.MeshBasicMaterial({color:0x56664a}))
 hill.rotation.y=-Math.PI/2;hill.rotation.x=.0;hill.position.set(5.9,-2.2,0);group.add(hill)
 const ground=new T.Mesh(new T.BoxGeometry(9,.4,10),earth);ground.position.set(2,.24,0);group.add(ground)
 // 성 밖 가마터: far away over the hill, the Hanyang city wall with a gate tower, and the mountains behind
 const far=new T.Group();far.name='멀리 한양 성곽과 산';group.add(far)
 const flat=c=>new T.MeshBasicMaterial({color:c})
 for(const [z,h,w,c] of [[-5,2.2,2.6,0x5d7368],[-2.2,1.6,2.2,0x687e70],[.8,2.6,3,0x566b60],[3.6,1.9,2.4,0x617668],[6.2,2.3,2.6,0x5a6f63]]){
  const m=new T.Mesh(new T.ConeGeometry(w,h,6,1),flat(c));m.position.set(6.6,2.75+h/2,z);m.rotation.y=.4;far.add(m)
 }
 const wallMat=flat(0xc9c0ad),tile=flat(0x3d3a3c)
 // the wall runs along the ridge in front of the hill, low enough to show under the top of the screen
 const WY=2.36
 const cityWall=new T.Mesh(new T.BoxGeometry(.12,.3,13),wallMat);cityWall.position.set(5.85,WY,0);far.add(cityWall)
 for(let z=-6.3;z<=6.3;z+=.36){const b=new T.Mesh(new T.BoxGeometry(.12,.09,.2),wallMat);b.position.set(5.84,WY+.19,z);far.add(b)}
 const gate=new T.Mesh(new T.BoxGeometry(.16,.36,1),wallMat);gate.position.set(5.8,WY+.04,-.6);far.add(gate)
 const gateHole=new T.Mesh(new T.BoxGeometry(.05,.2,.26),tile);gateHole.position.set(5.71,WY-.02,-.6);far.add(gateHole)
 const tower=new T.Mesh(new T.BoxGeometry(.14,.2,.8),flat(0x9b3b2c));tower.position.set(5.8,WY+.32,-.6);far.add(tower)
 const roof=new T.Mesh(new T.CylinderGeometry(.02,.36,.6,4,1),tile);roof.rotation.set(0,Math.PI/4,0);roof.scale.set(1,.36,1.9);roof.position.set(5.8,WY+.5,-.6);far.add(roof)
 const raw=new T.Color(0xd8d0c2)
 const chambers=CHAMBERS.map(([x,y,z],k)=>{
  const c=new T.Group();c.position.set(x,y,z);group.add(c)
  // the earth the chamber is dug into, stepping up the slope
  const bed=new T.Mesh(new T.BoxGeometry(DEPTH+.5,FLOOR-.2+y,1.5),earth);bed.position.set(.25+DEPTH/2-.35,(FLOOR-.2+y)/2+.2-y,0);c.add(bed)
  const shell=arch(VAULT_W,VAULT_H);shell.holes.push(archPath(VAULT_W-.1,VAULT_H-.1,20,true))
  const vault=wall(shell,DEPTH,brickMat[k%4]);vault.position.set(FACE+DEPTH,FLOOR,0);c.add(vault)
  const back=wall(arch(VAULT_W-.1,VAULT_H-.1),.05,soot);back.position.set(FACE+DEPTH,FLOOR,0);c.add(back)
  const inner=new T.MeshStandardMaterial({color:0x3a2420,roughness:1,emissive:new T.Color(0xff6a1a),emissiveIntensity:0})
  const floor=new T.Mesh(new T.BoxGeometry(DEPTH,.03,2*VAULT_W-.2),inner);floor.position.set(FACE+DEPTH/2,FLOOR-.015,0);c.add(floor)
  const face=arch(VAULT_W+.02,VAULT_H+.03);face.holes.push(archPath(DOOR_W,DOOR_H,20,true))
  if(k===0){const h=new T.Path();h.moveTo(.5,.18);h.lineTo(.5,.32);h.lineTo(.64,.32);h.lineTo(.64,.18);h.closePath();face.holes.push(h)}
  const front=wall(face,.13,brickMat[(k+1)%4]);front.position.set(FACE,FLOOR,0);c.add(front)
  // the village potters' pots, in rows behind the child's place (the front middle of the first chamber)
  const pots=[]
  const rows=k===0?[[.32,[-.32,0,.32]],[.62,[-.36,-.1,.14,.38]]]:[[.0,[-.3,0,.3]],[.32,[-.34,-.02,.3]],[.62,[-.3,.06,.34]]]
  let n=k*7
  for(const [rx,zs] of rows)for(const zz of zs){
   const prof=PROFILES[n%PROFILES.length],sc=.9+.35*((n*37)%10)/10
   const g=new T.LatheGeometry(prof.map(([r,h])=>new T.Vector2(r*sc,h*sc)),20)
   const m=new T.MeshStandardMaterial({color:raw.clone(),roughness:.9})
   const p=new T.Mesh(g,m);p.position.set(rx,FLOOR,zz);c.add(p);pots.push({m,glaze:new T.Color(GLAZES[n%GLAZES.length])});n++
  }
  // the bricks that close the door, in three bands from the floor up; the middle band keeps a peep hole
  const bands=[[],[],[]],bw=.19,bh=.125
  for(let row=0;row*bh<DOOR_H;row++){
   const h=row*bh+bh/2,half=DOOR_W*Math.sqrt(Math.max(0,1-(Math.min(h+bh/2,DOOR_H)/DOOR_H)**2))
   const count=Math.max(1,Math.round(2*half/bw)),w=2*half/count
   for(let i=0;i<count;i++){
    const zz=-half+w*(i+.5)
    const b=new T.Mesh(new T.BoxGeometry(.1,bh*.985,w*.985),brickMat[(row+i+k)%4])
    b.position.set(FACE-.06,FLOOR+h,zz);b.visible=false;c.add(b)
    bands[Math.min(2,Math.floor(h/(DOOR_H/3)))].push(b)
   }
  }
  const peep=new T.Mesh(new T.CircleGeometry(.05,20),new T.MeshBasicMaterial({color:0x1a0d08}))
  // the peep hole is drawn on the front of the brick wall
  peep.rotation.y=-Math.PI/2;peep.position.set(FACE-.118,FLOOR+.4,0);peep.visible=false;c.add(peep)
  return {group:c,inner,pots,bands,peep,base:y}
 })
 const mine=chambers[0]
 const rest=new T.Mesh(new T.CylinderGeometry(.3,.32,wheel-FLOOR,28),new T.MeshStandardMaterial({color:0x8a5a40,roughness:.95}));rest.position.set(0,(wheel+FLOOR)/2,0);group.add(rest)
 // the stoke hole on the side of the child's chamber, glowing once the fire is lit
 const stokeGlow=new T.Mesh(new T.PlaneGeometry(.13,.13),new T.MeshBasicMaterial({color:0x1a0d08}))
 stokeGlow.rotation.y=-Math.PI/2;stokeGlow.position.set(FACE+.02,STOKE.y,STOKE.z);group.add(stokeGlow)
 // the firebox at the bottom of the slope, its mouth facing the camera
 const box=new T.Group();box.position.set(MOUTH.x,0,MOUTH.z);group.add(box)
 const mound=wall((()=>{const s=arch(.42,.52);s.holes.push(archPath(.2,.26,14,true));return s})(),.75,brickMat[2]);mound.position.set(.75,.44,0);box.add(mound)
 const mouthGlow=new T.Mesh(new T.CircleGeometry(.2,20,0,Math.PI),new T.MeshBasicMaterial({color:0x140a08}))
 mouthGlow.rotation.y=-Math.PI/2;mouthGlow.position.set(.3,.44,0);box.add(mouthGlow)
 const tunnel=new T.Mesh(new T.BoxGeometry(.7,.3,.5),brickMat[1]);tunnel.position.set(.45,.59,-.5);box.add(tunnel)
 // the board with the pot, on a low stand
 const board=new T.Mesh(new T.BoxGeometry(.36,.05,.36),new T.MeshStandardMaterial({color:0xa65a2e,roughness:.8}));board.position.copy(OUT).setY(.75);group.add(board)
 const leg=new T.Mesh(new T.BoxGeometry(.24,.3,.24),earth);leg.position.copy(OUT).setY(.58);group.add(leg)
 // the clay bricks for the door, stacked on the ground
 const brickPile=[]
 for(let i=0;i<6;i++){const b=new T.Mesh(new T.BoxGeometry(.19,.11,.1),brickMat[i%4]);b.position.set(BRICKS.x+(i%2)*.02,BRICKS.y+.2+.115*Math.floor(i/2),BRICKS.z+((i%2)-.5)*.2);group.add(b);brickPile.push(b)}
 const potReach=new T.Mesh(new T.BoxGeometry(.4,.55,.45),new T.MeshBasicMaterial({visible:false}));potReach.position.copy(OUT).setY(OUT.y+.2);group.add(potReach)
 const brickReach=new T.Mesh(new T.BoxGeometry(.4,.5,.5),new T.MeshBasicMaterial({visible:false}));brickReach.position.set(BRICKS.x,BRICKS.y+.35,BRICKS.z);group.add(brickReach)
 const doorReach=new T.Mesh(new T.BoxGeometry(.1,DOOR_H,2*DOOR_W),new T.MeshBasicMaterial({visible:false}));doorReach.position.set(FACE-.08,FLOOR+DOOR_H/2,0);group.add(doorReach)
 const mouthReach=new T.Mesh(new T.BoxGeometry(.2,.5,.6),new T.MeshBasicMaterial({visible:false}));mouthReach.position.set(MOUTH.x-.1,.65,MOUTH.z);group.add(mouthReach)
 const bark=new T.MeshStandardMaterial({color:0x6b3b22,roughness:.95,emissive:new T.Color(0xff5a14),emissiveIntensity:0})
 const bigLog=new T.CylinderGeometry(.06,.067,.42,12),pile=[]
 for(const [y,z] of [[0,-.135],[0,0],[0,.135],[.115,-.068],[.115,.068]]){
  const m=new T.Mesh(bigLog,bark);m.rotation.z=Math.PI/2;m.position.set(PILE.x,PILE.y+.066+y,PILE.z+z);group.add(m);pile.push(m)
 }
 const reach=new T.Mesh(new T.BoxGeometry(.46,.4,.5),new T.MeshBasicMaterial({visible:false}));reach.position.set(PILE.x,PILE.y+.14,PILE.z);group.add(reach);pile.push(reach)
 const held=new T.Mesh(new T.CylinderGeometry(.06,.067,.8,12),bark);held.visible=false;held.rotation.x=Math.PI/2;group.add(held)
 // a log end that pokes out of the stoke hole for a moment after it goes in
 const stub=new T.Mesh(new T.CylinderGeometry(.055,.06,.22,10),bark.clone());stub.rotation.z=Math.PI/2;stub.position.set(FACE-.08,STOKE.y,STOKE.z);stub.visible=false;group.add(stub)
 const flying=new T.Mesh(new T.BoxGeometry(.1,.11,.19),brickMat[0]);flying.visible=false;group.add(flying)
 const veil=document.createElement('div');veil.className='nightVeil';veil.hidden=true;veil.innerHTML='<b>하룻밤이 지났어</b><span>가마가 천천히 식었어</span>';document.body.append(veil)
 const F={stage:null,mode:null,potAt:new T.Vector3(),off:[0,0],temp:0,clock:0,started:false,lit:false,sum:0,n:0,cool:0,result:1,idle:0,anim:null,end:0,peak:0,bands:0,night:0,logs:[],stubT:0}
 const ray=new T.Raycaster(),plane=new T.Plane(),hit=new T.Vector3(),local=new T.Vector3()
 const tmp=new T.Vector3(),tmp2=new T.Vector3(),col=new T.Color(),DARK=new T.Color(0x1a0d08),EMBER=new T.Color(0x140a08)
 const flare=new T.Color()
 // the light that pours out of the opened chamber behind the pot (꺼내기)
 const burst=new T.Mesh(new T.CircleGeometry(.5,40),new T.MeshBasicMaterial({color:0xfff2c8,transparent:true,opacity:0,blending:T.AdditiveBlending,depthWrite:false}))
 const base=wheel
 burst.rotation.y=-Math.PI/2;burst.position.set(.3,base+.25,0);burst.visible=false;burst.renderOrder=3;group.add(burst)
 function onFace(caster){
  plane.setFromNormalAndCoplanarPoint(away,stand.localToWorld(hit.set(-.55,0,0)))
  if(!caster.ray.intersectPlane(plane,hit))return null
  return stand.worldToLocal(local.copy(hit))
 }
 function setPot(p){F.potAt.copy(p);body.position.copy(p)}
 function inside(p){return Math.abs(p.z)<.26&&p.y<1.25}
 function showBands(n){for(const c of chambers)c.bands.forEach((b,i)=>b.forEach(m=>m.visible=i<n));for(const c of chambers)c.peep.visible=n>=2
  brickPile.forEach((b,i)=>b.visible=i<6-2*n)}
 function firedLook(f){for(const c of chambers)for(const p of c.pots){p.m.color.copy(raw).lerp(p.glaze,f);p.m.roughness=.9-.55*f}}
 function enter(stage){
  group.visible=true;F.stage=stage;F.mode=null;F.anim=null;hand.hide();held.visible=false;veil.hidden=true;F.autoT=0;burst.visible=false
  if(stage==='load'){Object.assign(F,{temp:0,clock:0,started:false,lit:false,sum:0,n:0,cool:0,idle:0,peak:0,end:0,bands:0,night:0,logs:[],good:0,beat:0,autoT:0,sparks:0});setPot(OUT);showBands(0);firedLook(0)}
  else if(stage==='seal'||stage==='light'||stage==='heating'){setPot(tmp.set(0,base,0));F.idle=0;if(stage==='seal'){F.bands=0;showBands(0)}}
  else if(stage==='night'){F.night=0;veil.hidden=false;veil.classList.remove('go');void veil.offsetWidth;veil.classList.add('go')}
  else if(stage==='unseal'){showBands(3);firedLook(1);F.idle=0}
  // 꺼내기: the fired pot comes out into the light by itself, turning, then goes to the board outside
  else if(stage==='unload'){showBands(0);firedLook(1);setPot(tmp.set(0,base,0));F.anim={kind:'reveal',t:0}}
  // fired and out: the pot stays on the board outside while the child gets ready to walk home
  else if(stage==='home'||stage==='back'){showBands(0);firedLook(1);setPot(OUT)}
 }
 function leave(){group.visible=false;hand.hide();F.mode=null;F.anim=null;held.visible=false;veil.hidden=true;body.position.set(0,wheel,0)}
 function tap(caster){
  if(F.anim)return false
  // 그릇 넣기 and 입구 막기 are done by hand again (원장님, 2027-01-02): drag the pot once toward the
  // door, then tap the brick pile (or the doorway) three times, one band of bricks per tap
  if(F.stage==='load'&&(caster.intersectObject(body,true)[0]||caster.intersectObjects([potReach],false)[0])){
   const p=onFace(caster);if(!p)return false
   F.mode='pot';F.idle=0;F.off=[F.potAt.y-p.y,F.potAt.z-p.z];cue('wood',.4);return true
  }
  if(F.stage==='seal'&&F.bands<3&&caster.intersectObjects([brickReach,doorReach],false)[0]){F.mode='brick';F.idle=0;return true}
  // 불 지피기 by hand too (원장님, 2027-01-02): tap the firebox mouth twice, a spark each time, the
  // second one catches. It cannot fail.
  if(F.stage==='light'&&!F.lit&&caster.intersectObjects([mouthReach],false)[0]){F.mode='spark';F.idle=0;return true}
  if(F.stage==='unseal'&&caster.intersectObjects([doorReach],false)[0]){F.mode='open';return true}
  if(F.stage==='heating'&&F.clock<WINDOW&&caster.intersectObjects(pile,false)[0]){F.mode='log';F.pickFlare=flaring();held.visible=true;cue('wood',.7);return true}
  return false
 }
 function move(caster){
  const p=onFace(caster);if(!p)return
  if(F.mode==='pot'){
   p.y=clamp(p.y+F.off[0],base-.03,1.2);p.z=clamp(p.z+F.off[1],-1.2,.6)
   const k=1-clamp((Math.abs(p.z)-.26)/.5,0,1)
   setPot(tmp.set(OUT.x*(1-k),Math.max(p.y,k>.5?base:OUT.y),p.z))
   const side=p.z<0?-1:1,pc=piece()
   let t=.3;for(let q=.12;q<=.5;q+=.02)if(radius(pc.r,q)>radius(pc.r,t))t=q
   hand.ghost(1)
   hand.show('grip',tmp.set(F.potAt.x-.03,F.potAt.y+S*(foot+pc.height*t),F.potAt.z+side*(S*radius(pc.r,t)+.04)),tmp2.set(.1,.3,-side),DOWN,.2,false)
   return
  }
  if(F.mode==='log'){
   p.y=clamp(p.y,.3,1.3);p.z=clamp(p.z,-.2,1.9)
   F.logAt=[p.y,p.z]
   // the log trails from the finger back toward the pile, so its front end is where the finger is
   held.position.set(-.6,p.y+.03,p.z+.36)
   hand.ghost(1);hand.show('grip',tmp2.set(-.63,p.y,p.z+.18),up,away,.17)
  }
 }
 // 장작 타이밍: the stoke hole flares yellow-white for a moment every 1.6 s; a log that goes in
 // during the flare is a good one ("좋아!"), two or more good logs give a 덤 coin. A log at any other
 // time still burns as before; nothing is lost.
 const BEAT=1.7,FLARE=.75
 const flaring=()=>F.started&&F.clock<WINDOW&&(F.beat%BEAT)>BEAT-FLARE
 function feed(){
  // a log picked up or put in while the hole flares counts (a child's drag takes about a second)
  const good=flaring()||F.pickFlare
  const b={life:3.2,age:0};F.logs.push(b)
  if(good&&F.started){F.good++;F.goodT=0;say('좋아! 불빛이 노랗게 환할 때 딱 맞춰 넣었어. ('+F.good+'번)');for(let i=0;i<10;i++)drops.spawn(tmp.set(FACE-.06,STOKE.y+.05,STOKE.z),tmp2.set(-.3-Math.random()*.3,1.1,(Math.random()-.5)*.6),0xfff0b8,.4)}
  if(!F.started){F.started=true;F.clock=0}
  F.idle=0;cue('wood',.5);buzzOn&&buzz(18);F.stubT=.7
  for(let i=0;i<8;i++)drops.spawn(tmp.set(FACE-.06,STOKE.y,STOKE.z),tmp2.set(-.2-Math.random()*.3,.9,(Math.random()-.5)*.4),0xffb43a,.35)
 }
 function upEnd(caster,cancel){
  const mode=F.mode;F.mode=null;hand.hide()
  if(!mode||cancel){held.visible=false;if(mode==='pot')setPot(F.stage==='load'?OUT:tmp.set(0,base,0));return null}
  if(mode==='brick'){F.anim={kind:'brick',t:0};cue('wood',.45);return null}
  if(mode==='spark'){
   F.sparks=(F.sparks||0)+1;cue('wood',.4);buzzOn&&buzz(10)
   for(let i=0;i<7;i++)drops.spawn(tmp.set(MOUTH.x-.08,.58,MOUTH.z),tmp2.set(-.25-Math.random()*.2,.8,(Math.random()-.5)*.5),0xfff0a0,.22)
   if(F.sparks<2){say('불씨가 튀었어! 한 번 더 눌러 봐.');return null}
  }
  if(mode==='light'||mode==='spark'){F.lit=true;F.temp=Math.max(F.temp,.1);cue('wood',.6);buzzOn&&buzz(16);F.anim={kind:'lit',t:0}
   for(let i=0;i<10;i++)drops.spawn(tmp.set(MOUTH.x-.05,.55,MOUTH.z),tmp2.set(-.3,1,(Math.random()-.5)*.5),0xffa032,.3)
   return null}
  if(mode==='open'){F.anim={kind:'open',t:0};cue('wood',.7);buzzOn&&buzz(24);return null}
  if(mode==='log'){
   held.visible=false
   // a wide catch round the stoke hole, measured at the finger (where the log's front end is): a
   // phone drag that ends anywhere near the hole counts. Timing only decides 좋아 or not.
   const [fy,fz]=F.logAt||[9,9];F.logAt=null
   if(Math.abs(fz-STOKE.z)<.5&&fy<STOKE.y+.5){feed();return 'fed'}
   say('장작을 가마 옆 불구멍(작은 네모 구멍)까지 끌어다 놓아 봐.');return null
  }
  if(mode==='pot'){
   if(F.stage==='load'){
    if(inside(F.potAt)||F.potAt.z>OUT.z+.22){F.anim={kind:'in',t:0,from:F.potAt.clone()};buzzOn&&buzz(14);return null}
    F.anim={kind:'back',t:0,from:F.potAt.clone(),to:OUT.clone()};say('그릇을 가마 칸 안, 다른 그릇들 앞 빈자리에 놓아 봐.');return null
   }
   if(F.stage==='unload'){
    if(F.potAt.z<-.62){F.anim={kind:'out',t:0,from:F.potAt.clone()};return null}
    F.anim={kind:'back',t:0,from:F.potAt.clone(),to:tmp.set(0,base,0).clone()};say('그릇을 가마 밖 나무판까지 꺼내 봐.');return null
   }
  }
  return null
 }
 function tick(dt,t,calm){
  let out=null
  // every kiln step is by hand now; only 식히기 (the night) passes by itself
  if(!F.anim&&!F.mode&&!F.hold){
   F.autoT+=dt
  }
  if(F.anim){
   const A=F.anim;A.t+=dt
   if(A.kind==='reveal'){
    // light pours out of the opened chamber and the pot turns in it, big and bright, for a moment
    const k=Math.min(1,A.t/2)
    burst.visible=true;burst.material.opacity=.85*Math.sin(Math.PI*Math.min(1,k*1.15));burst.scale.setScalar(.5+1.3*k)
    setPot(tmp.set(-.12*Math.sin(Math.PI*k),base+.07*Math.sin(Math.PI*k),0))
    if(!calm&&Math.random()<dt*14)drops.spawn(tmp.set(-.1,base+.2+Math.random()*.2,(Math.random()-.5)*.3),tmp2.set(-.2,.5,(Math.random()-.5)*.4),0xfff4c8,.25)
    if(k>=1){burst.visible=false;F.anim={kind:'out',t:0,from:F.potAt.clone()}}
   }else
   if(A.kind==='brick'){
    // a brick from the pile flies to the door, then the whole band is in place
    const k=Math.min(1,A.t/.32),e=k*k*(3-2*k)
    flying.visible=k<1;flying.position.set(BRICKS.x+(FACE-.06-BRICKS.x)*e,BRICKS.y+.4+(FLOOR+.13+F.bands*.27-BRICKS.y-.4)*e+Math.sin(Math.PI*k)*.18,BRICKS.z*(1-e))
    if(k>=1){F.anim=null;F.bands++;showBands(F.bands);buzzOn&&buzz(14);cue('wood',.35);if(F.bands>=3)out='sealed'}
   }else if(A.kind==='lit'){if(A.t>.9){F.anim=null;out='lit'}}
   else if(A.kind==='open'){
    // the door bricks tumble down in front of the chamber
    const k=Math.min(1,A.t/.55)
    for(const c of chambers)c.bands.forEach(b=>b.forEach((m,i)=>{m.visible=k<1;m.position.x=FACE-.06-k*.25-(i%3)*.04*k;m.rotation.z=k*.9}))
    if(k>=1){F.anim=null;for(const c of chambers)c.bands.forEach(b=>b.forEach(m=>{m.position.x=FACE-.06;m.rotation.z=0}));showBands(0);out='opened'}
   }else{
    // in and out go round the wall: along the front of the kiln to the doorway, then straight through it
    const slow=A.kind==='in'||A.kind==='out',k=Math.min(1,A.t/(slow?.9:.3)),e=k*k*(3-2*k)
    const to=A.kind==='in'?tmp2.set(0,base,0):A.kind==='out'?OUT:A.to
    if(slow){
     const a0=A.from
     // in: slide along the front to z 0, then in; out: come out to the doorway, then along the front to the board
     const mid=A.kind==='in'?new T.Vector3(Math.min(a0.x,FACE-.22),a0.y+.03,0):new T.Vector3(FACE-.22,a0.y+.02,0)
     const p0=a0,p1=mid,p2=A.kind==='in'?to:new T.Vector3(OUT.x,OUT.y+.03,0),p3=A.kind==='in'?to:OUT
     const seg=A.kind==='in'?[p0,p1,p2]:[p0,p1,p2,p3],n=seg.length-1,f=e*n,i=Math.min(n-1,Math.floor(f))
     setPot(tmp.copy(seg[i]).lerp(seg[i+1],f-i))
    }else setPot(tmp.copy(A.from).lerp(to,e).setY(A.from.y+(to.y-A.from.y)*e+Math.sin(Math.PI*k)*.03))
    if(k>=1){F.anim=null;cue('wood',.5);buzzOn&&buzz(22);if(A.kind==='in')out='loaded';if(A.kind==='out')out='unloaded'}
   }
  }
  if(F.stage==='heating'){
   let target=F.lit?.1:0
   for(const b of F.logs){if(b.life<=0)continue;b.life-=dt;b.age+=dt;target+=.31*Math.min(1,b.age/.45)*Math.min(1,Math.max(0,b.life)/1.1)}
   target=Math.min(1.1,target)
   if(F.clock>WINDOW)target*=Math.max(0,1-F.cool/1.1)
   F.temp+=(target-F.temp)*Math.min(1,dt*1.7)
   if(F.started){
    F.clock+=dt
    if(F.clock<=WINDOW){if(F.temp>.12){F.sum+=F.temp*dt;F.n+=dt}F.peak=Math.max(F.peak,F.temp);F.end=F.temp}
    else{if(F.cool===0)F.result=classify(F.end);F.cool+=dt;if(F.cool>.8&&F.temp<.12){out='cooled';F.logs.length=0}}
   }else{
    F.idle+=dt
    if(F.idle>1.2&&!F.mode){const s=(t*.9)%1,e=s*s*(3-2*s);hand.ghost(.62);hand.show('point',tmp.set(-.62,.95+.04*Math.sin(Math.PI*s),PILE.z+(STOKE.z-PILE.z)*e),tmp2.set(-.1,.2,-1),DOWN,.22,false)}
   }
   if(!calm&&F.temp>.35&&Math.random()<F.temp*dt*10)drops.spawn(tmp.set(MOUTH.x-.05,.6,MOUTH.z),tmp2.set(-.1,.9+F.temp,0),0xffc058,.25)
  }else if(F.stage==='unseal'||F.stage==='seal'||F.stage==='load'||(F.stage==='light'&&!F.lit)){
   F.idle+=dt
   if(F.stage==='load'&&F.idle>.8&&!F.mode&&!F.anim){
    const k=(t*.55)%1;hand.ghost(.62)
    hand.show('grip',tmp.set(OUT.x-.03,OUT.y+.12,OUT.z+.08+.55*k),tmp2.set(.1,.3,1),DOWN,.2,false)
   }else if(F.stage!=='load'&&F.idle>.8&&!F.mode&&!F.anim){
    const s=(t*.9)%1;hand.ghost(.62)
    const at=F.stage==='seal'?tmp.set(BRICKS.x,BRICKS.y+.62+.04*Math.sin(Math.PI*2*s),BRICKS.z):F.stage==='light'?tmp.set(MOUTH.x-.1,.62+.04*Math.sin(Math.PI*2*s),MOUTH.z):tmp.set(FACE-.1,FLOOR+.5+.04*Math.sin(Math.PI*2*s),0)
    hand.show(F.stage==='unseal'?'press':'point',at,away,DOWN,.22,false)
   }
  }else if(F.stage==='night'){F.night+=dt;if(F.night>1.4){veil.hidden=true;out='morning'}}
  // glows: the firebox, the stoke hole, every peep hole and the chamber insides show the fire's colour
  const heat=F.stage==='heating'?F.temp:F.stage==='light'&&F.lit?.1:0
  fireColour(Math.min(1,heat),col)
  const on=heat>.02
  mouthGlow.material.color.copy(on?col:EMBER)
  stokeGlow.material.color.copy(on&&F.stage==='heating'?col:DARK)
  if(F.stage==='heating'){F.beat+=dt;F.goodT=(F.goodT??9)+dt;if(flaring()){fireColour(1,flare);stokeGlow.material.color.copy(flare);stokeGlow.scale.setScalar(1.35)}else stokeGlow.scale.setScalar(1)}
  for(const c of chambers){c.peep.material.color.copy(on&&F.stage==='heating'?col:DARK);c.inner.emissive.copy(col);c.inner.emissiveIntensity=F.stage==='heating'?heat*1.2:0}
  bark.emissiveIntensity=0
  if(F.stubT>0){F.stubT-=dt;stub.visible=F.stubT>0;stub.material.emissiveIntensity=1.5*(1-F.stubT/.7);stub.position.x=FACE-.08+(.7-F.stubT)*.15}else stub.visible=false
  if(F.stage!=='heating'||F.mode||F.idle<=1.2)if(F.stage==='heating'||F.stage==='load'||F.stage==='unload')hand.ghost(1)
  return out
 }
 return {group,enter,leave,tap,move,up:upEnd,tick,
  get temp(){return F.temp},get needle(){return F.clock>WINDOW?F.end:F.temp},get clock(){return F.clock},get started(){return F.started},get result(){return F.result},
  hold(on){F.hold=!!on;F.autoT=0},
  get busy(){return !!F.mode||!!F.anim},get good(){return F.good||0},get cheer(){return (F.goodT??9)<1.5},get flaring(){return flaring()},get bands(){return F.bands},get fed(){return F.logs.length},get lit(){return F.lit},
  colour:()=>'#'+fireColour(Math.min(1,F.stage==='heating'?F.temp:0)).getHexString(),
  stopHint(){F.idle=0;if(!F.mode)hand.hide()},
  target(name){
   if(name==='pot')return F.potAt.clone().setY(F.potAt.y+.18)
   if(name==='plate')return tmp.set(-.2,base+.18,0).clone()
   if(name==='outside')return OUT.clone().setY(OUT.y+.18).setZ(OUT.z-.04)
   if(name==='logs')return PILE.clone().setY(PILE.y+.18).setZ(PILE.z+.05)
   if(name==='firebox')return tmp.set(FACE-.02,STOKE.y,STOKE.z).clone()
   if(name==='bricks')return BRICKS.clone().setY(BRICKS.y+.35)
   if(name==='door')return tmp.set(FACE-.1,FLOOR+.3,-.2).clone()
   if(name==='mouth')return tmp.set(MOUTH.x-.1,.62,MOUTH.z).clone()
   return null
  }
 }
}
