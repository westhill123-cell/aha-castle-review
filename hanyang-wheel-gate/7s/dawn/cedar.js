// Hand-hewn Hanyang. All lengths are metres, colors enter Three in sRGB.
// Keep per-piece brush coordinates on the same shared mesh as the geometry.
import * as T from '../lib/three.module.js'

const {min}=Math
export const W={cedar:1,iron:2,gilt:3,granite:4,tile:5,hanji:6,jade:7,coral:8,plaster:9,lantern:10}
export function facet(g,kind,pts,c,light=1){
 return g.patch(1,1,kind,(u,v)=>{
  const p=pts[v?(u?2:3):u]
  return [p[0],p[1],p[2],c,(p[3]??1)*light]
 })
}
export function block(g,x,y,z,w,h,d,c,kind=0,b=.0,open=false){
 const left=x-w*.5,right=x+w*.5,low=y-h*.5,up=y+h*.5
 b=min(b,.26*w,.26*h,d*.75)
 const front=z+d*.5,back=z-d*.5,rim=front-b
 const a=[left,low,rim,.761],p=[right,low,rim,.761],q=[right,up,rim],s=[left,up,rim]
 const o=[left,low,back,.692],m=[right,low,back,.692],n=[right,up,back,.932],v=[left,up,back,.932]
 if(b>0){
  const A=[left+b,low+b,front,.856],B=[right-b,low+b,front,.856],C=[right-b,up-b,front],D=[left+b,up-b,front]
  facet(g,kind,[A,B,C,D],c)
  facet(g,0,[a,p,B,A],c,.581);facet(g,0,[p,q,C,B],c,.91)
  facet(g,0,[q,s,D,C],c,1.133);facet(g,0,[s,a,A,D],c,.976)
 }else facet(g,kind,[a,p,q,s],c)
 facet(g,0,[m,p,a,o],c,.854);facet(g,kind,[o,a,s,v],c)
 facet(g,kind,[p,m,n,q],c);facet(g,kind,[s,q,n,v],c,1.03)
 if(!open)facet(g,kind,[m,o,v,n],c)
}
// A subtly rounded beam. Use a continuous surface for the pillars rather than
// a prism with bright horizontal tearing between segments.
export function post(g,x,y,z,r,h,c,kind=1,n=11){
 return g.lathe(n,5,kind,(v,j)=>[
   r*[.831,.983,1,.964,.93,.82][j],
   y+h*[0,.027,.31,.77,.975,1][j],
   c,[.586,.78,1.0,1,.877,.573][j],x,z])
}

const declarations=`
varying vec3 beamPosition,handInk;
uniform sampler2D bast;
`
const surfaces=`
vec3 timber=diffuseColor.rgb;
vec2 uv=handInk.xy;
float medium=floor(.5+handInk.z);
vec3 ray=beamPosition;
vec2 h=vec2(ray.x+ray.z,ray.y);
if(medium==4.||medium==5.)h=vec2(ray.x+.724*ray.z,ray.y+.646*ray.z);
vec3 cloud=texture2D(bast,vec2(h.x+h.y*.198,h.y)*.291).rgb-.5;
float rim=min(min(uv.x,1.-uv.x),min(uv.y,1.-uv.y));
float border=1.-smoothstep(.0,.071,rim);
vec3 ash=texture2D(bast,h*vec2(.519,.412)+ray.zy*.035).rgb-.5;
float soft=.84,polish=0.,lacquer=.0,metal=.0;
if(medium==1.||medium==7.||medium==8.){
 vec2 grainPos=vec2(h.x+.027*cloud.x+.014*cloud.y,h.y);
 vec3 growth=texture2D(bast,grainPos*vec2(1.64,.191)).rgb-.5;
 float line=grainPos.x+.017*growth.y;
 float curl=sin(line*273.71+growth.r*4.+.85*cloud.b);
 float ff=1.-smoothstep(.002,.011,fwidth(line));
 timber*=1.+cloud.x*.262+growth.r*.254+growth.g*.199-.137*pow(max(0.,curl),7.)*ff;
 timber*=.968-.092*border;
 soft=.68;
 if(medium==7.||medium==8.){
  timber*=1.+growth.g*.094;
  lacquer=.124;soft=.526;
 }
}else if(medium==2.||medium==3.){
 timber*=.965+.113*cloud.r+.22*ash.g+.171*ash.b;
 if(medium==2.){
  timber+=vec3(.084,.032,.014)*smoothstep(.091,.301,cloud.b+ash.g);
  metal=.254;polish=.24;soft=.618;
 }else{metal=.397;polish=.648;soft=.357;}
}else if(medium==4.||medium==5.){
 vec2 slab=vec2(ray.x+ray.z*.537,ray.y+ray.z*.47);
 vec3 quartz=texture2D(bast,slab*1.52).rgb-.5;
 vec3 mica=texture2D(bast,slab*4.116).rgb-.5;
 float rocks=dot(ash,vec3(.122,.165,.118))+dot(quartz,vec3(.23,.199,.217))+.126*mica.r;
 float chip=max(.0,.78*cloud.z+ash.x*.841+quartz.x*.612);
 float streaks=texture2D(bast,slab*vec2(.594,.078)).y;
 float garden=(1.-smoothstep(.041,.37,ray.y+cloud.g*.317+ash.b*.16))*smoothstep(.018,.157,ray.y);
 float moss=smoothstep(.07,.417,streaks-.29+.417*cloud.x+.34*ash.y)*garden;
 timber*=vec3(1.076,1.02,.979)*(.987+rocks+.214*cloud.b);
 timber*=1.-.12*border-.177*smoothstep(.15,.46,chip);
 timber*=1.-.421*garden;
 timber=mix(timber,vec3(.116,.152,.048)*(.873+rocks*1.44),moss*.732);
 if(medium==5.){polish=.06;soft=.61;}
 if(ray.y<.021&&abs(ray.z+11.90)<3.03){
  float verge=smoothstep(.84,1.94,abs(ray.x));
  timber*=vec3(.958,.972,1.032)*(.92-.4*verge);
  timber*=1.-.34*(1.-smoothstep(.0,.26,abs(abs(ray.x)-1.59)))*smoothstep(-11.94,-11.49,ray.z);
  timber*=.76+.233*smoothstep(.9,2.86,abs(ray.z+11.9));
 }
}else if(medium==6.||medium==9.){
 vec3 straw=texture2D(bast,h*vec2(.491,1.273)).rgb-.5;
 timber*=1.+.09*cloud.b+.142*ash.x+.168*straw.g;
 timber*=1.-border*.117;
}else if(medium==11.){
 float skew=.112*cloud.r+.011*ash.g+.048*sin(.67*h.y);
 vec3 wood=texture2D(bast,vec2(h.x+skew,h.y)*vec2(1.38,.137)).rgb-.5;
 float side=sin((h.x+skew)*111.+wood.r*11.);
 float damp=1.-smoothstep(.011,.614,ray.y-.393*wood.x-.32*cloud.r);
 float detail=1.-smoothstep(.0031,.0162,fwidth(h.x));
 float plates=1.-(.25*abs(side)*detail+.24)*(.5+.44*wood.g-.27*cloud.g);
 timber=(timber+vec3(.012,.017,.009))*(1.11+.312*cloud.r+.465*wood.r+.37*wood.b)*plates;
 timber=mix(timber,vec3(.094,.108,.021),smoothstep(.14,.578,wood.g+.39*ash.b)*damp);
 timber*=1.-.311*damp;
}else if(medium==10.){
 float rib=sin(uv.x*62.83185);
 timber*=1.+.132*rib;
 lacquer=.161;soft=.55;
}
diffuseColor.rgb=max(vec3(.001),timber);
`
const light=`
vec3 f=normalize(vViewPosition);
float edge=pow(1.-clamp(dot(f,normal),0.,1.),2.);
vec3 reflec=reflect(-f,normal);
float shine=max(0.,dot(reflec,normalize(vec3(.57,.76,.43))));
float lower=1.-smoothstep(.0,.35,ray.y);
vec3 lightPill=vec3(.78,.945,1.036)*pow(shine,24.)*.619;
lightPill+=vec3(.532,.416,.247)*(edge*.45+.136*pow(shine,5.));
float occlusion=1.-.146*lower;
vec3 accent=(edge*.486+.21)*lacquer*vec3(1.,.852,.676);
if(medium==6.)accent+=timber*.307;
if(medium==10.)accent+=timber*(.558+.247*(1.-edge));
outgoingLight=occlusion*(outgoingLight+timber*.103+accent+lightPill*polish);
`
export function joinery(scene){
 const m=new T.MeshStandardMaterial({vertexColors:true,roughness:.896,side:T.DoubleSide})
 const grain=scene.getObjectByName('혜정교 물결').material.uniforms.grain
 m.name='나뭇결과 벼린 쇠'
 m.customProgramCacheKey=()=>'Hanyang.dawn.beams.1'
 m.onBeforeCompile=s=>{
  s.uniforms.bast=grain
  s.vertexShader='attribute vec3 brush; varying vec3 beamPosition,handInk;\n'+s.vertexShader
   .replace('#include <begin_vertex>','#include <begin_vertex>\nbeamPosition=(modelMatrix*vec4(position,1.)).xyz; handInk=brush;')
  s.fragmentShader=declarations+s.fragmentShader
   .replace('#include <color_fragment>','#include <color_fragment>\n'+surfaces)
   .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=soft;')
   .replace('#include <metalnessmap_fragment>','#include <metalnessmap_fragment>\nmetalnessFactor=metal;')
   .replace('#include <opaque_fragment>',light+'\n#include <opaque_fragment>')
 }
 return m
}
