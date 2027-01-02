// Stage 5 (only with ?orders=1): a pot the child sold, shown being used where the customer lives
// or works. Its own small room drawn on layer 4, like the kiln and the tool shop, so the street,
// the government offices and the palace feast are not touched. The pot is the child's real work
// (the low-detail lathe used by the street stall), with a little of what it holds.
import * as T from '../lib/three.module.js'
import {lathe,foot} from './form.js'
import {surface,poster} from './pattern.js'
import {slip,fireOf} from './clay.js'

// where each customer uses the pot, and what is in it
export const PLACES={
 jumak:{set:'market',fill:'water',say:'주막 주인이 장터 가게에서 손님들 마실 물을 담아 써요.'},
 tteok:{set:'market',fill:'cakes',say:'떡집 아주머니가 장터 가게에 떡을 담아 팔아요.'},
 suldo:{set:'market',fill:'cover',say:'술도가 주인이 장터 가게 앞에서 식초를 익혀요.'},
 yakbang:{set:'office',fill:'stopper',say:'약방 의원이 약물을 담아 마개를 꼭 닫아 두어요.'},
 seodang:{set:'office',fill:'water',say:'서당 훈장님 책상에서 아이들이 먹 갈 물을 떠요.'},
 hwawon:{set:'office',fill:'branch',say:'도화서 화원이 매화 가지를 꽂아 놓고 그림을 그려요.'},
 daegam:{set:'feast',fill:'cover',say:'대감댁 찬모가 상에 장을 담아 올렸어요.'},
 seunim:{set:'feast',fill:'rice',say:'절 스님이 공양 때 밥을 담아 먹어요.'},
 janchi:{set:'feast',fill:'soup',say:'잔칫집 숙수가 잔칫상에 국을 듬뿍 담아 올렸어요.'},
 naru:{set:'river',fill:'stopper',say:'나루 뱃사공이 배에 싣고 강을 건너요.'}
}
export const SETS={market:'장터 가게',office:'관청 책상',feast:'잔칫상',river:'나루'}

export function makeUses({stand}){
 const group=new T.Group();group.name='그릇집 · 판 그릇이 쓰이는 모습';group.visible=false;stand.add(group)
 const M=(color,r=.75,extra={})=>new T.MeshStandardMaterial({color,roughness:r,...extra})
 const box=(w,h,d,mat,x,y,z,parent)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,d),mat);m.position.set(x,y,z);(parent||group).add(m);return m}
 // one room: a back wall and floor shared by every setting, then a set of props for each
 const wall=new T.Mesh(new T.PlaneGeometry(6,3.4),M(0x9a6a44,.9));wall.rotation.y=-Math.PI/2;wall.position.set(.9,1.2,0);group.add(wall)
 const floor=new T.Mesh(new T.PlaneGeometry(4,6),M(0x6b4428,.95));floor.rotation.x=-Math.PI/2;floor.position.set(-1,0,0);group.add(floor)
 const sets={}
 const top=.8   // height of the surface the pot stands on
 {// market stall: a counter under a cloth awning, with a few goods beside the pot
  const g=new T.Group();sets.market=g;group.add(g)
  box(.7,top-.025,2.2,M(0xa4642f),.2,(top-.025)/2,0,g);box(.78,.05,2.3,M(0xd9a063,.6),.2,top-.025,0,g)
  // a cloth awning sloping down from the back wall toward the front, above the counter
  const tilt=new T.Group();tilt.position.set(.4,1.72,0);tilt.rotation.z=.38;g.add(tilt)
  const awning=new T.Mesh(new T.PlaneGeometry(1.1,2.6),M(0xe7d2a6,.9,{side:T.DoubleSide}));awning.rotation.x=-Math.PI/2;tilt.add(awning)
  for(const z of [-1.2,1.2])box(.05,1.8,.05,M(0x5a3a22),.75,.9,z,g)
  const jar=M(0x7a4326,.7);for(const [z,s] of [[-.75,.9],[-.5,.7],[.7,.8]]){const j=new T.Mesh(new T.SphereGeometry(.08,14,10),jar);j.scale.set(s,s*1.15,s);j.position.set(.35,top+.07*s,z);g.add(j)}
 }
 {// office: a low dark writing desk in front of a folding screen, paper, brush and inkstone
  const g=new T.Group();sets.office=g;group.add(g)
  const wood=M(0x4a2a18,.6)
  box(.6,.05,1.6,wood,.15,top-.025,0,g)
  for(const [x,z] of [[-.1,-.72],[-.1,.72],[.4,-.72],[.4,.72]])box(.05,top-.05,.05,wood,x,(top-.05)/2,z,g)
  for(let i=0;i<6;i++){const p=box(.02,1.2,.42,M(i%2?0xe9dcc0:0xf1e6cf,.9),.7,1.15,-1.05+i*.42,g);p.rotation.y=(i%2?.12:-.12)}
  box(.26,.004,.36,M(0xfbf6ea,.9),.12,top+.002,.42,g)                               // paper
  box(.1,.03,.14,M(0x222222,.4),.2,top+.015,-.5,g)                                  // inkstone
  const brush=new T.Mesh(new T.CylinderGeometry(.008,.008,.24,8),M(0xc99a55));brush.rotation.x=Math.PI/2;brush.position.set(0,top+.012,.42);g.add(brush)
 }
 {// feast: a red lacquered round table with small white bowls around the pot
  const g=new T.Group();sets.feast=g;group.add(g)
  const lac=M(0x8e2a1c,.35)
  const t=new T.Mesh(new T.CylinderGeometry(.7,.7,.05,40),lac);t.position.set(.1,top-.025,0);g.add(t)
  const leg=new T.Mesh(new T.CylinderGeometry(.5,.62,top-.05,40,1,true),lac);leg.position.set(.1,(top-.05)/2,0);g.add(leg)
  const bowl=M(0xf6f1e4,.3)
  for(const [x,z] of [[-.3,-.42],[-.3,.42],[.35,-.45],[.35,.45],[.45,0]]){const b=new T.Mesh(new T.CylinderGeometry(.07,.045,.05,20),bowl);b.position.set(x,top+.025,z);g.add(b)
   const f=new T.Mesh(new T.CylinderGeometry(.062,.062,.01,20),M([0xd9a04a,0x7fa04a,0xc8553a][Math.abs(Math.round(x*10+z*10))%3],.8));f.position.set(x,top+.046,z);g.add(f)}
 }
 {// ferry: a wooden boat on the river, the pot standing in it
  const g=new T.Group();sets.river=g;group.add(g)
  const water=new T.Mesh(new T.PlaneGeometry(4,6),M(0x4f8fb4,.2,{metalness:.1}));water.rotation.x=-Math.PI/2;water.position.set(-1,.5,0);g.add(water)
  const hull=M(0x8a5a30,.8)
  box(.7,.18,1.9,hull,.1,.6,0,g);for(const s of [-1,1]){const e=box(.5,.18,.5,hull,.1,.6,s*1.1,g);e.rotation.y=s*.6}
  box(.6,.03,1.6,M(0xb98a50,.7),.1,top-.11,0,g)
  const oar=new T.Mesh(new T.CylinderGeometry(.015,.015,1,8),M(0xc9a36a));oar.rotation.set(.9,0,.2);oar.position.set(.35,.9,.75);g.add(oar)
 }
 const fills={
  water:()=>{const m=new T.Mesh(new T.CylinderGeometry(1,1,.01,28),M(0x6fb6d6,.15,{transparent:true,opacity:.88}));return [m,'in']},
  soup:()=>[new T.Mesh(new T.CylinderGeometry(1,1,.01,28),M(0xc0702e,.3)),'in'],
  rice:()=>{const m=new T.Mesh(new T.SphereGeometry(1,20,10,0,Math.PI*2,0,Math.PI/2),M(0xfbf8ee,.8));return [m,'mound']},
  cakes:()=>{const g=new T.Group();for(let i=0;i<5;i++){const c=new T.Mesh(new T.CylinderGeometry(.22,.22,.16,14),M(i%2?0xf4efe2:0xe6b6c4,.8));const a=i/5*Math.PI*2;c.position.set(Math.sin(a)*.45,.08+(i%2)*.05,Math.cos(a)*.45);g.add(c)}return [g,'mound']},
  cover:()=>{const m=new T.Mesh(new T.SphereGeometry(1,20,8,0,Math.PI*2,0,Math.PI/2.6),M(0xeadfc6,.95));m.scale.y=.35;return [m,'lid']},
  stopper:()=>{const m=new T.Mesh(new T.CylinderGeometry(1,.85,1,20),M(0xb98a50));m.scale.y=.6;return [m,'lid']},
  branch:()=>{const g=new T.Group(),bark=M(0x5a3a22,.8),bloom=M(0xf3b8c8,.6)
   const stem=(x,y,z,l,rx,rz)=>{const s=new T.Mesh(new T.CylinderGeometry(.02,.035,l,6),bark);s.position.set(x,y+l/2*Math.cos(rx),z+Math.sin(rx)*l/2);s.rotation.set(rx,0,rz);g.add(s);return s}
   stem(0,0,0,2.2,0,0);stem(0,1.2,0,1.2,.6,0);stem(0,1.6,0,1,-.7,.2)
   for(const [x,y,z] of [[0,2.2,0],[0,1.75,.55],[0,2.05,-.55],[.05,1.5,.3],[0,2.4,.15],[-.05,1.9,-.2]]){const b=new T.Mesh(new T.SphereGeometry(.1,8,6),bloom);b.position.set(x,y,z);g.add(b)}
   return [g,'stick']}
 }
 let pot=null,fill=null,now=null
 function clear(){
  if(pot){pot.removeFromParent();pot.geometry.dispose();pot.material.map?.dispose();pot.material.dispose();pot=null}
  if(fill){fill.removeFromParent();fill=null}
 }
 function surfaceY(set){return set==='river'?top-.095:top}
 return {group,PLACES,
  // show one sold pot where its customer uses it
  show(piece,orderId,angle=0){
   clear();const place=PLACES[orderId]||PLACES.jumak;now=orderId
   for(const [k,g] of Object.entries(sets))g.visible=k===place.set
   // the child's pot, built as on the street stall: low-detail lathe, baked colours, its painting
   const ink=surface(256);poster(ink,piece)
   const atlas=surface(256);atlas.fillStyle=slip[piece.slip][1];atlas.fillRect(0,0,256,128);atlas.drawImage(ink.canvas,0,10,256,92)
   const image=new T.CanvasTexture(atlas.canvas);image.colorSpace=T.SRGBColorSpace;image.wrapS=T.RepeatWrapping
   const {geometry}=lathe(piece,true),fire=fireOf(piece)
   geometry.computeBoundingBox()
   pot=new T.Mesh(geometry,new T.MeshStandardMaterial({map:image,vertexColors:true,roughness:[.92,.3,.18][fire],metalness:0,color:[0xf3c9a0,0xfff7ea,0xbfe6d6][fire]}))
   const bb=geometry.boundingBox,hgt=bb.max.y-bb.min.y,wid=Math.max(bb.max.x-bb.min.x,bb.max.z-bb.min.z)
   const s=Math.min(.68/hgt,.62/wid);pot.scale.setScalar(s)
   // the side the child chose to show faces the viewer, as on the street stall
   const y0=surfaceY(place.set);pot.position.set(.1,y0-bb.min.y*s,0);pot.rotation.y=angle-Math.PI/2
   group.add(pot)
   // what it holds: water or soup near the rim, a mound of rice or cakes, a lid or stopper, a branch
   const [m,how]=fills[place.fill]();fill=m
   const rim=Math.max(.04,(piece.r[piece.r.length-1]-.08))*s,lip=y0+hgt*s
   if(how==='in'){m.scale.set(rim,1,rim);m.position.set(.1,lip-.025,0)}
   else if(how==='mound'){const k=rim*(place.fill==='cakes'?.55:.95);m.scale.setScalar(k);if(place.fill==='rice')m.scale.y=k*.6;m.position.set(.1,lip-.01,0)}
   else if(how==='lid'){m.scale.set(rim*1.05,place.fill==='stopper'?.05:rim*.35,rim*1.05);m.position.set(.1,lip+(place.fill==='stopper'?.02:0),0)}
   else{m.scale.setScalar(.12);m.position.set(.1,lip-.08,0)}
   group.add(m)
   group.visible=true
  },
  hide(){group.visible=false;clear();now=null},
  get shown(){return now}
 }
}
