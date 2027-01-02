import * as T from './lib/three.module.js'
// The tray projects straight into the camera. Pick positions come from the 3D fruit.
export function shop(scene){
 const options=[],hues=[0xfaaf2b,0xf47415,0xe84323]
 function dot(parent,g,color,x,y,z,roughness=.65){
  const m=new T.Mesh(g,new T.MeshStandardMaterial({color,roughness}))
  m.castShadow=m.receiveShadow=true
  m.position.set(x,y,z);parent.add(m);return m
 }
 const ring=new T.Mesh(new T.RingGeometry(.149,.163,64),new T.MeshBasicMaterial({color:0xffed86,side:T.DoubleSide}))
 scene.add(ring);ring.rotation.x=-Math.PI/2
 const shade=new T.MeshBasicMaterial({color:0x482208,transparent:true,opacity:.32,depthWrite:false})
 for(let i=0;i<3;i++){
  const g=new T.Group();scene.add(g)
  const x=-4.302,z=12.334-(i-1)*.383
  const p=new T.Vector3(x,.85,z)
  const base=new T.Mesh(new T.CircleGeometry(.096,40),shade);base.position.set(x,.74,z);base.rotation.x=-Math.PI*.5;scene.add(base)
  const skin=new T.SphereGeometry(1,40,28),points=skin.attributes.position,cols=[]
  for(let k=0;k<points.count;k++){
   const a=points.getX(k),b=points.getY(k),c=points.getZ(k)
   const r=.141*(1+.045*b+.041*Math.cos(4*Math.atan2(a,c))*(1-b*b))
   points.setXYZ(k,a*r,.122*b*(1-.066*b**12),c*r)
   const col=new T.Color(hues[i]).lerp(new T.Color(0xfcbe33),.28*Math.max(0,b)).multiplyScalar(.835+.24*b+.04*Math.sin(a*33+c*87))
   cols.push(col.r,col.g,col.b)
  }
  skin.computeVertexNormals();skin.setAttribute('color',new T.Float32BufferAttribute(cols,3))
  const fruit=dot(g,skin,0xffffff,0,0,0,.34);fruit.material.vertexColors=true
  fruit.scale.y=[.94,1.05,1][i]
  for(let j=0;j<4;j++){
   const g1=new T.Group();g.add(g1);g1.rotation.y=j*Math.PI/2+i*1.14
   const leaf=dot(g1,new T.SphereGeometry(1,12,10),j%2?0x527c30:0x819625,0,.11,.041)
   leaf.scale.set(.026,.012,.062);leaf.rotation.x=.26
  }
  dot(g,new T.CylinderGeometry(.009,.016,.05,9),0x755032,0,.137,0).rotation.z=.28
  if(i!==1){
   const leaf=dot(g,new T.SphereGeometry(1,16,8),0x6d8e28,.014,.142,i?-.078:.078)
   leaf.scale.set(.035,.009,.081);leaf.rotation.x=i?.28:-.28
  }
  g.rotation.y=i*1.26
  options.push({g,p,base});g.position.copy(p)
 }
 const target=new T.Vector3(),initial=new T.Vector3()
 function run(mode,selection,gift,beat,dt,t,reduce,hand,end,complete,visible){
  ring.visible=false
  for(const [i,{p,g,base}] of options.entries()){
   const picked=mode==='select'&&i===selection
   const out=gift===i&&mode!=='select',give=out&&(visible||complete)
   g.visible=!out||give;base.visible=!out
   if(!g.visible)continue
   target.copy(p)
   if(picked){
    ring.visible=true;ring.position.set(p.x,.76,p.z)
    target.y+=.085+(reduce?0:.01*Math.sin(3*t))
   }
   if(give){
    const u=complete?(mode!=='give'||reduce?1:T.MathUtils.smoothstep(beat,.12,1.19)):0
    if(u<.02)initial.copy(hand)
    target.lerpVectors(initial,end,u);target.y+=Math.sin(Math.PI*u)*.074
    g.position.copy(target)
   }else g.position.lerp(target,1-Math.exp(-dt*11))
   g.scale.setScalar(give?.772:1)
  }
 }
 function pick(cam,u,v){
  let best=-1,d=1
  for(const [i,{g}] of options.entries()){
   const p=g.position.clone().project(cam)
   const r=Math.hypot((u-(1+p.x)/2)*cam.aspect,v-(1-p.y)/2)
   if(r<d&&r<.18){best=i;d=r}
  }
  return best
 }
 return {run,pick}
}
