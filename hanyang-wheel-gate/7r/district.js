// Frustum culling for the long street. The original position/normal buffers,
// skinning rig and hit surfaces stay intact. Only indices are partitioned.
// Each piece still participates independently in the light's shadow pass.
import * as T from './lib/three.module.js'
const layouts=[
 ['한옥과 창살',7.5],['가판대와 토끼 간판',4],
 ['단청과 아치 누각',9],['꽃길과 강돌',7.5],
 ['소나무와 단풍, 버드나무',8],
 ['흙담과 쪽문',10],['그림전의 나무와 감',10],['골목 나무 밑',13],['뜰의 들꽃',12]
]
function section(source,index,bounds,actor){
 const g=new T.BufferGeometry()
 for(const [k,a] of Object.entries(source.geometry.attributes))g.setAttribute(k,a)
 g.setIndex(index)
 const piece=actor!==undefined?new T.SkinnedMesh(g,source.material):new T.Mesh(g,source.material)
 piece.name=source.name+' · '+(actor?.alias||source.children.length+1)
 piece.castShadow=source.castShadow;piece.receiveShadow=source.receiveShadow
 piece.renderOrder=source.renderOrder
 if(bounds){
  g.boundingSphere=bounds.getBoundingSphere(new T.Sphere())
  g.boundingSphere.radius+=.003
 }else{
  piece.bind(source.skeleton,source.bindMatrix)
  // World-space vertices are skinned against the same, unmoved root.
  if(actor)piece.boundingSphere=new T.Sphere(new T.Vector3(),1.8*actor.size)
  else piece.frustumCulled=false
 }
 source.add(piece)
 return piece
}
function district(source,step){
 const geo=source.geometry,g=geo.attributes.position,ix=geo.index?.array
 const sectors=new Map(),hot=new T.Vector3(),n=ix?.length||g.count
 for(let j=0;j<n;j+=3){
  const a=ix?ix[j]:j,b=ix?ix[j+1]:j+1,c=ix?ix[j+2]:j+2
  const x=(g.getX(a)+g.getX(b)+g.getX(c))/3,z=(g.getZ(a)+g.getZ(b)+g.getZ(c))/3
  const key=(x<0?-1000:1000)+Math.floor((z-10)/step)
  let s=sectors.get(key)
  if(!s){s={bounds:new T.Box3(),index:[]};sectors.set(key,s)}
  s.index.push(a,b,c)
  s.bounds.expandByPoint(hot.fromBufferAttribute(g,a))
  s.bounds.expandByPoint(hot.fromBufferAttribute(g,b))
  s.bounds.expandByPoint(hot.fromBufferAttribute(g,c))
 }
 if(sectors.size<2)return
 for(const s of sectors.values())section(source,s.index,s.bounds)
 source.layers.disableAll()
}
function people(source,intervals){
 const ix=source.geometry.index.array
 let stop=0
 const signs=[],batches=[]
 for(const [actor,start,end] of intervals){
  for(let i=stop;i<start;i++)signs.push(ix[i])
  const body=section(source,new T.BufferAttribute(ix.subarray(start,end),1),null,actor)
  batches.push([body,actor]);stop=end
 }
 for(let i=stop;i<ix.length;i++)signs.push(ix[i])
 if(signs.length)section(source,signs,null,null)
 source.layers.disableAll()
 return ()=>{
  for(const [body,person] of batches){
   const p=body.boundingSphere.center
   p.copy(person.base.position);p.y+=.95*person.size
   body.visible=person.base.position.y>-.5
  }
 }
}
// A conservative ray envelope against the solid stone foundation.
// These faces are slightly smaller than the core blocks in town/world.js.
const gateCuts=[[-9.437,5.65,3.94],[-14.36,5.65,3.94],[-11.25,22.86,2.128]]
function behindGate(eye,b){
 const left=b.min.x-eye.x,right=b.max.x-eye.x,low=b.min.y-eye.y,high=b.max.y-eye.y
 const a=b.min.z-eye.z,c=b.max.z-eye.z
 if(a*c<=0)return false
 for(const [z,w,h] of gateCuts){
  const dz=z-eye.z
  if(dz===0||dz*a<=0||dz*c<=0||Math.abs(dz)>=Math.min(Math.abs(a),Math.abs(c)))continue
  const near=Math.min(dz/a,dz/c),far=Math.max(dz/a,dz/c)
  const lo=eye.x+left*(left<0?far:near),hi=eye.x+right*(right<0?near:far)
  if(!(lo>=1.914&&hi<=w||hi<=-1.914&&lo>=-w))continue
  const ground=eye.y+low*(low<0?far:near)
  const top=eye.y+high*(high<0?near:far)
  if(ground>.009&&top<h)return true
 }
 return false
}
// Shadows can reach the camera even when their caster is off-screen. Project a
// conservative box down the actual sunlight vector beyond the bed of the stream.
// The reflection pass is a separate unlit scene and has no view-dependent shadows.
function shadowPass(scene,key){
 const boxes=[],frustum=new T.Frustum(),pv=new T.Matrix4(),down=new T.Vector3()
 const swept=new T.Box3(),r=new T.Vector3(),end=new T.Vector3()
 for(const name of [...layouts.map(p=>p[0]),'장터 주민']){
  const batch=scene.getObjectByName(name)
  if(!batch)continue
  for(const m of batch.children){
   if(!m.isMesh)continue
   if(m.isSkinnedMesh&&!m.frustumCulled)continue
   const g=m.geometry
   if(m.isSkinnedMesh)boxes.push({m,b:new T.Box3(),moving:m.boundingSphere})
   else{
    // Compute once, indexed vertices only. Shards share the complete position buffer.
    const b=new T.Box3()
    for(const i of g.index.array)b.expandByPoint(r.fromBufferAttribute(g.attributes.position,i))
    boxes.push({m,b,owner:batch,fixed:true})
   }
  }
 }
 // Capture the additional props once, after the activity scenes were built.
 let registered=false
 function addStreet(){
  registered=true
  const add=(m,animated=false,fixed=false)=>{
   if(!m?.castShadow||animated&&!m.frustumCulled)return
   const b=new T.Box3()
   if(animated)boxes.push({m,b,local:true})
   else{
    m.updateWorldMatrix(true,false)
    const g=m.geometry
    if(!g.boundingBox)g.computeBoundingBox()
    b.copy(g.boundingBox).applyMatrix4(m.matrixWorld)
    boxes.push({m,b,fixed})
   }
  }
  for(const id of ['성문 · 문고리와 홍예','무, 배추, 가지와 오이','채소 바구니'])add(scene.getObjectByName(id))
  for(const id of ['목판 그림을 찍는 집','연 만드는 집',
   '바람마당 팔각정','책 묶음과 공방 작품','종이와 연살, 팔모얼레','마당 입구의 팔모얼레']){
   add(scene.getObjectByName(id),false,true)
  }
  add(scene.getObjectByName('Dasom · 한양 1434'),true)
  for(const m of scene.getObjectByName('한양 장터 · 닭 가족')?.children||[]){
   if(m.isInstancedMesh)add(m,true)
  }
 }
 const lightBounds=new T.Box3()
 return cam=>{
  if(!registered)addStreet()
  cam.updateMatrixWorld()
  frustum.setFromProjectionMatrix(pv.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse))
  down.subVectors(key.target.position,key.position)
  down.multiplyScalar(-1/down.y)
  key.updateWorldMatrix(true,false)
  key.target.updateWorldMatrix(true,false)
  key.shadow.updateMatrices(key)
  const lit=key.shadow.getFrustum()
  for(const {m,b,moving,local,owner,fixed} of boxes){
   if(owner&&!owner.castShadow){
    m.castShadow=false
    m.visible=!behindGate(cam.position,b)
    continue
   }
   if(local){
    m.updateWorldMatrix(true,false)
    m.boundingSphere.getBoundingBox(b).applyMatrix4(m.matrixWorld)
   }else if(moving)moving.getBoundingBox(b)
   swept.copy(b)
   const reach=Math.max(0,b.max.y+3.75)
   end.copy(down).multiplyScalar(reach)
   if(end.x<0)swept.min.x+=end.x;else swept.max.x+=end.x
   if(end.z<0)swept.min.z+=end.z;else swept.max.z+=end.z
   swept.min.y=Math.min(-3.75,b.min.y);swept.expandByScalar(.32)
   m.castShadow=frustum.intersectsBox(swept)&&lit.intersectsBox(lightBounds.copy(b).expandByScalar(.16))
   // A visible shadow must not lose its caster, even when the gate covers the
   // object itself. Movers are re-enabled by people() before every pass.
   if(fixed)m.visible=m.castShadow||!behindGate(cam.position,b)
   if(moving&&m.visible&&!m.castShadow&&behindGate(cam.position,b))m.visible=false
  }
 }
}
export function divideStreet(scene,market,key){
 for(const [name,span] of layouts){
  const source=scene.getObjectByName(name)
  if(source)district(source,span)
 }
 const update=people(scene.getObjectByName('장터 주민'),market.intervals)
 const shadows=shadowPass(scene,key)
 return cam=>{update();shadows(cam)}
}