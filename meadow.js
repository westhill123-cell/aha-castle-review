// 남쪽 초원: 성긴 땅을 1m 칸의 고운 땅으로 바꿔 끼우고, 완만하게 다듬은 넓은 길을 한 바퀴 낸다
import {T,scene,parts,full,mk,newMat,Q,tidy} from './engine.js';import {loops} from './core.js';
const sm=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)};
const SA=parts.soil[0].geometry.attributes,P=SA.position.array;
// ---- 바꿔 끼울 네모(원래 땅의 줄에 꼭 맞춘다)
const line=(k,v)=>{let b=0,d=1e9;for(let i=k;i<P.length;i+=3)if(P[2+i-k]>50){const e=Math.abs(P[i]-v);if(e<d){d=e;b=P[i]}}return b};
export const X0=line(0,-75.9),X1=line(0,74.9),Z0=line(2,57),Z1=line(2,150);
const W=152,H=94,DX=(X1-X0)/(W-1),DZ=(Z1-Z0)/(H-1),N=W*H,Y=new Float32Array(N),tint=new Uint8Array((N+2*(W+H)*2)*4),gi=new Uint8Array(tint.length),ti=SA.tint.array,gg=SA.gi.array;let hole=0;
for(const m of parts.soil){const I=full(m),L=[];for(let t=0;t<I.length;t+=3){const a=I[t],b=I[t+1],c=I[t+2],V=[a,b,c];if(!V.every(i=>P[i*3]>X0-.02&&P[i*3]<X1+.02&&P[i*3+2]>Z0-.02&&P[i*3+2]<Z1+.02)){L.push(a,b,c);continue}
 const ax=P[a*3],az=P[a*3+2],bx=P[b*3],bz=P[b*3+2],cx=P[c*3],cz=P[c*3+2],d=(bz-cz)*(ax-cx)+(cx-bx)*(az-cz);hole+=Math.abs(d)/2;if(Math.abs(d)<1e-9)continue;
 const i0=Math.max(0,Math.ceil((Math.min(ax,bx,cx)-X0)/DX-.01)),i1=Math.min(W-1,Math.floor((Math.max(ax,bx,cx)-X0)/DX+.01)),j0=Math.max(0,Math.ceil((Math.min(az,bz,cz)-Z0)/DZ-.01)),j1=Math.min(H-1,Math.floor((Math.max(az,bz,cz)-Z0)/DZ+.01));
 for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const x=X0+i*DX,z=Z0+j*DZ,u=((bz-cz)*(x-cx)+(cx-bx)*(z-cz))/d,v=((cz-az)*(x-cx)+(ax-cx)*(z-cz))/d,w=1-u-v;if(u<-.02||v<-.02||w<-.02)continue;const k=j*W+i;Y[k]=u*P[a*3+1]+v*P[b*3+1]+w*P[c*3+1];for(let e=0;e<4;e++){tint[k*4+e]=u*ti[a*4+e]+v*ti[b*4+e]+w*ti[c*4+e];gi[k*4+e]=u*gg[a*4+e]+v*gg[b*4+e]+w*gg[c*4+e]}}}
 if(L.length<I.length)m.geometry.setIndex(new T.BufferAttribute(new Uint32Array(L),1))}
// ---- 모난 언덕을 둥글게
const edge=(x,z)=>sm(0,9,Math.min(x-X0,X1-x,Z1-z))*sm(63,73,z);
{let a=Y.slice(),b=new Float32Array(N);const R=3;for(let n=0;n<3;n++){for(let j=0;j<H;j++)for(let i=0;i<W;i++){let s=0;for(let e=-R;e<=R;e++)s+=a[j*W+Math.max(0,Math.min(W-1,i+e))];b[j*W+i]=s/(2*R+1)}for(let j=0;j<H;j++)for(let i=0;i<W;i++){let s=0;for(let e=-R;e<=R;e++)s+=b[Math.max(0,Math.min(H-1,j+e))*W+i];a[j*W+i]=s/(2*R+1)}}
 for(let j=0;j<H;j++)for(let i=0;i<W;i++){const k=j*W+i,w=edge(X0+i*DX,Z0+j*DZ);Y[k]+=(a[k]-Y[k])*w}}
export const inside=(x,z)=>z>=Z0&&z<=Z1&&x>=X0&&x<=X1;
export const height=(x,z)=>{const u=Math.max(0,Math.min(W-1.001,(x-X0)/DX)),v=Math.max(0,Math.min(H-1.001,(z-Z0)/DZ)),i=u|0,j=v|0,f=u-i,g=v-j,o=j*W+i;return (Y[o]*(1-f)+Y[o+1]*f)*(1-g)+(Y[o+W]*(1-f)+Y[o+W+1]*f)*g};
// ---- 길: 들판에서 나오는 짧은 길 + 한 바퀴
const curve=(L,closed)=>{const c=new T.CatmullRomCurve3(L.map(p=>new T.Vector3(p[0],0,p[1])),closed,'centripetal'),n=Math.round(c.getLength());c.arcLengthDivisions=600;c.updateArcLengths();return c.getSpacedPoints(n).slice(0,closed?-1:undefined).map(p=>({x:p.x,z:p.z}))};
export const loop=curve([[6,73],[26,77],[43,87],[51,103],[44,118],[26,127],[3,131],[-17,133],[-34,131],[-45,123],[-47.5,112],[-43.5,100],[-39.5,88],[-32,77],[-19,71.5],[-6,71]],true),spur=curve([[2.6,49],[3.4,57],[5,65],[12,72.6],[22,76]],false);
const tan=(L,closed)=>L.forEach((p,i)=>{const n=L.length,a=closed?L[(i+n-1)%n]:L[Math.max(0,i-1)],b=closed?L[(i+1)%n]:L[Math.min(n-1,i+1)];p.yaw=Math.atan2(b.x-a.x,b.z-a.z)});tan(loop,true);tan(spur,false);
{let h=loop.map(p=>height(p.x,p.z));const n=h.length;for(let k=0;k<4;k++)h=h.map((_,i)=>{let s=0;for(let e=-8;e<=8;e++)s+=h[(i+e+n)%n];return s/17});loop.forEach((p,i)=>p.y=h[i])}
const near=(L,x,z)=>{let d=1e9,b=0;for(let i=0;i<L.length;i++){const e=(L[i].x-x)**2+(L[i].z-z)**2;if(e<d){d=e;b=i}}return[Math.sqrt(d),b]};
const HW=3.4;   // 길 너비의 절반
export const offLoop=(x,z)=>near(loop,x,z)[0],offPath=(x,z)=>Math.min(near(loop,x,z)[0],near(spur,x,z)[0]);
{const soil=new T.Color('#c9a071'),e=v=>Math.sqrt(v/1.6)*255,dc=[e(soil.r),e(soil.g),e(soil.b)];
for(let j=0;j<H;j++)for(let i=0;i<W;i++){const x=X0+i*DX,z=Z0+j*DZ,k=j*W+i,[d,q]=near(loop,x,z),a=(1-sm(4.4,15,d))*sm(62,70,z)*sm(0,8,Z1-z);if(a>0)Y[k]+=(loop[q].y-Y[k])*a;
 const [d2]=near(spur,x,z),n=.55*Math.sin(x*1.3+z*.6)+.45*Math.sin(z*1.9-x*.7),r=Math.min(d,d2+.7)+n*.45,c=(1-sm(HW-.9,HW+.7,r))*(.80+.12*Math.sin(x*.9)*Math.sin(z*1.1))*sm(57.5,64,z+n*1.2);if(c>0)for(let v=0;v<3;v++)tint[k*4+v]+=(dc[v]-tint[k*4+v])*c}}
{let h=spur.map(p=>height(p.x,Math.max(Z0,p.z)));const n=h.length;for(let k=0;k<2;k++)h=h.map((_,i)=>{let s=0;for(let e=-3;e<=3;e++)s+=h[Math.max(0,Math.min(n-1,i+e))];return s/7});
for(let j=0;j<18;j++)for(let i=0;i<W;i++){const x=X0+i*DX,z=Z0+j*DZ,[d,q]=near(spur,x,z),a=(1-sm(3.4,8.5,d))*sm(57.3,62,z)*sm(4,10,near(loop,x,z)[0]);if(a>0)Y[j*W+i]+=(h[q]-Y[j*W+i])*a}}
for(const p of [...loop,...spur])p.y=inside(p.x,p.z)?height(p.x,p.z):p.y??0;
// ---- 개울: 언덕 아래 샘에서 솟아 길을 가로질러 연못으로 흘러든다
const POND={x:17.2,z:140.2,r:4.1};
export const stream=(()=>{const c=new T.CatmullRomCurve3([[20.5,113.5],[18.6,117.5],[15.4,122],[15.2,126.4],[16.3,132],[15.2,135.6],[POND.x,POND.z]].map(p=>new T.Vector3(p[0],0,p[1])),false,'centripetal'),n=60,L=c.getSpacedPoints(n).map(p=>({x:p.x,z:p.z}));tan(L,false);let h=L.map(p=>height(p.x,p.z));for(let k=0;k<3;k++)h=h.map((_,i)=>{let s=0;for(let e=-3;e<=3;e++)s+=h[Math.max(0,Math.min(n,i+e))];return s/7});let lo=1e9;L.forEach((p,i)=>{p.y=lo=Math.min(lo,h[i]);p.w=1.02*sm(0,5,i)});const k=near(L,15.8,129.4)[1],t=L[k].y-.42;L.forEach((p,i)=>{if(i>k)p.y=Math.max(t,L[k].y-.42*(i-k)/(n-k-12))});return L})();
POND.y=stream.at(-1).y;
const nearS=(x,z)=>{let d=1e9,b=0;for(let i=0;i<stream.length;i++){const e=(stream[i].x-x)**2+(stream[i].z-z)**2;if(e<d){d=e;b=i}}return[Math.sqrt(d),b]};
// 물가까지의 거리(0보다 작으면 물속). wet[1] = 가장 가까운 개울 점
export const wet=(x,z)=>{if(x<2||x>32||z<102||z>152)return 9;const[d,i]=nearS(x,z);return Math.min(d-stream[i].w,Math.hypot(x-POND.x,z-POND.z)-POND.r)};
export const BROOK={k:'brook',n:'개울',i:0,x:0,z:0,y:0,yaw:0,w:1.4,h:.2,at(x,z){const[,i]=nearS(x,z),p=stream[i];BROOK.x=p.x;BROOK.z=p.z;BROOK.y=p.y;BROOK.yaw=p.yaw-Math.PI/2;return i}};
for(let j=0;j<H;j++)for(let i=0;i<W;i++){const x=X0+i*DX,z=Z0+j*DZ;if(wet(x,z)>7)continue;const k=j*W+i,[d,q]=nearS(x,z),s=stream[q],e=Math.hypot(x-POND.x,z-POND.z),f=sm(0,6,q);let a=(1-sm(1.7,5.5,d))*f*sm(3.2,4.6,near(loop,x,z)[0]+(d<1.7?9:0));
 if(a>0)Y[k]+=(s.y-Y[k])*a;a=1-sm(POND.r+.6,POND.r+5,e);if(a>0)Y[k]+=(POND.y-Y[k])*a;
 Y[k]-=.58*Math.max((1-sm(.35,1.6,d))*f,1-sm(POND.r-1.4,POND.r+.75,e));const m=1-sm(.1,1.3,wet(x,z)+.25*Math.sin(x*2.1+z));if(m>0)[[92,72,48],[98,80,56],[78,68,52]].forEach((c,v)=>tint[k*4+v]+=(Math.sqrt(c[0]/255*.62)*201*[1,.88,.70][v]-tint[k*4+v])*m*.75)}
// ---- 땅 조각(가장자리는 살짝 내려 틈이 보이지 않게 덧댄다)
{const n=N+2*(W+H),p=new Float32Array(n*3),nr=new Int8Array(n*4),uv=new Float32Array(n*2),I=new Map(),mt=newMat('soil');mt.normalScale?.set(.5,.5);const put=(k,x,y,z,s)=>{p.set([x,y,z],k*3);uv.set([x/2.6,-z/2.6],k*2);const h=1,a=height(x+h,z)-height(x-h,z),b=height(x,z+h)-height(x,z-h),l=Math.hypot(a,2*h,b);nr.set([-a/l*127,2*h/l*127,-b/l*127,0],k*4);if(s!==undefined)for(let e=0;e<4;e++){tint[k*4+e]=tint[s*4+e];gi[k*4+e]=gi[s*4+e]}};
 for(let j=0;j<H;j++)for(let i=0;i<W;i++)put(j*W+i,X0+i*DX,Y[j*W+i],Z0+j*DZ);const add=(i,j,...v)=>{const q=(i/38|0)+','+(j/47|0);let b=I.get(q);if(!b)I.set(q,b=[]);b.push(...v)};
 for(let j=0;j<H-1;j++)for(let i=0;i<W-1;i++){const a=j*W+i,b=a+1,c=a+W,d=c+1;add(i,j,a,c,b,b,c,d)}
 let k=N;const skirt=(L,ox,oz,f)=>{const s=k;for(const o of L){put(k++,p[o*3]+ox,p[o*3+1]-.10,p[o*3+2]+oz,o)}for(let i=0;i<L.length-1;i++){const a=L[i],b=L[i+1],c=s+i,d=c+1;add(a%W,Math.min(H-2,a/W|0),...(f?[a,c,b,b,c,d]:[a,b,c,b,d,c]))}},R=(n,f)=>Array.from({length:n},(_,i)=>f(i));skirt(R(W,i=>i),0,-.7,false);skirt(R(W,i=>(H-1)*W+i),0,.7,true);skirt(R(H,j=>j*W),-.7,0,true);skirt(R(H,j=>j*W+W-1),.7,0,false);
 const Z=[...I.values()].map(L=>[new Uint32Array(L)]),A=tidy({position:new T.BufferAttribute(p,3),normal:new T.BufferAttribute(nr,4,true),uv:new T.BufferAttribute(uv,2),tint:new T.BufferAttribute(tint.slice(0,n*4),4,true),gi:new T.BufferAttribute(gi.slice(0,n*4),4,true)},Z),PT=A.position.array;
 for(const [L] of Z){const g=new T.BufferGeometry(),x=new T.Box3(),v=new T.Vector3();for(const a in A)g.setAttribute(a,A[a]);g.setIndex(new T.BufferAttribute(L,1));for(const i of L)x.expandByPoint(v.fromArray(PT,i*3));g.boundingBox=x;g.boundingSphere=x.getBoundingSphere(new T.Sphere());const m=new T.Mesh(g,mt);m.name='meadow';m.receiveShadow=true;m.matrixAutoUpdate=false;scene.add(m)}}
export const info={hole,area:(X1-X0)*(Z1-Z0)};
// ---- 물: 하늘이 비치는 잔잔한 물낯. 개울과 연못을 한 장으로 잇는다
{const n=64,a=new Uint8Array(n*n*4),h=(x,y)=>{const u=x/n*6.2832,v=y/n*6.2832;return Math.sin(u*2+v)+.7*Math.sin(v*3-u)+.5*Math.sin(u*4-v*3+1)+.35*Math.sin(u*5+v*6+2)};for(let y=0;y<n;y++)for(let x=0;x<n;x++){const dx=h(x+1,y)-h(x-1,y),dy=h(x,y+1)-h(x,y-1),k=(y*n+x)*4;a[k]=128-dx*70;a[k+1]=128-dy*70;a[k+2]=235;a[k+3]=255}
 const t=new T.DataTexture(a,n,n);t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.needsUpdate=true;
 const p=[],uv=[],I=[],c=[],K=new Map(),st=.5,q=(i,j)=>{const k=i+','+j;let v=K.get(k);if(v===undefined){const x=i*st,z=j*st,[,b]=nearS(x,z),e=Math.hypot(x-POND.x,z-POND.z),s=stream[b],y=(e<POND.r+1.2?POND.y:s.y+(POND.y-s.y)*(1-sm(POND.r+1,POND.r+3,e)))-.26;v=p.length/3;p.push(x,y,z);uv.push(x*.42,z*.30);c.push(sm(-.9,.1,wet(x,z)));K.set(k,v)}return v};
 for(let i=20;i<56;i++)for(let j=216;j<304;j++){const x=(i+.5)*st,z=(j+.5)*st,[d,b]=nearS(x,z);if(!(b>3&&d<stream[b].w+.75||Math.hypot(x-POND.x,z-POND.z)<POND.r+.75))continue;const a=q(i,j),e=q(i+1,j),f=q(i,j+1),g=q(i+1,j+1);I.push(a,f,e,e,f,g)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setAttribute('normal',new T.Float32BufferAttribute(p.map((_,i)=>i%3===1?1:0),3));g.setIndex(I);
 const m=mk(g,'#2a6068','plain',.62),o=m.geometry.attributes.tint.array;c.forEach((v,i)=>{o[i*4]+=v*26;o[i*4+1]+=v*18;o[i*4+2]+=v*4});const M=m.material=newMat('water');M.roughness=.07;M.envMapIntensity=1.05;M.normalMap=t;M.normalScale.set(.16,.16);M.transparent=true;M.opacity=.86;m.castShadow=false;m.receiveShadow=true;m.matrixAutoUpdate=false;m.name='water';scene.add(m);
 loops.add((dt,s)=>{t.offset.set(Math.sin(s*.21)*.05,-s*.085)})}
// ---- 말이 다닐 수 있는 넓은 초원
export const E={x:0,z:97,a:64,b:44.5},ell=(x,z)=>((x-E.x)/E.a)**2+((z-E.z)/E.b)**2;
// ---- 나무: 마을에 있는 나무를 그대로 본떠 옮겨 심는다
const SRC=[[34.6,44.9,1.37],[-4.4,60.2,3.75],[31.8,57.2,2.19]].map(([x,z,y])=>['bark','leaf'].map(k=>{const A=parts[k][0].geometry.attributes,p=A.position.array,L=[],R=k==='bark'?1.6:4.1;for(const m of parts[k]){const I=full(m);for(let t=0;t<I.length;t+=3){const u=(p[I[t]*3]+p[I[t+1]*3]+p[I[t+2]*3])/3-x,v=(p[I[t]*3+2]+p[I[t+1]*3+2]+p[I[t+2]*3+2])/3-z;if(u*u+v*v<R*R)L.push(I[t],I[t+1],I[t+2])}}
 const M=new Map(),O=[];for(const i of L)if(!M.has(i)){M.set(i,O.length);O.push(i)}const g=new T.BufferGeometry();for(const a in A){const s=A[a],c=s.itemSize,o=new s.array.constructor(O.length*c);O.forEach((i,q)=>{for(let e=0;e<c;e++)o[q*c+e]=s.array[i*c+e]});if(a==='position')for(let q=0;q<o.length;q+=3){o[q]-=x;o[q+1]-=y;o[q+2]-=z}g.setAttribute(a,new T.BufferAttribute(o,c,s.normalized))}g.setIndex(L.map(i=>M.get(i)));g.computeBoundingSphere();return{g,m:parts[k][0].material,d:parts[k][0].customDepthMaterial}}));
info.tree=SRC.map(s=>s.map(q=>q.g.attributes.position.count));
export const trees=[];let wood=[];const plant=(x,z,k,s,r)=>{wood.push([SRC[k%3],new T.Matrix4().compose(new T.Vector3(x,height(x,z)-.06,z),new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),r),new T.Vector3(s,s,s))]);trees.push([x,z,.55*s])};
// 이웃한 나무 몇 그루를 한 덩이로 합쳐 그리는 횟수를 줄인다
const grove=()=>{for(const j of[0,1]){const X=wood.map(([q,m])=>q[j].g.clone().applyMatrix4(m)),g=new T.BufferGeometry(),I=[];let o=0;for(const x of X){for(const i of x.index.array)I.push(i+o);o+=x.attributes.position.count}
 for(const a in X[0].attributes){const A=X.map(x=>x.attributes[a]),c=A[0].itemSize,b=new A[0].array.constructor(o*c);let i=0;for(const v of A){b.set(v.array,i);i+=v.array.length}g.setAttribute(a,new T.BufferAttribute(b,c,A[0].normalized))}
 g.setIndex(I);g.computeBoundingSphere();const q=wood[0][0][j],m=new T.Mesh(g,q.m);m.name='grove';m.castShadow=m.receiveShadow=true;if(q.d)m.customDepthMaterial=q.d;m.matrixAutoUpdate=false;scene.add(m)}wood=[]};
let sd=23;const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647;
for(let i=0;i<30;i++){const a=(-.10+1.20*i/29)*Math.PI,r=1.05+rnd()*.10,x=E.x+Math.cos(a)*E.a*r,z=Math.min(146,E.z+Math.sin(a)*E.b*r);plant(Math.max(X0+3,Math.min(X1-3,x)),z,i,1+rnd()*.45,rnd()*6.28);if(i%5===4)grove()}
for(const [x,z,k,s] of [[7,101,0,1.55],[-15,96,1,1.2],[-19.5,100.5,2,1.3],[24,108,1,1.1]])plant(x,z,k,s,x);grove();
// ---- 길가의 울타리·깃발·통나무. 말 타기 쪽의 도구를 빌려 만든다
const spot=(x,z,o)=>{const b=near(loop,x,z)[1],p=loop[b];return{i:b,x:p.x,z:p.z,y:p.y,yaw:p.yaw,w:2.7,h:.56,...o}};
export const fence=[],LOG=spot(-42.6,97.3,{k:'log',n:'통나무'}),RAIL=spot(-23.7,132.8,{k:'rail',n:'울타리'});BROOK.i=near(loop,15.8,129.4)[1];BROOK.at(loop[BROOK.i].x,loop[BROOK.i].z);
export const OBS=[BROOK,RAIL,LOG];
export function decorate({join,at,pen,TR}){const n=loop.length,side=(p,o)=>[p.x+Math.cos(p.yaw)*o,p.z-Math.sin(p.yaw)*o],Pn=Math.PI;
 const rail=(a,b,y,L,r=.045,c='#b08355')=>{const d=new T.Vector3(b[0]-a[0],b[2]-a[2],b[1]-a[1]),l=d.length(),m=mk(new T.CylinderGeometry(r,r,l+.16,6),c);m.position.set((a[0]+b[0])/2,(a[2]+b[2])/2+y,(a[1]+b[1])/2);m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());L.push(m)},post=(a,h,L,r=.065)=>L.push(at(mk(new T.CylinderGeometry(r,r*1.12,h+.3,7),'#8f6238'),a[0],a[2]+h/2-.15,a[1]));
 // 울타리는 크게 굽는 곳의 바깥쪽에 세워 길을 알려 준다
 for(const [u,v] of [[.10,.27],[.52,.655]]){const A=[];for(let i=Math.round(u*n);i<=v*n;i+=3){const [x,z]=side(loop[i],5.6);A.push([x,z,height(x,z)])}for(let s=0;s<A.length-1;s+=8){const L=[];for(let i=s;i<Math.min(A.length,s+9);i++){post(A[i],1.12,L);if(i>s){rail(A[i-1],A[i],.50,L);rail(A[i-1],A[i],.95,L)}}scene.add(join(L))}for(let i=1;i<A.length;i++)for(const f of[0,.5])fence.push([A[i-1][0]+(A[i][0]-A[i-1][0])*f,A[i-1][1]+(A[i][1]-A[i-1][1])*f,Math.atan2(A[i][0]-A[i-1][0],A[i][1]-A[i-1][1])])}
 // 깃발: 스무 걸음마다 안쪽에 하나씩
 const C=['#c3342b','#2456a0','#f0b62f'];let L=[],q=0;for(let i=9;i<n-4;i+=17,q++){if(OBS.some(o=>Math.abs(i-o.i)<9))continue;const [x,z]=side(loop[i],-4.7),y=height(x,z);L.push(at(mk(new T.CylinderGeometry(.035,.05,3.1,7),'#e9dcc0'),x,y+1.5,z));const f=pen(0,0,C[q%3],1.5);f.position.set(x+Math.sin(loop[i].yaw)*-.30,y+2.75,z+Math.cos(loop[i].yaw)*-.30);f.rotation.set(0,loop[i].yaw-Pn/2,Pn/2,'YXZ');L.push(f);TR.push([x,z,.06]);if(L.length>=6){scene.add(join(L));L=[]}}if(L.length)scene.add(join(L));
 // 통나무와 양쪽 날개 울타리
 for(const LOG of[OBS[2],OBS[1]]){const c=Math.cos(LOG.yaw),s=Math.sin(LOG.yaw),X=[],p=o=>{const x=LOG.x+c*o,z=LOG.z-s*o;return[x,z,height(x,z)]},y=LOG.y;const a=[...p(-2.75)],b=[...p(2.75)];a[2]=b[2]=y;const g=new T.Group();
  const body=(o,r,l,cl,dy)=>{const m=mk(new T.CylinderGeometry(r*.94,r,l,14,1),cl,'bark');m.position.set(LOG.x+c*o,y+dy,LOG.z-s*o);m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),new T.Vector3(c,0,-s));return m};if(LOG.k==='rail'){for(const[y1,r]of[[.56,.062],[.28,.05]])for(let i=0;i<9;i++)X.push(((o,l,cl)=>{const m=mk(new T.CylinderGeometry(r,r,l,10),cl);m.position.set(LOG.x+c*o,y+y1,LOG.z-s*o);m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),new T.Vector3(c,0,-s));return m})((i-4)*.62,.622,i%2?'#c3342b':'#fff6e2'));for(const e of[-1,1])post(p(2.72*e),.82,X,.075)}
  const lg=LOG.k==='log'?body(0,.25,5.3,'#7a5434',.33):null;if(lg){scene.add(lg);LOG.mesh=lg}
  for(const e of[-1,1]){if(lg){const d=mk(new T.CylinderGeometry(.215,.215,.02,14),'#d2ad78');d.position.set(LOG.x+c*2.665*e,y+.33,LOG.z-s*2.665*e);d.quaternion.copy(lg.quaternion);X.push(d);for(const k of[-.33,.33])X.push(at(mk(new T.CylinderGeometry(.05,.06,.8,6),'#7c5530'),LOG.x+c*1.9*e+s*k,y+.2,LOG.z-s*1.9*e+c*k,0,0,0))}
   const u=p(3.0*e),v=p(5.0*e);post(u,1.75,X,.08);post(v,1.35,X,.08);for(const h of[.45,.9,1.3])rail(u,v,h,X,.05,'#fff6e2');X.push(at(pen(0,0,'#c3342b',1.35),u[0]-s*.27,u[2]+1.62,u[1]-c*.27));X.at(-1).rotation.set(0,LOG.yaw-Pn/2,Pn/2,'YXZ');for(const o of[3.0,3.8,4.6,5.1]){const t=p(o*e);TR.push([t[0],t[1],.12])}}scene.add(join(X))}
 // 물가의 조약돌과 부들, 건널 곳을 알리는 작은 깃발
 {const X=[];let r=5;const R=()=>(r=(r*16807)%2147483647)/2147483647,far=(x,z)=>near(loop,x,z)[0]>3.1;let L2=[];for(let i=0;i<150&&L2.length<64;i++){const s=stream[4+R()*50|0],a=R()*6.28,pd=i%3===0,x=pd?POND.x+Math.cos(a)*(POND.r+R()*.5):s.x+Math.cos(s.yaw)*(R()<.5?-1:1)*(s.w+.05+R()*.45),z=pd?POND.z+Math.sin(a)*(POND.r+R()*.5):s.z-Math.sin(s.yaw)*(R()<.5?-1:1)*(s.w+.05+R()*.45);if(wet(x,z)<-.1||!far(x,z))continue;const q=.09+R()*R()*.24,m=mk(new T.IcosahedronGeometry(q,1),['#9a9488','#86817a','#aea594','#7d7466'][i%4]);m.scale.set(1,.62,.8+R()*.4);at(m,x,height(x,z)+q*.18,z,0,R()*6,0);L2.push(m)}scene.add(join(L2));
  for(let i=0;i<46;i++){const a=.4+R()*5.2,x=POND.x+Math.cos(a)*(POND.r-.15+R()*.55),z=POND.z+Math.sin(a)*(POND.r-.15+R()*.55),h=.8+R()*.55,y=height(x,z);const g=new T.ConeGeometry(.018,h,4,1);X.push(at(mk(g,i%3?'#6f8a35':'#88a045'),x,y+h/2,z,(R()-.5)*.3,0,(R()-.5)*.3));if(i%2)X.push(at(mk(new T.CylinderGeometry(.03,.03,.17,7),'#6b4526'),x,y+h*.86,z))}scene.add(join(X));
  const F=[],B=loop[BROOK.i];for(const e of[-1,1])for(const o of[-1.9,1.9]){const x=B.x+Math.cos(B.yaw)*3.0*e+Math.sin(B.yaw)*o,z=B.z-Math.sin(B.yaw)*3.0*e+Math.cos(B.yaw)*o;post([x,z,height(x,z)],1.25,F,.05);const f=pen(0,0,'#2456a0',1.1);f.position.set(x-Math.sin(B.yaw)*.22,height(x,z)+1.12,z-Math.cos(B.yaw)*.22);f.rotation.set(0,B.yaw-Pn/2,Pn/2,'YXZ');F.push(f);TR.push([x,z,.06])}scene.add(join(F))}
 for(const t of trees)TR.push(t)}
