// 꼬마 기사: 내 방패 만들기와 비껴 막기 시험. 널판 세 장 → 젖은 가죽 → 못 → 말리기 → 내 문장
import {T,scene,cam,ground,mk,newMat,Q,parts} from './engine.js';import {A} from './town.js';import {S} from './sound.js';import {tidy,puff,confetti} from './fx.js';
import {save,store,el,tween,wait,ease,loops,cine,cineEnd,fade,say,ask,stage,report,up,card} from './core.js';import {pull,rub,beat} from './grip.js';import {loc,done,invite,partyHome,self,hideMe} from './acts.js';import {place,me} from './player.js';
import {box,ball,rod,span,tube} from './kit.js';import {grid,fuse} from './helm.js';import {paint,shieldOn,DEF} from './emblem.js';
const P=Math.PI,W=.50,H=.62,HW=.46*W,TOP=H*.47,lerp=(a,b,u)=>a+(b-a)*u;
// ---- 방패 모양: 문장 그림(shieldPath)과 같은 비율. 옆으로 둥글게 휜다
const qx=t=>(1-t)**2*.96+2*t*(1-t)*.94+t*t*.5,qy=t=>(1-t)**2*.45+2*t*(1-t)*.80+t*t*.98,zf=x=>-.8*x*x;
const low=x=>{const a=.5+Math.min(.46,Math.abs(x)/W);let lo=0,hi=1;for(let i=0;i<22;i++){const m=(lo+hi)/2;qx(m)>a?lo=m:hi=m}return H*(.5-qy(lo))};
function skin(L){const p=[],U=[],I=[];for(const [f,nu,nv] of L){const o=p.length/3;for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const q=f(i/nu,j/nv);p.push(...q);U.push(q[0]/W+.5,q[1]/H+.5)}for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=o+j*(nu+1)+i,b=a+nu+1;I.push(a,a+1,b,a+1,b+1,b)}}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();return g}
const Yv=(x,v)=>lerp(low(x),TOP,v),front=(x0,x1,z,nu,nv)=>[(u,v)=>{const x=lerp(x0,x1,u);return[x,Yv(x,v),zf(x)+z]},nu,nv];
const slab=(x0,x1,th,nu=6,nv=12)=>{const X=u=>lerp(x0,x1,u);return skin([front(x0,x1,0,nu,nv),[(u,v)=>{const x=X(1-u);return[x,Yv(x,v),zf(x)-th]},nu,nv],[(u,v)=>{const x=X(u);return[x,low(x),zf(x)-th*(1-v)]},nu,1],[(u,v)=>{const x=X(u);return[x,TOP,zf(x)-th*v]},nu,1],[(u,v)=>[x1,Yv(x1,u),zf(x1)-th*(1-v)],nv,1],[(u,v)=>[x0,Yv(x0,u),zf(x0)-th*v],nv,1]])};
// 가장자리 선: 위 가운데에서 시작해 오른쪽으로 한 바퀴
const edge=(()=>{const R=[[0,TOP],[HW*.5,TOP],[HW-.014,TOP],[HW,TOP-.014],[HW,H*.26]];for(let i=0;i<=9;i++){const t=.02+.98*i/9;R.push([(qx(t)-.5)*W,(.5-qy(t))*H])}const L=R.slice(1,-1).reverse().map(([x,y])=>[-x,y]);return new T.CatmullRomCurve3([...R,...L].map(([x,y])=>new T.Vector3(x,y,zf(x)-.004)),true,'centripetal')})();
const NN=6,nailAt=i=>{const p=edge.getPointAt(((i+.5)/NN)%1);return p.setZ(p.z+.010)};
// ---- 앞면 그림
const CV=document.createElement('canvas');CV.width=400;CV.height=496;const CX=CV.getContext('2d'),tex=new T.CanvasTexture(CV);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=Q.aniso;let pm=null;const pmat=()=>pm||(pm=newMat('mine'),pm.map=tex,pm);
const blank=()=>{CX.fillStyle='#ecdcb6';CX.fillRect(0,0,400,496);tex.needsUpdate=true};
export const repaint=()=>{paint(CV,save.shield||DEF);tex.needsUpdate=true};
const face0=()=>{const m=mk(skin([front(-HW,HW,.005,14,16)]),'#ffffff','plain',1);m.material=pmat();return m};
const rimG=()=>new T.TubeGeometry(edge,84,.0105,6,true),strap=y=>tube([[-.12,y,-.022],[-.06,y,-.066],[.06,y,-.066],[.12,y,-.022]],.0095,'#6b4326','leather',.7);
// 다 만든 방패 한 장(말 탄 내 등에도 멘다). 앞은 +z
export function shield(){repaint();const g=new T.Group(),L=[mk(slab(-HW,HW,.014),'#b98a55','wood',.62),mk(rimG(),'#8a5a32','leather',.7),strap(.07),strap(-.07)];for(let i=0;i<NN;i++){const b=ball(.009,'#d9b45a','gold',.8,8);b.position.copy(nailAt(i));L.push(b)}g.add(...fuse(L),face0());g.traverse(o=>{o.castShadow=true});return g}
// ---- 훈련장 한쪽의 작업대. 체험하는 동안만 나타난다
export const AT={b:[7.6,3.2,0],t:[7.2,2.7,0]};
const BT=.80;let eye=()=>({});export const squireEye=()=>eye();
function bench(){const g=new T.Group(),L=[];const put=(m,x,y,z,ry=0)=>{m.position.set(x,y,z);m.rotation.y=ry;L.push(m);return m};for(let i=0;i<3;i++)put(box(1.56,.055,.262,['#a9794a','#b28352','#a17144'][i],'wood',.62),0,BT-.028,-.27+.27*i);
 for(const x of[-.62,.62]){for(const z of[-.30,.30])put(box(.075,BT-.05,.075,'#8b6038','wood',.5),x,(BT-.05)/2,z);put(box(.06,.07,.56,'#8b6038','wood',.5),x,.24,0)}put(box(1.2,.07,.05,'#8b6038','wood',.5),0,.24,0);
 put(mk(new T.CylinderGeometry(.055,.045,.085,16),'#a8623c','plain',.6),-.62,BT+.043,-.26);put(mk(new T.CylinderGeometry(.046,.046,.01,16),'#d9a441','plain',.8),-.62,BT+.084,-.26);
 put(box(.17,.05,.12,'#7d5531','wood',.55),.62,BT+.025,-.26,.2);for(let i=0;i<7;i++)put(ball(.012,'#d9b45a','gold',.8,8),.57+.018*i,BT+.056,-.285+.021*(i%3));g.add(...fuse(L));return g}
// 놓을 것 자리의 풀을 잠시 눕힌다. 돌려받은 함수를 부르면 다시 자란다
function mow(at,yaw,x0,x1,z0,z1){const c=Math.cos(yaw),s=Math.sin(yaw),R=[];for(const m of parts.grass||[]){const d=m.geometry.attributes.iA.data,a=d.array,o=[];for(let i=0;i<a.length;i+=6){const x=a[i]-at[0],z=a[i+2]-at[1];if(Math.abs(x)>4||Math.abs(z)>4)continue;const u=x*c-z*s,w=x*s+z*c;if(u>x0&&u<x1&&w>z0&&w<z1&&a[i+3]){o.push(i+3,a[i+3]);a[i+3]=0}}if(o.length){d.needsUpdate=true;R.push([d,o])}}return()=>{for(const [d,o] of R){for(let k=0;k<o.length;k+=2)d.array[o[k]]=o[k+1];d.needsUpdate=true}R.length=0}}
// ---- 시험대: 모래 자루 그네와 레일 위 받침대. 사람은 맞히지 않는다
const PY=1.95,SY=.66,DK=.115,LL=PY-SY,XS=.17,RB=.135,CELL=.155;
function rig(){const g=new T.Group(),L=[];const bar=(a,b,r,c='#94673c')=>{const m=rod(r,c,'wood',.6,9);span(m,a,b);L.push(m)},bx=(w,h,d,c,x,y,z)=>{const m=box(w,h,d,c,'wood',.62);m.position.set(x,y,z);L.push(m)};
 for(const x of[-1.62,2.06]){for(const z of[-1,1])bar([x,0,z*.52],[x,PY+.13,-z*.035],.034);bar([x,.62,-.36],[x,.62,.36],.022)}bar([-1.76,PY+.04,0],[2.20,PY+.04,0],.042,'#a9794a');bar([0,PY+.085,0],[0,PY-.03,0],.052,'#5b6470');   // 양 끝에만 다리를 세워 가운데를 비운다
 for(let i=0;i<8;i++)bx(.232,.05,.86,i%2?'#a97c4d':'#9d7144',.10+.237*i,DK-.03,.08);for(const z of[-.28,.44])bx(1.84,DK-.05,.05,'#7d5531',.93,(DK-.05)/2,z);   // 풀에 묻히지 않는 마루
 for(const z of[-.15,.15])bx(1.84,.05,.05,'#7d5531',.93,DK+.02,z);   // 레일
 for(let i=0;i<10;i++)bx(CELL-.006,.05,.13,i%2?'#f1e5c8':'#c8483c',XS+.03+CELL*(i+.5),DK+.012,.36);   // 눈금: 한 칸씩
 g.add(...fuse(L));
 const cart=new T.Group(),C=[],cb=(m,x,y,z)=>{m.position.set(x,y,z);C.push(m)};cb(box(.34,.06,.42,'#b28352','wood',.65),.19,.13,0);for(const x of[.08,.30])for(const z of[-.15,.15]){const w=mk(new T.CylinderGeometry(.055,.055,.035,16),'#7d5531','wood',.6);w.rotation.x=P/2;cb(w,x,.10,z)}cb(box(.06,.42,.06,'#a17144','wood',.62),.12,.36,0);{const m=rod(.018,'#94673c','wood',.6);span(m,[.32,.16,0],[.13,.50,0]);C.push(m)}{const m=mk(new T.ConeGeometry(.028,.07,4),'#f2b632','plain',1);m.rotation.x=P;cb(m,.03,.165,.36);cb(box(.02,.02,.17,'#a17144','wood',.62),.03,.21,.28)}cart.add(...fuse(C));
 const arm=new T.Group();arm.position.set(.045,SY-DK,0);cart.position.y=DK;cart.add(arm);g.add(cart);g.cart=cart;g.arm=arm;
 const bag=new T.Group(),B=[];{const b=mk(new T.SphereGeometry(RB,20,14),'#a4502f','leather',.85);b.scale.set(1,1.18,1);B.push(b);const n=mk(new T.CylinderGeometry(.045,.028,.07,12),'#8a4227','leather',.8);n.position.y=.175;B.push(n);const r=mk(new T.TorusGeometry(.034,.010,6,14),'#e0c48c','plain',.8);r.rotation.x=P/2;r.position.y=.160;B.push(r)}bag.add(...fuse(B));g.add(bag);g.bag=bag;g.rope=rod(.011,'#e4d2a6','plain',.85);g.add(g.rope);
 g.put=p=>{bag.position.set(...p);const d=new T.Vector3(p[0],p[1]-PY,p[2]);bag.quaternion.setFromUnitVectors(new T.Vector3(0,-1,0),d.normalize());const k=new T.Vector3(0,.17,0).applyQuaternion(bag.quaternion).add(bag.position).toArray();span(g.rope,k,[0,PY,0])};g.put([0,SY,0]);return g}
// 자루의 움직임: 줄에 매달린 물체를 잘게 나눠 셈한다
function pend(th){const p=[-LL*Math.sin(th),PY-LL*Math.cos(th),0],v=[0,0,0];return{p,v,step(dt,damp=0){const n=Math.max(1,Math.ceil(dt/.004)),h=dt/n;for(let i=0;i<n;i++){v[1]-=9.8*h;for(let k=0;k<3;k++)p[k]+=v[k]*h;const d=[p[0],p[1]-PY,p[2]],l=Math.hypot(...d);for(let k=0;k<3;k++)d[k]/=l;const w=v[0]*d[0]+v[1]*d[1]+v[2]*d[2],q=Math.exp(-damp*h);for(let k=0;k<3;k++){p[k]=d[k]*LL+(k===1?PY:0);v[k]=(v[k]-w*d[k])*q}}}}}

export async function squire(){report('yard','squire');const a=A.knight,again=!!save.done.squire;let g0=1;
 if(again)await say(a,save.shield?'방패를 또 만들어 볼까요? 이번에는 <em>지금 문장</em>으로 새로 칠해 줄게요!':'방패를 또 만들어 볼까요? 손에 익으면 훨씬 빨라진답니다!');
 else{await say(a,['창도 다뤄 보고 말도 타 봤으니, 이제 <em>꼬마 기사</em>가 될 준비를 해 볼까요?','먼저 그대만의 <em>방패</em>를 만들어요. 쇠가 아니라 가벼운 <em>나무와 가죽</em>으로 만든답니다.']);g0=await ask(a,'무거운 것이 휙 날아오면, 방패를 어떻게 대야 덜 밀릴까요?',['똑바로 마주 대요','비스듬히 돌려 대요','둘이 똑같아요']);await say(a,g0===1?'왜 그렇게 생각했나요? 방패를 만들어서 시험해 봐요!':'그럴까요? 방패를 만들어서 시험해 보면 알 수 있지요!')}
 const s=stage(),ps=[];a.vis=false;let ok=false,phase='plank',n=0,gg=null,grow=()=>{};const by=ground(AT.b[0],AT.b[1]),bg=(...p)=>loc([AT.b[0],by,AT.b[1]],AT.b[2])(...p),tg=(...p)=>loc([AT.t[0],ground(AT.t[0],AT.t[1]),AT.t[1]],AT.t[2])(...p);
 const add=(m,to=scene)=>{to.add(m);if(to===scene)ps.push(m);return m},home=(m,A)=>{m.position.set(A[0],ground(A[0],A[1]),A[1]);m.rotation.y=A[2];return m};
 const B=add(home(bench(),AT.b)),sh=new T.Group();B.add(sh);sh.position.set(0,BT+.066,-.01);sh.rotation.x=-P/2;let R=null;
 const rows=[],D=el('<div class="dent" hidden><b>받침대가 밀려난 칸</b><ul></ul></div>',s.panel),bar=(t,v)=>{const e=el(`<li><span>${t}</span><i>${'<u></u>'.repeat(10)}</i></li>`,D.querySelector('ul')),U=[...e.querySelectorAll('u')];rows.push([t,v]);D.hidden=false;let k=0;return tween(.09*v+.1,u=>{const m=Math.round(u*v);while(k<m)U[k++].className='on'})};
 const key=e=>{if(e.code==='Space'&&!e.repeat&&gg&&!gg.over){e.preventDefault();gg.hit()}};addEventListener('keydown',key);eye=()=>({phase,n,rows,cart:R&&R.cart.position.x,yaw:R&&R.arm.rotation.y});
 const shot=()=>[up()?bg(0,BT+1.72,.86):bg(0,BT+1.02,.66),bg(0,BT+.02,up()?.02:.0),up()?56:50];
 try{
  // 1 널판 붙이기
  const w3=HW*2/3,PL=[-1,0,1].map(i=>{const m=mk(slab(-HW+w3*(i+1)+.0008,-HW+w3*(i+2)-.0008,.014),['#c2935c','#b5854e','#bd8d57'][i+1],'wood',.66);sh.add(m);return m}),far=i=>u=>{const k=1-u;PL[i].position.set((i-1)*.30*k,0,.05*Math.sin(k*P*.5)+.02*k);PL[i].rotation.y=(i-1)*.25*k};far(0)(0);far(2)(0);
  await fade(async()=>{const c=shot();await cine(c[0],c[1],.01,c[2])});s.tip('널판 <b>세 장</b>을 나란히 붙여요. 가운데로 끌어요!');
  for(const i of[0,2]){const d=i-1;if(await pull(s,{k:'plank',btn:'같이 붙여요',from:bg(d*.46,BT+.08,.02),to:bg(d*.15,BT+.08,.02),at:.6,set:far(i)})===-1)return false;S.wood();puff(...bg(d*.08,BT+.09,0),4,'#e6d6b2',.10,.4);s.tip(i?'탁! 널판 세 장이 <b>방패 하나</b>가 됐어요.':'탁! 이번에는 반대쪽 널판이에요.')}S.good();await wait(.8);if(s.stopped)return false;
  // 2 젖은 가죽 씌우고 당기기
  phase='hide';const OV=.034,lg=grid(26,28),hide=mk((lg.lay((u,v)=>[u,v,0]),lg),'#ffffff','leather',.8),wet=new T.Color('#a87a4c'),dry=new T.Color('#e6d3aa');hide.material=newMat('leather');hide.material.side=T.DoubleSide;sh.add(hide);let wr=1;
  const lay=(q,w)=>{wr=w;const ov=.004+(OV-.004)*Math.min(1,w/.24);lg.lay((u,v)=>{const x=lerp(-HW-ov,HW+ov,u),b=low(x)-ov,y=lerp(b,TOP+ov,v),o=Math.max(0,Math.abs(x)-HW)+Math.max(0,y-TOP)+Math.max(0,low(x)-y);return[x*(1-.10*w),y*(1-.08*w),zf(x)+.007-Math.max(0,o-.016)*(1-.6*w)+w*(.017*Math.sin(y*31+x*9+1)+.012*Math.sin(x*38-y*13)+.032)]});const k=1-q;hide.position.set(.62*k,.05*k,.05*Math.sin(q*P)+.03*k);hide.rotation.z=-.5*k};lay(0,1);hide.material.color.copy(wet);
  s.tip('이번에는 <b>물에 적신 가죽</b>이에요. 방패 위로 끌어 덮어요.');if(await pull(s,{k:'hide',btn:'같이 덮어요',from:bg(.60,BT+.10,-.02),to:bg(.05,BT+.10,.0),at:.6,set:u=>lay(ease(u),1)})===-1)return false;S.pop();
  s.tip('쭈글쭈글하네요! 아래로 <b>쭉 당겨서</b> 펴요.');if(await pull(s,{k:'smooth',btn:'같이 당겨요',from:bg(0,BT+.09,.02),to:bg(0,BT+.05,.40),at:.6,set:u=>lay(1,1-.76*u)})===-1)return false;S.brush();S.good();await wait(.3);
  // 3 가장자리 못
  phase='nail';const rim=mk(rimG(),'#8a5a32','leather',.75),full=rim.geometry.index.count,per=full/84;rim.geometry.setDrawRange(0,0);const top=new T.Group();top.position.z=.017;sh.add(top);top.add(rim);const ham=new T.Group();{const b=box(.052,.052,.115,'#c79a5e','wood',.7),w=mk(new T.CylinderGeometry(.012,.014,.34,10),'#a9794a','wood',.7);w.rotation.z=P/2;w.position.x=.19;b.rotation.x=P/2;ham.add(b,w)}add(ham);ham.visible=false;const v3=new T.Vector3(),nw=i=>sh.localToWorld(v3.copy(nailAt(Math.min(NN-1,i)))).toArray();
  let lf=0,hb=false;const hamAt=u=>{const p=nw(n);ham.position.set(p[0],p[1]+.062+.17*(1-u),p[2]);ham.rotation.set(0,AT.b[2]-.5,.55*(1-u),'YXZ')};ham.visible=true;hamAt(0);s.tip('가죽이 벗겨지지 않게 가장자리에 <b>못</b>을 박아요.<br>망치를 들었다 톡!');
  if(await beat(s,{k:'nail',btn:'같이 두드려요',at:nw(0),n:NN,tick:(dt,g)=>{gg=g},lift:u=>{if(!hb){lf=u*.6;hamAt(-lf)}},on:async g=>{if(hb||g.over||n>=NN)return;hb=true;const l0=lf;await tween(.08,u=>hamAt(u*u-(1-u)*l0));S.wood();S.clink(.06);const b=ball(.009,'#d9b45a','gold',.8,8);b.position.copy(nailAt(n));top.add(b);const q=nw(n);puff(q[0],q[1]+.01,q[2],3,'#e6d6b2',.06,.3);const r0=n/NN;n++;tween(.16,u=>rim.geometry.setDrawRange(0,Math.round(84*lerp(r0,n/NN,u))*per));if(n<NN){const p0=ham.position.clone();await tween(.14,u=>{hamAt(0);ham.position.lerpVectors(p0,v3.copy(ham.position),ease(u))});s.tip(n===3?'빙 돌아가며 톡! 톡! <b>반</b>이나 박았어요.':'')}lf=0;hb=false;if(n>=NN)g.end(0)}})===-1)return false;gg=null;while(hb)await wait(.05);ham.visible=false;rim.geometry.setDrawRange(0,full);S.good();
  // 4 마르기
  phase='dry';s.tip('어, 왜 <b>젖은</b> 가죽을 씌웠을까요?');await wait(1.7);if(s.stopped)return false;const w0=wr;s.tip('가죽은 마르면서 <b>바짝 오그라들어요</b>.<br>그래서 널판 세 장을 꽉 움켜쥐지요!');S.creak();await tween(2.6,u=>{const e=ease(u);lay(1,w0*(1-e));top.position.z=.017*(1-e);hide.material.color.lerpColors(wet,dry,e)});S.star();await wait(1.4);if(s.stopped)return false;
  // 5 내 문장 칠하기
  phase='paint';blank();const pic=document.createElement('canvas');pic.width=400;pic.height=496;paint(pic,save.shield||DEF);const fc=face0();sh.add(fc);hide.visible=false;const br=new T.Group();{const h=mk(new T.CylinderGeometry(.010,.007,.24,10),'#8b5a33','wood',.7),f=mk(new T.CylinderGeometry(.013,.011,.035,10),'#c9a23a','gold',.8),t=mk(new T.ConeGeometry(.013,.05,10),'#f3e8cf','plain',.9);h.position.y=.17;f.position.y=.045;t.position.y=.022;t.rotation.x=P;br.add(h,f,t)}add(br);
  const RW=7,way=p=>{const q=Math.min(.9999,p)*RW,r=Math.floor(q),f=q-r;return[r%2?1-f:f,(r+.5)/RW]},brAt=p=>{const [u,v]=way(p),x=(u-.5)*W*.88,y=(.5-v)*H*.94;br.position.copy(sh.localToWorld(v3.set(x,Math.max(low(x),y),zf(x)+.006)));br.rotation.set(-.35,0,-.45)};brAt(0);let last=0;const dab=p=>{for(let q=last;q<=p;q+=.004){const [u,v]=way(q);CX.save();CX.beginPath();CX.arc(u*400,v*496,48,0,P*2);CX.clip();CX.drawImage(pic,0,0);CX.restore()}last=Math.max(last,p);tex.needsUpdate=true};
  s.tip(save.shield?'이제 <b>내 문장</b>을 칠해요. 쓱쓱 문질러요!':'이제 문장을 칠해요. 쓱쓱 문질러요!');let sd=0;if(await rub(s,{k:'paint',btn:'같이 칠해요',at:bg(0,BT+.07,0),need:3.4,r:.13,on:(p,dx,dy)=>{dab(p);brAt(p);sd+=Math.hypot(dx,dy);if(sd>140){sd=0;S.brush()}}})===-1)return false;br.visible=false;repaint();S.star();
  s.tip('<b>내 방패</b> 완성! 멀리서도 누구인지 알아볼 수 있어요.');const c1=up()?bg(0,BT+.95,1.75):bg(0,BT+.75,1.35),q0=sh.rotation.x;await Promise.all([cine(c1,bg(0,BT+.42,0),1.1,up()?46:44),tween(1.1,u=>{const e=ease(u);sh.rotation.x=q0*(1-e)-.12*e;sh.position.y=BT+.066+.33*e})]);await tween(2.2,u=>{sh.rotation.y=.62*Math.sin(u*P*2)});if(s.stopped)return false;save.squire=1;store();
  // 6 시험
  phase='test';const my=shield();await fade(async()=>{B.visible=false;R=add(home(rig(),AT.t));grow=mow(AT.t,AT.t[2],-.10,2.02,-.46,.62);my.rotation.y=-P/2;R.arm.add(my);R.cart.position.x=XS-.045;const c=side();await cine(c[0],c[1],.01,c[2])});
  function side(){return up()?[tg(.55,1.75,4.6),tg(.42,.95,0),58]:[tg(.10,1.62,2.75),tg(.42,.86,0),56]}
  const x0=XS-.045,TH=1.12;
  R.free=()=>loops.delete(R.tk);const trial=async(yaw,label,val,tip,slow=1)=>{R.free();R.cart.position.x=x0;R.arm.rotation.y=yaw;const pt=th=>[-LL*Math.sin(th),PY-LL*Math.cos(th),0];
   if(slow===1){R.put([0,SY,0]);s.tip(tip);if(await pull(s,{k:'bag',btn:'같이 당겨요',from:tg(0,SY,.12),to:tg(...pt(TH)),at:.6,set:u=>R.put(pt(TH*u))})===-1)return -1;S.rope();s.tip('')}else{const p0=R.bag.position.toArray();await tween(.5,u=>R.put(p0.map((v,i)=>lerp(v,pt(TH)[i],ease(u)))))}
   await wait(.12);const b=pend(TH),c=Math.cos(yaw),hitX=XS-RB/c;let hit=false,t=0,done1=false;S.whoosh();
   await new Promise(r=>{const f=dt=>{dt=Math.min(dt,.05)*slow;t+=dt;if(!hit){b.step(dt);if(b.p[0]>=hitX){hit=true;t=0;b.p[0]=hitX;const v=Math.hypot(b.v[0],b.v[1]);S.thud();S.wood();puff(...tg(XS,SY,.05),c>.9?12:6,'#e6d6b2',.18,.5);b.v[1]=0;if(c>.9)b.v[0]=-.22*v;else{b.v[0]=v*(1-c*c);b.v[2]=v*c*Math.sin(yaw);S.whoosh()}}}
     else{b.step(dt,c>.9?.9:.5);const T1=.45+.075*val,u=Math.min(1,t/T1);R.cart.position.x=x0+CELL*val*(2*u-u*u);if(u>=1&&!done1){done1=true;r()}}R.put(b.p);if(s.stopped)r()};loops.add(f);R.tk=f;s.quit.then(r)});
   if(s.stopped)return -1;if(slow===1){S.good();await bar(label,val);await wait(.8)}return s.stopped?-1:0};
  if(await trial(0,'똑바로 댔을 때',8,'방패를 <b>똑바로</b> 세웠어요. 모래 자루를 뒤로 당겼다 놓아요!')===-1)return false;
  s.tip('쿵! 방패가 <b>여덟 칸</b>이나 밀렸어요.');await wait(1.9);R.free();if(s.stopped)return false;
  {const x1=R.cart.position.x,p0=R.bag.position.toArray();await tween(.7,u=>{R.cart.position.x=lerp(x1,x0,ease(u));R.put(p0.map((v,i)=>lerp(v,[0,SY,0][i],ease(u))))})}
  const Y1=P/4;s.tip('이번에는 방패 끝을 끌어 <b>비스듬히</b> 돌려요.');if(await pull(s,{k:'turn',btn:'같이 돌려요',from:tg(XS,SY+.05,.26),to:tg(XS+.30,SY+.05,.20),at:.6,set:u=>{R.arm.rotation.y=Y1*u}})===-1)return false;S.wood();
  if(await trial(Y1,'비스듬히 댔을 때',2,'좋아요! 아까와 <b>똑같은 자루</b>를 똑같이 당겼다 놓아요.')===-1)return false;
  s.tip('어, 이번에는 <b>두 칸</b>뿐이에요. 왜 그럴까요?');await wait(2.3);R.free();if(s.stopped)return false;
  s.tip('천천히 다시 볼까요? 자루를 잘 봐요.');await wait(.4);{const c=up()?[tg(-.15,2.1,2.9),tg(.12,.85,0),52]:[tg(-.35,1.75,1.75),tg(.16,.78,0),50];await cine(c[0],c[1],.7,c[2])}if(await trial(Y1,'',2,'',.24)===-1)return false;
  s.tip('자루가 방패를 타고 <b>옆으로 미끄러졌어요</b>.<br>힘도 함께 비껴 나가서 조금만 밀린 거예요!');S.star();if(await s.pick([{t:'알았어요!',c:'go',k:'ok'}])===-1)return false;R.free();
  ok=done('squire')?2:1;store()
 }finally{removeEventListener('keydown',key);gg=null;if(R)loops.delete(R.tk);D.remove();await fade(async()=>{grow();ps.forEach(tidy);s.end();a.vis=true;await cineEnd(.01)},.25);eye=()=>({})}
 const fst=ok===2;await say(a,[save.done.helm?'투구 윗면이 둥근 까닭을 기억하나요? 방패가 휘어 있는 것도 같은 까닭이에요. <em>힘을 비껴 보내는</em> 거지요.':'그래서 방패는 둥글게 휘어 있어요. 어디로 날아오든 <em>힘을 비껴 보내기</em> 좋거든요.','방패에는 어깨에 메는 끈도 달아 두었어요. 말을 탈 때는 <em>등에 메고</em> 달린답니다!']);return fst}

// ---- 등에 멘 방패: 말 탄 나와 임명식의 나에게 달아 준다
let bk=null;export function wear(k){if(!bk)bk=shield();else repaint();bk.position.set(0,.13,-.175);bk.rotation.set(-.06,P,0);bk.scale.setScalar(.66);k.b[1].add(bk);return bk}
export const unwear=()=>bk?.removeFromParent();
// ---- 꼬마 기사 임명식: 마을 사람들 앞에서 약속하고, 어깨를 톡 두드려 준다
const VOW=['약한 친구를 도울게요','거짓말하지 않을게요','배운 것을 나눌게요'];let deye=()=>({});export const dubEye=()=>deye();
export async function dub(){report('court','dub');const a=A.knight,again=!!save.done.dub;
 await say(a,again?'그날의 약속을 다시 한번 새겨 볼까요?':['방패를 만들고, 말 위에서 과녁도 맞혔군요. 이제 그대도 <em>꼬마 기사</em>가 될 때예요!','안마당에 마을 사람들이 모여 있어요. 기사는 모두 앞에서 <em>약속</em>을 한답니다.']);
 const v=await ask(a,'그대는 어떤 약속을 할래요?',VOW);
 const s=stage(),k=self(),R=A.knight,CP=[-.28,-31.76],RP=[.30,-31.74],RY=Math.atan2(CP[0]-RP[0],CP[1]-RP[1]),KY=RY+P,back=[me.x,me.z,me.yaw];let kd=0,arm=0,tap=0,lift=0,ok=false,phase='kneel',sh=null;deye=()=>({phase,kd,arm,lift,reach:+(deye.d||0).toFixed(3)});
 const kp=(B,t)=>{const u=kd;B[0].position.y=B[0].home.y-.155*u;B[7].rotation.set(-1.5*u,0,0);B[12].rotation.x=1.5*u;B[8].rotation.set(.06*u,0,0);B[13].rotation.x=1.5*u;B[2].rotation.x+=.16*u;B[3].rotation.x-=.62*u;if(lift>0){const e=lift;B[3].rotation.set(-2.75*e,0,.10*e);B[5].rotation.set(-2.75*e,0,-.10*e);B[4].rotation.x=B[6].rotation.x=-.15*e}},rest=new T.Vector3(.10,-.37,0).normalize(),I=new T.Quaternion(),Qa=new T.Quaternion(),tg=new T.Vector3(),np=B=>{if(arm<=0)return;B[0].position.y=B[0].home.y-.137*arm;B[7].rotation.x=B[8].rotation.x=-.8*arm;B[12].rotation.x=B[13].rotation.x=1.6*arm;B[1].rotation.x+=.36*arm;B[2].rotation.x-=.08*arm;k.b[3].getWorldPosition(tg);tg.x+=.05;tg.y+=.03+.17*(1-tap);tg.z+=.15;const l=B[1];l.updateWorldMatrix(true,false);l.worldToLocal(tg).sub(B[5].position);deye.d=tg.length()*1.16;Qa.setFromUnitVectors(rest,tg.normalize());B[5].quaternion.slerpQuaternions(I,Qa,arm);B[6].rotation.set(0,0,0)};
 const v3=new T.Vector3(),at=(y,dz=.2)=>[k.x,k.root.position.y+y,k.z+dz],w=up();
 try{await fade(async()=>{{const L=[['knight',...RP],['hugo',-1.42,-33.3],['tom',-.80,-33.7],['rose',.98,-33.6],['lady',1.52,-33.2],['smith',-1.12,-34.7],['anna',-.35,-34.9],['martha',.52,-34.8],['mason',1.42,-34.6]];invite(L.map(([n,x,z],i)=>[n,x,z,i?Math.atan2(-x*.7,-30.4-z):RY,'idle']))}R.busy=true;R.mv=0;A.dog.goal=null;A.dog.put(-1.02,-31.75,.9);A.knight.pose=np;k.vis=true;k.busy=true;k.mv=0;k.act='idle';k.want=undefined;k.pose=kp;k.put(...CP,KY);sh=wear(k);me.x=0;me.z=-29.2;await cine([w?.12:.10,ground(0,-28.4)+1.35,w?-28.3:-29.15],[.0,w?.95:.84,-32],.01,w?56:47)});
  s.tip(`“<b>${VOW[v]}!</b>” <br>한쪽 무릎을 꿇어요. 아래로 끌어 봐요.`);if(await pull(s,{k:'kneel',btn:'무릎 꿇기',from:at(.95),to:at(.45),at:.6,set:u=>{kd=u}})===-1)return false;kd=1;S.step();await wait(.5);if(s.stopped)return false;
  phase='tap';await tween(.7,u=>{arm=ease(u)});arm=1;for(let i=0;i<2;i++){await tween(.22,u=>{tap=u*u});tap=1;S.pop();s.tip(i?'톡! 이제 그대는 <b>꼬마 기사</b>예요!':'로베르가 손으로 어깨를 <b>톡!</b>');await wait(.75);if(s.stopped)return false;await tween(.35,u=>{tap=1-ease(u)})}await tween(.5,u=>{arm=1-ease(u)});arm=0;await wait(1.1);
  s.tip('그런데 왜 <b>여러 사람 앞에서</b> 했을까요?');await wait(2.2);if(s.stopped)return false;s.tip('글을 읽고 쓸 줄 아는 사람이 드물던 때였어요.<br>그래서 <b>직접 보고 기억해 줄 사람들</b>이 꼭 필요했답니다.');if(await s.pick([{t:'알았어요!',c:'go',k:'ok'}])===-1)return false;
  phase='rise';s.tip('');await tween(.7,u=>{kd=1-ease(u)});kd=0;k.want=undefined;{const K0=((KY+P)%(2*P)+2*P)%(2*P)-P;await Promise.all([tween(.6,u=>{const e=ease(u);k.put(CP[0]-.10*e,CP[1]+.05*e,K0*(1-e))}),tween(.6,u=>{const e=ease(u);R.put(lerp(RP[0],.70,e),lerp(RP[1],-32.05,e),RY*(1-e)-.22*e)})])}unwear();sh=shield();sh.scale.setScalar(.80);k.root.add(sh);const hold=u=>{lift=u;sh.position.set(0,lerp(.62,1.42,u),lerp(.26,.14,u));sh.rotation.set(-.10*u,0,0)};hold(.02);await cine([w?-.1:.05,ground(0,-28.4)+1.38,w?-27.9:-28.95],[.06,1.10,-32.1],.7,w?58:49);
  s.tip('일어나서 <b>내 방패</b>를 번쩍 들어 올려요!');if(await pull(s,{k:'raise',btn:'번쩍 들기',from:at(.75,.3),to:at(1.45,.3),at:.6,set:u=>hold(Math.max(.02,u))})===-1)return false;hold(1);phase='cheer';for(const n of['hugo','tom','lady','rose','martha','mason','smith','anna','knight'])if(A[n])A[n].act='cheer';S.star();S.bell();confetti(0,ground(0,-31.7)+3.4,-31.7,260,8);s.tip('“와, 저 <b>문장</b> 좀 봐! 멀리서도 누구인지 알겠어!”');save.vow=v;ok=done('dub')?2:1;store();await wait(4.2);
 }finally{deye=()=>({});await fade(async()=>{s.end();k.pose=null;for(const i of[0,1,2,3,4,5,6,7,8,12,13]){k.b[i].rotation.set(0,0,0);k.b[i].position.copy(k.b[i].home)}if(sh!==bk)tidy2(sh);unwear();hideMe();R.pose=null;R.busy=false;for(const i of[0,1,2,5,6,7,8,12,13]){R.b[i].rotation.set(0,0,0);R.b[i].position.copy(R.b[i].home)}partyHome();place(...back);await cineEnd(.01)},.25)}
 if(!ok)return false;const cv=document.createElement('canvas');cv.width=300;cv.height=340;shieldOn(cv,save.shield||DEF);
 await card('우리 마을의 꼬마 기사',`<div style="display:flex;gap:26px;flex-wrap:wrap;align-items:center"><div id="cs"></div><div style="flex:1;min-width:280px;font-size:21px"><p style="margin:0 0 12px">나의 약속 <b>“${VOW[v]}!”</b></p><p style="margin:0 0 12px">진짜 기사는 <b>일곱 살 무렵</b>부터 배우기 시작해서, <b>스무 살 안팎</b>이 되어서야 임명을 받았어요.</p><p style="margin:0">왜 그렇게 오래 걸렸을까요? 말과 창을 다루는 솜씨뿐 아니라, 말을 돌보고 예의를 지키는 법까지 차근차근 익혀야 했거든요.</p></div></div>`,{on:e=>{e.querySelector('#cs').append(cv);cv.style.width='190px'}});return ok===2}
const tidy2=g=>{g?.removeFromParent();g?.traverse(o=>o.isMesh&&o.geometry.dispose())};
