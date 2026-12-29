// 비탈길: 똑같은 돌을 가파른 길과 완만한 길로 끌어 올려, 드는 힘과 가는 거리를 견준다
import {T,scene,cam,ground,props as D} from './engine.js';import {A} from './town.js';import {S} from './sound.js';import {tidy,puff,confetti} from './fx.js';import {me,place} from './player.js';
import {save,store,tween,wait,ease,loops,cine,cineEnd,fade,say,stage,card,report,up} from './core.js';import {pull} from './grip.js';import {done,invite,partyHome,markPlane,drawMark} from './acts.js';import {box,rod,span} from './kit.js';import {fuse} from './helm.js';import {mow} from './squire.js';
const P=Math.PI,lerp=(a,b,u)=>a+(b-a)*u,cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),grp=(...L)=>{const g=new T.Group();g.add(...L);return g},at=(m,x,y,z,rx=0,ry=0,rz=0)=>{m.position.set(x,y,z);m.rotation.set(rx,ry,rz);return m};
// ---- 자리: 서쪽의 짓는 중인 벽. 비탈은 벽에서 동쪽으로 내려온다. 올리는 높이 .90, 짧은 판 1.8, 긴 판 3.6
const WX=-28.50,Z=-44.05,RISE=.90,G0=ground(-26,Z)+.05,TOP=G0+RISE,LEN=[1.8,3.6],TH=LEN.map(l=>Math.asin(RISE/l)),FOOT=LEN.map((l,i)=>WX+l*Math.cos(TH[i])),RR=.040,S0=.16,STEP=.6,WALL=[-29.02,.93];
// 판 두 장을 나란히 이은 길. 발치가 원점이고 벽은 -x 쪽
function deck(i){const L=LEN[i],B=[];for(const s of[-1,1])B.push(at(box(L,.055,.315,s>0?'#b58a55':'#a87c49','wood',.66),-L/2,-.0275,s*.163));for(let x=.28;x<L-.1;x+=.60)B.push(at(box(.075,.040,.60,'#7d5531','wood',.55),-x,-.074,0));
 const g=grp(...fuse(B));g.put=(x,y,z,a)=>{g.position.set(x,y,z);g.rotation.z=-a};g.set=()=>g.put(FOOT[i],G0,Z,TH[i]);return g}
// 돌: 기중기로 올리던 돌과 같은 돌을 알맞게 줄였다. 뒷면(+x)에 내 표시
const SX=.52,SY=.38,SZ=.46;function stone(mk=false){const g=new T.Group(),I=new T.Group(),b=new T.Box3();for(const m of D.cblock.M){m.geometry.computeBoundingBox();b.union(m.geometry.boundingBox)}const c=b.getCenter(new T.Vector3()),s=b.getSize(new T.Vector3()),M=new T.Matrix4().makeScale(SX/s.x,SY/s.y,SZ/s.z).multiply(new T.Matrix4().makeTranslation(-c.x,-b.min.y,-c.z));
 for(const m of D.cblock.M){const e=new T.Mesh(m.geometry.clone().applyMatrix4(M),m.material);e.castShadow=e.receiveShadow=true;I.add(e)}g.add(I);if(mk){const p=markPlane(.30);p.position.set(SX/2+.004,SY/2,0);p.rotation.y=P/2;g.add(p)}return g}
// 돌 밑에 까는 통나무. 돌이 한 걸음 가면 통나무는 반걸음 구른다
function rollers(){const g=new T.Group(),L=[];for(let i=0;i<4;i++){const r=grp(...fuse([at(rod(RR,'#8b5f36','wood',.6,12),0,0,0,P/2),at(box(.012,.012,.60,'#d8b27a','wood',.7),RR*.88,0,0)]));r.children.forEach(m=>{if(m.geometry.boundingBox===null)m.geometry.computeBoundingBox()});g.add(r);L.push(r)}L.forEach(r=>r.scale.z=1);
 g.roll=s=>L.forEach((r,i)=>{const w=.68,q=(((i*w/4-s/2)%w)+w)%w-w/2;r.position.set(-q,RR,0);r.rotation.z=s/2/RR;r.visible=Math.abs(q)<.31});return g}
// 손에 쥔 망치와 정을 잠시 내려놓는다: 팔뚝에 붙은 조각 가운데 소매 끝 고리가 아닌 것을 주먹 속으로 모은다
function empty(a){const e=a.root.children.find(m=>m.isSkinnedMesh),g=e.geometry,Q=g.attributes.position,b=g.attributes.skinIndex,c=g.attributes.tint.array,I=g.index.array,n=Q.count,up=new Int32Array(n).map((_,i)=>i),top=i=>{while(up[i]!==i)i=up[i]=up[up[i]];return i},my=i=>(b.getX(i)===4||b.getX(i)===6)&&Math.round(c[4*i+3]/36)!==0,K={},old=[];
 for(let t=g.lod[0][0],z=t+g.lod[0][1];t<z;t+=3)if(my(I[t])&&my(I[t+1])&&my(I[t+2])){up[top(I[t])]=top(I[t+1]);up[top(I[t+2])]=top(I[t+1])}for(let i=0;i<n;i++)if(my(i))(K[top(i)]||(K[top(i)]=[])).push(i);
 for(const v of Object.values(K)){const q=b.getX(v[0]),[x,y,z]=a.J[q];if(v.every(i=>{const d=Q.getY(i)-y;return d<-.10&&d>-.20&&Math.hypot(Q.getX(i)-x,Q.getZ(i)-z)<.10}))continue;if(!v.some(i=>Q.getY(i)-y<-.10||Q.getY(i)-y>.2))continue;for(const i of v){old.push(i,Q.getX(i),Q.getY(i),Q.getZ(i));Q.setXYZ(i,x,y-.20,z+.02)}}
 Q.needsUpdate=true;return()=>{for(let i=0;i<old.length;i+=4)Q.setXYZ(old[i],old[i+1],old[i+2],old[i+3]);Q.needsUpdate=true}}
// ---- 마을에 남는 돌
let mine=null;export function rampState(){if(!save.done.ramp){if(mine){tidy(mine);mine=null}return}if(!mine){mine=stone(true);mine.position.set(WALL[0],WALL[1],Z);scene.add(mine)}}
let eye=()=>({});export const rampEye=()=>eye();
// 사람 수와 영차 수를 한눈에 견주는 그림
const man=(x,y,c)=>`<g transform="translate(${x} ${y})"><circle r="7" cy="-25" fill="#f0c9a0" stroke="#33261b" stroke-width="2.4"/><path d="M-8 0V-10a8 8 0 0 1 16 0V0z" fill="${c}" stroke="#33261b" stroke-width="2.4" stroke-linejoin="round"/></g>`;
const art=()=>{const row=(y,x1,n,k,c,t,w)=>{const x0=112,h=52,W=x1-x0;let s=`<path d="M${x0} ${y}V${y-h}L${x1} ${y}z" fill="#cda56c" stroke="#33261b" stroke-width="3" stroke-linejoin="round"/><rect x="14" y="${y-h}" width="98" height="${h}" fill="#e2d1a8" stroke="#33261b" stroke-width="3"/>`;
  for(let i=0;i<n;i++)s+=man(n===2?42+i*32:26+i*24,y-h-1,i%2?'#4d8a5b':'#c3502b');const a=Math.atan2(h,W)*180/P;s+=`<g transform="translate(${x1} ${y}) rotate(${a})">`;const L=Math.hypot(W,h);for(let i=0;i<k;i++){const p=-L*(i+.5)/k;s+=`<path d="M${p+L/k/2-5} -9H${p-L/k/2+9}m7 -6l-8 6 8 6" fill="none" stroke="#2f6fb5" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`}s+='</g>';
  return s+`<text x="${w}" y="${y-h-16}" font-size="18" font-weight="800" fill="#33261b">${t}</text>`};
 return `<svg viewBox="0 0 400 236" role="img" aria-label="가파른 길은 어른 네 명이 영차 세 번, 완만한 길은 어른 두 명이 영차 여섯 번"><rect width="400" height="236" rx="16" fill="#e9f3e2"/>${row(104,202,4,3,0,'어른 <tspan fill="#c3502b">4명</tspan> · 영차 <tspan fill="#2f6fb5">3번</tspan>',178)}${row(216,300,2,6,0,'어른 <tspan fill="#c3502b">2명</tspan> · 영차 <tspan fill="#2f6fb5">6번</tspan>',178)}</svg>`};
// ---- 체험
export async function ramp(){report('ward','ramp');const a=A.mason,again=!!save.done.ramp;
 await say(a,again?['비탈길로 돌을 또 올려 볼까요? 이번에도 <em>몇 명</em>이 필요한지 잘 봐요!']:['무지개문 쌓는 솜씨가 훌륭했어요! 이번에는 성 뒤쪽 벽에 <em>무거운 돌</em>을 올려야 한답니다.','그런데 기중기는 탑에서 쓰고 있어요. 기중기 없이 돌을 올릴 방법이 있을까요? 함께 가 봐요!']);
 const s=stage(),back=[me.x,me.z,me.yaw],ps=[],add=m=>{scene.add(m);ps.push(m);return m};let ok=false,grow=null,crew=[],lean=0,slack=0,f=null;
 const C4=[['mason',-29.84,-1],['walker',-30.44,-1],['carp',-31.04,-1],['smith',-31.64,-1]],C2=[C4[0],['walker',-30.66,-1],C4[2],C4[3]];let CR=C2;const YP=.875,OF=.22,HR=.76,GF=.24,GB=.04,TW=.7,LIT=.62,man=(k,x,q)=>[k,x,Z+OF*q,P/2+TW*q,'idle'],free=[],home=n=>(CR=n===2?C2:C4)===C2?[man(...CR[0]),man(...CR[1]),['carp',-23.3,-46.0,-2.1,'idle'],['smith',-22.5,-45.3,-2.0,'idle']]:CR.map(q=>man(...q));
 // 두 손이 줄을 잡는다
 // 앞손은 팔을 펴고 뒷손은 팔꿈치를 굽혀, 주먹 한가운데로 줄이 지나가게 한다(어깨·팔꿈치를 실제 길이로 셈한다)
 const V=()=>new T.Vector3(),v=V(),rp=V(),el=V(),po=V(),fo=V(),ax=V(),M0=new T.Matrix4(),M1=new T.Matrix4(),Qa=new T.Quaternion(),Qb=new T.Quaternion();
 const HAND={4:new T.Vector3(-.012,-.212,.055),6:new T.Vector3(.024,-.212,.055)},HY=YP+HR,basis=(m,a,b)=>{const x=a.clone().normalize(),z=b.clone().addScaledVector(x,-b.dot(x)).normalize();return m.makeBasis(x,V().crossVectors(z,x),z)};
 const reach=(B,i,x,y,z,far)=>{const b=B[1],j=i+1,s=i===3?-1:1;b.updateWorldMatrix(true,false);v.set(x,y,z);b.worldToLocal(v);rp.set(x+.2,y,z);b.worldToLocal(rp).sub(v).normalize();const u=B[j].position,h=HAND[j],l1=u.length(),l2=h.length();v.sub(B[i].position);
  const d=Math.min(v.length(),(l1+l2)*.992);v.normalize();const c=cl((l1*l1+d*d-l2*l2)/(2*l1*d),-1,1);po.set(.6*s,-.6,far?.35:-.7);po.addScaledVector(v,-po.dot(v)).normalize();
  el.copy(v).multiplyScalar(l1*c).addScaledVector(po,l1*Math.sqrt(1-c*c));fo.copy(v).multiplyScalar(d).sub(el);
  Qa.setFromUnitVectors(ax.copy(u).normalize(),el.normalize());B[i].quaternion.copy(Qa);basis(M0,h,ax.set(0,0,1));basis(M1,fo,rp);Qb.setFromRotationMatrix(M1.multiply(M0.transpose()));B[j].quaternion.copy(Qa.invert().multiply(Qb))};
 const pose=q=>B=>{const l=lean*(1+.06*Math.sin(q.x*9)),far=q.s>0?5:3;B[0].rotation.x=-.05-.30*l*Math.cos(TW);B[0].rotation.z=-q.s*.30*l*Math.sin(TW);B[7].rotation.x=.05+.22*l;B[8].rotation.x=.05+.02*l;B[7].rotation.z=B[8].rotation.z=q.s*.14*l;reach(B,far,q.x+GF-.10*l,HY,Z,1);reach(B,8-far,q.x+GB-.10*l,HY,Z)};
 const man0=()=>{for(const q of crew){q.toil=0;q.lit=q.lit0;q.pose=null;q.busy=false;q.faceRig.hand=null}for(const [k] of CR)for(const i of[0,1,2,3,4,5,6,7,8])A[k].b[i].rotation.set(0,0,0)},man2=n=>{man0();invite(home(n));crew=CR.slice(0,n).map(([k,x,q])=>{const m=A[k];m.busy=true;m.faceRig.hand='grip';m.lit0=m.lit;m.lit=LIT;m.put(m.x,m.z,m.yaw,YP);m.pose=pose({x,s:q});return m})};
 const view=i=>{const r=cam.aspect,o=cl(2*Math.atan(Math.tan(i?.655:.56)/r)*180/P,i?47:r>1.75?57:45,74),h=r>1.75?.13:0;return i?[[-24.6,2.75,-40.5],[-26.92,.86+h,Z],o]:[[-26.2,2.25,-40.5],[-28.62+(h?.42:.33),1.03+(h?.60:0),Z-(h?.29:.22)],o]};
 try{let st,rl,rope,dk,b2,cur=0,pos=0;const D0=[FOOT[0],G0,Z,TH[0]],low=(x,z,l)=>{let y=-9;for(let i=0;i<=6;i++)for(const w of[-.42,0,.42])y=Math.max(y,ground(x-l*i/6,z+w));return y+.075},D1=[-25.9,low(-25.9,-42.55,LEN[0]),-42.55,0],mv=(m,p,q,u,h=0)=>m.put(...p.map((a,i)=>lerp(a,q[i],u)+(i===1?h*Math.sin(u*P):0)));await fade(async()=>{if(mine)mine.visible=false;grow=mow([-26.6,-43.9],0,-1.95,2.7,-2.75,2.15);man2(2);for(const [k] of CR)free.push(empty(A[k]));dk=add(deck(0));dk.put(...D1);const sill=add(grp(...fuse([at(box(.17,.13,.86,'#7d5531','wood',.55),WX-.10,TOP-.075,Z)])));st=add(stone());rl=add(rollers());const mt=['#c9ad78','plain',.7,7];rope=add(grp(...[0,1,2,3].map(()=>rod(.014,...mt))));
   const c=view(0);await cine(c[0],c[1],.01,c[2])});
  // 돌이 간 거리 u(m)를 자리로 바꾼다. 판을 다 오르면 벽 위로 넘어간다
  const put=(i,u,y=0)=>{cur=i;pos=u;const L=LEN[i],q=S0+u,k=ease(cl((q-L+.02)/.14)),a=TH[i]*(1-k),x=FOOT[i]-q*Math.cos(TH[i]),yy=G0+q*Math.sin(TH[i]);const X=lerp(x,WALL[0]+.10,k),Y=lerp(yy,TOP,k);rl.position.set(X,Y,Z);rl.rotation.z=-a;rl.roll(q);st.position.set(X,Y,Z);st.rotation.z=-a;st.translateY(2*RR+y)};
  const lie=(i,y=0,j=0)=>{cur=i;st.rotation.z=0;st.position.set(FOOT[i]+.62+j,G0-.045+y,Z);rl.visible=false};
  f=()=>{for(const q of crew)q.toil=lean*(crew.length===2&&!cur?1:.8);if(!rope)return;const h=[st.position.x-Math.cos(st.rotation.z)*SX/2,0,Z],r=st.rotation.z;h[1]=st.position.y+SY*.55*Math.cos(r)-Math.sin(r)*-SX/2;const n=crew.length,xs=CR.slice(0,n).map(c=>c[1]).sort((a,b)=>b-a),dx=-.10*lean,p=[h,[xs[0]+.36+dx,HY,Z],[xs[n-1]-.06+dx,HY,Z],[xs[n-1]-.36+dx,1.12,Z+.05],[xs[n-1]-.62,1.06,Z+.12]];for(let i=0;i<4;i++)span(rope.children[i],p[i],p[i+1])};loops.add(f);
  eye=()=>({cur,pos:+pos.toFixed(3),n:crew.length,lean:+lean.toFixed(2),x:+st.position.x.toFixed(2),y:+st.position.y.toFixed(2),hy:HY});
  const P0=(d=0)=>[st.position.x,st.position.y+.2+d,Z+.1];
  // 1. 그냥 들어 보기
  lie(0);await wait(.7);s.tip('돌에 줄을 묶었어요.<br>먼저 돌을 <em>번쩍</em> 들어 볼까요?');
  if(await pull(s,{k:'lift',btn:'들어 보기',from:P0(),to:P0(.8),grab:()=>S.rope(),set:u=>{lie(0,.012*ease(u)+.004*Math.sin(u*60)*(u>.1),.004*Math.sin(u*47)*(u>.1))}})<0)return false;S.thud();lie(0);s.tip('끙! 꿈쩍도 안 해요.<br>바로 들어 올리려면 어른이 <em>여덟 명쯤</em> 필요한 무게예요.');await wait(3.4);if(s.stopped)return false;
  // 2. 가파른 길, 둘이서
  S.wood();await tween(.7,u=>mv(dk,D1,D0,ease(u),.35));dk.set();S.thud();rl.visible=true;await tween(.6,u=>{const X=lerp(FOOT[0]+.62,FOOT[0]-S0*Math.cos(TH[0]),ease(u));put(0,0);const e=ease(u);st.position.x=X;st.position.y=lerp(G0-.045,st.position.y,e);st.rotation.z*=e;rl.visible=u>.6});put(0,0);S.scrape();
  s.tip('벽에 <em>판</em>을 걸치고 통나무를 깔았어요.<br>함께 끌어 올려요!');const heave=(i,m,o={})=>{const u0=m*STEP;put(i,u0);const p0=[st.position.x,st.position.y+.2,Z+.1];put(i,u0+STEP);const p1=[st.position.x,st.position.y+.2,Z+.1];put(i,u0);return pull(s,{k:'heave',btn:'영차!',from:p0,to:p1,at:.45,grab:()=>S.rope(),set:u=>{lean=ease(u);put(i,u0+(o.f?o.f(u):STEP*u))},...o.x})};
  if(await heave(0,0,{f:u=>.16*Math.sin(Math.min(1,u*1.15)*P/2)+.006*Math.sin(u*50)*(u>.2)})<0)return false;S.scrape();await tween(.5,u=>{lean=1-.75*u;put(0,.16*(1-u*u))});S.thud();put(0,0);lean=.15;puff(st.position.x+.3,G0+.05,Z,6,'#d9c9a4',.10,.16);
  s.tip('주르륵! 돌이 도로 내려왔어요.<br>길이 가팔라서 <em>두 명</em>으로는 힘이 모자라요.');if(await s.pick([{t:'한스와 브루노 부르기',c:'go',k:'more'}])<0)return false;
  // 3. 넷이서 세 번
  s.tip('');await fade(async()=>{man2(4);lean=0},.25);const N=['','한','두','세','네','다섯','여섯'];s.tip('이제 어른이 <em>네 명</em>이에요. 다 함께 영차!');
  for(let m=0;m<3;m++){if(await heave(0,m)<0)return false;lean=1;S.scrape();S.wood();s.tip(m<2?`영차! <em>${N[m+1]} 번</em>`:'올라갔다! 어른 <em>네 명</em>이 영차 <em>세 번</em>!');await tween(.28,u=>{lean=1-ease(u)});if(s.stopped)return false}
  S.good();lean=0;await wait(1.7);if(s.stopped)return false;const first=st,fr=rl;fr.visible=false;await tween(.55,u=>{const e=ease(u);first.position.set(lerp(WALL[0]+.10,WALL[0],e),lerp(TOP+2*RR,.885,e),lerp(Z,Z+.98,e));first.rotation.y=.05*e});S.thud();
  // 4. 더 긴 판
  rope.visible=false;st=add(stone(!!save.mark));lie(1);{const c=view(1);cine(c[0],c[1],1.1,c[2])}b2=add(deck(1));const A0=[-25.15,low(-25.15,-46.05,LEN[1]),-46.05,0];b2.put(...A0);s.tip('똑같은 돌이 하나 더 있어요.<br>이번에는 <em>두 배 긴 판</em>을 걸치면 어떨까요?');const g0=await s.pick([{t:'더 적은 사람으로 될 것 같아요',k:'a'},{t:'똑같이 네 명이 필요해요',k:'b'},{t:'더 많은 사람이 필요해요',k:'c'}]);if(g0<0)return false;
  s.tip(g0===0?'왜 그렇게 생각했나요? 직접 해 봐요!<br>긴 판을 벽 쪽으로 끌어다 놓아요.':'정말 그럴까요? 직접 해 봐요!<br>긴 판을 벽 쪽으로 끌어다 놓아요.');
  await tween(.7,u=>mv(dk,D0,D1,ease(u),.25));S.wood();
  if(await pull(s,{k:'long',btn:'긴 판 놓기',from:[-26.9,.5,-46.05],to:[-26.9,.75,Z],grab:()=>S.wood(),set:u=>{const e=ease(u);st.position.x=FOOT[1]+.62;mv(b2,A0,[FOOT[1],G0,Z,TH[1]],e,.35)}})<0)return false;S.thud();b2.set();
  // 5. 둘이서 여섯 번
  s.tip('');await fade(async()=>{man2(2);rope.visible=true;rl.visible=true;put(1,0);lean=0},.25);s.tip('한스와 브루노는 잠깐 쉬어요.<br><em>두 명</em>으로도 될까요? 영차!');
  for(let m=0;m<6;m++){if(await heave(1,m,{x:{soon:m>0}})<0)return false;lean=1;S.scrape();if(m%2)S.wood();s.tip(m===0?'이번에는 안 내려와요!<br>영차! <em>한 번</em>':m<5?`영차! <em>${N[m+1]} 번</em>`:'올라갔다! 어른 <em>두 명</em>이 영차 <em>여섯 번</em>!');await tween(.24,u=>{lean=1-ease(u)});if(s.stopped)return false}
  S.star();confetti(-28.6,2.6,Z,160,5);rl.visible=false;await tween(.45,u=>{const e=ease(u);st.position.set(lerp(WALL[0]+.10,WALL[0],e),lerp(TOP+2*RR,WALL[1],e),Z)});lean=0;for(const m of crew){m.pose=null;m.busy=false;m.faceRig.hand=null;m.act='cheer'}rope.visible=false;await wait(2.4);if(s.stopped)return false;ok=done('ramp')?2:1;
 }finally{eye=()=>({});await fade(async()=>{s.end();if(f)loops.delete(f);man0();free.forEach(q=>q());partyHome();ps.forEach(tidy);grow&&grow();rampState();if(mine)mine.visible=true;if(ok)place(-25.9,-42.5,Math.atan2(-25.9+29.0,-42.5+44.05),-.02);else place(...back);await cineEnd(.01)},.25)}
 if(!ok)return false;await card('힘은 덜 들고, 길은 더 멀어요',`${art()}<p style="margin:0 0 10px">왜 두 명으로도 올릴 수 있었을까요?</p><p style="margin:0 0 10px">비탈길은 돌의 무게를 <b>나누어 받쳐 줘요</b>. 길이 덜 가파를수록 더 많이 받쳐 줘서 사람이 드는 힘이 줄어요.</p><p style="margin:0">그 대신 같은 높이까지 <b>더 먼 길</b>을 가야 한답니다.</p>`);
 return ok===2}
rampState();
