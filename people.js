// 사람과 동물: 뼈대, 자세, 걷기, 눈 깜빡임, 말하기
import {T,scene,cam,M,geom,newMat,ground,shade,Qname,LT,on,gather} from './engine.js';
import {strip,face} from './face.js';import {floor} from './floor.js';
const LQ=/[?&]ld=([\d.]+),([\d.]+)/.exec(location.search),LD=LQ?[+LQ[1],+LQ[2]]:on('ppl')?[1.8,4.6]:LT?[2.2,7]:Qname==='high'?[11,28]:[7,18];   // 가까이·중간·멀리에서 쓸 모형을 나누는 거리(m)
const G={};   // 형상은 한 번만 풀어 여러 명이 함께 쓴다
// 한 사람의 여러 조각을 하나로 합쳐 한 번에 그린다. 조각의 질감 번호는 tint 의 넷째 칸에 적는다
const KIND={body:0,plain:1,gloss:2,gold:3,steel:4,leather:5,spark:6};
const load=n=>G[n]||(G[n]=(()=>{const L=Object.entries(M.chars[n].parts).map(([k,c])=>[k,c,geom(c)]),N=L.reduce((s,[,c])=>s+c.n,0),g=new T.BufferGeometry(),A={},Z=[0,1,2].map(i=>L.reduce((s,[,c])=>s+(c.lod||[c.i])[Math.min(i,(c.lod||[1]).length-1)],0)),I=new Uint32Array(Z[0]+Z[1]+Z[2]);
 for(const [a,sz,nz] of[['position',3],['normal',4,1],['uv',2],['tint',4,1],['gi',4,1],['skinIndex',4],['skinWeight',4,1]]){const C=L[0][2].attributes[a].array.constructor,b=A[a]=new C(N*sz);let o=0;for(const [k,c,h] of L){b.set(h.attributes[a].array,o*sz);if(a==='tint')for(let i=0;i<c.n;i++)b[(o+i)*4+3]=(KIND[k]??1)*36;if(a==='uv'&&k!=='body')for(let i=0;i<c.n;i++)b[(o+i)*2]=k==='leather'?1:0;o+=c.n}g.setAttribute(a,new T.BufferAttribute(b,sz,!!nz))}
 let w=0;g.lod=[];for(let i=0;i<3;i++){let o=0;const s0=w;for(const [,c,h] of L){const q=c.lod||[c.i],l=Math.min(i,q.length-1);let s=0;for(let k=0;k<l;k++)s+=q[k];const X=h.index.array;for(let k=0;k<q[l];k++)I[w++]=X[s+k]+o;o+=c.n}g.lod.push([s0,w-s0])}
 if(n==='kid'||n==='minstrel'){const p=A.position,c=A.tint,j=A.skinIndex;for(let i=0;i<N;i++)if(j[i*4]===2&&c[i*4]>120&&p[i*3+2]<-.1&&p[i*3+1]<.92)p[i*3+2]*=.84}   // 단발머리 뒤로 비어져 나온 목덜미 살을 머리카락 안으로 넣는다
 g.setIndex(new T.BufferAttribute(I,1));g.setDrawRange(...g.lod[0]);return[['body',g]]})());
export const gate={shut:false,z:-25.9};
export const list=[];
const HUM=n=>M.chars[n].par.length>10;
export class Actor{
constructor(model,o={}){
 const C=M.chars[model];this.model=model;this.name=o.name||model;this.human=HUM(model);this.s=o.s||(this.human?1.16:1);this.o=o;this.root=new T.Group();
 this.b=C.J.map((j,i)=>{const b=new T.Bone(),p=C.par[i];b.position.set(...(p<0?j:j.map((v,k)=>v-C.J[p][k])));b.home=b.position.clone();return b});C.par.forEach((p,i)=>p<0?0:this.b[p].add(this.b[i]));this.root.add(this.b[0]);this.root.updateMatrixWorld(true);
 this.sk=new T.Skeleton(this.b);this.root.scale.setScalar(this.s);   // 크기는 뼈대를 묶은 뒤에 바꾼다(먼저 바꾸면 관절 중심이 어긋난다)
 this.mats=[];
 let F=null;for(const [k,g0] of load(model)){if(this.human){F=strip(model,C.J,g0);G[model]=[[k,F.g]]}const g=gather(F?F.g:g0),m=newMat('person'),e=new T.SkinnedMesh(g,m);e.bind(this.sk,new T.Matrix4());e.bindMode='attached';e.boundingSphere=new T.Sphere(new T.Vector3(0,.8,0),this.human?1.9:1.5);e.castShadow=k!=='spark'&&!LT;e.receiveShadow=true;const z=g.lod.length-1;e.onBeforeRender=()=>e.geometry.setDrawRange(...g.lod[Math.min(z,this.lod)]);e.onBeforeShadow=()=>e.geometry.setDrawRange(...g.lod[Math.min(z,this.lod+1)]);this.root.add(e);if(m.userData.L)this.mats.push(m)}
 this.J=C.J;this.ph=Math.random()*9;this.blink=1+Math.random()*3;this.talk=0;this.act=o.act||'idle';this.path=o.path;this.pi=0;this.wait=0;this.spd=o.spd||.9;this.r=o.r??(this.human?.34:.4);this.solid=o.solid!==false;this.look=0;this.lit=o.lit||0;this.vis=true;this.lod=0;
 if(this.human)this.faceRig=face(this,F);
 this.put(o.x||0,o.z||0,o.yaw||0,o.y);scene.add(this.root);list.push(this)}
put(x,z,yaw,y){this.x=x;this.z=z;this.y=y;if(yaw!==undefined)this.yaw=yaw;this.root.position.set(x,y??floor(x,z,Math.max(.3,this.root.position.y)),z);this.root.rotation.y=this.yaw;const sh=shade(x,z),fy=this.root.position.y,l=Math.max(sh,this.lit||0);this.dim=(LT||sh<.6)&&Math.abs(fy-floor(x,z,fy+.05))<.06;for(const m of this.mats)m.userData.L.value=l}
face(x,z){this.want=Math.atan2(x-this.x,z-this.z)}
remove(){scene.remove(this.root);list.splice(list.indexOf(this),1)}
// 손 위치(세계 좌표)
hand(right=true,out=new T.Vector3()){const e=this.b[right?4:6];return e.localToWorld(out.set(0,-.2,.02))}
// 힘든 일(toil 0~1): 표정이 바뀌고 땀이 튄다. 돌을 끄는 사람은 체험이 정하고, 망치질·도끼질은 저절로 조금
toilStep(dt,t,near){
 const A=this.act,rest=this.talk>0||A==='cheer',w=rest?0:this.toil||(!this.moving&&near>2.4&&(A==='hammer'||A==='chop')&&Math.sin(t*.63+(this.o.x||0)*2.3)>0?.3:0);
 if(rest)this.sT=this.pT=0;else if(w>.5){this.sT=.45;this.pT=1.3}else if(this.sT>0){if((this.sT-=dt)<=0)spill(this,1)}else if(w>.12)this.pT=Math.max(this.pT||0,1);else if(this.pT>0)this.pT-=dt;
 const hard=this.sT>0;this.toilFace=hard?'strain':w>.12?'effort':this.pT>0?'puff':null;
 if(!this.toilFace)return;const R=this.b[2].rotation;
 if(hard)R.z+=.035*Math.sin(t*36+this.ph);else if(this.toilFace==='puff')R.x+=.05*Math.sin(t*8);
 if(this.lod<2&&(this.sw=(this.sw||0)+dt*(hard?6.5:w>.12?(this.toil?2.4:.55):0))>1){this.sw=Math.random()*.4;spill(this)}}
step(dt,t,me){
 const B=this.b,h=this.human,near=me?Math.hypot(me.x-this.x,me.z-this.z):99;let moving=false,v=this.spd;
 const cd=cam.position.distanceTo(this.root.position)*cam.fov/58;this.lod=cd>LD[1]?2:cd>LD[0]?1:0;
 if(near>(this.o.far||(LT?34:46))&&!this.o.always){this.root.visible=false;if(!this.path)return}else this.root.visible=this.vis;
 if(this.goal){const g=this.goal,dx=g[0]-this.x,dz=g[1]-this.z,d=Math.hypot(dx,dz);if(d>.12){moving=true;v=g[2]||this.spd;const k=Math.min(d,v*dt);this.want=Math.atan2(dx,dz);this.put(this.x+dx/d*k,this.z+dz/d*k)}else{const f=this.arrive;this.goal=null;this.arrive=null;if(g[3]!==undefined)this.want=g[3];f&&f()}}
 else if(this.path&&!(this.talk>0)&&!(near<1.15&&this.solid)){if(this.wait>0)this.wait-=dt;else{for(let i=0;i<this.path.length&&gate.shut&&(this.z>gate.z)!==(this.path[this.pi][1]>gate.z);i++)this.pi=(this.pi+1)%this.path.length;   // 창살문이 닫혀 있으면 같은 쪽에서만 걷는다
 const g=this.path[this.pi],dx=g[0]-this.x,dz=g[1]-this.z,d=Math.hypot(dx,dz);if(d<.1){this.pi=(this.pi+1)%this.path.length;this.wait=g[2]||0;if(g[3]!==undefined)this.want=g[3]}else{moving=true;const k=Math.min(d,v*dt);this.want=Math.atan2(dx,dz);this.put(this.x+dx/d*k,this.z+dz/d*k)}}}
 else if(this.busy){moving=Math.abs(this.mv||0)>.05;v=this.mv||0} else if(me&&this.o.greet!==false&&(near<2.6||this.talk>0)&&!this.busy){this.face(me.x,me.z)}else if(this.o.yaw!==undefined&&!this.path&&!this.goal&&!this.free)this.want=this.o.yaw;
 if(this.want!==undefined){let d=((this.want-this.yaw+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI;this.yaw+=d*Math.min(1,dt*(moving?7:4));this.root.rotation.y=this.yaw}
 this.moving=moving;if(!this.root.visible)return;
 this.ph+=dt*(moving?v*(h?5.6/this.s:9/Math.max(.5,this.o.leg||1)):0);this.go=(this.go||0)+((moving?1:0)-(this.go||0))*Math.min(1,dt*7);
 const s=Math.sin(this.ph),c=Math.cos(this.ph),g=this.go,br=Math.sin(t*1.9+this.o.x*3);
 this.blink-=dt;if(this.blink<-.13)this.blink=1.4+Math.random()*3.6;const eye=this.blink<0?.08:1;this.talk=Math.max(0,this.talk-dt);
 if(h){
  const A=this.act,run=Math.min(1.25,Math.abs(v));let r3=0,r4=0,r5=0,r6=0,z3=0,z5=0,lean=0,bob=0,hx=0,hy=0,hz=0,tw=0;
  if(this.talk>0){r5=-.35-.25*Math.sin(t*3.1);r6=-.55-.3*Math.sin(t*4.3);z5=.12;hx=.05*Math.sin(t*5);hz=.05*Math.sin(t*2.3)}
  else if(A==='hammer'&&!moving){const q=(t*1.5+this.o.x)%1,u=q<.62?q/.62:1-(q-.62)/.38;r3=-.25-.75*u*u;r4=-.35-.35*u;lean=.10+.03*u;hx=.16}
  else if(A==='chop'&&!moving){const q=(t*.75)%1,u=q<.7?Math.sin(q/.7*Math.PI/2):1-(q-.7)/.3;r3=-.35-1.5*u;r4=-.35-.3*u;r5=-.45-1.1*u;r6=-.5;lean=.22-.20*u;hx=.12}
  else if(A==='paint'&&!moving){r3=-.55+.06*Math.sin(t*1.7);r4=-.55+.10*Math.sin(t*2.6);z3=.12*Math.sin(t*1.3);lean=.09;hx=.22;hy=.06*Math.sin(t*1.3)}
  else if(A==='knead'&&!moving){const u=Math.sin(t*3.2);r3=-.75-.14*u;r5=-.75+.14*u;r4=-.35;r6=-.35;lean=.18+.03*u;hx=.18}
  else if(A==='cheer'){const u=Math.sin(t*7);r3=-2.6+.25*u;r5=-2.6-.25*u;z3=-.25;z5=.25;bob=.05*Math.abs(Math.sin(t*5.5));hx=-.15}
  else if(A==='wave'&&!moving){r5=-2.5;z5=.35+.3*Math.sin(t*7);hz=.06}
  else if(A==='call'&&!moving){r3=-1.9+.5*Math.sin(t*2.4);r4=-.2;hx=-.12}
  else{r3=.03*br;r5=-.03*br;hy=.22*Math.sin(t*.37+this.o.x*5)*Math.max(0,Math.sin(t*.21+this.o.z));hx=.03*Math.sin(t*.8)}
  const sw=.55*run*g;B[7].rotation.x=-s*sw;B[8].rotation.x=s*sw;B[12].rotation.x=Math.max(0,c)*.95*run*g;B[13].rotation.x=Math.max(0,-c)*.95*run*g;
  const hold=this.o.hold??.35;B[3].rotation.set(r3*(1-g*.6)+s*.5*g*hold,0,z3);B[5].rotation.set(r5*(1-g*.6)-s*.5*g,0,z5);B[4].rotation.x=r4*(1-g*.6)-.12*g;B[6].rotation.x=r6*(1-g*.6)-.25*g;if(this.o.carry){B[3].rotation.set(-.26,0,.08);B[4].rotation.x=-.60;B[5].rotation.set(-.24,0,-.12);B[6].rotation.x=-.64}   // 바구니를 두 손으로 받친다
  B[0].position.y=B[0].home.y+Math.abs(c)*.028*run*g-.014*g+bob;B[0].rotation.set(0,s*.07*g,.012*Math.sin(t*.7+this.o.x)*(1-g));B[1].rotation.set(lean*(1-g)+.05*g,-s*.12*g+tw,0);B[1].scale.set(1+.006*br,1+.006*br,1+.014*br);
  B[2].rotation.set(hx-lean*.3,hy,hz);this.pose?.(B,t,dt);this.toilStep(dt,t,near);this.faceRig?.step(dt,eye);
 }else{
  const hen=B.length<8||this.model.startsWith('hen'),sw=(hen?.6:.5)*g;B[0].position.y=B[0].home.y+Math.abs(s)*(hen?.01:.018)*g;B[0].scale.setScalar(1+.008*br);
  if(hen){B[2].rotation.x=-s*sw;B[3].rotation.x=s*sw;const p=Math.sin(t*.9+this.o.x*7);B[1].rotation.x=(p>.35&&!moving?.95+.25*Math.sin(t*13):0);B[1].position.z=B[1].home.z+(moving?.02*Math.sin(this.ph*2):0)}
  else{B[2].rotation.x=B[5].rotation.x=-s*sw;B[3].rotation.x=B[4].rotation.x=s*sw;const gz=this.act==='graze'&&!moving;B[1].rotation.set(gz?.55+.08*Math.sin(t*4):.05*br,.25*Math.sin(t*.45+this.o.x)*(gz?.3:1)*(1-g),this.act==='happy'?.12*Math.sin(t*6):0)}
  if(B[6]&&!hen)B[6].rotation.y=(this.model==='dog'?.55*Math.sin(t*(g>.3||near<3?16:7)):.25*Math.sin(t*2.1));if(B[7])B[7].scale.y=eye}
}}
// 그늘과 집 안에서는 해 그림자가 없어 발이 떠 보인다. 발밑에 옅은 그늘을 깐다(모두 한 번에 그린다)
const FN=40;let foot=null;const FM=new T.Matrix4();
function footRig(){const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),q=x.createRadialGradient(32,32,2,32,32,31);q.addColorStop(0,'rgba(255,255,255,.80)');q.addColorStop(.42,'rgba(255,255,255,.62)');q.addColorStop(.72,'rgba(255,255,255,.22)');q.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=q;x.fillRect(0,0,64,64);
 const g=new T.PlaneGeometry(1,1);g.rotateX(-Math.PI/2);foot=new T.InstancedMesh(g,new T.MeshBasicMaterial({color:0,map:new T.CanvasTexture(c),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),FN);foot.frustumCulled=false;foot.renderOrder=-1;foot.count=0;scene.add(foot)}
// 만화처럼 튀는 땀방울(모두 한 번에 그린다). 언제나 카메라 쪽을 보고, 머리 양옆으로 번갈아 튄다
const DROPS=36,DR=[],dO=new T.Object3D(),dX=new T.Vector3(),dY=new T.Vector3(),dZ=new T.Vector3(),dP=new T.Vector3();let drops=null;
function spill(a,slide){if(DR.length>=DROPS)return;a.b[2].updateWorldMatrix(true,false);a.b[2].localToWorld(dP.set(0,.15,0));cam.matrixWorld.extractBasis(dX,dY,dZ);const s=a.sd=-(a.sd||1),r=Math.random(),q=Math.random();
 const p=dP.clone().addScaledVector(dX,s*(slide?.225:.25)).addScaledVector(dY,slide?.07:.10+.08*q).addScaledVector(dZ,slide?.10:.12);
 DR.push({p,v:slide?dY.clone().multiplyScalar(-.10):dX.clone().multiplyScalar(s*(.55+.4*r)).addScaledVector(dY,.7+.5*q),l:0,d:slide?1.1:.6+.2*r,s:slide?1.25:.85+.45*r,slide})}
function dropRig(){const c=document.createElement('canvas');c.width=64;c.height=96;const x=c.getContext('2d');x.lineJoin='round';x.beginPath();x.moveTo(32,7);x.bezierCurveTo(40,30,57,43,57,63);x.bezierCurveTo(57,79,46,89,32,89);x.bezierCurveTo(18,89,7,79,7,63);x.bezierCurveTo(7,43,24,30,32,7);x.closePath();x.fillStyle='#8fd8fb';x.fill();x.lineWidth=7;x.strokeStyle='#2a6fa8';x.stroke();x.beginPath();x.ellipse(22,64,5.5,11,.25,0,7);x.fillStyle='#fff';x.fill();
 const m=new T.CanvasTexture(c);m.colorSpace=T.SRGBColorSpace;drops=new T.InstancedMesh(new T.PlaneGeometry(.093,.14),new T.MeshBasicMaterial({map:m,transparent:true,depthWrite:false}),DROPS);drops.frustumCulled=false;drops.renderOrder=2;drops.count=0;scene.add(drops)}
function stepDrops(dt){if(!DR.length){if(drops)drops.visible=false;return}if(!drops)dropRig();cam.matrixWorld.extractBasis(dX,dY,dZ);let n=0;
 for(let i=DR.length;i--;){const q=DR[i];q.l+=dt;if(q.l>=q.d){DR.splice(i,1);continue}if(!q.slide)q.v.y-=3.4*dt;q.p.addScaledVector(q.v,dt);const u=q.l/q.d,k=q.s*Math.min(1,q.l/.07)*(u>.78?(1-u)/.22:1)*Math.min(1.9,Math.max(1,cam.position.distanceTo(q.p)*cam.fov/58/4.5));
  dO.position.copy(q.p);dO.quaternion.copy(cam.quaternion);dO.rotateZ(Math.atan2(q.v.dot(dY),q.v.dot(dX))+Math.PI/2);dO.scale.setScalar(Math.max(.001,k));dO.updateMatrix();drops.setMatrixAt(n++,dO.matrix)}
 drops.count=n;drops.visible=n>0;drops.instanceMatrix.needsUpdate=true}
export function stepAll(dt,t,me){for(const a of [...list])a.step(dt,t,me);stepDrops(dt);if(!foot)footRig();let n=0;
 for(const a of list){a.fs=(a.fs||0)+((a.dim?1:0)-(a.fs||0))*Math.min(1,dt*5);if(a.fs<.04||!a.root.visible||a.lod>1&&!LT||n>=FN)continue;const s=(a.human?.98:a.r*2.5)*a.fs,p=a.root.position;FM.makeScale(s,1,s*(a.human?.8:1.25)).setPosition(p.x,p.y+.016,p.z);foot.setMatrixAt(n++,FM)}
 foot.count=n;foot.visible=n>0;if(n)foot.instanceMatrix.needsUpdate=true}
