// 말 탄 내 모습과 뒤에서 따라가는 시점. 말 등 위(1인칭)에서는 카메라가 머리 자리에 있어 몸을 숨긴다
import {T,cam,ground,M,newMat} from './engine.js';import {MASS,inside,lift} from './floor.js';import {self,hideMe} from './acts.js';import {DATA} from './horsebody.js';import {h} from './myhorse.js';import {wear,unwear} from './squire.js';import {save} from './core.js';
const P=Math.PI,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),wrap=a=>((a+P)%(2*P)+2*P)%(2*P)-P,V=()=>new T.Vector3();
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,TB=h.bones[DATA.bones.indexOf('Torso')],S=1.22,LEG=1.28,HIP=.31;
const q=new T.Quaternion(),q1=new T.Quaternion(),ID=new T.Quaternion(),v=V(),w=V(),hd=V();
export const hands=[V(),V()];   // 왼손, 오른손: 말을 기준으로 한 자리. 고삐 끝을 여기에 맞춘다
export const me3={shown:false,pull:0,turn:0,look:0};
let kid=null,air=0,s0=1;
// ---- 등자: 안장에 달린 것은 어른 길이라 아이 발이 닿지 않는다. 내가 보일 때는 감추고, 발에 맞춰 줄인 등자를 건다
const IR=(()=>{const g=h.mesh.geometry,P=g.attributes.position.array,C=g.attributes.tint.array,I=g.index.array;let hi=0;for(let i=DATA.part.blanket;i<DATA.part.saddle;i++)hi=Math.max(hi,I[i]);
 const st=v=>C[v*4]>100&&P[v*3+1]<1.1;let r1=hi;while(st(r1))r1--;const R=hi-r1;let s1=r1;while(!st(s1))s1--;const n=r1-s1+R,a=hi+1-2*n;return{P,a,n,R,keep:P.slice(a*3,(hi+1)*3),mat:null,L:null}})();
const FT=V(),TP=V(),AX=V(),BX=V(),CX=V(),m4=new T.Matrix4();
function irons(on){const g=h.mesh.geometry,A=g.attributes,{P,a,n,R,keep}=IR;if(!IR.L){IR.mat=newMat('steed');const cut=(from,len,f)=>{const G=new T.BufferGeometry(),X=[];for(let i=DATA.part.blanket;i<DATA.part.saddle;i++){const v=g.index.array[i];if(v>=from&&v<from+len)X.push(v-from)}const p=P.slice(from*3,(from+len)*3),q=A.normal.array.slice(from*4,(from+len)*4);f(p,q);G.setAttribute('position',new T.BufferAttribute(p,3));G.setAttribute('normal',new T.BufferAttribute(q,4,true));for(const k of['uv','tint','gi'])G.setAttribute(k,new T.BufferAttribute(A[k].array.slice(from*A[k].itemSize,(from+len)*A[k].itemSize),A[k].itemSize,A[k].normalized));G.setIndex(X);const o=new T.Mesh(G,IR.mat);o.matrixAutoUpdate=false;o.frustumCulled=false;o.castShadow=o.receiveShadow=true;h.root.add(o);return o};
  // 고리: 가운데를 0으로, 옆을 보던 것을 앞을 보게 돌린다. 끈: 위아래 길이를 1로 편다
  const ring=(p,q)=>{const c=[0,0,0],lo=[9,9,9],up=[-9,-9,-9];for(let i=0;i<p.length;i++){lo[i%3]=Math.min(lo[i%3],p[i]);up[i%3]=Math.max(up[i%3],p[i])}for(let i=0;i<3;i++)c[i]=i===1?lo[1]:(lo[i]+up[i])/2;for(let i=0;i<p.length;i+=3){const x=p[i]-c[0],z=p[i+2]-c[2];p[i]=z;p[i+1]-=c[1];p[i+2]=-x}for(let i=0;i<q.length;i+=4){const x=q[i];q[i]=q[i+2];q[i+2]=-x}IR.h=up[1]-lo[1]};
  const belt=(p,q)=>{const k=Math.floor(p.length/18);for(let i=0;i<p.length/3;i++){const j=Math.min(8,Math.floor(i/6)),w=i%6*Math.PI/3;p[i*3]=Math.cos(w)*.011;p[i*3+1]=i<54?j/8:i&1;p[i*3+2]=Math.sin(w)*.027;q[i*4]=Math.cos(w)*127;q[i*4+1]=0;q[i*4+2]=Math.sin(w)*127}};
  IR.L=[0,1].map(i=>({ring:cut(a+i*n+n-R,R,ring),belt:cut(a+i*n,n-R,belt)}))}
 if(on)for(let i=0;i<2*n;i++){P[(a+i)*3]=0;P[(a+i)*3+1]=1.3;P[(a+i)*3+2]=0}else P.set(keep,a*3);A.position.needsUpdate=true;for(const o of IR.L)o.ring.visible=o.belt.visible=on}
// 발볼 밑에 고리를, 고리 꼭대기에서 안장 날개까지 끈을 건다
function hang(B){IR.mat.userData.L.value=h.mat.userData.L.value;for(const [i,k,s] of[[0,13,1],[1,12,-1]]){const o=IR.L[i];B[k].localToWorld(FT.set(-s*.05,-.186,.075));h.root.worldToLocal(FT);h.point('Torso',[s*.352,1.47,.05],TP);o.ring.matrix.makeRotationZ(s*.10).scale(AX.set(1.28,1.28,1.28)).setPosition(FT);
  AX.set(-s*.10*IR.h*1.2,IR.h*1.24,0).add(FT);BX.copy(TP).sub(AX);const l=BX.length();BX.divideScalar(l||1);CX.set(1,0,0).addScaledVector(BX,-BX.x).normalize();TP.crossVectors(CX,BX);o.belt.matrix.makeBasis(CX,BX,TP).scale(TP.set(1,l,1)).setPosition(AX)}}
// ---- 앉은 자세: 엉덩이는 안장에, 다리는 말 옆구리로 벌리고, 두 손은 고삐를 쥔다
function pose(B,t,dt){
 const g=h.gk*h.w,a=h.air!=null?Math.sin(P*h.air):0,m=calm?0:1;air+=(a-air)*Math.min(1,dt*12);
 h.root.updateMatrix();h.point('Torso',DATA.seat,v).applyMatrix4(h.root.matrix);q.copy(h.root.quaternion).multiply(q1.slerpQuaternions(ID,TB.quaternion,.8));
 const lean=.04+.24*g+.34*air-.20*me3.pull,up=.05*air+.035*g;   // 뛸 때는 엉덩이를 살짝 들고 몸을 앞으로
 kid.root.quaternion.copy(q);kid.root.scale.setScalar(S);kid.root.position.copy(v).add(w.set(0,.045+up-HIP*S,-.04).applyQuaternion(q));
 B[0].position.y=B[0].home.y;B[0].rotation.set(0,0,0);B[1].rotation.set(lean,0,-.05*me3.turn);B[2].rotation.set(-lean*.75+.02*Math.sin(t*1.3)*m,me3.look,0);
 for(const [i,k,s] of[[7,12,-1],[8,13,1]]){B[i].rotation.set(-.62-.12*air,0,s*.80);B[i].scale.set(1,LEG,1);B[k].rotation.x=.72+.25*g+.45*air}
 const r=me3.pull,b=.05*Math.sin(h.ph*2*P)*h.w*m;for(const [i,k,s] of[[3,4,-1],[5,6,1]]){B[i].rotation.set(-.78+lean*.55+b+.40*r-.35*air,0,-s*.10+(s<0?1:-1)*.06*me3.turn);B[k].rotation.set(-.62-.55*r+.30*air,0,-s*.16)}
 kid.faceRig.hand='grip';for(const M of kid.mats)M.userData.L.value=h.mat.userData.L.value;
 for(const [i,rt] of[[0,false],[1,true]])kid.hand(rt,hands[i]);h.root.updateMatrixWorld(true);for(const o of hands)h.root.worldToLocal(o);hang(B)}
// 카메라가 머리에서 떨어져 있을 때만 보인다. 매 화면 말이 움직인 뒤에 부른다
export function show(on){if(!on){if(kid)off();return}h.point('Torso',DATA.seat,hd).add(w.set(0,.95,0)).applyQuaternion(h.root.quaternion).add(h.root.position);const see=cam.position.distanceTo(hd)>1.15;
 if(see&&!kid){kid=self();s0=kid.s;kid.busy=true;kid.mv=0;kid.act='idle';kid.want=undefined;kid.pose=pose;irons(true);if(save.done.squire)wear(kid)}
 if(kid){kid.vis=see;kid.x=h.x;kid.z=h.z;kid.yaw=h.yaw}me3.shown=!!kid&&see}
function off(){irons(false);unwear();const B=kid.b;kid.pose=null;kid.faceRig.hand=null;for(const i of[0,1,2,3,4,5,6,7,8,12,13]){B[i].rotation.set(0,0,0);B[i].scale.set(1,1,1)}kid.root.rotation.set(0,0,0);kid.root.scale.setScalar(s0);kid=null;me3.shown=false;hideMe()}
// ---- 뒤에서 따라가는 카메라: 말이 도는 쪽을 살짝 늦게 따라가고, 나무에 가리면 앞으로 다가온다
// 마을 쪽에서는 벽과 건물, 훈련장 문틀의 가로 나무(z 8.2, 높이 3.2~3.4)에 카메라가 파묻히지 않게 한다
const C=M.col,stuck=(x,y,z)=>C.b.some(b=>x>b[0]-.3&&x<b[2]+.3&&z>-b[3]-.3&&z<-b[1]+.3)||C.c.some(c=>c[2]>.3&&Math.hypot(x-c[0],z+c[1])<c[2]+.3)||MASS.some(d=>inside(d,x,z,-.3)&&lift(d,x,z)>y-.3);
let fy=0,D=5.6;export const snap=y=>{fy=y;D=5.6};
export function follow(o,{dt,off,offP,gy,jy,TR}){const u=innerWidth<innerHeight,W=u?6.4:5.6,d=wrap(h.yaw-fy);fy=wrap(fy+d*Math.min(1,dt*3.4));const e=wrap(h.yaw-fy);if(Math.abs(e)>.55)fy=wrap(h.yaw-Math.sign(e)*.55);
 const yaw=fy+P+off,p=clamp(-.20+offP,-.95,.42),cp=Math.cos(p),dx=Math.sin(yaw)*cp,dz=Math.cos(yaw)*cp,dy=-Math.sin(p);   // 카메라가 있는 쪽
 v.set(h.x+Math.sin(h.yaw)*.25,gy+1.95+jy*(calm?.2:.42),h.z+Math.cos(h.yaw)*.25);let m=W;for(const [x,z,r0] of TR){const r=r0+.34,a=x-v.x,b=z-v.z,s=(a*dx+b*dz)/cp,l=Math.abs(a*dz-b*dx)/cp;if(a*a+b*b<r*r||s<0||l>r)continue;m=Math.min(m,Math.max(2.2,(s-Math.sqrt(r*r-l*l))/cp))}
 if(v.z+dz*m<9.4){if(v.z>12&&Math.abs(v.x)<3.6)m=Math.min(m,Math.max(3,(8.9-v.z)/dz));for(let s=2.2;s<m;s+=.3)if(v.z+dz*s<9.6&&stuck(v.x+dx*s,v.y+dy*s,v.z+dz*s)){m=Math.max(2,s-.3);break}}
 D+=(m-D)*Math.min(1,dt*(m<D?14:2.2));o.set(v.x+dx*D,v.y+dy*D,v.z+dz*D);if(Math.abs(o.x)<3.6)o.y=Math.min(o.y,2.75+Math.max(0,Math.abs(o.z-8.2)-.6)*1.4);o.y=Math.max(o.y,ground(o.x,o.z)+.5);return[yaw,Math.atan2(v.y-o.y,Math.hypot(v.x-o.x,v.z-o.z))]}
