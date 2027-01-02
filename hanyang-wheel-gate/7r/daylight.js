import * as T from './lib/three.module.js'
import {observation} from './14_Shadow/sundial.js'

// Autumn equinox. Use apparent solar hours at the site, not the device clock.
// The gnomon height belongs to the local coordinates of the small table.
export function daylight({sun,dial,table,records,line,point,key,sky,fill}){
 const base=new T.Color(0xffedcc),glow=new T.Color(0xffbb7b),bright=new T.Color(0xfff9e7)
 const material=sky.material,dir=new T.Vector3()
 const pi=Math.PI
 // Concentric grooves and the grain are drawn onto the existing top. Only
 // the stick casts the teaching shadow. A second, softer shadow would blur the tip.
 const plank=new T.Group()
 const wood=document.createElement('canvas');wood.width=wood.height=768
 const ink=wood.getContext('2d')
 const amber=ink.createRadialGradient(365,354,10,380,380,385)
 amber.addColorStop(0,'#ffd985');amber.addColorStop(.84,'#f3bf67');amber.addColorStop(1,'#b96835')
 ink.fillStyle=amber;ink.fillRect(0,0,768,768)
 ink.lineCap='round'
 for(let i=0;i<215;i++){
  const x=i*4-33,y=100+19*Math.sin(i*.48)
  ink.beginPath();ink.moveTo(x,0);ink.bezierCurveTo(x+64,y,x+118,390,x+22,768)
  ink.lineWidth=i%3===0?2.3:1.1;ink.strokeStyle=i%5?'#84361614':'#ffefaa7a';ink.stroke()
 }
 ink.translate(384,384)
 for(let i=0;i<48;i++){
  const main=i%12===0
  ink.rotate(Math.PI/24);ink.strokeStyle='#8a4825';ink.lineWidth=main?6:2
  ink.beginPath();ink.moveTo(0,-365);ink.lineTo(0,main?-338:-352);ink.stroke()
 }
 ink.fillStyle='#83502a'
 ink.font='bold 47px "Malgun Gothic",sans-serif';ink.textAlign='center';ink.textBaseline='middle'
 for(const [label,x,z] of [['북',0,-293],['남',0,293],['동',299,0],['서',-299,0]])ink.fillText(label,x,z)
 const map=new T.CanvasTexture(wood);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 const face=new T.Mesh(new T.CircleGeometry(.729,96),new T.MeshStandardMaterial({map,roughness:.93,color:0xe9ddd4}))
 face.rotation.x=-Math.PI*.5;face.position.y=.7915;plank.add(face)
 table.add(plank)
 const decals=new T.Group()
 table.add(decals)
 for(const [i,gem] of records.entries()){
  const v=gem.position,d=Math.hypot(v.x,v.z)
  const color=[0xae3c16,0x126b65,0x73419d][i]
  const geo=new T.PlaneGeometry(.031,d).rotateX(-pi/2)
  const ink=new T.Mesh(geo,new T.MeshBasicMaterial({color,transparent:true,opacity:.86,depthWrite:false}))
  ink.rotation.y=Math.atan2(v.x,v.z);ink.position.set(v.x/2,.794,v.z/2)
  decals.add(ink)
 }
 decals.visible=false
 const stars=records.map((o,i)=>{
  const ring=new T.Mesh(new T.TorusGeometry(.051,.006,6,36),new T.MeshBasicMaterial({color:[0xff9b43,0x46e7bd,0xbe93fe][i]}))
  const s=observation(37.57,9+i*3,.35)
  const q=new T.Vector3(s.sun.east,s.sun.up,-s.sun.north)
  ring.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),q)
  ring.position.set(0,.85,0).addScaledVector(q,-.548)
  ring.visible=false;sun.group.add(ring)
  return ring
 })
 let hour=NaN,street=10
 function set(h){
  h=Number.isFinite(h)?T.MathUtils.clamp(h,9,15):10
  if(h===hour)return
  hour=h
  const s=observation(37.57,h,.35)
  const hot=T.MathUtils.smoothstep(Math.abs(h-12),2,3),noon=1-T.MathUtils.smoothstep(Math.abs(h-12),0,2)
  dir.set(s.sun.east,s.sun.up,-s.sun.north)
  key.target.position.set(0,0,9);key.position.copy(key.target.position).addScaledVector(dir,27)
  key.color.copy(base).lerp(glow,hot*.85).lerp(bright,noon*.95)
  key.intensity=2.38-.12*hot+.31*noon;fill.intensity=1.99-.16*hot+.09*noon
  material.uniforms.warmth.value=1+hot*1.4-noon*.82
  material.uniforms.source.value.copy(dir)
  line.scale.z=s.shadow.length;line.rotation.y=Math.atan2(s.shadow.east,-s.shadow.north)
  line.position.set(s.shadow.east/2,.798,-s.shadow.north/2);point.position.set(s.shadow.east,.799,-s.shadow.north)
  sun.update(h,0)
 }
 function compare(enabled){
  decals.visible=enabled
  for(const marker of [...records,...stars])marker.visible=enabled
 }
 function cast(ray){
  const {origin}=ray.ray
  // A real touch on the bowl or the upright stick also opens the exhibit.
  let hit=null
  for(const [group,lens] of [[dial,'bowl'],[table,'stick']]){
   if(origin.distanceToSquared(group.position)>118)continue
   const nearest=ray.intersectObject(group,true).find(({object:o})=>o.visible&&o.parent.visible)
   if(nearest&&(!hit||hit.dist>nearest.distance))hit={lens,dist:nearest.distance}
  }
  return hit
 }
 set(10)
 return {set,cast,compare,get hour(){return hour},get street(){return street},
  arrive(lens){if(lens==='sun'||lens==='card')set(street);else set(10)},
  resume(){set(street)},
  keep(){street=hour;compare(false)}}
}
