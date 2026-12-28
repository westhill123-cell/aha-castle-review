// 그림 이야기가 있는 자리: 새로 놓은 물건 세 가지와, 그 위에 뜨는 돋보기(누르면 열린다)
import {T,scene,M,ground,cam,cv} from './engine.js';import {box,ball,rod,span,fuse} from './kit.js';import {floor} from './floor.js';import {quizOf} from './quiz.js';
// 새 물건 자리 [x, z, 도는 각]. world.js 의 FIND 가 함께 쓴다
export const BIT={lime:[7.75,-6.1,.35],red:[21.5,-36.3,-Math.PI/2],drop:[-19.35,-39.75,.5]};
const group=(k,y)=>{const [x,z,a]=BIT[k],g=new T.Group();g.position.set(x,y,z);g.rotation.y=a;scene.add(g);return g},put=(g,m,x,y,z,r=[0,0,0])=>{m.position.set(x,y,z);m.rotation.set(...r);g.add(m);return m},one=g=>{for(const t of g.children.filter(c=>c.isGroup)){t.updateMatrix();for(const m of [...t.children]){m.applyMatrix4(t.matrix);g.add(m)}g.remove(t)}const L=[...g.children];g.remove(...L);g.add(...fuse(L))},stop=(k,r,dx=0,dz=0)=>M.col.c.push([BIT[k][0]+dx,-(BIT[k][1]+dz),r]);
// 석회 반죽 통: 낮은 나무 상자에 하얀 반죽, 흙손 하나와 반죽을 퍼 담은 널
{const [x,z]=BIT.lime,g=group('lime',ground(x,z)),W='#a9743f',D='#8a5a2e',L='#e8e0cc';
put(g,box(1.12,.05,.68,D,'wood'),0,.05,0);for(const s of[-1,1]){put(g,box(1.18,.26,.05,W,'wood'),0,.17,s*.34);put(g,box(.05,.26,.68,W,'wood'),s*.57,.17,0);put(g,box(.07,.07,.76,D,'wood'),s*.42,.015,0)}
put(g,box(1.08,.12,.62,L),0,.17,0);for(const [a,b,r,h] of[[-.26,.06,.2,.34],[.1,-.09,.24,.3],[.33,.1,.15,.36]]){const m=put(g,ball(r,L,'plain',undefined,18),a,.215,b);m.scale.y=h}
const t=new T.Group();t.position.set(.2,.40,.06);t.rotation.set(-.35,.7,.12);g.add(t);const bl=put(t,box(.20,.012,.13,'#9aa1ab','steel'),0,0,0);bl.scale.x=1;put(t,rod(.014,'#6d7480','steel'),.10,.05,0,[0,0,-.5]).scale.y=.11;put(t,rod(.022,D,'wood'),.19,.105,0,[0,0,Math.PI/2-.12]).scale.y=.16;
one(g);stop('lime',.42,-.22,.08);stop('lime',.42,.22,-.08)}
// 귀한 빨간 천: 낮은 궤 위에 접어 둔 옷감과 두루마리, 작은 알갱이가 담긴 그릇
{const g=group('red',floor(BIT.red[0],BIT.red[1],.3)),W='#8a5a2e',R1='#b3202c',R2='#8f1824';
put(g,box(1.05,.40,.52,W,'wood'),0,.20,0);put(g,box(1.12,.05,.58,'#a9743f','wood'),0,.425,0);for(const s of[-1,1])put(g,box(.05,.42,.55,'#4d4a4a','steel'),s*.36,.215,0);
put(g,box(.46,.055,.36,R1,'cloth'),-.24,.48,0,[0,.06,0]);put(g,box(.44,.05,.34,R2,'cloth'),-.23,.532,.005,[0,-.05,0]);put(g,box(.45,.055,.35,R1,'cloth'),-.24,.584,-.005,[0,.03,0]);
const c=put(g,rod(.075,R1,'cloth',undefined,18),.17,.525,-.10,[Math.PI/2,0,.1]);c.scale.y=.36;c.rotation.set(0,0,Math.PI/2);
const w=put(g,rod(.115,'#c79a5a','wood',undefined,20),.34,.485,.13);w.scale.y=.07;for(let i=0;i<19;i++){const a=i*2.4,r=.021*Math.sqrt(i)*1.02;put(g,ball(.0165,i%3?'#6e1a26':'#8e2230','plain',undefined,8),.34+r*Math.cos(a),.528+.012*(1-i/19),.13+r*Math.sin(a))}
one(g);stop('red',.36,0,-.3);stop('red',.36,0,.3)}
// 큰 돌과 작은 돌: 낮은 나무 받침 위에 나란히
{const [x,z]=BIT.drop,g=group('drop',ground(x,z));put(g,box(1.25,.08,.62,'#8a5a2e','wood'),0,.16,0);for(const s of[-1,1])put(g,box(.12,.14,.58,'#a9743f','wood'),s*.42,.06,0);
const a=put(g,ball(.25,'#c9b98f','stone',undefined,26),-.25,.44,0);a.rotation.set(.4,.2,.1);const b=put(g,ball(.095,'#c9b98f','stone',undefined,20),.32,.29,.02);b.rotation.set(.2,1,.4);
one(g);stop('drop',.40,-.24,.1);stop('drop',.40,.24,-.1)}
// ---- 돋보기: 종이 동그라미에 돋보기 하나. 누르면 바로 그림 이야기가 열린다. 보고 난 뒤에는 가까이 갔을 때만 작고 흐리게 남아 다시 볼 수 있다
const mark=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');x.beginPath();x.arc(64,64,54,0,7);x.fillStyle='#fff6e2';x.fill();x.lineWidth=9;x.strokeStyle='#b3491f';x.stroke();x.lineCap='round';x.lineWidth=15;x.strokeStyle='#8a5a2e';x.beginPath();x.moveTo(74,74);x.lineTo(92,92);x.stroke();x.beginPath();x.arc(56,56,22,0,7);x.fillStyle='#d5ebf7';x.fill();x.lineWidth=9;x.strokeStyle='#33261b';x.stroke();x.lineWidth=5;x.strokeStyle='#fff';x.beginPath();x.arc(56,56,12,Math.PI*1.05,Math.PI*1.5);x.stroke();const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t})();
export function marks(FIND,save,quiet){const L=[];for(const f of FIND){if(!quizOf(f.k))continue;const s=new T.Sprite(new T.SpriteMaterial({map:mark,transparent:true,depthWrite:false,toneMapped:false}));s.visible=false;s.scale.setScalar(.001);scene.add(s);const p=f.q||[f.x,floor(f.x,f.z,.3)+(f.qh||1.75),f.z];L.push({f,s,p,v:0,t:L.length})}
 const step=(dt,t,me)=>{const hush=quiet();for(const o of L){const {f,s,p}=o,d=Math.hypot(p[0]-me.x,p[2]-me.z),old=!!(save.quiz&&save.quiz[f.k]),on=!hush&&!(f.need&&!save.done[f.need])&&d<(old?5:13)&&d>.9&&Math.abs(p[1]-me.y-1.6)<3.2;o.old=old;o.v+=((on?1:0)-o.v)*Math.min(1,dt*7);s.visible=o.v>.03;if(!s.visible)continue;s.position.set(p[0],p[1]+.05*Math.sin(t*2.2+o.t),p[2]);s.material.opacity=old?.6:1;s.scale.setScalar(o.v*(old?.15+.02*d:.21+.032*d)*(o===over?1.18:1))}};
 // 화면의 (x,y)에 있는 돋보기 찾기. 손가락으로 눌러도 맞도록 작게 보여도 반지름 36점까지 받아 준다
 const v=new T.Vector3(),ray=new T.Raycaster(),wall=[];let over=null;
 const at=o=>{v.copy(o.s.position).project(cam);const k=innerHeight/(2*Math.tan(cam.fov*Math.PI/360)*o.s.position.distanceTo(cam.position));return {x:(v.x+1)/2*innerWidth,y:(1-v.y)/2*innerHeight,r:o.s.scale.x*.42*k,z:v.z}};
 const pick=(x,y)=>{let b=null,bd=1;for(const o of L){if(o.v<.4)continue;const a=at(o);if(a.z>1)continue;const d=Math.hypot(a.x-x,a.y-y)/Math.max(o.old?27:36,a.r+(o.old?5:14));if(d<bd){bd=d;b=o}}return b};
 // 벽이나 물건 뒤에 완전히 숨은 돋보기는 열지 않는다(가운데와 위아래 옆, 다섯 곳 가운데 하나라도 보이면 연다)
 step.see=o=>{if(!wall.length)scene.traverse(m=>{if(m.isMesh&&!m.isInstancedMesh&&!m.isSkinnedMesh&&m.geometry.attributes.position&&!m.material.transparent&&!m.material.alphaTest)wall.push(m)});const r=o.s.scale.x*.36,R=new T.Vector3().setFromMatrixColumn(cam.matrixWorld,0),U=new T.Vector3().setFromMatrixColumn(cam.matrixWorld,1);
  return [[0,0],[0,r],[r,0],[-r,0],[0,-r]].some(([a,b])=>{v.copy(o.s.position).addScaledVector(R,a).addScaledVector(U,b).sub(cam.position);const d=v.length();ray.set(cam.position,v.divideScalar(d));ray.near=.1;ray.far=d-.05;return !ray.intersectObjects(wall.filter(m=>{for(let q=m;q;q=q.parent)if(!q.visible)return false;return true}),false).length})};
 step.hit=(x,y)=>{const o=pick(x,y);return o&&step.see(o)?o.f:null};
 cv.addEventListener('pointermove',e=>{if(e.pointerType==='touch'||e.buttons)return;const o=pick(e.clientX,e.clientY);if(o!==over){over=o;cv.style.cursor=o?'pointer':''}});
 step.L=L;return step}
