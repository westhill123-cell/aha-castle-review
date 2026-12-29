// 정적 건물의 삼각형을 걸을 때와 그림자를 그릴 때 쓸 순서로 한 번만 모은다.
// 원래 면과 정점은 그대로 두어 체험, 높은 카메라, 충돌 검사가 함께 쓸 수 있다.
const X=18, Y0=.1, Y1=2.6, Z0=-60, Z1=14;
export const walking=(x,y,z)=>Math.abs(x)<=X&&y>=Y0&&y<=Y1&&z>=Z0&&z<=Z1;

export function wallIndices(P,I,F,sun,ground,shade){
 const {l:count,f:offset,K,n}=F;
 const table=()=>({l:new Int32Array(count.length),f:new Int32Array(count.length)});
 const walk=table(),shadow=table(),casts=new Uint8Array(count.length);
 for(let i=0;i<n.length;i++)for(let k=Math.min(n[i]-1,2);k<n[i];k++){
  const j=K[i*4+k];if(j>=0)casts[j]=1
 }
 // 관찰 가능한 상자에서 내적이 가장 큰 꼭짓점조차 뒷면일 때만 제외한다.
 // 기본 그림자 맵은 삼각형 뒷면을 그리므로 반대로 햇빛 쪽의 앞면만 제외한다.
 const mask=new Uint8Array(I.length/3);
 let next=I.length,hidden=0;
 for(let j=0;j<count.length;j++){
  const end=offset[j]+count[j];
  for(let i=offset[j];i<end;i+=3){
   const a=I[i]*3,b=I[i+1]*3,c=I[i+2]*3;
   const x=P[a],y=P[a+1],z=P[a+2];
   const ax=P[b]-x,ay=P[b+1]-y,az=P[b+2]-z,bx=P[c]-x,by=P[c+1]-y,bz=P[c+2]-z;
   const u=ay*bz-az*by,v=az*bx-ax*bz,w=ax*by-ay*bx;
   const eps=.025*(Math.abs(u)+Math.abs(v)+Math.abs(w));
   let bit=0;
   if(ground&&u*((u>0?X:-X)-x)+v*((v>0?Y1:Y0)-y)+w*((w>0?Z1:Z0)-z)>=-eps){bit=1;walk.l[j]+=3}
   if(shade&&casts[j]&&u*sun.x+v*sun.y+w*sun.z<=eps*.1){bit|=2;shadow.l[j]+=3}
   mask[i/3]=bit
  }
  hidden+=count[j]-walk.l[j]
 }
 const useWalk=ground&&hidden>count.reduce((a,v)=>a+v,0)*.045;
 for(const a of [useWalk&&walk,shade&&shadow])if(a)for(let j=0;j<count.length;j++){a.f[j]=next;next+=a.l[j]}
 const out=new I.constructor(next);out.set(I);
 let p=I.length;
 for(const flag of [useWalk&&1,shade&&2])if(flag)for(let i=0;i<mask.length;i++)if(mask[i]&flag){
  out[p++]=I[i*3];out[p++]=I[i*3+1];out[p++]=I[i*3+2]
 }
 if(p!==next)throw Error('건물 면 개수 확인');
 F.walk=useWalk?walk:null;F.shadow=shade?shadow:null;
 return out
}
