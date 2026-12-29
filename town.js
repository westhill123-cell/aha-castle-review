// 마을 사람과 동물의 자리, 움직이는 배경
import {T,scene,cam,props,parts,ground,mk,Qname,M,sky,on} from './engine.js';
import {Actor} from './people.js';
const low=Qname!=='high',P=Math.PI;
// 좌표는 (x, -북쪽)
export const A={
hugo:new Actor('hugo',{x:2.75,z:-2.6,yaw:-.5}),tom:new Actor('tom',{x:-1.35,z:-3.3,yaw:.35,s:1.12,act:'wave'}),dog:new Actor('dog',{x:-.55,z:-2.5,yaw:.2,s:1.05,solid:false,spd:3.4,always:1}),
walker:new Actor('walker',{x:7.9,z:-14.9,yaw:-.6}),mason:new Actor('mason',{x:-8.95,z:-13.6,yaw:.5,act:'idle'}),rose:new Actor('rose',{x:-1.35,z:-7.95,yaw:.3}),
guard:new Actor('guard',{x:-2.35,z:-23.1,yaw:.15}),martha:new Actor('martha',{x:-3.35,z:-30.15,yaw:.55}),carp:new Actor('carp',{x:-9.6,z:-8.6,yaw:-2.9,act:'chop'}),
knight:new Actor('knight',{x:8.6,z:5.4,yaw:-1.2}),smith:new Actor('smith',{x:-6.72,z:-18.72,yaw:2.2,act:'hammer',lit:1.15}),anna:new Actor('anna',{x:3.6,z:-30.1,yaw:2.2,spd:.95,path:[[3.6,-30.1,5,2.2],[.95,-28.6,0],[.75,-22,0],[.9,-17.6,3,-.4],[.75,-22,0],[.95,-28.6,0]]}),lady:new Actor('lady',{x:.2,z:-34.9,yaw:0}),
hen:new Actor('hen',{x:5.8,z:-32.8,yaw:1,solid:false,path:[[5.8,-32.8,4],[5,-34.4,5],[6.2,-35.4,3],[5.2,-33.4,6]],spd:.5}),pig:new Actor('pig',{x:-7.6,z:-34.6,yaw:1.2,path:[[-7.6,-34.6,7],[-8.8,-33.2,6],[-7.2,-33.0,5]],spd:.45}),
lamb:new Actor('lamb',{x:-6.3,z:-1.1,yaw:.9,act:'graze'}),
// 성벽 위, 투석기 뒤뜰, 큰 홀
archer:new Actor('archer',{x:-29.4,z:-29.9,yaw:1.6,y:M.crane.keep.fz,lit:1.15}),engin:new Actor('engin',{x:-21.4,z:-38.0,yaw:.7}),
minstrel:new Actor('minstrel',{x:20.75,z:-34.55,yaw:-1.9,lit:.62,far:24}),scribe:new Actor('scribe',{x:15.1,z:-33.75,yaw:3.0,lit:.62,far:24}),weaver:new Actor('weaver',{x:19.1,z:-36.45,yaw:-2.4,lit:.62,far:24})};
if(!low)Object.assign(A,{porter:new Actor('porter',{x:-1.9,z:-13.2,yaw:0,spd:1.0,carry:1,path:[[-2.0,-12.4,3],[-1.8,-17,0],[-1.2,-21.5,0],[-1.15,-28,0],[-.7,-28.9,4],[-1.15,-28,0],[-1.2,-21.5,0],[-1.8,-17,0]]}),donkey:new Actor('donkey',{x:4.6,z:-16.9,yaw:-.9,r:.6}),
hen2:new Actor('hen2',{x:6.4,z:-31.9,yaw:-1,solid:false,path:[[6.4,-32,5],[7.4,-31,4],[6.0,-30.4,6]],spd:.5}),lamb2:new Actor('lamb',{x:7.2,z:1.2,yaw:-1.2,act:'graze',s:1.1}),lamb3:new Actor('lamb',{x:8.6,z:-.4,yaw:2.2,act:'graze',s:.8}),stone2:new Actor('mason',{x:5.0,z:-19.35,yaw:.1,act:'hammer',name:'stone2'}),
worker2:new Actor('porter',{x:4.35,z:-34.6,yaw:-1.5,act:'idle',carry:1,name:'worker2'})});
export const D=props;
// 새 떼: 탑 위를 맴돈다
const bg=new T.BufferGeometry();bg.setAttribute('position',new T.Float32BufferAttribute([0,0,.12,-.5,.0,-.02,0,0,-.10, 0,0,.12,0,0,-.10,.5,0,-.02],3));const bn=low?6:14,birds=new T.InstancedMesh(bg,new T.MeshBasicMaterial({color:'#4b4a55',side:T.DoubleSide,fog:true}),bn*2);birds.frustumCulled=false;scene.add(birds);const o=new T.Object3D();
const wing=[new T.BufferGeometry(),0];
// 연기(굴뚝, 화덕)
const sc=document.createElement('canvas');sc.width=sc.height=64;{const x=sc.getContext('2d'),g=x.createRadialGradient(32,32,2,32,32,31);g.addColorStop(0,'#fff');g.addColorStop(.5,'#ffffff77');g.addColorStop(1,'#fff0');x.fillStyle=g;x.fillRect(0,0,64,64)}export const puffT=new T.CanvasTexture(sc);
const smokes=[],plume=[];
// 아주 가볍게: 한 굴뚝의 연기 뭉치들을 네모 여러 장짜리 물건 하나로 모아 한 번에 그린다
function plumes(x,y,z,n,col,a){const g=new T.BufferGeometry(),I=[],C=new T.Color(col);for(let i=0;i<n;i++)I.push(i*4,i*4+1,i*4+2,i*4,i*4+2,i*4+3);const uv=[],k=new Float32Array(n*16);for(let i=0;i<n;i++)uv.push(0,0,1,0,1,1,0,1);for(let i=0;i<n*4;i++)k.set([C.r,C.g,C.b,0],i*4);g.setIndex(I);g.setAttribute('position',new T.BufferAttribute(new Float32Array(n*12),3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setAttribute('color',new T.BufferAttribute(k,4));g.boundingSphere=new T.Sphere(new T.Vector3(.85,1.7,-.25),3.2);
 const m=new T.Mesh(g,new T.MeshBasicMaterial({map:puffT,vertexColors:true,transparent:true,depthWrite:false}));m.position.set(x,y,z);m.name='smoke';scene.add(m);plume.push({m,n,a,i:plume.length})}
function stepPlume(t){const e=cam.matrixWorld.elements;for(const {m,n,a} of plume){const P=m.geometry.attributes.position,K=m.geometry.attributes.color,p=P.array,k=K.array;for(let i=0;i<n;i++){const h=i/n,u=(h+t*.10)%1,s=(.35+u*1.9)/2,X=u*1.7+.2*Math.sin(t*.6+h*9),Y=u*3.4,Z=-u*.5,o=a*Math.sin(Math.PI*Math.min(1,u*1.05))*(1-u);for(let j=0;j<4;j++){const r=(j===1||j===2?s:-s),v=(j>1?s:-s),q=(i*4+j)*3;p[q]=X+e[0]*r+e[4]*v;p[q+1]=Y+e[1]*r+e[5]*v;p[q+2]=Z+e[2]*r+e[6]*v;k[(i*4+j)*4+3]=o}}P.needsUpdate=K.needsUpdate=true}}
export function smoke(x,y,z,n=7,col='#e9e4dc',a=.34){if(on('smoke'))return plumes(x,y,z,n,col,a);for(let i=0;i<n;i++){const s=new T.Sprite(new T.SpriteMaterial({map:puffT,color:col,transparent:true,opacity:0,depthWrite:false}));s.ph=i/n;s.at=[x,y,z];s.a=a;scene.add(s);smokes.push(s)}}
{const [ox,oy,ya]=M.crane.oven,r=[.55*-Math.sin(ya),.55*Math.cos(ya)];smoke(ox+r[0],ground(ox,-oy)+2.5,-(oy+r[1]),low?4:8);const [fx,fy,fz,fa]=M.crane.forge,c=Math.cos(fa),s=Math.sin(fa);smoke(fx+.10*c-.82*s,fy+3.95,fz-.10*s-.82*c,low?3:6,'#cfcbc6',.30)}
// 떠다니는 꽃가루
const mn=low?60:170,mp=new Float32Array(mn*3).map((_,i)=>i%3===1?Math.random()*4:(Math.random()-.5)*26),mg=new T.BufferGeometry();mg.setAttribute('position',new T.BufferAttribute(mp,3));const motes=new T.Points(mg,new T.PointsMaterial({map:puffT,color:'#ffe9b0',size:.045,transparent:true,opacity:.75,depthWrite:false,blending:T.AdditiveBlending}));motes.frustumCulled=false;scene.add(motes);
export function stepTown(dt,t,me){
 D.mill.in.rotation.z=-t*.42;
 for(let i=0;i<bn;i++){const a=t*(.16+.02*(i%5))+i*2.4,r=9+3.2*(i%4),y=17+2.2*Math.sin(i*1.7)+.8*Math.sin(t*.5+i),f=Math.sin(t*(7+i%3)+i)*.65*(Math.sin(t*.4+i)>-.2?1:.15);for(const s of[0,1]){o.position.set(-2+r*Math.cos(a)*1.4,y,-29+r*Math.sin(a));o.rotation.set(0,-a+(s?P:0)*0,s?-f:f,'YXZ');o.scale.setScalar(.8);o.updateMatrix();birds.setMatrixAt(i*2+s,o.matrix)}}birds.instanceMatrix.needsUpdate=true;
 stepPlume(t);for(const s of smokes){const u=(s.ph+t*.10)%1;s.position.set(s.at[0]+u*1.7+.2*Math.sin(t*.6+s.ph*9),s.at[1]+u*3.4,s.at[2]-u*.5);s.scale.setScalar(.35+u*1.9);s.material.opacity=s.a*Math.sin(P*Math.min(1,u*1.05))*(1-u)}
 const a=mg.attributes.position.array;for(let i=0;i<mn;i++){a[i*3]+=(.16+.1*Math.sin(t+i))*dt;a[i*3+1]+=.07*Math.sin(t*.7+i*2)*dt;a[i*3+2]+=.08*Math.cos(t*.5+i)*dt}for(let i=0;i<mn;i++){if(a[i*3]>13)a[i*3]-=26}mg.attributes.position.needsUpdate=true;motes.position.set(me.x,me.y+.2,me.z);sky.position.set(me.x,0,me.z)}
