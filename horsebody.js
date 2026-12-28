// 말의 몸: 다듬은 모형과 뼈 동작(horse.bin)을 읽어 걷기와 달리기를 섞어 움직인다
// 바탕 모형: Quaternius "Animated Animals"(CC0). 털빛, 갈기, 눈, 마구는 이 마을에 맞춰 새로 만들었다
import {T,scene,newMat,shade,Q,get} from './engine.js';
const H=await get('horse.json',r=>r.json());
const B=await get('horse.bin',r=>new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
export const DATA=H;
const at=(k,A)=>new A(B,...H.at[k]);
function geo(){const g=new T.BufferGeometry(),p=at('p',Uint16Array),P=new Float32Array(p.length);for(let i=0;i<P.length;i++)P[i]=p[i]/65535*H.s+H.lo[i%3];const s=(k,a,n,z)=>g.setAttribute(k,new T.BufferAttribute(a,n,z));
 s('position',P,3);s('normal',at('n',Int8Array),4,true);s('uv',at('uv',Float32Array),2);s('tint',at('c',Uint8Array),4,true);s('gi',at('g',Uint8Array),4,true);s('skinIndex',at('j',Uint8Array),4);s('skinWeight',at('w',Uint8Array),4,true);g.setIndex(new T.BufferAttribute(at('i',Uint32Array),1));return g}
const N=H.bones.length,C={};for(const k in H.clips)C[k]={...H.clips[k],q:at(k+'q',Int16Array),p:at(k+'p',Int16Array)};
const q0=new T.Quaternion(),q1=new T.Quaternion(),v0=new T.Vector3(),v1=new T.Vector3(),BI=n=>H.bones.indexOf(n);
// 동작 하나에서 u(0~1) 자리의 자세를 읽는다
function read(c,u,i,q,v){const f=u*(c.n-1),a=Math.min(c.n-2,Math.floor(f)),t=f-a,o=(a*N+i)*4,m=(a*N+i)*3;q.set(c.q[o],c.q[o+1],c.q[o+2],c.q[o+3]).normalize();q0.set(c.q[o+N*4],c.q[o+N*4+1],c.q[o+N*4+2],c.q[o+N*4+3]).normalize();q.slerp(q0,t);const k=1/8000;v.set((c.p[m]*(1-t)+c.p[m+N*3]*t)*k,(c.p[m+1]*(1-t)+c.p[m+N*3+1]*t)*k,(c.p[m+2]*(1-t)+c.p[m+N*3+2]*t)*k)}
const HEADS=['Neck','Head'],NK=BI('Neck'),HD=BI('Head'),SH=BI('Shoulders');
export class Horse{
 // 마구를 벗기거나 씌운다
 // n: 0 맨몸, 1 담요, 2 안장, 3 뱃대끈, 4 굴레까지 다(true = 4, false = 0)
 tack(n){n=n===true?4:n|0;this.tk=n;if(this.cloth)this.cloth.visible=!!this.worn&&n>3;const g=this.mesh.geometry;g.setDrawRange(0,[H.tack,H.part.blanket,H.part.saddle,H.part.girth,H.part.bridle][n]);g.setAttribute('gi',!n?this.g0:n>3?this.g1:this.gm[n-1])}
 // 아직 얹지 않은 마구 한 가지만 따로 보여 주는 조각(0 담요 … 3 굴레)
 piece(k,mat){const K=['blanket','saddle','girth','bridle'],s=this.mesh.geometry,g=new T.BufferGeometry(),a=k?H.part[K[k-1]]:H.tack;for(const n of['position','normal','uv','tint'])g.setAttribute(n,s.attributes[n]);g.setAttribute('gi',this.g0);g.setIndex(s.index);g.setDrawRange(a,H.part[K[k]]-a);const m=new T.Mesh(g,mat||this.mat);m.matrixAutoUpdate=false;m.frustumCulled=false;m.castShadow=m.receiveShadow=!mat;return m}
 // 뼈가 처음 자리에서 얼마나 움직였는지
 delta(name,o){const i=BI(name),b=this.bones[i];o.compose(b.position,b.quaternion,v1.set(1,1,1));return o.multiply(M0.makeTranslation(-H.J[i][0],-H.J[i][1],-H.J[i][2]))}
 constructor(){
 const m=this.mat=newMat('steed');this.root=new T.Group();this.bones=H.J.map(j=>{const b=new T.Bone();b.position.set(...j);this.root.add(b);return b});
 this.mesh=new T.SkinnedMesh(geo(),m);this.mesh.frustumCulled=false;this.mesh.castShadow=this.mesh.receiveShadow=true;this.root.add(this.mesh);this.g1=this.mesh.geometry.attributes.gi;this.g0=new T.BufferAttribute(at('gb',Uint8Array),4,true);{const a=this.g0.array,b=this.g1.array,c=at('gc',Uint8Array),p=this.mesh.geometry.attributes.position.array,o=H.body0*4,e=H.bl1*4;this.gm=[1,2,3].map(n=>{const g=a.slice();if(n>1)g.set(n>2?b.subarray(o,e):c,o);g.set(b.subarray(e),e);if(n>2)for(let i=0;i<H.body0;i++)if(p[i*3+2]<.9)g.set(b.subarray(i*4,i*4+4),i*4);return new T.BufferAttribute(g,4,true)})}this.root.updateMatrixWorld(true);this.mesh.bind(new T.Skeleton(this.bones));
 this.x=this.z=this.y=this.yaw=this.pitch=this.v=0;this.ph=0;this.idle=0;this.w=0;this.nod=0;this.turn=0;this.look=0;this.dip=[0,0,0];this.lookW=0;this.t=0;this.foot=0;this.proud=1;this.air=null;this.jw=0;scene.add(this.root)}
 put(x,z,yaw,y){this.x=x;this.z=z;this.yaw=yaw;this.y=y;this.sync()}
 sync(){this.root.position.set(this.x,this.y,this.z);this.root.rotation.set(this.pitch,this.yaw,0,'YXZ')}
 // v: 앞으로 가는 빠르기. 걸음 폭은 빠르기에 맞춰 발이 미끄러지지 않게 한다
 step(dt){const v=this.v;this.t+=dt;if((this.bw=(this.bw??2)-dt)<0)this.bw=this.bw<-.24?(Math.random()<.22?.12:2.2+Math.random()*3.6):this.bw;this.mat.userData.B.value=this.bw<0?Math.sin(Math.min(1,-this.bw/.24)*Math.PI)**.7:0;const g=Math.max(0,Math.min(1,(v-2.1)/1.7)),gk=g*g*(3-2*g),mv=Math.min(1,v/.55);this.w+=((v>.04?mv:0)-this.w)*Math.min(1,dt*6);
  const cw=C.Walk,cr=C.Run,dw=(cw.n-1)/cw.fps,dr=(cr.n-1)/cr.fps,fw=v/cw.v/dw*.80,fr=(.62+.38*v/cr.v)/dr*1.12;   // 1초에 몇 걸음
  const up=this.air!=null;this.jw+=((up?1:0)-this.jw)*Math.min(1,dt*(up?16:9));if(up)this.ju=.05+.30*this.air;   // 뛰어오른 동안에는 걸음을 멈추고 뛰는 자세로
  const was=this.ph;if(!up)this.ph=(this.ph+(fw*(1-gk)+fr*gk)*dt*(v>.04?1:0))%1;this.beat=null;const L=gk>.5?[.05,.25,.45,.62]:[0,.25,.5,.75];for(let i=0;i<4;i++){const a=L[i],hit=was<=this.ph?a>was&&a<=this.ph:a>was||a<=this.ph;if(hit&&v>.2&&!up)this.beat=gk>.5?'run':'walk'}
  this.idle=(this.idle+dt/((C.Idle.n-1)/C.Idle.fps))%1;this.gk=gk;
  for(let i=0;i<N;i++){const b=this.bones[i];read(C.Idle,this.idle,i,b.quaternion,b.position);if(this.w>.001){if(gk<1){read(cw,this.ph,i,q1,v1);b.quaternion.slerp(q1,this.w);b.position.lerp(v1,this.w)}if(gk>0){read(cr,this.ph,i,q1,v1);b.quaternion.slerp(q1,gk*this.w);b.position.lerp(v1,gk*this.w)}}if(this.jw>.004){read(C.Jump,this.ju,i,q1,v1);b.quaternion.slerp(q1,this.jw);b.position.lerp(v1,this.jw)}}
  // 목과 머리: 달리는 쪽으로 굽히고, 고개를 숙이거나 돌아본다
  this.rid=(this.rid||0)+((this.rider?1:0)-(this.rid||0))*Math.min(1,dt*3);const pr=(1-.65*gk)*(1-.95*this.rid)*this.proud;   // 목을 세우고 턱을 당긴 늠름한 자세. 힘껏 달릴 때는 목을 앞으로 뻗는다
  const D=this.dip;this.bend(SH,this.turn*.10+this.look*.25,this.nod*.30-.10*pr+D[0]);this.bend(NK,this.turn*.18+this.look*.4,this.nod*.45-.16*pr+D[1]);this.bend(HD,this.turn*.16+this.look*.4,this.nod*.12+.44*pr+D[2]);
  const tl=Math.sin(this.t*1.7)*.10+Math.sin(this.t*.63)*.12;this.bend(BI('Tail1'),0,0,tl*(1-.6*gk));this.sync()}
 // 한 마디를 돌리면 그 아래 마디도 함께 따라간다
 bend(i,y,x,z=0){if(!y&&!x&&!z)return;const K=KIDS[i],o=this.bones[i].position;q1.setFromEuler(EU.set(x,y,z,'YXZ'));for(const k of K){const b=this.bones[k];if(k!==i){v0.copy(b.position).sub(o).applyQuaternion(q1);b.position.copy(o).add(v0)}b.quaternion.premultiply(q1)}}
 // 뼈에 붙은 자리가 지금 어디 있는지(말의 틀 기준)
 point(name,p,out=new T.Vector3()){const i=BI(name),b=this.bones[i],j=H.J[i];return out.set(p[0]-j[0],p[1]-j[1],p[2]-j[2]).applyQuaternion(b.quaternion).add(b.position)}
 lit(x,z){this.mat.userData.L.value+=(shade(x,z)-this.mat.userData.L.value)*.2}}
const M0=new T.Matrix4(),EU=new T.Euler(),TAIL=['Tail1','Tail2','Tail3','Tail4'].map(BI),KIDS={[SH]:[SH,NK,HD],[NK]:[NK,HD],[HD]:[HD],[TAIL[0]]:TAIL};
