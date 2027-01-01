// The customer who comes into the pottery (orders only): walks in and stands by the counter, asks in a
// speech bubble, takes the pot in both hands, looks at it pleased, bows, and walks out carrying it.
// A small low-poly figure built here (the street's own figures are fixed in the street scene), with
// a hat or hair that tells the customers apart. Stand space: +Z to the right of the wheel, -X toward
// the viewer.
import * as T from '../lib/three.module.js'

const LOOK={
 jumak:{robe:0x8a6d4b,top:0xe9dcc0,hat:'band'},
 yakbang:{robe:0x5b7f6a,top:0xe8e2d0,hat:'gat'},
 seodang:{robe:0xe8e2d0,top:0xf4efe4,hat:'gat'},
 tteok:{robe:0xd98aa0,top:0xf3e6c8,hat:'bun'},
 naru:{robe:0x6b5a3a,top:0xb99a6a,hat:'straw'},
 daegam:{robe:0x7a3b5e,top:0xf1e3cf,hat:'bun'},
 hwawon:{robe:0x3d5c8a,top:0xe8e2d0,hat:'gat'},
 seunim:{robe:0x8d8a80,top:0xa8a49a,hat:'bald'},
 janchi:{robe:0xe6d7b8,top:0xf4efe4,hat:'band'},
 suldo:{robe:0x6e4a2f,top:0xd8c6a4,hat:'band'}
}
const SPOT=new T.Vector3(1,0,.45),DOOR=new T.Vector3(1,0,2.7)

export function makeVisitor({stand,host}){
 const root=new T.Group();root.name='그릇집 · 손님';root.visible=false;root.scale.setScalar(.9);stand.add(root)
 const M=c=>new T.MeshStandardMaterial({color:c,roughness:.8})
 const skin=M(0xf0c9a0),dark=M(0x241c18)
 const robeMat=M(0x8a6d4b),topMat=M(0xe9dcc0)
 const body=new T.Group();root.add(body)
 const robe=new T.Mesh(new T.CylinderGeometry(.17,.3,.95,20),robeMat);robe.position.y=.5;body.add(robe)
 const torso=new T.Mesh(new T.CylinderGeometry(.13,.17,.38,18),topMat);torso.position.y=1.15;body.add(torso)
 const head=new T.Mesh(new T.SphereGeometry(.12,20,14),skin);head.position.y=1.46;body.add(head)
 for(const z of [-.045,.045]){const e=new T.Mesh(new T.SphereGeometry(.014,8,6),dark);e.position.set(-.108,1.48,z);body.add(e)}
 const smile=new T.Mesh(new T.TorusGeometry(.03,.006,6,12,Math.PI),dark);smile.rotation.set(0,Math.PI/2,Math.PI);smile.position.set(-.115,1.43,0);body.add(smile)
 // hats and hair, one shown per customer
 const hats={
  gat:(()=>{const g=new T.Group();const b=new T.Mesh(new T.CylinderGeometry(.26,.26,.01,28),dark);b.position.y=1.56;g.add(b);const c=new T.Mesh(new T.CylinderGeometry(.08,.09,.14,20),dark);c.position.y=1.63;g.add(c);return g})(),
  band:(()=>{const g=new T.Group();const h=new T.Mesh(new T.SphereGeometry(.125,20,10,0,Math.PI*2,0,Math.PI/2.2),dark);h.position.y=1.47;g.add(h);const b=new T.Mesh(new T.TorusGeometry(.122,.018,8,24),M(0xf6f1e4));b.rotation.x=Math.PI/2;b.position.y=1.52;g.add(b);return g})(),
  bun:(()=>{const g=new T.Group();const h=new T.Mesh(new T.SphereGeometry(.127,20,10,0,Math.PI*2,0,Math.PI/2),dark);h.position.y=1.47;g.add(h);const k=new T.Mesh(new T.SphereGeometry(.06,12,10),dark);k.position.set(.1,1.44,0);g.add(k);return g})(),
  straw:(()=>{const g=new T.Group();const c=new T.Mesh(new T.ConeGeometry(.3,.16,24),M(0xcfb27a));c.position.y=1.62;g.add(c);return g})(),
  bald:new T.Group()
 }
 for(const h of Object.values(hats)){h.visible=false;body.add(h)}
 // arms from the shoulders; they swing while walking and reach forward to take the pot
 const arms=[-1,1].map(s=>{const a=new T.Group();a.position.set(0,1.3,s*.17);const m=new T.Mesh(new T.CylinderGeometry(.035,.04,.4,10),topMat);m.position.y=-.2;a.add(m);const h=new T.Mesh(new T.SphereGeometry(.045,10,8),skin);h.position.y=-.42;a.add(h);body.add(a);return a})
 // the bubble above the head is a page element, so the words stay sharp and readable
 const bubble=document.createElement('div');bubble.className='visitBubble';bubble.hidden=true;host.after(bubble)
 const S={want:null,id:null,mode:'gone',t:0,reach:0,bow:0,text:'',carry:false,served:null}
 const hand=new T.Vector3(),tmp=new T.Vector3()
 function dress(id){
  const L=LOOK[id]||LOOK.jumak;robeMat.color.setHex(L.robe);topMat.color.setHex(L.top)
  for(const [k,h] of Object.entries(hats))h.visible=k===L.hat
 }
 function place(p,faceRight){root.position.copy(p);root.rotation.y=faceRight?Math.PI/2:-.5}
 return {
  // who should be in the shop now (an order offered or taken), or null
  want(o){S.want=o?o.id:null;if(S.want!==S.served&&S.want)S.served=S.served===S.want?S.served:null},
  say(t){S.text=t||''},
  get here(){return S.mode==='wait'||S.mode==='receive'||S.mode==='happy'},
  get busy(){return S.mode==='arrive'||S.mode==='leave'},
  get carrying(){return S.carry},
  // hands in front of the chest, where the pot is held (stand space)
  hands(out=hand){body.updateWorldMatrix(true,false);return stand.worldToLocal(body.localToWorld(out.set(-.3,.92,0)))},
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
   if(S.mode==='arrive'){const k=Math.min(1,S.t/1.8);place(tmp.copy(DOOR).lerp(SPOT,1-(1-k)**2),false);root.rotation.y=k<.85?-Math.PI/2:-.5;walk=k<1?1:0;if(k>=1){S.mode='wait';S.t=0}}
   else if(S.mode==='leave'){const k=Math.min(1,S.t/1.8);place(tmp.copy(SPOT).lerp(DOOR,k*k),true);walk=1;if(k>=1){root.visible=false;S.mode='gone';S.id=null;const had=S.carry;S.carry=false;if(had)S.dropped=true}}
   else if(S.mode!=='gone')place(SPOT,false)
   // walking bob and arm swing; reaching forward to take and hold the pot; a bow of thanks
   const bob=calm?0:walk*.025*Math.abs(Math.sin(t*9))
   body.position.y=bob
   const reachTo=S.carry?1:S.mode==='receive'?1:0;S.reach+=(reachTo-S.reach)*Math.min(1,dt*6)
   arms.forEach((a,i)=>{const swing=calm?0:walk*.4*Math.sin(t*9+(i?Math.PI:0));a.rotation.set(0,0,-S.reach*1.25+swing*(1-S.reach));a.rotation.x=(i?-1:1)*S.reach*.35})
   const bowTo=S.mode==='happy'&&S.t>.4&&S.t<1.4?1:0;S.bow+=(bowTo-S.bow)*Math.min(1,dt*5)
   body.rotation.z=S.bow*.32
   // bubble over the head
   const show=visible&&root.visible&&S.text&&S.mode!=='leave'&&!!cam
   bubble.hidden=!show
   if(show){
    if(bubble.textContent!==S.text)bubble.textContent=S.text
    root.updateWorldMatrix(true,true)
    const w=body.localToWorld(tmp.set(0,1.78,0)).project(cam),box=host.getBoundingClientRect()
    const x=box.left+box.width*(1+w.x)/2,y=box.top+box.height*(1-w.y)/2
    bubble.style.left=Math.max(box.left+90,Math.min(box.right-90,x)).toFixed(0)+'px';bubble.style.top=Math.max(box.top+64,y).toFixed(0)+'px'
   }
   const dropped=S.dropped;S.dropped=false
   return dropped?'gone':null
  }
 }
}
