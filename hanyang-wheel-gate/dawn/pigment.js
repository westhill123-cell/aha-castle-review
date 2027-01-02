// Pigments for the stall, the bed and the magnifier. Hand-built UV frames,
// never screen space. Fade frequencies beyond Nyquist on narrow screens.
import * as T from '../lib/three.module.js'

const declarations=`
varying vec3 gMark;
uniform float gWet;
uniform float gSoil;
float gRandom(vec2 p){
 vec3 p3=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));
 p3+=dot(p3,p3.yzx+33.33);
 return fract((p3.x+p3.y)*p3.z);
}
float gNoise(vec2 p){
 vec2 i=floor(p);vec2 f=fract(p);
 f=f*f*(3.-2.*f);
 return mix(mix(gRandom(i),gRandom(i+vec2(1,0)),f.x),mix(gRandom(i+vec2(0,1)),gRandom(i+1.),f.x),f.y);
}
float gFilter(float fr){return 1.-smoothstep(.16,.52,fr);}
float gLane(float d,float width,float aa){
 return 1.-smoothstep(max(.0,width-aa),width+aa,abs(d));
}
`
const colours=`
float k=floor(.5+gMark.z);
vec2 p=gMark.xy,bw=fwidth(p);
float gu=p.x,gv=p.y,a=gu*6.2831853;
float sheen=.0,glow=.0,shine=.79,glint=.0;
vec3 tint=diffuseColor.rgb;
float cloud=gNoise(p*vec2(11.,5.))-.5;
float skin=gNoise(p*vec2(39.,27.))-.5;
float grit=gNoise(p*vec2(80.,64.))-.5;
float clear=gFilter(length(bw)*37.);
if(k==1.){
 // Lavender bloom over a glossy, indigo aubergine.
 float rays=sin(a*8.+1.3*cloud+gv*3.3)*gFilter(bw.x*8.);
 tint*=1.03+cloud*.17+skin*.092+rays*.056;
 tint+=vec3(.023,.007,.039)*smoothstep(.32,.93,gv);
 sheen=.842;shine=.284;glow=.015;
}else if(k==2.){
 // Irregular hair-root marks wrap around the white radish.
 vec2 q=vec2(gu*7.,gv*13.+sin(a*3.)*.218+.13*cloud);
 vec2 l=fract(q)-.5;float s=gRandom(floor(q));
 float dash=gLane(l.y+sin(7.*l.x)*.013,.049,bw.y*9.+.025)*(1.-smoothstep(.054,.34,abs(l.x)));
 tint=mix(tint,vec3(.34,.16,.044),.473*dash*step(.74,s)*gFilter(bw.y*10.)*(1.-smoothstep(.61,.78,gv)));
 tint*=1.+cloud*.096+skin*.056+grit*.036;
 sheen=.151;shine=.529;glow=.036;
}else if(k==3.){
 // Pale lanes running towards the cucumber flower and bands of little dots.
 float streak=pow(.5+.5*sin(a*9.+cloud*1.31),4.)*gFilter(bw.x*9.);
 float crinkle=sin(a*45.+skin*4.)*gFilter(bw.x*45.);
 tint*=.94+.183*cloud+.258*skin+.079*crinkle;
 tint+=vec3(.186,.238,.046)*streak*pow(1.-gv,1.9);
 vec2 q=vec2(gu*11.,gv*16.+.19*sin(5.*a));
 vec2 bump=fract(q)-.5;
 float lens=length(bump*vec2(1.,1.7));
 float dotStamp=(1.-smoothstep(.065,.221,lens))*gFilter(max(11.*bw.x,16.*bw.y));
 tint+=vec3(.304,.32,.099)*dotStamp*step(.41,gRandom(floor(q)));
 shine=.44;sheen=.208;
}else if(k==4.||k==5.||k==9.){
 float x=abs(gu-.5)*2.;
 float heart=1.-gv;
 float cap=k==4.?1.:0.;
 float axisWidth=(.019+.026*heart)+cap*(.013+.361*heart*heart+.056*heart);
 float axis=gLane(x,axisWidth,2.1*bw.x+.014+.013*cap);
 float ribs=gv*(5.+cap*1.4)-(x*x*.416+1.269*x)+.171*cloud+.129*sin(x*4.+gv*19.);
 float branch=gLane(fract(ribs)-.5,.026+heart*.047,.029+4.*bw.y);
 float taper=smoothstep(.04,.242,gv)*(1.-smoothstep(.491,1.,x));
 branch*=gFilter(bw.y*6.)*taper;
 float ripple=sin(6.2831853*ribs);
 float smallRibs=2.6*ribs-x*6.+.36*cloud;
 float twig=gLane(fract(smallRibs)-.5,.06,.031+6.*bw.y)*gFilter(bw.y*16.)*taper*x;
 float keyline=.133*(1.-smoothstep(.011,.107,heart))+.146*smoothstep(.872,1.,x);
 tint*=1.+.27*cloud+.165*skin-.069*ripple+.027*grit*clear;
 vec3 ivory=mix(vec3(.522,.738,.191),vec3(1.,.929,.674),cap);
 float pillow=cap*(1.-smoothstep(.093,.525+.185*axis,gv));
 tint=mix(tint,ivory,clamp(max(.86*pillow,(max(axis*.93,branch*.472+twig*.461))*(1.-.59*gv))+keyline,0.,1.));
 glow=.118;sheen=.082;
}else if(k==6.){
 tint*=1.+cloud*.27+skin*.193;
 glow=.06;
}else if(k==7.){
 // Broad over-under pattern in split bamboo. The weights on the corner
 // ellipses and the dark keylines help the open rim read at a distance.
 vec2 q=p*vec2(38.,5.);
 vec2 l=fract(q);
 float parity=mod(floor(q.x)+floor(q.y),2.);
 float across=gLane(l.y-.5,.413,.086+2.*bw.y);
 float up=gLane(l.x-.5,.366,.112+16.*bw.x);
 float face=mix(up,across,parity);
 vec2 strip=mix(l.xy,l.yx,parity);
 float fibers=sin(41.*strip.x+.636*skin)*.069*gFilter(mix(240.*bw.x,31.*bw.y,parity));
 float band=.48+.38*max(up,across)+.32*face+.15*sin(3.14159*strip.x)+fibers;
 float braid=gFilter(max(bw.x*29.,bw.y*4.));
 tint*=mix(.954,band,braid)*(.92+.1*cloud+.073*skin);
 shine=.646;
}else if(k==8.){
 float winding=gu*91.-gv*.95+.12*cloud;
 float node=gLane(fract(winding)-.5,.09,.08+27.*bw.x)*gFilter(85.*bw.x);
 tint*=1.+cloud*.124+skin*.103-.24*node;
 shine=.619;
}else if(k==10.){
 tint*=1.+.204*cloud+.184*skin+.13*clear*grit;
 shine=.886;
}else if(k==11.){
 float fibres=sin(gu*235.+cloud*5.+p.y*9.)*.049*gFilter(bw.x*35.);
 tint*=1.+cloud*.142+skin*.094+fibres;
 shine=.629;sheen=.082;
}else if(k==12.){
 tint*=1.+cloud*.066+skin*.036;shine=.478;sheen=.13;
}
if(gSoil>0.&&k>0.&&k<=5.){
 float bottom=k==4.?.31:k==5.?.0:k==2.?.681:.38;
  float mask=(1.-smoothstep(bottom-.231,bottom+.066,gv+cloud*.69+skin*.53+grit*.156))*gSoil;
  mask*=.775+.225*smoothstep(-.173,.08,grit+skin);
 tint=mix(tint,vec3(.184,.069,.022)*(.873+.58*cloud+.281*skin+.262*grit),mask);
 sheen*=1.-mask;
}
if(k>0.&&k<=6.){
 shine=mix(shine,.283,gWet*.76);
 sheen+=gWet*.214;
 glint=.152*gWet*(1.-smoothstep(.262,.59,skin*cloud*4.));
}
diffuseColor.rgb=tint;
`
const light=`
float edge=1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.);
vec3 reflected=reflect(-normalize(vViewPosition),normal);
float bright=clamp(dot(normalize(vec3(-.55,.582,.562)),reflected),0.,1.);
float sky=clamp(dot(normalize(vec3(.693,.43,.604)),reflected),0.,1.);
float glimmer=pow(bright,24.)*.297+pow(bright,128.)*.38;
vec3 brightSpot=vec3(1.,.918,.744)*glimmer+vec3(.493,.681,1.)*pow(sky,13.)*.214;
outgoingLight+=tint*.072+glow*vec3(.57,.518,.19)*(edge*edge+.18);
outgoingLight+=(brightSpot+vec3(.186,.246,.434)*(.34+.91*glint)*pow(edge,3.))*sheen;
`
export function marketPaint(polishable=false){
 const rubbed=polishable?Array.from({length:14},()=>new T.Vector4(0,-3,0,0)):null
 const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.77,metalness:0,side:T.DoubleSide})
 mat.name='서리 맞은 채소와 대바구니'
 mat.userData.wet={value:0};mat.userData.mud={value:0}
 if(rubbed)mat.userData.rubbed=rubbed
 mat.onBeforeCompile=s=>{
  s.uniforms.gWet=mat.userData.wet;s.uniforms.gSoil=mat.userData.mud
  s.vertexShader='attribute vec3 brush; varying vec3 gMark;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ngMark=brush;')
  s.fragmentShader=declarations+s.fragmentShader
   .replace('#include <color_fragment>','#include <color_fragment>\n'+colours)
   .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=shine;')
   .replace('#include <opaque_fragment>',light+'\n#include <opaque_fragment>')
  if(rubbed){
   s.uniforms.gFinger={value:rubbed}
   s.vertexShader='varying vec3 specimen;\n'+s.vertexShader.replace('gMark=brush;','gMark=brush;specimen=position;')
   s.fragmentShader='varying vec3 specimen;uniform vec4 gFinger[14];\n'+s.fragmentShader.replace('sheen*=1.-mask;',`
    float cleared=.0;
    for(int i=0;i<14;i++){
     vec4 dot0=gFinger[i];
     float grainR=dot0.w;
     float d0=distance(dot0.xyz,specimen);
     cleared=max(cleared,1.-smoothstep(grainR*.46,grainR+.001,d0+.011*skin));
    }
    // The global soil value also goes down during washing. Restore this
    // precise fingertip trace to the crop pigment only where contacted.
    tint=mix(tint,beforeSoil,cleared);
    sheen*=1.-mask*(1.-cleared);
    sheen+=cleared*.191;
    shine=mix(shine,.294,cleared*.913);
   `).replace('if(gSoil>0.','vec3 beforeSoil=tint;\nif(gSoil>0.')
  }
 }
 mat.customProgramCacheKey=()=>polishable?'garden.dawn.clean':'garden.dawn.1'
 return mat
}
