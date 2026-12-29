// 지붕 얹기: 위 기와가 아래 기와를 덮고, 틈을 어긋나게 놓으면 빗물이 틈으로 들어가지 않고 아래로 흘러간다
import {T,scene,cam,mk} from './engine.js';import {A} from './town.js';import {S} from './sound.js';import {tidy,puff,confetti} from './fx.js';import {me,place} from './player.js';
import {save,tween,wait,ease,loops,cine,cineEnd,fade,say,stage,card,report,flat} from './core.js';import {pull,rub,layer,px} from './grip.js';import {done,invite,partyHome} from './acts.js';import {box,rod,span,fuse} from './kit.js';import {mow} from './squire.js';
const P=Math.PI,lerp=(a,b,u)=>a+(b-a)*u,cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),grp=(...L)=>{const g=new T.Group();g.add(...L);return g},at=(m,x,y,z,rx=0,ry=0,rz=0)=>{m.position.set(x,y,z);m.rotation.set(rx,ry,rz);return m},lat=(L,c,k,gi,n=28)=>mk(new T.LatheGeometry(L.map(q=>new T.Vector2(...q)),n),c,k,gi);
const CLAY=['#a8573f','#994b37','#b26549','#934634','#a45d44'],clay=i=>CLAY[(i*7+(i>>2)*3)%5];
// ---- 작은 지붕 틀: 창고 앞 빈터. u 가로, v 처마에서 비탈 위로, n 비탈에서 바깥으로
const FX=-19.2,FZ=-47.9,E=1.0,AN=.80,C=Math.cos(AN),N=Math.sin(AN),W=1.2,TW=.4,TL=.56,EX=.28,TT=.022,H0=.020,H1=.068,GY=-.03;
const pt=(u,v,n=0)=>[FX+u-W/2,E+v*N+n*C,FZ-v*C+n*N];
// 기와 한 장: 머리 뒤쪽에 나무 살에 거는 턱이 있다. 자리의 원점은 기와 가운데
const tile=(w,i,hook=true)=>{const [m]=fuse([box(w-.022,TT,TL,clay(i),'slate',.72),...(hook?[at(box(.085,.034,.030,'#8f3f2b','slate',.55),0,-TT/2-.015,-TL/2+.035)]:[])]);return m};
// 놓인 자세. rev 면 아래 기와가 위 기와를 덮는다
const DL=(H1-H0)/TL,pose=(u,row,rev)=>({p:pt(u,row*EX+TL/2,(H0+H1)/2+TT/2),r:AN+(rev?DL:-DL)}),put=(m,o)=>at(m,...o.p,o.r);
// 어긋나게: 짝수 줄은 온 장 셋, 홀수 줄은 반 장·온 장 둘·반 장
const FULL=[[.2,TW],[.6,TW],[1.0,TW]],HALF=[[.1,TW/2],[.4,TW],[.8,TW],[1.1,TW/2]];
const GZ=FZ+.112,GU=u=>.930-.045*(u-W/2);
function frame(){const L=[],w=(a,b,r=.028,c='#8a6038')=>{const m=span(rod(r,c,'wood',.6,8),a,b);const g=m.geometry;g.scale(1,m.scale.y,1);m.scale.set(1,1,1);L.push(m)};
 for(const u of[.05,W-.05]){const a=pt(u,-.03,-.05),b=pt(u,1.20,-.05);w(a,b,.030);w([a[0],GY,a[2]-.06],pt(u,.05,-.05),.034);w([b[0],GY,b[2]],b,.034);w([a[0],.34,a[2]-.06],[b[0],.34,b[2]],.022)}
 w([FX-W/2+.05,.34,FZ-.86],[FX+W/2-.05,.34,FZ-.86],.022);
 // 기와를 거는 나무 살 셋, 처마 널
 for(const k of[0,1,2])L.push(at(box(W+.02,.024,.040,'#c49a62','wood',.75),...pt(W/2,k*EX+TL-.075,-.004),AN));L.push(at(box(W+.02,.020,.25,'#a8794a','wood',.7),...pt(W/2,.105,-.004),AN));
 // 처마 물받이: 오른쪽이 조금 낮아서 흘러내린 물이 옆 물통으로 모인다
 for(const[y,z,h,d]of[[0,0,.014,.092],[.030,.046,.062,.014],[.018,-.044,.040,.014]])L.push(at(box(W+.22,h,d,'#8f6238','wood',.7),FX+.03,GU(W/2+.03)+y,GZ+z,0,0,-.045));
 return grp(...fuse(L))}
function tub(){const g=grp(...fuse([lat([[0,.014],[.150,.014],[.156,0],[.182,.27],[.166,.27],[.142,.03],[0,.03]],'#a9793f','wood',.75,24),...[.05,.21].map(y=>lat([[.161+y*.09,y-.013],[.169+y*.09,y],[.161+y*.09,y+.013]],'#4b4e54','steel',.6,24))])),w=at(mk(new T.CircleGeometry(.160,24),'#4fa9e2','gloss',.9),0,.205,0,-P/2);w.visible=false;g.add(w);g.water=w;return at(g,FX+W/2+.21,GY,GZ)}
// 곡식 자루: 마른 것과 젖은 것
const SK=[[0,0],[.17,.01],[.205,.09],[.205,.26],[.155,.38],[.058,.435],[.046,.455],[.092,.515],[0,.51]];
function sacks(){const one=(c,t)=>grp(...fuse([-.21,.21].flatMap((d,i)=>[at(lat(SK,c,'cloth',.8,18),FX+d,GY+.01,FZ-.33,0,i),at(lat([[.044,-.014],[.064,0],[.044,.014]],t,'plain',.7,12),FX+d,GY+.455,FZ-.33)]))),dry=one('#dcc494','#8a6b3c'),wet=one('#8f7650','#5e4a2c'),g=grp(dry,wet);g.wet=b=>{dry.visible=!b;wet.visible=!!b;g.on=!!b};g.wet(false);return g}
const pile=()=>{const L=[];for(let i=0;i<7;i++)L.push(at(box(TW-.03,TT,TL,clay(i+3),'slate',.7),FX+1.36+.012*(i%3),GY+.05+.0265*i,FZ+.40+.014*(i%2),0,.32+.04*(i%3-1),0));for(const d of[-.15,.15])L.push(at(box(.5,.05,.06,'#8a6038','wood',.6),FX+1.36,GY+.02,FZ+.40+d,0,.32,0));return grp(...fuse(L))};
function pail(){const g=grp(...fuse([lat([[0,.012],[.135,.012],[.140,0],[.165,.30],[.150,.30],[.128,.03],[0,.03]],'#a9793f','wood',.75,24),...[.06,.23].map(y=>lat([[.146+y*.08,y-.014],[.154+y*.08,y],[.146+y*.08,y+.014]],'#4b4e54','steel',.6,24))])),w=at(mk(new T.CircleGeometry(.150,24),'#4fa9e2','gloss',.9),0,.262,0,-P/2);g.add(w);g.water=w;return g}
// ---- 물방울: 정해진 길을 따라 줄지어 흐른다
const ZX=new T.Vector3(0,1,0),O=new T.Object3D(),d3=new T.Vector3();
const inst=(n,g,c,o)=>{const m=new T.InstancedMesh(g,new T.MeshBasicMaterial({color:c,transparent:true,opacity:o,depthWrite:false}),n);m.frustumCulled=false;m.renderOrder=3;O.scale.setScalar(0);O.updateMatrix();for(let i=0;i<n;i++)m.setMatrixAt(i,O.matrix);return m};
const line=(L,v)=>{const t=[0];for(let i=1;i<L.length;i++){const a=L[i-1],b=L[i];t.push(t[i-1]+Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2])/(v[i-1]||v[v.length-1]))}return{L,t,T:t[t.length-1]}};
const along=(q,s,o)=>{let i=1;while(i<q.t.length-1&&s>q.t[i])i++;const u=cl((s-q.t[i-1])/(q.t[i]-q.t[i-1]||1)),a=q.L[i-1],b=q.L[i];o.position.set(lerp(a[0],b[0],u),lerp(a[1],b[1],u),lerp(a[2],b[2],u));o.quaternion.setFromUnitVectors(ZX,d3.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]).normalize());return o};
function flow(L,dur,hit,stop){const gap=.034,n=Math.ceil(dur/gap),m=inst(n*L.length,new T.SphereGeometry(1,8,6),'#3f9fe0',.82),end=dur+Math.max(...L.map(q=>q.T));scene.add(m);let t=0;const was=L.map(()=>-1);return new Promise(r=>{const f=dt=>{t+=Math.min(dt,.05);L.forEach((q,k)=>{for(let j=0;j<n;j++){const s=t-j*gap,i=k*n+j;if(s<0||s>q.T)O.scale.setScalar(0);else{along(q,s,O);const h=(j*37+k*11)%17/17;O.position.x+=(h-.5)*.022;O.scale.set(.013+.007*h,.030+.014*h,.012)}O.updateMatrix();m.setMatrixAt(i,O.matrix)}const e=Math.floor((t-q.T)/(gap*4));if(t>q.T&&e>was[k]&&t<q.T+dur){was[k]=e;hit(k,q.L[q.L.length-1],e)}});m.instanceMatrix.needsUpdate=true;if(t>end||stop()){loops.delete(f);tidy(m);r()}};loops.add(f)})}
// ---- 창고 지붕: 나무널 바로 위에 얹는 새 기와. 아래 줄부터 차례로 드러난다
const GX=-17.5,GW=9.38,EY=2.778,EZ=-51.35,SL=4.40,GA=Math.atan2(3.172,3.05),GC=Math.cos(GA),GN=Math.sin(GA),ROWS=14,EXG=SL/ROWS,COLS=22,TWG=GW/COLS,ZR=-54.4;
let red=null;
function side(back){const L=[],n=[];for(let k=0;k<ROWS;k++){const h=k%2,v0=k*EXG-.05,l=Math.min(.60,SL+.03-v0);for(let j=0;j<COLS+h;j++){const half=h&&(j===0||j===COLS),u=h?(j===0?TWG/4:j===COLS?GW-TWG/4:j*TWG):(j+.5)*TWG,v=v0+l/2,q=.128+.026+.0125+((j*5+k*3)%4)*.0022,m=box((half?TWG/2:TWG)-.016,.025,l,clay(j*3+k*5+(j*k)%7),'slate',.80);
  at(m,GX-GW/2+u,EY+v*GN+q*GC,back?2*ZR-(EZ-v*GC+q*GN):EZ-v*GC+q*GN,back?-(GA-.082):GA-.082);L.push(m)}n.push(L.length*36)}const [m]=fuse(L);m.castShadow=false;m.rows=n;m.show=r=>m.geometry.setDrawRange(0,r<=0?0:n[Math.min(ROWS,r)-1]);return m}
function trim(){const L=[],Y0=EY+SL*GN+.20;for(let i=0;i<21;i++)L.push(at(mk(new T.CylinderGeometry(.135+.008*(i%2),.135+.008*(i%2),.47,12),clay(i*3+1),'slate',.8),GX-GW/2+(i+.5)*GW/21,Y0,ZR,0,0,P/2));
 for(const s of[-1,1])for(const b of[0,1]){const q=.07,v=SL/2-.02;L.push(at(box(.045,.24,SL+.10,'#7a5734','wood',.65),GX+s*(GW/2+.02),EY+v*GN+q*GC,b?2*ZR-(EZ-v*GC+q*GN):EZ-v*GC+q*GN,b?-GA:GA))}
 const g=grp(...fuse(L));g.traverse(o=>o.isMesh&&(o.castShadow=false));return g}
export function roofState(on=save.done.roof){if(!!on===!!red)return red;if(red){tidy(red);return red=null}const f=side(false),b=side(true),t=trim();red=grp(f,b,t);red.f=f;red.b=b;red.t=t;scene.add(red);return red}
// 볕이 나 있는데 잠깐 내리는 비. 지붕에 떨어진 물은 비탈을 따라 처마로 흘러내린다
function shower(){const n=320,k=170,m=inst(n,new T.BoxGeometry(.013,.36,.013),'#8cc6ee',.66),w=inst(k,new T.SphereGeometry(1,7,5),'#5fb3ea',.80),R=i=>(Math.sin(i*127.1+3.7)*43758.5)%1,r=i=>Math.abs(R(i));scene.add(m,w);let t=0,g=1;const f=dt=>{t+=Math.min(dt,.05);for(let i=0;i<n;i++){const z=lerp(-54.0,-48.4,r(i+900)),top=8.4,v=(EZ-z)/GC,lo=z<EZ?EY+v*GN+.2:0,s=(t*7.5+r(i)*9)%9;O.position.set(lerp(-23.6,-11.6,r(i+300)),top-s,z);O.quaternion.identity();O.scale.setScalar(top-s>lo?g:0);O.updateMatrix();m.setMatrixAt(i,O.matrix)}
  for(let i=0;i<k;i++){const x=GX-GW/2+.1+(GW-.2)*r(i+50),L=r(i+77)*3.6+.6,s=(t*2.1+r(i+11)*6)%6;if(s<L){const v=L-s;O.position.set(x,EY+v*GN+.205*GC,EZ-v*GC+.205*GN);O.rotation.set(GA-P/2,0,0);O.scale.set(.016*g,.060*g,.012*g)}else{const e=s-L,y=EY-e*1.0-e*e*1.6;O.position.set(x,y,EZ+.17+e*.10);O.rotation.set(0,0,0);O.scale.setScalar(0);if(y>0)O.scale.set(.014*g,.045*g,.014*g)}O.updateMatrix();w.setMatrixAt(i,O.matrix)}m.instanceMatrix.needsUpdate=w.instanceMatrix.needsUpdate=true};loops.add(f);return{fade:u=>g=u,end(){loops.delete(f);tidy(m);tidy(w)}}}
let eye=()=>({});export const roofEye=()=>eye();
// ---- 마무리 그림: 왼쪽은 틈과 틈이 만난 지붕, 오른쪽은 어긋나게 덮은 지붕
const art=()=>{const row=(x0,y,L,k)=>L.map(([x,w],j)=>`<rect x="${x0+x}" y="${y}" width="${w}" height="56" rx="4" fill="${CLAY[(j+k)%5]}" stroke="#5a2a1c" stroke-width="3"/>`).join(''),F=[[0,56],[58,56],[116,56]],H=[[0,27],[29,56],[87,56],[145,27]],dr=L=>`<path d="${L}" fill="none" stroke="#1f7fd0" stroke-width="8" stroke-linecap="round" stroke-dasharray="1 13"/>`,sack=(x,c,s)=>`<g transform="translate(0 -50)"><path d="M${x-26} 250c-8-22 4-32 18-36l-6-10h28l-6 10c14 4 26 14 18 36z" fill="${c}" stroke="#4a3a22" stroke-width="3" stroke-linejoin="round"/>${s}</g>`,tx=(x,t)=>`<text x="${x}" y="20" font-size="18" font-weight="800" text-anchor="middle" fill="#33261b">${t}</text>`;
 return `<svg viewBox="0 0 400 206" role="img" aria-label="틈과 틈이 만나면 물이 안으로 들어가고, 틈을 어긋나게 놓으면 아래 기와가 물을 받아 흘려보내는 그림">${tx(97,'틈과 틈이 만나면')}${tx(303,'틈을 어긋나게 놓으면')}${row(11,88,F,2)}${row(11,40,F,0)}${row(217,88,H,2)}${row(217,40,F,0)}${dr('M68 34V160')}${sack(68,'#8f7650','<path d="M58 232v8M68 226v10M78 232v8" stroke="#1f7fd0" stroke-width="5" stroke-linecap="round"/>')}${dr('M274 34V176')}<path d="M256 188c6-6 12 6 18 0s12 6 18 0" fill="none" stroke="#1f7fd0" stroke-width="5" stroke-linecap="round"/>${sack(350,'#e2cb9b','<path d="M340 234l7 7 13-15" fill="none" stroke="#2f8a46" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>')}</svg>`};
// ---- 체험
export async function roof(){report('ward','roof');const a=A.carp,again=!!save.done.roof;
 await say(a,again?['또 와 줬군요! 작은 지붕으로 다시 한번 해 볼까요?']:['곡식 창고 지붕에 새 기와를 얹으려고 해요.','그런데 기와는 아무리 나란히 붙여도 사이에 틈이 남아요. 빗물이 새지 않게 하려면 어떻게 놓아야 할까요?','작은 지붕에 먼저 얹어 보고, 물을 부어 알아봐요!']);
 const s=stage(),back=[me.x,me.z,me.yaw],lit=a.lit,ps=[],add=m=>{scene.add(m);ps.push(m);return m};let ok=false,grow=null,sk,pl,tb,rows=[[],[],[]],stag=null,rev=false,rain=null,st='';
 const asp=()=>cam.aspect,fov=(k,a=40,b=74)=>cl(2*Math.atan(k/asp())*180/P,a,b),front=(d=1)=>cine([FX-.05,1.68,FZ+3.05],[FX+.42,1.24,FZ-.35],d,fov(.60,42)),near=(d=1)=>cine([FX+.12,1.66,FZ+2.55],[FX+.24,flat()?1.60:asp()<1?1.16:1.38,FZ-.35],d,flat()?66:fov(.50,asp()<1?50:56)),lean=(d=1)=>cine([FX-2.02,1.62,FZ+1.66],[FX+.02,flat()?1.65:asp()<1?1.18:1.42,FZ-.32],d,flat()?66:fov(.46,asp()<1?46:54)),wide=(d=1)=>cine([GX+(asp()<1?0:-1.1),2.2,-43.6],[GX+.1,flat()?3.75:3.35,-52],d,fov(.80,48,80));
 // 가로 화면은 안내 글이 물통을 덮으므로 위쪽을 더 보게 한다. 눕힌 휴대폰(flat)은 글이 108점까지 내려와 더 많이 올린다
 const PU=[FX,E+1.62,FZ-.50],pailAt=(row,u=0)=>{const q=pt(W/2,row?.92:.60,.50);at(pl,q[0],q[1]-.12*u,q[2]-.12+.05*u,1.95*u);pl.water.visible=u<.9};
 // 기와 한 장이 날아와 제자리에 놓인다
 const fly=async(m,o,d=.34,h=.30)=>{const p=m.position.clone(),q=m.quaternion.clone(),e=new T.Quaternion().setFromEuler(new T.Euler(o.r,0,0));await tween(d,u=>{const k=ease(u);m.position.set(lerp(p.x,o.p[0],k),lerp(p.y,o.p[1],k)+h*Math.sin(k*P),lerp(p.z,o.p[2],k)+h*.7*Math.sin(k*P));m.quaternion.slerpQuaternions(q,e,k)});put(m,o);S.wood()};
 let ti=0;const fill=async(r,L,skip)=>{const J=[];L.forEach(([u,w],i)=>{if(i===skip)return;J.push((async()=>{await wait(.09*i);const m=add(tile(w,ti++));m.u=u;put(m,{p:[FX+1.36,.3,FZ+.40],r:.4});rows[r].push(m);await fly(m,pose(u,r,rev),.42,.42)})())});await Promise.all(J)};
 const clear=async(R=[1,2])=>{const L=R.flatMap(r=>rows[r]);await tween(.35,u=>L.forEach(m=>{m.position.y+=.012;m.position.x+=.05*u;m.scale.setScalar(1-u*.98)}));for(const m of L){tidy(m);ps.splice(ps.indexOf(m),1)}for(const r of R)rows[r]=[]};
 // 물 길: 어느 틈에서 안으로 들어가는지 놓인 꼴에서 정한다
 const top=H1+TT,LK=u=>{const x=FX+u-W/2;return[x,.50,FZ-.33]},lip=(u,v)=>{const q=pt(W/2,v,.50);return[q[0]+(u-W/2)*.62,q[1]-.02,q[2]+.12]},off=u=>[pt(u,.02,top),pt(u,-.03,top-.01),[FX+u-W/2,GU(u)+.022,GZ],[FX+W/2+.15,GU(W+.15)+.022,GZ],[FX+W/2+.205,.22,GZ]],run=L=>line(L,L.slice(1).map((_,i)=>i?i>L.length-4?1.25:.75:1.6));
 const ways=()=>{const n=rows[1].length?2:0;if(rev)return[.4,.6,.8].map(u=>line([lip(u,.86),pt(u,.80,.075),pt(u,.57,.070),pt(u,.50,.034),pt(u,.27,.012),pt(u,.24,-.05),LK(u)],[1.6,.75,.75,.75,.75,1.1]));
  return[.4,.6,.8].map(u=>{const leak=u!==.6&&!(n&&stag);if(leak)return line(n?[lip(u,.86),pt(u,.78,top),pt(u,.50,.075),pt(u,.43,-.05),LK(u)]:[lip(u,.56),pt(u,.52,.055),pt(u,.45,.050),pt(u,.42,-.05),LK(u)],n?[1.6,.75,.75,1.1]:[1.6,.75,.75,1.1]);return run(n?[lip(u,.86),pt(u,.78,top),pt(u,.57,top),pt(u,.54,top-.014),pt(u,.29,top),pt(u,.26,top-.014),...off(u)]:[lip(u,.56),pt(u,.50,top-.02),...off(u)])})};
 const pour=async(t,n,k)=>{s.tip(t);sk.wet(false);pl.visible=true;const row=rows[1].length?1:0;pailAt(row);const q=pl.position.clone();if(await pull(s,{k:'pour',btn:'물 붓기',from:[q.x,q.y+.15,q.z],to:[q.x,q.y-.42,q.z+.40],grab:()=>S.wood(),set:u=>pailAt(row,ease(u)*.86)})<0)return-1;pailAt(row,1);S.water();st='pour';const L=ways();let wet=false,j=0;
  await flow(L,2.3,(i,p,e)=>{const inn=p[1]>.3;if(!inn)tb.water.visible=true;if(inn&&!wet&&e>3){wet=true;sk.wet(true);S.splash()}if(e%9===0)puff(p[0],p[1]+.03,p[2],1,'#9fd3f2',.03,.08);if(++j%14===0)S.water()},()=>s.stopped);if(s.stopped)return-1;st='';await tween(.3,u=>pailAt(row,1-u));pl.visible=false;return wet?1:0};
 // 둘째 줄 첫 기와를 아이가 끌어다 놓는다. 놓은 자리의 가로 위치를 돌려준다
 const SPOT=[.2,.4,.6,.8,1.0],home=[W+.38,.52,.34];
 const setRow=tip=>{s.tip(tip);const m=add(tile(TW,ti++));let u=home[0],v=home[1],n=home[2];const show=()=>{const near=u>-.1&&u<W+.1&&v>.1&&v<1.1;n+=((near?.14:.34)-n)*.35;at(m,...pt(u,v,n),AN-DL)};n=.34;show();
  const [g,fin]=layer(s,{k:'lay',btn:'여기에 얹기'},t=>px(pt(home[0]-(home[0]-.15)*t,lerp(home[1],EX+TL/2,Math.min(1,t*3)),.2)));let sc=1;const go=async k=>{g.busy=true;m.u=SPOT[k];await fly(m,pose(m.u,1,false),.22,.02);rows[1].push(m);g.end(k)};
  g.start=()=>{S.wood();const a=px(pt(0,.5)),b=px(pt(1,.5));sc=Math.hypot(b[0]-a[0],b[1]-a[1])||1};g.move=(dx,dy)=>{u=cl(u+dx/sc,-.3,W+.55);v=cl(v-dy/sc*1.25,-.1,1.25);show();g.wake();st='u'+u.toFixed(2)};
  g.up=()=>{if(g.busy)return;if(u>-.12&&u<W+.12)return go(SPOT.reduce((b,q,i)=>Math.abs(q-u)<Math.abs(SPOT[b]-u)?i:b,0));g.miss();const a=u,b=v;g.busy=true;tween(.22,k=>{if(!g.over){u=lerp(a,home[0],k);v=lerp(b,home[1],k);show()}}).then(()=>g.busy=false)};g.help=async()=>{g.busy=true;S.wood();const a=u,b=v,k=tries?1:2;await tween(.6,q=>{if(!g.over){u=lerp(a,SPOT[k],ease(q));v=lerp(b,EX+TL/2,ease(q));show()}});if(!g.over)go(k)};return fin};
 let tries=0;
 try{await fade(async()=>{roofState(false);grow=mow([FX+.1,FZ+.1],0,-1.5,2.4,-1.5,1.6);a.lit=1;invite([['carp',FX+1.98,FZ-.40,-1.05,'idle']]);add(frame());sk=add(sacks());add(pile());tb=add(tub());pl=add(pail());pl.visible=false;pailAt(0);await front(.01)});
  eye=()=>({st,stag,rev,wet:!!sk.on,r:rows.map(r=>r.length),n:ps.length});
  // 1. 맨 아래 줄: 턱을 나무 살에 건다
  if(!again){const m=add(tile(TW,ti++)),o=pose(.6,0,false),p0=[FX+.98,1.12,FZ+.52],q0=new T.Quaternion().setFromEuler(new T.Euler(0,0,P)).multiply(new T.Quaternion().setFromEuler(new T.Euler(-P/2,0,0))),q1=new T.Quaternion().setFromEuler(new T.Euler(o.r,0,0));m.u=.6;
   s.tip('기와 뒤에 작은 <em>걸이</em>가 있어요.<br>기와를 끌어서 나무 살에 걸어 볼까요?');if(await pull(s,{k:'hook',btn:'기와 걸기',from:p0,to:o.p,grab:()=>S.wood(),set:u=>{const e=ease(u);m.position.set(lerp(p0[0],o.p[0],e),lerp(p0[1],o.p[1],e)+.22*Math.sin(e*P),lerp(p0[2],o.p[2],e)+.16*Math.sin(e*P));m.quaternion.slerpQuaternions(q0,q1,cl(e*1.25))}})<0)return false;
   put(m,o);rows[0].push(m);S.good();s.tip('잘 걸렸어요!<br>옆에도 나란히 걸어요.');await fill(0,FULL,1);await wait(.6);if(s.stopped)return false;
   // 2. 한 줄만 놓고 물 붓기
   await near(.8);if(s.stopped||await pour('기와를 한 줄로 나란히 걸었어요.<br><em>물</em>을 부으면 어떻게 될까요?')<0)return false;s.tip('어, 틈으로 물이 들어가서<br>곡식 자루가 <em>젖었어요</em>!');await wait(2.6);if(s.stopped)return false}
  else{await fill(0,FULL);if(s.stopped)return false}
  // 3. 둘째 줄: 어디에 얹을지는 아이가 정한다
  for(;;){sk.wet(false);await front(.7);if(s.stopped)return false;const k=await setRow(tries?'이번에는 아래 줄의 <em>틈</em>을 잘 보고<br>기와를 끌어다 얹어 봐요.':'위에 한 줄 더 얹어요.<br>아래 줄의 <em>틈</em>을 보고, 어디에 얹을지 골라 봐요.');if(k<0)return false;stag=k%2===1;const L=stag?HALF:FULL,sk_=L.findIndex(([u])=>u===SPOT[k]);s.tip('같은 방법으로 끝까지 얹을게요.');await fill(1,L,sk_);await fill(2,stag?FULL:L);if(s.stopped)return false;await near(.6);
   const r=await pour(stag?'위아래 틈이 <em>어긋났어요</em>.<br>물을 부어 볼까요?':'위아래 틈이 <em>한 줄</em>로 섰어요.<br>물을 부어 볼까요?');if(r<0)return false;if(stag){S.star();a.act='cheer';s.tip('자루가 <em>보송보송</em>해요!<br>틈으로 들어간 물을 아래 기와가 받아서 흘려보냈어요.');await wait(3.2);a.act='idle';break}
   s.tip('위 틈으로 들어간 물이 바로 아래 틈을 만나<br><em>안으로</em> 떨어졌네요.');await wait(2.8);if(s.stopped)return false;tries++;await clear();if(s.stopped)return false}
  if(s.stopped)return false;
  // 4. 거꾸로 덮으면
  if(!again){await lean(1);if(s.stopped)return false;s.tip('이번에는 <em>거꾸로</em> 놓아 볼게요.<br>아래 기와가 위 기와를 덮어요.');rev=true;await Promise.all(rows.flatMap((L,r)=>L.map(async m=>{await wait(.12*(2-r));await fly(m,pose(m.u,r,true),.5,.34)})));await wait(.8);if(s.stopped||await pour('이렇게 덮으면 물이 어디로 갈까요?')<0)return false;
   s.tip('위 기와를 타고 온 물이<br>아래 기와 <em>밑으로</em> 들어갔어요!');await wait(3);if(s.stopped)return false;rev=false;sk.wet(false);s.tip('그래서 <em>위 기와가 아래 기와를</em> 덮어야 해요.');await Promise.all(rows.flatMap((L,r)=>L.map(async m=>{await wait(.12*r);await fly(m,pose(m.u,r,false),.5,.34)})));await wait(1.2);if(s.stopped)return false}
  // 5. 창고 지붕을 아래 줄부터 덮는다
  roofState(true);red.f.show(0);red.b.visible=red.t.visible=false;invite([['carp',GX+2.6,-48.6,-.25+P,'idle']]);await wide(1.2);if(s.stopped)return false;s.tip('이제 창고 지붕이에요!<br>아래에서 위로 <em>쓸어 올리면</em> 기와가 한 줄씩 얹혀요.');let k=0;
  if(await rub(s,{k:'cover',btn:'같이 얹어요',at:[GX,4.0,-52.4],axis:'y',r:.16,need:again?1.8:2.8,on:p=>{const r=Math.min(ROWS,Math.ceil(p*ROWS));if(r>k){k=r;red.f.show(r);S.wood();const v=(r-.5)*EXG;for(const d of[-3.4,-1.2,1.1,3.3])puff(GX+d,EY+v*GN+.3,EZ-v*GC+.25,1,'#e8cdb8',.34,.3)}}})<0)return false;
  red.f.show(ROWS);red.b.visible=red.t.visible=true;S.star();a.act='cheer';s.tip('새 <em>기와지붕</em>이 완성됐어요!');confetti(GX,5,-50.5,120,8);await wait(1.8);if(s.stopped)return false;a.act='idle';
  rain=shower();S.water();s.tip('앗, 맑은 하늘에서 <em>여우비</em>가 내려요!<br>빗물이 기와를 타고 처마 아래로 흘러가요.');await cine([GX-2.4,2.05,-45.4],[GX+.6,3.05,-52],2.2,fov(.62,44,76));for(let i=0;i<3;i++){S.water();await wait(.9);if(s.stopped)return false}s.tip('창고 안의 곡식은 <em>보송보송</em>하답니다.');await wait(1.2);await tween(1.2,u=>rain.fade(1-u));if(s.stopped)return false;ok=done('roof')?2:1;
 }finally{eye=()=>({});await fade(async()=>{s.end();rain&&rain.end();a.lit=lit;partyHome();ps.forEach(tidy);grow&&grow();if(red&&!save.done.roof)roofState(false);roofState();if(red){red.f.show(ROWS);red.b.visible=red.t.visible=true}if(ok)place(GX-1.2,-45.6,Math.atan2(-1.2,6.5),.10);else place(...back);await cineEnd(.01)},.25)}
 if(!ok)return false;await card('겹치고 어긋나게',`${art()}<p style="margin:0 0 10px">기와 사이에는 틈이 있는데 왜 비가 새지 않을까요?</p><p style="margin:0">위 틈으로 들어간 빗물은 <b>아래 기와</b>가 받아요. 그리고 위 기와가 아래 기와를 덮고 있어서, 물은 거의 다 비탈을 따라 흘러내린답니다.</p>`);
 return ok===2}
roofState();
