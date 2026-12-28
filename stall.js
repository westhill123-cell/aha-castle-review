// 마구간의 회색 말: 선 채로 꾸벅꾸벅 졸다가, 아이가 다가오면 눈을 뜨고 바라본다
// 말의 몸(horse.bin)은 새 안마당 가까이 갔을 때 처음 한 번만 불러온다
import {ground} from './engine.js';import {me,block} from './player.js';import {save,loops,tween} from './core.js';import {S} from './sound.js';
const X=22.85,Z=-47.5,W=-1.30,P=Math.PI,clamp=(v,a,b)=>Math.max(a,Math.min(b,v));let h=null,ask=false,awake=0,was=false;
// 털빛만 회색으로: 몸의 밤색을 밝기에 따라 잿빛으로 바꾼다. 눈과 마구는 그대로 둔다
const grey=c=>{const L=.3*c[0]+.59*c[1]+.11*c[2],q=[[0,10],[18,30],[45,142],[162,196],[255,240]];let i=1;while(q[i][0]<L)i++;const [a,b]=q[i-1],[d,e]=q[i],g=b+(e-b)*(L-a)/(d-a);return [g*.98,g,g*1.05]};
async function come(){ask=true;try{const {Horse}=await import('./horsebody.js');const n=new Horse(),t=n.mesh.geometry.attributes.tint,a=t.array.slice();for(let i=0;i<a.length;i+=4)if(a[i+3]<18){const c=grey([a[i],a[i+1],a[i+2]]);a[i]=c[0];a[i+1]=c[1];a[i+2]=Math.min(255,c[2])}
 const T=t.clone();T.array=a;T.needsUpdate=true;n.mesh.geometry.setAttribute('tint',T);n.mat.userData.E.value.set(.50,.50,.54);n.tack(0);n.proud=0;n.put(X,Z,W,ground(X,Z)+.03);block({on:true,box:[X-1.25,Z-.75,X+1.35,Z+.75]});h=n}catch(e){ask=false;console.warn('마구간 말 불러오기 실패',e.message||e)}}
// 물 마시기: 부탁 릴레이가 잠깐 말의 고개와 걸음을 맡는다. dx 는 앞으로 나온 거리(m)
export const cue={on:false,nod:0,dip:0,dx:0,v:0,D:[.93,.70,-.55]};
export const nap=()=>h&&{awake,look:h.look,nod:h.nod,b:h.mat.userData.B.value,h};
loops.add(dt=>{const d=Math.hypot(me.x-X,me.z-Z);if(!h){if(!ask&&save.done.gate&&d<36)come();return}
 if(!(h.root.visible=d<46))return;h.lit(X,Z);
 const up=d<(was?6:4.2);if(up&&!was&&d<4.2)S.snort&&S.snort();was=up;awake+=((up?1:0)-awake)*Math.min(1,dt*(up?2.2:.7));
 if(cue.on){awake=1;h.look+=(0-h.look)*Math.min(1,dt*3);h.nod=cue.nod;h.dip=cue.D.map(v=>v*cue.dip);h.proud=.3*(1-cue.dip);h.v=cue.v;h.put(X-cue.dx,Z-.10*Math.min(1,cue.dx),W+(-Math.PI/2-W)*Math.min(1,cue.dx),ground(X,Z)+.03);h.step(dt);h.mat.userData.B.value=Math.max(h.mat.userData.B.value,cue.dip>.8?.35:0);return}h.v=0;h.dip=[0,0,0];
 let a=Math.atan2(me.x-X,me.z-Z)-W;a=((a+P)%(2*P)+2*P)%(2*P)-P;h.look+=((up&&Math.abs(a)<2.5?clamp(a/1.05,-1,1):0)-h.look)*Math.min(1,dt*1.6);
 // 조는 동안: 고개를 떨구고, 가끔 더 깊이 떨궜다가 되돌린다
 const s=1-awake,n=Math.max(0,Math.sin(h.t*.5))**6;h.nod=s*(1.12+.06*Math.sin(h.t*1.1)+.34*n);h.proud=.75*awake;h.step(dt);
 h.mat.userData.B.value=Math.max(h.mat.userData.B.value,Math.min(1,s*1.35))});
