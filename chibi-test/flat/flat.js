// 시험: 게임 속 인물의 몸·옷은 그대로 두고, 입체 눈·눈썹·입 대신 그림으로 그린 표정을 얼굴 곡면에 붙인다. 손은 주먹·가리키기·잡기 세 가지를 번갈아 쓴다.
// 본판 파일은 고치지 않는다. use(engine, people, hands) 를 부르면 그 자리의 사람들에게 입힌다.
const vowels='ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ';
function syllable(c){const n=c.codePointAt(0)-0xac00,v=n>=0&&n<11172?vowels[Math.floor(n/28)%21]:c;return'ㅗㅛㅜㅠㅚㅟoOuU'.includes(v)?'o':'ㅣㅡㅔㅐㅖㅒㅢㅙㅞiIeE'.includes(v)?'i':'a'}
function script(text){const q=[];let end=0;const add=(key,l)=>{end+=l;q.push({key,end})};
 for(const c of String(text).normalize()){if(/[,.!?…。，！？:;\n]/u.test(c))add('rest',.24);else if(/\s/u.test(c))add('rest',.055);else if(/[\p{L}\p{N}]/u.test(c)){const n=c.codePointAt(0)-0xac00;if(n>=0&&n<11172&&[6,7,8].includes(Math.floor(n/588)))add('rest',.045);add(syllable(c),.137)}}add('rest',.18);return q}

// 사람마다 다른 눈빛·속눈썹·주근깨·주름. 없는 이름은 기본값
export const LOOK={tom:{iris:'#8a5a2c',freckle:1},kid:{iris:'#6b4526'},anna:{iris:'#4f86b8',lash:1,freckle:1},rose:{iris:'#4f8a5c',lash:1},martha:{iris:'#7a4f2c',lash:1},lady:{iris:'#4a78b4',lash:1},weaver:{iris:'#6a4426',lash:1},scribe:{iris:'#5a3d26',lash:.5},
 knight:{iris:'#4d7fae'},guard:{iris:'#5d7f58'},smith:{iris:'#7a5a34'},carp:{iris:'#6f8f4a'},engin:{iris:'#54809a'},minstrel:{iris:'#7c68a8',lash:.5},hugo:{iris:'#5f86a0',old:1},mason:{iris:'#6a4a2a'},walker:{iris:'#5a3a22'},porter:{iris:'#6f7f3e'},archer:{iris:'#5c8a4c'}};
const X=.21,UP=.135,DN=.185,W=512,HH=Math.round(W*(UP+DN)/(2*X));   // 얼굴 그림의 크기(머리 크기를 1로 본 길이)와 칸 수
const INK='#3b251b';
// 눈 모양: 기본, 힘 뺀 눈, 졸린 눈, 눈웃음, 걱정, 놀람(fix: 사람마다 다른 눈꺼풀 높이를 더하지 않음). 감은 눈·활짝 웃는 눈은 선으로 그린다
export const EYES={open:{up:0,low:0},half:{up:.16,low:.04,tilt:.002},doze:{up:.23,low:.08,tilt:.003},smile:{up:.05,low:.27},sad:{up:.08,low:.03,tilt:.007},wide:{up:0,low:0,big:1.06,iris:.88,fix:1}};
// 사람마다 다른 눈꺼풀 높이(lid)와 눈꼬리(tilt: + 처짐, - 올라감)
const LID={hugo:[.22,.006],mason:[.20,.003],smith:[.17,-.002],martha:[.15,.006],scribe:[.23,.003],minstrel:[.17,.005],walker:[.16,.003],guard:[.18,-.001],knight:[.15,-.003],porter:[.20,.006],engin:[.18,0],carp:[.14,.002],weaver:[.15,.004],lady:[.15,-.002],rose:[.16,.003],anna:[.15,.003],archer:[.17,-.002],tom:[.14,.002],kid:[.13,.002]};

// ---- 표정 그리기: 눈 사이 한가운데가 (0,0), 위가 +
export function draw(c,L,s){
 const k=W/(2*X);c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,W,HH);c.setTransform(k,0,0,-k,W/2,UP*k);c.lineCap=c.lineJoin='round';
 const el=(x,y,a,b,f,r=0)=>{c.beginPath();c.ellipse(x,y,a,b,r,0,7);c.fillStyle=f;c.fill()},line=(w,col,f)=>{c.beginPath();f();c.lineWidth=w;c.strokeStyle=col;c.stroke()};
 for(const d of[-1,1]){const x=d*L.ex;
  if(L.freckle)for(const[a,b]of[[.104,-.070],[.122,-.079],[.090,-.083]])el(d*a,b,.0036,.0033,'rgba(168,92,52,.6)');
  const E=EYES[s.eye];if(E){
   // 눈: 큰 타원을 윗눈꺼풀(up: 0 활짝 ~ 1 감음)과 아랫눈꺼풀(low)로 가린다. 사람마다 눈꺼풀 높이와 눈꼬리 기울기가 다르다
   const a=.0470,b=.0590*(E.big||1),up=Math.max(0,E.up+(E.fix?0:L.lid)),tilt=L.tilt+(E.tilt||0),round=t=>Math.sqrt(Math.max(0,1-t*t)),top=t=>b*(1-1.9*up)*round(t)**.86-tilt*t,bot=t=>-b*(1-1.7*E.low)*round(t)-tilt*t;
   const U=[],D=[];for(let i=0;i<=40;i++){const t=-1+i/20,u=top(t),v=bot(t);if(u>=v-1e-6){U.push([x+d*a*t,u]);D.push([x+d*a*t,v])}}
   const path=(P,go=1)=>P.forEach((p,i)=>i||!go?c.lineTo(...p):c.moveTo(...p));
   c.save();c.beginPath();path(U);path(D.slice().reverse(),0);c.closePath();c.fillStyle='#fffaf2';c.fill();c.clip();
   const m=top(0),ix=x+s.look*.0065-d*.003,iy=-.003-up*.010,r=E.iris||1,g=c.createLinearGradient(0,iy+.045,0,iy-.045);g.addColorStop(.08,INK);g.addColorStop(.42,L.iris);g.addColorStop(1,L.light);
   el(ix,iy,.0375*r,.0520*r,INK);el(ix,iy-.001,.0338*r,.0482*r,g);el(ix,iy+.001,.0185*r,.0280*r,'#22130d');
   el(ix-.0110,Math.min(iy+.0220,m-.0160),.0105,.0122,'#fff');el(ix+.0125,iy-.0225,.0054,.0062,'rgba(255,255,255,.8)');
   line(.026,'rgba(70,38,24,.26)',()=>path(U));c.restore();
   line(.0036,'rgba(59,37,27,.5)',()=>path(D));line(.0100,INK,()=>path(U));
   if(up>.12)line(.0034,'rgba(110,62,42,.42)',()=>path(U.slice(5,-4).map(([X,Y])=>[X,Y+.0135])));   // 쌍꺼풀 선
   if(L.lash){const e=U.length-1;for(const[n,l]of(L.lash<1?[[3,.012]]:[[1,.014],[6,.013]])){const[X,Y]=U[Math.max(0,e-n)];line(.0060,INK,()=>{c.moveTo(X,Y);c.lineTo(X+d*l,Y+l*.62)})}}
  }else if(s.eye==='joy')line(.0110,INK,()=>{c.moveTo(x-.045,-.018);c.quadraticCurveTo(x,.050,x+.045,-.018)});
  else line(.0100,INK,()=>{c.moveTo(x-.044,-.012);c.quadraticCurveTo(x,-.040,x+.044,-.012)});
  // 눈썹
  {const up=s.brow==='up'?.010:s.brow==='joy'?.006:0,tilt=s.brow==='worry'?.015:s.brow==='up'?0:-.002,y=.093+up-(E&&!E.fix?E.up*.012:0);line(L.beard?.0150:L.lash?.0085:.0115,L.brow,()=>{c.moveTo(x-d*.034,y+tilt-.002);c.quadraticCurveTo(x,y+.013,x+d*.034,y-tilt-.004)})}
  if(L.old)line(.0040,'rgba(140,80,50,.5)',()=>{c.moveTo(x+d*.050,-.016);c.lineTo(x+d*.064,-.022);c.moveTo(x+d*.051,-.005);c.lineTo(x+d*.067,-.004)});
 }
 // 입
 const m=s.mouth,y=L.my,lip='#8c3b30',open=(w,h,flat)=>{c.save();c.beginPath();c.moveTo(-w,y+.010);c.quadraticCurveTo(0,y+.010-flat,w,y+.010);c.bezierCurveTo(w*.92,y-h*1.05,-w*.92,y-h*1.05,-w,y+.010);c.closePath();c.fillStyle='#8a2f33';c.fill();c.clip();el(0,y-h*.80,w*.66,h*.42,'#ee8583');c.restore();line(.0050,lip,()=>{c.moveTo(-w,y+.010);c.quadraticCurveTo(0,y+.010-flat,w,y+.010);c.bezierCurveTo(w*.92,y-h*1.05,-w*.92,y-h*1.05,-w,y+.010);c.closePath()})};
 if(m==='a')open(.034,.050,.006);else if(m==='i')open(.040,.027,.010);else if(m==='laugh')open(.050,.062,.010);
 else if(m==='o'||m==='shock'){const q=m==='o'?1:1.15;el(0,y-.006,.0175*q,.0215*q,lip);el(0,y-.006,.0135*q,.0175*q,'#8a2f33')}
 else if(m==='worry')line(.0085,lip,()=>{c.moveTo(-.027,y-.006);c.quadraticCurveTo(0,y+.012,.027,y-.006)});
 else line(.0085,lip,()=>{c.moveTo(-.040,y+.010);c.quadraticCurveTo(0,y-.022,.040,y+.010)});
 // 콧수염도 그림으로: 입과 겹치지 않게 입 위에 얹는다
 if(L.beard)for(const d of[-1,1]){const t=y+.030+(m==='laugh'||m==='rest'?.002:0);c.beginPath();c.moveTo(0,t+.010);c.bezierCurveTo(d*.022,t+.026,d*.056,t+.016,d*.080,t+.004);c.bezierCurveTo(d*.060,t-.010,d*.022,t-.016,0,t-.004);c.closePath();c.fillStyle=L.brow;c.fill()}
}

// ---- 한 모형에서 한 번만: 입체 눈·눈썹·입·손을 뺀 면 목록, 얼굴 곡면, 빛깔
const FACE={};
function prepare(T,a,src,l0){
 if(FACE[a.model])return FACE[a.model];
 const P=src.attributes.position,S=src.attributes.skinIndex,C=src.attributes.tint,G=src.attributes.gi,I=src.index.array,J=a.J,hs=(J[10][1]-J[9][1])/.075,ey=J[9][1],my=J[11][1],cx=J[2][0],n=P.count;
 const b=i=>S.getX(i),kind=i=>Math.round(C.array[4*i+3]/36),col=i=>[C.array[4*i],C.array[4*i+1],C.array[4*i+2]];
 // 눈 자리(가운데에서 떨어진 거리)와 앞면
 let e0=9,e1=-9,ez=-9;for(let i=0;i<n;i++)if(b(i)===9){const x=Math.abs(P.getX(i)-cx);e0=Math.min(e0,x);e1=Math.max(e1,x);ez=Math.max(ez,P.getZ(i))}
 // 살빛: 두 눈 사이 앞면에서 가장 앞에 있는 점
 let sk=null,best=-9;for(let i=0;i<n;i++)if(b(i)===2&&kind(i)===0&&Math.abs(P.getX(i)-cx)<.03*hs&&Math.abs(P.getY(i)-ey)<.03*hs&&P.getZ(i)>best){best=P.getZ(i);sk=col(i)}
 const near=(i,t=26)=>{const c=col(i);return Math.abs(c[0]-sk[0])+Math.abs(c[1]-sk[1])+Math.abs(c[2]-sk[2])<t},skin=i=>{const c=col(i);if(near(i))return true;/* 볼의 붉은 기 */const f=(sk[1]-c[1])/Math.max(1,sk[1]-120);return f>0&&f<.75&&Math.abs(c[0]-sk[0])<16&&c[2]<sk[2]+4&&c[1]>c[2]-6};
 // 코·콧수염 조각: 머리뼈에 붙은 매끈한 조각
 const par=new Int32Array(n).map((_,i)=>i),root=i=>{while(par[i]!==i)i=par[i]=par[par[i]];return i},[s0,n0]=l0[0];
 const plain=i=>b(i)===2&&kind(i)===1&&P.getZ(i)>ez-.09*hs&&P.getY(i)<ey+.03*hs&&P.getY(i)>my-.05*hs;
 for(let t=s0;t<s0+n0;t+=3)if(plain(I[t]))for(const j of[1,2])par[root(I[t+j])]=root(I[t]);
 const part={};for(let i=0;i<n;i++)if(plain(i)){const r=root(i),q=part[r]||(part[r]={x0:9,x1:-9,v:[]});q.x0=Math.min(q.x0,P.getX(i)-cx);q.x1=Math.max(q.x1,P.getX(i)-cx);q.v.push(i)}
 const drop=new Uint8Array(n);let beard=false,pos=P;
 for(const q of Object.values(part))if(q.x0<-.012&&q.x1>.012&&q.x1<.075*hs&&q.x0>-.075*hs)q.nose=true;
 for(const q of Object.values(part)){if(q.nose){pos=pos===P?P.clone():pos;let y=0,z=0;for(const i of q.v){y+=P.getY(i);z+=P.getZ(i)}y/=q.v.length;z/=q.v.length;const w=(q.x1-q.x0)/2/hs,f=Math.min(1,.0255/w);
   for(const i of q.v){pos.setXYZ(i,cx+(P.getX(i)-cx)*f,y-.010*hs+(P.getY(i)-y)*f*.92,z+(P.getZ(i)-z)*f-.003*hs)}}
  else if(q.x1-q.x0>.05*hs&&Math.max(q.x1,-q.x0)<.165*hs&&q.v.reduce((s,i)=>s+P.getY(i),0)/q.v.length>my+.01*hs){beard=true;for(const i of q.v)drop[i]=1}}
 for(let i=0;i<n;i++)if(b(i)>=9&&b(i)<=11)drop[i]=1;
 // 팔: 소매와 한 덩어리인 옛 손을 소매 끝 고리 안쪽으로 모아 닫고, 팔꿈치 고리 위로 번진 흰빛은 소매 빛깔로 덮는다
 const tint=C.clone(),up=new Int32Array(n).map((_,i)=>i),top=i=>{while(up[i]!==i)i=up[i]=up[up[i]];return i},old={4:[],6:[]},arm=new Set();
 for(let t=0;t<I.length;t+=3)if(b(I[t])>=3&&b(I[t])<=6){up[top(I[t])]=top(I[t+1]);up[top(I[t+2])]=top(I[t+1])}
 for(let i=0;i<n;i++)if((b(i)===4||b(i)===6)&&kind(i)===0&&near(i,34)&&P.getY(i)<J[b(i)][1]-.19){arm.add(top(i));old[b(i)].push(i)}
 pos=pos===P?P.clone():pos;for(const[q,o]of[[4,3],[6,5]]){const ely=J[q][1],cnt={},cn2={};let x=0,z=0,m=0;
  for(let i=0;i<n;i++)if(arm.has(top(i))){const y=P.getY(i)-ely;if(b(i)===o){const k=col(i).join();cnt[k]=(cnt[k]||0)+1}else if(b(i)===q&&y<-.07&&y>-.14){const k=col(i).join();cn2[k]=(cn2[k]||0)+1}else if(b(i)===q&&Math.abs(y+.156)<.012){x+=P.getX(i);z+=P.getZ(i);m++}}
  const most=o=>Object.keys(o).sort((a,b)=>o[b]-o[a])[0]?.split(',').map(Number),c=most(cnt),c2=most(cn2);x/=m||1;z/=m||1;
  // 팔꿈치 고리는 기울어 있으므로 방향마다 고리 높이를 재어 소매 빛깔의 경계로 쓴다
  const ring=[];for(let i=0;i<n;i++)if((b(i)===q||b(i)===o)&&!arm.has(top(i))&&P.getY(i)-ely>-.1&&P.getY(i)-ely<.03)ring.push(i);
  const edge=i=>{if(!ring.length)return -.038;const w=ring.map(k=>[(P.getX(k)-P.getX(i))**2+(P.getZ(k)-P.getZ(i))**2,P.getY(k)-ely]).sort((x,y)=>x[0]-y[0]).slice(0,10).map(k=>k[1]);return(Math.min(...w)+Math.max(...w))/2};
  for(let i=0;i<n;i++)if(arm.has(top(i))){const y=P.getY(i)-ely;if(c&&kind(i)===0&&y<.06&&(y>.03||y>-.1&&y>edge(i)))for(let k=0;k<3;k++)tint.array[4*i+k]=c[k];else if(c2&&kind(i)===0&&y<.03&&y>-.160)for(let k=0;k<3;k++)tint.array[4*i+k]=c2[k];else if(m&&b(i)===q&&y<-.160){drop[i]=1;const X=P.getX(i)-x,Z=P.getZ(i)-z,f=Math.min(.86,.036/Math.max(.001,Math.hypot(X,Z)));pos.setXYZ(i,x+X*f,ely-.160,z+Z*f)}}}
 const I2=[],lod=[];for(const[s,c]of l0){const w=I2.length;for(let t=s;t<s+c;t+=3){const x=drop[I[t]],y=drop[I[t+1]],z=drop[I[t+2]];if(x&&y&&z)continue;I2.push(I[t],I[t+1],I[t+2])}lod.push([w,I2.length-w])}
 const g=new T.BufferGeometry();for(const[k,v]of Object.entries(src.attributes))g.setAttribute(k,k==='position'?pos:k==='tint'?tint:v);g.setIndex(new T.BufferAttribute(n>65535?new Uint32Array(I2):new Uint16Array(I2),1));g.lod=lod;
 // 얼굴 곡면의 높이. 이마 쪽은 살갗만, 입 아래는 턱수염도 앞면으로 본다
 const NX=61,NY=47,h=new Float32Array(NX*NY).fill(-9),st=2*X*hs/(NX-1),sy=(UP+DN)*hs/(NY-1),x0=cx-X*hs,y0=ey-DN*hs;
 for(let t=s0;t<s0+n0;t+=3){const q=[I[t],I[t+1],I[t+2]];if(q.some(i=>b(i)!==2||kind(i)!==0||P.getZ(i)<J[2][2]))continue;const cyy=(P.getY(q[0])+P.getY(q[1])+P.getY(q[2]))/3;if(!q.every(skin)&&!(cyy<my+.03*hs&&Math.abs(P.getX(q[0])-cx)<.10*hs))continue;
  const v=q.map(i=>[(P.getX(i)-x0)/st,(P.getY(i)-y0)/sy,P.getZ(i)]),d=(v[1][0]-v[0][0])*(v[2][1]-v[0][1])-(v[2][0]-v[0][0])*(v[1][1]-v[0][1]);if(Math.abs(d)<1e-9)continue;
  for(let y=Math.max(0,Math.ceil(Math.min(v[0][1],v[1][1],v[2][1])));y<=Math.min(NY-1,Math.max(v[0][1],v[1][1],v[2][1]));y++)for(let x=Math.max(0,Math.ceil(Math.min(v[0][0],v[1][0],v[2][0])));x<=Math.min(NX-1,Math.max(v[0][0],v[1][0],v[2][0]));x++){
   const B=((x-v[0][0])*(v[2][1]-v[0][1])-(v[2][0]-v[0][0])*(y-v[0][1]))/d,D=((v[1][0]-v[0][0])*(y-v[0][1])-(x-v[0][0])*(v[1][1]-v[0][1]))/d;if(B<-1e-4||D<-1e-4||B+D>1.0001)continue;const z=v[0][2]+B*(v[1][2]-v[0][2])+D*(v[2][2]-v[0][2]),k=y*NX+x;if(z>h[k])h[k]=z}}
 const has=h.map(v=>v>-8?1:0);for(let k=0;k<h.length;k++)if(!has[k]){let z=0,w=9e9;for(let m=0;m<h.length;m++)if(has[m]){const e=(m%NX-k%NX)**2+((m/NX|0)-(k/NX|0))**2;if(e<w){w=e;z=h[m]}}h[k]=z}
 // 눈·입이 놓이는 자리는 주근깨 같은 작은 조각이 있어도 비우지 않는다
 for(let y=0;y<NY;y++)for(let x=0;x<NX;x++)if(Math.abs(x0+x*st-cx)<e1+.024*hs&&y0+y*sy>my-.03*hs&&y0+y*sy<ey+.056*hs)has[y*NX+x]=1;
 for(let r=0;r<2;r++){const q=h.slice();for(let y=1;y<NY-1;y++)for(let x=1;x<NX-1;x++){const k=y*NX+x;h[k]=(q[k]*4+q[k-1]+q[k+1]+q[k-NX]+q[k+NX])/8}}
 const FP=[],FN=[],UV=[],FI=[],gi=[0,0,0,0];let m=0;for(let i=0;i<n;i++)if(b(i)===2&&kind(i)===0&&near(i)&&P.getZ(i)>ez-.07*hs&&Math.abs(P.getY(i)-ey)<.11*hs){m++;for(let k=0;k<4;k++)gi[k]+=G.array[4*i+k]}for(let k=0;k<4;k++)gi[k]=m?gi[k]/m:200;
 // 옛 입체 눈·입 밑에 구워져 있던 그늘 자국을 둘레 살갗의 밝기로 지운다
 {const G2=G.clone(),ex=(e0+e1)/2;for(const[X,Y,w,v]of[[cx-ex,ey,.062,.074],[cx+ex,ey,.062,.074],[cx,my,.060,.036]]){const In=[],Out=[];
  for(let i=0;i<n;i++)if(b(i)===2&&kind(i)===0&&P.getZ(i)>J[2][2]&&skin(i)){const r=Math.hypot((P.getX(i)-X)/(w*hs),(P.getY(i)-Y)/(v*hs));if(r<1.25)In.push([i,r]);if(r>1&&r<1.7)Out.push(i)}
  if(Out.length>5)for(const[i,r]of In){const f=Math.min(1,(1.25-r)/.35);let W=0;const c=[0,0,0,0];for(const j of Out){const d=1/((P.getX(j)-P.getX(i))**2+(P.getY(j)-P.getY(i))**2+1e-5);W+=d;for(let k=0;k<4;k++)c[k]+=d*G.array[4*j+k]}for(let k=0;k<4;k++)G2.array[4*i+k]=G2.array[4*i+k]*(1-f)+c[k]/W*f}}
  g.setAttribute('gi',G2)}
 const at=(x,y)=>h[Math.max(0,Math.min(NY-1,y))*NX+Math.max(0,Math.min(NX-1,x))];
 for(let y=0;y<NY;y++)for(let x=0;x<NX;x++){const u=-(at(x+1,y)-at(x-1,y))/(2*st),v=-(at(x,y+1)-at(x,y-1))/(2*sy),l=Math.hypot(u,v,1);FP.push(x0+x*st-J[2][0]+u/l*.0022,y0+y*sy-J[2][1]+v/l*.0022,at(x,y)-J[2][2]+.0022/l);FN.push(u/l,v/l,1/l);UV.push(x/(NX-1),y/(NY-1));if(x<NX-1&&y<NY-1&&(has[y*NX+x]||has[y*NX+x+1]||has[(y+1)*NX+x]||has[(y+1)*NX+x+1])){const k=y*NX+x;FI.push(k,k+1,k+NX,k+1,k+NX+1,k+NX)}}
 // 기본 바탕에서 쓰는 속성(빛깔 0.79 = 흰색, 매끈한 조각)
 const N=NX*NY,face=attrs(T,FP,FN,FI,[202,202,202,36],gi);face.setAttribute('uv1',new T.Float32BufferAttribute(UV,2));
 // 손의 빛깔과 밝기
 const hand={};for(const q of[4,6]){const l=[0,0,0,0];const v=old[q];for(let k=0;k<4;k++){const w=v.map(i=>G.array[4*i+k]).sort((x,y)=>x-y);l[k]=w.length?Math.max(w[w.length*.8|0],gi[k]*.6):gi[k]}hand[q]={tint:[...sk,0],gi:l}}
 // 도구를 쥔 손: 손 가까이에 다른 재질의 조각이 있으면 잡기, 세워 든 긴 도구면 손을 세운다
 const tool={};for(const q of[4,6]){const y=J[q][1]-.215,z=J[q][2]+.063,x=J[q][0]+(q===6?.018:-.018);let up=-9,fw=-9,m=0;for(let i=0;i<n;i++)if(b(i)===q&&kind(i)!==0&&P.getY(i)<J[q][1]-.10||b(i)===q&&kind(i)!==0&&P.getY(i)>J[q][1]+.2){m++;up=Math.max(up,P.getY(i)-y);fw=Math.max(fw,P.getZ(i)-z)}tool[q]={m,up,fw}}
 const hc=(()=>{const v=[];for(let i=0;i<n;i++)if(b(i)===10)v.push(i);const c=v.length?col(v[v.length>>1]):[80,50,40];return'#'+new T.Color(...c.map(q=>(q/255)**2*1.6)).getHexString()})();
 return FACE[a.model]={g,lod,face,hand,tool,hc,L:{ex:(e0+e1)/2/hs,my:(my-ey)/hs-(beard?.004:0),beard,brow:hc},hs,noses:Object.values(part).filter(q=>q.nose).length,tri:[n0/3,lod[0][1]/3]};
}
function attrs(T,p,n,i,tint,gi){const N=p.length/3,g=new T.BufferGeometry(),t=new Uint8Array(N*4),l=new Uint8Array(N*4);for(let k=0;k<N;k++){t.set(tint,4*k);l.set(gi,4*k)}g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setAttribute('tint',new T.BufferAttribute(t,4,true));g.setAttribute('gi',new T.BufferAttribute(l,4,true));g.setAttribute('uv',new T.BufferAttribute(new Float32Array(N*2),2));g.setIndex(i);return g}

export function wear(E,a,HANDS){
 const{T,newMat}=E,body=a.root.children.find(c=>c.isSkinnedMesh);if(!body||!a.human)return null;
 const src=body.geometry,old={geo:src,rig:a.faceRig,speak:a.speak,r:body.onBeforeRender,s:body.onBeforeShadow,add:a.b[2].children.filter(c=>c.isMesh)};
 const l0=body.__lod||(body.__lod=lods(src,body));const F=prepare(T,a,src,l0),z=F.lod.length-1;
 const o=LOOK[a.model]||{},L={iris:'#6b4526',...F.L,...o};[L.lid,L.tilt]=LID[a.model]||[.15,.002];L.light='#'+new T.Color(L.iris).lerp(new T.Color('#ffd98a'),.38).getHexString();
 const cv=document.createElement('canvas');cv.width=W;cv.height=HH;const cx=cv.getContext('2d'),tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;tex.channel=1;tex.anisotropy=4;
 const fm=newMat('person');fm.map=tex;fm.transparent=true;fm.depthWrite=false;fm.polygonOffset=true;fm.polygonOffsetFactor=-2;fm.polygonOffsetUnits=-2;const face=new T.Mesh(F.face,fm);face.receiveShadow=true;face.frustumCulled=false;a.b[2].add(face);
 const hm=newMat('person'),H={};fm.userData.L.value=hm.userData.L.value=a.mats[0]?.userData.L.value??1;a.mats.push(fm,hm);
 for(const q of[4,6])for(const k of['fist','point','grip']){const d=HANDS[k+(q===6?'L':'R')],key=q+k,g=F[key]||(F[key]=attrs(T,d.p,d.n,d.i,F.hand[q].tint,F.hand[q].gi)),m=new T.Mesh(g,hm);m.castShadow=m.receiveShadow=true;m.visible=false;a.b[q].add(m);H[key]=m}
 const show=(q,k)=>{for(const n of['fist','point','grip'])H[q+n].visible=n===k};
 const s={eye:'open',brow:'rest',mouth:'rest',look:0};let last='',cues=[],index=0,duration=0,forced=null,glance=2,held={},up=0,rest='open',ease=1+Math.random()*4;
 const paint=()=>{const k=s.eye+s.brow+s.mouth+s.look;if(k===last)return;last=k;draw(cx,L,s);tex.needsUpdate=true};paint();
 for(const q of[4,6])held[q]=F.tool[q].m>60;   // 소매 끝 고리만 있으면 51~52점, 도구를 들면 88점부터
 const rig={L,F,s,eye:null,pose(k){forced=k},hand:null,step(dt,blink){
  const time=duration-a.talk;while(index<cues.length&&time>=cues[index].end)index++;
  const talk=a.talk>0,m=a.mood,cheer=a.act==='cheer';
  if((glance-=dt)<0){glance=s.look?1.5+Math.random()*4:.6+Math.random()*.7;s.look=s.look||talk?0:Math.random()<.5?-1:1}
  s.mouth=forced?({closed:'rest',smile:'laugh'})[forced]||forced:talk?cues[index]?.key||'rest':m==='happy'||cheer?'laugh':m==='surprise'?'shock':m==='worry'?'worry':'rest';
  // 가만히 있을 때와 말할 때 몇 초마다 눈의 힘을 바꾼다: 기본 → 힘 뺀 눈·눈웃음·(가끔) 졸린 눈 → 기본
  if((ease-=dt)<0){const r=Math.random();rest=rest!=='open'?'open':talk?(r<.7?'smile':'half'):r<.45?'half':r<.88?'smile':'doze';ease=rest==='open'?2.5+Math.random()*3.5:1.6+Math.random()*2.2}
  if(talk&&rest==='doze')rest='open';
  s.eye=rig.eye||(blink<.5?'shut':(m==='happy'||cheer)&&!talk?'joy':m==='surprise'?'wide':m==='worry'?'sad':rest);s.brow=m==='worry'?'worry':m==='surprise'?'up':m==='happy'||cheer?'joy':'rest';
  face.visible=a.lod<3;paint();
  // 말하는 동안 가끔 왼팔을 들어 검지를 세운다(뼈대 각도만 바꿈)
  const tip=talk&&!held[6]&&!a.moving&&!a.busy&&Math.sin((duration-a.talk)*1.5-.4)>.25;up+=((tip?1:0)-up)*Math.min(1,dt*7);if(up>.01){const A=a.b[5].rotation,B=a.b[6].rotation,k=up;A.x+=(-.75-A.x)*k;A.z+=(.22-A.z)*k;B.x+=(-1.95-B.x)*k}
  for(const q of[4,6])show(q,rig.hand||(held[q]?'grip':a.act==='call'&&q===4||q===6&&up>.45?'point':'fist'));
 }};
 const on=v=>{body.geometry=v?F.g:old.geo;old.add.forEach(c=>c.visible=!v);a.faceRig=v?rig:old.rig;face.visible=v;for(const m of Object.values(H))m.visible=false;
  a.speak=v?t=>{old.speak?.(t);cues=script(t);index=0;duration=a.talk=cues.at(-1).end}:old.speak;
  body.onBeforeRender=v?()=>F.g.setDrawRange(...F.lod[Math.min(z,a.lod)]):old.r;body.onBeforeShadow=v?()=>F.g.setDrawRange(...F.lod[Math.min(z,a.lod+1)]):old.s;if(v){last='';rig.step(0,1)}};
 on(true);return a.flat={on,rig,F,reset(){up=0}};
}
// 게임이 쓰는 세 단계 면 목록의 범위: 그리기 직전 함수를 불러 알아낸다
function lods(g,body){const L=[],keep={...g.drawRange},a=body.__a;for(let i=0;i<3;i++){const v=a.lod;a.lod=i;body.onBeforeRender();a.lod=v;L.push([g.drawRange.start,g.drawRange.count])}g.setDrawRange(keep.start,keep.count);return L}
export function use(E,list,HANDS){const D=[];for(const a of list){if(!a.human||a.flat)continue;const b=a.root.children.find(c=>c.isSkinnedMesh);b.__a=a;try{wear(E,a,HANDS);D.push(a.model)}catch(e){console.error('flat',a.model,e)}}return D}
