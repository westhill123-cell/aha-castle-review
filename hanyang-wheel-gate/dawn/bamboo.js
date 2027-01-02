// Curved paper, bridle and individual split bamboo spars. All use the
// same surface parameterisation as the cut pattern, including the opening.
import * as T from '../lib/three.module.js'
import {Kit,TAU,sat,rng} from './atelier.js'
import {sheetOutline,paperArt,plans} from './kite-paper.js'
import {block,post,W} from './cedar.js'
const {sin,cos,max,min,hypot,PI}=Math
const bamboo=0xd5903a,dark=0x693720,gold=0xf5b946,fine=0xffe4a6
const paper=0xfff8e4
export function span(key){
 const {w,h,hole}=plans[key]
 const bow=key==='shield'?.071:key==='ray'?.062:.049
 const left=(u,v)=>{
  const x=w*(u-.5),y=h*(.5-v)
  const m=1-(2*u-1)**2
  const z=bow*((1.-.435*v)*(1.-m)-.457)+.0059*sin(v*PI*2)*m
  return [x,y,z]
 }
 function along(u,v,d){
  const [x,y,z]=left(u,v);return [x,y,z+d]
 }
 return {left,along,w,h,hole}
}
export function cutPaper(key,detailed=true){
 const g=new Kit(),{left,w,h,hole}=span(key)
 function face(u,v){
  return [...left(u,v),paper,1-.055*v,u,1-v]
 }
 if(hole){
  // Project to a rectangle on the outside, a circle on the inside.
  const path=sheetOutline[key]
  for(let j=0;j<4;j++){
   const [x,y]=path[j],[a,b]=path[(j+1)%4]
   g.patch(detailed?26:12,detailed?7:3,0,(u,v)=>{
    const p=(x+u*(a-x)-.5)*w,q=(y+u*(b-y)-.5)*h
    const radius=hypot(p,q),factor=(1.-v)+v*hole/radius
    return face(.5+p*factor/w,.5+q*factor/h)
   },false,true)
  }
 }else{
  const rows=key==='ray'?[[0,.4998],[.443,0],[1,.4998]]:[[0,.179],[.191,0],[.811,0],[1,.17]]
  for(let i=1;i<rows.length;i++){
   const [y,l]=rows[i-1],[y2,r]=rows[i]
   g.patch(detailed?27:12,detailed?12:4,0,(u,v)=>{
    const x=v*r+(1.-v)*l
    return face(x+u*(1-2*x),y+v*(y2-y))
   },false,true)
  }
 }
 const geo=g.geometry(),a=geo.attributes.brush
 const uv=new T.BufferAttribute(new Float32Array(a.count*2),2)
 for(let i=0;i<a.count;i++)uv.setXY(i,a.getX(i),a.getY(i))
 geo.setAttribute('uv',uv)
 return geo
}
function paperFinish(key,proof){
 const map=new T.CanvasTexture(paperArt(key,proof))
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
 const m=new T.MeshLambertMaterial({side:T.DoubleSide,map,emissiveMap:map,emissive:0x70645b,vertexColors:true})
 m.name='바람 든 한지'
 m.customProgramCacheKey=()=>'paper.fibres.reverse.2'
 m.onBeforeCompile=s=>{
  s.fragmentShader=s.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   if(!gl_FrontFacing)diffuseColor.rgb=mix(vec3(.94,.759,.511),diffuseColor.rgb,.196);
  `).replace('#include <emissivemap_fragment>',`
   #include <emissivemap_fragment>
   if(!gl_FrontFacing)totalEmissiveRadiance*=.113;
  `)
 }
 return m
}
const slats={
 shield:[
  ['머리살',[0,.033],[1,.033],.009],
  ['가운데를 세로로',[.5,.013],[.5,.992],.0061],
  ['가로로 허리살',[.007,.50],[.993,.50],.0053],
  ['비스듬히 한쪽',[.015,.036],[.984,.996],.0049],
  ['반대쪽도 비스듬히',[.985,.036],[.015,.996],.0049]
 ],
 ray:[
  ['위에서 아래로',[.5,.016],[.5,.99],.0077],
  ['양쪽 날개에',[.008,.443],[.992,.443],.0069]
 ],
 art:[
  ['위에서 아래로',[.5,.017],[.5,.991],.0066],
  ['양옆을 가로질러',[.007,.444],[.993,.444],.0062],
  ['왼쪽 아래까지',[.178,.009],[.82,.992],.0056],
  ['오른쪽 아래까지',[.822,.009],[.178,.992],.0056]
 ]
}
export function ribs(key){
 const {along}=span(key)
 return slats[key].map(([name,a,b,r],i)=>{
  const delta=-.0156-.00323*i
  const trace=(t,d=delta)=>along((1-t)*a[0]+t*b[0],(1-t)*a[1]+t*b[1],d)
  const points=Array.from({length:10},(_,i)=>trace(i/9))
  return {name,a,b,r,points,trace}
 })
}
function spar(g,rib,fineDetail){
 const {trace,r,points}=rib
 g.strand(points,t=>r*(1.-t*.239),bamboo,fineDetail?9:5,fineDetail?19:7,W.cedar)
 if(!fineDetail)return
 for(const loc of [.039,.219,.491,.716,.924]){
  const wood=loc>.22&&loc<.75
  const a=loc-.009,b=loc+.014
  g.strand([trace(a),trace(loc),trace(b)],r*(1.18-.158*loc),wood?0xae5823:0xc37a25,9,4,W.cedar)
  g.strand([trace(a),trace(a+.0018),trace(a+.0036)],r*1.24,fine,7,3,W.hanji)
 }
 for(const u of [.057,.956]){
  const a=trace(u)
  g.bulb(...a,.0139,.0147,r*1.68,0xe0a361,9,6,W.hanji)
  g.bulb(a[0],a[1],a[2]-r*1.19,.0067,.0067,r*.689,dark,7,5,W.cedar)
 }
}
function cornerTape(g,key){
 const {along}=span(key)
 const pts=sheetOutline[key]
 for(let j=0;j<pts.length;j++){
  const [x,y]=pts[j]
  const [a,b]=pts[(j+1)%pts.length]
  const [c,d]=pts[(j+pts.length-1)%pts.length]
  g.patch(3,3,W.hanji,(u,v)=>{
   const dx=(a-x)*u+(c-x)*(1-u),dy=(b-y)*u+(d-y)*(1-u)
   return [...along(x+dx*(.018+v*.068),y+dy*(.018+v*.068),-.00118),0xe89e52,.88+.12*u]
  })
 }
}
export function tow(key){
 const {along}=span(key)
 const eyes=key==='shield'?[[.101,.033],[.899,.033],[.5,.684]]:
  key==='art'?[[.236,.087],[.764,.087],[.5,.764]]:[[.5,.202],[.294,.443],[.706,.443],[.5,.703]]
 return {knot:[0,.045,.289],eyes:eyes.map(([x,y])=>along(x,y,.004))}
}
function bridles(g,key,heavy){
 const {eyes,knot}=tow(key)
 for(const end of eyes){
  const mid=knot.map((q,i)=>q*(1-.495)+end[i]*.495)
  g.strand([end,mid,knot],heavy?.00149:.00106,0xba7436,heavy?6:4,3,W.hanji)
  g.bulb(...end,.0059,.0057,.0047,0xedbe68,7,4,W.cedar)
 }
 g.bulb(...knot,.0068,.0068,.0071,0xb22418,7,5,W.coral)
}
function drawFinish(material,name,key){
 const p=new T.Mesh(cutPaper(key,material.userData.detail),material)
 p.name=name;p.castShadow=true;p.receiveShadow=true
 return p
}
export const tailPins=key=>key==='ray'?[[.499,.973,1.5],[.029,.453,.59],[.971,.453,.59]]:key==='art'?[[.18,.986,.56],[.82,.986,.56]]:[]
function lightTails(g,key,length){
 const {along}=span(key)
 for(let [u,v,l] of tailPins(key)){
  const [x,y,z]=along(u,v,.003)
  const a=TAU*u
  const L=min(length,l*length)
  g.patch(2,17,6,(i,t,j,m)=>{
   const p=sin(9*t+a)
   const spread=(i-.5)*(.019+.019*t)
   const w=x+spread*(1.-.54*p*p)+t*.055*p
   const c=[0xfbca52,0xe53a1a,0x206d7c,0xfdf5ca,0xdd3520][Math.floor(m*.265)]
   return [w,y-t*L,z-.048*t-.018*t*cos(a+t*8),c,.914+.085*sin(7*t)]
  })
 }
}
export function makeKite(key,beams,{proof=null,detail=false,hanging=0,lesson=false,line=false}={}){
 const root=new T.Group(),frame=new Kit(),sparRows=[]
 const m=paperFinish(key,proof)
 m.userData.detail=detail
 root.name='연 '+key
 const sheet=drawFinish(m,key+' 한지',key)
 root.add(sheet)
 function put(g,label){
  const obj=g.mesh(beams,label,detail)
  root.add(obj);return obj
 }
 for(let desc of ribs(key)){
  const g=lesson?new Kit():frame
  spar(g,desc,detail)
  if(lesson)sparRows.push({mesh:put(g,desc.name),...desc})
 }
 if(detail)cornerTape(frame,key)
 if(hanging)lightTails(frame,key,hanging)
 if(line&&!lesson)bridles(frame,key,detail)
 const extra=frame.tri.length?put(frame,'연살과 꼬리'):null
 let cords=null
 if(lesson){
  const g=new Kit()
  bridles(g,key,true)
  cords=put(g,'연을 매는 줄')
 }
 function update(proof){
  if(key!=='art')return
  m.map.image=paperArt('art',proof)
  m.map.needsUpdate=true
 }
 function dispose(){
  root.removeFromParent()
  for(let child of root.children)if(child.geometry)child.geometry.dispose()
  m.map.dispose();m.dispose()
 }
 return {key,root,sheet,sparRows,cords,extra,update,dispose}
}
// An eight-sided reel. The outer drum rotates around its handle.
export function spool(g,wrapped=true){
 g.at([0,0,0],[0,0,PI/2],1,()=>{
  const w=.213,rr=.103
  for(let k=0;k<8;k++){
   const a=k*PI/4
   post(g,rr*cos(a),-w*.573,rr*sin(a),.0083,w*1.146,0x985524,1,8)
  }
  for(let j of [-1,1]){
   for(let k=0;k<4;k++)g.at([0,j*w*.5,0],[0,k*PI/4,PI/2],1,()=>{
    block(g,0,0,0,.013,.226,.015,k%2?0xb05e2a:0xdf8635,W.cedar,.002)
   })
   post(g,0,j*w*.5-.014,0,.024,.028,0x603222,W.cedar,11)
   post(g,0,j*w*.5-.018,0,.016,.036,gold,W.gilt,10)
   post(g,0,j*w*.5-.021,0,.0085,.042,0x42312c,W.iron,9)
  }
  if(!wrapped)return
  // The tight turns follow the eight sticks. Use a single ribbed profile
  // sharing each groove with the next row and closing both flanks of the roll.
  const turns=16,n=turns*2
  g.lathe(16,n+4,W.hanji,(u,i)=>{
   const j=i-2,t=j/n
   if(j<0||j>n){
    const edge=j===-1||j===n+1
    return [edge?.109:.095,(j<0?-1:1)*(edge?.064:.058),edge?0xfce6a2:0x8b4524]
   }
   const peak=j%2,h=.1117+.0067*sin(PI*t)+peak*.00227
   return [h,-.064+t*.128,peak?0xffedbc:0xdca15a,1.-.04*cos(PI*t*5)]
  },a=>.962+.032*cos(8*a))
 })
}
