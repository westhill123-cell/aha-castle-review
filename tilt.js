// 말 위 창 훈련: 달리며 창끝으로 빙글 도는 과녁을 맞히고, 빠르기에 따라 몇 바퀴 도는지 세어 본다. 표적은 나무 과녁뿐이다
import {T,scene,cam,ground,mk} from './engine.js';import {me} from './player.js';import {S} from './sound.js';import {tidy,puff} from './fx.js';import {el,store,loops,wait} from './core.js';import {box,ball} from './kit.js';
const stick=(r,l,c,k)=>mk(new T.CylinderGeometry(r,r,l,16),c,k,.7);
const P=Math.PI,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),QZ=32,SY=2.02,AR=1.3,RUB=.75,REACH=2.45;
// 과녁: 기둥 위에서 도는 나무 팔. 길 쪽에는 동그란 과녁, 반대쪽에는 모래 자루
function quintain(LX){const sx=LX-.78,px=sx-AR,y=ground(px,QZ),g=new T.Group(),arm=new T.Group(),put=(p,m,a,b,c)=>{m.position.set(a,b,c);p.add(m);return m},H=2.52;
 put(g,box(1.5,.12,.17,'#7d5a38','wood'),0,.05,0);put(g,box(.17,.12,1.5,'#7d5a38','wood'),0,.05,0);put(g,stick(.075,H,'#94693f','wood'),0,H/2,0);put(g,stick(.10,.10,'#7f868d','steel'),0,H-.06,0);
 put(arm,box(AR+1.8,.11,.11,'#a9794a','wood'),(AR-1.8)/2,.06,0);for(const s of[-.16,.16])put(arm,box(.035,.30,.03,'#6e4c2e','wood'),AR+s,-.09,0);
 const disc=(r,c,z,t=.05)=>{const m=mk(new T.CylinderGeometry(r,r,t,36),c,'plain',.7);m.rotation.x=P/2;return put(arm,m,AR,SY-H,z)};disc(.36,'#8a6239',0,.055);disc(.335,'#f3ead2',-.012);disc(.225,'#c3342b',-.016);disc(.105,'#ffc93c',-.020);
 put(arm,stick(.012,.42,'#cdb383','plain'),-1.72,-.18,0);const sack=put(arm,ball(.20,'#c9a878','plain'),-1.72,-.60,0);sack.scale.set(1,1.2,1);put(arm,stick(.065,.05,'#8a6440','plain'),-1.72,-.39,0);
 arm.position.y=H;g.add(arm);g.position.set(px,y,QZ);scene.add(g);let phi=0,om=0;
 return{g,sx,px,y,cy:y+SY,get phi(){return phi},get om(){return om},reset(){phi=om=0;arm.rotation.y=0},hit(v){om=v/AR},step(dt){if(om>0){const n=Math.max(0,om-RUB*dt);phi+=(om+n)/2*dt;om=n;arm.rotation.y=-phi}}}}
function pole(){const L=new T.Group(),add=(g,c,k,y)=>{const m=mk(g,c,k,.7);m.position.y=y;L.add(m);return m};add(new T.CylinderGeometry(.021,.031,2.9,14),'#d8b98a','wood',1.0);for(let i=0;i<6;i++)add(new T.CylinderGeometry(.0248,.0262,.11,14),'#b8322b','plain',.62+.27*i);add(new T.SphereGeometry(.055,16,12),'#8a6440','wood',REACH);add(new T.CylinderGeometry(.036,.10,.11,20),'#9aa1a8','steel',.18);L.visible=false;scene.add(L);return L}
export let lanceEye=()=>null;   // 시험할 때 보는 값
export async function lance(X){const {h,LX,sayK,askK,H}=X,q=quintain(LX),L=pole(),Y=new T.Vector3(0,1,0),d=new T.Vector3(),tg=new T.Vector3(),keys={};
 const RM=new T.MeshBasicMaterial({color:'#ffc02e',depthTest:false,transparent:true}),ring=new T.Mesh(new T.TorusGeometry(.13,.030,10,36),RM),dots=[...Array(6)].map(()=>new T.Mesh(new T.SphereGeometry(.03,8,6),RM));for(const m of[ring,...dots]){m.renderOrder=9;m.visible=false;scene.add(m)}
 let ax=0,ay=0,mode='off',tt=0,sway=0,help=false,n=0,pid=null,mx=0,my=0,end=null,go=null,turn=0;const aim=[0,0],on=()=>Math.hypot(aim[0],aim[1])<.35;
 const lim=()=>{ax=clamp(ax,-1,1);ay=clamp(ay,-.75,.75)},gap=()=>Math.max(1.2,QZ-cam.position.z),px=()=>2*gap()*Math.tan(cam.fov*P/360)/innerHeight;
 const ev=[['pointerdown',e=>{if(e.target.closest&&e.target.closest('button'))return;pid=e.pointerId;mx=e.clientX;my=e.clientY}],['pointermove',e=>{if(e.pointerId!==pid||mode!=='aim'&&mode!=='run')return;const k=px();ax+=(e.clientX-mx)*k;ay-=(e.clientY-my)*k;mx=e.clientX;my=e.clientY;lim()}],['pointerup',e=>{if(e.pointerId===pid)pid=null}],['pointercancel',e=>{if(e.pointerId===pid)pid=null}],['keydown',e=>{keys[e.code]=1;if(e.code==='Space'||e.code.startsWith('Arrow'))e.preventDefault();if(e.code==='Space'&&!e.repeat&&go&&!go.disabled)go.click()}],['keyup',e=>{keys[e.code]=0}]];for(const[a,f]of ev)addEventListener(a,f);
 lanceEye=()=>{const k=px();return{mode,ready:!!go&&!go.disabled,on:on(),dx:-aim[0]/k,dy:aim[1]/k,turns:q.phi/2/P,om:q.om,z:h.z,v:h.v,n,help}};
 // 말이 움직인 다음에 카메라와 창, 고리를 맞춘다. 앞을 보고 달리므로 화면 오른쪽은 x가 작아지는 쪽이다
 const tick=dt=>{dt=Math.min(dt,.05);tt+=dt;q.step(dt);if(mode==='off')return;
  if(mode==='after'){RDhand();const k=Math.floor(q.phi/2/P);if(k>turn){turn=k;S.good();X.ui().tip(`빙글빙글! <em>${turn}바퀴</em>`)}if(q.om<=0&&end)end(q.phi/2/P);else if(X.ui().rest&&end)end(null);return}
  const u=dt*.8;ax+=((keys.ArrowRight||keys.KeyD?1:0)-(keys.ArrowLeft||keys.KeyA?1:0))*u;ay+=((keys.ArrowUp||keys.KeyW?1:0)-(keys.ArrowDown||keys.KeyS?1:0))*u;lim();if(help&&mode==='run'){const c=Math.exp(-dt*3);ax*=c;ay*=c}
  sway=mode==='run'&&!help?Math.min(.085,.012*h.v):0;aim[0]=ax+sway*Math.sin(tt*2.3+n);aim[1]=ay+sway*.8*Math.sin(tt*3.1+n*2);
  const D=gap(),f=clamp(2*Math.atan(1.75/D)*180/P,innerWidth<innerHeight?38:30,62);cam.fov=f;cam.updateProjectionMatrix();const c=cam.position;cam.lookAt(LX-.42,q.cy-.10,Math.max(QZ,c.z+6));cam.updateMatrixWorld();
  tg.set(q.sx-aim[0],q.cy+aim[1],QZ-.04);L.position.set(c.x-.30,c.y-.40,c.z+.30);d.copy(tg).sub(L.position);const far=d.length();d.normalize();L.quaternion.setFromUnitVectors(Y,d);L.visible=true;
  ring.position.copy(tg);ring.scale.setScalar(Math.max(1,D*.10));RM.color.set(on()?'#3fd06a':'#ffc02e');ring.visible=true;dots.forEach((m,i)=>{m.visible=far>REACH+1.2;m.position.copy(L.position).addScaledVector(d,REACH+.06).lerp(tg,(i+.5)/6.6);m.scale.setScalar(Math.max(.5,(m.position.z-c.z)*.10))});
  if(mode==='aim'&&go&&go.disabled&&on()){go.disabled=false;S.good();X.ui().tip('좋아요! 이제 <em>이랴!</em>를 눌러요.')}
  if(X.ui().rest&&end)return end(null);
  if(mode==='run'&&far<=REACH){ring.visible=false;dots.forEach(m=>m.visible=false);if(on()){mode='hit';q.hit(X.v);S.thud();S.wood();puff(tg.x,tg.y,tg.z-.1,14,'#f0d9a8',.2,.6);end('hit')}else{mode='miss';S.whoosh();end('miss')}}};
 // 맞힌 뒤에는 창을 똑바로 세워 든다
 const RDhand=()=>{const p=X.hand();if(!p){L.visible=false;return}L.position.copy(p);d.set(-.10,1,.12).normalize();L.quaternion.setFromUnitVectors(Y,d);L.position.addScaledVector(d,-.1);L.visible=true};
 async function pass(v){for(let miss=0;;miss++){n++;help=miss>1;X.v=v;mode='off';await X.fade(async()=>{X.setHorse(LX,QZ-(v>5?18.5:12.5),0);X.back();me.lock=2;q.reset();document.body.classList.add('viewing');ax=n%2?-.62:.60;ay=n%2?.34:-.30;mode='aim'});if(X.ui().rest)return null;
   X.ui().tip(help?'이번에는 창끝을 함께 잡아 줄게요. 고리를 과녁 위로 옮겨요.':'화면을 끌어서 <em>노란 고리</em>를 과녁 한가운데로 옮겨요.');go=el('<button class="again" data-k="lance">이랴!</button>',X.panel);go.disabled=true;let was;
   try{const r=await new Promise(R=>{end=R;go.onclick=()=>{if(go.disabled||mode!=='aim')return;S.click();S.neigh();mode='run';go.hidden=true;X.ui().tip('');X.force({v,yaw:0,x:LX})}});end=null;was=r}finally{go.remove();go=null}
   if(was===null)return null;
   if(was==='hit'){turn=0;X.ui().tip('딱! 맞혔어요. 몇 바퀴나 도는지 세어 봐요!');X.slow();mode='after';const w=innerWidth<innerHeight,r=new Promise(R=>{end=R});{const L=[q.px+.45,q.y+(w?1.5:1.62),QZ+.3];await X.cine([q.px-(w?5.6:4.6),q.y+3.1,QZ-(w?4.6:3.5)],L,.01,w?62:50);await X.cine([q.px-(w?4.8:3.7),q.y+2.7,QZ-(w?3.9:2.8)],L,.85,w?62:50)};const t=await r;end=null;if(t===null)return null;S.good();X.ui().tip(`모두 <em>${Math.round(t)}바퀴쯤</em> 돌았어요!`);await wait(1.5);return X.ui().rest?null:t}
   X.slow();L.visible=false;X.ui().tip('아깝다, 살짝 빗나갔어요! 다시 해 봐요.');await wait(1.3);if(X.ui().rest)return null}}
 loops.add(tick);
 try{await sayK(['이제 말 위에서 창 훈련을 해 볼까요? 저기 <em>빙글 도는 과녁</em>이 보이지요?','창은 멈춰서 내지르는 게 아니에요. 창끝만 잘 겨누고 있으면, <em>달리는 말</em>이 밀어 준답니다. 먼저 <em>보통으로 달리기</em>!']);
  const a=await pass(4);if(a===null)return false;
  const g=await askK(`보통으로 달려서 맞히니 ${Math.round(a)}바퀴쯤 돌았지요. <em>두 배 빠르게</em> 달려서 맞히면 어떻게 될까요?`,['똑같이 돈다','두 배쯤 돈다','두 배보다 훨씬 많이 돈다']);
  const b=await pass(8);if(b===null)return false;const A=Math.round(a),B=Math.round(b),k=Math.round(b/a),first=!H.tilt;H.tilt=1;store();S.star();
  await X.card('빠를수록 훨씬 많이 돌아요',`<div class="cmp"><div>보통으로 달리기<i style="width:${Math.max(16,100*a/b)}%">${A}바퀴</i></div><div>두 배 빠르게<i class="b" style="width:100%">${B}바퀴</i></div></div><p>${g===2?'<b>잘 짐작했어요!</b>':'<b>생각과 달랐지요?</b>'} 빠르기는 두 배인데 과녁은 <b>${k}배쯤</b> 돌았어요. 왜 그럴까요?</p><p style="font-size:20px;max-width:760px">두 배 빠르게 맞히면 과녁도 <b>두 배 빠르게</b> 돌기 시작해요. 그러면 멈출 때까지 <b>두 배 오래</b> 걸리지요. 두 배 빠르게, 두 배 오래! 그래서 2 × 2 = 4배쯤 돈답니다.</p><p style="font-size:17px;color:#6b5236;max-width:760px">이 체험에서는 두 번 모두 똑같은 힘으로 느려지게 했어요. 진짜 과녁은 나무가 얼마나 매끈한지에 따라 달라요.</p>`);
  await sayK(H.stop?['달리던 말이 멈출 때도 <em>네 배쯤</em> 더 갔던 것, 기억나요? 바로 같은 까닭이에요!','빨리 움직이는 것일수록 멈추기 어렵지요. 훌륭한 창 솜씨였어요!']:['빨리 움직이는 것일수록 멈추기 어려워요. 그래서 힘껏 달릴 때는 <em>더 미리</em> 멈출 준비를 해야 하지요.','훌륭한 창 솜씨였어요!']);return first}
 finally{mode='off';loops.delete(tick);for(const[a,f]of ev)removeEventListener(a,f);lanceEye=()=>null;for(const m of[q.g,L,ring,...dots])tidy(m);X.force(null);X.back();X.ui()?.tip('')}}
