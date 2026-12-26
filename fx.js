// 먼지, 불씨, 종이 꽃가루
import {T,scene} from './engine.js';import {puffT} from './town.js';import {loops} from './core.js';
// 다 쓴 도형을 그래픽 메모리에서도 치운다
export const tidy=m=>{if(!m)return;scene.remove(m);m.traverse(o=>{if(o.isMesh){o.geometry.dispose();if(o.isInstancedMesh)o.dispose()}})};
const P=[];export function puff(x,y,z,n=10,c='#e6d6b2',s=.5,v=.7){for(let i=0;i<n;i++){const m=new T.Sprite(new T.SpriteMaterial({map:puffT,color:c,transparent:true,opacity:.5,depthWrite:false}));m.position.set(x,y,z);const a=Math.random()*6.28;m.v=[Math.cos(a)*v*Math.random(),.35*Math.random()*v+.1,Math.sin(a)*v*Math.random()];m.l=0;m.d=.7+Math.random()*.7;m.s=s*(.5+Math.random());scene.add(m);P.push(m)}}
let conf=null;const o=new T.Object3D(),col=['#c3342b','#f0b62f','#2456a0','#f6f1e4','#2f7d4b'];
export function confetti(x,y,z,n=260,w=9){if(conf)tidy(conf.m);const m=new T.InstancedMesh(new T.PlaneGeometry(.10,.06),new T.MeshBasicMaterial({side:T.DoubleSide}),n),a=[];for(let i=0;i<n;i++){a.push([x+(Math.random()-.5)*w,y+Math.random()*5,z+(Math.random()-.5)*w,Math.random()*9]);m.setColorAt(i,new T.Color(col[i%5]))}m.frustumCulled=false;scene.add(m);conf={m,a,t:0,y}}
loops.add((dt,t)=>{for(let i=P.length;i--;){const m=P[i];m.l+=dt;const u=m.l/m.d;if(u>=1){scene.remove(m);m.material.dispose();P.splice(i,1);continue}for(let k=0;k<3;k++)m.position.setComponent(k,m.position.getComponent(k)+m.v[k]*dt*(1-u*.6));m.scale.setScalar(m.s*(.4+u*1.4));m.material.opacity=.5*(1-u)}
if(conf){conf.t+=dt;conf.a.forEach((p,i)=>{p[1]-=dt*.9;p[0]+=Math.sin(t*2+p[3])*dt*.4;o.position.set(p[0],p[1],p[2]);o.rotation.set(t*3+p[3],t*2+p[3]*2,0);o.updateMatrix();conf.m.setMatrixAt(i,o.matrix)});conf.m.instanceMatrix.needsUpdate=true;if(conf.t>14){tidy(conf.m);conf=null}}});
