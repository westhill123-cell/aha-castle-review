// 투구 만들기와 시험: 쇠판을 말아 몸통 → 윗면 고르기 → 앞판 붙이기 → 찰흙 공에 씌우고 자루를 떨어뜨려 견주기 → 써 보기
import {T,scene,cam,M,ground,mk,newMat} from './engine.js';import {A} from './town.js';import {S} from './sound.js';import {tidy,puff} from './fx.js';import {block,me} from './player.js';
import {el,save,store,tween,wait,ease,loops,cine,cineEnd,fade,say,ask,stage,report,up} from './core.js';import {pull,beat} from './grip.js';import {loc,done} from './acts.js';import {box,ball,rod,span,face} from './kit.js';
const P=Math.PI,FO=M.crane.forge,fo=loc([FO[0],FO[1],FO[2]],FO[3]),YAW=FO[3],R=.205,H=.34,DOME=.15,BR='#c9a13a',clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
// ---- 투구 모형
export function grid(nu,nv,wrap){const g=new T.BufferGeometry(),n=(nu+1)*(nv+1),I=[];for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=j*(nu+1)+i,b=a+nu+1;I.push(a,a+1,b,a+1,b+1,b)}g.setAttribute('position',new T.BufferAttribute(new Float32Array(n*3),3));g.setAttribute('normal',new T.BufferAttribute(new Float32Array(n*3),3));g.setIndex(I);
 g.lay=f=>{const p=g.attributes.position;for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++)p.setXYZ(j*(nu+1)+i,...f(i/nu,j/nv));p.needsUpdate=true;g.computeVertexNormals();if(wrap){const q=g.attributes.normal;for(let j=0;j<=nv;j++){const a=j*(nu+1),b=a+nu,v=new T.Vector3(q.getX(a)+q.getX(b),q.getY(a)+q.getY(b),q.getZ(a)+q.getZ(b)).normalize();q.setXYZ(a,v.x,v.y,v.z);q.setXYZ(b,v.x,v.y,v.z)}}};return g}
// 재질이 같은 조각을 한 덩어리로 (그리는 횟수를 줄인다)
export function fuse(L){const B=new Map();for(const m of L){m.updateMatrix();const g=m.geometry.index?m.geometry.toNonIndexed():m.geometry.clone();g.applyMatrix4(m.matrix);B.has(m.material)?B.get(m.material).push(g):B.set(m.material,[g]);m.geometry.dispose()}return [...B].map(([mt,X])=>{const g=new T.BufferGeometry();for(const k of['position','normal','uv','tint','gi']){const a=X.map(q=>q.attributes[k]),A=a[0].array.constructor,o=new A(a.reduce((s,b)=>s+b.array.length,0));let i=0;for(const b of a){o.set(b.array,i);i+=b.array.length}g.setAttribute(k,new T.BufferAttribute(o,a[0].itemSize,a[0].normalized))}const m=new T.Mesh(g,mt);m.castShadow=m.receiveShadow=true;return m})}
const DARK=new T.MeshBasicMaterial({color:'#070608'});
const steel=(g,c='#7b828d')=>{const m=mk(g,c,'steel',.8);m.material=newMat('steel');m.material.side=T.DoubleSide;m.frustumCulled=false;return m};
const HOT=[[0,0,0,0],[.30,.10,.004,0],[.50,.48,.055,0],[.70,.80,.19,.004],[1,1.25,.50,.03]],heatOf=(m,h)=>{let i=0;while(i<3&&h>HOT[i+1][0])i++;const a=HOT[i],b=HOT[i+1],u=clamp((h-a[0])/(b[0]-a[0]),0,1);m.material.emissive.setRGB(a[1]+(b[1]-a[1])*u,a[2]+(b[2]-a[2])*u,a[3]+(b[3]-a[3])*u);m.material.color.setScalar(1-.6*Math.min(1,h/.4))};
const arc=(r,h,a,y,c,k='steel',n=30)=>{const m=mk(new T.CylinderGeometry(r,r,h,n,1,true,-a,2*a),c,k,.85);m.position.y=y;return m};
function helm(top='round'){const G=new T.Group(),bg=grid(56,6),body=steel(bg),cg=grid(48,16,1),cap=steel(cg),rv=new T.Group(),front=new T.Group();G.add(body,cap,rv,front);G.scale.x=.94;G.body=body;G.cap=cap;G.front=front;G.top=top;
 // roll 0 펼친 판 → 1 둥근 통. 가운데(앞)가 z=0 에 머문다
 G.roll=u=>{const q=Math.max(.015,u),r=R/q;bg.lay((i,j)=>{const a=(i*2-1)*P,th=a*q,dip=.05*Math.max(0,Math.cos(a))**2*u;return [r*Math.sin(th),-dip+(H+dip)*j,r*Math.cos(th)-r]});body.position.z=0};
 // lip 1 이면 가장자리가 다 접힌 것, dome 은 볼록한 정도
 G.lid=(dome,lip)=>cg.lay((i,j)=>{const a=-i*2*P,k=j/.8;if(j<=.8)return [R*1.012*k*Math.sin(a),DOME*dome*Math.pow(Math.max(0,1-k**2.4),.62),R*1.012*k*Math.cos(a)];const w=(j-.8)/.2*.045,q=lip*P/2;return [(R*1.012+w*Math.cos(q)+.0001)*Math.sin(a),-w*Math.sin(q),(R*1.012+w*Math.cos(q)+.0001)*Math.cos(a)]});
 const RN=12,rl=[];for(let i=0;i<RN;i++){const b=ball(.0125,BR,'gold',.9,8),a=(i+.5)/RN*2*P;b.position.set(Math.sin(a)*(R*1.012+.004),H-.022,Math.cos(a)*(R*1.012+.004));rl.push(b)}const rm=fuse(rl)[0],rn=rm.geometry.attributes.position.count/RN;rv.add(rm);G.rivet=n=>rm.geometry.setDrawRange(0,Math.round(n)*rn);G.rivet(0);G.RN=RN;
 // 앞판: 눈구멍, 숨구멍, 십자 띠
 {const f=[arc(R+.007,.235,1.18,.0675-.02,'#7b828d'),arc(R+.010,.036,1.05,.206,'#0b0a0c','plain'),arc(R+.013,.017,1.12,.2315,BR,'gold'),arc(R+.013,.017,1.12,.1805,BR,'gold'),arc(R+.0145,.30,.085,.085,BR,'gold',6)];f[1].material=DARK;
  for(const s of[-1,1])for(let r=0;r<3;r++)for(let c=0;c<3;c++){const a=s*(.30+c*.17+(r%2)*.085),d=mk(new T.CircleGeometry(.0088,10),'#0b0a0c','plain',.2);d.material=DARK;d.position.set(Math.sin(a)*(R+.0115),.122-r*.036,Math.cos(a)*(R+.0115));d.rotation.y=a;f.push(d)}
  for(const s of[-1,1])for(const y of[.13,.03]){const b=ball(.010,BR,'gold',.9,8),a=s*1.10;b.position.set(Math.sin(a)*(R+.009),y,Math.cos(a)*(R+.009));f.push(b)}front.add(...fuse(f))}
 const rim=mk(new T.TorusGeometry(R+.002,.0075,6,44).rotateX(P/2),BR,'gold',.8);{const p=rim.geometry.attributes.position;for(let i=0;i<p.count;i++){const a=Math.atan2(p.getX(i),p.getZ(i));p.setY(i,p.getY(i)-.05*Math.max(0,Math.cos(a))**2)}}G.add(rim);G.rim=rim;
 G.heat=h=>{heatOf(body,h);heatOf(cap,h)};G.whole=()=>{G.roll(1);body.position.z=R;cap.position.y=H;cap.visible=front.visible=rim.visible=true;G.lid(G.top==='round'?1:0,1);G.rivet(RN);G.heat(0);return G};G.inner=()=>G.top==='round'?H+DOME:H;return G}
// ---- 시험대: 대장간 옆 풀밭에 늘 서 있다
const at0=[-11.3,0,-18.9],RY=-.35,rg=loc([at0[0],ground(at0[0],at0[2]),at0[2]],RY),rig=new T.Group();rig.position.set(at0[0],ground(at0[0],at0[2]),at0[2]);rig.rotation.y=RY;scene.add(rig);
const PT=.78,CR=.165,BY=2.28,HI=1.86,bagR=.17;
const put=(m,x,y,z=0,rx=0,rz=0)=>{m.position.set(x,y,z);m.rotation.set(rx,0,rz);rig.add(m);return m};
for(const s of[-1,1]){put(box(.10,2.5,.10,'#8a6239','wood',.8),s*.72,1.18);put(box(.12,.10,.86,'#7a5430','wood',.7),s*.72,.05);const b=rod(.032,'#7a5430','wood',.7);span(b,[s*.72,.10,.36],[s*.72,.72,.03]);rig.add(b);const c=rod(.030,'#7a5430','wood',.7);span(c,[s*.70,2.02,0],[s*.40,2.36,0]);rig.add(c)}
put(box(1.72,.11,.12,'#8a6239','wood',.8),0,2.42);put(mk(new T.CylinderGeometry(.075,.075,.05,16),'#5a3d22','wood',.7),0,BY+.03,0,P/2);put(mk(new T.CylinderGeometry(.075,.095,PT,14),'#a87c4a','wood',.8),0,PT/2-.02);put(mk(new T.CylinderGeometry(.13,.13,.035,18),'#b58a55','wood',.8),0,PT-.0175);put(mk(new T.CylinderGeometry(.26,.30,.10,18),'#7a5430','wood',.7),0,.03);
for(const x of[-.52,.52])put(mk(new T.CylinderGeometry(.24,.25,.20,18),'#a87c4a','wood',.8),x,.10,.44);{const L=[...rig.children];rig.remove(...L);rig.add(...fuse(L))}
const clay=put(ball(CR,'#a9603c','plain',.75,24),0,PT+CR),knot=ball(.045,'#b98d55','plain',.8,10),bagB=ball(bagR,'#c9a062','plain',.85,20),bag=new T.Group();bagB.scale.y=.95;knot.position.y=bagR*.95+.01;{const t=mk(new T.TorusGeometry(.04,.011,6,14).rotateX(P/2),'#7a4a24','plain',.7);t.position.y=bagR*.93;bag.add(bagB,knot,t)}rig.add(bag);
const r1=rod(.012,'#d8c39a','plain',.9),r2=rod(.012,'#d8c39a','plain',.9);rig.add(r1,r2);let hung=true;
const ropes=(pullY=.95)=>{r1.visible=true;span(r1,hung?[bag.position.x,bag.position.y+bagR+.03,bag.position.z]:[0,BY-.28,0],[0,BY-.04,0]);span(r2,[.07,BY+.03,.02],[.60,pullY,.10])};
const squash=(s,c=9)=>{const y=1-.62*s,w=Math.min(c,1+.42*s);clay.scale.set(w,y,w);clay.position.y=PT+CR*y;return PT+2*CR*y};
// 천 모자: 누빈 줄이 있는 두툼한 천
const coif=new T.Group();{const g=new T.SphereGeometry(CR+.022,28,14,0,2*P,0,P*.60),m=mk(g,'#e9dcbb','plain',.9);m.material=newMat('plain');m.material.side=T.DoubleSide;m.material.roughness=.95;coif.add(m);for(let i=0;i<8;i++){const t=mk(new T.TorusGeometry(CR+.024,.0045,5,18,P*1.0),'#c2ae80','plain',.8);t.rotation.y=i*P/8;coif.add(t)}coif.visible=false;rig.add(coif)}
let show=null;const rest=()=>{hung=true;bag.visible=true;bag.scale.set(1,1,1);bag.rotation.set(0,0,0);bag.position.set(0,HI,0);coif.visible=false;squash(0);ropes()};rest();
block({on:true,c:[at0[0],at0[2],.62]});
export function helmState(){if(show){rig.remove(show);tidy(show);show=null}clay.visible=true;rest();if(!save.helm)return;show=helm(save.helm).whole();rig.add(show);show.position.y=squash(0)-show.inner()+.004}
loops.add(()=>{rig.visible=me.cine||Math.hypot(me.x-at0[0],me.z-at0[2])<46});
// ---- 견주기 눈금: 찰흙이 납작해진 칸(10칸 가운데). 놀이에서 정한 값으로, 차례만 실제 이치를 따른다
export const CUT={bare:9,flat:6,round:4,flatC:3,roundC:2};
export let helmEye=()=>({});
const spark=(p,n=12)=>{puff(...p,n,'#ffc04a',.026,1.5);puff(...p,Math.ceil(n/2),'#fff0b8',.018,2.1)};
const TN={flat:'평평한 투구',round:'둥근 투구'};
export async function helmet(){report('forge','helmet');const a=A.smith,again=!!save.done.helm;
 if(again)await say(a,'투구를 또 만들어 볼까요? 이번에는 <em>다른 윗면</em>을 골라 봐도 좋아요!');
 else{await say(a,['망치질이 제법이던데요! 이번에는 큰일을 맡길게요. 로베르 기사님이 쓸 <em>투구</em>랍니다.','투구는 머리를 지키는 쇠 모자예요. 그런데 윗면 모양에 따라 버티는 힘이 달라요.']);const g=await ask(a,'위에서 무거운 자루가 떨어지면, 어느 쪽이 머리를 더 잘 지킬까요?',['윗면이 평평한 투구','윗면이 둥근 투구','둘이 똑같아요']);await say(a,g===1?'왜 그렇게 생각했나요? 직접 만들어서 시험해 봐요!':'그럴까요? 직접 만들어서 시험해 보면 알 수 있지요!')}
 const s=stage(),ps=[];a.vis=false;let ok=false,h=null,o=null,kind='round',heat=.95,gg=null,phase='roll',n=0;
 const ham=new T.Group();{const b=box(.058,.13,.058,'#7d838d','steel',.7),w=mk(new T.CylinderGeometry(.015,.018,.46,12),'#c79a5e','wood',.7);b.position.y=.065;w.rotation.x=P/2;w.position.set(0,.075,.25);ham.add(b,w)}ham.visible=false;scene.add(ham);ps.push(ham);
 helmEye=()=>({phase,n,heat,kind,sq:1-clay.scale.y});
 const key=e=>{if(e.code==='Space'&&!e.repeat&&gg&&!gg.over){e.preventDefault();gg.hit()}};addEventListener('keydown',key);
 const tick=dt=>{if(phase!=='test'&&phase!=='rivet')heat=Math.max(.12,heat-dt*.030);if(h&&h.live)h.heat(heat)};loops.add(tick);
 // 망치질 한 마당: 맞을 때마다 f(i), 식으면 다시 달군다
 const smith=async(N,where,f,tips)=>{n=0;let lf=0,busyH=false,firing=false;const base=()=>where(n),hamAt=u=>{const p=base();ham.position.set(p[0]+.05*(1-u),p[1]+.012+.30*(1-u),p[2]);ham.rotation.set(-.12+.75*(1-u),YAW+.42,0,'YXZ')};ham.visible=true;hamAt(0);s.tip(tips[0]);
  const re=async g=>{if(firing){while(firing)await wait(.05);return}firing=g.busy=true;while(busyH)await wait(.02);if(g.over){firing=g.busy=false;return}ham.visible=false;const p0=h.position.clone(),q=fo(.10,.86,-.35);S.fire();s.tip('풀무로 바람을 훅훅! 쇠가 다시 달아올라요.');await tween(.5,u=>{h.position.lerpVectors(p0,new T.Vector3(...q),ease(u))});const h0=heat;for(let i=0;i<2;i++){S.whoosh();spark(q,5);await tween(.42,u=>{heat=h0+(.98-h0)*(i+u)/2})}await tween(.5,u=>{h.position.lerpVectors(new T.Vector3(...q),p0,ease(u))});heat=.98;ham.visible=true;hamAt(0);firing=g.busy=false;s.tip(tips[1])};
  const r=await beat(s,{k:'hammer',btn:'같이 두드려요',at:where(0),extra:phase==='rivet'?[]:[{t:'다시 달구기',k:'fire',f:re}],tick:(dt,g)=>{gg=g;const b=s.foot.querySelector('[data-k=fire]');b&&b.classList.toggle('go',heat<.42)},auto:g=>phase!=='rivet'&&(firing||heat<.42)&&re(g),lift:u=>{if(firing||busyH)return;lf=u*.6;hamAt(-lf)},on:async g=>{if(g.over||firing||busyH)return;busyH=true;const l0=lf,soft=phase==='rivet'||heat>=.40;await tween(.08,u=>hamAt(u*u-(1-u)*l0));const p=base();S.smith(soft?1:0);if(soft){spark(p,phase==='rivet'?5:12);const k=n;n++;tween(.12,u=>f(k+u));if(phase!=='rivet')heat=Math.max(.12,heat-.012);s.tip(tips[Math.min(tips.length-1,1+Math.floor(n/N*(tips.length-1)))])}else s.tip('땅! 쇠가 식어서 <b>딱딱해졌어요</b>. 다시 달궈요!');await tween(.13,u=>hamAt(1-ease(u)));lf=0;busyH=false;if(n>=N)g.end(0)}});gg=null;while(busyH||firing)await wait(.05);f(N);ham.visible=false;return r};
 // 눈금판
 const rows=[],B=el('<div class="dent" hidden><b>찰흙이 납작해진 만큼</b><ul></ul></div>',s.panel),bar=(t,v)=>{const e=el(`<li><span>${t}</span><i>${'<u></u>'.repeat(10)}</i></li>`,B.querySelector('ul')),U=[...e.querySelectorAll('u')];rows.push([t,v]);B.hidden=false;let k=0;return tween(.09*v+.1,u=>{const m=Math.round(u*v);while(k<m){U[k++].className='on'}})};
 try{
  // 1 몸통 말기: 모루 뿔 위에서 쇠판이 둥글게 감긴다
  h=helm('round');h.live=true;h.cap.visible=h.front.visible=h.rim.visible=false;scene.add(h);ps.push(h);const X=new T.Vector3(),Yv=new T.Vector3(),Zv=new T.Vector3(),m4=new T.Matrix4(),lie=()=>{const e=(x,y,z)=>new T.Vector3(...fo(x,y,z)).sub(new T.Vector3(...fo(0,0,0)));m4.makeBasis(X.copy(e(0,0,1)),Yv.copy(e(1,0,0)),Zv.copy(e(0,1,0)));h.quaternion.setFromRotationMatrix(m4)};lie();
  const top=[-.30,.80,.55],roll=u=>h.roll(.06+.94*Math.min(1,u));h.position.set(...fo(top[0]-H/2,top[1],top[2]));roll(0);
  await fade(async()=>{await cine(fo(-.62,1.62,up()?2.35:1.85),fo(-.12,.72,.45),.01,up()?56:48)});
  if(await smith(8,i=>{const w=Math.min(7,i);return fo(top[0]+[-.09,.08,-.04,.10,-.10,.03,.09,-.02][w],top[1]+.004,top[2]+[0,.05,-.05,.03,-.03,.05,-.04,0][w])},i=>roll(ease(Math.min(1,i/8))),['달군 쇠판이에요. <b>빛이 날 때</b> 망치를 들었다 내리쳐요!','땅! 쇠판이 모루를 따라 <b>휘어져요</b>.','둥글게, 둥글게! 조금만 더!'])===-1)return false;
  S.good();s.tip('둥근 통이 되었어요. 투구의 <b>몸통</b>이에요!');await wait(.5);
  // 2 세우고 윗면 고르기
  const q0=h.quaternion.clone(),p0=h.position.clone(),q1=new T.Quaternion().setFromEuler(new T.Euler(0,YAW,0)),tp=()=>fo(.17,.835,.55);await Promise.all([cine(fo(.02,1.72,up()?2.45:1.85),fo(.17,.99,.50),.8,up()?52:44),tween(.8,u=>{h.quaternion.slerpQuaternions(q0,q1,ease(u));h.position.lerpVectors(p0,new T.Vector3(...tp()),ease(u));h.position.y+=.22*Math.sin(u*P);h.body.position.z=R*ease(u)})]);
  s.tip('이제 윗면을 붙여요. 어떤 모양으로 만들까요?');const c=await s.pick([{t:'평평하게',k:'flat'},{t:'둥글게',k:'round'}]);if(c<0)return false;kind=h.top=c?'round':'flat';s.foot.innerHTML='';
  phase='lid';heat=.98;h.cap.visible=true;const lid=u=>h.lid(kind==='round'?ease(u):0,ease(clamp(u*1.4-.4,0,1)));lid(0);h.cap.position.y=H+.5;S.pop();await tween(.45,u=>h.cap.position.y=H+.5*(1-u*u));S.clink(.1);
  const NL=kind==='round'?7:5;if(await smith(NL,i=>{const a=i*2.4,r=kind==='round'?.10:.17,u=i/NL,y=kind==='round'?DOME*ease(u)*Math.pow(1-(r/R)**2.4,.62):0,p=[Math.sin(a)*r,H+y+.006,Math.cos(a)*r];return fo(.17+p[0],.835+p[1],.55+p[2])},i=>lid(Math.min(1,i/NL)),kind==='round'?['돌려 가며 두드리면 가운데가 <b>볼록</b>해져요!','통통! 점점 둥글어져요.','가장자리도 꾹꾹 접어요!']:['가장자리를 두드려서 <b>아래로 접어요</b>!','뚜껑처럼 꼭 맞게!'])===-1)return false;
  // 3 못(리벳) 박기
  phase='rivet';let ry=0;const hh=heat;tween(1.2,u=>{heat=hh*(1-u)});S.hiss();puff(...fo(.17,1.25,.55),4,'#e9ecec',.22,.6);h.rim.visible=true;
  if(await smith(4,()=>fo(.17,.835+H-.02,.55+R+.02),i=>{h.rivet(Math.round(i*3));ry=i*P/2;h.quaternion.setFromEuler(new T.Euler(0,YAW+ry,0))},['몸통과 윗면을 <b>대갈못</b>으로 이어요. 땅!','한 바퀴 빙 돌려 가며 땅! 땅!'])===-1)return false;
  h.rivet(h.RN);h.quaternion.copy(q1);
  // 4 앞판 붙이기
  const F0=up()?[-.21,.02,.42]:[-.40,.10,.30];h.front.visible=true;s.tip('눈구멍과 숨구멍이 있는 <b>앞판</b>을 끌어다 붙여요.');
  if(await pull(s,{k:'front',btn:'앞판 붙이기',from:up()?fo(-.04,.97,1.15):fo(.17-.44,1.12,.95),to:fo(.17,1.02,.75),at:.6,set:u=>{const k=1-u;h.front.position.set(F0[0]*k,F0[1]*k,F0[2]*k);h.front.rotation.y=-.5*k}})===-1)return false;S.smith(1);spark(fo(.17,1.05,.78),8);S.star();s.tip(`<b>${TN[kind]}</b> 완성! 이제 튼튼한지 시험해 봐요.`);await tween(1.9,u=>h.rotation.y=YAW+.55*Math.sin(u*P*2));
  // 5 시험: 찰흙 공이 머리 대신이다. 사람에게는 하지 않는다
  h.live=false;phase='test';o=helm(kind==='round'?'flat':'round').whole();h.whole();const side=(m,x)=>{m.visible=true;m.position.set(x,PT-.52,.42);m.rotation.set(0,.25,0)};
  const lay=()=>{h.quaternion.identity();o.quaternion.identity();h.position.set(-.52,.25,.44);o.position.set(.52,.25,.44);h.rotation.y=.35;o.rotation.y=-.35};
  const C0=()=>[rg(up()?0:-.10,1.62,up()?4.7:3.15),rg(up()?0:.30,up()?1.28:1.24,0),up()?52:50];
  await fade(async()=>{if(show)show.visible=false;scene.remove(h);rig.add(h,o);ps.push(o);lay();rest();bag.position.y=1.42;ropes(1.65);await cine(...C0().slice(0,2),.01,C0()[2])});
  let nth=0;
  const trial=async(H1,cloth,label,val,tip)=>{
   // 밧줄 당겨 자루 올리기
   squash(0);hung=true;s.tip(tip);if(await pull(s,{k:'rope',btn:'같이 당겨요',from:rg(.60,1.65,.10),to:rg(.60,.80,.10),at:.6,set:u=>{bag.position.y=1.42+(H1?.16:0)+(HI-1.42-(H1?.16:0))*u;ropes(1.65-.80*u)}})===-1)return -1;S.rope();
   s.tip('자루가 맨 위까지 올라갔어요. 준비됐나요?');if(await s.pick([{t:'놓기!',c:'go',k:'drop'}])===-1)return -1;s.foot.innerHTML='';s.tip('');hung=false;ropes(1.0);
   const pad=cloth?.026:0,topY=H1?squash(0)+pad+.012:squash(0),y1=topY+bagR*.95,g=9.8,hgt=HI-y1;await tween(Math.sqrt(2*hgt/g)*1.12,u=>{bag.position.y=HI-hgt*u*u});if(s.stopped)return -1;
   const q=val/10,dip=()=>{const t=squash(q*k,H1?1.07:9);if(H1)H1.position.y=t-H1.inner()+pad*(1-.45*k)+.012;if(cloth)coif.position.y=clay.position.y+(CR*(clay.scale.y-1));coif.scale.y=clay.scale.y};let k=0;S.thud();if(H1){S.smith(1);puff(...rg(0,topY,.1),5,'#e6d6b2',.16,.5)}else puff(...rg(0,topY,.1),8,'#c98a5a',.18,.5);
   const round=H1&&H1.top==='round';await tween(.10,u=>{k=ease(u);dip();const t=H1?H1.position.y+H1.inner():squash(q*k);bag.position.y=t+bagR*(.95-.22*u);bagB.scale.set(1+.16*u,.95-.22*u,1+.16*u);if(round)bag.position.x=.05*u});
   if(round){let vx=1.25,vy=.9,y=bag.position.y,x=bag.position.x;S.whoosh();await tween(.62,u=>{const t=u*.62;bag.position.x=x+vx*t;bag.position.z=.25*u;bag.position.y=Math.max(bagR*.8,y+vy*t-4.9*t*t);bag.rotation.z=-3.0*u;bagB.scale.set(1.1,.85,1.1);H1.rotation.z=.045*Math.sin(u*P*3)*(1-u)});S.thud()}
   else{const y=bag.position.y;await tween(.30,u=>bag.position.y=y+.05*Math.sin(u*P));await wait(.45)}if(s.stopped)return -1;
   s.tip(round?'앗, 자루가 <b>옆으로 미끄러졌어요</b>!':H1?'쿵! 자루가 윗면에 <b>그대로 얹혔어요</b>.':'철퍼덕! 찰흙이 납작해졌어요.');await wait(1.1);if(s.stopped)return -1;
   // 투구를 들어 찰흙을 본다
   const b0=bag.position.clone(),br=bag.rotation.z;await tween(.6,u=>{const e=ease(u);bag.position.set(b0.x*(1-e)-.0,b0.y+(HI-b0.y)*e+.0,b0.z*(1-e)+(round?0:0));bag.rotation.z=br*(1-e);bagB.scale.set(1,.95,1)});hung=true;ropes(1.0);
   if(H1){const h0=H1.position.y;s.tip('투구를 들어 찰흙을 볼까요?');await tween(.6,u=>{H1.position.y=h0+.52*ease(u);if(cloth)coif.position.y=clay.position.y+CR*(clay.scale.y-1)+.40*ease(u)})}
   if(s.stopped)return -1;await bar(label,val);S.good();nth++;await wait(.9);return s.stopped?-1:0};
  const wear=async H1=>{const p=H1.position.clone(),y=squash(0)-H1.inner()+.004,r0=H1.rotation.y;await tween(.7,u=>{const e=ease(u);H1.position.set(p.x*(1-e),p.y+(y-p.y)*e+.55*Math.sin(u*P)*(p.y<.5?1:0),p.z*(1-e));H1.rotation.y=r0*(1-e)});S.clink(.12)},
   off=async(H1,x)=>{const p=H1.position.clone();await tween(.7,u=>{const e=ease(u);H1.position.set(x*e,p.y+(.25-p.y)*e,.44*e);H1.rotation.y=(x<0?.35:-.35)*e})},
   clean=async()=>{s.tip('찰흙을 다시 둥글게 빚었어요.');const q=1-clay.scale.y;await tween(.5,u=>squash(q/.62*(1-ease(u))));S.pop()};
  if(await trial(null,0,'투구 없이',CUT.bare,'찰흙 공이 <b>머리 대신</b>이에요. 밧줄을 당겨 자루를 올려요!')===-1)return false;
  await clean();await wear(h);if(await trial(h,0,`내 ${TN[kind]}`,CUT[kind],'이번에는 <b>내 투구</b>를 씌웠어요. 자루를 올려요!')===-1)return false;
  await off(h,-.52);await clean();await wear(o);if(await trial(o,0,TN[o.top],CUT[o.top],`브루노가 만든 <b>${TN[o.top]}</b>예요. 무엇이 다를까요?`)===-1)return false;
  await off(o,.52);await clean();
  // 천 대기
  coif.visible=true;coif.scale.y=1;const cY=PT+CR;s.tip('투구 속에 <b>두툼한 천</b>을 대면 어떨까요? 천을 끌어다 씌워요.');if(await pull(s,{k:'coif',btn:'천 씌우기',from:rg(-.62,1.02,.42),to:rg(0,cY+.05,0),at:.6,set:u=>coif.position.set(-.62*(1-u),cY+.22*Math.sin(u*P)-.05*(1-u),.42*(1-u))})===-1)return false;S.pop();await wear(h);h.position.y+=.026;
  if(await trial(h,1,'내 투구 + 천',CUT[kind+'C'],'천 위에 <b>내 투구</b>를 씌웠어요. 마지막 시험!')===-1)return false;
  s.tip('<b>둥근 윗면</b>은 힘을 옆으로 비껴 보내고, <b>천</b>은 충격을 줄여 줘요!');S.star();await s.pick([{t:'알았어요!',c:'go',k:'ok'}]);B.hidden=true;s.foot.innerHTML='';   // 시험을 다 마쳤으니 여기서 그만두어도 만든 투구는 남는다
  // 평평하게 만든 아이에게는 고칠 기회를 준다
  if(kind==='flat'&&!s.stopped){s.tip('내 투구의 윗면을 어떻게 할까요? 평평한 투구를 먼저 쓰다가 <b>뒤에 둥근 투구</b>가 나왔대요.');const r=await s.pick([{t:'둥글게 고칠래요',k:'fix'},{t:'그대로 쓸래요',k:'keep'}]);s.foot.innerHTML='';if(r===0){for(let i=0;i<4;i++){S.smith(1);spark(rg(h.position.x,h.position.y+H+.05,h.position.z+.05),7);await tween(.22,u=>h.lid((i+u)/4,1))}h.top=kind='round';S.good()}}
  // 6 써 보기
  s.tip('');if(!s.stopped)await visor(s);
  save.helm=kind;ok=done('helm')?2:1;store()
 }finally{loops.delete(tick);removeEventListener('keydown',key);gg=null;B.remove();await fade(async()=>{for(const m of[h,o])if(m)rig.remove(m);ps.forEach(tidy);h=o=null;helmState();s.end();a.vis=true;await cineEnd(.01)},.25);helmEye=()=>({})}
 const fst=ok===2;await say(a,['진짜 기사들도 투구 속에 천을 대고, 천으로 된 모자까지 받쳐 썼어요. <em>쇠와 천이 함께</em> 머리를 지킨 거지요.','만든 투구는 대장간 옆 시험대에 둘게요. 자전거 안전모도 속이 폭신하지요? 같은 까닭이랍니다!']);return fst}
// 눈구멍으로 내다보기
async function visor(s){const V=el('<div class="visor"></div>'),draw=()=>{const w=innerWidth,H=innerHeight,g=Math.max(46,H*.17),y=H*.44,m=w*.04,nb=Math.max(26,w*.035),x0=w/2-nb/2,x1=w/2+nb/2,r=g*.24,hole=(a,b)=>`M${a+r} ${y-g/2}H${b-r}Q${b} ${y-g/2} ${b} ${y-g/2+r}V${y+g/2-r}Q${b} ${y+g/2} ${b-r} ${y+g/2}H${a+r}Q${a} ${y+g/2} ${a} ${y+g/2-r}V${y-g/2+r}Q${a} ${y-g/2} ${a+r} ${y-g/2}Z`;let d='',c='';const q=Math.min(w,H)*.012;for(const k of[-1,1])for(let i=0;i<4;i++)for(let j=0;j<2;j++){const X=w/2+k*(w*.10+i*w*.055+(j%2)*w*.027),Y=y+g*.5+H*.10+j*H*.055;c+=`M${X-q} ${Y}a${q} ${q} 0 1 0 ${2*q} 0a${q} ${q} 0 1 0 ${-2*q} 0Z`}d=hole(m,x0)+hole(x1,w-m)+c;
  V.innerHTML=`<svg width="${w}" height="${H}"><defs><radialGradient id="vg" cx="50%" cy="44%" r="75%"><stop offset="0" stop-color="#3b3d44"/><stop offset=".5" stop-color="#1b1c21"/><stop offset="1" stop-color="#08080a"/></radialGradient></defs><path fill-rule="evenodd" fill="url(#vg)" stroke="#6c7078" stroke-width="2.5" d="M0 0H${w}V${H}H0Z${d}"/></svg>`};
 let yaw=RY,pitch=.02,dn=null;const pos=rg(0,1.5,3.3);const f=()=>face(pos,yaw,pitch);await fade(async()=>{await cine(pos,rg(0,1.4,0),.01,62);s.panel.prepend(V);draw();f()},.3);S.clink(.1);loops.add(f);addEventListener('resize',draw);
 V.onpointerdown=e=>{dn=[e.clientX,e.clientY,e.pointerId];try{V.setPointerCapture(e.pointerId)}catch{}};V.onpointermove=e=>{if(!dn||e.pointerId!==dn[2])return;yaw+=(e.clientX-dn[0])*.0042;pitch=clamp(pitch+(e.clientY-dn[1])*.003,-.5,.5);dn=[e.clientX,e.clientY,e.pointerId]};V.onpointerup=V.onpointercancel=e=>{if(dn&&e.pointerId===dn[2])dn=null};
 try{s.tip('투구를 써 봤어요! 눈구멍이 좁아서 <b>조금만 보이네요</b>. 화면을 끌어 둘러봐요.');await s.pick([{t:'투구 벗기',c:'go',k:'off'}])}finally{loops.delete(f);removeEventListener('resize',draw);V.remove();s.foot.innerHTML='';s.tip('')}}
