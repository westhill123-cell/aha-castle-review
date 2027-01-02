// A large view of the underside of a leaf. Keep a central rib, branching
// veins and folds on the same parametric sheet as the crawling larva.
import * as T from '../lib/three.module.js'
import {TAU,Kit,sat,ease,rng,blend,wash} from './atelier.js'
const {PI,sin,cos,pow,abs,min,max}=Math
const mid=x=>.062*x-.012*cos(6*x)-.024
function edge(v,t){
 const q=(sin(PI*v)+.0001)**.518
 const w=.028+.316*q*(.881+.549*v)
 const frill=.021*sin(17*PI*v+2*t)+.013*sin(29*PI*v+7*t)+.005*cos(v*143+2*t)
 return w+frill*q
}
export function leafZ(x,y){
 const a=abs(y-mid(x))
 const central=.0185*max(0,1.-abs(a)*41)*(.59-x)
 const roots=a*(.051+.24*cos(7*x+6*y))+.019*cos(x*13+2*y)+.007*sin(y*17+x*3)
 const vein=.0071*cos((x-a*.58)*56+2.4*sin(22*y))
 return roots+central+vein*(.21+a*1.53)+.003*cos(79*y+14*x)+.062*(.081-x*x)
}
export const feedX=[.093,.154,.221]
export const feedY=x=>.054+.063*sin(9.09*x+.13)
const color=`
 varying vec3 localLeaf;
 uniform vec3 eat;
 float leafSalt(vec2 a){vec3 q=fract(a.xyx*vec3(.112,.091,.18));q+=dot(q,q.yzx+21.);return fract((q.x+q.z)*q.y);}
 float leafDot(vec2 a){
  vec2 i=floor(a),d=fract(a);
  d=d*d*(3.-2.*d);
  return mix(mix(leafSalt(i),leafSalt(i+vec2(1.,0.)),d.x),mix(leafSalt(i+vec2(0.,1.)),leafSalt(i+1.),d.x),d.y);
 }
 float eaten(vec2 p,vec2 c,float r){
  vec2 d=(p-c)*vec2(.828,1.);
  float f=.8+.19*leafDot(d*103.)+.218*leafDot(d*48.);
  return length(d)-r*f;
 }
`
const grain=`
 vec2 p=localLeaf.xy;
 float grain=leafDot(p*334.);
 float sprig=leafDot(p*77.);
 vec2 coord=vec2(p.x+p.y*.39,p.y-.14*p.x);
 float y0=.062*p.x-.012*cos(6.*p.x)-.024;
 float q=abs(p.y-y0)+.006*smoothstep(.002,.231,abs(p.y-y0))*sprig;
 float creases=1.1*sin(5.*(p.x+p.y*1.41))+17.74*p.x-10.*q+1.85*q*q;
 float g=abs(fract(creases+.061*sin(p.x*45.-q*38.))-.5);
 float vein_edge=(1.-smoothstep(.0,.041,g))*(.38+q)*smoothstep(.05,.12,q);
 vec2 cell=fract(coord*vec2(144.,164.))-.5;
 float tissue=1.-smoothstep(.3,.532,length(cell));
 vec3 tint=diffuseColor.rgb;
 tint*=.75+grain*.21+sprig*.15+.136*leafDot(p*13.)+.075*tissue;
 tint+=vec3(.18,.181,.046)*vein_edge;
 float lace=abs(fract(13.*p.x-q*19.+sprig*.22)-.5);
 tint+=vec3(.094,.089,.021)*(1.-smoothstep(.01,.087,lace))*smoothstep(.021,.18,q);
 float edge=1.-smoothstep(.3,.56,abs(p.x));
 tint+=vec3(.12,.066,0.)*smoothstep(.19,.32,q);
 float bite=min(min(eaten(p,vec2(AX,AY),eat.x),eaten(p,vec2(BX,BY),eat.y)),
                         eaten(p,vec2(CX,CY),eat.z));
 if(bite<0.)discard;
 if(max(max(eat.x,eat.y),eat.z)>.004&&bite<.004)tint=mix(tint,vec3(.81,.66,.174),.34*(1.-smoothstep(.0,.004,bite)));
 diffuseColor.rgb=tint;
`.replace(/([ABC])([XY])/g,(m,k,v)=>{
 const x=feedX['ABC'.indexOf(k)];return (v==='Y'?feedY(x):x).toFixed(6)
})
function green(){
 const m=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.757,emissive:0x142006,emissiveIntensity:.34})
 m.userData.nibbles={value:new T.Vector3()}
 m.onBeforeCompile=s=>{
  s.uniforms.eat=m.userData.nibbles
  s.vertexShader='varying vec3 localLeaf;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nlocalLeaf=position;')
  s.fragmentShader=color+s.fragmentShader
    .replace('#include <color_fragment>','#include <color_fragment>\n'+grain)
 }
 m.customProgramCacheKey=()=> 'cabbage.underside.3'
 return m
}
export function underside(){
 const r=rng(77413),g=new Kit(2)
 g.patch(168,93,0,(u,v)=>{
  const side=v*2-1,a=abs(side)
  const x=1.12*u-.586+.013*sin(v*13.+u*22.)*a*a-.024*pow(u,3)*a
  const y=mid(x)+side*edge(u,side)
  const z=leafZ(x,y)+pow(a,4)*(.017*sin(17*u*PI*v)+.023*sin(26*PI*u+4*v))
  const c=wash(0xadc342,0x428440,ease(.03,.89,u))
  return [x,y,z,c,1.056-.078*a-.086*sin(19*x+sin(y*21))+.029*sin(55*y+22*x)]
 })
 const m=green(),group=new T.Group(),leaf=g.mesh(m,'배추의 잎 뒷면',false)
 group.add(leaf)
 const veins=new Kit(1)
 const dot=(x,y,v=.00011)=>[x,y,leafZ(x,y)+v]
 const begin=-.563
 const control=[]
 for(let i=0;i<=36;i++){
  const x=begin+1.061*i/36
  control.push(dot(x,mid(x),-.005+.008*i/36))
 }
 veins.strand(control,t=>.033*pow(1.-t,1.529)+.0017,v=>wash(0xf4f8c2,0xb3cc64,v),14,86)
 for(let s of [-1,1])for(let j=0;j<10;j++){
  const a=-.49+j*.088+(s===1?.009:-.022)
  const weight=(a+.586)/1.12
  const joint=[]
  const gap=.173+.07*r()
  for(let k=0;k<=15;k++){
   const t=k/15
   const x=a+gap*t*(1-.537*weight)
   const y=mid(x)+s*(.00067+edge(weight,s)*t*.868)
   joint.push(dot(x,y,.0001))
  }
  if(s===1&&a>-.057&&a<.239)continue
  veins.strand(joint,t=>.00651*(1.-weight*.72)*pow(1.-t,.88)+.00047,
    v=>wash(0xf5f6b9,0x92be51,v),7,21)
  for(let k=1;k<5;k++){
   const [x,y]=joint[1+k*2]
   const l=(k%2?-1:1)*(.027+.019*r())
   const h=s*(.041+.025*r())
   veins.strand([dot(x,y),dot(x+.6*l,y+.4*h),dot(x+l,y+h)],t=>.0017-.00144*t,0xb7d565,5,7,0,.91)
  }
 }
 group.add(veins.mesh(new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.75}),'배추의 잎맥',false))
 // Droplets only on the rim, where the larva never passes.
 const dew=new Kit(1)
 for(let j=0;j<86;j++){
  const x=-.409+.811*r(),s=j%2?1:-1
  const y=mid(x)+s*edge((x+.586)/1.12,s)*(.54+.294*r())
  const z=leafZ(x,y)
  const w=.00194+.0078*pow(r(),4)
  dew.bulb(x,y,z,w,w*.903,w*.64,0xe5ffe3,9,6)
 }
 group.add(dew.mesh(new T.MeshStandardMaterial({color:0xc4ffc9,roughness:.094,metalness:.071,transparent:true,opacity:.449,depthWrite:false}),'잎 가장자리의 이슬',false))
 return {group,nibbles:m.userData.nibbles.value}
}
