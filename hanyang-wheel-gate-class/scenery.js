import * as T from './lib/three.module.js'
import {icon} from './symbols.js'
const PI=Math.PI
// A hand-painted fabric swatch points across the street. No floating tooltip
// is needed. The cloth sign sits on a short freestanding frame.
export function lanes(scene){
 const sign=new T.Group()
 sign.position.set(1.63,0,15.08);sign.rotation.y=-.39;scene.add(sign)
 let seed=71823
 const rng=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const mat=(color,metal=0)=>new T.MeshStandardMaterial({color,metalness:metal,roughness:metal?.37:.79})
 const wood=mat(0x854219),bark=mat(0x572514),gold=mat(0xe8ac4a,.39)
 const add=(geo,m,x,y,z)=>{
  const v=new T.Mesh(geo,m);v.position.set(x,y,z);v.castShadow=v.receiveShadow=true;sign.add(v);return v
 }
 const peg=(r,l,x,y,c,rx=0)=>{const p=add(new T.CylinderGeometry(r,r*1.07,l,18),c,x,y,0);p.rotation.z=rx;return p}
 add(new T.CylinderGeometry(.141,.208,.09,8),bark,0,.046,0)
 peg(.112,.092,0,.136,wood)
 peg(.06,.63,0,.471,wood)
 peg(.074,.055,0,.235,gold)
 peg(.045,.88,0,1.16,wood)
 peg(.03,.97,0,1.554,wood,PI/2)
 for(const k of [-1,1]){
  peg(.046,.071,.482*k,1.553,gold,PI/2)
  add(new T.SphereGeometry(.043,12,8),bark,.521*k,1.553,0)
  peg(.016,.187,.302*k,1.508,bark)
  for(const side of [-1,1])add(new T.SphereGeometry(.018,8,5),gold,.302*k,1.32,side*.037)
 }
 const art=document.createElement('canvas')
 art.width=576;art.height=532
 const c=art.getContext('2d')
 c.fillStyle='#702445';c.fillRect(0,0,576,532)
 c.strokeStyle='#efb96c';c.lineWidth=6;c.strokeRect(13,13,550,506)
 c.lineWidth=2;c.strokeRect(23,23,530,486)
 c.fillStyle='#ffe9ac';c.beginPath();c.arc(288,163,131,0,2*PI);c.fill()
 c.fillStyle='#fff0cd';c.font='900 106px Pilot, sans-serif';c.textAlign='center';c.fillText('옷감집',232,431)
 c.strokeStyle='#ffe4a8';c.lineWidth=22;c.lineCap='round';c.lineJoin='round';c.beginPath()
 c.moveTo(409,394);c.lineTo(498,394);c.lineTo(458,354);c.moveTo(498,394);c.lineTo(458,434);c.stroke()
 for(let i=0;i<900;i++){c.fillStyle=rng()>.5?'#e39f9215':'#2e13301e';c.fillRect(0,rng()*532,576,1.3)}
 const cloth=new T.CanvasTexture(art);cloth.colorSpace=T.SRGBColorSpace;cloth.anisotropy=4
 const shape=new Image()
 shape.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(icon('cloth').replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" '))
 shape.onload=()=>{c.drawImage(shape,169,45,238,238);cloth.needsUpdate=true}
 const outer=new T.Group();sign.add(outer);outer.position.set(0,1.49,.072)
 const flag=new T.Mesh(new T.PlaneGeometry(.83,.764,22,24),new T.MeshStandardMaterial({map:cloth,roughness:.8}))
 const reverse=art.cloneNode(),bc=reverse.getContext('2d')
 const backTex=new T.CanvasTexture(reverse);backTex.colorSpace=T.SRGBColorSpace
 function backFace(){
  // The arrow still points east when approaching from the bridge.
  bc.drawImage(art,0,0)
  bc.save();bc.translate(452,0);bc.scale(-1,1);bc.drawImage(art,65,320,322,151,65,320,322,151);bc.restore()
  backTex.needsUpdate=true
 }
 backFace();shape.addEventListener('load',backFace)
 const other=new T.Mesh(flag.geometry,new T.MeshStandardMaterial({map:backTex,side:T.BackSide,roughness:.8}))
 other.position.copy(flag.position);other.position.y=-.38;outer.add(other)
 flag.castShadow=true;flag.position.y=-.38;outer.add(flag)
 const shadow=new T.Mesh(new T.PlaneGeometry(.89,.73).rotateX(-PI/2),new T.ShaderMaterial({transparent:true,depthWrite:false,vertexShader:'varying vec2 v;void main(){v=uv-.5;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 v;void main(){gl_FragColor=vec4(.16,.065,.029,.40*(1.-smoothstep(.17,.48,length(v))));}'}))
 shadow.position.y=.016;sign.add(shadow)
 // Interleaved drifting maple leaves. Fixed spatial speeds avoid a hovering screen effect.
 const leaf=new T.Shape()
 const tips=[[0,.98],[.15,.42],[.54,.73],[.39,.15],[.91,.28],[.58,-.04],[.83,-.27],[.22,-.36],[.25,-.56],[.01,-.43],[-.37,-.56],[-.3,-.32],[-.86,-.31],[-.51,-.11],[-.95,.21],[-.42,.18],[-.54,.73],[-.13,.42]]
 for(const [x,y] of tips)leaf.lineTo(x,y)
 leaf.closePath()
 const geo=new T.ShapeGeometry(leaf)
 const fallen=new T.InstancedMesh(geo,new T.MeshStandardMaterial({color:0xffffff,side:T.DoubleSide,roughness:.9}),46)
 fallen.frustumCulled=false;fallen.instanceMatrix.setUsage(T.DynamicDrawUsage)
 scene.add(fallen)
 const leaves=Array.from({length:fallen.count},(_,i)=>{
  fallen.setColorAt(i,new T.Color([0xbc3110,0xf18115,0xffb129,0xfbd330][i%4]))
  return {x:(rng()-.5)*12.8,z:rng()*24-3,y:rng(),rate:.042+rng()*.065,p:rng()*6.28,d:.033+.036*rng()}
 })
 const pin=new T.Object3D()
 function tick(t,inStreet,cam){
  fallen.visible=sign.visible=inStreet
  if(!inStreet)return
  const at=flag.geometry.attributes.position
  for(let i=0;i<at.count;i++){
   const y=.39-at.getY(i)
   at.setZ(i,y*(.054+.038*Math.sin(t*3.2+at.getX(i)*6+y*5))+.009*Math.cos(at.getX(i)*19+t))
  }
  at.needsUpdate=true;flag.geometry.computeVertexNormals()
  outer.rotation.x=-.08-.09*Math.sin(t*1.76)
  leaves.forEach(({x,y,z,rate,p,d},i)=>{
   const f=(y+t*rate)%1
   pin.position.set(x+Math.sin(t*1.68+p)*.52-1.6*f,6*(1-f),z+Math.cos(t*.8+p)*.81)
   pin.rotation.set(t*1.8+p,p+t*.72,t*1.1+p)
   // Let leaves settle away from the viewer and people at face height.
   const near=T.MathUtils.smoothstep(pin.position.distanceToSquared(cam.position),2.6,7.1)
   const above=T.MathUtils.smoothstep(pin.position.y,1.92,2.39)
   const below=1-T.MathUtils.smoothstep(pin.position.y,.39,.93)
   const far=T.MathUtils.smoothstep(pin.position.distanceToSquared(cam.position),18,43)
   pin.scale.setScalar(d*near*Math.max(far,above,below)*Math.min(1,(1-f)*12,f*14))
   pin.updateMatrix()
   fallen.setMatrixAt(i,pin.matrix)
  })
  fallen.instanceMatrix.needsUpdate=true
 }
 const ray=new T.Raycaster()
 function signHit(u,v,cam){
  ray.setFromCamera({x:u*2-1,y:1-v*2},cam)
  return ray.intersectObject(sign,true).find(h=>h.distance<6&&h.object!==shadow)?.distance||0
 }
 const turn=new T.Group()
 turn.position.set(-3.88,0,-.963);turn.rotation.y=1.93;scene.add(turn)
 const pole=new T.Mesh(new T.CylinderGeometry(.075,.096,2.02,12),wood)
 pole.position.y=1.01;turn.add(pole)
 const foot=new T.Mesh(new T.CylinderGeometry(.17,.235,.38,10),bark)
 foot.position.y=.191;turn.add(foot)
 const cap=new T.Mesh(new T.SphereGeometry(.146,16,8),gold)
 cap.position.y=2.018;turn.add(cap)
 const face=document.createElement('canvas');face.width=640;face.height=348
 const print=face.getContext('2d')
 print.fillStyle='#833222';print.strokeStyle='#ffde8a';print.lineWidth=13
 print.beginPath();print.roundRect(9,9,622,330,60);print.fill();print.stroke()
 print.fillStyle='#ffefc6';print.font='bold 119px sans-serif';print.textAlign='center'
 print.fillText('광화문',320,153)
 print.font='bold 64px sans-serif';print.fillStyle='#ffde8a';print.fillText('큰길로 가요',320,265)
 const t=new T.CanvasTexture(face);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4
 const plate=new T.Mesh(new T.PlaneGeometry(1.481,.805),new T.MeshLambertMaterial({map:t,alphaTest:.31}))
 plate.position.set(0,1.408,.096);turn.add(plate)
 const rear=plate.clone();rear.rotation.y=PI;rear.position.z=-.096;turn.add(rear)
 turn.children.forEach(q=>q.castShadow=q.receiveShadow=true)
 function laneHit(ray){return ray.intersectObject(turn,true)[0]?.distance||0}
 return {tick,signHit,sign,laneHit}
}
