// 천 물들이기: 노랑, 파랑, 빨강 세 통만으로 새 색을 만든다. 파란 통의 천은 꺼낸 뒤에 공기를 만나 파래진다
import {T,scene,cam,mk} from './engine.js';import {A} from './town.js';import {S} from './sound.js';import {tidy,puff,confetti} from './fx.js';import {me,place} from './player.js';
import {save,store,tween,wait,ease,loops,cine,cineEnd,fade,say,stage,card,report,flat} from './core.js';import {pull,rub,layer,px} from './grip.js';import {done,invite,partyHome} from './acts.js';import {box,ball,rod,span,tube} from './kit.js';import {fuse} from './helm.js';import {mow} from './squire.js';
const P=Math.PI,lerp=(a,b,u)=>a+(b-a)*u,cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),sm=(a,b,x)=>{const t=cl((x-a)/(b-a));return t*t*(3-2*t)},grp=(...L)=>{const g=new T.Group();g.add(...L);return g},at=(m,x,y,z,rx=0,ry=0,rz=0)=>{m.position.set(x,y,z);m.rotation.set(rx,ry,rz);return m};
// ---- 자리: 뒤쪽 안마당 계단 앞. 통 세 개가 나란히, 그 뒤에 빨랫줄
const VX=[10.15,11.5,12.85],VZ=-54.7,GY=-.03,WY=.67,RY=.79,HI=1.62,CW=.56,CH=.70,LZ=-56.5,LH=1.98,X0=9.2,X1=13.8,SL=i=>9.75+.70*i,LY=x=>LH-.05*(1-((x-11.5)/2.3)**2);
// ---- 색: 담근 통의 차례는 상관없이 겹친 색으로 정한다
const COL={'':'#f3ead6',y:'#f0c53a',b:'#2f64b8',r:'#c9382c',yy:'#dc9f12',bb:'#1c3a82',rr:'#94191c',by:'#3a9a48',ry:'#ea7a22',br:'#70399a'},
NAME={y:'노란색',b:'파란색',r:'빨간색',yy:'진한 노란색',bb:'진한 파란색',rr:'진한 빨간색',by:'초록색',ry:'주황색',br:'보라색'},NM=['노란','파란','빨간'],KEY=['y','b','r'],mix=(k,i)=>[...k+KEY[i]].sort().join(''),
// 파란 통에서 막 꺼낸 색, 공기를 조금 만난 색
RAW={'':'#d3cf7c',y:'#e3c93f',r:'#b9523a',b:'#5d8f9a'},MID={'':'#74b28a',y:'#a9bd45',r:'#8f4058',b:'#2f5f9c'};
const cc={},hue=h=>cc[h]||(cc[h]=new T.Color(h));
// 천 한 장. 위 가장자리가 원점. h 는 물 위에 걸려 있는 길이이고, 나머지는 물 위에 둥글게 뜬다
const NX=12,NY=16;function sheet(k=''){const m=mk(new T.PlaneGeometry(1,1,NX,NY),'#fff','cloth',.82),g=m.geometry,p=g.attributes.position,t=g.attributes.tint,n=p.count,R=.27;g.boundingSphere=new T.Sphere(new T.Vector3(0,-.35,0),1.2);
 const V=[...Array(n)].map((_,i)=>{const u=i%(NX+1)/NX-.5,v=(i/(NX+1)|0)/NY,a=2*u,b=2*v-1;return{u,v,X:a*Math.sqrt(1-b*b/2)*R,Z:b*Math.sqrt(1-a*a/2)*R,w:.014+.011*Math.sin(a*7+b*3)+.010*Math.sin(b*8-a*4)-.022*Math.max(0,a*a+b*b-1.1),late:cl(1.25*(1-2*Math.abs(u))*Math.min(1,1.9*(1-v)+.1)*.75+.25*(.5+.5*Math.sin(u*23+v*9)*Math.sin(v*17)))}});
 m.shape=(h=9,a=0,sx=0,sz=0)=>{const c=Math.cos(a),s=Math.sin(a);for(let i=0;i<n;i++){const q=V[i],L=q.v*CH,e=h>CH?0:sm(-.05,.13,L-h),x=q.u*CW*(1-.05*Math.sin(q.v*3))+sx*q.v*q.v,y=-L*(1-.10*Math.min(1,(sx*sx+sz*sz)*6)*q.v),z=.021*Math.sin(q.u*17+q.v*2)*Math.min(1,q.v*2+.2)+sz*q.v*q.v;p.setXYZ(i,lerp(x,q.X*c-q.Z*s,e),lerp(y,-h+.008+q.w,e),lerp(z,q.X*s+q.Z*c,e))}p.needsUpdate=true;g.computeVertexNormals()};
 m.tone=(A0,B0,f)=>{const A1=hue(A0),B1=hue(B0);for(let i=0;i<n;i++){const e=sm(0,1,f*1.8-V[i].late*.8);let j=0;for(const k of['r','g','b'])t.array[i*4+j++]=Math.min(255,Math.sqrt(lerp(A1[k],B1[k],e)/1.6)*255)}t.needsUpdate=true};
 m.wind=w=>{for(let i=0;i<n;i++)t.array[i*4+3]=w*V[i].v;t.needsUpdate=true};
 m.k=k;m.tone(COL[k],COL[k],1);m.shape();return m}
// 쇠 솥: 돌 받침과 잔불
const lat=(L,c,k,gi,n=30)=>mk(new T.LatheGeometry(L.map(q=>new T.Vector2(...q)),n),c,k,gi);
function pot(){const L=[lat([[.02,.15],[.22,.16],[.36,.24],[.445,.42],[.455,.60],[.43,.74],[.47,.80],[.45,.82],[.405,.76],[.425,.62],[.42,.52]],'#4a4d54','steel',.62)];
 for(let i=0;i<9;i++){const a=i/9*2*P+.2;if(Math.sin(a)>.55&&Math.cos(a)<.5&&Math.cos(a)>-.5)continue;L.push(at(box(.20,.17+.03*(i%3),.20,i%2?'#cdb98c':'#bba679','stone',.6),.40*Math.cos(a),.09,.40*Math.sin(a),0,-a,0))}
 for(const [x,z,r] of[[-.12,.10,.4],[.14,.12,-.5],[.02,.22,1.2]])L.push(at(rod(.036,'#5a3b24','wood',.5),x,.06,z+.1,P/2,0,r));L.forEach(m=>{if(m.geometry.type==='CylinderGeometry')m.scale.y=.5});
 const e=ball(.24,'#ff8a35','plain',2.2,12);e.scale.set(1,.22,1);L.push(at(e,0,.05,.10));for(const s of[-1,1])L.push(at(mk(new T.TorusGeometry(.055,.012,6,14),'#3c3f45','steel',.6),s*.47,.64,0,0,P/2,0));return grp(...fuse(L))}
// 나무 통
function tub(){const L=[lat([[.02,.03],[.40,.03],[.42,.03],[.455,.40],[.475,.82],[.435,.82],[.425,.62],[.42,.5]],'#b0814c','wood',.66)];for(const y of[.13,.42,.70])L.push(at(mk(new T.CylinderGeometry(.432+y*.056,.430+y*.056,.045,30,1,true),'#6a4a2c','wood',.6),0,y,0));
 for(let i=0;i<18;i++){const a=i/18*2*P;L.push(at(box(.008,.78,.012,'#77522f','wood',.5),.449*Math.cos(a),.42,.449*Math.sin(a),0,-a,-.068))}return grp(...fuse(L))}
// 물: 저으면 물결 줄무늬가 함께 돈다
const LIQ=['#d89a10','#a9a63c','#b01f16'];function bath(i){const w=mk(new T.CircleGeometry(.418,32),LIQ[i],i>1?'plain':'gloss',.95);w.geometry.rotateX(-P/2);const L=[],c=['#f2cf62','#d9d98c','#d6614a'][i];for(let j=0;j<5;j++){const r=.13+.062*j,m=mk(new T.RingGeometry(r,r+.012,20,1,j*2.4,1.1+.25*(j%3)),c,'plain',.95);m.geometry.rotateX(-P/2);L.push(at(m,0,.004,0))}
 // 파란 거품: 공기와 맞닿은 물 위쪽만 파랗다
 if(i===1)for(let j=0;j<34;j++){const n=j%4,q=j*2.4,e=.022*Math.sqrt(j),a=.7+n*1.62+(n%2)*.3+e*Math.cos(q)*2.4,r=.335-.05*(n%2)+e*Math.sin(q)*.55,b=ball(.014+.022*((j*.37)%1),j%3?'#3f6fb8':'#6f97cf','gloss',.95,8);b.scale.y=.45;L.push(at(b,r*Math.cos(a),.004,r*Math.sin(a)))}
 const s=grp(...fuse(L));s.children.forEach(m=>m.castShadow=false);w.castShadow=false;const g=grp(w,s);g.spin=a=>{s.rotation.y=-a};return g}
// 빨랫줄
function line(x0,x1,z,h,sag){const y=x=>h-sag*(1-((x-(x0+x1)/2)/((x1-x0)/2))**2),L=[];for(const x of[x0,x1])L.push(at(rod(.038,'#8a6238','wood',.6,8),x,(h+.10)/2-.05,z),at(ball(.05,'#7a5530','wood',.6,8),x,h+.06,z));L.forEach((m,i)=>{if(!(i%2))m.scale.y=h+.20});L.push(tube([0,.25,.5,.75,1].map(u=>{const x=lerp(x0,x1,u);return [x,y(x),z]}),.009,'#d8c08c','plain',.75));return grp(...fuse(L))}
const pegs=(x,y,z)=>grp(...fuse([-1,1].map(s=>at(box(.018,.075,.03,'#c79a5e','wood',.7),x+s*CW*.40,y-.005,z+.012))));
// ---- 마을에 남는 천
const DX=11.6,DZ=-57.25;let mine=null,key=null;export function dyeState(){const k=save.done.dye?save.dye||'by':null;if(k===key)return;if(mine){tidy(mine);mine=null}key=k;if(k===null)return;const c=sheet(k);c.wind(88);at(c,DX,1.80,DZ);mine=grp(line(DX-.75,DX+.75,DZ,1.82,.02),c,pegs(DX,1.80,DZ));scene.add(mine)}
let eye=()=>({});export const dyeEye=()=>eye();
// ---- 마무리 그림: 천과 통이 만나 새 천이 된다
const CLO=(x,y,c)=>`<path d="M${x-27} ${y-30}h54v56c-9 6-18-5-27 0s-18 6-27 0z" fill="${c}" stroke="#33261b" stroke-width="3" stroke-linejoin="round"/><path d="M${x-10} ${y-26}v42M${x+9} ${y-26}v46" stroke="#0002" stroke-width="2"/>`,
VAT=(x,y,c)=>`<path d="M${x-34} ${y-14}L${x-28} ${y+28}H${x+28}L${x+34} ${y-14}z" fill="#b0814c" stroke="#33261b" stroke-width="3" stroke-linejoin="round"/><path d="M${x-32} ${y+4}h64" stroke="#6a4a2c" stroke-width="5"/><ellipse cx="${x}" cy="${y-14}" rx="34" ry="11" fill="${c}" stroke="#33261b" stroke-width="3"/>`;
const art=()=>{const SG=(x,y,t)=>`<text x="${x}" y="${y+9}" font-size="30" font-weight="800" text-anchor="middle" fill="#33261b">${t}</text>`,row=(y,a,b,c)=>CLO(62,y,COL[a])+SG(122,y,'+')+VAT(190,y,COL[b])+SG(262,y,'=')+CLO(330,y,COL[c]);
 return `<svg viewBox="0 0 400 260" role="img" aria-label="노란 천을 파란 통에 담그면 초록 천, 노란 천을 빨간 통에 담그면 주황 천, 빨간 천을 파란 통에 담그면 보라 천"><rect width="400" height="260" rx="16" fill="#e9f3e2"/>${row(48,'y','b','by')}${row(130,'y','r','ry')}${row(212,'r','b','br')}</svg>`};
// ---- 체험
export async function dye(){report('ward','dye');const a=A.weaver,again=!!save.done.dye;
 await say(a,again?['또 물들이러 갈까요? 이번에는 <em>어떤 색</em>을 만들어 볼지 생각해 봐요!']:['벽걸이를 정말 곱게 짜 주었지요! 이번에는 <em>알록달록한 천</em>이 필요해요.','그런데 물감 통은 <em>노랑, 파랑, 빨강</em> 세 개뿐이랍니다. 다른 색은 어떻게 만들까요? 함께 가 봐요!']);
 const s=stage(),back=[me.x,me.z,me.yaw],lit=a.lit,ps=[],add=m=>{scene.add(m);ps.push(m);return m},kill=m=>{const i=ps.indexOf(m);if(i>=0)ps.splice(i,1);tidy(m)};let ok=false,grow=null,f=null,c=null,pole=null,W=[],now={},sx=0,sz=0,shake=false,tm=0,st=0;
 const asp=()=>cam.aspect,fov=(k,a=40,b=74)=>cl(2*Math.atan(k/asp())*180/P,a,b),wideV=(d=1.2)=>cine([11.45,2.30,-50.5],[11.45,1.10,-55.0],d,fov(.60,40,86)),vatV=(i,d=.8)=>{const x=lerp(11.5,VX[i],.8);return cine([x,2.28,-51.75],[VX[i],flat()?1.25:1.14,-54.9],d,fov(.40,44,66))},lineV=(d=1)=>cine([11.5,1.75,-51.9],[11.5,1.55,-56.5],d,fov(.60));
 // 막대에 걸어 든 천
 const carry=(x,y,z=VZ,h=9)=>{c.position.set(x,y,z);c.shape(h,0,sx,sz);span(pole,[x-.42,y+.012,z],[x+.42,y+.012,z])},over=(x,y)=>carry(x,y,VZ,y-WY);
 const stirP=(x,g)=>[[x+.19*Math.cos(g),WY-.14,VZ+.16*Math.sin(g)],[x+(x<11?-.34:.34)+.07*Math.cos(g),WY+1.0,VZ+.50+.05*Math.sin(g)]],float=(x,g)=>{c.position.set(x,WY,VZ);c.shape(0,g)};
 // 새 천: 아델 쪽에서 건너온다
 const fresh=async(k,x,y=HI)=>{c=add(sheet(k));pole.visible=true;sx=sz=0;S.whoosh();await tween(.7,u=>{const e=ease(u);carry(lerp(8.9,x,e),lerp(1.35,y,e)+.12*Math.sin(u*P),lerp(-54.2,VZ,e))})};
 // 통에 담그기 → 젓기 → 건지기 → (파란 통은) 바람 쐬기. 그만두면 -1
 const dip=async(i,o={})=>{const x=VX[i],k0=c.k,k1=mix(k0,i),blue=i===1,out=blue?RAW[k0]:COL[k1];now={v:i,k:k0};
  if(!o.down){if(o.t)s.tip(o.t);await vatV(i,.9);if(await pull(s,{k:'dip',btn:'담그기',from:[x,HI-.3,VZ],to:[x,RY-.3,VZ],grab:()=>S.rope(),set:u=>over(x,lerp(HI,RY,ease(u)))})<0)return-1}else await vatV(i,.6);
  S.splash();puff(x,WY+.06,VZ+.1,5,['#f2cf62','#c9cc86','#d6614a'][i],.07,.22);let g=.6;await tween(.4,u=>{const e=ease(u),y=lerp(RY,WY,e),q=stirP(x,g);c.position.set(x,y,VZ);c.shape(y-WY,g*e);span(pole,[lerp(x-.42,q[0][0],e),lerp(RY+.012,q[0][1],e),lerp(VZ,q[0][2],e)],[lerp(x+.42,q[1][0],e),lerp(RY+.012,q[1][1],e),lerp(VZ,q[1][2],e)])});
  if(s.stopped)return-1;s.tip(o.stir||(blue?'동글동글, <em>살살</em> 저어 줘요.':'동글동글 저어서 물감이 <em>골고루</em> 배게 해요.'));let b=0;const m=Math.min(innerWidth,innerHeight);
  if(await rub(s,{k:'stir',btn:'같이 저어요',at:[x,WY,VZ],r:.13,need:o.quick?2.6:4,on:(p,dx,dy)=>{g+=Math.hypot(dx,dy)/m*6.5;float(x,g);W[i].spin(g*.8);span(pole,...stirP(x,g));c.tone(COL[k0],out,p);if((p*5|0)>b){b=p*5|0;S.splash()}}})<0)return-1;c.tone(out,out,1);c.k=k1;
  const q=stirP(x,g),g1=g%(2*P);await tween(.35,u=>{const e=ease(u),y=lerp(WY,RY,e);c.position.set(x,y,VZ);c.shape(y-WY,g1);span(pole,[lerp(q[0][0],x-.42,e),lerp(q[0][1],RY+.012,e),lerp(q[0][2],VZ,e)],[lerp(q[1][0],x+.42,e),lerp(q[1][1],RY+.012,e),lerp(q[1][2],VZ,e)])});
  if(s.stopped)return-1;s.tip('막대를 들어서 천을 <em>건져요</em>.');if(await pull(s,{k:'up',btn:'건지기',from:[x,RY,VZ],to:[x,HI,VZ],soon:o.quick,grab:()=>S.rope(),set:u=>{const y=lerp(RY,HI,ease(u)),h=y-WY;c.position.set(x,y,VZ);c.shape(h,g1);span(pole,[x-.42,y+.012,VZ],[x+.42,y+.012,VZ])}})<0)return-1;
  S.splash();for(const d of[-.18,0,.18])puff(x+d,HI-CH,VZ,2,LIQ[i],.045,.10);
  if(blue){s.tip(o.air||'파란 통인데 천은 아직 파랗지 않아요.<br>천을 흔들어서 <em>바람</em>을 쐬어요!');await wait(o.quick?.3:.9);if(s.stopped)return-1;shake=true;let n=0;const r=await rub(s,{k:'air',btn:'같이 흔들어요',at:[x,HI-.4,VZ],r:.12,need:o.quick?2.4:3.6,on:(p,dx,dy)=>{sx=cl(sx+dx/m*1.3,-.30,.30);sz=cl(sz+dy/m*1.1,-.24,.24);p<.5?c.tone(RAW[k0],MID[k0],p*2):c.tone(MID[k0],COL[k1],p*2-1);if((p*4|0)>n){n=p*4|0;S.whoosh()}}});if(r<0)return-1;c.tone(COL[k1],COL[k1],1)}
  now={v:i,k:k1};return 0};
 // 줄에 널기
 const hang=async(i,d=.95)=>{const x=SL(i),y=LY(x),p=c.position.clone(),q=c;shake=false;lineV(d+.2);S.whoosh();const a0=sx,b0=sz;await tween(d,u=>{const e=ease(u);sx=a0*(1-e);sz=(b0+.0)*(1-e)+.10*Math.sin(u*P);carry(lerp(p.x,x,e),lerp(p.y,y,e)+.22*Math.sin(u*P),lerp(p.z,LZ,e))});sx=sz=0;q.position.set(x,y,LZ);q.shape();q.wind(70);pole.visible=false;add(pegs(x,y,LZ));S.wood();c=null};
 // 천을 끌어 아무 통에나 담근다. 고른 통 번호, 다른 단추는 9, 그만은 -1
 const choose=(hint,ex=[])=>{let x=c.position.x,y=c.position.y;const x0=x,y0=y,sc=()=>Math.abs(px([12.5,1.2,VZ])[0]-px([11.5,1.2,VZ])[0])||1,near=()=>VX.reduce((b,v,i)=>Math.abs(v-x)<Math.abs(VX[b]-x)?i:b,0);now={k:c.k,ch:1};
  const [g,fin]=layer(s,{k:'choose',btn:`${NM[hint]} 통에 담그기`,extra:ex},u=>px([lerp(x0,VX[hint],u),lerp(y0-.3,RY-.05,u),VZ]));const go=async n=>{g.busy=true;const a=x,b=y,h=Math.max(b,HI-.15);await tween(.16+.5*Math.abs(VX[n]-a),u=>{if(!g.over)over(x=lerp(a,VX[n],ease(u)),y=lerp(b,Math.abs(VX[n]-a)>.3?h:b,ease(u)))});const b2=y;await tween(.10+.45*(b2-RY),u=>{if(!g.over)over(x,y=lerp(b2,RY,ease(u)))});g.end(n)};
  g.start=()=>S.rope();g.move=(dx,dy)=>{if(g.busy)return;const k=sc(),n=near();x=cl(x+dx/k,9.0,13.6);y-=dy/k;const off=Math.abs(VX[n]-x);y=cl(y,off<.30?RY+.05:RY+CH+.05,HI+.25);over(x,y);g.wake();if(off<.30&&y<RY+.34)go(n)};g.up=()=>{if(g.busy)return;if(y<HI-.22||Math.abs(x-x0)>.45)return go(near());g.miss();const a=x,b=y;g.busy=true;tween(.22,u=>{if(!g.over)over(x=lerp(a,x0,u),y=lerp(b,y0,u))}).then(()=>g.busy=false)};g.help=()=>{S.rope();go(hint)};return fin};
 const start=()=>asp()<1?12.18:9.35;
 try{await fade(async()=>{if(mine)mine.visible=false;grow=mow([11.5,-54.7],0,-2.95,2.95,-2.4,2.5);a.lit=1;invite([['weaver',10.77,-55.45,.12,'idle'],['anna',14.35,-55.3,-.95,'idle']]);
   add(at(pot(),VX[0],GY,VZ));add(at(tub(),VX[1],GY,VZ));add(at(pot(),VX[2],GY,VZ,0,.5,0));W=VX.map((x,i)=>add(at(bath(i),x,WY,VZ)));add(line(X0,X1,LZ,LH,.05));
   add(at(grp(...fuse([at(box(.62,.045,.40,'#a8794a','wood',.65),0,.42,0),...[-1,1].map(q=>at(box(.05,.42,.34,'#8a6038','wood',.6),q*.25,.21,0)),...[0,1,2,3].map(j=>at(box(.46-.01*(j%2),.042,.30,j%2?'#efe5cd':'#e4d8bb','cloth',.8),.006*(j%2),.465+.043*j,0))])),8.95,GY,-54.15,0,.25,0));
   pole=add(rod(.017,'#a9793f','wood',.7,8));pole.visible=false;await wideV(.01)});
  f=dt=>{tm-=dt;if(tm<0){tm=.2;const i=st=2-st;puff(VX[i]+(Math.random()-.5)*.5,WY+.08,VZ+(Math.random()-.5)*.34,1,'#a5d6f2',.13,.12)}if(c&&shake){const k=Math.exp(-dt*3.2);sx*=k;sz*=k;c.shape(9,0,sx,sz)}};loops.add(f);
  eye=()=>({...now,x:c&&+c.position.x.toFixed(2),y:c&&+c.position.y.toFixed(2),n:ps.length});
  if(!again){s.tip('풀과 뿌리에서 얻은 <em>물감 통</em>이에요.<br>노란 통, 파란 통, 빨간 통, 세 가지뿐이에요.');await wait(3.2);if(s.stopped)return false;
   // 1. 흰 천을 노란 통에
   await fresh('',VX[0]);if(await dip(0,{t:'흰 천을 <em>노란 통</em>에 담가요.'})<0)return false;S.good();s.tip('<em>노란 천</em> 완성! 줄에 널어 둘게요.');await wait(.7);if(s.stopped)return false;await hang(0);
   // 2. 흰 천을 파란 통에: 꺼낸 뒤에 파래진다
   await fresh('',VX[1]);if(s.stopped||await dip(1,{t:'이번에는 <em>파란 통</em>이에요.<br>흰 천을 한 장 더 담가 봐요.'})<0)return false;S.star();s.tip('우아! 공기를 만나니까 <em>파란색</em>으로 변했어요!');await wait(2.3);if(s.stopped)return false;await hang(2)}
  else{for(const [i,k] of[[0,'y'],[2,'b']]){const q=add(sheet(k)),x=SL(i);q.position.set(x,LY(x),LZ);q.wind(70);add(pegs(x,LY(x),LZ))}}
  // 3. 노란 천으로 초록 천 만들기: 통은 아이가 고른다
  if(!again){let n=0;for(;;){if(s.stopped)return false;wideV(.9);await fresh('y',start(),HI+.06);if(s.stopped)return false;s.tip(n?'다른 통에도 담가 봐요.<br><em>초록 천</em>은 어느 통에서 나올까요?':'어, <em>초록 통</em>은 없네요?<br>노란 천을 어느 통에 담그면 <em>초록 천</em>이 될까요?');const i=await choose(n>1?1:n?1:1);if(i<0)return false;if(await dip(i,{down:1,quick:1,air:'천을 흔들어서 <em>바람</em>을 쐬어요!'})<0)return false;
    if(c.k==='by'){S.star();a.act='cheer';confetti(VX[1],3,VZ,150,4);s.tip('<em>초록색</em>이에요!<br>노란 천에 파란 물이 겹쳐서 새로운 색이 되었어요.');await wait(2.8);if(s.stopped)return false;await hang(1);a.act='idle';break}
    S.good();s.tip(c.k==='ry'?'우아, <em>주황색</em>이에요! 새로운 색을 찾았어요.<br>그럼 초록색은 어떻게 만들까요?':'더 <em>진한 노란색</em>이 됐어요!<br>같은 색을 겹치면 더 진해지네요.');await wait(2.6);if(s.stopped)return false;const u=3+n%2;if(n>1)kill(ps.find(m=>m.k&&m!==c&&Math.abs(m.position.x-SL(u))<.01));await hang(u);n++}}
  // 4. 내 마음대로
  wideV(.9);await fresh('',start(),HI+.06);if(s.stopped)return false;s.tip('이제 <em>내 마음대로</em> 물들여요!<br>마당에 걸어 둘 천이에요. 어느 통에 먼저 담글까요?');let i=await choose(2);if(i<0||await dip(i,{down:1,quick:1,air:'천을 흔들어서 <em>바람</em>을 쐬어요!'})<0)return false;
  S.good();wideV(.8);s.tip(`지금은 <em>${NAME[c.k]}</em>이에요.<br>다른 통에 한 번 더 담글까요?`);{const x=c.position.x,y=c.position.y;shake=false;await tween(.5,u=>carry(x,lerp(y,HI+.10,u)));sx=sz=0}i=await choose(i===1?0:1,[{t:'이대로 좋아요',c:'go',k:'keep',f:g=>g.end(9)}]);if(i<0)return false;if(i<9&&await dip(i,{down:1,quick:1,air:'천을 흔들어서 <em>바람</em>을 쐬어요!'})<0)return false;
  const k=c.k;S.star();a.act='cheer';s.tip(`내가 만든 <em>${NAME[k]}</em> 천이에요!<br>마당에 걸어 둘게요.`);await wait(1.3);if(s.stopped)return false;await hang(again?1:5);confetti(11.5,3,-56,160,5);await wait(2.4);if(s.stopped)return false;save.dye=k;store();ok=done('dye')?2:1;
 }finally{eye=()=>({});await fade(async()=>{s.end();if(f)loops.delete(f);a.lit=lit;partyHome();ps.forEach(tidy);grow&&grow();dyeState();if(mine)mine.visible=true;if(ok)place(12.1,-53.9,Math.atan2(12.1-DX,-53.9-DZ),-.02);else place(...back);await cineEnd(.01)},.25)}
 if(!ok)return false;await card('두 색을 겹치면 새 색',`${art()}<p style="margin:0 0 10px">초록 통이 없는데 어떻게 초록 천이 나왔을까요?</p><p style="margin:0">노란 물감 위에 파란 물감이 겹치면 우리 눈에는 <b>초록색</b>으로 보여요. 그래서 세 가지 물감만으로도 더 많은 색을 만들 수 있답니다.</p>`);
 return ok===2}
dyeState();
