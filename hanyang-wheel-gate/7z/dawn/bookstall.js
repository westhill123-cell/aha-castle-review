// Paper under the eaves. The paintings, their reverse side and the workshop
// picker all use the same newly drawn contours and asymmetrical seal.
import * as T from '../lib/three.module.js'
import {Kit,rng} from './atelier.js'
import {post,block,W} from './cedar.js'
import {account,brushes,woodblock,inkstone,shelving,bench} from './station.js'
import {subjects,impression} from './woodcuts.js'
const {sin,cos,PI}=Math
import {proofSheet} from './proof.js'
const red=0xb53820,edge=0x621d17,blue=0x17475c,gold=0xf2b34f,cord=0x733f22,dark=0x39201b
const colors=[red,blue,0x853a53,0x206854]
function faces(){
 const p=document.createElement('canvas')
 p.width=2048;p.height=1024
 const ctx=p.getContext('2d')
 for(let [i,key] of subjects.entries()){
  ctx.drawImage(impression(key,true),i*512,0)
  ctx.drawImage(impression(key,false),i*512,512)
 }
 ctx.drawImage(impression('tiger',true),1536,0)
 const ink=new T.CanvasTexture(p)
 ink.colorSpace=T.SRGBColorSpace;ink.anisotropy=8
 const seconds={value:0}
 const m=new T.MeshLambertMaterial({map:ink,side:T.DoubleSide,emissiveMap:ink,emissive:0x888078,vertexColors:true})
 m.customProgramCacheKey=()=>'ward.print.sheets.1'
 m.onBeforeCompile=s=>{
  s.uniforms.seconds=seconds
  s.vertexShader='attribute vec3 brush;uniform float seconds;\n'+s.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   float phase=position.z*1.678+position.y*.541+seconds*1.726;
   float warp=.064*sin(phase)+.043*cos(2.3*phase+.94*position.y);
   transformed.x+=warp*brush.z;
   transformed.y+=.024*sin(phase-1.67)*brush.z;
  `)
 }
 function hang(proof){
  ctx.drawImage(proofSheet(proof),1536,0)
  ink.needsUpdate=true
 }
 return {m,seconds,hang}
}
export function pictureRack(scene,material,origin){
 const z0=origin[1],dx=-4.52
 const g=new Kit(1),page=new Kit(1),r=rng(48563)
 const bands=[]
 function graphic(type,x,y,z,d,rx=0,ry=0,dy=0,mono=false,flap=0){
  const begin=page.tri.length/3
  page.at([x,y,z],[rx,ry,dy],d,()=>{
   page.patch(flap?9:2,flap?13:2,0,(u,v)=>{
    const c=mono?0xffd9a5:0xfff0d5,flex=flap*(1.-v)*(1.-v)
    const bend=.018*sin(u*PI)*flex+.039*flex*cos(4.6*u+dy)
    return [u-.5,v-.5,bend,c,1.-.121*v,(type+.003+.994*u)/4,(Number(!mono)+.003+.994*v)/2]
   })
  })
  const end=page.tri.length/3
  bands.push({end,begin,type})
  if(flap)for(let j=0;j<14;j++)for(let i=0;i<10;i++){
   const idx=page.ink.length-140*3+3*(j*10+i)
   page.ink[idx+2]=flap*(1-j/13)**2
  }
 }
 function prints(){
  // Three colored impressions, mounted on brocade under the windows.
  for(let side of [-1,1]){
   const x=2.276*side
   const edgeColor=side>0?blue:0x923b2d
   const y=1.505,z=.139
   for(let j of [-1,1]){
    const here=x+j*.44
    post(g,here,.037,z,.047,2.1,cord,1,7)
    block(g,here,.111,z,.222,.204,.208,0x725342,4,.016)
   }
   block(g,x,y,z,1.002,1.418,.061,edgeColor,W.cedar,.009)
   block(g,x,y,z+.037,.939,1.351,.026,0xc78336,W.gilt)
   block(g,x,y,z+.058,.909,1.313,.03,edgeColor,6)
   block(g,x,y,z+.077,.861,.957,.016,0xe9d8ae,6)
   for(let s of [-1,1]){
    block(g,x,y+s*.54,z+.091,.86,.027,.013,0xffdb88,3)
    block(g,x,y+s*.715,z+.02,1.21,.059,.139,cord,1,.007)
    for(let j of [-1,1])block(g,x+j*.546,y+s*.715,z+.036,.041,.087,.151,gold,3)
   }
   for(let n=-3;n<=3;n++){
    for(let s of [-1,1])g.at([x+.105*n,y+s*.602,z+.083],[0,0,.7854],1,()=>{
     block(g,0,0,0,.053,.053,.015,n%2?gold:0xf0c77d,3)
     block(g,0,0,.007,.031,.031,.016,edgeColor,7)
    })
   }
   graphic(side>0?2:1,x,y,z+.097,.87)
  }
  // Short line of unframed black sheets drying under the eaves.
  g.strand([[-1.29,2.516,.088],[0,2.389,.13],[1.29,2.516,.088]],.012,cord,6,9,1)
  for(let j=-1;j<=1;j++){
   const y=2.398+j*j*.051,x=j*.665
   const t=.112*sin(j+6.77)
   graphic(j+1,x,y-.268,.13,.548,0,0,t,true,1.)
   for(let s of [-1,1]){
    g.at([x+s*.143-.235*sin(t),y+.008+.139*s*sin(t)+j*s*.018,.131],[.1,0,.17*s],1,()=>{
     block(g,0,0,.007,.042,.111,.036,0xbc652d,1,.008)
     block(g,0,0,.021,.048,.011,.012,0x533322,2)
    })
   }
  }
 }
 function display(){
  g.at([0,0,-2.16],[],1,()=>shelving(g,r,false))
  g.at([0,0,.918],[],1,()=>bench(g,2.252,.662,.74))
  for(let j=0;j<3;j++){
   const x=(j-1)*.548
   for(let k=0;k<3;k++)g.at([x,.297+k*.069,.98],[0,r()*.127],1,()=>{
    woodblock(g,.382,.312,.056)
   })
  }
  for(let j=0;j<4;j++)g.at([-.727,.756+j*.053,.986],[0,-.204+j*.076],1,()=>{
   account(g,.446,.345,.046,colors[j],j===3)
  })
  g.at([-.762,.751,.719],[],.877,()=>brushes(g,8274))
  g.at([-.319,.757,1.12],[0,.097],.839,()=>inkstone(g))
  // Oblique support showing the very same cut as the first tray.
  g.at([.279,1.138,.887],[-.34,0,0],1,()=>{
   block(g,0,0,0,.847,.814,.077,0x784122,W.cedar,.018)
   block(g,0,0,.043,.789,.743,.027,0xffdd97,W.hanji)
   for(let side of [-1,1]){
    block(g,.435*side,0,0,.064,.836,.107,0x45211b,W.cedar,.014)
    block(g,.435*side,0,.058,.023,.592,.01,gold,3)
   }
   graphic(3,.279,1.138+.067*sin(.34),.887+.067*cos(.34),.733,-.34)
  })
  for(let x of [-.031,.583])g.strand([[x,.762,.645],[x,1.253,.778]],.025,cord,8,3,1)
  g.at([.873,.746,.904],[],1,()=>brushes(g,856,true))
  g.at([.121,.733,1.154],[],1,()=>post(g,0,0,0,.031,.081,red,8,10))
 }
 function share(build){g.at([dx,0,z0],[0,PI/2],1,()=>page.at([dx,0,z0],[0,PI/2],1,build))}
 share(prints);share(display)
 // Curbside scroll catches the eye from under the arch, where the shelves
 // read almost edge-on.
 function herald(){
  const x=0,y=1.392
  block(g,0,.079,0,.515,.16,.506,0x998070,4,.033)
  block(g,0,.195,0,.337,.108,.311,0x685543,4,.029)
  post(g,0,.226,0,.066,2.103,edge,8)
  g.bulb(.0,2.371,0,.093,.124,.093,gold,11,7,3)
  for(let s of [-1,1]){
   block(g,x,y+s*.619,0,1.008,.071,.135,dark,W.cedar,.01)
   for(let j of [-1,1])block(g,x+j*.492,y+s*.619,0,.058,.069,.147,gold,3)
  }
  block(g,0,y,0,.891,1.19,.035,red,8)
  for(let j of [-1,1]){
   block(g,0,y+j*.44,.016,.81,.026,.042,gold,3)
   block(g,0,y+j*.518,.02,.56,.019,.042,0xffdb85,6)
  }
  graphic(0,0,y,.079,.784)
 }
 const sign=[-3.917,0,z0+3.389]
 g.at(sign,[0,.563],1,()=>page.at(sign,[0,.563],1,herald))
 const timber=g.mesh(material,'책 묶음과 공방 작품')
 let posted=null
 const use=faces(),ink=page.mesh(use.m,'먹빛 그림과 채색한 그림',false)
 const geo=ink.geometry
 const b=geo.attributes.brush
 const uv=new T.BufferAttribute(new Float32Array(b.count*2),2)
 for(let j=0;j<b.count;j++)uv.setXY(j,b.getX(j),b.getY(j))
 geo.setAttribute('uv',uv)
 scene.add(timber,ink)
 function pick(caster){
  if(!ink.visible||caster.ray.origin.z>-14.921)return null
  const piece=caster.intersectObject(ink,false)[0]
  const board=caster.intersectObject(timber,false)[0]
  if(!board&&!piece)return null
  if(board&&(!piece||board.distance+.063<piece.distance))return {dist:board.distance}
  const sample=bands.find(a=>piece.faceIndex>=a.begin&&piece.faceIndex<a.end)
  return {dist:piece.distance,lens:sample?.type===3?(posted||'tiger'):subjects[sample?.type??0]}
 }
 return {timber,ink,pick,hang(proof){
  if(proof){posted=proof.kind;use.hang(proof)}
 },tick(t){
  use.seconds.value=t
 }}
}
