// 그림 엔진: 불러오기, 하늘, 재질, 풀, 그림자, 후처리
import * as T from '../lib/three.module.js';import {ACES,DOME,bakeSky,liteShader,liteWater} from '../lite.js';
export {T};
import {walking,wallIndices} from './walls.js';
export const qs=new URLSearchParams(location.search);
// 화질: 높음 / 가벼움. 처음에는 기기를 보고 고르고, 느리면 한 단계 내린다
// 설정에서 고른 값(look)이 먼저, 그다음 이 기기에서 재어 둔 값(auto). 예전 판의 '가볍게'(low)는 그때 가장 가벼운 것이라는 뜻이었으므로 '아름답게'만 이어받는다
const kept=k=>{try{return localStorage.getItem('aha_castle_'+k)}catch{return null}},saved=kept('look')||(kept('quality')==='high'?'high':null);
// 갤럭시 휴대폰은 터치만 되는데도 any-pointer:fine(마우스 있음)이라고 답해 높은 화질로 켜졌다(12-28 실제 기기). 그래서 손가락이 으뜸이면 낮은 화질로 연다
const weak=(navigator.deviceMemory||8)<=4||matchMedia('(pointer:coarse)').matches||/Android|iPhone|iPad|iPod/.test(navigator.userAgent)||(/Macintosh/.test(navigator.userAgent)&&navigator.maxTouchPoints>1);
// 오래되거나 값싼 그림 칩은 처음부터 아주 가볍게 연다(P610 = Mali-G72, T583 = Mali-T830)
const chip=()=>{try{const g=document.createElement('canvas').getContext('webgl'),x=g.getExtension('WEBGL_debug_renderer_info'),s=String(g.getParameter(x?x.UNMASKED_RENDERER_WEBGL:g.RENDERER));g.getExtension('WEBGL_lose_context')?.loseContext();return s}catch{return ''}};
const old=s=>/Mali-(T\d+|4\d\d|G31|G51|G52|G57|G71|G72)(?!\d)|Adreno[^\d]{0,8}([345]\d\d|6[01]\d)(?!\d)|PowerVR|VideoCore|SwiftShader/i.test(s);
export const picked=!!(qs.get('q')||saved),Qname=qs.get('q')||saved||kept('auto')||(weak?old(qs.get('chip')||chip())?'lite':'low':'high');
// lite = 아주 가볍게(lite.js): 후처리 없이 화면에 바로 그린다
export const LT=Qname==='lite',OS=qs.has('oldsh'),OFF=new Set((qs.get('off')||'').split(',')),on=k=>LT&&!OFF.has(k);   // oldsh = 그림자를 예전 크기로(견줄 때만)
export const Q=LT?{msaa:0,far:2.6,dpr:1.5,max:1e6,shadow:OS?1536:1024,every:12,grass:.2,aniso:2,half:true}:Qname==='high'?{msaa:4,far:1,dpr:1.5,max:9e6,shadow:4096,every:2,grass:1,aniso:8}:{msaa:2,far:1.4,dpr:1.5,max:1.4e6,shadow:2048,every:4,grass:.45,aniso:2,half:true};
// 못 켠 까닭을 갈라 둔다: no3d = 3D를 켤 수 없음, file = 파일을 못 받음. 안내 문구는 index.html이 고른다
const because=(why,e)=>{const x=e instanceof Error?e:Error(String(e));x.why=why;window.__why=x;return x};
// 망이 잠깐 끊기면 0.5초, 1초, 2초 쉬고 다시 받는다
export const get=async(u,f)=>{for(let i=0;;i++)try{const r=await fetch(u);if(!r.ok)throw Error(u+' '+r.status);return await f(r)}catch(e){if(i>2)throw because('file',e);await new Promise(k=>setTimeout(k,500*2**i))}};
export const cv=document.getElementById('c'),R=(()=>{let g=null;const c=document.createElement('canvas');
 try{g=c.getContext('webgl2')||c.getContext('webgl')}catch(e){throw because('no3d',e)}
 if(!g)throw because('no3d',Error('이 브라우저는 webgl2도 webgl도 내주지 않음'));
 try{g.getExtension('WEBGL_lose_context')?.loseContext()}catch{}
 try{return new T.WebGLRenderer({canvas:cv,antialias:false,powerPreference:'high-performance',...(LT?{context:cv.getContext('webgl2',{alpha:false,depth:true,stencil:false,antialias:!qs.has('noaa'),powerPreference:'high-performance'})||undefined}:{})})}catch(e){throw because('no3d',e)}})();
// 태블릿이 그래픽 메모리를 거둬 가면 다시 연다(진행은 저장돼 있다). 30초 안에 되풀이하지 않는다
let lost=false;cv.addEventListener('webglcontextlost',()=>{if(lost)return;lost=true;const K='aha_castle_lost',go=()=>{if(document.hidden){document.addEventListener('visibilitychange',go,{once:true});return}let t=0;try{t=+sessionStorage.getItem(K)||0}catch{}setTimeout(()=>{try{sessionStorage.setItem(K,Date.now())}catch{}location.reload()},800+Math.max(0,t+3e4-Date.now()))};go()});
R.shadowMap.enabled=true;R.shadowMap.type=LT?T.BasicShadowMap:T.PCFSoftShadowMap;R.shadowMap.autoUpdate=false;R.toneMapping=T.NoToneMapping;if(LT){T.ShaderChunk.tonemapping_pars_fragment=T.ShaderChunk.tonemapping_pars_fragment.replace('vec3 CustomToneMapping( vec3 color ) { return color; }',ACES+'\nvec3 CustomToneMapping(vec3 c){return look(c*toneMappingExposure);}');R.toneMapping=T.CustomToneMapping}R.info.autoReset=false;R.localClippingEnabled=true;
// 셰이더마다 잘 됐는지 묻고 기다리는 검사는 이 PC에서 시험할 때만 한다
// 로컬 시험용 HTTP에서만 그래픽 오류를 확인한다.
R.debug.checkShaderErrors=location.protocol==='http:'&&window.isSecureContext&&!qs.has('nocheck');
export const scene=new T.Scene(),cam=new T.PerspectiveCamera(58,1.6,.08,420),time={value:0};const L0=new T.TextureLoader(),TX={n:0,end:0},L={load(u,f){TX.n++;const fin=()=>TX.end++;const t=L0.load(u,()=>{f&&f(t);fin()},undefined,()=>again(0)),again=i=>{if(i>2){console.error('그림 못 불러옴',u);return fin()}setTimeout(()=>new T.ImageLoader().load(u,m=>{t.image=m;t.needsUpdate=true;f&&f(t);fin()},undefined,()=>again(i+1)),500*2**i)};return t}};
// ---- 불러오기
const bar=f=>{const b=document.getElementById('bar');if(b)b.style.width=Math.round(f*100)+'%'};
const raw=()=>get('scene.bin',async r=>{const len=+r.headers.get('content-length')||1.05e7;let n=0;const c=new TransformStream({transform(k,o){n+=k.byteLength;bar(.85*Math.min(1,n/len));o.enqueue(k)}});return new Uint8Array(await new Response(r.body.pipeThrough(c).pipeThrough(new DecompressionStream('gzip'))).arrayBuffer())});
// 먼 벽·지붕·땅을 덜 촘촘하게 그리는 순서표(lab/far.mjs). 못 받거나 짝이 안 맞으면 모두 촘촘하게 그린다
const farP=qs.has('nofar')?null:Promise.all([get(LT?'lite.json':'far.json',r=>r.json()),get(LT?'lite.bin':'far.bin',async r=>new Uint8Array(await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()))]).catch(e=>{console.warn('가벼운 모양을 못 받음',e);window.__why=undefined;return null});
export const M=await get('scene.json',r=>r.json()),buf=await raw();const FAR=await farP,LO=FAR&&FAR[0].raw===M.raw?FAR[0]:null;export const light=!!LO;
// 아주 가볍게: 자리(4m 칸)마다 무엇이 보이는지 미리 재 둔 표(lab/pvs.py)로, 벽에 가린 묶음·사람·소품을 그리지 않는다. 끄기 = ?nopvs=1
const PV=LT&&LO?.see&&!qs.has('nopvs')?LO:null,PW=PV?PV.words[0]+PV.words[1]:0,PB=PV&&new Uint32Array(FAR[1].slice(PV.see[0],PV.see[0]+PV.see[1]).buffer);let VB=null,VC=-1;
const room=(x,y,z)=>{const g=PV.grid,a=Math.floor((x-g.x0)/g.c),e=Math.floor((z-g.z0)/g.c);if(a<0||e<0||a>=g.nx||e>=g.nz||y<g.y[0]||y>=g.y[4])return -1;let k=3;while(y<g.y[k])k--;return(k*g.nz+e)*g.nx+a};
const spot=p=>{const g=PV?room(p.x,p.y,p.z):-1;VC=g;VB=g>=0&&PV.cells[g]==='1'?PB.subarray(g*PW,g*PW+PW):null};
export const hid=(x,y,z,r)=>{if(!VB||r>12)return false;const g=PV.grid,a0=Math.floor((x-r-g.x0)/g.c),a1=Math.floor((x+r-g.x0)/g.c),e0=Math.floor((z-r-g.z0)/g.c),e1=Math.floor((z+r-g.z0)/g.c);if(a0<0||e0<0||a1>=g.nx||e1>=g.nz||y+r>=g.y[4])return false;for(let k=0;k<4;k++)if(y+r>=g.y[k]&&y-r<g.y[k+1])for(let e=e0;e<=e1;e++)for(let a=a0;a<=a1;a++){const i=(k*g.nz+e)*g.nx+a;if(VB[PV.words[0]+(i>>5)]>>>(i&31)&1)return false}return true};
function farI([o,n]){const b=FAR[1],I=new Uint32Array(n);let v=0;for(let i=0;i<n;i++){const z=b[o+i]|(b[o+n+i]<<8)|(b[o+2*n+i]<<16)|(b[o+3*n+i]<<24);v+=(z>>>1)^-(z&1);I[i]=v}return I}
function dec(o,n,c,k){const a=k===1?new Uint8Array(n*c):new Uint16Array(n*c);for(let j=0;j<c;j++){let v=0;const p=o+j*k*n;if(k===1)for(let i=0;i<n;i++)a[i*c+j]=v=(v+buf[p+i])&255;else for(let i=0;i<n;i++)a[i*c+j]=v=(v+buf[p+i]+(buf[p+n+i]<<8))&65535}return a}
function pad(a,n,c,A=Uint8Array,fill=255){const b=new A(n*4);for(let i=0;i<n;i++){for(let j=0;j<c;j++)b[i*4+j]=a[i*c+j];if(c<4)b[i*4+3]=fill}return b}
// 같은 그림은 그래픽 메모리에 한 번만 올린다. 가벼운 모드는 절반 크기를 쓴다
const FT=qs.has('ft')?new RegExp(qs.get('ft')):/^$/,TC={};const tex=(f,rep=1,srgb=false)=>{const u=Q.half&&!/^emblem|^leaf|_l\./.test(f)?f.replace('.webp','_s.webp'):f;let c=TC[u];if(!c){c=TC[u]={l:[],ok:0};c.t=L.load('tex/'+u,()=>{c.ok=1;c.l.forEach(k=>k.needsUpdate=true)})}const t=c.t.clone();c.l.push(t);if(c.ok)t.needsUpdate=true;t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.setScalar(rep);t.anisotropy=on('flt')?1:Q.aniso;if(on('flt')&&!FT.test(f))t.minFilter=T.LinearMipmapNearestFilter;if(srgb)t.colorSpace=T.SRGBColorSpace;return t};   // lite 는 그림을 값싸게 거른다(끄기 = ?off=flt)
export const sunDir=new T.Vector3(...M.sun).normalize(),sunCol=new T.Color(...M.sunColor);
// ---- 하늘: 굽기에 쓴 색과 같은 기울기 + 구름
const SKYF=`vec3 skyBase(float h){vec3 a=vec3(.74,.80,.82),b=vec3(.36,.56,.80),c=vec3(.13,.31,.66);h=max(h,0.);return ${M.sky.toFixed(3)}*(h<.22?mix(a,b,h/.22):mix(b,c,clamp((h-.22)/.53,0.,1.)));}`;
const skyMat=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{sun:{value:sunDir},time,env:{value:0}},vertexShader:`varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*vec4(mat3(modelViewMatrix)*position,1.);gl_Position.z=gl_Position.w*.99999;}`,
fragmentShader:`varying vec3 d;uniform vec3 sun;uniform float time,env;${SKYF}
float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+1.),f.x),f.y);}
float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<6;i++){s+=a*n2(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}
void main(){vec3 v=normalize(d);vec3 c=mix(vec3(.62,.84,1.02),mix(vec3(.20,.50,.98),vec3(.07,.27,.74),smoothstep(.25,.8,v.y)),smoothstep(-.02,.34,v.y))*1.08;if(env>.5)c=skyBase(v.y);float s=max(dot(v,sun),0.);c+=vec3(1.,.8,.5)*(.25*pow(s,8.)+.9*pow(s,90.));
if(v.y>.0){vec2 p=v.xz/(v.y+.30)*2.5+vec2(5.3+time*.004,2.2);float w=fb(p*.8),m=fb(p+vec2(w*1.1,w*.6)),k=smoothstep(.49,.60,m)*smoothstep(.0,.10,v.y);
float lit=clamp((m-fb(p+vec2(w*1.1,w*.6)+normalize(sun.xz)*.16))*3.2+.62,0.,1.);vec3 cl=mix(vec3(.74,.82,.96),vec3(1.75,1.68,1.56),lit);c=mix(c,cl,k*.93);}
if(env>.5&&v.y<0.)c=vec3(.42,.34,.22);gl_FragColor=vec4(c,1.);}`});
const uE={value:1.2},sky=new T.Mesh(new T.SphereGeometry(1,48,32),skyMat);sky.frustumCulled=false;sky.renderOrder=8; // 하늘은 맨 뒤에: 성에 가려진 곳은 칠하지 않는다
if(LT){const t=new T.WebGLRenderTarget(2048,2048,{depthBuffer:false}),m=new T.ShaderMaterial({uniforms:{...skyMat.uniforms,uE},vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:bakeSky(skyMat.fragmentShader),depthTest:false,depthWrite:false}),q=new T.Mesh(new T.PlaneGeometry(2,2),m),s=new T.Scene();q.frustumCulled=false;s.add(q);R.setRenderTarget(t);R.render(s,cam);R.setRenderTarget(null);m.dispose();sky.material=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,toneMapped:false,uniforms:{t:{value:t.texture},f:{value:1}},vertexShader:DOME.vs,fragmentShader:DOME.fs})}
{const s=new T.Scene(),m=skyMat.clone();m.uniforms.env.value=1;m.uniforms.sun.value=sunDir;const e=new T.Mesh(sky.geometry.clone().scale(50,50,50),m);s.add(e);const p=new T.PMREMGenerator(R);scene.environment=p.fromScene(s,0,.1,100).texture;}
scene.add(sky);export {sky};
export const sun=new T.DirectionalLight(sunCol,M.sunI);sun.castShadow=true;sun.shadow.mapSize.set(Q.shadow,Q.shadow);sun.shadow.radius=2.2;sun.shadow.bias=-.00025;sun.shadow.normalBias=.035;
const SX=LT&&!OS?20:26,SY=LT&&!OS?17:22;   // 아주 가볍게: 상자를 줄여 1024 한 장으로도 그림자 점 크기를 그대로 둔다
Object.assign(sun.shadow.camera,{left:-SX,right:SX,top:SY,bottom:-SY,near:1,far:130});scene.add(sun,sun.target);
// 아주 가볍게: 그림자 깊이를 비교 표본으로 한 번만 읽는다
const uShM={value:null},uSC={value:sunCol.clone().multiplyScalar(M.sunI/Math.PI)},uFr={value:new T.Vector3(0,-99,0)},uFc={value:new T.Color(0)},uS={value:sunDir};if(LT){const d=new T.DepthTexture(Q.shadow,Q.shadow,T.UnsignedIntType);d.compareFunction=T.LessEqualCompare;d.minFilter=d.magFilter=T.LinearFilter;sun.shadow.map=new T.WebGLRenderTarget(Q.shadow,Q.shadow,{depthTexture:d,minFilter:T.NearestFilter,magFilter:T.NearestFilter});sun.shadow.camera.updateProjectionMatrix();uShM.value=d}
// 그림자 상자는 보는 곳을 따라다니되, 그림자 점 크기 단위로만 움직여 떨림을 막는다
const sR=new T.Vector3().crossVectors(new T.Vector3(0,1,0),sunDir).normalize(),sU=new T.Vector3().crossVectors(sunDir,sR);
export function aimSun(p){const sx=2*SX/Q.shadow*8,sy=2*SY/Q.shadow*8,a=Math.round(p.dot(sR)/sx)*sx,b=Math.round(p.dot(sU)/sy)*sy;sun.target.position.copy(sR).multiplyScalar(a).addScaledVector(sU,b);const d=p.dot(sunDir);sun.target.position.addScaledVector(sunDir,d);sun.position.copy(sun.target.position).addScaledVector(sunDir,70)}
// ---- 재질: 미리 구운 간접광 + 실시간 햇빛 + 거리 안개
const FOG=`float dz=length(vWp-cameraPosition);float fa=1.-exp(-pow(max(dz-14.,0.)*.0088,1.25));vec3 vd=(vWp-cameraPosition)/max(dz,.01);float sg=pow(max(dot(vd,uSun),0.),5.);
vec3 fc=mix(vec3(.60,.74,.88),vec3(1.05,.88,.62),.25+.55*sg)*.98;gl_FragColor.rgb=mix(gl_FragColor.rgb,fc,fa*.82);`;
const windF=`vec3 wind(vec3 p,float w,float t){float a=sin(t*1.3+p.x*.35+p.z*.28)+.5*sin(t*2.9+p.x*1.7+p.y*1.1+p.z*1.3);return vec3(a,.25*sin(t*2.1+p.x*2.),a*.55)*w*.055;}`;
export const dim={value:.006};   // 가장 어두운 곳의 바닥 밝기
const GM=M.gm.toFixed(2),SK=M.sky.toFixed(3);
// 그림의 평균 밝기(제자리 자). 회색 재질 그림은 모두 0.50 둘레, 잎은 초록. 이 표에 없는 그림은 예전처럼 화소에서 계산한다
const VTX=on('vt')&&on('tone');function vtOf(m,o){if(!VTX||o.col||o.steed||m.side===T.DoubleSide&&!o.leaf)return null;if(!m.map)return{a:[1,1,1],m:[0,0,0],k:'0.'};if(m.userData.leaf)return{a:[.282,.355,.075],m:[1/.556,1/.619,1/.295],k:'2.'};return m.userData.gray?{a:[.498,.498,.498],m:[1/.498,1/.498,1/.498],k:'1.'}:null}
function dress(m,o={}){m.userData.L={value:1};m.onBeforeCompile=s=>{s.uniforms.time=time;s.uniforms.uL=m.userData.L;s.uniforms.uDim=dim;if(o.steed){s.uniforms.uB=m.userData.B;s.uniforms.uEl=m.userData.E}s.uniforms.uSun=uS;if(LT){Object.assign(s.uniforms,{uSC,uFr,uFc,uShM,uE,uSM:{value:sun.shadow.matrix},emissive:{value:new T.Color(0)},uMt:{value:{get x(){return m.metalness},get y(){return m.envMapIntensity},z:0}}});return liteShader(s,o,{gm:GM,sky:SK,wind:windF,tone:on('tone'),vt:vtOf(m,o)})}s.uniforms.clothN=o.char?{value:clothN}:{value:null};
s.vertexShader=s.vertexShader.replace('#include <common>',`#include <common>
attribute vec4 gi;attribute vec4 tint;centroid varying vec3 vGi,vTint;varying vec3 vWp;varying vec2 vFab;varying vec3 vOp,vOn;varying float vK;uniform float time,uL,uDim;${windF}${o.grass?'attribute vec4 iA;attribute vec2 iB;attribute vec4 iG;':''}`)
.replace('#include <beginnormal_vertex>',o.grass?'vec3 objectNormal=normalize(vec3(0.,1.,0.)+.25*normal);':'#include <beginnormal_vertex>')
.replace('#include <begin_vertex>',o.grass?`float cs=cos(iB.x),sn=sin(iB.x);vec3 transformed=position;transformed.xz=mat2(cs,sn,-sn,cs)*transformed.xz;transformed*=iA.w;transformed+=iA.xyz;float hh=position.y;transformed+=wind(transformed,hh*2.2,time);
vGi=iG.rgb*iG.rgb*${M.gm.toFixed(2)};float fl=step(.5,iB.y)*step(.36,uv.y);vec3 g0=vec3(.085,.135,.025),g1=vec3(.36,.47,.10)+.10*vec3(sin(iA.x*.7+iA.z*.4),.35*sin(iA.z*.9),0.);if(iB.y>.5)transformed.y+=hh*.12;vTint=mix(g0,g1,pow(clamp(uv.y,0.,1.),1.2));
if(uv.x>1.5){if(iB.y<.5)transformed=iA.xyz;vTint=uv.x>2.5?vec3(.95,.62,.08):(iB.y<1.5?vec3(1.0,.96,.88):iB.y<2.5?vec3(.95,.30,.24):vec3(.42,.46,.95));}`:
`vec3 transformed=position;vGi=max(gi.rgb*gi.rgb*${M.gm.toFixed(2)}*uL,vec3(1.,.93,.84)*uDim);vTint=tint.rgb*tint.rgb*1.6;transformed+=wind(position,${o.sway||'0.'}*tint.a,time);`)
.replace('#include <worldpos_vertex>',`#include <worldpos_vertex>
vWp=(modelMatrix*vec4(transformed,1.)).xyz;vOp=position;vOn=normal;vFab=${o.char==='body'?'uv':'vec2(0.)'};${o.char?'vK=floor(tint.a*255./36.+.5);':''}`);
s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
centroid varying vec3 vGi,vTint;varying vec3 vWp;varying vec2 vFab;varying vec3 vOp,vOn;varying float vK;uniform vec3 uSun;uniform sampler2D clothN;float gVis=1.;${o.char?'float kd(float k){return 1.-step(.5,abs(vK-k));}':''}${o.steed?'uniform float uB;uniform vec3 uEl;':''}`)
.replace('#include <color_fragment>','diffuseColor.rgb*=vTint;'+(o.col||'')).replace('#include <metalnessmap_fragment>',`#include <metalnessmap_fragment>
${o.steed?'if(vK>6.5)roughnessFactor=mix(.14,.72,smoothstep(.55,.85,uB));':''}${o.char?'roughnessFactor=kd(2.)>.5?.16:kd(1.)>.5?.55:kd(3.)>.5?.30:kd(4.)>.5?.34:kd(5.)>.5?.8:roughnessFactor;metalnessFactor=kd(3.)*.75+kd(4.)*.7;':''}`)
.replace('#include <lights_fragment_maps>',`#include <lights_fragment_maps>
iblIrradiance=vec3(0.);irradiance+=vGi*PI;float gl=dot(vGi,vec3(.33));radiance*=smoothstep(.02,.55,gl)${o.char?'*(kd(3.)+kd(4.)>.5?3.3:kd(1.)+kd(2.)>.5?1.75:1.)':''};`)
.replace('#include <opaque_fragment>',`${o.extra||''}
#include <opaque_fragment>
${FOG}`).replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
${o.char==='body'?`{vec3 w=pow(abs(vOn),vec3(4.));w/=w.x+w.y+w.z;float sc=vFab.x>1.5?3.2:4.5;vec2 a=texture2D(clothN,vOp.yz*sc).xy*w.x+texture2D(clothN,vOp.xz*sc).xy*w.y+texture2D(clothN,vOp.xy*sc).xy*w.z-.5;normal=normalize(normal+vec3(a,0.)*${o.steed?'(vK>6.5?0.:vK>5.5?1.:clamp(vFab.x,0.,1.))':'clamp(vFab.x,0.,1.)'}*.55);}`:''}`);
if(o.leaf)s.fragmentShader=s.fragmentShader.replace('float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;','float faceDirection=1.;').replace('#include <normal_fragment_begin>','float faceDirection=1.;vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;');
};m.customProgramCacheKey=()=>JSON.stringify(o)+(LT&&vtOf(m,o)?'v'+vtOf(m,o).k:'');m.vertexColors=false;return m}
const SM=(p,C=T.MeshStandardMaterial)=>{if(!LT)return new C(p);const {normalMap,roughnessMap,normalScale,roughness=1,metalness=0,envMapIntensity=1,clearcoat,clearcoatRoughness,...q}=p,m=new T.MeshBasicMaterial(q);return Object.assign(m,{toneMapped:false,roughness,metalness,envMapIntensity,normalScale:normalScale||new T.Vector2(1,1),emissive:new T.Color(0),emissiveIntensity:1})};
const clothN=LT?null:tex('cloth_n.webp',1),std=(n,p={},o={},rep=1)=>dress(SM({color:new T.Color(2,2,2),map:tex(n+(LT?'_l':'_c')+'.webp',rep),...(LT?{}:{normalMap:tex(n+'_n.webp',rep),roughnessMap:tex(n+'_r.webp',rep)}),roughness:1,metalness:0,envMapIntensity:.55,userData:{gray:1},...p}),o);
// 잎과 풀은 햇빛이 비쳐 보이게 한다
const thru=k=>`{float bk=pow(max(dot(normalize(vWp-cameraPosition),uSun),0.),2.);outgoingLight+=diffuseColor.rgb*vGi*${k}*(1.+2.5*bk)*vec3(1.05,1.1,.55)+diffuseColor.rgb*vec3(1.,.86,.45)*(.20+.45*bk)*smoothstep(.0,.35,dot(vGi,vec3(.33)));}`;
const rim=k=>`{vec3 vv=normalize(cameraPosition-vWp);float r=pow(1.-max(dot(normalize(inverseTransformDirection(normal,viewMatrix)),vv),0.),3.);outgoingLight+=diffuseColor.rgb*vGi*r*${k};}`;
const N=x=>new T.Vector2(x,x);
export const mineCanvas=document.createElement('canvas');mineCanvas.width=mineCanvas.height=512;export const mineTex=new T.CanvasTexture(mineCanvas);mineTex.colorSpace=T.SRGBColorSpace;mineTex.anisotropy=Q.aniso;
const emblemT=tex('emblem.webp',1,true),leafT=tex('leaf.webp',1,!VTX),clothN6=LT?null:tex('cloth_n.webp',6);
// 재질은 물체마다 따로 만들 수 있다(자리의 밝기를 따로 받기 위해)
const F={
stone:()=>std('stone',{normalScale:N(.95)}),wood:()=>std('wood',{normalScale:N(.85)}),bark:()=>std('wood',{normalScale:N(1.8)}),slate:()=>std('slate',{normalScale:N(.9),envMapIntensity:.9}),straw:()=>std('straw',{normalScale:N(.8)}),
soil:()=>std('soil',{normalScale:N(.95)}),cloth:()=>std('cloth',{normalScale:N(.5),side:T.DoubleSide},{sway:'3.',extra:rim('1.2')},3),
emblem:()=>dress(SM({map:emblemT,normalMap:clothN6,normalScale:N(.45),roughness:.82,side:T.DoubleSide,envMapIntensity:.4}),{sway:'3.2',extra:rim('.8')}),
mine:()=>dress(SM({map:mineTex,normalMap:clothN6,normalScale:N(.45),roughness:.8,side:T.DoubleSide,envMapIntensity:.4}),{sway:'3.2',extra:rim('.8')}),
plain:()=>dress(SM({roughness:.55,metalness:0,envMapIntensity:.8})),gloss:()=>dress(SM({roughness:.16,clearcoat:1,clearcoatRoughness:.08,envMapIntensity:.75},T.MeshPhysicalMaterial)),
leaf:()=>{const m=dress(SM({map:leafT,color:new T.Color(1.75,1.75,1.75),alphaTest:.42,side:T.DoubleSide,roughness:.72,envMapIntensity:.25,userData:{leaf:1}}),{leaf:1,sway:'1.',extra:thru('1.1')});m.alphaToCoverage=!LT;return m},
body:()=>dress(SM({roughness:.74,envMapIntensity:.45}),{char:'body',extra:rim('2.2')+'outgoingLight+=diffuseColor.rgb*(vGi*vec3(.42,.20,.12)+vec3(.10,.035,.012)*smoothstep(.1,.6,dot(vGi,vec3(.33))));'}),person:()=>dress(SM({roughness:.74,envMapIntensity:.45}),{char:'body',extra:'if(vK<.5){'+rim('2.2')+'outgoingLight+=diffuseColor.rgb*(vGi*vec3(.42,.20,.12)+vec3(.10,.035,.012)*smoothstep(.1,.6,dot(vGi,vec3(.33))));}else if(vK>5.5)outgoingLight=vec3(1.5);'}),water:()=>{if(!LT)return F.plain();const m=new T.MeshLambertMaterial();m.toneMapped=false;m.userData.L={value:1};m.onBeforeCompile=s=>{Object.assign(s.uniforms,{uSun:uS,uSC,uE});liteWater(s,{gm:GM,sky:SK,tone:on('tone')})};m.customProgramCacheKey=()=>'litewater';return m},
spark:()=>new T.MeshBasicMaterial({color:new T.Color(1.5,1.5,1.5)}),
// 말: 사람 재질에 두 가지를 더한다. 담요 무늬(vK 6)와 눈(vK 7)을 화소마다 그려 가까이서도 가장자리가 깨지지 않는다
steed:()=>{const m=dress(SM({roughness:.74,envMapIntensity:.45}),{char:'body',steed:1,col:`vec3 eyC=vec3(0.),eyG=vec3(0.);float eyL=0.;vec2 fw=fwidth(vFab);
if(vK>6.5){vec2 p=vFab;float r=length(p*vec2(.98,1.06)),lid=smoothstep(-.05,.05,p.y-.12*p.x-mix(1.25,-1.15,uB));
vec3 c=mix(vec3(.016,.006,.004),vec3(.072,.027,.011),smoothstep(.25,-.60,p.y));c*=1.+.06*sin(atan(p.y,p.x)*30.)*smoothstep(.25,.5,r);c=mix(c,vec3(.010,.004,.003),smoothstep(.46,.78,r));
c=mix(vec3(.004,.002,.002),c,smoothstep(.72,1.12,length((p-vec2(0.,.03))/vec2(.42,.27))));c=mix(c,vec3(.030,.015,.010),smoothstep(.80,.92,r));c*=1.-.65*smoothstep(.22,.62,p.y);
eyG=vec3(1.05,1.03,1.)*exp(-pow(length((p-vec2(.17,.30))/vec2(.165,.125)),4.))+vec3(.30,.27,.24)*exp(-pow(length((p-vec2(-.26,-.26))/vec2(.10,.07)),2.));eyG*=1.-lid;eyC=c*(1.-lid);eyL=lid;diffuseColor.rgb=mix(c,uEl*(1.-.45*smoothstep(-.35,-.62,p.y)),lid);}
else if(vK>5.5){float U=abs(vFab.x)*3.1,V=vFab.y*2.7,e=min(3.1-U,min(V,2.7-V)),w=max(fw.x*3.1,fw.y*2.7)*.75+.0001,dw=w*2.;vec2 g=(vec2(U,V)-vec2(1.02,1.35))/.62,i=floor(g+.5);
float d=abs(g.x-i.x)+abs(g.y-i.y)*.9,q=(1.-smoothstep(.37-dw,.37+dw,d))*step(abs(i.y),1.1)*step(-1.1,i.x)*step(i.x,2.1);vec3 RD=vec3(.451,.0356,.0242),GD=vec3(.745,.418,.0452),c=mix(vec3(.0203,.0782,.323),GD,q);
c=mix(c,RD,1.-smoothstep(.23-w,.23+w,e));c=mix(c,GD,1.-smoothstep(.17-w,.17+w,e));c=mix(c,RD,1.-smoothstep(.05-w,.05+w,e));diffuseColor.rgb=c;}`,
extra:'if(vK<.5){'+rim('2.2')+'outgoingLight+=diffuseColor.rgb*(vGi*vec3(.42,.20,.12)+vec3(.10,.035,.012)*smoothstep(.1,.6,dot(vGi,vec3(.33))));}else if(vK>6.5)outgoingLight=outgoingLight*mix(.7,.74,eyL)+eyC*.8+eyG;'});m.userData.B={value:0};m.userData.E={value:new T.Vector3(.300,.088,.032)};return m},
gold:()=>dress(SM({roughness:.3,metalness:.75,envMapIntensity:1.6})),steel:()=>dress(SM({roughness:.34,metalness:.7,envMapIntensity:1.5})),crust:()=>std('stone',{normalScale:N(.75),roughness:.82,envMapIntensity:.35},{},1),leather:()=>std('stone',{normalScale:N(.35),roughness:.8,envMapIntensity:.7},{},2)};
export const newMat=k=>(F[k]||F.plain)();export const mats={};export const mat=k=>mats[k]||(mats[k]=newMat(k));
const D3=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,map:leafT,alphaTest:.42,side:T.DoubleSide});
export function geom(c){const g=new T.BufferGeometry(),n=c.n,p=dec(c.p,n,3,2),P=new Float32Array(n*3),k=c.s/65535;for(let i=0;i<n*3;i++)P[i]=p[i]*k+c.lo[i%3];g.setAttribute('position',new T.BufferAttribute(P,3));
g.setAttribute('normal',new T.BufferAttribute(pad(dec(c.nr,n,3,1),n,3,Int8Array,0),4,true));const u=new Int16Array(dec(c.uv,n,2,2).buffer),U=new Float32Array(n*2);for(let i=0;i<n*2;i++)U[i]=u[i]/32767*c.us;g.setAttribute('uv',new T.BufferAttribute(U,2));
g.setAttribute('tint',new T.BufferAttribute(dec(c.c,n,4,1),4,true));g.setAttribute('gi',new T.BufferAttribute(pad(dec(c.g,n,3,1),n,3),4,true));
if(c.j!==undefined){const j=dec(c.j,n,3,1),a=new Uint8Array(n*4),w=new Uint8Array(n*4);for(let i=0;i<n;i++){a[i*4]=j[i*3];a[i*4+1]=j[i*3+1];w[i*4]=j[i*3+2];w[i*4+1]=255-j[i*3+2]}g.setAttribute('skinIndex',new T.BufferAttribute(a,4));g.setAttribute('skinWeight',new T.BufferAttribute(w,4,true))}
const m=c.i,I=new Uint32Array(m);let v=0;for(let i=0;i<m;i++){const z=buf[c.ix+i]|(buf[c.ix+m+i]<<8)|(buf[c.ix+2*m+i]<<16)|(buf[c.ix+3*m+i]<<24);v+=(z>>>1)^-(z&1);I[i]=v}g.setIndex(new T.BufferAttribute(I,1));/* 법선이 비어 있는 점(깃발 끝)은 면 방향으로 채운다 */{const q=g.attributes.normal.array,S=4;const z=new Map();for(let i=0;i<n;i++)if(!q[i*S]&&!q[i*S+1]&&!q[i*S+2])z.set(i,[0,0,0]);if(z.size){for(let i=0;i<I.length;i+=3){const t=[I[i],I[i+1],I[i+2]];if(!t.some(v=>z.has(v)))continue;const [a,b,d]=t.map(v=>[P[v*3],P[v*3+1],P[v*3+2]]),u=b.map((v,j)=>v-a[j]),w=d.map((v,j)=>v-a[j]);for(const v of t){const e=z.get(v);if(e){e[0]+=u[1]*w[2]-u[2]*w[1];e[1]+=u[2]*w[0]-u[0]*w[2];e[2]+=u[0]*w[1]-u[1]*w[0]}}}for(const [i,e] of z){const l=Math.hypot(...e)||1;for(let j=0;j<3;j++)q[i*S+j]=Math.round(e[j]/l*127)}}}return g}
// 바닥에 붙은 풍경은 칸으로 나눠 안 보이는 칸을 그리지 않는다. 어긋남이 화면 점 하나보다 작아지는 거리부터 간단한 모양으로 그린다
let farK=1;export const full=m=>{const g=m.geometry,l=g.userData.l;return l&&g.index===g.userData.I?g.index.array.subarray(0,l[0][1]):g.index.array};
// 같은 재료의 칸들은 점과 재질이 같으니 명령 한 번으로 묶어 그린다(묶어 그리기가 없는 기기는 하나씩). 안 보이는 칸은 빼고, 가까운 칸부터, 거리에 맞는 모양으로
const GX=R.getContext(),MX=qs.has('nomulti')?null:GX.getExtension('WEBGL_multi_draw'),dE=GX.drawElements.bind(GX),fr=new T.Frustum(),fm=new T.Matrix4(),fp=new T.Vector3();let bx=null;
GX.drawElements=(m,n,t,o)=>{if(!bx)return dE(m,n,t,o);if(!bx.n)return;if(MX&&lab.multi)MX.multiDrawElementsWEBGL(m,bx.c,0,t,bx.o,0,bx.n);else for(let i=0;i<bx.n;i++)dE(m,bx.c[i],t,bx.o[i])};
const solid=m=>m.material===mats.stone;
const GAP=on('run')?+qs.get('gap')||900:0;
// lite 의 칸 고르기: 상자·번호를 납작한 숫자 배열에 담아 두고 정렬 없이 앞에서부터 훑는다. 시야 여섯 면은 같은 장·같은 카메라에서 한 번만 계산한다
const FP=new Float64Array(24),FO=new Int32Array(18);let fpS=null,fpN=-1;
function planes(s,m,z){const n=R.info.render.frame;if(!z&&fpS===s&&fpN===n)return;fr.setFromProjectionMatrix(fm.multiplyMatrices(s.projectionMatrix,s.matrixWorldInverse).multiply(m.matrixWorld));for(let i=0;i<6;i++){const p=fr.planes[i],q=p.normal;FP[i*4]=q.x;FP[i*4+1]=q.y;FP[i*4+2]=q.z;FP[i*4+3]=p.constant;FO[i*3]=q.x>0?3:0;FO[i*3+1]=q.y>0?4:1;FO[i*3+2]=q.z>0?5:2}fpS=z?null:s;fpN=n}
// 칸을 가까운 것끼리 이어지는 차례(힐베르트 곡선)로 세운다: 한눈에 보이는 칸들이 자료 안에서도 이웃하게
const bend=(x,z)=>{let X=Math.max(0,Math.min(63,Math.floor((x+64)/2))),Y=Math.max(0,Math.min(63,Math.floor((z+96)/2))),d=0;for(let s=32;s>0;s>>=1){const a=X&s?1:0,b=Y&s?1:0;d+=s*s*((3*a)^b);if(!b){if(a){X=63-X;Y=63-Y}[X,Y]=[Y,X]}}return d};
export function batch(C,z=0){const g=new T.BufferGeometry(),q=C[0],m=new T.Mesh(g,q.material),b={c:new Int32Array(C.length),o:new Int32Array(C.length),n:0},L=C.map(q=>({q,I:null,l:null,at:0,k:0,d:0,o:null}));for(const a in q.geometry.attributes)g.setAttribute(a,q.geometry.attributes[a]);let S=[];if(on('run')&&L.length>2){const s=x=>{const c=x.q.geometry.boundingSphere.center;return bend(c.x,c.z)};for(const x of L)x.w=s(x);L.sort((a,b)=>a.w-b.w)}
let F=null;const build=()=>{let n=0;for(const x of L){const h=x.q.geometry,u=h.userData;x.I=h.index;x.l=u.l&&h.index===u.I?u.l:[[0,h.index.count]];h.setDrawRange(0,x.l[0][1]);x.at=n;n+=h.index.count}const P=g.attributes.position,short=LT&&P.count<65535;let Z=short?new Uint16Array(n):new Uint32Array(n);if(LT){let a=0;S=[];for(let i=0;i<4;i++)for(const x of L){if(!i){x.o=[];x.s=[]}const r=x.l[i];if(!r)continue;const j=x.l.findIndex(q=>q[0]===r[0]);if(j<i){x.o[i]=x.o[j];x.s[i]=x.s[j];continue}x.o[i]=a;x.s[i]=S.length;S.push([x,r[1],a]);Z.set(x.I.array.subarray(r[0],r[0]+r[1]),a);a+=r[1]}
 const N=L.length,B=new Float32Array(N*6),K=new Int32Array(N*4).fill(-1);L.forEach((x,i)=>{const q=x.q.geometry.boundingBox;B.set([q.min.x,q.min.y,q.min.z,q.max.x,q.max.y,q.max.z],i*6);x.i=i;for(let k=0;k<x.l.length;k++)if(x.l[k][1])K[i*4+k]=x.s[k]});F={B,K,n:Int32Array.from(L,x=>x.l.length),k:new Uint8Array(N),A:Int32Array.from(L,(x,i)=>i),on:new Uint8Array(N),m:new Uint8Array(S.length),c:Int32Array.from(S,q=>q[0].i),l:Int32Array.from(S,q=>q[1]),f:Int32Array.from(S,q=>q[2])};b.v=undefined}else for(const x of L){Z.set(x.I.array,x.at);x.I.array=Z.subarray(x.at,x.at+x.I.count)}if(LT&&LO&&!z&&(on('walk')||on('shade'))&&/^(stone|wood|slate|plain|straw)$/.test(q.name)&&m.material.side===T.FrontSide){
 Z=wallIndices(P.array,Z,F,sunDir,on('walk'),on('shade'))
}
g.setIndex(new T.BufferAttribute(Z,1))};
const pickL=(c,s,sh)=>{for(const x of L)if(x.q.geometry.index!==x.I){build();break}planes(s,m,z);const {B,K,k:LK,m:MK,on:ON,c:SC}=F,px=c.position.x,py=c.position.y,pz=c.position.z-z,pk=R.domElement.height/(2*Math.tan(c.fov*Math.PI/360)),lim=Q.far*farK,er=LO?LO.err:[];let A=F.A;
if(VB&&!sh&&!z){if(b.v!==VC){b.v=VC;b.L=Int32Array.from(L.filter(x=>{const v=x.q.pv,s=x.q.geometry.boundingSphere;return v>=0?VB[v>>5]>>>(v&31)&1:!hid(s.center.x,s.center.y,s.center.z,s.radius)}),x=>x.i)}A=b.L}
let lo=1e9,hi=-1;ON.fill(0);MK.fill(0);near:for(let a=0;a<A.length;a++){const i=A[a],o=i*6;if(!L[i].q.visible)continue;for(let p=0;p<6;p++){const u=p*4,v=p*3;if(FP[u]*B[o+FO[v]]+FP[u+1]*B[o+FO[v+1]]+FP[u+2]*B[o+FO[v+2]]+FP[u+3]<0)continue near}
const dx=Math.max(B[o]-px,0,px-B[o+3]),dy=Math.max(B[o+1]-py,0,py-B[o+4]),dz=Math.max(B[o+2]-pz,0,pz-B[o+5]),d=Math.max(.1,Math.sqrt(dx*dx+dy*dy+dz*dz)),N=F.n[i];let k=0;for(let e=1;e<N;e++)if(er[e-1]*pk/d<lim*(e<=LK[i]?1.1:1))k=e;LK[i]=k;if(sh)k=Math.max(k,Math.min(2,N-1));const g=K[i*4+k];if(g<0)continue;ON[i]=1;MK[g]=1;if(g<lo)lo=g;if(g>hi)hi=g}
const subset=sh?(s===sun.shadow.camera&&lab.shade?F.shadow:null):(c===cam&&lab.walk&&walking(px,py,pz)?F.walk:null);
const {l:SL,f:SF}=subset||F,bytes=g.index.array.BYTES_PER_ELEMENT;
// 사이에 낀 안 보이는 칸이 작으면 함께 그려 한 번으로 잇는다. 그리기를 한 번 더 부르는 값이 삼각형 몇백 개보다 비싸다
const gap=q.name==='leaf'&&lab.leaves?Math.min(200,GAP):GAP;
let n=0,t=0,cost=Infinity,last=0;
for(let i=lo;i<=hi;i++){
 const l=SL[i];
 if(!MK[i]){
  // 원래 칸의 길이로 합칠지 정한다. 짧아진 그림자용 면 때문에 더 먼 칸을 그리면 안 된다.
  if(cost<=gap){const j=SC[i];cost+=ON[j]||!L[j].q.visible?Infinity:F.l[i]}
  continue
 }
 // 빈 칸도 기존 묶음의 경계가 된다. 여기서 건너뛰면 사이에 있던 돌이 사라질 수 있다.
 if(cost<=gap){const extra=SF[i]-last;b.c[n-1]+=extra+l;t+=extra}
 else{b.c[n]=l;b.o[n++]=SF[i]*bytes}
 t+=l;last=SF[i]+l;cost=0
}
if(subset){
 let j=0;
 for(let i=0;i<n;i++)if(b.c[i]){b.c[j]=b.c[i];b.o[j++]=b.o[i]}
 n=j
}
b.n=n;g.setDrawRange(0,t);bx=b};
const pick=LT?pickL:(c,s,sh)=>{for(const x of L)if(x.q.geometry.index!==x.I){build();break}fr.setFromProjectionMatrix(fm.multiplyMatrices(s.projectionMatrix,s.matrixWorldInverse).multiply(m.matrixWorld));fp.copy(c.position);fp.z-=z;const px=R.domElement.height/(2*Math.tan(c.fov*Math.PI/360)),V=[];
let L1=L;if(VB&&!sh&&!z){if(b.v!==VC){b.v=VC;b.L=L.filter(x=>{const v=x.q.pv,s=x.q.geometry.boundingSphere;return v>=0?VB[v>>5]>>>(v&31)&1:!hid(s.center.x,s.center.y,s.center.z,s.radius)})}L1=b.L}
for(const x of L1){const B=x.q.geometry.boundingBox;if(!x.q.visible||!fr.intersectsBox(B))continue;x.d=Math.max(.1,B.distanceToPoint(fp));let k=0;for(let i=1;i<x.l.length;i++)if(LO.err[i-1]*px/x.d<Q.far*farK*(i<=x.k?1.1:1))k=i;x.k=k;x.r=x.l[sh&&solid(q)?Math.min(x.l.length-1,Math.max(1,k)):k];if(x.r[1])V.push(x)}
let n=0,t=0;V.sort((p,q)=>p.d-q.d);for(const x of V){b.c[n]=x.r[1];b.o[n++]=(x.at+x.r[0])*4;t+=x.r[1]}b.n=n;g.setDrawRange(0,t);bx=b};
m.name=q.name;m.renderOrder=q.renderOrder;m.castShadow=q.castShadow;m.receiveShadow=q.receiveShadow;m.customDepthMaterial=q.customDepthMaterial;m.frustumCulled=false;m.position.z=z;m.updateMatrix();m.matrixAutoUpdate=false;m.raycast=(r,H)=>{for(const x of C)x.raycast(r,H)};
m.onBeforeRender=(r,s,c)=>pick(c,c,0);m.onBeforeShadow=(r,o,c,s)=>pick(c,s,1);m.onAfterRender=m.onAfterShadow=()=>{bx=null};build();return m}
function lodOf(h,m,c,s){const u=h.userData;if(h.index!==u.I)return h.setDrawRange(0,Infinity);const d=Math.max(.1,h.boundingBox.distanceToPoint(c.position)),px=R.domElement.height/(2*Math.tan(c.fov*Math.PI/360))/d;let k=0;for(let i=1;i<u.l.length;i++)if(LO.err[i-1]*px<Q.far*farK*(i<=(m.lod||0)?1.1:1))k=i;m.lod=k;if(s&&solid(m))k=Math.min(u.l.length-1,Math.max(1,k));h.setDrawRange(...u.l[k])}
export const lab={post:true,multi:true,pvs:true,walk:true,shade:true,leaves:true};   // 무엇이 느린지 가릴 때만(why.js) 끈다
export const parts={};let farGrass=()=>{};
// 칸마다 점 번호를 한데 모은다. 몇 해 지난 태블릿 그래픽 칩은 명령 하나가 걸친 번호(가장 작은 것부터 가장 큰 것까지)만큼 일해서, 흩어져 있으면 안 쓰는 점까지 다룬다.
// C = 칸마다 [촘촘한 순서, 간단한 순서…]. 간단한 모양이 쓰는 점을 앞에 두어 먼 칸은 앞쪽만 훑는다. 이웃 칸과 함께 쓰는 점은 한 벌씩 갖는다. 끄기 = ?notidy=1
export function tidy(A,C){if(qs.has('notidy'))return A;const at=new Int32Array(A.position.count).fill(-1),O=[],o={};for(const X of C){const a=O.length;for(let j=X.length-1;j>=0;j--){const I=X[j];for(let i=0;i<I.length;i++){const v=I[i];if(at[v]<a){at[v]=O.length;O.push(v)}I[i]=at[v]}}}
for(const k in A){const s=A[k],c=s.itemSize,S=s.array,D=new S.constructor(O.length*c);for(let i=0;i<O.length;i++)for(let e=0;e<c;e++)D[i*c+e]=S[O[i]*c+e];o[k]=new T.BufferAttribute(D,c,s.normalized)}return o}
// 거리별 모양이 한 줄로 이어진 형상(사람·동물)도 같은 방법으로 제자리에서 다시 매긴다
export function gather(g){if(g.tidied||qs.has('notidy'))return g;g.tidied=true;const I=g.index.array,X=g.lod.map(([s,n])=>new Uint32Array(I.subarray(s,s+n))),A=tidy(g.attributes,[X]);let n=0;for(const k in A){g.setAttribute(k,A[k]);n=A[k].count}const Z=new(n>65535?Uint32Array:Uint16Array)(I.length);X.forEach((x,i)=>Z.set(x,g.lod[i][0]));g.setIndex(new T.BufferAttribute(Z,1));return g}
// lite.json 의 묶음 → [거리별 번호…]. lv = 단계마다 몇째 것을 쓰는지, pv = 보임 표의 묶음 번호
function liteCells(q,g,B){if(q.l.length===q.n){const F=farI(q.ix),n=g.attributes.position.count,C=[],K=1.45;let a=0,w=n;for(let j=0;j<q.n;j++){const X=[F.slice(a,a+q.l[j])],m=Math.round(q.l[j]/6*.42),Y=new Uint32Array(m*6);a+=q.l[j];for(let t=0;t<m;t++){const o=new Map();for(let e=0;e<6;e++){const v=X[0][t*6+e];if(!o.has(v))o.set(v,w++);Y[t*6+e]=o.get(v)}C.push([...o.keys()])}if(!X[0].length)continue;X.push(Y);X.lv=[0,0,1];B.set(j,X)}
  // 먼 나무는 잎을 덜 그리는 대신 한 장을 크게 한다
  for(const k in g.attributes){const s=g.attributes[k],c=s.itemSize,D=new s.array.constructor(w*c);D.set(s.array);let o=n;for(const L of C)for(const v of L){for(let e=0;e<c;e++){let x=s.array[v*c+e];if(k==='position'){let y=0;for(const u of L)y+=s.array[u*c+e]/L.length;x=y+(x-y)*K}D[o*c+e]=x}o++}g.setAttribute(k,new T.BufferAttribute(D,c,s.normalized))}return}
 const F=farI(q.ix),N=q.l.length/q.n;let a=0;for(let j=0;j<q.n;j++){const X=[],lv=[];for(let e=0;e<N;e++){const c=q.l[j*N+e];if(c>=0){X.push(F.subarray(a,a+c));a+=c}lv.push(X.length-1)}if(!X[0].length)continue;X.lv=lv;X.pv=q.c0<0?-1:q.c0+j;if(X.length===1){X.push(new Uint32Array(0))}B.set(j,X)}}
for(const [k,c] of Object.entries(M.static)){const LP=LT&&LO?LO.m[k]:null,CELL=LO?.cell?.[k]||(k==='soil'?90:26),g=geom(c),I=g.index.array,P=g.attributes.position.array,B=new Map();if(!LP)for(let i=0;i<I.length;i+=3){const x=(P[I[i]*3]+P[I[i+1]*3]+P[I[i+2]*3])/3,z=(P[I[i]*3+2]+P[I[i+1]*3+2]+P[I[i+2]*3+2])/3,q=Math.floor(x/CELL+.5)+','+Math.floor(z/CELL);let b=B.get(q);if(!b)B.set(q,b=[]);b.push(I[i],I[i+1],I[i+2])}
parts[k]=[];const one=mat(k).transparent||qs.has('nobatch');for(const [q,b] of B)B.set(q,[Uint32Array.from(b),...(LO?.m[k]?.[q]||[]).map(farI)]);if(LP)liteCells(LP,g,B);const order=[...B.values()];
// 같은 명령으로 그릴 칸과 실제 꼭짓점의 순서를 맞춘다. 원래 칸 번호와 가림 표는 그대로 둔다.
if(on('run')&&!qs.has('oldpack')&&LP&&order.length>2){
 for(const X of order){
  const I=X[0];let x0=Infinity,x1=-Infinity,z0=Infinity,z1=-Infinity;
  for(let i=0;i<I.length;i++){const p=I[i]*3,x=P[p],z=P[p+2];x0=Math.min(x0,x);x1=Math.max(x1,x);z0=Math.min(z0,z);z1=Math.max(z1,z)}
  X.order=bend((x0+x1)*.5,(z0+z1)*.5)
 }
 order.sort((a,b)=>a.order-b.order)
}
// 잎은 원본과 먼 거리용이 서로 다른 점을 쓴다. 각 단계를 따로 연속 배치한다.
const streams=k==='leaf'&&LP&&on('run')&&!qs.has('oldpack')?[...order.map(x=>[x[0]]),...order.map(x=>[x[1]])]:order;
const A=tidy(g.attributes,streams),PT=A.position.array;for(const [q,X] of B){const b=X[0],h=new T.BufferGeometry();for(const a in A)h.setAttribute(a,A[a]);const F=X.length>1;let l=null;if(F){l=[];let n=0;for(const i of X){l.push([n,i.length]);n+=i.length}const Z=new Uint32Array(n);X.forEach((i,j)=>Z.set(i,l[j][0]));h.setIndex(new T.BufferAttribute(Z,1));if(X.lv)l=X.lv.map(i=>l[i]);h.userData={l,I:h.index}}else h.setIndex(new T.BufferAttribute(b,1));const x=new T.Box3(),v=new T.Vector3();for(let i=0;i<b.length;i++)x.expandByPoint(v.fromArray(PT,b[i]*3));h.boundingBox=x;h.boundingSphere=x.getBoundingSphere(new T.Sphere());
const m=new T.Mesh(h,mat(k));m.name=k;m.pv=X.pv??-1;m.renderOrder=k==='soil'?4:k==='leaf'?2:0;m.castShadow=k!=='soil';m.receiveShadow=true;if(k==='leaf')m.customDepthMaterial=D3;m.matrixAutoUpdate=false;if(!one)parts[k].push(m);else{if(l){m.onBeforeRender=(r,s,c)=>lodOf(h,m,c,0);m.onBeforeShadow=(r,o,c)=>lodOf(h,m,c,1)}scene.add(m);parts[k].push(m)}}if(!one)scene.add(batch(parts[k]))}
// 움직이는 부품: 바깥 틀(자리·방향) 안에 안쪽 묶음(in)을 넣어 돌리거나 옮긴다
export const props={};
for(const [n,p] of Object.entries(M.props)){const g=new T.Group(),q=new T.Group();g.position.set(...p.at);g.rotation.y=p.yaw;g.add(q);g.in=q;g.home=g.position.clone();g.M=[];for(const [k,c] of Object.entries(p.parts)){const m=new T.Mesh(geom(c),mat(k));if(LT&&LO?.props?.[n]?.[k])m.geometry.setIndex(new T.BufferAttribute(farI(LO.props[n][k]),1));m.castShadow=m.receiveShadow=true;m.name=n+':'+k;q.add(m);g.M.push(m)}scene.add(g);props[n]=g}
// 땅 높이와 자리 밝기
const GR=M.grid,gz=dec(GR.z,GR.w*GR.h,1,2),gl=dec(GR.l,GR.w*GR.h,1,1);
const grid=(a,x,z)=>{const u=Math.max(0,Math.min(GR.w-1.001,(x-GR.x)/GR.d)),v=Math.max(0,Math.min(GR.h-1.001,(-z-GR.y)/GR.d)),i=u|0,j=v|0,f=u-i,g=v-j,o=j*GR.w+i;return (a[o]*(1-f)+a[o+1]*f)*(1-g)+(a[o+GR.w]*(1-f)+a[o+GR.w+1]*f)*g};
export const far={f:null};export const ground=(x,z)=>far.f&&z>13?far.f(x,z):grid(gz,x,z)/1000-10;   // far: 말 타기 들판의 땅 높이
export const shade=(x,z)=>{const v=grid(gl,x,z)/255;return Math.max(.28,Math.min(1,v*v*M.gm/.62))};
// 즉석에서 만드는 작은 물체(빵, 불꽃, 꽃가루 등)
export function mk(g,color,k='plain',gi=.62){const n=g.attributes.position.count,c=new T.Color(color),a=new Uint8Array(n*4),b=new Uint8Array(n*4),e=v=>Math.min(255,Math.sqrt(v/1.6)*255),l=Math.sqrt(gi/M.gm)*255;for(let i=0;i<n;i++){a.set([e(c.r),e(c.g),e(c.b),0],i*4);b.set([l,l,l*1.03,255],i*4)}g.setAttribute('tint',new T.BufferAttribute(a,4,true));g.setAttribute('gi',new T.BufferAttribute(b,4,true));if(!g.attributes.uv)g.setAttribute('uv',new T.BufferAttribute(new Float32Array(n*2),2));const m=new T.Mesh(g,mat(k));m.castShadow=m.receiveShadow=true;return m}
// ---- 풀 포기
{const P=[],Nn=[],U=[],I=[];let r=7;const rnd=()=>(r=(r*16807)%2147483647)/2147483647;for(let b=0;b<7;b++){const a=rnd()*6.28,x=(rnd()-.5)*.20,z=(rnd()-.5)*.20,h=.15+rnd()*.17,w=.0095+rnd()*.005,l=.05+rnd()*.10,o=P.length/3,c=Math.cos(a),s=Math.sin(a);
for(const [t,k] of [[0,1],[.4,.95],[.75,.6]])for(const e of [-1,1]){P.push(x+c*w*k*e-s*l*t*t,h*t,z+s*w*k*e+c*l*t*t);Nn.push(-s,.3,c);U.push(e*.5+.5,t)}P.push(x-s*l,h*.96,z+c*l);Nn.push(-s,.3,c);U.push(.5,1);I.push(o,o+1,o+3,o,o+3,o+2,o+2,o+3,o+5,o+2,o+5,o+4,o+4,o+5,o+6)}
const fy=.30;for(let k=0;k<7;k++){const a=k*6.283/7,o=P.length/3,c=Math.cos(a),s=Math.sin(a);for(const [d,w,y] of [[.008,.006,0],[.034,.015,.008],[.050,.006,.004]])for(const e of[-1,1]){P.push(c*d-s*w*e,fy+y,s*d+c*w*e);Nn.push(0,1,0);U.push(2,1)}I.push(o,o+1,o+3,o,o+3,o+2,o+2,o+3,o+5,o+2,o+5,o+4)}
{const o=P.length/3;P.push(0,fy+.016,0);Nn.push(0,1,0);U.push(3,1);for(let k=0;k<7;k++){const a=k*6.283/7;P.push(Math.cos(a)*.015,fy+.007,Math.sin(a)*.015);Nn.push(0,1,0);U.push(3,1);I.push(o,o+1+k,o+1+(k+1)%7)}}
const gA=M.grass,n=gA.n,a=dec(gA.a,n,6,2),gg=dec(gA.g,n,3,1),B=new Map(),v=new Float32Array(6);for(let i=0;i<n;i++){if((i*.618034)%1>Q.grass)continue;for(let j=0;j<6;j++)v[j]=a[i*6+j]/65535*gA.s[j]+gA.lo[j];if(Math.hypot(v[0]+11.3,v[2]+18.9)<1.35||Math.hypot(v[0]-7.75,v[2]+6.1)<.72||Math.hypot(v[0]+19.35,v[2]+39.75)<.66)continue;const fw=v[5]>.5,qs1=fw?44:11,q=Math.floor(v[0]/qs1)+','+Math.floor(v[2]/qs1)+(fw?'f':'');let b=B.get(q);if(!b)B.set(q,b={A:[],g:[],fw});b.A.push(...v);b.g.push(gg[i*3],gg[i*3+1],gg[i*3+2],255)}
const pos=new T.Float32BufferAttribute(P,3),nor=new T.Float32BufferAttribute(Nn,3),uvA=new T.Float32BufferAttribute(U,2),ind=new T.BufferAttribute(new Uint16Array(I),1),gm=dress(SM({roughness:.8,side:T.DoubleSide,envMapIntensity:.15}),{grass:1,leaf:1,extra:thru('.5')});parts.grass=[];const hi=Q.grass===1,lo=LT?.02:hi?.5:.35,FD=hi?46:32.4,SU=new Map(),tuft=b=>{const G=new T.InstancedBufferGeometry();G.setAttribute('position',pos);G.setAttribute('normal',nor);G.setAttribute('uv',uvA);G.setIndex(ind);const d=new T.InstancedInterleavedBuffer(new Float32Array(b.A),6);G.setAttribute('iA',new T.InterleavedBufferAttribute(d,4,0));G.setAttribute('iB',new T.InterleavedBufferAttribute(d,2,4));G.setAttribute('iG',new T.InstancedBufferAttribute(new Uint8Array(b.g),4,true));G.instanceCount=b.g.length/4;
const x=new T.Box3(),p=new T.Vector3();for(let i=0;i<b.A.length;i+=6)x.expandByPoint(p.set(b.A[i],b.A[i+1],b.A[i+2]));x.expandByScalar(.7);G.boundingBox=x;G.boundingSphere=x.getBoundingSphere(new T.Sphere());const m=new T.Mesh(G,gm),N=G.instanceCount,c=G.boundingSphere.center,rr=G.boundingSphere.radius;m.receiveShadow=true;m.renderOrder=1;m.d=()=>cam.position.distanceTo(c)-rr*.6;if(b.far)G.setDrawRange(0,60);else m.onBeforeRender=()=>{const d=Math.max(0,m.d());if(!b.fw)G.instanceCount=Math.max(1,Math.round(N*Math.max(lo,Math.min(1,LT?1-(d-4)/13:1-(d-(hi?16:9))/(hi?60:36)))));G.setDrawRange(0,b.fw?I.length:d>(LT?4:hi?20:11)?60:LT?75:105)};scene.add(m);parts.grass.push(m);return m};
// 멀어서 가장 성기게 그리는 칸 아홉은 한 번에 그린다(먼 칸이 쓰는 앞쪽 포기만 모아 둔 큰 칸)
for(const b of B.values()){const m=tuft(b);if(b.fw||LT)continue;const q=Math.floor(b.A[0]/33)+','+Math.floor(b.A[2]/33);let s=SU.get(q);if(!s)SU.set(q,s={A:[],g:[],far:1,L:[]});const n=Math.max(1,Math.round(b.g.length/4*lo));for(let i=0;i<n*6;i++)s.A.push(b.A[i]);for(let i=0;i<n*4;i++)s.g.push(b.g[i]);s.L.push(m)}
for(const s of SU.values())if(s.L.length>1)s.m=tuft(s);
farGrass=LT?()=>{for(const m of parts.grass)m.layers.mask=m.d&&m.d()>17?0:1}:()=>{for(const s of SU.values())if(s.m){const f=s.L.every(m=>m.d()>FD);s.m.layers.mask=+f;for(const m of s.L)m.layers.mask=+!f}}}
// ---- 후처리: 번짐빛, 필름 색조, 가장자리
const HF={type:T.HalfFloatType,depthBuffer:false},rt=new T.WebGLRenderTarget(8,8,{type:T.HalfFloatType,samples:Q.msaa}),mip=[2,4,8,16,32].map(()=>[new T.WebGLRenderTarget(8,8,HF),new T.WebGLRenderTarget(8,8,HF)]);
const tri=new T.BufferGeometry();tri.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3));const oc=new T.OrthographicCamera(),vs='varying vec2 v;void main(){v=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}';
const pass=(f,u)=>{const m=new T.ShaderMaterial({uniforms:u,vertexShader:vs,fragmentShader:'varying vec2 v;'+f,depthTest:false,depthWrite:false});const e=new T.Mesh(tri,m);e.frustumCulled=false;const s=new T.Scene();s.add(e);return{u,to(t){R.setRenderTarget(t);R.render(s,oc)}}};
const down=pass(`uniform sampler2D t;uniform vec2 p;uniform float f;void main(){vec3 c=vec3(0.);for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){vec3 s=min(texture2D(t,v+vec2(i,j)*p).rgb,vec3(9.));c+=s*(i==0?2.:1.)*(j==0?2.:1.);}c/=16.;if(f>.5){float l=max(c.r,max(c.g,c.b));c*=smoothstep(.95,1.9,l);}gl_FragColor=vec4(c,1.);}`,{t:{value:null},p:{value:new T.Vector2()},f:{value:0}});
const up=pass(`uniform sampler2D t,b;uniform vec2 p;void main(){vec3 c=vec3(0.);for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++)c+=texture2D(t,v+vec2(i,j)*p).rgb*(i==0?2.:1.)*(j==0?2.:1.);gl_FragColor=vec4(c/16.*.85+texture2D(b,v).rgb,1.);}`,{t:{value:null},b:{value:null},p:{value:new T.Vector2()}});
const out=pass(`uniform sampler2D t,b;uniform float e,asp,fade;
vec3 aces(vec3 c){const mat3 a=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777),o=mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602);c=a*c;c=(c*(c+.0245786)-.000090537)/(c*(.983729*c+.4329510)+.238081);return clamp(o*c,0.,1.);}
float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
void main(){vec3 c=texture2D(t,v).rgb+texture2D(b,v).rgb*.10;c*=e;c=aces(c);float l=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(l),c,1.16);c=mix(c*vec3(.95,.98,1.07),c*vec3(1.035,1.0,.955),smoothstep(.05,.6,l));
vec2 q=(v-.5)*vec2(asp,1.);c*=1.-.20*smoothstep(.45,1.05,length(q));c=clamp(c,0.,1.);c=mix(c*12.92,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c));gl_FragColor=vec4(c*(1.-fade)+(h(gl_FragCoord.xy)-.5)/255.,1.);}`,{t:{value:rt.texture},b:{value:mip[0][1].texture},e:{value:+(qs.get('e')||1.2)},asp:{value:1.6},fade:{value:0}});

export const post={down,up,out,rt};
let scale=1,box='';export function size(){const w=innerWidth,h=innerHeight,d0=Math.min(devicePixelRatio,+qs.get('dpr')||Math.min(Q.dpr,Math.max(1,Math.sqrt(Q.max/(w*h))))),d=d0*scale,k=w+'x'+h+'x'+(LT?d:d0);/* 화질을 낮출 때는 안쪽 그림만 작게. 화면 칸 크기는 창이 바뀔 때만 바꾼다 */if(k!==box){box=k;R.setPixelRatio(LT?d:d0);R.setSize(w,h,false)}cam.aspect=w/h;cam.updateProjectionMatrix();if(LT)return;const W=Math.round(w*d),H=Math.round(h*d);rt.setSize(W,H);mip.forEach((m,i)=>m.forEach(t=>t.setSize(Math.max(2,W>>(i+1)),Math.max(2,H>>(i+1)))));out.u.asp.value=w/h}
// 아주 가볍게에서는 화덕 불빛 하나를 꼭짓점 셰이더에 바로 넘긴다
export const fireLight=l=>{if(LT){uFr.value.copy(l.position);uFc.value.copy(l.color).multiplyScalar(l.intensity/Math.PI)}};
export const setScale=v=>{scale=v;size()};export const getScale=()=>scale;
addEventListener('resize',size);size();
// 화면에서 반지름 1.3점(지름 약 0.5mm)도 안 되는 것은 그리지 않는다. 그림자에는 손대지 않는다. 끄기 = ?notiny=1
const TINY=/[?&]notiny/.test(location.search)?0:1.3,tp=new T.Vector3(),ts=T.Frustum.prototype.intersectsSphere,sr=R.shadowMap.render;let tn=0;
T.Frustum.prototype.intersectsSphere=function(s){return ts.call(this,s)&&!(tn&&(s.radius*tn<s.center.distanceTo(tp)||VB&&hid(s.center.x,s.center.y,s.center.z,s.radius)))};
R.shadowMap.render=function(){const k=tn;tn=0;sr.apply(this,arguments);tn=k};
const E0=out.u.e.value;
export function draw(c0=cam){farGrass();if(LT){const e=out.u.e.value,f=1-out.u.fade.value;R.toneMappingExposure=uE.value=e*f**2.2;sky.material.uniforms.f.value=(e/E0)**.45*f}R.setRenderTarget(lab.post&&!LT?rt:null);tn=TINY&&c0.isPerspectiveCamera?innerHeight/2/Math.tan(c0.fov*Math.PI/360)/TINY:0;c0.updateMatrixWorld();tp.setFromMatrixPosition(c0.matrixWorld);if(PV&&tn&&lab.pvs)spot(tp);R.info.render.frame++;R.render(scene,c0);tn=0;   // 장 번호를 하나 더 올린다: 안 그러면 그림자를 그린 바로 다음 장에서 three.js가 새로 갈아 끼운 꼭짓점 자료를 건너뛴다(후처리가 없는 lite에서 안장 얹은 말이 까맣게 남았음)
 VB=null;if(!lab.post||LT)return;let s=rt;mip.forEach((m,i)=>{down.u.t.value=s.texture;down.u.p.value.set(1/s.width,1/s.height);down.u.f.value=i?0:1;down.to(m[0]);s=m[0]});
let c=mip[4][0];for(let i=3;i>=0;i--){up.u.t.value=c.texture;up.u.b.value=mip[i][0].texture;up.u.p.value.set(1/c.width,1/c.height);up.to(mip[i][1]);c=mip[i][1]}out.to(null)}
export const texReady=(async()=>{for(;;){if(TX.end>=TX.n)return bar(1);await new Promise(r=>setTimeout(r,40))}})();
// 첫 화면이 열리기 전에 셰이더와 그림을 모두 그래픽 칩에 올려 둔다. 처음 가는 곳에서 멈칫하지 않게
// (메모리가 적은 기기를 생각해 화면에서 이미 쓰기로 한 재질만 올린다). 끄기 = ?nowarm
export const warm=async()=>{if(qs.has('nowarm'))return;try{const S=new Set();scene.traverse(o=>{for(const m of o.material?[].concat(o.material):[]){for(const k in m){const t=m[k];if(t?.isTexture&&!t.isRenderTargetTexture&&!t.isCubeTexture&&(t.image?.width||t.image?.data))S.add(t)}}});
 for(const t of [...S].sort((a,b)=>b.image.width*b.image.height-a.image.width*a.image.height))R.initTexture(t);
 const old=R.getRenderTarget();R.setRenderTarget(LT?null:rt);const p=R.compileAsync(scene,cam);R.setRenderTarget(old);await Promise.race([p,new Promise(r=>setTimeout(r,6000))])}catch(e){console.warn('예열을 건너뜀',e)}};
