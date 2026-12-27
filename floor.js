// 발 딛는 높이: 땅, 큰 홀 바닥, 성벽 계단과 성벽 길, 망루
import {M,ground} from './engine.js';
const C=M.col,ccw=o=>{let a=0;o.p.forEach((q,i)=>{const r=o.p[(i+1)%o.p.length];a+=q[0]*r[1]-r[0]*q[1]});return {p:a<0?[...o.p].reverse():o.p,h:o.h}};
export const DECK=(C.deck||[]).map(ccw),MASS=(C.mass||[]).map(ccw),HIGH=DECK.filter(d=>d.h[2]>1||d.h[0]||d.h[1]);
export const lift=(d,x,z)=>d.h[0]*x+d.h[1]*z+d.h[2];
export const inside=(d,x,z,m=0)=>d.p.every((a,i)=>{const b=d.p[(i+1)%d.p.length],ex=b[0]-a[0],ez=b[1]-a[1];return (ex*(z-a[1])-ez*(x-a[0]))/Math.hypot(ex,ez)>=m});
export function clamp(d,x,z){if(inside(d,x,z))return [x,z,0];let b=[x,z,1e9];d.p.forEach((a,i)=>{const c=d.p[(i+1)%d.p.length],ex=c[0]-a[0],ez=c[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*ex+(z-a[1])*ez)/(ex*ex+ez*ez))),X=a[0]+ex*t,Z=a[1]+ez*t,D=Math.hypot(x-X,z-Z);if(D<b[2])b=[X,Z,D]});return b}
// y 높이에 서 있을 때 (x,z) 의 바닥
export function floor(x,z,y=.3){let g=ground(x,z);for(const d of DECK)if(inside(d,x,z)){const h=lift(d,x,z);if(h>g&&h<=y+.5)g=h}return g}
export const high=(x,z,y)=>y-ground(x,z)>.55&&HIGH.some(d=>{const c=clamp(d,x,z);return c[2]<.6&&Math.abs(lift(d,c[0],c[1])-y)<.7});
// 높은 바닥에서는 바닥 밖으로 나가지 못한다
export function keepOn(p,y){let b=null;for(const d of HIGH){const c=clamp(d,p.x,p.z);if(Math.abs(lift(d,c[0],c[1])-y)>.62)continue;if(!b||c[2]<b[2])b=c;if(!b[2])break}if(b&&b[2]>0){p.x=b[0];p.z=b[1];return true}return false}
// 낮은 곳에서는 계단 덩어리의 옆을 뚫지 못한다
export function keepOut(p,y,r){let hit=false;for(const d of MASS){const c=clamp(d,p.x,p.z);if(c[2]>=r||lift(d,c[0],c[1])<=y+.5)continue;hit=true;if(c[2]>1e-5){p.x=c[0]+(p.x-c[0])/c[2]*r;p.z=c[1]+(p.z-c[1])/c[2]*r}else{let m=1e9,o=null;d.p.forEach((a,i)=>{const b=d.p[(i+1)%d.p.length],ex=b[0]-a[0],ez=b[1]-a[1],l=Math.hypot(ex,ez),D=(ex*(p.z-a[1])-ez*(p.x-a[0]))/l;if(D<m){m=D;o=[ez/l,-ex/l]}});p.x+=o[0]*(m+r);p.z+=o[1]*(m+r)}}return hit}
