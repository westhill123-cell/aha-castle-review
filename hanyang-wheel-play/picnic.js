// A single reusable riverside set. The real shop pot shares its precise
// displayed geometry and glaze. Nothing here changes the child's saved work.
import {makeBody,preset,heightOf} from './wheel.js'
import {fruit} from './harvest.js'
const {max,min,sin,cos,PI}=Math,tau=2*PI
export function picnic({THREE:T,scene,journal,tableware,notify}){
 const stage=new T.Group(),table=new T.Group()
 const center=new T.Vector3(.18,.616,10.51)
 stage.name='다리 앞 소풍상';scene.add(stage);stage.position.copy(center);stage.add(table)
 const timber=finish(0x8c3920),edge=finish(0xe39339),walnut=finish(0x6f2818)
 function finish(color,roughness=.66,metalness=0){
  return new T.MeshStandardMaterial({color,roughness,metalness})
 }
 function mesh(p,geo,m,x,y,z){
  const body=new T.Mesh(geo,m)
  body.position.set(x,y,z);p.add(body);body.castShadow=body.receiveShadow=true
  return body
 }
 function plank(w,h,x,y,d,z,mat=timber){return mesh(table,new T.BoxGeometry(w,h,d),mat,x,y,z)}
 for(const [w,h,y,m] of [[1.04,.046,-.022,timber],[1.048,.009,-.049,edge],[1.011,.031,-.069,walnut],[.975,.053,-.11,timber],[.982,.009,-.139,edge]])plank(w,h,0,y,w,0,m)
 const leg=new T.LatheGeometry([[0,-.614],[.064,-.61],[.065,-.583],[.05,-.566],[.039,-.561],[.06,-.544],[.058,-.51],[.041,-.49],[.04,-.24],[.066,-.22],[.065,-.182],[.053,-.171],[.053,-.127]].map(p=>new T.Vector2(...p)),16)
 for(const side of [-1,1]){
  for(const dir of [-1,1])mesh(table,leg,timber,side*.387,0,dir*.387)
  plank(.8,.034,0,-.473,.043,side*.388,walnut)
  plank(.043,.034,side*.388,-.473,.8,0,walnut)
 }
 const cv=document.createElement('canvas');cv.width=cv.height=512
 const tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=8
 const fabric=new T.MeshStandardMaterial({side:T.DoubleSide,map:tex,roughness:.88})
 const drape=mesh(table,new T.PlaneGeometry(1.472,1.472,84,84),fabric,0,.007,0)
 drape.name='소풍 보자기'
 const {position:p}=drape.geometry.attributes
 const edgeOf=(a,q)=>{
  const d=max(0,Math.abs(a)-.515)
  return (a<0?-1:1)*(min(.515,Math.abs(a))+.023*(1-Math.exp(-d/.022))+d*(.073+.026*sin(52*q)+.055*cos(27*q)))
 }
 for(let j=0;j<p.count;j++){
  const x=p.getX(j),z=-p.getY(j)
  const u=max(0,Math.abs(x)-.515),v=max(0,Math.abs(z)-.515)
  const r=Math.hypot(u,v),fold=min(u,v)*(.68+.16*cos((u-v)*30))
  const dx=edgeOf(x,z)+Math.sign(x)*fold*.7
  const dz=edgeOf(z,x)+Math.sign(z)*fold*.7
  const sway=.0009*sin(39*x+3*z)*sin(z*21)+.00058*sin(46*z-3*x)
  p.setXYZ(j,dx,-r*.94+fold*.22+.015*(1-Math.exp(-r/.017))+sway,dz)
 }
 p.needsUpdate=true;drape.geometry.computeVertexNormals();drape.geometry.computeBoundingSphere()
 function cover(image){
  const c=cv.getContext('2d')
  if(image)c.drawImage(image,0,0,512,512)
  else{
   c.fillStyle='#f3d399';c.fillRect(0,0,512,512)
   for(let i=0;i<4;i++){
    c.save();c.translate(256,256);c.rotate(PI*i*.5);c.translate(-256,-256)
    const hues=['#24797b','#ae3f32','#e1912d','#567732']
    for(let j=0;j<8;j++){
     c.fillStyle=hues[(i+j)%4];c.fillRect(j*64,0,64,34)
    }
    c.strokeStyle='#ae552e';c.lineWidth=4;c.strokeRect(39,39,434,434)
    c.restore()
   }
   for(let i=0;i<256;i++){
    c.fillStyle=i%12?'#fffedd0a':'#b456281b'
    c.fillRect(0,i*2,512,1);c.fillRect(i*2,0,1,512)
   }
  }
  tex.needsUpdate=true
 }
 // A plate foot, raised lip, three little fruit and their contact shadows.
 const fruitDish=new T.Group();table.add(fruitDish)
 fruitDish.position.set(.233,.012,.054)
 const bowlMat=finish(0xb85c29,.42),brass=finish(0xf6b433,.33,.43)
 const lipProfile=[[.001,0],[.135,0],[.139,.018],[.191,.036],[.205,.062],[.204,.066],[.198,.069],[.194,.068],[.187,.05],[.171,.04],[.119,.029],[.001,.027]]
 const plate=mesh(fruitDish,new T.LatheGeometry(lipProfile.map(v=>new T.Vector2(...v)),64),bowlMat,0,0,0)
 plate.name='감 접시'
 mesh(fruitDish,new T.TorusGeometry(.202,.003,8,64).rotateX(PI/2),brass,0,.068,0)
 // A small contact halo softens the footprint of each object on the woven cloth.
 const contact=document.createElement('canvas')
 contact.width=contact.height=96
 const ctx=contact.getContext('2d'),cloud=ctx.createRadialGradient(48,48,0,48,48,48)
 for(const [f,alpha] of [[0,1],[.47,.97],[.58,.81],[.67,.47],[.8,.18],[1,0]])cloud.addColorStop(f,'rgba(255,255,255,'+alpha+')')
 ctx.fillStyle=cloud;ctx.fillRect(0,0,96,96)
 const shadow= new T.CanvasTexture(contact)
 const halo=new T.MeshBasicMaterial({color:0x361c16,map:shadow,transparent:true,opacity:.63,depthWrite:false,toneMapped:false})
 const mPlane=new T.PlaneGeometry(3.48,3.48).rotateX(-PI/2)
 function circle(g,r,x,y,z){
  const m=new T.Mesh(mPlane,halo);m.scale.setScalar(r)
  m.position.set(x,y,z);g.add(m);return m
 }
 const pool=circle(table,.436,0,-.599,0)
 pool.material=halo.clone();pool.material.opacity=.28
 for(const x of [-.387,.387])for(const z of [-.387,.387])circle(table,.073,x,-.595,z)
 const fruitParts=[]
 circle(table,.138,.229,.0095,.047)
 for(const [i,x,z] of [[0,0,.102],[1,-.089,-.052],[2,.089,-.052]]){
  const f=fruit(T,true);fruitDish.add(f.group)
  f.group.position.set(x,.07,z);f.group.rotation.y=1.59*i+.26
  f.shadow=circle(fruitDish,.048,x,.034,z)
  fruitParts.push(f)
 }
 const potRoot=new T.Group();potRoot.name='소풍 그릇'
 table.add(potRoot);potRoot.position.set(-.218,.009,-.028)
 const porcelain=finish(0xd6eddd,.31),inside=finish(0x74a09e,.55)
 const example=makeBody(T,porcelain,inside);example.reshape(preset(1))
 const baseShade=circle(table,.116,-.218,.009,-.028)
 const printRay=new T.Raycaster()
 let pot,leafAngle=0,aim=0,swirl=0,scale,showingDried=false
 // The twig pivots at the mouth. The stem below the lip stays inside every profile.
 const spray=new T.Group();table.add(spray)
 const bark=finish(0x663521)
 function branch(a,b,c){
  const d=new T.Vector3(...b).sub(new T.Vector3(...a))
  const m=mesh(spray,new T.CylinderGeometry(c*.4,c,d.length(),6),bark,0,0,0)
  m.position.set(...a).addScaledVector(d,.5)
  m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize())
 }
 branch([0,-.061,0],[0,.059,0],.007)
 branch([0,.054,0],[.155,.235,-.046],.006)
 branch([0,.055,0],[-.125,.162,-.03],.005)
 branch([.045,.105,-.012],[.186,.123,.01],.004)
 const colours=[0xb32f19,0xff9328,0xdb5016,0xffbf2c]
 function maple(x,y,z,a,i){
  const g=new T.Group();spray.add(g);g.position.set(x,y,z)
  g.rotation.order='YXZ';g.rotation.z=a;g.rotation.y=(i%3-1)*.26
  const m=new T.MeshStandardMaterial({color:colours[i%4],side:T.DoubleSide,roughness:.94,emissive:0xab3618,emissiveIntensity:.24})
  const pts=[],idx=[],rgb=[],veinMaterial=new T.Color(0xffcf68),gold=new T.Color(0xff9a20),rose=new T.Color(0xac2312)
  for(let j=-3;j<=3;j++){
   const dir=j*.658,r=.076-.004*j*j
   const u=pts.length/3
   const curl=(i%2?.001:.006)*cos(j*1.3)
   pts.push(0,0,0,-sin(dir-.4)*r*.44,cos(dir-.4)*r*.44,-.008,-sin(dir)*r,cos(dir)*r,.003+curl,-sin(dir+.4)*r*.44,cos(dir+.4)*r*.44,-.008,-sin(dir)*r*.41,cos(dir)*r*.41,.002)
   const tip=new T.Color(colours[(i+Number(Math.abs(j)===2))%4]).lerp(gold,.18)
   const base=m.color.clone().lerp(rose,.21),rib=base.clone().lerp(veinMaterial,.47)
   for(const p of [base,base,tip,base,rib])rgb.push(...p.toArray())
   idx.push(u,u+1,u+4,u+1,u+2,u+4,u+4,u+2,u+3,u+4,u+3,u)
  }
  const shape=new T.BufferGeometry();shape.setAttribute('position',new T.Float32BufferAttribute(pts,3));shape.setAttribute('color',new T.Float32BufferAttribute(rgb,3));shape.setIndex(idx);shape.computeVertexNormals()
  m.color.set(0xffffff);m.vertexColors=true
  mesh(g,shape,m,0,0,0)
 }
 for(const [i,[x,y,z,a]] of [[.15,.23,-.045,-.65],[.124,.199,-.031,.42],[.073,.139,.002,-2.1],[-.123,.16,-.03,.67],[-.086,.13,.008,-.12],[.182,.123,.01,-1.94],[.032,.097,.027,.28]].entries())maple(x,y,z,a,i)
 function selectFruit(flag){
  showingDried=flag
  for(const f of fruitParts){
   f.dry(flag?1:0)
   f.group.position.y=flag?.065:.089
   f.group.scale.setScalar(flag?.345:.284)
  }
 }
 function show(pattern){
  cover(pattern)
  const real=journal.record.pot
  pot=real?tableware():null
  if(!pot)pot=example.group
  potRoot.clear();potRoot.add(pot)
  scale=real?.717:.63
  potRoot.scale.setScalar(scale)
  const mark=real?.marks.at(-1)
  aim=swirl=mark?-(mark[0]/1024-.5)*tau:0;potRoot.rotation.y=aim
  spray.position.set(potRoot.position.x,.009+scale*(real?heightOf(real):.66),potRoot.position.z)
  baseShade.scale.setScalar(real?real.r[0]*.001*scale:.08)
  selectFruit(!!journal.record.dried)
  fruitDish.rotation.y=leafAngle=0
  stage.visible=true
 }
 function click(u,v,cam){
  printRay.setFromCamera({x:2*u-1,y:1-2*v},cam)
  const fruitHit=printRay.intersectObject(fruitDish,true)[0]?.distance
  const jarHit=printRay.intersectObjects([potRoot,spray],true)[0]?.distance
  if(fruitHit&&(!jarHit||fruitHit<=jarHit)){
   if(journal.record.dried)selectFruit(!showingDried)
   else notify('감 가게에서 감을 말려 오면 곶감도 놓을 수 있어요.')
   leafAngle+=tau/3
   return 'gam'
  }
  if(jarHit){
   aim+=PI*.57
   return 'jar'
  }
  return ''
 }
 function update(dt,t,calm){
  const p=calm?1:1-Math.exp(-7*dt)
  swirl+=p*(aim-swirl);potRoot.rotation.y=swirl
  fruitDish.rotation.y+=p*(leafAngle-fruitDish.rotation.y)
  spray.rotation.z=calm?0:.025*sin(1.8*t)
 }
 stage.visible=false
 return {stage,show,click,update,center,get dry(){return showingDried}}
}
