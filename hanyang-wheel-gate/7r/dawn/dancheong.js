// Storybook bands & twin festival hangings. All brush shapes come from the
// same paintings as the vaulted ceiling. No captured artwork or web fonts.
import * as T from '../lib/three.module.js'
import {Kit,TAU,rng} from './atelier.js'
import {brushes,lotus,cloud,phoenix,fire,rain} from './phoenix.js'
import {W,block} from './cedar.js'
const {PI,sin,cos,abs}=Math

function pigment(){
 const c=document.createElement('canvas')
 c.width=1024;c.height=1024
 const g=c.getContext('2d')
 const b=brushes(g),{arc,dot,pen,line,shift,shade}=b
 const gold='#f5c871',dark='#192632',white='#fff5c3'
 g.fillStyle='#193336';g.fillRect(0,0,1024,1024)
 for(let i=0;i<2;i++){
  const I=i?fire:rain,J=i?rain:fire
  const k=i?808:296
  shift(k-40,348,0,1,()=>{
   g.fillStyle=i?shade(0,-100,0,696,'#651e35','#aa3339','#da4530','#551d2c'):shade(0,-100,0,706,'#132043','#174961','#196788','#143851')
   g.fillRect(-256,-99,512,775)
   for(const [gap,r,f] of [[25,18,dark],[25,8,gold],[39,5,I[1]],[51,6,I[2]],[65,4,gold]]){
    g.strokeStyle=f;g.lineWidth=r
    g.strokeRect(gap-256,gap-98,512-gap*2,757-gap*2)
   }
   for(let j=0;j<3;j++){
    const y=494-j*197
    for(let h=0;h<2;h++){
     const x=(-1+2*h)*157
     g.globalAlpha=.5
     cloud(b,x,y,.482,h===0?.042:-.042,h>0,I)
     g.globalAlpha=1
    }
   }
   for(let j=0;j<16;j++){
    const a=TAU*j/16
    dot(176*cos(a),182+176*sin(a),6.8,I[3])
   }
   arc(0,182,161,161,J[0],gold,6.5)
   arc(0,182,148,148,shade(0,43,0,348,'#ffd876','#e07b37','#882731'),dark,4.1)
   // The red bird faces right and the blue one left.
   shift(i?-216:216,-103,0,.804,()=>{
    if(!i)g.scale(-1,1)
    phoenix(b,I,!!i)
   })
   for(const sy of [-1,1]){
    lotus(b,sy*169,-13,32,0,J)
    lotus(b,sy*169,573,32,PI*.125,J)
   }
   for(let j=0;j<47;j++){
    g.fillStyle='#fff5b213';g.fillRect(j*11-252,-99,1.5,757)
   }
  })
 }
 // Panel running in a short repeating length along the beam.
 g.fillStyle=shade(0,0,0,240,'#152829','#126758','#22664b','#082e37')
 g.fillRect(0,0,1024,245)
 for(const [y,h,col] of [[3,22,'#a0221a'],[12,9,gold],[29,4,'#6be595'],[39,6,dark],[201,8,'#092441'],[215,19,'#af3020'],[224,4,gold]]){
  g.fillStyle=col;g.fillRect(0,y,1024,h)
 }
 for(const s of [1,-1]){
  shift(512,120,0,1,()=>{
   g.scale(s,1)
   for(let j=0;j<2;j++){
    shift(j*256,0,0,1,()=>{
     pen('M0 0L124 -71 256 0 124 71Z','#121e39','#86ddaf',4.6)
     pen('M19 0L124 -55 237 0 124 55Z','#1d675b',gold,4.1)
     for(let a of [-1,1]){
      arc(31*a+64,0,22,12,fire[1],white,3,a*.26)
      arc(227,0,19,9,fire[2],dark,2)
     }
     lotus(b,126,0,62,-.24,j?rain:fire)
     for(const f of [-1,1]){
      dot(0,f*64,12,gold,dark,3)
      dot(0,f*64,4,white)
     }
    })
   }
  })
 }
 const rand=rng(167613)
 for(let i=0;i<8643;i++){
  g.fillStyle=i%3?'#321c1524':'#ffdaac24'
  g.fillRect(1024*rand(),1024*rand(),3+rand()*8,.52+rand())
 }
 const tex=new T.CanvasTexture(c)
 tex.anisotropy=4;tex.colorSpace=T.SRGBColorSpace
 return tex
}
function drop(g,x,h,z,scale){
 const l=scale
 g.strand([[x-.51*l,h,z],[x+.51*l,h,z]],.034*l,0x593324,8,2,1)
 for(const s of [-1,1]){
  g.bulb(x+s*.518*l,h,z,.043*l,.043*l,.041*l,0xdfa94d,8,6,W.gilt)
  g.strand([[x+s*.35*l,h,z],[x+s*.35*l,h+.065,z-.171],[x+s*.35*l,h+.062,z-.362]],.024,0x4b2425,7,5,W.iron)
 }
}
function trim(wood){
 for(const s of [-1,1])wood.at([0,0,0],[0,s===1?0:PI],1,()=>{
  for(let k=0;k<7;k++){
   const x=(k-3)*9.73/6
   for(let j=0;j<2;j++){
    block(wood,x,5.78+j*.098,2.427,.331,.042,.337,j?0xfac883:0x2b8774,j?3:7,.005)
    block(wood,x,4.945+j*.087,2.431,.325,.037,.331,j?0x208973:0xefad4b,j?7:3,.006)
   }
   block(wood,x,4.992,2.616,.077,.079,.061,0xf5b851,W.gilt,.013)
  }
  const color=0xf5cf77
  wood.at([0,3.496,2.814],[PI/2],1,()=>{
   wood.hoop(0,0,0,.122,.122,.019,0x986736,22,6,4)
   wood.hoop(0,.015,0,.106,.106,.01,color,22,5,3)
   for(let j=0;j<8;j++){
    const a=j*PI/4
    wood.at([0,0,0],[0,a],1,()=>wood.bulb(0,.003,.067,.023,.031,.039,0xe7b971,8,5,4))
   }
   wood.bulb(0,.019,0,.042,.036,.042,0xffdb85,10,5,3)
  })
  for(const flank of [-1,1])drop(wood,flank*3.186,3.731,2.972,1)
 })
}

export function ornaments(scene,wood,wallZ){
 trim(wood)
 const g=new Kit(1)
 const wave={value:0}
 for(let side of [1,-1])g.at([0,0,0],[0,side===1?0:PI],1,()=>{
  for(let i=0;i<2;i++){
   const n=i?4:6,w=i?7.65:9.73,d=i?1.93:2.425
   const base=i?7.41:4.13,h=i?1.95:2.26
   for(let j=0;j<n;j++){
    const cx=(j+.5-n/2)*w/n
    g.patch(1,1,0,(u,v)=>[cx+w*(u-.5)/n,base+h-.321+.159*v,d+.256,0xffffff,.776+.224*v,.007+.986*u,.773+.216*v])
    if(!i)g.patch(1,1,0,(u,v)=>[cx+w*(u-.5)/n,4.144+.123*v,2.794,0xffffff,.953,.007+.986*u,.773+.216*v])
   }
  }
  for(let sign of [-1,1]){
   const x=sign*3.186
   g.patch(14,21,1,(u,v)=>{
    // Pin the top edge. A slight crease and asymmetric flutter appear below.
    const z=2.978+.019*sin(13.74*u+1.4*v)+.066*(1.-v)
    const y=3.719-(1.-v)*(1.522-.105*abs(2*u-1))
    const bright=.976-.179*cos(12.6*u+v)-.257*v**12
    return [x+(u-.5)*.911,y,z,0xffffff,bright,
      (sign<0?.504:.004)+.492*u,.012+.722*v]
   })
  }
 })
 const mat=new T.MeshStandardMaterial({map:pigment(),roughness:.842,vertexColors:true,side:T.DoubleSide})
 mat.onBeforeCompile=s=>{
  s.uniforms.waves=wave
  s.vertexShader='uniform float waves;attribute vec3 brush;\n'+s.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   float loose=clamp(3.718-position.y,0.,1.5)*brush.z;
   float wave=waves*2.334+position.x+loose*2.114;
   transformed.x+=loose*(.026+.019*sin(wave*1.43));
   transformed.y+=loose*(.013+.017*cos(position.x*5.+wave));
   transformed.z+=sign(position.z)*loose*(.054+.043*sin(wave));
  `)
  s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
   outgoingLight+=diffuseColor.rgb*.318;
   #include <opaque_fragment>
  `)
 }
 mat.customProgramCacheKey=()=>'lotus-silk-band'
 const silk=g.mesh(mat,'성문 휘장 · 단청과 봉황',false)
 const uv=[]
 for(let i=0;i<g.ink.length;i+=3)uv.push(g.ink[i],g.ink[i+1])
 silk.geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 silk.position.z=wallZ
 scene.add(silk)
 return {mesh:silk,tick(t){wave.value=t},pick(ray){
  if(abs(ray.ray.origin.z-wallZ)>16.7)return 0
  const h=ray.intersectObject(silk,false)[0]
  return h&&h.uv.y<.754?h.distance:0
 }}
}
