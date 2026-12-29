// 속도 재기: 주소에 ?speed=1 이 있을 때만. 성을 더 넓혀도 되는지 이 기기에서 직접 잰다. 밖으로 보내는 것은 없다
import {T,scene,cam,parts,Qname,setScale,batch} from './engine.js';import {me} from './player.js';import {$,el,wait,card} from './core.js';
const V=[['성 들머리',[0,1.6,6],[0,4,-30]],['안마당',[-2,1.5,-27],[4,3,-44]],['뒤쪽 안마당',[8.4,1.5,-38.5],[3,2.6,-60]],['성벽 끝 망루',[-28,7.8,-31],[6,3,-44]]];
const frames=ms=>new Promise(r=>{const L=[];let a=0,s=0;const f=t=>{if(document.hidden){a=0}else{if(a)L.push(t-a);a=t}s||=t;t-s<ms?requestAnimationFrame(f):r(L)};requestAnimationFrame(f)});
const fps=L=>L.length?1000/(L.reduce((a,b)=>a+b,0)/L.length):0;
// 문으로 나뉜 마당이 하나 더 있는 것처럼: 뒤쪽 안마당의 돌·나무·풀을 한 벌 더 그린다
function extra(){const g=new T.Group(),c=new T.Vector3();for(const k in parts){const U=[];for(const m of parts[k]){if(!m.geometry.boundingBox)continue;m.geometry.boundingBox.getCenter(c);if(c.z>-38||c.z<-68||Math.abs(c.x)>30)continue;const u=m.geometry.userData.l;g.tri=(g.tri||0)+(u?u[0][1]:m.geometry.index?m.geometry.index.count:m.geometry.attributes.position.count)/3;if(!m.parent){U.push(m);continue}const q=new T.Mesh(m.geometry,m.material);q.castShadow=m.castShadow;q.receiveShadow=m.receiveShadow;q.customDepthMaterial=m.customDepthMaterial;q.onBeforeRender=m.onBeforeRender;q.onBeforeShadow=m.onBeforeShadow;q.position.z=-37;g.add(q)}if(U.length)g.add(batch(U,-37))}scene.add(g);return g}
export async function run(){me.cine=true;me.lock=2;$('#hud').hidden=true;const bar=el('<div class="speedbar"></div>',document.body),n=V.length*2+1;let i=0;
 const one=async v=>{bar.innerHTML=`속도를 재고 있어요 <b>${++i}</b> / ${n}<br><small>화면을 만지지 말고 잠깐만 기다려 주세요.</small>`;cam.position.set(...v[1]);cam.lookAt(...v[2]);cam.fov=58;cam.updateProjectionMatrix();await wait(.9);return fps(await frames(3000))};
 const go=async()=>{const L=[];for(const v of V)L.push(await one(v));return L};setScale(1);const A=await go(),X=extra();await wait(.8);const B=await go();scene.remove(X);
 const lo=A.indexOf(Math.min(...A));setScale(.64);const C=await one(V[lo]);setScale(1);bar.remove();
 const a=Math.min(...A),b=Math.min(...B),R=a>=40&&b>=35?['여유 있어요','마당을 하나 더 지어도 이 기기에서 부드럽게 움직여요.','#2f8f5b']:a>=27||C>=27?['지금 크기는 괜찮아요','더 지으려면 <em>멀리 있는 곳을 쉬게 하는 손질</em>을 먼저 해야 해요.','#c98412']:['지금도 버거워요','넓히기 전에 <em>가볍게 만드는 일</em>이 먼저예요.','#c2412f'];
 const r=v=>Math.round(v),row=(t,x,y)=>`<tr><td>${t}</td><td>${x}</td><td>${y}</td></tr>`;window.__speed={A,B,C,tri:X.tri,q:Qname,R:R[0]};
 await card('속도 재기 결과',`<div class="speed"><p class="v" style="background:${R[2]}">${R[0]}</p><p>${R[1]}</p><table><tr><th>1초에 그린 횟수</th><th>지금 성</th><th>마당이 하나 더 있을 때</th></tr>${V.map((v,j)=>row(v[0],r(A[j]),r(B[j]))).join('')}</table><p class="s">가장 느린 곳에서 화질을 자동으로 낮추면 ${r(C)}번이에요.<br>30번이 넘으면 놀이에 알맞고, 60번이면 아주 부드러워요.<br>화질 ${{high:'아름답게',low:'가볍게',lite:'아주 가볍게'}[Qname]} · 화면 ${innerWidth}×${innerHeight} · 선명도 ${Math.round(devicePixelRatio*100)/100}배</p><p><b>이 화면을 사진으로 찍어 보내 주세요.</b></p></div>`);
 location.search=''}
