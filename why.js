// 무엇이 느린지 가리기: 주소에 ?speed=why 가 있을 때만. 들머리 한 자리에서 하나씩 빼 보며 잰다. 밖으로 보내는 것은 없다
import {R,scene,cam,sun,sky,lab,setScale,Qname,LT,qs} from './engine.js';import {me} from './player.js';import {$} from './core.js';import {list} from './people.js';
const ra=window.requestAnimationFrame.bind(window),gl=R.getContext(),X=gl.getExtension('EXT_disjoint_timer_query_webgl2');let js=0,on=false,G=[];
// 한 장마다 자바스크립트가 쓴 시간과(되는 기기에서만) 그림 칩이 쓴 시간을 함께 잰다
window.requestAnimationFrame=f=>ra(t=>{const a=performance.now(),q=on&&X&&f.name==='tick'?gl.createQuery():null;if(q)gl.beginQuery(X.TIME_ELAPSED_EXT,q);f(t);if(q){gl.endQuery(X.TIME_ELAPSED_EXT);G.push(q)}if(on)js+=performance.now()-a});
// go(걸린 시간들, 처음부터 지난 시간)이 참을 돌려줄 때까지 장 사이 시간을 모은다
const gaps=go=>new Promise(r=>{const L=[];let a=0,s=0;const f=t=>{if(document.hidden)a=0;else{if(a)L.push(t-a);a=t}s||=t;go(L,t-s)?r(L):ra(f)};ra(f)});
const calm=(L,t)=>{const q=L.slice(-4);return t>15000||t>1200&&q.length>3&&Math.max(...q)<1.6*Math.min(...q)+8};
const chip=async()=>{if(!G.length)return null;for(let i=0;i<20&&!gl.getQueryParameter(G.at(-1),gl.QUERY_RESULT_AVAILABLE);i++)await new Promise(r=>ra(r));const bad=gl.getParameter(X.GPU_DISJOINT_EXT);let s=0,n=0;for(const q of G){if(gl.getQueryParameter(q,gl.QUERY_RESULT_AVAILABLE)){s+=gl.getQueryParameter(q,gl.QUERY_RESULT)/1e6;n++}gl.deleteQuery(q)}G=[];return bad||!n?null:s/n};
// 빼 보는 것들. 하나하나 되돌리는 일을 돌려준다
const hide=ok=>()=>{const S=[];scene.traverse(o=>{if((o.isMesh||o.isPoints||o.isLine||o.isSprite)&&ok(o)){S.push([o,o.layers]);o.layers={mask:0,test:()=>false}}});return()=>S.forEach(([o,l])=>o.layers=l)};   // 풀은 장마다 층 번호를 스스로 다시 적으므로 층을 통째로 바꿔 끼운다
const folk=new Set();for(const a of list)a.root.traverse(o=>folk.add(o));
const scale=v=>()=>{setScale(v);return()=>setScale(1)},off=k=>()=>{lab[k]=false;return()=>lab[k]=true};
const rest=()=>{const f=R.shadowMap.render;R.shadowMap.render=()=>{};return()=>R.shadowMap.render=f},dark=()=>{sun.castShadow=false;return()=>sun.castShadow=true};
const flat=()=>{const S=new Map();scene.traverse(o=>{for(const m of[o.material].flat())if(m&&(m.normalMap||m.roughnessMap)&&!S.has(m)){S.set(m,[m.normalMap,m.roughnessMap]);m.normalMap=m.roughnessMap=null;m.needsUpdate=true}});return()=>{for(const[m,[n,r]]of S){m.normalMap=n;m.roughnessMap=r;m.needsUpdate=true}}};
const all=(...F)=>()=>{const B=F.map(f=>f());return()=>B.reverse().forEach(b=>b())},grass=hide(o=>o.geometry.attributes.iA);
const V=qs.has('notidy')?[['점 번호를 모으기 전',null]]:[['새로 만든 판',null],['그림자 그리기 쉼',rest],['그림자 모두 뺌',dark],['풀 뺌',grass],['사람·동물 뺌',hide(o=>folk.has(o))],['선명도 0.64배',scale(.64)],['선명도 0.4배',scale(.4)],['돌결 무늬 뺌',flat],['빛 번짐 손질 뺌',off('post')],['묶어 그리기 뺌',off('multi')],['그림자·풀·돌결·손질 뺌',all(dark,grass,flat,off('post'))],['하늘만 그림',hide(o=>o!==sky)],['새로 만든 판 한 번 더',null]].flatMap(v=>!LT?[v]:/^돌결|^빛/.test(v[0])?[]:/^묶어/.test(v[0])?[v,['보이는 곳만 그리기 뺌',off('pvs')]]:[v]);
export async function run(){me.cine=true;me.lock=2;$('#hud').hidden=true;cam.position.set(0,1.6,6);cam.lookAt(0,4,-30);cam.fov=58;cam.updateProjectionMatrix();setScale(1);
 const O=window.__why={i:0,n:V.length,name:'',rows:[],q:Qname,chip:!!X,done:false};
 for(const[name,f]of V){O.i++;O.name=name;const back=f&&f();await gaps(calm);js=0;G=[];on=true;const L=await gaps((L,t)=>t>8000||t>2600&&L.length>11);on=false;O.rows.push([name,1000/(L.reduce((a,b)=>a+b,0)/L.length),js/(L.length+1),await chip()]);if(back)back()}
 O.done=true}
