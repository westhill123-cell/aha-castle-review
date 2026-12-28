// 확장 체험이 함께 쓰는 도구: 막대·실 만들기, 나는 물체, 겨누기, 연습용 돌담
import {T,scene,cam,M,ground,mk,props as D} from './engine.js';import {loops} from './core.js';
export const K=M.crane.keep,G=9.8,V=a=>new T.Vector3(...a),P=Math.PI,Y=new T.Vector3(0,1,0);
export const box=(w,h,d,c,k,gi)=>mk(new T.BoxGeometry(w,h,d),c,k,gi),ball=(r,c,k,gi,n=14)=>mk(new T.SphereGeometry(r,n,Math.ceil(n*.7)),c,k,gi);
// 움직이지 않는 조각들을 재료마다 한 덩이로
export function fuse(L){const B=new Map();for(const m of L){m.updateMatrix();const g=m.geometry.index?m.geometry.toNonIndexed():m.geometry.clone();g.applyMatrix4(m.matrix);B.has(m.material)?B.get(m.material).push(g):B.set(m.material,[g]);m.geometry.dispose()}return [...B].map(([mt,X])=>{const g=new T.BufferGeometry();for(const k of['position','normal','uv','tint','gi']){const a=X.map(q=>q.attributes[k]),A=a[0].array.constructor,o=new A(a.reduce((s,b)=>s+b.array.length,0));let i=0;for(const b of a){o.set(b.array,i);i+=b.array.length}g.setAttribute(k,new T.BufferAttribute(o,a[0].itemSize,a[0].normalized))}const m=new T.Mesh(g,mt);m.castShadow=m.receiveShadow=true;return m})}
// 길이 1짜리 막대. span 으로 두 점 사이에 놓는다
export const rod=(r,c,k,gi,n=7)=>mk(new T.CylinderGeometry(r,r,1,n),c,k,gi);const va=new T.Vector3(),vb=new T.Vector3();
export function span(m,a,b){va.set(...a);vb.set(...b);m.position.copy(va).add(vb).multiplyScalar(.5);vb.sub(va);const l=vb.length()||.001;m.scale.set(1,l,1);m.quaternion.setFromUnitVectors(Y,vb.multiplyScalar(1/l));return m}
export const tube=(pts,r,c,k,gi)=>mk(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(V)),22,r,7),c,k,gi);
export function dir(yaw,pitch){const c=Math.cos(pitch);return [-Math.sin(yaw)*c,Math.sin(pitch),-Math.cos(yaw)*c]}
const eu=new T.Euler(0,0,0,'YXZ');export const face=(p,yaw,pitch)=>{cam.position.set(...p);cam.quaternion.setFromEuler(eu.set(pitch,yaw,0,'YXZ'))};
export const yawTo=(a,b)=>Math.atan2(a[0]-b[0],a[2]-b[2]);
// a 에서 빠르기 v 로 쏘아 b 를 지나는 가장 낮은 각
export function solve(a,b,v){const d=Math.hypot(b[0]-a[0],b[2]-a[2]),h=b[1]-a[1];let lo=-1.2,hi=.72;for(let i=0;i<40;i++){const p=(lo+hi)/2;d*Math.tan(p)-G*d*d/(2*v*v*Math.cos(p)**2)<h?lo=p:hi=p}return (lo+hi)/2}
// 길 미리 보기 점
const dg=new T.SphereGeometry(1,8,6),dO=new T.Object3D();
export function dotLine(n=16,c='#ffe08a'){const m=new T.InstancedMesh(dg,new T.MeshBasicMaterial({color:c,transparent:true,opacity:.9}),n);m.frustumCulled=false;m.visible=false;scene.add(m);m.put=(a,d,v,t0,t1,k=.0038)=>{for(let i=0;i<n;i++){const t=t0+(t1-t0)*i/(n-1);dO.position.set(a[0]+d[0]*v*t,a[1]+d[1]*v*t-G*t*t/2,a[2]+d[2]*v*t);dO.scale.setScalar(.018+k*cam.position.distanceTo(dO.position)*(1-.4*i/n));dO.updateMatrix();m.setMatrixAt(i,dO.matrix)}m.instanceMatrix.needsUpdate=true};return m}
// 날아가기: step(p,v,t) 가 참을 돌려주면 멈춘다
export const fly=(p,v,step)=>new Promise(r=>{let t=0;const f=dt=>{for(let i=0;i<4;i++){const h=dt/4;t+=h;v[1]-=G*h;for(let k=0;k<3;k++)p[k]+=v[k]*h;if(step(p,v,t)||t>9){loops.delete(f);return r(t)}}};loops.add(f)});
for(const n of['cbar','cbed','tball','tstone','pblock'])if(D[n])D[n].visible=false;
// 같은 도형을 하나 더. 움직이는 묶음 안에도 넣을 수 있다
export function copy(n,to=scene){const g=new T.Group();for(const m of D[n].M){const c=new T.Mesh(m.geometry,m.material);c.castShadow=c.receiveShadow=true;g.add(c)}to.add(g);return g}
// 연습용 돌담: 투석기와 대포의 과녁
const NW=6,NH=5,BW=.98,BH=.62,wd=(()=>{const dx=K.pwall[0]-K.treb[0],dz=K.pwall[2]-K.treb[2],l=Math.hypot(dx,dz);return [dx/l,dz/l]})(),wall=[],wO=new T.Object3D(),q=new T.Quaternion(),ax=new T.Vector3();let wm=null;
export const wallMid=[K.pwall[0],K.pwall[1]+1.35,K.pwall[2]],wallDir=wd;
function set1(i,b){wO.position.set(...b.p);wO.quaternion.copy(b.q);wO.scale.set(b.w,1,1);wO.updateMatrix();wm.forEach(m=>m.setMatrixAt(i,wO.matrix))}
export function buildWall(){const rx=-wd[1],rz=wd[0],yaw=Math.atan2(-rz,rx);wall.length=0;for(let r=0;r<NH;r++)for(let c=0;c<NW+(r%2);c++){const half=r%2&&(c===0||c===NW),off=!(r%2)?c-NW/2+.5:c===0?-NW/2+.25:c===NW?NW/2-.25:c-NW/2,x=K.pwall[0]+rx*off*BW,z=K.pwall[2]+rz*off*BW;wall.push({p:[x,K.pwall[1]-.12+BH*(r+.5),z],q:new T.Quaternion().setFromAxisAngle(Y,yaw),w:half?.5:1,off:off*BW,v:null,o:null,still:true})}
 if(!wm)wm=D.pblock.M.map(m=>{const w=new T.InstancedMesh(m.geometry,m.material,NH*(NW+1));w.castShadow=w.receiveShadow=true;w.frustumCulled=false;scene.add(w);return w});for(const m of wm)m.count=wall.length;wall.forEach((b,i)=>set1(i,b));for(const m of wm)m.instanceMatrix.needsUpdate=true}
// 공이 담의 면을 지나는 자리: d 앞뒤, s 옆, h 높이
export const wallHit=p=>{const dx=p[0]-K.pwall[0],dz=p[2]-K.pwall[2];return {d:dx*wd[0]+dz*wd[1],s:-dx*wd[1]+dz*wd[0],h:p[1]-K.pwall[1]}};
export function smash(s,h,v,pow=1){const l=Math.hypot(...v)||1,d=v.map(x=>x/l);for(const b of wall){const hy=b.p[1]-K.pwall[1],k=Math.hypot(b.off-s,(hy-h)*.9),up=hy>h-.2&&Math.abs(b.off-s)<1.7;if(k>1.75*pow&&!up)continue;const f=Math.max(.10,1-k/2.1)*6.5*pow,j=()=>(Math.random()-.5)*1.6;b.v=[d[0]*f+j(),.45*f+Math.random()*1.4,d[2]*f+j()];b.o=[0,0,0].map(()=>(Math.random()-.5)*f*1.5);b.still=false;b.hop=0;b.late=up&&k>1.75?.12+Math.random()*.25:0}
 const f=dt=>{let on=false;wall.forEach((b,i)=>{if(b.still)return;on=true;if(b.late>0){b.late-=dt;return}b.v[1]-=G*dt;for(let j=0;j<3;j++)b.p[j]+=b.v[j]*dt;const w=Math.hypot(...b.o);if(w>.01){q.setFromAxisAngle(ax.set(...b.o).multiplyScalar(1/w),w*dt);b.q.premultiply(q)}const y=ground(b.p[0],b.p[2])+.27;if(b.p[1]<y){b.p[1]=y;if(Math.abs(b.v[1])<1||++b.hop>3)b.still=true;else{b.v=[b.v[0]*.5,-b.v[1]*.25,b.v[2]*.5];b.o=b.o.map(x=>x*.45)}}set1(i,b)});for(const m of wm)m.instanceMatrix.needsUpdate=true;if(!on)loops.delete(f)};loops.add(f)}
export const fell=()=>wall.filter(b=>b.v).length;
