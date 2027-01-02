// White cabbage butterfly, female. Curved fore- and hindwings hinge at
// the thorax separately. Coordinates for the wing drawings are in mm of
// an enlarged model. The live butterfly in the garden uses the same mesh.
import * as T from '../lib/three.module.js'
import {Kit,TAU,rng,wash} from './atelier.js'
const {sin,cos,PI,pow}=Math
const fore=[[6,44],[35,79],[94,128],[188,177],[251,193],[285,183],[292,146],[281,95],[256,49],[203,6],[116,-34],[36,-46],[8,-32]]
const hind=[[8,17],[91,30],[144,19],[197,-9],[217,-46],[217,-88],[197,-136],[167,-163],[106,-178],[65,-172],[36,-149],[21,-107],[10,-35]]
function lace(top){
 const tile=document.createElement('canvas')
 tile.width=736;tile.height=960
 const c=tile.getContext('2d',{alpha:false})
 c.scale(2,2)
 c.translate(8,252)
 c.scale(1,-1)
 const r=rng(59322)
 const g=c.createRadialGradient(125,49,78,106,0,199)
 g.addColorStop(0,'#fffdeb');g.addColorStop(.5,'#fdf6d8')
 g.addColorStop(.82,'#f3e9c2');g.addColorStop(1,'#e6d5aa')
 c.fillStyle=g;c.fillRect(-8,-241,368,501)
 function spot(x,y,w,h,k,color){
  c.fillStyle=color
  c.beginPath()
  for(let i=0;i<70;i++){
   const angle=i*TAU/70,z=1+sin(angle*7)*.039+r()*.056
   const d=cos(angle)*w*z,s=sin(angle)*h*z
   c.lineTo(x+d*cos(k)-s*sin(k),y+s*cos(k)+d*sin(k))
  }
  c.closePath();c.fill()
 }
 const mark=(d,color,w)=>{
  const p=new Path2D(d)
  if(w){c.lineCap='round';c.strokeStyle=color;c.lineWidth=w;c.stroke(p)}
  else{c.fillStyle=color;c.fill(p)}
 }
 mark('M146 198Q224 172 224 122L246 134L243 101L262 113L255 77Q269 86 274 56L294 9L348 38L342 226L176 238Z','#34353a')
 for(let j=0;j<60;j++){
  const v=r(),x=v*51+222,y=132-54*v+(r()-.51)*26
  spot(x,y,.7+r()*2.4,r()*2.24+1,v,'#5550398c')
 }
 for(let i=0;i<4;i++){
  const x=237+i*14,y=190-i*12
  spot(x,y-18,1.7+i*.38,18-i*2.43,.29,'#f7e7bb93')
 }
 const dark='#333139'
 if(top){
  spot(171,69,20,16,.391,dark)
  spot(141,-4,17,13,.189,'#403737')
 }else spot(197,-38,13.8,16.2,-.391,dark)
 // The main cell branches toward the wing edge.
 for(const [shape,w] of [
  ['M7 28Q64 94 219 183',1.72],['M16 32Q76 51 120 72Q116 40 87 8L8 2',1.16],
  ['M121 72Q189 91 273 180',1.255],['M114 52Q218 68 303 126',1.14],
  ['M106 34Q225 63 293 66',1.39],['M93 14Q149 38 256 36',1.31],
  ['M27 -13L101 6L190 3',1.11],['M30 -31L146 -28',1.15],
  ['M13 12Q106 -19 116 -75Q91 -94 57 -88L7 -11',1.4],
  ['M58 -87L82 -186',1.49],['M73 -86Q115 -132 122 -183',1.26],
  ['M106 -77Q147 -111 172 -174',1.34],['M102 -51L207 -132',1.21],
  ['M76 -18L212 -65',1.17],['M29 -8L226 -19',1.38]
 ]){
  mark(shape,'#6c582d30',w*2.63)
  mark(shape,'#766b4d4a',w)
 }
 for(let i=0;i<14059;i++){
  const x=r()*334,y=r()*396-185,k=r()
  c.fillStyle=k>.28?'#fffcef4c':'#7e582d17'
  c.fillRect(x,y,.64+k,.81+r()*.88)
 }
 const t=new T.CanvasTexture(tile)
 t.colorSpace=T.SRGBColorSpace;t.anisotropy=4
 t.name='배추흰나비 날개'
 return t
}
function wing(profile,top,mat){
 const g=new Kit(2)
 const rim=new T.CatmullRomCurve3(profile.map(([x,y])=>new T.Vector3(x,y,0)))
 const p=new T.Vector3()
 const n=top?84:78
 // Use local XY ink coordinates so marks keep their proportions while
 // the wing tilts and rotates through the light.
 g.patch(n,18,0,(u,v,i,j)=>{
  rim.getPoint(u,p)
  const q=v*.979+.021
  const x=p.x*q+5*(1-q),y=p.y*q+(top?21:-1)*(1-q)
  const r=u*PI,f=v*PI
  const z=(top?5:-7)+.03*y+7.8*sin(f)*sin(r)+
   1.32*sin(r*21)*v*pow(v,.34)+1.49*sin(r*36)*v
  const edge=.989-.321*pow(v,41)
  const ink=.912+.08*cos(41*u+v)*v+.088*sin(r)
  return [x*.001,y*.001,z*.001,0xfffdf2,edge*ink,(x+8)/368,(y+228)/480]
 })
 const m=g.mesh(mat,top?'앞날개':'뒷날개')
 const geo=m.geometry,attr=geo.attributes.brush
 const uv=[]
 for(let i=0;i<attr.count;i++)uv.push(attr.getX(i),attr.getY(i))
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geo.deleteAttribute('brush')
 return m
}
function body(){
 const b=new Kit(2),r=rng(1704)
 b.lathe(18,24,0,v=>{
  const w=.021*pow(.0005+sin(v*PI),.619)*(1.+.046*cos(v*TAU*8))
  return [w,-.146+.172*v, wash(0xd7ba84,0x4f412e,v),.85+.176*cos(v*TAU*8)]
 })
 b.bulb(0,.017,0,.026,.051,.025,0x67574a,21,13)
 b.bulb(0,.067,.006,.021,.023,.021,0x605045,22,14)
 for(const s of [-1,1]){
  b.bulb(s*.017,.069,.008,.0117,.0147,.0144,0x282225,16,12)
  b.bulb(s*.0166,.0743,.0209,.0041,.0046,.0036,0xf5f7dc,10,6)
  b.strand([[s*.008,.073,.009],[s*.031,.131,.029],[s*.071,.208,.057],[s*.099,.226,.062]],
    v=>.00214+.00166*pow(v,7),0x433933,7,22)
  b.at([s*.099,.225,.063],[0,0,-s*.918],1,()=>b.bulb(0,0,0,.0041,.0091,.004,0x563f23,11,6))
 }
 for(let i=0;i<357;i++){
  const a=r()*TAU,v=r(),x=cos(a),z=sin(a)
  const h=.053-.118*v,w=.013+.013*sin(PI*v)
  const shade=wash(0x92775c,0xfff9ce,r())
  b.strand([[x*w,h,z*w],[x*(w+.004),h-.003,z*(w+.004)],
   [x*(w+.007),h-.017-.013*r(),z*(w+.006)]],
    v=>.0011*(1.-.84*v),shade,3,3)
 }
 return b.mesh(new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.84}),'배추흰나비의 몸과 더듬이')
}
// Six feet land on six actual florets. A second set of joint positions
// is calculated once, then blended as the insect settles after a flight.
function steps(contact){
 const g=new Kit(1)
 let i=0
 for(let s of [-1,1])for(let j=0;j<3;j++){
  const y=.097-.084*j,base=.052-.031*j
  const mark=contact?contact[i++]:new T.Vector3(.069*s,y+.019,-.071)
  const knee=[(.036+.004*j)*s,base+.326*(mark.y-base),-.039]
  const edge=[mark.x+.0068*s,mark.y-(j===2?-.018:.029),mark.z*.791]
  g.strand([[.013*s,base,-.009],knee,edge,
    [mark.x+.004*s,mark.y-.009,mark.z+.0091],mark.toArray()],
   v=>.00339-.00182*v,0x6b4930,7,13)
 }
 return g.geometry()
}
function legs(){
 const g=steps()
 const m=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.722}))
 m.castShadow=true;m.name='여섯 다리'
 function prepare(points){
  const landed=steps(points)
  g.morphAttributes.position=[landed.attributes.position]
  g.morphAttributes.normal=[landed.attributes.normal]
  g.computeBoundingBox();g.computeBoundingSphere()
  m.updateMorphTargets()
 }
 function place(t){if(m.morphTargetInfluences)m.morphTargetInfluences[0]=t}
 return {m,prepare,place}
}
export function curledWings(){
 const root=new T.Group(),trunk=body()
 root.name='배추흰나비'
 const feet=legs()
 root.add(trunk,feet.m)
 const map=lace(true)
 const mat=new T.MeshStandardMaterial({map,roughness:.871,emissive:0x81755e,emissiveMap:map,
  emissiveIntensity:.388,vertexColors:true,side:T.DoubleSide})
 const backMat=mat.clone()
 backMat.map=backMat.emissiveMap=lace(false)
 const front=wing(fore,true,mat),back=wing(hind,false,backMat)
 const blades=[]
 for(const s of [-1,1]){
  const a=s===1?front:front.clone(),b=s===1?back:back.clone()
  a.scale.x=s;b.scale.x=s
  a.position.set(.0061*s,.007,0)
  b.position.set(.0059*s,.002,0)
  blades.push({s,a,b})
  root.add(a,b)
 }
 function fold(t,flying=0,still=false,open=0){
  const slow=still?.57:.5+.5*sin(t*3.246+.156*sin(6*t))
  const most=.093+.421*slow,swivel=.038+slow*.049
  const phase=t*TAU*6.727
  const fast=.431+.707*sin(phase)+.087*sin(phase*2.0)
  const amount=still?.379:most+(fast-most)*flying
  const lag=still?0:flying*.168*cos(phase)
  for(const {a,b,s} of blades){
   a.rotation.set(.037,-s*(amount+open*.86),s*(swivel-.07*open),'ZYX')
   b.rotation.set(-.033,-s*(amount*.94-lag+open*.86),-s*(swivel*.694),'ZYX')
  }
  trunk.rotation.x=still?0:.014*sin(t*4.7)+flying*.033*cos(phase)
 }
 return {root,fold,feet}
}
