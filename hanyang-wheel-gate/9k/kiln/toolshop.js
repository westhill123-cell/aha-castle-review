// The neighbour's tool and colour shop (stage 3, only with ?orders=1). The child spends 엽전 earned
// from orders on things used in the next pot. Every price is shown by a stack of coins in front of
// the thing; nothing is random, nothing can be bought twice, and there is no debt.
import * as T from '../lib/three.module.js'
import {TITLES} from './orders.js'

// what each item unlocks is an index into clay.js slip/inks or a brush size, used by the paint stage
export const GOODS=[
 {id:'gold',name:'금빛 물감',price:2,unlock:['ink',10],color:0xa8772a,kind:'jar'},
 {id:'jade',name:'옥색 물감',price:2,unlock:['ink',11],color:0x63b8a0,kind:'jar'},
 {id:'persimmon',name:'감빛 바탕흙',price:2,unlock:['slip',6],color:0xe59a52,kind:'clay'},
 {id:'ink',name:'먹빛 바탕흙',price:3,unlock:['slip',7],color:0x3b3430,kind:'clay'},
 {id:'bigbrush',name:'아주 굵은 붓',price:3,unlock:['tip',3],color:0xc99a55,kind:'brush'},
 // 4단계: two more for the harder orders, so the list ends at seven
 // these two open when the child's title reaches 솜씨 좋은 도공 (8 points)
 {id:'silver',name:'은빛 물감',price:3,unlock:['ink',12],color:0xc3c8cf,kind:'jar',level:TITLES[1][0]},
 {id:'leaf',name:'연둣빛 바탕흙',price:3,unlock:['slip',8],color:0xcfe3a8,kind:'clay',level:TITLES[1][0]},
 // 도공 도구 (2027-01-02 원장님 확정 1차): 꽃·별 도장
 {id:'gwiyal',name:'귀얄 붓',price:5,unlock:['tool','ring'],color:0xd8c39a,kind:'brush',level:TITLES[1][0]},
 {id:'stand2',name:'전시대 두 칸',price:6,unlock:['tool','stand2'],color:0xa4642f,kind:'clay',level:TITLES[1][0]},
 {id:'bigwheel',name:'큰 물레판',price:7,unlock:['tool','bigwheel'],color:0x8a5a34,kind:'wheel',level:TITLES[1][0]},
 {id:'stampband',name:'국화 도장 띠',price:6,unlock:['tool','band'],color:0xb07a4a,kind:'stamp',level:TITLES[1][0]},
 {id:'stamps1',name:'꽃·별 도장',price:5,unlock:['stamp',1],color:0x9a6a44,kind:'stamp',level:TITLES[1][0]},
 // 명장 재료 (1차): 철화 안료, 백자 흙 / 명장 도장 (2차): 물고기·연꽃
 {id:'kilnslot',name:'가마 칸 하나 더',price:14,unlock:['tool','kilnslot'],color:0xa0522d,kind:'clay',level:TITLES[2][0]},
 {id:'coil',name:'흙가래 붙이기',price:12,unlock:['tool','coil'],color:0xc98a5a,kind:'clay',level:TITLES[2][0]},
 {id:'inlay',name:'상감 칼',price:10,unlock:['tool','inlay'],color:0x6a6a70,kind:'brush',level:TITLES[2][0]},
 {id:'gupkal',name:'굽칼',price:10,unlock:['tool','gupkal'],color:0x9a9aa0,kind:'brush',level:TITLES[2][0]},
 {id:'stamps2',name:'물고기·연꽃 도장',price:8,unlock:['stamp',2],color:0x7a4a2c,kind:'stamp',level:TITLES[2][0]},
 {id:'iron',name:'철화 안료',price:9,unlock:['ink',13],color:0x6b2e1a,kind:'jar',level:TITLES[2][0]},
 {id:'baekja',name:'백자 흙',price:12,unlock:['slip',9],color:0xf8f6f0,kind:'clay',level:TITLES[2][0]}
]

export function makeToolshop({stand,T:_}){
 const group=new T.Group();group.name='그릇집 · 이웃 도구 가게';group.visible=false;stand.add(group)
 const wall=new T.Mesh(new T.PlaneGeometry(6,3.4),new T.MeshStandardMaterial({color:0x8a5632,roughness:.9}))
 wall.rotation.y=-Math.PI/2;wall.position.set(.9,1.2,0);group.add(wall)
 const floor=new T.Mesh(new T.PlaneGeometry(4,6),new T.MeshStandardMaterial({color:0x6b4428,roughness:.95}));floor.rotation.x=-Math.PI/2;floor.position.set(-1,-.02,0);group.add(floor)
 // dark beams on the back wall
 const beam=new T.MeshStandardMaterial({color:0x4a2a18,roughness:.85})
 for(const y of [.55,1.55]){const b=new T.Mesh(new T.BoxGeometry(.06,.07,4.2),beam);b.position.set(.86,y,0);group.add(b)}
 const counter=new T.Mesh(new T.BoxGeometry(.7,.78,2.2),new T.MeshStandardMaterial({color:0xa4642f,roughness:.75}))
 counter.position.set(.2,.39,0);group.add(counter)
 const top=new T.Mesh(new T.BoxGeometry(.78,.05,2.3),new T.MeshStandardMaterial({color:0xd9a063,roughness:.6}))
 top.position.set(.2,.805,0);group.add(top)
 const shelf=new T.Mesh(new T.BoxGeometry(.3,.04,2.2),new T.MeshStandardMaterial({color:0xd9a063,roughness:.6}))
 shelf.position.set(.72,1.35,0);group.add(shelf)
 // jars and bowls on the back shelf, for a shop that looks stocked
 // Joseon pots with a foot, a body, a shoulder, a neck and a lip: a white moon jar, a brown onggi jar,
 // a white bottle and a celadon maebyeong, in turn along the shelf
 const SHAPES=[
  [[0,0],[.045,0],[.05,.012],[.075,.05],[.088,.09],[.08,.13],[.05,.158],[.036,.166],[.042,.176],[.036,.179],[.03,.172]],
  [[0,0],[.05,0],[.055,.01],[.08,.06],[.09,.1],[.085,.13],[.065,.155],[.058,.161],[.066,.169],[.06,.172],[.052,.166]],
  [[0,0],[.04,0],[.045,.01],[.065,.05],[.06,.09],[.035,.12],[.018,.15],[.016,.18],[.027,.2],[.022,.203],[.013,.195]],
  [[0,0],[.035,0],[.04,.01],[.05,.05],[.07,.12],[.068,.15],[.045,.17],[.02,.18],[.023,.195],[.018,.198],[.011,.19]]
 ].map(pts=>new T.LatheGeometry(pts.map(([r,h])=>new T.Vector2(r,h)),24))
 const GLAZE=[0xf2ede2,0x5e3b27,0xf4efe6,0x94bba7].map((c,i)=>new T.MeshStandardMaterial({color:c,roughness:i===1?.55:.3,side:T.DoubleSide}))
 const band=new T.MeshStandardMaterial({color:0x3f5f8f,roughness:.4})
 for(let i=0;i<7;i++){
  const k=i%4,j=new T.Mesh(SHAPES[k],GLAZE[k]);j.position.set(.72,1.37,-.9+i*.3);group.add(j)
  // a thin blue line on the shoulder of the white pots
  if(k===0||k===2){const r=new T.Mesh(new T.TorusGeometry(k===0?.084:.062,.0035,6,28),band);r.rotation.x=Math.PI/2;r.position.set(.72,1.37+(k===0?.11:.065),-.9+i*.3);group.add(r)}
 }
 const coinShape=new T.Shape();coinShape.absarc(0,0,.03,0,Math.PI*2)
 const hole=new T.Path();hole.moveTo(-.009,-.009);hole.lineTo(.009,-.009);hole.lineTo(.009,.009);hole.lineTo(-.009,.009);hole.lineTo(-.009,-.009);coinShape.holes.push(hole)
 const coinGeo=new T.ExtrudeGeometry(coinShape,{depth:.006,bevelEnabled:false,curveSegments:16});coinGeo.rotateX(Math.PI/2)
 const coinMat=new T.MeshStandardMaterial({color:0xf0c060,roughness:.28,metalness:.5,emissive:0x4a3000})
 const plate=new T.MeshStandardMaterial({color:0xf1dcb5,roughness:.8})
 // seven things along the counter: spaced evenly and a little smaller than when there were five
 // a low wooden step at the back of the counter, so the back row shows above the front row
 if(GOODS.length>7){const step=new T.Mesh(new T.BoxGeometry(.3,.15,2.2),new T.MeshStandardMaterial({color:0xb87a45,roughness:.7}));step.position.set(.4,.905,0);group.add(step)}
 // two rows on the counter: the seven first things in front, the 도공·명장 things behind them (seven a row fits the counter)
 const ROW=7,gapOf=n=>Math.min(.3,2.1/Math.max(1,n-1)),SC=GOODS.length>ROW?1.2:1.45,rowZ=n=>-gapOf(n)*(n-1)/2
 const items=GOODS.map((g,i)=>{
  const back=i>=ROW,n=back?GOODS.length-ROW:Math.min(ROW,GOODS.length),k=back?i-ROW:i
  const root=new T.Group();root.position.set(back?.37:(GOODS.length>ROW?-.02:.05),back?.98:.83,rowZ(n)+k*gapOf(n));root.scale.setScalar(back&&n>8?SC*Math.min(1,gapOf(n)/.26):SC);group.add(root)
  const mat=new T.MeshStandardMaterial({color:g.color,roughness:g.kind==='jar'?.35:.8})
  let thing
  if(g.kind==='jar'){
   thing=new T.Group()
   const pot=new T.Mesh(new T.CylinderGeometry(.065,.075,.11,20),new T.MeshStandardMaterial({color:0xf3ead8,roughness:.5}));pot.position.y=.055;thing.add(pot)
   const paint=new T.Mesh(new T.CylinderGeometry(.058,.058,.012,20),mat);paint.position.y=.108;thing.add(paint)
  }else if(g.kind==='clay'){
   thing=new T.Mesh(new T.BoxGeometry(.14,.09,.12),mat);thing.position.y=.045
  }else if(g.kind==='wheel'){
   // a wide wooden wheel head on a short stand
   thing=new T.Group()
   const top=new T.Mesh(new T.CylinderGeometry(.1,.1,.02,24),mat);top.position.y=.06;thing.add(top)
   const post=new T.Mesh(new T.CylinderGeometry(.018,.025,.05,10),new T.MeshStandardMaterial({color:0x4a2a18,roughness:.8}));post.position.y=.025;thing.add(post)
  }else if(g.kind==='stamp'){
   // two little wooden stamps, one with a flower face and one with a star face
   thing=new T.Group()
   for(const [dz,face] of [[-.05,0xd7482e],[.05,0xf7b625]]){
    const knob=new T.Mesh(new T.CylinderGeometry(.018,.024,.09,12),mat);knob.position.set(0,.065,dz);thing.add(knob)
    const base=new T.Mesh(new T.CylinderGeometry(.038,.038,.025,16),mat);base.position.set(0,.0125,dz);thing.add(base)
    const f=new T.Mesh(new T.CylinderGeometry(.03,.03,.004,16),new T.MeshStandardMaterial({color:face,roughness:.6}));f.position.set(0,.027,dz);thing.add(f)
   }
  }else{
   thing=new T.Group()
   const handle=new T.Mesh(new T.CylinderGeometry(.016,.016,.2,10),mat);handle.rotation.z=Math.PI/2;handle.position.y=.03;thing.add(handle)
   const tip=new T.Mesh(new T.ConeGeometry(.035,.08,12),new T.MeshStandardMaterial({color:0x2a2522,roughness:.6}));tip.rotation.z=Math.PI/2;tip.position.set(-.14,.03,0);thing.add(tip)
   // lying at a slant, so the brush stays inside its own place on the counter
   thing.rotation.y=Math.PI/4
  }
  root.add(thing)
  // the price: a little plate in front with one coin for each 엽전
  const p=new T.Mesh(new T.BoxGeometry(.12,.012,.22),plate);p.position.set(-.2,0,0);root.add(p)
  // coins side by side, so the price can be counted at a glance
  // up to five coins in a row; dearer things get a second row behind, so a price of 12 still fits its place
  const per=Math.min(5,g.price),gap=g.price>5?.044:.066
  for(let k=0;k<g.price;k++){const c=new T.Mesh(coinGeo,coinMat);c.position.set(-.2+.07*Math.floor(k/5),.01+.004*Math.floor(k/5),(k%5-(per-1)/2)*gap);c.rotation.y=k*.6;root.add(c)}
  // an invisible box that is easy to tap
  const hit=new T.Mesh(new T.BoxGeometry(.32,.3,.21),new T.MeshBasicMaterial({visible:false}));hit.position.set(-.08,.1,0);hit.userData.good=g.id;root.add(hit)
  return {g,root,thing,hit}
 })
 const S={picked:null,t:0,fly:null}
 return {group,
  show(owned){group.visible=true;for(const it of items)it.root.visible=!owned.includes(it.g.id)},
  hide(){group.visible=false;S.picked=null},
  // the front row's touch boxes reach up over the back row on screen: of every box the finger's ray passes
  // through, the thing whose middle lies nearest the ray is the one meant (2027-01-03, 검사 세션 9i)
  pick(ray){const hs=ray.intersectObjects(items.filter(i=>i.root.visible).map(i=>i.hit),false);if(!hs.length)return null
   let best=null,bd=1e9;for(const h of hs){const it=items.find(i=>i.hit===h.object);if(!it)continue;it.root.updateWorldMatrix(true,false);const c=it.root.localToWorld(new T.Vector3(0,.08,0)),d=ray.ray.distanceSqToPoint(c);if(d<bd){bd=d;best=it}}
   return best?best.g.id:null},
  select(id){S.picked=id},
  get picked(){return S.picked},
  // the bought thing lifts off the counter and drops into the child's basket, below the picture
  bought(id){const it=items.find(i=>i.g.id===id);if(it)S.fly={it,t:0};S.picked=null},
  target(id){const it=items.find(i=>i.g.id===id);return it?it.root.position.clone().setY(it.root.position.y+.08*it.root.scale.y):null},
  tick(dt,t){
   for(const it of items){const on=S.picked===it.g.id;it.thing.position.y+=((on?.06+.015*Math.sin(t*5):0)+(it.g.kind==='clay'?.045:it.g.kind==='brush'?0:0)-it.thing.position.y)*Math.min(1,dt*8)}
   if(S.fly){S.fly.t+=dt;const k=Math.min(1,S.fly.t/.7),r=S.fly.it.root;r.position.x=.05-.6*k;r.scale.setScalar(SC*(1-.6*k));r.position.y=.83+Math.sin(Math.PI*k)*.25-.5*k*k;if(k>=1){r.visible=false;r.position.set(.05,.83,r.position.z);r.scale.setScalar(SC);S.fly=null}}
  }
 }
}
