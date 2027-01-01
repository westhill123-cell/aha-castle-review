// The customer who comes into the pottery (orders only): walks in and stands by the wheel, asks in a
// speech bubble, takes the pot in both hands, looks at it pleased, bows, and walks out carrying it.
// The customer is a townsperson built the same way as the market's residents (townsfolk.js), with the
// clothes, hair and hat that tell the customers apart. Stand space: +Z to the right of the wheel,
// -X toward the viewer.
import * as T from '../lib/three.module.js'
import {makeFolk} from './townsfolk.js'

// each customer as a townsperson: market hats are 0 cap, 1 black gat, 2 straw hat, 3 white headband; -1 shaven head
const LOOK={
 jumak:{female:false,dress:0x625044,coat:0xe7c68a,hat:3,seed:5},
 yakbang:{female:false,dress:0x254562,coat:0x5783a2,hat:1,seed:3},
 seodang:{female:false,dress:0x304862,coat:0xe8e2d0,hat:1,seed:6},
 tteok:{female:true,dress:0xd98aa0,coat:0xf3e6c8,seed:4},
 naru:{female:false,dress:0x483830,coat:0xb26046,hat:2,seed:0},
 daegam:{female:true,dress:0x7a3b5e,coat:0xf1e3cf,seed:2},
 hwawon:{female:false,dress:0x47537b,coat:0x7cbbb5,hat:1,seed:2},
 seunim:{female:false,dress:0x8d8a80,coat:0xa8a49a,hat:-1,seed:1},
 janchi:{female:true,dress:0xb72e47,coat:0x8fd5be,seed:6},
 suldo:{female:false,dress:0x6e4a2f,coat:0xd8c6a4,hat:3,seed:1}
}
// in front of the back shelf, right of the wheel, so no jar on the shelf stands in front of the customer
// in front of the shop counter (its top must not cut through the customer), right of the wheel, behind the water bowl
const SPOT=new T.Vector3(.3,0,.56),DOOR=new T.Vector3(.3,0,2.9),ASIDE=new T.Vector3(.05,0,.44),BACK=new T.Vector3(.2,0,.42)
const SIZE=.9

export function makeVisitor({stand,host}){
 const root=new T.Group();root.name='그릇집 · 손님';root.visible=false;stand.add(root)
 // the townsperson faces +Z in its own space; turn it so that, like before, it faces -X (the viewer)
 const turn=new T.Group();turn.rotation.y=-Math.PI/2;root.add(turn)
 const folks={}
 let folk=null
 function person(id){
  const key=LOOK[id]?id:'jumak'
  if(!folks[key]){const f=makeFolk({...LOOK[key],size:SIZE});f.mesh.name='손님 · '+key;f.mesh.visible=false;turn.add(f.mesh);folks[key]=f}
  return folks[key]
 }
 // the bubble beside the head is a page element, so the words stay sharp and readable
 const bubble=document.createElement('div');bubble.className='visitBubble';bubble.hidden=true;host.after(bubble)
 const S={want:null,id:null,mode:'gone',t:0,reach:0,bow:0,text:'',carry:false,served:null,quiet:false,aside:0,room:false,back:0}
 const hand=new T.Vector3(),tmp=new T.Vector3(),a=new T.Vector3(),b=new T.Vector3()
 function dress(id){for(const f of Object.values(folks))f.mesh.visible=false;folk=person(id);folk.mesh.visible=true}
 function place(p,rot){root.position.copy(p);root.rotation.y=rot}
 function pose(t,walk,calm){
  if(!folk)return
  const {body,head,arms,legs,lower}=folk
  const k=calm?0:walk,ph=t*7.5
  // a walk: legs and arms swing in turn, the body bobs a little
  legs.forEach((l,i)=>{const s=Math.sin(ph+(i?Math.PI:0));l.hip.rotation.x=-.42*k*s;l.knee.rotation.x=.55*k*Math.max(0,-s)})
  lower.position.y=.633-(calm?0:.012*k*Math.abs(Math.sin(ph)))
  // both arms reach forward to take and hold the pot; a bow of thanks bends the body
  arms.forEach(arm=>{
   const swing=.32*k*Math.sin(ph+(arm.side<0?Math.PI:0))*(1-S.reach)
   arm.arm.rotation.set(-1.05*S.reach+swing,0,arm.side*(.08+.18*S.reach))
   arm.fore.rotation.set(-.55*S.reach,0,-arm.side*.25*S.reach)
  })
  body.rotation.x=.38*S.bow
  head.rotation.x=.18*S.bow-.08*S.reach
 }
 return {
  // who should be in the shop now (an order offered or taken), or null
  want(o){S.want=o?o.id:null;if(S.want!==S.served&&S.want)S.served=S.served===S.want?S.served:null},
  say(t){S.text=t||''},
  // no bubble while something else needs the space, like the ruler of a height check
  quiet(q){S.quiet=!!q},
  // make room while the pot is handed over: step back a little so the pot never passes through the customer
  room(r){S.room=!!r},
  get here(){return S.mode==='wait'||S.mode==='receive'||S.mode==='happy'},
  get busy(){return S.mode==='arrive'||S.mode==='leave'},
  get carrying(){return S.carry},
  get who(){return S.id},
  // between the two hands, in front of the chest, where the pot is held (stand space)
  hands(out=hand){
   if(!folk)return out.set(SPOT.x-.3,.9,SPOT.z)
   root.updateWorldMatrix(true,true)
   folk.arms[0].wrist.getWorldPosition(a);folk.arms[1].wrist.getWorldPosition(b)
   return stand.worldToLocal(out.copy(a).add(b).multiplyScalar(.5))
  },
  receive(){if(S.mode!=='gone'){S.mode='receive';S.t=0;S.carry=true}},
  happy(t){S.mode='happy';S.t=0;S.text=t},
  leaveNow(){if(S.mode!=='gone'&&S.mode!=='leave'){S.mode='leave';S.t=0}},
  hide(){root.visible=false;bubble.hidden=true;S.mode='gone';S.id=null;S.carry=false},
  tick(dt,t,calm,cam,visible){
   S.t+=dt
   // come and go: a different customer first walks out, then the next one walks in
   if(S.mode==='gone'&&S.want&&visible&&S.want!==S.served){S.id=S.want;dress(S.id);S.mode='arrive';S.t=0;S.text='';root.visible=true}
   if((S.mode==='arrive'||S.mode==='wait')&&(S.want!==S.id||!visible)){S.mode='leave';S.t=0}
   if(S.mode==='happy'&&S.t>2.6){S.mode='leave';S.t=0;S.served=S.id}
   let walk=0
   // walking in faces the way it goes (toward -Z), then turns to the wheel and the viewer
   if(S.mode==='arrive'){const k=Math.min(1,S.t/1.8);place(tmp.copy(DOOR).lerp(SPOT,1-(1-k)**2),k<.85?-Math.PI/2:-.45);walk=k<1?1:0;if(k>=1){S.mode='wait';S.t=0}}
   else if(S.mode==='leave'){const k=Math.min(1,S.t/1.8);place(tmp.copy(SPOT).lerp(DOOR,k*k),Math.PI/2);walk=1;if(k>=1){root.visible=false;S.mode='gone';S.id=null;const had=S.carry;S.carry=false;if(had)S.dropped=true}}
   // during a height check the customer steps back and aside, out from behind the ruler
   else if(S.mode!=='gone'){S.aside+=((S.quiet?1:0)-S.aside)*Math.min(1,dt*4);S.back+=((S.room&&!S.carry?1:0)-S.back)*Math.min(1,dt*4);place(tmp.copy(SPOT).addScaledVector(ASIDE,S.aside).addScaledVector(BACK,S.back),-.45)}
   const reachTo=S.carry||S.mode==='receive'?1:0;S.reach+=(reachTo-S.reach)*Math.min(1,dt*6)
   const bowTo=S.mode==='happy'&&S.t>.4&&S.t<1.4?1:0;S.bow+=(bowTo-S.bow)*Math.min(1,dt*5)
   pose(t,walk,calm)
   // the bubble sits beside the head, on the side toward the wheel, below the buttons at the top
   // no bubble while walking in: it would sit over the face and the buttons; it shows once the customer stands
   const show=visible&&root.visible&&S.text&&!S.quiet&&(S.mode==='wait'||S.mode==='receive'||S.mode==='happy')&&!!cam&&!!folk
   bubble.hidden=!show
   if(show){
    if(bubble.textContent!==S.text)bubble.textContent=S.text
    root.updateWorldMatrix(true,true)
    folk.head.getWorldPosition(a);const w=a.project(cam),box=host.getBoundingClientRect()
    const x=box.left+box.width*(1+w.x)/2,y=box.top+box.height*(1-w.y)/2
    const bw=bubble.offsetWidth||200,bh=bubble.offsetHeight||44,top=box.height<=430?70:82
    // bottom centre of the bubble (it is drawn above and centred on this point)
    // clear of the face: the head's size on screen sets the gap, and the bubble's bottom sits above the eyes
    folk.head.getWorldPosition(b);b.y+=.22*SIZE;const top2=b.project(cam),r=Math.max(18,Math.abs((1-top2.y)/2*box.height-(1-w.y)/2*box.height))
    let bx=x-bw/2-Math.max(30,r*1.25),by=y-r*.35
    bx=Math.max(box.left+bw/2+8,Math.min(box.right-bw/2-8,bx))
    by=Math.max(box.top+top+bh,Math.min(box.bottom-120,by))
    bubble.style.left=bx.toFixed(0)+'px';bubble.style.top=by.toFixed(0)+'px'
    bubble.dataset.x=bx.toFixed(0);bubble.dataset.y=by.toFixed(0)
   }
   const dropped=S.dropped;S.dropped=false
   return dropped?'gone':null
  }
 }
}
