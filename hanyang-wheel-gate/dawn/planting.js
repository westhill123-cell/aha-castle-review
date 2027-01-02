// Back row has a fruit on a branched stalk at the left and a climbing
// cucumber at the right. The fruit detaches at its own flower stalk.
import * as T from '../lib/three.module.js'
import {Kit,TAU,rng,blend,ease,wash} from './atelier.js'
import {marketPaint} from './pigment.js'
import {crop} from './crops.js'
import {soilHeight,spacing} from './earth.js'
import {W,block,post} from './cedar.js'

const {PI,sin,cos,min,max,pow,abs}=Math
export const plots={
 eggplant:{seed:53,x:-.392,y:.643,z:-.211,scale:1.428,ry:-.29,up:false},
 cucumber:{seed:46,x:.355,y:.610,z:-.241,scale:1.351,ry:.57,up:false},
 mu:{seed:19,x:-.228,y:0,z:.266,scale:1.396,ry:.426,up:true},
 baechu:{seed:118,x:.242,y:0,z:.29,scale:1.183,ry:.66,up:true}
}
for(const [id,d] of Object.entries(plots)){
 if(d.up)d.y=soilHeight(d.x,d.z)-(id==='mu'?.211:.044)
}
function bottle(g,x,y,z){
 g.at([x,y,z],[],1,()=>{
  g.lathe(11,4,8,(t,j)=>[[.049,.061,.064,.03,.026][j],[0,.016,.072,.109,.131][j],0x58351f,.494+.592*t])
  g.hoop(0,.128,0,.024,.024,.006,0xe1b474,9,4,8)
 })
}
function tendril(g,p,a,r){
 g.at(p,[0,a,r()*.66-.33],1,()=>{
  const pts=Array.from({length:23},(_,i)=>{
   const v=i/22,turn=TAU*2.07*v
   return [.08*sin(2.8*v)+.024*(cos(turn)-1),.20*v+.024*sin(turn),.076*v]
  })
  g.strand(pts,v=>.0036-.0024*v,0xbadc55,5,26,6)
 })
}
function bloom(g,point,size,c,a,kind='petal'){
 const fruit=kind==='petal',star=kind==='star',n=fruit?5:star?6:11
 g.at(point,[.427+a*.16,1.27*sin(a),a],size,()=>{
  for(let j=0;j<n;j++)g.at([0,0,0],[0,0,TAU*j/n],1,()=>{
   g.patch(6,5,6,(u,v)=>{
    const x=2*u-1
    return [x*(fruit?.596:.357)*pow(max(.00001,sin(PI*v)),fruit?.536:.683),
      .069+v*(1.05-.099*abs(x)),.066*x*x+.281*v*v+(star?.093:0)*cos(2.629*x+1.13*v),
      wash(star?0xf9d8fa:0xffe196,c,ease(0,.73,v)),.843+.187*v]
   })
  })
  if(!star)g.bulb(0,0,.164,.269,.276,.208,0xff9221,8,5,6)
  else for(let j=0;j<5;j++)g.bulb(.133*cos(j*TAU/5),.147*sin(j*TAU/5),.249,.071,.097,.221,0xffb432,6,4,6)
 })
}

// Vertex ribs and a palmate shape make even shaded, overlapping foliage
// readable on a phone. Front surfaces lean away from the fruit.
export function leaf(g,where,az,h,w,color,tip,curl,kind=0){
 g.at(where,[0,az,.164*sin(az*.697)],1,()=>{
  const thick=kind===2?.036:.021
  const radial=(p,v)=>{
   const bias=kind===2?.411:.8
   const shape=pow(max(.00001,sin(PI*pow(v,kind===2?.646:.813))),bias)
   const cut=(kind===2?1.-.217*abs(sin(9.26*v+.072*p))-.049*cos(v*87.):1.-.111*sin(15.29*v+p*.191))
   const radius=w*shape*cut
   const xx=p*radius*(.987+.067*sin(v*10+az))
   const y=h*(tip*v-(.45+.22*cos(az))*v*v)+.0016*cos(81.*v+p*.4)*abs(p)
   const zz=h*(v-.366*v*v*tip)-pow(abs(p),2)*h*.128
   const wrinkle=thick*(.173*cos(24.*v+4.2*p)+.62*cos(p*PI*1.11))*(1.-v*v)
   return [xx+.017*sin(az)*v,y+wrinkle-.013+curl*pow(abs(p),2)*v,zz]
  }
  g.patch(g.lod?10:4,g.lod?16:7,9,(u,v)=>{
   const p=2.*u-1
   return [...radial(p,v),wash(0x9baf34,color,ease(0,.416,v)),.769+.284*v+.062*cos(v*18.)]
  })
  const pts=Array.from({length:9},(_,i)=>{
   const p=radial(.0,i/8)
   p[1]+=.002
   return p
  })
  g.strand(pts,t=>.0047-.0037*t,0xa6bb46,4,10,6)
 })
}
function sprig(g,r,point,a,vine=false,size=1){
 const len=(.174+.113*r())*size
 const end=[point[0]+len*sin(a)*.47,point[1]+(.041+r()*.027)*size,point[2]+len*cos(a)*.41]
 const color=vine?wash(0x628534,0x326d38,r()):wash(0x66982e,0x30592a,r())
 g.strand([point,end],v=>.009-.003*v,vine?0x77a438:0x64823a,5,3,6)
 leaf(g,end,a,len,len*(vine?.68:.58),color,.45+.517*r(),.057*(r()-.67),vine?2:1)
}

function trellis(g,r,d){
 const x=.557,z=-.416
 for(const turn of [-1,1]){
  const leg=[[x+.20*turn,.061,z-.052*turn],[x+.16*turn,.581,z+.014],[x+.086*turn,1.431,z+.061]]
  g.strand(leg,.018,0x9e713c,7,6,11)
  for(let j=0;j<7;j++){
   const v=j/7.6
   g.bulb(x+turn*blend(.203,.095,v),.123+v*1.33,blend(z-.052*turn,z+.066,v),.022,.008,.022,0xb88b49,7,4,8)
  }
 }
 for(const h of [.714,1.26]){
  g.strand([[.078,h,z],[.516,h-.016,z+.029],[.945,h+.001,z+.051]],.015,0xb4803e,8,5,11)
 }
 for(const i of [0,1,2]){
  const x=.179+i*.278
  g.strand([[x+.013,.384,z+.021],[x,.7,z+.056],[x,1.297,z+.059]],.0051,0xcc9e5e,5,4,8)
 }
 const stem=v=>[x-(.135+.192*v)*v+.043*sin(v*15.),.146+1.228*v,z+.03*sin(v*17.)+.028*v]
 const pts=Array.from({length:25},(_,i)=>stem(i/24))
 g.strand(pts,v=>.016-.009*v,0x669c32,7,32,6)
 // This is anchored to the actual tip of the stalk.
 const to=d.clone()
 to.y-=.003
 g.strand([stem(.793),[.352,1.15,-.322],[to.x,to.y+.025,to.z-.018],to.toArray()],.007,0x72a332,6,9,6)
 for(let i=0;i<12;i++){
  const p=stem(i/12+.059)
  if(i%3===0)tendril(g,p,1.+i*2.51,r)
  const a=1.69+1.609*sin(6.56*i+1.21)
  sprig(g,r,p,i>7&&i%2?4.71:a,true)
 }
 for(const [u,a] of [[.861,0],[.38,.6],[.961,-.16],[.568,.86]]){
  const pt=stem(u),target=[pt[0]+.097*cos(a*6),pt[1]+.083,pt[2]+.127]
  g.strand([pt,target],.0041,0x9ab934,4,2,6)
  bloom(g,target,.057,0xffc711,a)
 }
}
function bush(g,r,d){
 const pt=x=>[-.516-.012*sin(x*13.)+.083*x,.111+x*1.039,-.361-.044*sin(x*5.)]
 const pts=Array.from({length:15},(_,i)=>pt(i/14))
 g.strand(pts,v=>.024-.016*v,0x53501d,8,16,6)
 const p=[-.31,d.y+.063,-.29]
 g.strand([pt(.672),[-.316,.916,-.344],p,[d.x,d.y+.023,d.z-.008],d.toArray()],v=>.011-.005*v,0x4c7428,6,11,6)
 for(let i=0;i<11;i++){
  const node=pt(.14+i*.076)
  const turn=i%3===1&&i>7?.884:4.474+.978*sin(i*.907+1.)
  sprig(g,r,node,turn,false,1.276-i*.022)
  if(i%4===1||i===10){
   const point=[node[0]-.071*cos(i),node[1]+.081,node[2]+.136]
   g.strand([node,[node[0]-.075,node[1]+.112,node[2]+.075],point],.007,0x577727,5,4,6)
   bloom(g,point,.065,0x955bc6,.48*sin(i*7),'star')
  }
 }
}

export function flowerPatch(g,r,x,z,n){
 for(let i=0;i<n;i++){
  const a=r()*TAU,far=.12+.23*r()
  const px=x+sin(a)*far,pz=z+cos(a)*far,h=.09+.258*r()
  const p=[px,0,pz]
  const tip=[px+sin(a)*.095,h,pz+cos(a)*.089]
  g.strand([p,[(px+tip[0])*.5,h*.682,(pz+tip[2])*.5],tip],.0037,0x81a425,4,4,6)
  for(let j=0;j<2;j++)leaf(g,p,a+j*2.94,.096+r()*.123,.036,0x769a32,.953+r()*.34,.006)
  bloom(g,tip,.032+r()*.026,i%3?0xf7bf32:0xffffda,a,'cosmos')
 }
}
export function plotModel(id,lod=2){
 const q=plots[id],g=new Kit(lod)
 crop(g,id,q.seed,'planted')
 const m=marketPaint(lod===3)
 const o=g.mesh(m,'텃밭 · '+id)
 o.userData.id=id
 o.position.set(q.x,q.y,q.z);o.rotation.y=q.ry;o.scale.setScalar(q.scale)
 o.geometry.computeBoundingBox()
 o.userData.center=o.geometry.boundingBox.getCenter(new T.Vector3())
 o.updateMatrixWorld()
 return o
}
function stemPoint(obj){
 // Locate the upper endpoint rather than guessing at the height of
 // different curved varieties. The calyx is lower than the picked stalk.
 const attr=obj.geometry.attributes.position
 let pos=0
 for(let i=1;i<attr.count;i++)if(attr.getY(i)>attr.getY(pos))pos=i
 obj.userData.stem=new T.Vector3().fromBufferAttribute(attr,pos)
 obj.userData.root=obj.localToWorld(obj.userData.stem.clone())
 return obj.userData.root.clone()
}
export function* planting(scene,beams){
 const live={},r=rng(6812)
 const group=new T.Group()
 group.name='오늘 거둘 네 채소'
 scene.add(group)
 for(const id of Object.keys(plots)){
  const o=plotModel(id)
  live[id]=o
  group.add(o)
  yield
 }
 const paint=marketPaint()
 const g=new Kit(1)
 const back=[]
 for(const [id,fn] of [['eggplant',bush],['cucumber',trellis]]){
  fn(g,r,stemPoint(live[id]))
  yield
  back.push([g.tri.length/3,id])
 }
 const vines=g.mesh(paint,'줄기와 꽃')
 group.add(vines)
 const onSide=[]
 const more=new Kit(1)
 // Secondary plants can also be touched. They bring the same variety to
 // the front for an easier grasp on mobile.
 for(let i=0;i<4;i++){
  const x=[-.848,-.635,.635,.891][i]
  const z=spacing[0]+(i%2?.002:-.06)
  const id=i===1||i===2?'mu':'baechu'
  more.at([x,soilHeight(x,z)-(id==='mu'?.113:.019),z],[.099*cos(i),r()*TAU,.112*sin(i)],.817+r()*.132,()=>crop(more,id,671+i,'planted'))
  onSide.push([more.tri.length/3,id])
  yield
 }
 const fringe=more.mesh(paint,'옆 포기')
 group.add(fringe)
 const planks=new Kit(1)
 for(let s of [-1,1]){
  const pale=s===-1
  block(planks,0,.047,s*.695,2.465,.168,.07,pale?0x835031:0x945631,W.cedar,.007)
  block(planks,s*1.182,.038,0,.071,.182,1.494,pale?0xad6d3a:0x8d502e,W.cedar,.006)
  for(let j=0;j<3;j++){
   const x=1.02*(j-1)
   post(planks,x,-.041,s*.743,.036,.226,0x683923,W.cedar,7)
   planks.bulb(x,.177,s*.743,.031,.008,.032,0xd6985b,7,4,0)
  }
  for(let i=0;i<3;i++)block(planks,s*.741,.003,-1.198-.39*i,.787,.074,.258,0xbba38d,W.granite,.024)
 }
 bottle(planks,-1.275,.014,-.441)
 group.add(planks.mesh(beams,'낮은 밭둑'))
 return {group,live,test(ray){
  const hit=ray.intersectObjects([...Object.values(live).filter(o=>o.visible),vines,fringe],false)[0]
  if(!hit)return ''
  if(hit.object===vines)return back.find(([end])=>hit.faceIndex<end)?.[1]
  if(hit.object===fringe)return onSide.find(([end])=>hit.faceIndex<end)?.[1]
  return hit.object.userData.id
 }}
}
