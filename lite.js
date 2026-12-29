// "아주 가볍게" 화질: 약한 태블릿 그래픽 칩(P610의 Mali-G72 MP3 같은 것)을 위한 짧은 셰이더.
// 햇빛·간접광·안개는 꼭짓점에서 계산하고, 화소에서는 그림 1장 + 그림자 1번만 읽는다. 후처리 없이 화면에 바로 그린다.
export const ACES=`vec3 aces(vec3 c){const mat3 a=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777),o=mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602);c=a*c;c=(c*(c+.0245786)-.000090537)/(c*(.983729*c+.4329510)+.238081);return clamp(o*c,0.,1.);}
vec3 look(vec3 c){c=aces(c);float l=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(l),c,1.16);return clamp(mix(c*vec3(.95,.98,1.07),c*vec3(1.035,1.0,.955),smoothstep(.05,.6,l)),0.,1.);}`;
// 위 두 식(aces·look + 화면 색으로 바꾸기)을 한 번에 어림한 짧은 식. 진한 색에 무게를 둔 2만 가지에서 차이 평균 1.6/255, 100에 95는 5 아래. 화소 값이 약 1/4 줄어든다. 끄기 = ?off=tone
const TONE=`vec3 tone(vec3 c){c=sqrt(max(mat3(.6937,.0406,.0110,.1689,.9021,.0612,.0245,.0030,.9374)*c,0.));c=max(c*(2.2328*c+.2405)-.0361,0.)/(c*(2.3273*c-.5831)+1.);return clamp(mat3(1.2223,-.0829,-.0433,-.2191,1.0173,-.1173,-.0474,-.0128,1.0558)*c,0.,1.);}`;
const SRGB=`vec3 srgb(vec3 c){return max(1.055*pow(c,vec3(.41666))-.055,c*0.);}`;
// 하늘을 뺀 모든 물체의 재질. o = engine.js dress() 의 글자 옵션, K = {gm, sky, wind}
// 색 식까지 꼭짓점에서: 그늘일 때 색과 볕일 때 색을 꼭짓점에서 끝까지 계산해 두고, 화소에서는 그림자로 둘을 섞어 그림의 밝고 어두움만 곱한다. 잎과 풀은 그림자도 꼭짓점에서 읽는다
// K.vt = {a: 그림의 평균색(빛 세기), m: 그림을 평균으로 나누는 수, k: 무늬 세기}. 양면 천·말·그때그때 그리는 그림에는 쓰지 않는다. 화소 값이 반 아래로 준다. 끄기 = ?off=vt
export function liteShader(s,o,K){const V=K.vt,VS=V&&o.leaf;const ch=o.char,st=o.steed,gr=o.grass,ex=o.extra||'',thru=(ex.match(/vGi\*([\d.]+)\*\(1\.\+2\.5/)||[])[1],rim=(ex.match(/vGi\*r\*([\d.]+)/)||[])[1];
const bone=st||!ch?'bindMatrixInverse*(getBoneMatrix(skinIndex.x)*skinWeight.x+getBoneMatrix(skinIndex.y)*skinWeight.y+getBoneMatrix(skinIndex.z)*skinWeight.z+getBoneMatrix(skinIndex.w)*skinWeight.w)*bindMatrix':'bindMatrixInverse*(getBoneMatrix(skinIndex.x)*skinWeight.x+getBoneMatrix(skinIndex.y)*skinWeight.y)*bindMatrix';
s.vertexShader=`attribute vec4 gi;attribute vec4 tint;
uniform float time,uL,uDim;uniform vec3 uSun,uSC,diffuse,uMt,emissive,uFr,uFc;uniform mat4 uSM;uniform bool receiveShadow;
${V?`uniform float uE;varying vec4 v0${VS?'':',v1'};${VS?'':'varying vec3 vSh;'}vec3 vA;${VS?'uniform highp sampler2DShadow uShM;':''}
${TONE}
// 밝을수록 무늬가 옅어지는 것(색 식의 기울기)도 꼭짓점에서 어림한다
vec4 toneK(vec3 c){c=tone(c*uE);return vec4(c,${V.k}*max(1.02-.93*dot(c,vec3(.33)),0.));}
vec3 vS,vF${VS?',vSh':''};`:'varying vec3 vA,vS,vSh,vF;'}
#ifdef DOUBLE_SIDED
${V?'':'varying '}float vN;
#endif
#ifdef USE_MAP
uniform mat3 mapTransform;varying vec2 vMapUv;
#endif
${st?'varying vec2 vFab;varying float vK;':''}
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
${K.wind}${gr?'attribute vec4 iA;attribute vec2 iB;attribute vec4 iG;':''}
void main(){
${gr?`float cs=cos(iB.x),sn=sin(iB.x);vec3 transformed=position;transformed.xz=mat2(cs,sn,-sn,cs)*transformed.xz;transformed*=iA.w;transformed+=iA.xyz;float hh=position.y;transformed+=wind(transformed,hh*2.2,time);
vec3 G=iG.rgb*iG.rgb*${K.gm};vec3 objectNormal=normalize(vec3(0.,1.,0.)+.25*normal);
vec3 g0=vec3(.085,.135,.025),g1=vec3(.36,.47,.10)+.10*vec3(sin(iA.x*.7+iA.z*.4),.35*sin(iA.z*.9),0.);if(iB.y>.5)transformed.y+=hh*.12;
vec3 C=mix(g0,g1,pow(clamp(uv.y,0.,1.),1.2));
if(uv.x>1.5){if(iB.y<.5)transformed=iA.xyz;C=uv.x>2.5?vec3(.95,.62,.08):(iB.y<1.5?vec3(1.0,.96,.88):iB.y<2.5?vec3(.95,.30,.24):vec3(.42,.46,.95));}`:
`vec3 transformed=position,objectNormal=normal;vec3 G=max(gi.rgb*gi.rgb*${K.gm}*uL,vec3(1.,.93,.84)*uDim),C=tint.rgb*tint.rgb*1.6;
${o.sway?`transformed+=wind(position,${o.sway}*tint.a,time);`:''}`}
C*=diffuse;
#ifdef USE_SKINNING
mat4 sk=${bone};transformed=(sk*vec4(transformed,1.)).xyz;objectNormal=(sk*vec4(objectNormal,0.)).xyz;
#endif
#ifdef USE_INSTANCING
mat4 wm=modelMatrix*instanceMatrix;
#else
mat4 wm=modelMatrix;
#endif
vec3 wp=(wm*vec4(transformed,1.)).xyz,wn=normalize(mat3(wm)*objectNormal);
#include <project_vertex>
#include <clipping_planes_vertex>
#ifdef USE_MAP
vMapUv=(mapTransform*vec3(MAP_UV,1.)).xy;
#endif
vec3 dv=wp-cameraPosition;float dz=length(dv);vec3 vd=dv/max(dz,.01);float sd=max(dot(vd,uSun),0.);
float fa=(1.-exp(-pow(max(dz-14.,0.)*.0088,1.25)))*.82;vF=mix(vec3(.60,.74,.88),vec3(1.05,.88,.62),.25+.55*pow(sd,5.))*.98*fa;
float nl=dot(wn,uSun),gl=dot(G,vec3(.33)),k=${ch?'floor(tint.a*255./36.+.5)':'0.'};vec3 E=vec3(0.),D=C;
${thru?`E+=C*G*${thru}*(1.+2.5*sd*sd)*vec3(1.05,1.1,.55)+C*vec3(1.,.86,.45)*(.20+.45*sd*sd)*smoothstep(0.,.35,gl);`:''}
${rim?`${ch?'if(k<.5)':''}{float r=1.-max(dot(wn,-vd),0.);E+=C*G*r*r*r*${rim};}`:''}
${ch?'if(k<.5)E+=C*(G*vec3(.42,.20,.12)+vec3(.10,.035,.012)*smoothstep(.1,.6,gl));':''}
float mt=uMt.x${ch?'+step(2.5,k)*step(k,4.5)*.72':''};
if(mt>.01){vec3 rf=reflect(vd,wn);float u=rf.y;vec3 ev=mix(vec3(.42,.34,.22),${K.sky}*mix(vec3(.74,.80,.82),vec3(.20,.42,.72),clamp(u*1.5,0.,1.)),smoothstep(-.3,.3,u));
E+=C*mt*(ev*${ch?'(k>.5?1.5:uMt.y)':'uMt.y'}*smoothstep(.02,.55,gl)+uSC*pow(max(dot(rf,uSun),0.),22.)*1.6);D*=1.-mt;}
${gr?'':'vec3 fd=uFr-wp;float f2=dot(fd,fd);if(f2<17.6){float f4=1.-f2*f2/311.,fl=max(sqrt(f2),.05);E+=D*uFc*(max(dot(wn,fd),0.)/fl*pow(fl,-1.5)*f4*f4);}'}   // 화덕 불빛(닿는 거리 4.2m)
vA=(D*G+E+emissive)*(1.-fa);vS=D*uSC*(1.-fa);
${ch&&!st?'if(k>5.5){vA=vec3(1.5);vS=vec3(0.);}':''}
${st?'vFab=uv;vK=k;if(k>5.5){vA=G*(1.-fa);vS=uSC*(1.-fa);}':''}
#ifdef DOUBLE_SIDED
vN=nl;
#else
vS*=max(nl,0.);
#endif
#ifdef DOUBLE_SIDED
vec4 q=uSM*vec4(wp+wn*(nl<0.?-.04:.04),1.);
#else
vec4 q=uSM*vec4(wp+wn*.04,1.);
#endif
vSh=receiveShadow&&max(abs(q.x-.5),abs(q.y-.5))<.495?vec3(q.xy,q.z-.0004):vec3(.5,.5,-1.);
${V?`vec3 av=vec3(${V.a.map(x=>x.toFixed(4))});${VS?'v0=toneK(av*(vA+vS*max(vN,0.)*texture(uShM,vSh))+vF);':'vec3 lo=av*vA+vF;v0=toneK(lo);v1=toneK(lo+av*vS);'}`:''}
}`;
s.fragmentShader=V?`#include <clipping_planes_pars_fragment>
precision mediump float;uniform float opacity;varying vec4 v0;${VS?'':'varying vec4 v1;varying highp vec3 vSh;uniform highp sampler2DShadow uShM;'}
#ifdef USE_MAP
uniform sampler2D map;varying highp vec2 vMapUv;
#endif
#ifdef USE_ALPHATEST
uniform float alphaTest;
#endif
void main(){
#include <clipping_planes_fragment>
float a=opacity;vec4 c=${VS?'v0':'mix(v0,v1,texture(uShM,vSh))'};
#ifdef USE_MAP
vec4 t=texture2D(map,vMapUv);a*=t.a;
#ifdef USE_ALPHATEST
if(a<alphaTest)discard;
#endif
c.rgb*=1.+c.a*(t.rgb*vec3(${V.m.map(x=>x.toFixed(4))})-1.);
#endif
#ifdef OPAQUE
a=1.;
#endif
gl_FragColor=vec4(c.rgb,a);
}`:`#include <clipping_planes_pars_fragment>
precision mediump float;
uniform float opacity,uE;uniform highp sampler2DShadow uShM;
varying vec3 vA,vS,vF;varying highp vec3 vSh;
#ifdef DOUBLE_SIDED
varying float vN;
#endif
#ifdef USE_MAP
uniform sampler2D map;varying highp vec2 vMapUv;
#endif
#ifdef USE_ALPHATEST
uniform float alphaTest;
#endif
${st?'varying highp vec2 vFab;varying highp float vK;uniform highp float uB;uniform highp vec3 uEl;':''}
${K.tone?TONE:ACES+SRGB+'vec3 tone(vec3 c){return srgb(look(c));}'}
void main(){
#include <clipping_planes_fragment>
vec4 diffuseColor=vec4(1.,1.,1.,opacity);
#ifdef USE_MAP
diffuseColor*=texture2D(map,vMapUv);
#endif
#ifdef USE_ALPHATEST
if(diffuseColor.a<alphaTest)discard;diffuseColor.a=1.;
#endif
${o.col||''}
vec3 S=vS;
#ifdef DOUBLE_SIDED
S*=max(${o.leaf?'vN':'gl_FrontFacing?vN:-vN'},0.);
#endif
vec3 c=diffuseColor.rgb*(vA+S*texture(uShM,vSh));
${st?'if(vK>6.5)c=c*mix(.7,.74,eyL)+eyC*.8+eyG;':''}
#ifdef OPAQUE
diffuseColor.a=1.;
#endif
gl_FragColor=vec4(tone((c+vF)*uE),diffuseColor.a);
}`}
// 물: 흔들리는 하늘 비침 + 햇빛 반짝임. 그림 1장
export function liteWater(s,K){s.vertexShader=`attribute vec4 gi;attribute vec4 tint;uniform mat3 normalMapTransform;varying vec2 vU;varying vec3 vW,vC;
void main(){vec3 transformed=position;vU=(normalMapTransform*vec3(uv,1.)).xy;vW=(modelMatrix*vec4(position,1.)).xyz;vC=tint.rgb*tint.rgb*1.6*gi.rgb*gi.rgb*${K.gm};
#include <project_vertex>
}`;
s.fragmentShader=`precision mediump float;uniform float opacity,uE;uniform vec3 uSun,uSC;uniform sampler2D normalMap;varying highp vec2 vU;varying highp vec3 vW;varying vec3 vC;
${K.tone?TONE:ACES+SRGB+'vec3 tone(vec3 c){return srgb(look(c));}'}
void main(){vec2 n=(texture2D(normalMap,vU).xy-.5)*.32;highp vec3 dv=vW-cameraPosition;highp float dz=length(dv);vec3 d=dv/dz,N=normalize(vec3(n.x,1.,n.y)),r=reflect(d,N);float f=.04+.96*pow(1.-max(dot(-d,N),0.),5.);
vec3 c=vC+${K.sky}*mix(vec3(.74,.80,.82),vec3(.30,.50,.76),clamp(r.y*1.6,0.,1.))*f*1.05+uSC*pow(max(dot(r,uSun),0.),180.)*1.5;
float fa=(1.-exp(-pow(max(dz-14.,0.)*.0088,1.25)))*.82;c=mix(c,vec3(.71,.77,.80),fa);
gl_FragColor=vec4(tone(c*uE),opacity);}`}
// 하늘: 시작할 때 구름까지 한 장에 그려 두고(위에서 내려다본 둥근 그림) 그 그림만 붙인다
export const DOME={vs:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*vec4(mat3(modelViewMatrix)*position,1.);gl_Position.z=gl_Position.w*.99999;}',
fs:'precision mediump float;varying highp vec3 d;uniform sampler2D t;uniform float f;void main(){highp vec3 v=normalize(d);highp vec2 p=v.xz/(1.+max(v.y,-.05))*.45;gl_FragColor=vec4(texture2D(t,p+.5).rgb*f,1.);}'};
export const bakeSky=f=>f.replace('varying vec3 d;','varying vec2 v;').replace('void main(){vec3 v=normalize(d);',ACES+SRGB+'uniform float uE;void main(){vec2 q=(v-.5)/.45;float r2=dot(q,q);vec3 d=vec3(2.*q.x,1.-r2,2.*q.y)/(1.+r2);vec3 v=normalize(d);').replace('gl_FragColor=vec4(c,1.);','gl_FragColor=vec4(srgb(look(c*uE)),1.);');
