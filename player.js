// 1인칭 걷기: 키보드, 마우스, 터치 조이스틱, 부딪힘
import {T,cam,cv,ground,M} from './engine.js';
import {list} from './people.js';
import {floor,high,keepOn,keepOut,HIGH,inside,lift} from './floor.js';
export const me={x:0,z:3.2,y:0,fy:0,yaw:0,pitch:-.02,h:1.28,lock:0,vx:0,vz:0,moved:0,bob:0,run:false,drag:false};   // drag: 참이면 그림을 잡아끄는 예전 방향, 거짓이면 끄는 쪽을 바라본다
const K={},C=M.col,dyn=[];C.b.push([-17.6,36.4,-8,46]);   // dyn: 상황에 따라 켜고 끄는 막힘
export const block=(o)=>{dyn.push(o);return o};
const keys={KeyW:'f',ArrowUp:'f',KeyS:'b',ArrowDown:'b',KeyA:'l',KeyD:'r',ArrowLeft:'tl',ArrowRight:'tr',KeyQ:'tl',ShiftLeft:'run',ShiftRight:'run'};
addEventListener('keydown',e=>{const k=keys[e.code];if(k&&!e.ctrlKey&&!e.metaKey){K[k]=1;if(e.code.startsWith('Arrow'))e.preventDefault()}});addEventListener('keyup',e=>{const k=keys[e.code];if(k)K[k]=0});addEventListener('blur',()=>{for(const k in K)K[k]=0});
export const stick={x:0,y:0,id:null};const pad=document.getElementById('stick'),nub=document.getElementById('nub');let look=null,tap=null;const rest=()=>!look.mv&&performance.now()-look.t>250;export const onTap=[];
const R=56;function setStick(e){const b=pad.getBoundingClientRect();let x=e.clientX-b.left-b.width/2,y=e.clientY-b.top-b.height/2;const d=Math.hypot(x,y);if(d>R){x*=R/d;y*=R/d}stick.x=x/R;stick.y=y/R;nub.style.transform=`translate(${x}px,${y}px)`}
pad.addEventListener('pointerdown',e=>{stick.id=e.pointerId;pad.setPointerCapture(e.pointerId);setStick(e);e.preventDefault()});pad.addEventListener('pointermove',e=>{if(e.pointerId===stick.id)setStick(e)});
const off=e=>{if(e.pointerId!==stick.id)return;stick.id=null;stick.x=stick.y=0;nub.style.transform=''};pad.addEventListener('pointerup',off);pad.addEventListener('pointercancel',off);pad.addEventListener('lostpointercapture',off);
cv.addEventListener('pointerdown',e=>{if(look&&!rest())return;look={id:e.pointerId,x:e.clientX,y:e.clientY,x0:e.clientX,y0:e.clientY,t:performance.now(),mv:false};tap={x:e.clientX,y:e.clientY,t:performance.now()};cv.setPointerCapture(e.pointerId)});
cv.addEventListener('pointermove',e=>{if(!look||e.pointerId!==look.id)return;if(Math.hypot(e.clientX-look.x0,e.clientY-look.y0)>12)look.mv=true;const s=e.pointerType==='touch'?.0056:.0040;if(me.lock<2){const d=me.drag?1:-1;me.yaw+=(e.clientX-look.x)*s*d;me.pitch=Math.max(-.85,Math.min(.95,me.pitch+(e.clientY-look.y)*s*d))}look.x=e.clientX;look.y=e.clientY});
const up=e=>{if(!look||e.pointerId!==look.id)return;look=null;if(tap&&Math.hypot(e.clientX-tap.x,e.clientY-tap.y)<(e.pointerType==='touch'?18:9)&&performance.now()-tap.t<600)for(const f of onTap)f(e.clientX,e.clientY)};cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',e=>{if(look&&e.pointerId===look.id)look=null});
function push(p,r,ppl=true,y=me.fy,up=high(p.x,p.z,y),dy=true){let hit=false;const circ=(x,z,q)=>{const dx=p.x-x,dz=p.z-z,d=Math.hypot(dx,dz),m=q+r;if(d<m){hit=true;const k=d>1e-4?m/d:1;p.x=x+(d>1e-4?dx*k:m);p.z=z+dz*k}},seg=(a,b,c,d,q)=>{const ex=c-a,ez=d-b,l=ex*ex+ez*ez,t=l?Math.max(0,Math.min(1,((p.x-a)*ex+(p.z-b)*ez)/l)):0;circ(a+ex*t,b+ez*t,q)},box=(a,b,c,d)=>{const x=Math.max(a,Math.min(c,p.x)),z=Math.max(b,Math.min(d,p.z)),dx=p.x-x,dz=p.z-z,e=Math.hypot(dx,dz);if(e>=r)return;hit=true;if(e>1e-5){p.x=x+dx/e*r;p.z=z+dz/e*r}else{const o=[p.x-a,c-p.x,p.z-b,d-p.z],m=o.indexOf(Math.min(...o));if(m===0)p.x=a-r;else if(m===1)p.x=c+r;else if(m===2)p.z=b-r;else p.z=d+r}};
 if(up){for(let i=0;i<3;i++){for(const c of C.hi||[])circ(c[0],-c[1],c[2]);for(const d of dyn)if(d.on&&d.up)circ(...d.c);if(ppl)for(const a of list)if(a.solid&&a.root.visible&&Math.abs(a.root.position.y-y)<1.5)circ(a.x,a.z,a.r);if(keepOn(p,y))hit=true}return hit}
 for(let i=0;i<3;i++){for(const c of C.c)circ(c[0],-c[1],c[2]);for(const c of C.l)seg(c[0],-c[1],c[2],-c[3],c[4]);for(const c of C.b)box(c[0],-c[3],c[2],-c[1]);if(keepOut(p,y,r))hit=true;if(dy)for(const d of dyn)if(d.on&&!d.up)d.box?box(...d.box):circ(...d.c);
 if(ppl)for(const a of list)if(a.solid&&a.root.visible&&a.root.position.y<3)circ(a.x,a.z,a.r)}
 // 다닐 수 있는 땅: 성 밖 들판, 성 안마당, 큰 홀, 투석기 뒤뜰, 성벽으로 둘러싸인 뒤쪽 넓은 안마당
 const q=-p.z;if(q>-8.4){const a=q<25?-15.6:-28.6,b=q<25?15.6:q<27.6+(p.x-8.4)*.231?21.4:25.4,n=60;p.x=Math.max(a,Math.min(b,p.x));if(q>n)p.z=-n}else{p.x=Math.max(-13,Math.min(13,p.x));if(q<-13)p.z=13}return hit}
export const free=(x,z,r=.34)=>{const p={x,z};return !push(p,r)&&Math.hypot(p.x-x,p.z-z)<1e-4};
// 길 찾기: 목적지에서 물결처럼 퍼지며 거리를 재 두고, 아이는 가까워지는 쪽으로 내려간다
const GS=.5,GX=-33,GZ=-64,GW=125,GH=155,GN=GW*GH;let FD=null,FK='';
// 칸은 두 층: 0 = 땅과 홀, 1 = 성벽 위. 계단 아래쪽에서 두 층이 이어진다
const GF=new Float32Array(GN*2).fill(-1e3),SOK=new Int8Array(GN*2).fill(-1);   // SOK: 늘 그대로인 벽과 물건의 막힘은 한 번만 셈해 둔다
const shut=(x,z)=>dyn.some(d=>d.on&&!d.up&&(d.box?Math.hypot(x-Math.max(d.box[0],Math.min(d.box[2],x)),z-Math.max(d.box[1],Math.min(d.box[3],z)))<.40:Math.hypot(x-d.c[0],z-d.c[1])<d.c[2]+.40));
export function field(k,tx,tz,ty=0){if(k===FK)return;FK=k;const n=GN*2,ok=SOK,d=FD=new Float32Array(n).fill(1e9),op=i=>{if(ok[i]<0){const q=i%GN,p={x:GX+(q%GW)*GS,z:GZ+Math.floor(q/GW)*GS},x=p.x,z=p.z;if(i<GN){const y=GF[i]=floor(x,z);ok[i]=!push(p,.40,false,y,false,false)&&Math.hypot(p.x-x,p.z-z)<1e-4?1:0}else{const d=HIGH.find(d=>inside(d,x,z,.05));ok[i]=d&&(GF[i]=lift(d,x,z))>.2&&!(C.hi||[]).some(c=>Math.hypot(x-c[0],z+c[1])<c[2]+.36)?1:0}}return ok[i]&&!(i<GN&&dyn.length&&shut(GX+(i%GN%GW)*GS,GZ+Math.floor(i%GN/GW)*GS))};
 const B=[],put=(i,v)=>{const b=Math.floor(v/.5);(B[b]=B[b]||[]).push(i)};const t0=high(tx,tz,ty)?GN:0;for(let i=t0;i<t0+GN;i++){const q=Math.hypot(GX+(i%GN%GW)*GS-tx,GZ+Math.floor(i%GN/GW)*GS-tz);if(q<1.5&&op(i)){d[i]=q;put(i,q)}}
 for(let b=0;b<B.length;b++){const L=B[b];if(!L)continue;for(let h=0;h<L.length;h++){const i=L[h];if(d[i]<b*.5)continue;const o=i<GN?0:GN,x=i%GN%GW,z=Math.floor(i%GN/GW),tie=i<GN?i+GN:i-GN;if(op(tie)&&Math.abs(GF[i]-GF[tie])<.3&&d[i]+.05<d[tie]-1e-5){d[tie]=d[i]+.05;put(tie,d[tie])}for(let a=-1;a<2;a++)for(let c=-1;c<2;c++){if(!a&&!c)continue;const X=x+a,Z=z+c;if(X<0||Z<0||X>=GW||Z>=GH)continue;const j=o+Z*GW+X;if(!op(j)||Math.abs(GF[i]-GF[j])>.62||a&&c&&(!op(o+z*GW+X)||!op(o+Z*GW+x)))continue;const v=d[i]+(a&&c?.7071:.5);if(v<d[j]-1e-5){d[j]=v;put(j,v)}}}}}
export const walked=()=>({FD,GF,GS,GX,GZ,GW,GN});   // 다닐 수 있는 자리(lab/pvs.py 가 읽는다)
export function trail(max=12){if(!FD)return [];const o0=high(me.x,me.z,me.fy)?GN:0;let x=Math.round((me.x-GX)/GS),z=Math.round((me.z-GZ)/GS),b=1e9,s=-1;for(let a=-2;a<3;a++)for(let c=-2;c<3;c++){const X=x+a,Z=z+c;if(X<0||Z<0||X>=GW||Z>=GH)continue;const j=o0+Z*GW+X,v=FD[j]+Math.hypot(GX+X*GS-me.x,GZ+Z*GS-me.z)*1.5;if(v<b){b=v;s=j}}if(s<0||b>1e8)return [];const P=[];for(let k=0;k<max/GS&&s>=0;k++){const o=s<GN?0:GN,X=s%GN%GW,Z=Math.floor(s%GN/GW),e=s<GN?s+GN:s-GN;P.push([GX+X*GS,GZ+Z*GS,GF[s]]);let m=FD[s]-1e-5,t=-1;if(FD[e]<m&&FD[e]<1e8){m=FD[e];t=e}for(let a=-1;a<2;a++)for(let c=-1;c<2;c++){const j=o+(Z+c)*GW+X+a;if(X+a>=0&&X+a<GW&&Z+c>=0&&Z+c<GH&&FD[j]<m){m=FD[j];t=j}}s=t}
 for(let r=0;r<4;r++)for(let i=1;i<P.length-1;i++){P[i]=[(P[i-1][0]+2*P[i][0]+P[i+1][0])/4,(P[i-1][1]+2*P[i][1]+P[i+1][1])/4,(P[i-1][2]+2*P[i][2]+P[i+1][2])/4]}return P}
export function move(dt){if(me.ride)return me.ride(dt,K);
 if(me.lock<2)me.yaw-=((K.tr||0)-(K.tl||0))*dt*1.9;let f=(K.f||0)-(K.b||0)-stick.y,s=(K.r||0)-(K.l||0)+stick.x;const d=Math.hypot(f,s);if(d>1){f/=d;s/=d}if(me.lock)f=s=0;
 me.input=[f,s];const v=K.run||me.run?4.6:3.1,sn=Math.sin(me.yaw),cs=Math.cos(me.yaw),tx=(-sn*f+cs*s)*v,tz=(-cs*f-sn*s)*v,k=Math.min(1,dt*9);me.vx+=(tx-me.vx)*k;me.vz+=(tz-me.vz)*k;
 const p={x:me.x+me.vx*dt,z:me.z+me.vz*dt},ox=me.x,oz=me.z;push(p,.34);me.x=p.x;me.z=p.z;const m=Math.hypot(me.x-ox,me.z-oz);me.moved+=m;me.bob+=m*2.25;const g=me.fy=floor(me.x,me.z,me.fy);me.y+=(g-me.y)*Math.min(1,dt*12);
 if(!me.cine)cam.position.set(me.x,me.y+me.h+Math.sin(me.bob*2)*.018*Math.min(1,m/dt/2.5||0),me.z),cam.rotation.set(me.pitch,me.yaw,0,'YXZ')}
export function place(x,z,yaw,pitch=-.02,y=.3){me.x=x;me.z=z;me.y=me.fy=floor(x,z,y);me.yaw=yaw;me.pitch=pitch;me.vx=me.vz=0}
export const lookYaw=(x,z)=>Math.atan2(me.x-x,me.z-z);
