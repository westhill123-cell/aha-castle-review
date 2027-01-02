// Two beds of soil with displaced sides, small rocks, straw, a rake trail
// and a damp patch around each plant. This function also locates the feet.
import * as T from '../lib/three.module.js'
import {Kit,rng,TAU,ease,wash} from './atelier.js'
const {sin,cos,abs,max,min,pow}=Math
export const spacing=[.281,-.337]
export function soilHeight(x,z,bed=true){
 if(!bed)return -.023+.005*sin(3.1*x)*cos(5.4*z)
 const q=min(abs(z-spacing[0]),abs(z-spacing[1]))
 const mound=(1.-ease(.088,.318,q))*(1.-ease(.911,1.211,abs(x)))
 return .027+.189*mound+.012*sin(x*18.5+z*.577)*cos(z*18.1)+.007*sin(x*40.126+z*41.1)
}
const soil=`
varying vec3 clod;
uniform sampler2D cinder;
float crumb(vec2 q){
 return dot(texture2D(cinder,q).xyz-.5,vec3(.191,.416,.179));
}
`
function earth(source){
 const m=new T.MeshStandardMaterial({vertexColors:true,roughness:1,side:T.DoubleSide})
 m.name='보드라운 밭흙과 마당'
 const grain=source.getObjectByName('혜정교 물결').material.uniforms.grain
 m.onBeforeCompile=s=>{
  s.uniforms.cinder=grain
  s.vertexShader='varying vec3 clod;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nclod=position;')
  s.fragmentShader=soil+s.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   vec2 xy=clod.xz;
   float rain=crumb(xy*.721),sand=crumb(xy*1.859),rough=crumb(xy*3.7),fine=crumb(xy*8.06);
   float large=crumb(xy*.167);
   vec3 base=diffuseColor.rgb;
   if(clod.y>=-.001){
    float plant=min(min(abs(xy.x+.228),abs(xy.x-.242)),min(abs(abs(xy.x)-.635),abs(abs(xy.x)-.868)));
    vec2 q=vec2(plant,min(abs(.281-xy.y),abs(-.337-xy.y)));
    float root=1.-smoothstep(.083,.243,length(q)+rain*.147);
    float rake=sin(206.*xy.y+11.*rain+7.*sand);
    float band=smoothstep(.28,.62,clod.y+.37*sand);
    base*=vec3(1.003,.976,.942)*(.939+rain*.741+sand*.615+rough*.758+fine*.626+.046*rake);
    base=mix(base,vec3(.016,.004,.002),.857*root);
    base+=vec3(.073,.034,.017)*band;
   }else{
    float pebbles=smoothstep(.198,.362,rain+rough*.542+fine*.61);
    float stain=smoothstep(.115,.25,.631*large+.319*rain+.143*sand);
    float street=smoothstep(1.11,1.539,abs(xy.x)+rain*.477);
    float beds=max(abs(xy.x)*.82,abs(xy.y)*1.45);
    base=mix(base,vec3(.192,.118,.063),stain*.612);
    base*=.951+.318*rain+.247*sand+.321*rough+.151*fine+.321*large+.214*pebbles;
    base*=.476+.512*smoothstep(.962,1.214,beds);
    base*=1.-.381*smoothstep(1.84,2.411,-xy.y+large*.511);
    base*=.826+.179*street;
   }
   diffuseColor.rgb=max(vec3(.001),base);
  `)
 }
 m.customProgramCacheKey=()=>'mellow-soil'
 return m
}
export function earthworks(source,scene){
 const rand=rng(48275)
 const g=new Kit(1),rocks=new Kit(1)
 g.patch(10,9,0,(u,v)=>{
  const x=(u-.5)*20,z=(.32-v)*15.2
  return [x,soilHeight(x,z,false),z,0xd0a474,.887+rand()*.22]
 })
 g.patch(74,46,0,(u,v)=>{
  const x=(u-.5)*2.517,z=(.5-v)*1.541
  const h=soilHeight(x,z)-.19*(ease(.681,.761,abs(z))+ease(1.173,1.253,abs(x)))
  return [x,h,z,wash(0x83461e,0xb77444,.216+.443*rand()),.76+.31*ease(.06,.24,h)+.202*(rand()-.5)]
 })
 // Fragments remain separate from the heightfield to catch the light.
 for(let j=0;j<777;j++){
  const bed=j<578
  const x=bed?2.262*(rand()-.5):6.19*(rand()-.5)
  const z=bed?1.276*(rand()-.5):1.15-rand()*3.24
  const y=soilHeight(x,z,bed)
  if(j<130){
   const a=TAU*rand(),s=.052+.123*rand()
   rocks.at([x,y+.006,z],[0,a,.118*(rand()-.5)],1,()=>{
    rocks.patch(2,1,0,(u,v)=>[s*u,.004*sin(3.14*u),v*.007,0xd7a767])
   })
  }else{
   const d=bed?.004+.021*rand()**2:.018+.041*rand()**2
   const color=bed?wash(0x482716,0xb77042,rand()):wash(0xa68568,0xceb290,rand())
   rocks.bulb(x,y+.06*d,z,d*(.83+.381*rand()),d*(.45+.33*rand()),d,color,5,3)
  }
 }
 const bed=g.mesh(earth(source),'햇볕이 닿는 두 이랑',false)
 const lumps=rocks.mesh(new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.947}),'잔돌과 볏짚',true)
 scene.add(bed,lumps)
}
