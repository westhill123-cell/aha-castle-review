// 새 다솜이: 몸·머리카락은 원본(면만 줄임). 머리는 VRoid 샘플 모델 HairSample_Female(CC0)의 얼굴 조각(코·입술·눈꺼풀·턱)과 표정 모양을 그대로 옮긴 것
import * as T from '../lib/three.module.js';import {makeGirl} from './girl.js';
const lin=Float32Array.from({length:256},(_,i)=>i<11?i/3294.6:((i/255+.055)/1.055)**2.4);
function geo(dv,o,n,Q=20000){const p=new Float32Array(n*3),m=new Float32Array(n*3),c=new Float32Array(n*3),j=new Uint16Array(n*4),w=new Float32Array(n*4);
 for(let i=0;i<n;i++,o+=16){for(let q=0;q<3;q++){p[3*i+q]=dv.getInt16(o+q*2,true)/Q;m[3*i+q]=dv.getInt8(o+6+q)/127;c[3*i+q]=lin[dv.getUint8(o+9+q)]}j[4*i]=dv.getUint8(o+12);j[4*i+1]=dv.getUint8(o+13);w[4*i+1]=dv.getUint8(o+14)/255;w[4*i]=1-w[4*i+1]}
 const g=new T.BufferGeometry();for(const[k,a,s]of[['position',p,3],['normal',m,3],['color',c,3],['skinIndex',j,4],['skinWeight',w,4]])g.setAttribute(k,new T.BufferAttribute(a,s));return g}
// 한글 한 글자 → 입 모양 차례. 홀소리마다 모델이 가진 입 모양(아·이·우·에·오)을 섞고, ㅁㅂㅍ 은 입술을 붙인다
const M=(a,i,u,e,o)=>({a,i,u,e,o}),A=M(.85,0,0,0,0),EO=M(.38,0,0,0,.42),O=M(0,0,0,0,.85),U=M(0,0,.9,0,0),EU=M(0,.55,0,0,0),I=M(0,.85,0,0,0),AE=M(.15,0,0,.8,0),SHUT=M(0,0,0,0,0);
const V=[[A],[AE],[I,A],[I,AE],[EO],[AE],[I,EO],[I,AE],[O],[O,A],[O,AE],[O,AE],[I,O],[U],[U,EO],[U,AE],[U,I],[I,U],[EU],[EU,I],[I]];
export function script(text){const q=[];let e=0;const add=(k,d)=>{e+=d;q.push([k,e])};
 for(const c of text.normalize()){const n=c.codePointAt(0)-0xac00;if(n<0||n>=11172){add(SHUT,/\s/.test(c)?.05:.26);continue}
  if([6,7,8,17].includes(Math.floor(n/588)))add(SHUT,.06);const v=V[Math.floor(n/28)%21],end=[16,17,18,26].includes(n%28);if(v[1])add(v[0],.055);add(v.at(-1),(v[1]?.10:.145)-(end?.03:0));if(end)add(SHUT,.06)}add(SHUT,.2);return q}
const FORCE={a:A,o:O,i:I,e:AE,u:U,eo:EO,'':SHUT};
// 말하기·깜빡임·웃음의 시간표. 새·이전 다솜이가 함께 쓴다
export function mind(){const F={cues:[],t:0,blink:1.5,mood:'',wave:0,waveTo:0,walk:0,walkTo:0,force:null,shut:null,lid:0,joy:0,smile:0,open:0,m:M(0,0,0,0,0),say(s){F.cues=script(s);F.t=0},
 step(dt){let k=SHUT;if(F.cues.length){F.t+=dt;const c=F.cues.find(q=>q[1]>F.t);if(c)k=c[0];else F.cues=[]}F.talking=F.cues.length>0;if(FORCE[F.force])k=FORCE[F.force];
  const f=1-Math.exp(-24*dt),e=1-Math.exp(-7*dt),glad=F.mood?1:0;for(const q in F.m)F.m[q]+=(k[q]-F.m[q])*f;F.open=Math.min(1,F.m.a+F.m.o*.8+F.m.i*.4+F.m.e*.6+F.m.u*.3);
  F.blink-=dt;if(F.blink<-.18)F.blink=1.8+Math.random()*3.2;F.smile+=((F.talking||F.force?0:glad)-F.smile)*e;F.joy+=(glad*(F.talking?0:1)-F.joy)*(1-Math.exp(-12*dt));F.lid=F.shut??(F.blink<0?Math.sin(Math.PI*Math.min(1,-F.blink/.18))**.6:0);
  F.wave+=(F.waveTo-F.wave)*e;F.walk+=(F.walkTo-F.walk)*e}};return F}
export async function load(who='doll'){const get=async f=>{const r=await fetch(new URL(f,import.meta.url));if(!r.ok)throw Error(f+' '+r.status);return r},[b,tex]=await Promise.all([get(`./${who}.bin?v=4`).then(r=>r.arrayBuffer()),new T.TextureLoader().loadAsync(new URL(`./${who}.webp?v=4`,import.meta.url).href)]);
 const dv=new DataView(b),h=dv.getUint32(0,true),d=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,h)));let o=4+h;const[nb,fb]=d.body,S=d.q||20000,g=geo(dv,o,nb,S);o+=nb*16;g.setIndex(new T.BufferAttribute(new Uint16Array(b.slice(o,o+fb*6)),1));o+=fb*6;o+=(4-(nb*16+fb*6)%4)%4;const G=makeGirl(d.rig,g);
 const[n,i0,i1,nf]=d.doll,take=(C,k)=>{const a=new C(b.slice(o,o+k*C.BYTES_PER_ELEMENT));o+=k*C.BYTES_PER_ELEMENT;return a},f3=()=>new T.BufferAttribute(Float32Array.from(take(Int16Array,n*3),v=>v/S),3),P=f3(),MD=d.morph.map((k,q)=>{const a=new Float32Array(n*3),o=k==='open'?nf:0,c=k==='open'?n-nf:nf,v=take(Int16Array,c*3);for(let i=0;i<c*3;i++)a[o*3+i]=v[i]/S;return new T.BufferAttribute(a,3)}),uv=new T.BufferAttribute(take(Uint16Array,n*2),2,true),I=take(Uint16Array,i0+i1),N=new T.BufferAttribute(Float32Array.from(take(Int8Array,n*3),v=>v/127),3),CV=Float32Array.from(take(Uint8Array,n*3),v=>lin[v]),JJ=take(Uint8Array,n*2),W=take(Uint8Array,n),j=new Uint16Array(n*4),w=new Float32Array(n*4);
 for(let i=0;i<n;i++){j[4*i]=JJ[2*i];j[4*i+1]=JJ[2*i+1];w[4*i+1]=W[i]/255;w[4*i]=1-w[4*i+1]}
 Object.assign(tex,{flipY:false,colorSpace:T.SRGBColorSpace,anisotropy:8});const at={position:P,normal:N,uv,color:new T.BufferAttribute(CV,3),skinIndex:new T.BufferAttribute(j,4),skinWeight:new T.BufferAttribute(w,4)};
 const part=(a,c,m)=>{const q=new T.BufferGeometry();for(const k in at)q.setAttribute(k,at[k]);q.setIndex(new T.BufferAttribute(I.slice(a,a+c),1));q.morphAttributes.position=MD;q.morphTargetsRelative=true;const s=new T.SkinnedMesh(q,m);s.frustumCulled=false;G.group.add(s);s.updateMatrixWorld(true);s.bind(G.mesh.skeleton,new T.Matrix4());return s};
 const face=part(0,i0,new T.MeshStandardMaterial({map:tex,vertexColors:true,roughness:.5,emissive:'#fff',emissiveMap:tex,emissiveIntensity:.18})),eyes=part(i0,i1,new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-12}));face.castShadow=face.receiveShadow=true;eyes.renderOrder=2;
 const ix=Object.fromEntries(d.morph.map((k,i)=>[k,i])),set=(k,v)=>{face.morphTargetInfluences[ix[k]]=eyes.morphTargetInfluences[ix[k]]=v};
 return{group:G.group,face,eyes,tris:fb+(i0+i1)/3,update(t,F){for(const k in F.m)set(k,F.m[k]);set('joy',F.joy);set('close',Math.max(0,F.lid-F.joy));set('happy',F.smile*.75);set('fun',.85*(1-F.smile)*(1-F.open*.6));G.update(t,{talk:F.talking?.45:0,happy:F.mood?1:0,wave:F.wave,walk:F.walk});
  // 손: 쉴 때는 손바닥이 몸쪽, 흔들 때는 손목을 돌려 손바닥이 앞으로
  const w=F.wave,q=w*w*(3-2*w);set('open',q);for(const[k,s]of[['L',1],['R',-1]]){const h=G.bones['hand.'+k],v=s>0?q:0;h.rotation.order='ZYX';h.rotation.set(-.03*(1-v)+.03*Math.sin(t*1.3+s),s*1.35*v,s*(-.06*(1-v)+v*(.10+.16*Math.sin(t*6.63-.8))))}}}}
