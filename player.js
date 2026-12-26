// 1인칭 걷기: 키보드, 마우스, 터치 조이스틱, 부딪힘
import {T,cam,cv,ground,M} from './engine.js';
import {list} from './people.js';
export const me={x:0,z:3.2,y:0,yaw:0,pitch:-.02,h:1.28,lock:0,vx:0,vz:0,moved:0,bob:0,run:false};
const K={},C=M.col,dyn=[];   // dyn: 상황에 따라 켜고 끄는 막힘
export const block=(o)=>{dyn.push(o);return o};
const keys={KeyW:'f',ArrowUp:'f',KeyS:'b',ArrowDown:'b',KeyA:'l',KeyD:'r',ArrowLeft:'tl',ArrowRight:'tr',KeyQ:'tl',ShiftLeft:'run',ShiftRight:'run'};
addEventListener('keydown',e=>{const k=keys[e.code];if(k&&!e.ctrlKey&&!e.metaKey){K[k]=1;if(e.code.startsWith('Arrow'))e.preventDefault()}});addEventListener('keyup',e=>{const k=keys[e.code];if(k)K[k]=0});addEventListener('blur',()=>{for(const k in K)K[k]=0});
export const stick={x:0,y:0,id:null};const pad=document.getElementById('stick'),nub=document.getElementById('nub');let look=null,tap=null;export const onTap=[];
const R=56;function setStick(e){const b=pad.getBoundingClientRect();let x=e.clientX-b.left-b.width/2,y=e.clientY-b.top-b.height/2;const d=Math.hypot(x,y);if(d>R){x*=R/d;y*=R/d}stick.x=x/R;stick.y=y/R;nub.style.transform=`translate(${x}px,${y}px)`}
pad.addEventListener('pointerdown',e=>{stick.id=e.pointerId;pad.setPointerCapture(e.pointerId);setStick(e);e.preventDefault()});pad.addEventListener('pointermove',e=>{if(e.pointerId===stick.id)setStick(e)});
const off=e=>{if(e.pointerId!==stick.id)return;stick.id=null;stick.x=stick.y=0;nub.style.transform=''};pad.addEventListener('pointerup',off);pad.addEventListener('pointercancel',off);pad.addEventListener('lostpointercapture',off);
cv.addEventListener('pointerdown',e=>{if(look)return;look={id:e.pointerId,x:e.clientX,y:e.clientY};tap={x:e.clientX,y:e.clientY,t:performance.now()};cv.setPointerCapture(e.pointerId)});
cv.addEventListener('pointermove',e=>{if(!look||e.pointerId!==look.id)return;const s=e.pointerType==='touch'?.0056:.0040;if(me.lock<2){me.yaw+=(e.clientX-look.x)*s;me.pitch=Math.max(-.85,Math.min(.95,me.pitch+(e.clientY-look.y)*s))}look.x=e.clientX;look.y=e.clientY});
const up=e=>{if(!look||e.pointerId!==look.id)return;look=null;if(tap&&Math.hypot(e.clientX-tap.x,e.clientY-tap.y)<9&&performance.now()-tap.t<450)for(const f of onTap)f(e.clientX,e.clientY)};cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',()=>look=null);
function push(p,r,ppl=true){let hit=false;const circ=(x,z,q)=>{const dx=p.x-x,dz=p.z-z,d=Math.hypot(dx,dz),m=q+r;if(d<m){hit=true;const k=d>1e-4?m/d:1;p.x=x+(d>1e-4?dx*k:m);p.z=z+dz*k}},seg=(a,b,c,d,q)=>{const ex=c-a,ez=d-b,l=ex*ex+ez*ez,t=l?Math.max(0,Math.min(1,((p.x-a)*ex+(p.z-b)*ez)/l)):0;circ(a+ex*t,b+ez*t,q)},box=(a,b,c,d)=>{const x=Math.max(a,Math.min(c,p.x)),z=Math.max(b,Math.min(d,p.z)),dx=p.x-x,dz=p.z-z,e=Math.hypot(dx,dz);if(e>=r)return;hit=true;if(e>1e-5){p.x=x+dx/e*r;p.z=z+dz/e*r}else{const o=[p.x-a,c-p.x,p.z-b,d-p.z],m=o.indexOf(Math.min(...o));if(m===0)p.x=a-r;else if(m===1)p.x=c+r;else if(m===2)p.z=b-r;else p.z=d+r}};
 for(let i=0;i<3;i++){for(const c of C.c)circ(c[0],-c[1],c[2]);for(const c of C.l)seg(c[0],-c[1],c[2],-c[3],c[4]);for(const c of C.b)box(c[0],-c[3],c[2],-c[1]);for(const d of dyn)if(d.on)d.box?box(...d.box):circ(...d.c);
 if(ppl)for(const a of list)if(a.solid&&a.root.visible)circ(a.x,a.z,a.r)}
 // 다닐 수 있는 땅: 성 밖 들판과 성 안마당
 const y=-p.z;if(y>-8.4){const w=y<25?15.6:20.5;p.x=Math.max(-w,Math.min(w,p.x));if(y>36.1)p.z=-36.1}else{p.x=Math.max(-13,Math.min(13,p.x));if(y<-13)p.z=13}return hit}
export const free=(x,z,r=.34)=>{const p={x,z};return !push(p,r)&&Math.hypot(p.x-x,p.z-z)<1e-4};
// 길 찾기: 목적지에서 물결처럼 퍼지며 거리를 재 두고, 아이는 가까워지는 쪽으로 내려간다
const GS=.5,GX=-21,GZ=-37,GW=85,GH=101;let FD=null,FK='';
export function field(k,tx,tz){if(k===FK)return;FK=k;const n=GW*GH,ok=new Int8Array(n).fill(-1),d=FD=new Float32Array(n).fill(1e9),op=i=>{if(ok[i]<0){const p={x:GX+(i%GW)*GS,z:GZ+Math.floor(i/GW)*GS},x=p.x,z=p.z;ok[i]=!push(p,.40,false)&&Math.hypot(p.x-x,p.z-z)<1e-4?1:0}return ok[i]};
 const B=[],put=(i,v)=>{const b=Math.floor(v/.5);(B[b]=B[b]||[]).push(i)};for(let i=0;i<n;i++){const q=Math.hypot(GX+(i%GW)*GS-tx,GZ+Math.floor(i/GW)*GS-tz);if(q<1.5&&op(i)){d[i]=q;put(i,q)}}
 for(let b=0;b<B.length;b++){const L=B[b];if(!L)continue;for(let h=0;h<L.length;h++){const i=L[h];if(d[i]<b*.5)continue;const x=i%GW,z=Math.floor(i/GW);for(let a=-1;a<2;a++)for(let c=-1;c<2;c++){if(!a&&!c)continue;const X=x+a,Z=z+c;if(X<0||Z<0||X>=GW||Z>=GH)continue;const j=Z*GW+X;if(!op(j)||a&&c&&(!op(z*GW+X)||!op(Z*GW+x)))continue;const v=d[i]+(a&&c?.7071:.5);if(v<d[j]-1e-5){d[j]=v;put(j,v)}}}}}
export function trail(max=12){if(!FD)return [];let x=Math.round((me.x-GX)/GS),z=Math.round((me.z-GZ)/GS),b=1e9,s=-1;for(let a=-2;a<3;a++)for(let c=-2;c<3;c++){const X=x+a,Z=z+c;if(X<0||Z<0||X>=GW||Z>=GH)continue;const j=Z*GW+X,v=FD[j]+Math.hypot(a,c)*.6;if(v<b){b=v;s=j}}if(s<0||b>1e8)return [];const P=[];for(let k=0;k<max/GS&&s>=0;k++){P.push([GX+(s%GW)*GS,GZ+Math.floor(s/GW)*GS]);let m=FD[s]-1e-5,t=-1;const X=s%GW,Z=Math.floor(s/GW);for(let a=-1;a<2;a++)for(let c=-1;c<2;c++){const j=(Z+c)*GW+X+a;if(X+a>=0&&X+a<GW&&Z+c>=0&&Z+c<GH&&FD[j]<m){m=FD[j];t=j}}s=t}
 for(let r=0;r<4;r++)for(let i=1;i<P.length-1;i++){P[i]=[(P[i-1][0]+2*P[i][0]+P[i+1][0])/4,(P[i-1][1]+2*P[i][1]+P[i+1][1])/4]}return P}
export function move(dt){
 if(me.lock<2)me.yaw-=((K.tr||0)-(K.tl||0))*dt*1.9;let f=(K.f||0)-(K.b||0)-stick.y,s=(K.r||0)-(K.l||0)+stick.x;const d=Math.hypot(f,s);if(d>1){f/=d;s/=d}if(me.lock)f=s=0;
 me.input=[f,s];const v=K.run||me.run?4.6:3.1,sn=Math.sin(me.yaw),cs=Math.cos(me.yaw),tx=(-sn*f+cs*s)*v,tz=(-cs*f-sn*s)*v,k=Math.min(1,dt*9);me.vx+=(tx-me.vx)*k;me.vz+=(tz-me.vz)*k;
 const p={x:me.x+me.vx*dt,z:me.z+me.vz*dt},ox=me.x,oz=me.z;push(p,.34);me.x=p.x;me.z=p.z;const m=Math.hypot(me.x-ox,me.z-oz);me.moved+=m;me.bob+=m*2.25;const g=ground(me.x,me.z);me.y+=(g-me.y)*Math.min(1,dt*12);
 if(!me.cine)cam.position.set(me.x,me.y+me.h+Math.sin(me.bob*2)*.018*Math.min(1,m/dt/2.5||0),me.z),cam.rotation.set(me.pitch,me.yaw,0,'YXZ')}
export function place(x,z,yaw,pitch=-.02){me.x=x;me.z=z;me.y=ground(x,z);me.yaw=yaw;me.pitch=pitch;me.vx=me.vz=0}
export const lookYaw=(x,z)=>Math.atan2(me.x-x,me.z-z);
