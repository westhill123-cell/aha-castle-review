// 종이접기 인물 2차: 머리카락·옷은 각진 종이, 얼굴 살갗만 매끈한 곡면, 표정은 모두 그림
const V='ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ';
export function script(text){const q=[];let e=0;const add=(k,d)=>{e+=d;q.push([k,e])};for(const c of text.normalize()){const n=c.codePointAt(0)-0xac00;if(n>=0&&n<11172){if([6,7,8].includes(Math.floor(n/588)))add('',.05);const v=V[Math.floor(n/28)%21];add('ㅗㅛㅜㅠㅚㅟ'.includes(v)?'o':'ㅣㅡㅔㅐㅖㅒㅢㅙㅞ'.includes(v)?'i':'a',.135)}else add('',/\s/.test(c)?.05:.24)}add('',.2);return q}
// 얼굴 그림의 칸(가로·세로 0~1): facetex.py 와 같은 차례
const EYE={open:[0,0],half:[.5,0],shut:[0,.25],happy:[.5,.25]},MOUTH={closed:[0,.5],small:[.25,.5],wide:[.5,.5],round:[.75,.5],ee:[0,.625],smile:[.25,.625]};
export const FRAME={'':'closed',a:'wide',o:'round',i:'ee',smile:'smile',small:'small'};
// 매끈한 얼굴 재질: 살색 위에 홍조·눈·입 그림을 정면 투영으로 덧그린다. 눈·입은 칸 번호만 바꿔 끼운다
function skin(T,d){const tex=new T.Texture(),u={tFace:{value:tex},uSkin:{value:new T.Vector3(...[1,3,5].map(i=>parseInt(d.skin.slice(i,i+2),16)/255))},uEye:{value:new T.Vector2(...EYE.open)},uMouth:{value:new T.Vector2(...MOUTH.closed)}};
 Object.assign(tex,{flipY:false,premultiplyAlpha:true,anisotropy:8,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter});
 const im=new Image(),ready=new Promise((ok,no)=>{im.onload=()=>{tex.image=im;tex.needsUpdate=true;ok()};im.onerror=()=>no(Error('얼굴 그림을 읽지 못했습니다: '+d.tex))});im.src=new URL('./'+d.tex,import.meta.url).href;
 const m=new T.MeshStandardMaterial({roughness:.78,metalness:0});
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,u);s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec3 q;attribute float ao;varying vec3 vQ;varying float vO;').replace('#include <begin_vertex>','#include <begin_vertex>\nvQ=q;vO=ao;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
uniform sampler2D tFace;uniform vec3 uSkin;uniform vec2 uEye,uMouth;varying vec3 vQ;varying float vO;
vec3 lay(vec3 c,vec2 o,vec2 size,vec2 tile,vec2 span){vec2 p=(vec2(vQ.x,-vQ.y)-o)/size;vec4 t=texture2D(tFace,tile+clamp(p,.004,.996)*span);return mix(c,t.rgb+c*(1.-t.a),step(0.,vQ.z));}`).replace('#include <color_fragment>',`vec3 f=lay(uSkin,vec2(-.25),vec2(.5),vec2(0.,.75),vec2(.25));f*=pow(vec3(vO),vec3(.20,.36,.42));f=lay(f,vec2(-.2,-.11),vec2(.4,.2),uEye,vec2(.5,.25));f=lay(f,vec2(-.1,.085),vec2(.2,.1),uMouth,vec2(.25,.125));
diffuseColor.rgb=mix(f/12.92,pow((f+.055)/1.055,vec3(2.4)),step(.04045,f))*mix(1.,vO,.12);`).replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=diffuseColor.rgb*.17;')};
 return{m,u,ready}}
// 한 사람 = 종이 메시 1개 + 매끈한 얼굴 메시 1개(머리뼈에 붙음). 표정에는 움직이는 입체가 없다
export function make(T,d,mat){
 const n=d.p.length/3,g=new T.BufferGeometry(),at=(g,k,a,s)=>g.setAttribute(k,new T.BufferAttribute(new Float32Array(a),s));at(g,'position',d.p,3);at(g,'color',d.c.map(v=>(v/255)**2),3);
 const si=new Uint8Array(n*4),sw=new Float32Array(n*4);for(let i=0;i<n;i++){si[i*4]=d.b[i];sw[i*4]=1}g.setAttribute('skinIndex',new T.BufferAttribute(si,4));g.setAttribute('skinWeight',new T.BufferAttribute(sw,4));g.computeVertexNormals();
 const B=d.J.map((j,i)=>{const b=new T.Bone(),p=d.par[i];b.position.set(...(p<0?j:j.map((v,k)=>v-d.J[p][k])));b.home=b.position.clone();return b});d.par.forEach((p,i)=>p<0||B[p].add(B[i]));
 const root=new T.Group();root.add(B[0]);root.updateMatrixWorld(true);const m=new T.SkinnedMesh(g,mat);m.bind(new T.Skeleton(B),new T.Matrix4());m.castShadow=m.receiveShadow=true;m.frustumCulled=false;root.add(m);
 const fg=new T.BufferGeometry(),K=skin(T,d);at(fg,'position',d.f.p,3);at(fg,'normal',d.f.n,3);at(fg,'q',d.f.q,3);at(fg,'ao',d.f.o,1);fg.setIndex(d.f.i);const fm=new T.Mesh(fg,K.m);fm.castShadow=fm.receiveShadow=true;B[2].add(fm);
 const F={root,mesh:m,face:fm,b:B,d,ready:K.ready,force:null,mood:'',cues:[],t:0,blink:1.5,eye:'open',mouth:'closed',say(s){F.cues=script(s);F.t=0},get talking(){return F.cues.length>0},
  step(dt,time){let k='';if(F.cues.length){F.t+=dt;const i=F.cues.findIndex(q=>q[1]>F.t);if(i>=0){const c=F.cues[i],a=i?F.cues[i-1][1]:0,p=F.cues[i-1]?.[0]??'',nx=F.cues[i+1]?.[0]??'';k=c[0];   // 크게 벌리기 앞뒤에 '살짝 벌림'을 끼워 툭툭 끊기지 않게
     if(k==='a'&&(F.t-a<.035&&p!=='a'||c[1]-F.t<.04))k='small';else if(!k&&nx&&c[1]-a>.1&&c[1]-F.t<.035)k='small'}else F.cues=[]}
   if(!F.cues.length&&F.mood)k=F.mood;if(F.force!==null)k=F.force;
   F.blink-=dt;if(F.blink<-.17)F.blink=1.8+Math.random()*3.2;const b=F.blink<0?(F.blink>-.04||F.blink<-.13?.5:1):0,s=F.shut??b;F.mouth=FRAME[k];F.eye=s>.75?(k==='smile'?'happy':'shut'):s>.25?'half':'open';K.u.uMouth.value.set(...MOUTH[F.mouth]);K.u.uEye.value.set(...EYE[F.eye]);
   const t=F.cues.length>0,br=Math.sin(time*1.9);if(!F.still){B[1].rotation.x=.012*br;B[2].rotation.set(t?.05*Math.sin(time*5):.015*br,.05*Math.sin(time*.7),t?.05*Math.sin(time*2.3):0);B[5].rotation.x=t?-.22-.16*Math.sin(time*3.1):0;B[3].rotation.x=t?-.05*Math.sin(time*2.2):0}}};
 return F}
export const paper=T=>new T.MeshStandardMaterial({vertexColors:true,flatShading:true,roughness:.92,metalness:0});
// 은은한 스튜디오 조명
export function studio(T,scene,size=1024){scene.background=new T.Color('#e9e2d6');scene.add(new T.HemisphereLight('#fdf8f2','#dccab8',1.75));const k=new T.DirectionalLight('#fff3e4',1.75);k.position.set(-1.7,3.2,2.8);k.castShadow=true;k.shadow.mapSize.set(size,size);Object.assign(k.shadow.camera,{left:-1.6,right:1.6,top:2,bottom:-1,near:.5,far:9});k.shadow.camera.updateProjectionMatrix();k.shadow.radius=6;k.shadow.normalBias=.012;scene.add(k);const r=new T.DirectionalLight('#dfe8f5',.7);r.position.set(2.5,1.6,-1.8);scene.add(r);
 const f=new T.Mesh(new T.CircleGeometry(6,40).rotateX(-Math.PI/2),new T.ShadowMaterial({color:'#8a7358',opacity:.26}));f.receiveShadow=true;scene.add(f);return k}
