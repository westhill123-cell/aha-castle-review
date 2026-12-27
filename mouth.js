import {T,newMat,M} from './engine.js';

// Half-width, opening, corner lift, tooth and tongue proportions, oval exponent.
const forms={
 closed:[.052,0,.014,0,0,.6], a:[.055,.064,.007,.16,.34,.64],
 o:[.032,.052,0,0,.14,.51], i:[.071,.025,.011,.64,.08,.7],
 smile:[.075,.045,.021,.39,.29,.77], shock:[.039,.076,0,.08,.17,.5],
 worry:[.049,0,-.013,0,0,.65]
};
const vowels='ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ';
function syllable(c){
 const n=c.codePointAt(0)-0xac00;
 const v=n>=0&&n<11172?vowels[Math.floor(n/28)%21]:c;
 if('ㅗㅛㅜㅠㅚㅟoOuU'.includes(v))return 'o';
 if('ㅣㅡㅔㅐㅖㅒㅢㅙㅞiIeE'.includes(v))return 'i';
 return 'a';
}
function script(text){
 const cues=[];let end=0;
 function add(key,length){end+=length;cues.push({key,end})}
 for(const c of String(text).normalize()){
  if(/[,.!?…。，！？:;\n]/u.test(c))add('closed',.24);
  else if(/\s/u.test(c))add('closed',.055);
  else if(/[\p{L}\p{N}]/u.test(c)){
   const n=c.codePointAt(0)-0xac00;
   if(n>=0&&n<11172&&[6,7,8].includes(Math.floor(n/588)))add('closed',.045);
   add(syllable(c),.137);
  }
 }
 add('closed',.18);
 return cues;
}

// 말할 때의 입: 얼굴 살갗의 실제 높이를 재어 그 위에 붙인다. 가만히 있는 입선(뼈 11)은 가까이에서는 머리 속으로 넣어, 입은 언제나 하나만 보인다.
const SX=47,SY=41,X0=-.152,Y0=-.115,ST=.0066;
const FACE={};   // 같은 모형은 한 번만 잰다
function measure(a,src){
 if(FACE[a.model])return FACE[a.model];
 const P=src.attributes.position,S=src.attributes.skinIndex,K=src.attributes.tint,G=src.attributes.gi,I=src.index.array,[s0,n0]=src.lod[0],J=a.J;
 const hs=(J[10][1]-J[9][1])/.075,cx=J[2][0],cy=J[11][1]-.012*hs,h=new Float32Array(SX*SY).fill(-9);
 for(let t=s0;t<s0+n0;t+=3){
  const q=[I[t],I[t+1],I[t+2]];if(q.some(k=>S.getX(k)!==2))continue;
  const v=q.map(k=>[((P.getX(k)-cx)/hs-X0)/ST,((P.getY(k)-cy)/hs-Y0)/ST,P.getZ(k)-J[2][2]]);if(K.getW(q[0])>.07&&v.some(p=>p[1]*ST+Y0>.004))continue;   // 코와 콧수염은 살갗이 아니다
  if(v.some(p=>p[2]<.05))continue;
  const x0=Math.max(0,Math.ceil(Math.min(v[0][0],v[1][0],v[2][0]))),x1=Math.min(SX-1,Math.floor(Math.max(v[0][0],v[1][0],v[2][0])));
  const y0=Math.max(0,Math.ceil(Math.min(v[0][1],v[1][1],v[2][1]))),y1=Math.min(SY-1,Math.floor(Math.max(v[0][1],v[1][1],v[2][1])));
  if(x1<x0||y1<y0)continue;
  const d=(v[1][0]-v[0][0])*(v[2][1]-v[0][1])-(v[2][0]-v[0][0])*(v[1][1]-v[0][1]);if(Math.abs(d)<1e-9)continue;
  for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){
   const b=((x-v[0][0])*(v[2][1]-v[0][1])-(v[2][0]-v[0][0])*(y-v[0][1]))/d,c=((v[1][0]-v[0][0])*(y-v[0][1])-(x-v[0][0])*(v[1][1]-v[0][1]))/d;
   if(b<-1e-4||c<-1e-4||b+c>1.0001)continue;
   const z=v[0][2]+b*(v[1][2]-v[0][2])+c*(v[2][2]-v[0][2]),k=y*SX+x;if(z>h[k])h[k]=z;
  }
 }
 // 입 둘레 살갗의 구운 밝기
 const gi=[0,0,0,0];{let n=0;for(let j=0;j<S.count;j++){if(S.getX(j)!==2||K.getW(j)>.07||P.getZ(j)-J[2][2]<.08||Math.abs(P.getX(j)-cx)>.06*hs||Math.abs(P.getY(j)-cy)>.05*hs)continue;n++;for(let c=0;c<4;c++)gi[c]+=G.array[j*4+c]}for(let c=0;c<4;c++)gi[c]=n?Math.round(gi[c]/n):200}
 for(let k=0;k<h.length;k++)if(h[k]<0){let b=-9,w=9e9;for(let m=0;m<h.length;m++)if(h[m]>0){const e=(m%SX-k%SX)**2+(Math.floor(m/SX)-Math.floor(k/SX))**2;if(e<w){w=e;b=h[m]}}h[k]=b}
 // 눈썹과 눈의 가운데·반너비
 const eyes=[],brows=[],E=[9,-9],B=[9,-9];let lo=1e9,hi=-1;
 for(let j=0;j<S.count;j++){const b=S.getX(j);if(b!==9&&b!==10)continue;const x=Math.abs(P.getX(j)-cx),L=b===9?E:B;(b===9?eyes:brows).push([j,x]);L[0]=Math.min(L[0],x);L[1]=Math.max(L[1],x);lo=Math.min(lo,j);hi=Math.max(hi,j)}
 for(const [L,q] of[[eyes,E],[brows,B]])for(const v of L)v[1]=(v[1]-(q[0]+q[1])/2)/((q[1]-q[0])/2);
 // 입을 따라 움직일 살갗·콧수염·턱수염: 턱, 볼, 입가, 윗입술의 몫을 미리 적어 둔다
 const move=[];for(let j=0;j<S.count;j++){if(S.getX(j)!==2)continue;const z=P.getZ(j)-J[2][2],x=(P.getX(j)-cx)/hs,y=(P.getY(j)-cy)/hs;if(z<.02||Math.abs(x)>.24||y>.16||y<-.30)continue;const w=share(x,y),f=ramp(.02,.12,z);if(w[0]+w[1]+w[2]+w[3]+w[4]<.01)continue;move.push([j,...w.map(q=>q*f),x,y]);lo=Math.min(lo,j);hi=Math.max(hi,j)}
 return FACE[a.model]={hs,move,gi,cx:cx-J[2][0],cy:cy-J[2][1],h,eyes,brows,lo,hi};
}
// 얼굴의 한 점이 입을 얼마나 따라가는가: [턱, 볼, 입가(방향), 윗입술, 입술 둘레]
const ramp=(a,b,v)=>{v=Math.max(0,Math.min(1,(v-a)/(b-a)));return v*v*(3-2*v)};
function share(x,y){const X=Math.abs(x),g=(u,v,r,q)=>Math.exp(-(((X-u)/r)**2)-((y-v)/q)**2);
 return [ramp(.004,-.034,y)*(1-ramp(.085,.205,X))*(1-.45*ramp(-.13,-.28,y)),g(.140,.004,.048,.036)*(1-ramp(.004,.040,y)),Math.sign(x)*g(.078,.002,.034,.034),g(0,.045,.105,.036)*ramp(-.012,.012,y),g(0,-.006,.075,.060)]}
// 입 모양 → 얼굴의 움직임 [x,y,z]
function sway(w,q,out){const o=q.open,c=q.corner,m=q.smile;out[0]=w[2]*c*.55;out[1]=-.60*o*w[0]+.023*m*w[1]+(.010*m+.10*o)*Math.abs(w[2])+.16*o*w[3];out[2]=.002*m*w[1]-.006*m*Math.abs(w[2])+q.round*.013*w[4]-.05*o*w[0];return out}
const motion=(s,size)=>({open:Math.max(0,s[1])*size,corner:(s[0]-forms.closed[0])*size,smile:Math.max(-.6,Math.min(1.1,(s[2]-.007)/.014))*(s[2]>.007?1:.5)+Math.max(0,(s[0]-.058)/.03),round:Math.max(0,Math.min(1,(.048-s[0])/.014))});
function skinZ(F,x,y){
 const u=Math.min(SX-1.001,Math.max(0,(x-X0)/ST)),v=Math.min(SY-1.001,Math.max(0,(y-Y0)/ST)),i=u|0,j=v|0,a=u-i,b=v-j,k=j*SX+i,h=F.h;
 return (h[k]*(1-a)+h[k+1]*a)*(1-b)+(h[k+SX]*(1-a)+h[k+SX+1]*a)*b;
}
// 웃을 때 올라간 볼은 얼굴 곡면을 따라 미끄러진다(안으로 꺼지면 볼 아래에 그늘진 선이 생긴다)
const slide=(F,x,y,q,w)=>{const u=q.smile*(.023*w[1]+.010*Math.abs(w[2]));return u?skinZ(F,x,y+u)-skinZ(F,x,y):0};
// Five contiguous strips follow the same jaw surface. No separate floating teeth.
function lips(a,F,size){
 const count=28,g=new T.BufferGeometry(),indices=[],colors=[];
 const pos=new T.BufferAttribute(new Float32Array((count+1)*10*3),3);
 for(const hex of [0xab4d3d,0xe96a70,0x501626,0xffefd5,0x772e26]){
  const col=new T.Color(hex);
  for(let j=0;j<=count;j++){
   const k=colors.length/3;
   colors.push(...col.toArray(),...col.toArray());
   if(j<count)indices.push(k,k+2,k+1,k+1,k+2,k+3);
  }
 }
 g.setIndex(indices);g.setAttribute('position',pos);g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
 // 살갗과 같은 재질로 칠해 그늘과 햇빛을 똑같이 받는다
 const N=(count+1)*10,nor=new T.BufferAttribute(new Float32Array(N*3),3),tint=new T.BufferAttribute(new Uint8Array(N*4),4,true),gi=new T.BufferAttribute(new Uint8Array(N*4),4,true),near=F.gi;
 for(let j=0;j<N;j++){for(let c=0;c<3;c++)tint.array[j*4+c]=Math.round(255*Math.min(1,Math.sqrt(colors[j*3+c]/1.6)));tint.array[j*4+3]=36*((j/(2*(count+1))|0)===3?2:1);gi.array.set(near,j*4)}
 g.deleteAttribute('color');g.setAttribute('normal',nor);g.setAttribute('tint',tint);g.setAttribute('gi',gi);g.setAttribute('uv',new T.BufferAttribute(new Float32Array(N*2),2));
 const mat=newMat('person');mat.polygonOffset=true;mat.polygonOffsetFactor=-2;mat.polygonOffsetUnits=-2;a.mats.push(mat);const mesh=new T.Mesh(g,mat);mesh.receiveShadow=true;const D=[0,0,0];
 mesh.frustumCulled=false;a.b[2].add(mesh);
 const draw=form=>{const [width,height,lift,teeth,tongue,power]=form,q=motion(form,size);
  for(let j=0;j<=count;j++){
   const u=2*j/count-1,x=u*width*size,r=1-u*u,span=height*size*r**power;
   const mid=(lift*u*u)*size-.18*span,lo=mid-span/2,hi=mid+span/2;
   const edge=.005*Math.sqrt(r)+.001;
   const rows=[lo-edge,lo,lo+span*tongue*r,hi-span*teeth*Math.min(1,2*r),hi,hi+edge];
   for(let b=0;b<5;b++)for(let side=0;side<2;side++){
    const y=rows[b+side];
    // 움직인 살갗 위에 정확히 얹는다: 이 자리에 온 살갗이 원래 있던 곳의 높이를 읽는다
    let x0=x,y0=y;for(let k=0;k<9;k++){sway(share(x0,y0),q,D);x0+=.55*(x-D[0]-x0);y0+=.55*(y-D[1]-y0)}const z=skinZ(F,x0,y0)+slide(F,x0,y0,q,share(x0,y0))+F.hs*D[2],n=2*(b*(count+1)+j)+side,e=.006,zx=(skinZ(F,x0+e,y0)-skinZ(F,x0-e,y0))/(2*e*F.hs),zy=(skinZ(F,x0,y0+e)-skinZ(F,x0,y0-e))/(2*e*F.hs),l=Math.hypot(zx,zy,1);
    nor.setXYZ(n,-zx/l,-zy/l,1/l);pos.setXYZ(n,F.cx+F.hs*x,F.cy+F.hs*y,z+((b+side===0||b+side===5)?.0022:.0038));
   }
  }
  pos.needsUpdate=nor.needsUpdate=true;
 };
 return [mesh,draw];
}

export function portrait(a){
 const body=a.root.children.find(c=>c.isSkinnedMesh),src=body.geometry,F=measure(a,src);
 const {eyes,brows,lo,hi,move}=F,D=[0,0,0],W=[0,0,0,0,0];let SZ;const [mesh,paint]=lips(a,F,SZ=a.model==='hugo'||a.model==='martha'?1:.92);
 const base=src.attributes.position,line=a.b[11],home=line.position.z;
 // Keep facial deformations local to this actor, sharing indices and static attributes.
 const g=new T.BufferGeometry(),pos=base.clone();
 g.setIndex(src.index);g.setDrawRange(src.drawRange.start,src.drawRange.count);
 for(const [key,v] of Object.entries(src.attributes))g.setAttribute(key,key==='position'?pos:v);
 body.geometry=g;
 let near=null,stale=true;
 let cues=[],index=0,duration=0,joy=0,wow=0,fear=0,forced=null;
 const shape=forms.closed.slice();
 paint(shape);
 let lastBlink=-1,lastJoy=-1,lastWow=-1,lastFear=-1;
 pos.setUsage(T.DynamicDrawUsage);
 a.mood=null;
 a.speak=text=>{
  cues=script(text);index=0;
  duration=a.talk=cues.at(-1).end;
 };
 return {
  pose(key){forced=key},
  step(dt,blink){
   // 멀리서는 움직이는 입을 끄고 입선을 제자리로 돌린다
   if(near!==a.lod<2){near=a.lod<2;mesh.visible=near;stale=true;line.position.z=home-(near?.12:0)}
   const f=1-Math.exp(-14*dt);
   joy+=((a.mood==='happy'?1:0)-joy)*f;
   wow+=((a.mood==='surprise'?1:0)-wow)*f;
   fear+=((a.mood==='worry'?1:0)-fear)*f;
   const time=duration-a.talk;
   while(index<cues.length&&time>=cues[index].end)index++;
   const rest=({happy:'smile',surprise:'shock',worry:'worry'})[a.mood]||(a.act==='cheer'?'smile':'closed');
   const key=forced||(a.talk>0?(cues[index]?.key||'closed'):rest);
   const target=forms[key],mix=1-Math.exp(-(key==='closed'?40:26)*dt);
   let changed=false;
   for(let j=0;j<shape.length;j++){
    const delta=target[j]-shape[j];
    if(delta!==0)changed=true;
    shape[j]=Math.abs(delta)<.0001?target[j]:shape[j]+mix*delta;
   }
   if(changed)paint(shape);
   if(!near)return;
   if(changed||stale){stale=false;const q=motion(shape,SZ),k=F.hs;for(let i=0;i<move.length;i++){const m=move[i],j=m[0];for(let c=0;c<5;c++)W[c]=m[c+1];sway(W,q,D);pos.setXYZ(j,base.getX(j)+k*D[0],base.getY(j)+k*D[1],base.getZ(j)+k*D[2]+slide(F,m[6],m[7],q,W))}}
   else if(blink===lastBlink&&Math.abs(lastJoy-joy)+Math.abs(lastWow-wow)+Math.abs(lastFear-fear)<.0001)return;
   lastBlink=blink;lastJoy=joy;lastWow=wow;lastFear=fear;
   const open=blink*(1-.67*joy+.21*wow-.19*fear);
   for(const [j,x] of eyes){
    const pivot=a.J[9][1];
    // The lower lid rises first on a smile. Bend the seam into an arc on closure.
    const y=base.getY(j)-pivot,arc=.01-.022*x*x;
    const lid=arc*(joy+(1-joy)*(1-blink))+.008*fear*x;
    const opening=open*(y<0?1-.44*joy:1);
    pos.setY(j,pivot+y*opening+lid);
   }
   for(const [j,x] of brows){
    const dy=.019*wow+.005*joy+fear*(.003-.018*x);
    pos.setY(j,base.getY(j)+dy);pos.setZ(j,base.getZ(j)-dy*.29);
   }
   pos.clearUpdateRanges();pos.addUpdateRange(lo*3,(hi-lo+1)*3);pos.needsUpdate=true;
  }
 };
}
