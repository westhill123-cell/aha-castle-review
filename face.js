// 사람들의 얼굴과 손: 눈·눈썹·입은 그림으로 그려 얼굴 곡면에 붙이고, 손은 주먹·가리키기·잡기 세 가지를 쓴다.
// 말할 때는 문장의 뜻(feel)에 따라 표정이 바뀌고, 글자마다 입 모양이 바뀐다
import {T,cam,newMat,Qname} from './engine.js';
const HANDS=await(async()=>{for(let i=0;;i++)try{const r=await fetch('hands.json');if(!r.ok)throw Error(r.status);return await r.json()}catch(e){if(i>2)throw e;await new Promise(r=>setTimeout(r,400*(i+1)))}})();

// ---- 말: 글자 → 입 모양, 문장 → 기분
const vowels='ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ',SHAPE='aeaeeeeeoaeoouueuuiii';
const syllable=c=>{const n=c.codePointAt(0)-0xac00;return n>=0&&n<11172?SHAPE[Math.floor(n/28)%21]:'aeiou'.includes(c.toLowerCase())?c.toLowerCase():'e'};
const WOW=/앗|어머|아이[코쿠고]|잠깐!|멈춰|깜짝|뺏기|한 번에 맞히|^응\?|^오,|이야,|세 발에|놓칠 뻔/,HUSH=/쉿|살살 걷/,LAUGH=/하하|허허|브라보|춤을|자랑|타고났|재미있|만세|비켜|통, 통|탄생|손님이다/,WINK=/비밀|몰래|언젠가|약속했|봐주지|문제 낼게|꿈 이야기|심심했|물감 친구|바로 나|알아봤어/,
 WORRY=/위험|무거워|모자라|침침|숨어 버|탔네|무너졌|못 구|꼬르륵|고민|얼 수|없네요|없으면|재투성이|재가 다|졸린|큰일|안 보여|귀해서|꿈쩍/,
 JOY=/반가|잘 왔|어서 [와오]|안녕|좋아|훌륭|멋[져지]|해냈|맞아|맞았|맞혔|고마|잘 새겼|잘 구웠|곱게|완성|왔군|다 함께|바삭|폭신|예쁜|빛나|최고|대단|딱 맞|냄새 난다|펄럭|괜찮|따뜻|직접 해 봐|봤어|튼튼|내가 쌓은|솜씨|알겠|나지요|구웠군|부지런한/,
 THINK=/옛|반대라네|년쯤|까닭|덕분|오래|훗날|이야기|몰라|드물던|귀하|겨울|비싸|원래|이름은|어두워/;
export const feel=s=>HUSH.test(s)?'hush':LAUGH.test(s)?'laugh':WOW.test(s)?'wow':WORRY.test(s)?'worry':/\?/.test(s)?'ask':WINK.test(s)?'wink':JOY.test(s)?'joy':THINK.test(s)?'think':/!/.test(s)?'joy':'calm';
// 한 줄을 입 모양(cues)과 표정(segs)의 시간표로 바꾼다. <em> 글자에서는 고개를 끄덕인다
const VARY=['calm','firm','smile','soft'];
export function script(html,slow=1){
 const cues=[],segs=[],nods=[];let end=0,em=false,buf='',t0=0,n=html.length;const add=(key,l)=>{end+=l*slow;cues.push({key,end})};
 const seg=(t,e)=>{const p=segs.at(-1);if(p&&t-p.t<.25)p.e=e;else if(p?.e!==e)segs.push({t,e})};
 const close=()=>{const s=buf.trim(),d=end-t0;buf='';if(!s){t0=end;return}
  let e=feel(s),t=t0;const c=s.search(/[,!]/),h=s.slice(0,c+1);   // "앗, …"처럼 앞머리 감탄사는 따로 표정을 준다
  if(c>0&&c<7&&c<s.length-3){const a=feel(h),r=feel(s.slice(c+1)),k=['wow','hush','laugh'].includes(a)?a:JOY.test(h)?'joy':'';if(k&&k!==r){seg(t,k);t+=Math.min(d*.45,Math.max(.6,(c+1)*.137*slow+.24));e=r}}
  const D=t0+d-t,vary=(a,b)=>{for(let x=a;x<b-.5;x+=1.7)seg(x,VARY[n++%4])};
  if(e==='calm')vary(t,t+D);
  else if(e==='ask'){if(D>2.2){vary(t,t+D-1.4);seg(t+D-1.4,e)}else seg(t,e)}   // 묻는 표정은 물음표 쪽에서
  else{seg(t,e);if(D>2.8){vary(t+1.6,t+D-.9);seg(t+D-.9,/\?$/.test(s)?'ask':e)}}
  t0=end};
 for(const w of String(html).normalize().match(/<[^>]*>|[^<]/gu)||[]){
  if(w[0]==='<'&&w.length>1){if(w==='<em>'){em=true;nods.push(end)}else if(w==='</em>')em=false;continue}
  if(/[.!?…。！？\n]/u.test(w)){buf+=w;add('rest',.26);close();continue}
  buf+=w;if(/[,:;，：]/u.test(w))add('rest',.24);else if(/\s/u.test(w))add('rest',.055);
  else if(/[\p{L}\p{N}]/u.test(w)){const k=w.codePointAt(0)-0xac00;if(k>=0&&k<11172&&[6,7,8,17].includes(Math.floor(k/588)))add('m',.05);add(syllable(w),em?.155:.137)}}
 close();add('rest',.18);return{cues,segs,nods,last:segs.at(-1)?.e||'calm'}}

// 사람마다 다른 눈빛·속눈썹·주근깨·주름. 없는 이름은 기본값
const LOOK={tom:{iris:'#8a5a2c',freckle:1},kid:{iris:'#6b4526'},anna:{iris:'#4f86b8',lash:1,freckle:1},rose:{iris:'#4f8a5c',lash:1},martha:{iris:'#7a4f2c',lash:1},lady:{iris:'#4a78b4',lash:1},weaver:{iris:'#6a4426',lash:1},scribe:{iris:'#5a3d26',lash:.5},
 knight:{iris:'#4d7fae'},guard:{iris:'#5d7f58'},smith:{iris:'#7a5a34'},carp:{iris:'#6f8f4a'},engin:{iris:'#54809a'},minstrel:{iris:'#7c68a8',lash:.5},hugo:{iris:'#5f86a0',old:1},mason:{iris:'#6a4a2a'},walker:{iris:'#5a3a22'},porter:{iris:'#6f7f3e'},archer:{iris:'#5c8a4c'}};
const X=.21,UP=.135,DN=.185,W=Qname==='high'?512:384,HH=Math.round(W*(UP+DN)/(2*X));   // 얼굴 그림의 크기(머리 크기를 1로 본 길이)와 칸 수
const INK='#3b251b';
// 사람마다 다른 눈꺼풀 높이(lid)와 눈꼬리(tilt: + 처짐, - 올라감)
const LID={hugo:[.22,.006],mason:[.20,.003],smith:[.17,-.002],martha:[.15,.006],scribe:[.23,.003],minstrel:[.17,.005],walker:[.16,.003],guard:[.18,-.001],knight:[.15,-.003],porter:[.20,.006],engin:[.18,0],carp:[.14,.002],weaver:[.15,.004],lady:[.15,-.002],rose:[.16,.003],anna:[.15,.003],archer:[.17,-.002],tom:[.14,.002],kid:[.13,.002]};

// ---- 표정표. 눈: up 윗눈꺼풀, low 아랫눈꺼풀, tilt 눈꼬리, big 크기, iris 눈동자, lk 사람마다 다른 눈꺼풀을 얼마나 더할지, joy 활짝 웃는 눈, cl·cr 감음, lx·ly 눈길
// 눈썹: bu 올림, ba 한쪽만 올림, bt 안쪽 올림(걱정). 고개: hx 숙임, hz 갸웃. m: 말이 끝난 뒤의 입
const BASE={up:0,low:0,tilt:0,big:1,iris:1,lk:1,joy:0,cl:0,cr:0,lx:0,ly:0,bu:0,ba:0,bt:-.002,hx:0,hz:0,sq:0,red:0};
export const EXPR={calm:{},soft:{up:.16,low:.04,tilt:.002,bu:-.002},doze:{up:.23,low:.08,tilt:.003,bu:-.003},smile:{up:.05,low:.27,bu:.004},
 firm:{up:.04,low:.09,bu:.002,bt:-.007,hx:.03},joy:{joy:1,bu:.008,hx:-.02,hz:.03,m:'grin'},laugh:{joy:1,bu:.013,hx:-.09,m:'laugh'},
 ask:{big:1.03,lk:.5,ly:.35,bu:.009,ba:.011,hx:-.02,hz:.10,m:'soft'},wow:{big:1.06,iris:.88,lk:0,bu:.017,bt:.001,hx:-.07,m:'shock'},
 worry:{up:.08,low:.03,tilt:.007,bu:.004,bt:.016,hx:.05,hz:-.07,m:'worry'},think:{up:.10,low:.05,lx:1,ly:1,bu:.004,ba:-.010,hx:-.05,hz:-.06,m:'hmm'},
 wink:{low:.24,cl:1,bu:.007,ba:.010,hz:.09,m:'grin'},hush:{up:.13,low:.14,bu:.009,hx:.08,m:'u'},
 // 힘쓰는 얼굴: strain 온 힘(꼭 감은 > < 눈, 악문 이), effort 힘주기, puff 휴 하고 숨 고르기. sq 눈을 꼭 감음, red 달아오른 볼
 strain:{sq:1,red:1,bu:-.010,bt:-.014,hx:.06,m:'teeth'},effort:{up:.10,low:.26,lk:.5,red:.6,bu:-.010,bt:-.016,hx:.05,m:'teeth'},puff:{up:.16,low:.05,tilt:.006,red:.8,bu:.008,bt:.015,hx:.05,m:'o'}};
// 입: [반너비, 벌림, 윗입술 가운데가 처지는 정도, 입꼬리 높이, 동그란 입, 옆으로 치우침]
export const LIPS={rest:[.040,0,.032,.010,0,0],soft:[.034,0,.024,.008,0,0],grin:[.047,.030,.020,.016,0,0],laugh:[.050,.062,.010,.010,0,0],worry:[.027,0,-.018,-.006,0,0],hmm:[.024,0,.006,.001,0,.010],shock:[.0205,.025,0,0,1,0],
 m:[.030,0,.012,.005,0,0],a:[.034,.052,.006,.010,0,0],e:[.038,.036,.009,.010,0,0],i:[.041,.023,.011,.011,0,0],o:[.0180,.0225,0,0,1,0],u:[.0130,.0145,0,0,1,0],teeth:[.047,.0195,0,0,2,0]};
// 말하는 입은 기분에 따라 더 크게·작게, 입꼬리를 올리거나 내린다: [너비, 벌림, 입꼬리]
const TONE={joy:[1.14,1.08,.005],laugh:[1.2,1.2,.006],smile:[1.08,1,.003],wink:[1.1,1,.005],wow:[1,1.22,0],worry:[.84,.82,-.010],hush:[.74,.55,0],think:[.88,.84,0],soft:[.95,.9,0]};

// ---- 표정 그리기: 눈 사이 한가운데가 (0,0), 위가 +
export function draw(c,L,v,q){
 const k=W/(2*X);c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,W,HH);c.setTransform(k,0,0,-k,W/2,UP*k);c.lineCap=c.lineJoin='round';
 const el=(x,y,a,b,f)=>{c.beginPath();c.ellipse(x,y,a,b,0,0,7);c.fillStyle=f;c.fill()},line=(w,col,f)=>{c.beginPath();f();c.lineWidth=w;c.strokeStyle=col;c.stroke()};
 for(const d of[-1,1]){const x=d*L.ex,shut=d<0?v.cl:v.cr;
  if(L.freckle)for(const[a,b]of[[.104,-.070],[.122,-.079],[.090,-.083]])el(d*a,b,.0036,.0033,'rgba(168,92,52,.6)');
  if(v.red>.02)el(d*.112,-.060,.031,.021,`rgba(222,82,56,${.36*v.red})`);
  if(v.sq>.5)line(.0165,INK,()=>{c.moveTo(x+d*.044,.034);c.lineTo(x-d*.034,-.004);c.lineTo(x+d*.044,-.042)});
  else if(shut>.72)line(.0100,INK,()=>{c.moveTo(x-.044,-.012);c.quadraticCurveTo(x,-.040,x+.044,-.012)});
  else if(v.joy>.62)line(.0110,INK,()=>{const h=.050*(v.joy-.2)/.8;c.moveTo(x-.045,-.018);c.quadraticCurveTo(x,h,x+.045,-.018)});
  else{
   // 눈: 큰 타원을 윗눈꺼풀과 아랫눈꺼풀로 가린다
   const a=.0470,b=.0590*v.big,u0=Math.max(0,v.up+L.lid*v.lk),up=u0+(1-u0)*shut,low=v.low+(.46-v.low)*v.joy,tilt=L.tilt*v.lk+v.tilt,round=t=>Math.sqrt(Math.max(0,1-t*t)),top=t=>b*(1-1.9*up)*round(t)**.86-tilt*t,bot=t=>-b*(1-1.7*low)*round(t)-tilt*t;
   const U=[],D=[];for(let i=0;i<=40;i++){const t=-1+i/20,u=top(t),w=bot(t);if(u>=w-1e-6){U.push([x+d*a*t,u]);D.push([x+d*a*t,w])}}
   if(U.length>3){const path=(P,go=1)=>P.forEach((p,i)=>i||!go?c.lineTo(...p):c.moveTo(...p));
    c.save();c.beginPath();path(U);path(D.slice().reverse(),0);c.closePath();c.fillStyle='#fffaf2';c.fill();c.clip();
    const m=top(0),ix=x+v.lx*.0065-d*.003,iy=-.003-Math.min(up,.4)*.010+v.ly*.0065,r=v.iris,g=c.createLinearGradient(0,iy+.045,0,iy-.045);g.addColorStop(.08,INK);g.addColorStop(.42,L.iris);g.addColorStop(1,L.light);
    el(ix,iy,.0375*r,.0520*r,INK);el(ix,iy-.001,.0338*r,.0482*r,g);el(ix,iy+.001,.0185*r,.0280*r,'#22130d');
    el(ix-.0110,Math.min(iy+.0220,m-.0160),.0105,.0122,'#fff');el(ix+.0125,iy-.0225,.0054,.0062,'rgba(255,255,255,.8)');
    line(.026,'rgba(70,38,24,.26)',()=>path(U));c.restore();
    line(.0036,'rgba(59,37,27,.5)',()=>path(D));line(.0100,INK,()=>path(U));
    if(up>.12&&shut<.1)line(.0034,'rgba(110,62,42,.42)',()=>path(U.slice(5,-4).map(([X,Y])=>[X,Y+.0135])));   // 쌍꺼풀 선
    if(L.lash){const e=U.length-1;for(const[n,l]of(L.lash<1?[[3,.012]]:[[1,.014],[6,.013]])){const[X,Y]=U[Math.max(0,e-n)];line(.0060,INK,()=>{c.moveTo(X,Y);c.lineTo(X+d*l,Y+l*.62)})}}}
  }
  // 눈썹
  {const y=.093+v.bu+(d>0?v.ba:-v.ba*.45)-v.up*.012;line(L.beard?.0150:L.lash?.0085:.0115,L.brow,()=>{c.moveTo(x-d*.034,y+v.bt-.002);c.quadraticCurveTo(x,y+.013,x+d*.034,y-v.bt-.004)})}
  if(L.old)line(.0040,'rgba(140,80,50,.5)',()=>{c.moveTo(x+d*.050,-.016);c.lineTo(x+d*.064,-.022);c.moveTo(x+d*.051,-.005);c.lineTo(x+d*.067,-.004)});
 }
 // 입
 const[w,h,f,co,r,x]=q,y=L.my,lip='#8c3b30';
 if(r>1.5){const B=()=>{c.moveTo(x-w,y);c.quadraticCurveTo(x-w,y+h,x-w*.6,y+h);c.lineTo(x+w*.6,y+h);c.quadraticCurveTo(x+w,y+h,x+w,y);c.quadraticCurveTo(x+w,y-h,x+w*.6,y-h);c.lineTo(x-w*.6,y-h);c.quadraticCurveTo(x-w,y-h,x-w,y);c.closePath()};c.beginPath();B();c.fillStyle='#fffaf2';c.fill();line(.0036,'rgba(59,37,27,.6)',()=>{c.moveTo(x-w,y);c.lineTo(x+w,y);for(const i of[-.5,0,.5]){c.moveTo(x+i*w,y+h);c.lineTo(x+i*w,y-h)}});line(.0070,lip,B)}
 else if(r>.5){el(x,y-.006,w,h,lip);el(x,y-.006,Math.max(.002,w-.0042),Math.max(.002,h-.0042),'#8a2f33')}
 else if(h<.008)line(.0085,lip,()=>{c.moveTo(x-w,y+co);c.quadraticCurveTo(x,y+co-f,x+w,y+co)});
 else{const P=()=>{c.moveTo(x-w,y+co);c.quadraticCurveTo(x,y+co-f,x+w,y+co);c.bezierCurveTo(x+w*.92,y-h*1.05,x-w*.92,y-h*1.05,x-w,y+co);c.closePath()};c.save();c.beginPath();P();c.fillStyle='#8a2f33';c.fill();c.clip();el(x,y-h*.80,w*.66,h*.42,'#ee8583');c.restore();line(.0050,lip,P)}
 // 콧수염도 그림으로: 입과 겹치지 않게 입 위에 얹는다
 if(L.beard)for(const d of[-1,1]){const t=y+.031+Math.max(0,co-.010);c.beginPath();c.moveTo(0,t+.010);c.bezierCurveTo(d*.022,t+.026,d*.056,t+.016,d*.080,t+.004);c.bezierCurveTo(d*.060,t-.010,d*.022,t-.016,0,t-.004);c.closePath();c.fillStyle=L.brow;c.fill()}
}

// ---- 한 모형에서 한 번만: 입체 눈·눈썹·입·손을 뺀 면 목록, 얼굴 곡면, 빛깔
const FACE={};
export function strip(model,joints,src){const a={model,J:joints},l0=src.lod;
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
  const rim=ring.map(k=>[P.getX(k),P.getZ(k),P.getY(k)-ely]);const edge=i=>{if(!ring.length)return -.038;const X=P.getX(i),Z=P.getZ(i),D=[],Y=[];for(const[x,z,y]of rim){const d=(x-X)**2+(z-Z)**2;let j=D.length;if(j>9&&d>=D[9])continue;while(j&&D[j-1]>d)j--;D.splice(j,0,d);Y.splice(j,0,y);if(D.length>10){D.pop();Y.pop()}}return(Math.min(...Y)+Math.max(...Y))/2};
  for(let i=0;i<n;i++)if(arm.has(top(i))){const y=P.getY(i)-ely;if(c&&kind(i)===0&&y<.06&&(y>.03||y>-.1&&y>edge(i)))for(let k=0;k<3;k++)tint.array[4*i+k]=c[k];else if(c2&&kind(i)===0&&y<.03&&y>-.160)for(let k=0;k<3;k++)tint.array[4*i+k]=c2[k];else if(m&&b(i)===q&&y<-.160){drop[i]=2;const X=P.getX(i)-x,Z=P.getZ(i)-z,f=Math.min(.86,.036/Math.max(.001,Math.hypot(X,Z)));pos.setXYZ(i,x+X*f,ely-.160,z+Z*f)}}}
 // 긴 머리가 뒤통수를 다 덮는 사람은 머리칼 밖으로 비치던 살갗을 안으로 살짝 넣는다
 if(a.model==='minstrel'||a.model==='lady')for(let i=0;i<n;i++)if(b(i)===2&&kind(i)===0&&near(i,60)){const f=1-.10*Math.min(1,Math.max(0,(J[2][2]-.02-P.getZ(i))/.08));if(f<1)pos.setXYZ(i,cx+(P.getX(i)-cx)*f,pos.getY(i),J[2][2]+(P.getZ(i)-J[2][2])*f)}
 const cuffs={};for(const q of[4,6]){const K={},ely=J[q][1];for(let i=0;i<n;i++)if(b(i)===q&&!arm.has(top(i)))(K[top(i)]||(K[top(i)]=[])).push(i);
  for(const v of Object.values(K)){let y0=9,y1=-9,x=0,z=0;for(const i of v){const y=P.getY(i)-ely;y0=Math.min(y0,y);y1=Math.max(y1,y);x+=P.getX(i);z+=P.getZ(i)}if(v.length<10||y0<-.20||y1>-.11)continue;x/=v.length;z/=v.length;let rx=0,rz=0,sx=0,sz=0,xy=0,zy=0,my_=0;for(const i of v)my_+=P.getY(i)/v.length;
   for(const i of v){const X=P.getX(i)-x,Z=P.getZ(i)-z,Y=P.getY(i)-my_;rx=Math.max(rx,Math.abs(X));rz=Math.max(rz,Math.abs(Z));sx+=X*X;sz+=Z*Z;xy+=X*Y;zy+=Z*Y}if(Math.min(rx,rz)<.035||Math.max(rx,rz)>.09)continue;
   for(const i of v)drop[i]=2;const l=[0,0,0,0];for(const i of v)for(let k=0;k<4;k++)l[k]+=G.array[4*i+k]/v.length;if(!cuffs[q]||v.length>cuffs[q].n)cuffs[q]={n:v.length,x:x-J[q][0],y:my_-ely,z:z-J[q][2],rx,rz,a:xy/sx,b:zy/sz,tint:[...col(v[0]),C.array[4*v[0]+3]],gi:l}}}
 const I2=[],lod=[],far=new Map(),old_=i=>{if(drop[i]!==2)return i;let k=far.get(i);if(k===undefined)far.set(i,k=n+far.size);return k};l0.forEach(([s,c],q)=>{const w=I2.length;for(let t=s;t<s+c;t+=3){const x=drop[I[t]],y=drop[I[t+1]],z=drop[I[t+2]];if(x&&y&&z&&!(q&&(x&y&z)===2))continue;q?I2.push(old_(I[t]),old_(I[t+1]),old_(I[t+2])):I2.push(I[t],I[t+1],I[t+2])}lod.push([w,I2.length-w])});const more=(v,o=v)=>{const k=v.itemSize,A=new v.array.constructor((n+far.size)*k);A.set(v.array);for(const[i,j]of far)A.set(o.array.subarray(i*k,i*k+k),j*k);return new T.BufferAttribute(A,k,v.normalized)}
 const g=new T.BufferGeometry();for(const[k,v]of Object.entries(src.attributes))g.setAttribute(k,k==='position'?more(pos,P):k==='tint'?more(tint,C):more(v));g.setIndex(new T.BufferAttribute(n+far.size>65535?new Uint32Array(I2):new Uint16Array(I2),1));g.lod=lod;
 // 얼굴 곡면의 높이. 이마 쪽은 살갗만, 입 아래는 턱수염도 앞면으로 본다
 const NX=61,NY=47,h=new Float32Array(NX*NY).fill(-9),st=2*X*hs/(NX-1),sy=(UP+DN)*hs/(NY-1),x0=cx-X*hs,y0=ey-DN*hs;
 for(let t=s0;t<s0+n0;t+=3){const q=[I[t],I[t+1],I[t+2]];if(q.some(i=>b(i)!==2||kind(i)!==0||P.getZ(i)<J[2][2]))continue;const cyy=(P.getY(q[0])+P.getY(q[1])+P.getY(q[2]))/3;if(!q.every(skin)&&!(cyy<my+.03*hs&&Math.abs(P.getX(q[0])-cx)<.10*hs))continue;
  const v=q.map(i=>[(P.getX(i)-x0)/st,(P.getY(i)-y0)/sy,P.getZ(i)]),d=(v[1][0]-v[0][0])*(v[2][1]-v[0][1])-(v[2][0]-v[0][0])*(v[1][1]-v[0][1]);if(Math.abs(d)<1e-9)continue;
  for(let y=Math.max(0,Math.ceil(Math.min(v[0][1],v[1][1],v[2][1])));y<=Math.min(NY-1,Math.max(v[0][1],v[1][1],v[2][1]));y++)for(let x=Math.max(0,Math.ceil(Math.min(v[0][0],v[1][0],v[2][0])));x<=Math.min(NX-1,Math.max(v[0][0],v[1][0],v[2][0]));x++){
   const B=((x-v[0][0])*(v[2][1]-v[0][1])-(v[2][0]-v[0][0])*(y-v[0][1]))/d,D=((v[1][0]-v[0][0])*(y-v[0][1])-(x-v[0][0])*(v[1][1]-v[0][1]))/d;if(B<-1e-4||D<-1e-4||B+D>1.0001)continue;const z=v[0][2]+B*(v[1][2]-v[0][2])+D*(v[2][2]-v[0][2]),k=y*NX+x;if(z>h[k])h[k]=z}}
 const has=h.map(v=>v>-8?1:0);const rimcells=[];for(let k=0;k<h.length;k++)if(has[k]){const x=k%NX;if(x&&!has[k-1]||x<NX-1&&!has[k+1]||k>=NX&&!has[k-NX]||k<h.length-NX&&!has[k+NX])rimcells.push(k)}
 for(let k=0;k<h.length;k++)if(!has[k]){let z=0,w=9e9;for(const m of rimcells){const e=(m%NX-k%NX)**2+((m/NX|0)-(k/NX|0))**2;if(e<w){w=e;z=h[m]}}h[k]=z}
 // 눈·입이 놓이는 자리는 주근깨 같은 작은 조각이 있어도 비우지 않는다
 for(let y=0;y<NY;y++)for(let x=0;x<NX;x++)if(Math.abs(x0+x*st-cx)<e1+.024*hs&&y0+y*sy>my-.03*hs&&y0+y*sy<ey+.056*hs)has[y*NX+x]=1;
 for(let r=0;r<2;r++){const q=h.slice();for(let y=1;y<NY-1;y++)for(let x=1;x<NX-1;x++){const k=y*NX+x;h[k]=(q[k]*4+q[k-1]+q[k+1]+q[k-NX]+q[k+NX])/8}}
 const FP=[],FN=[],UV=[],FI=[],gi=[0,0,0,0];let m=0;for(let i=0;i<n;i++)if(b(i)===2&&kind(i)===0&&near(i)&&P.getZ(i)>ez-.07*hs&&Math.abs(P.getY(i)-ey)<.11*hs){m++;for(let k=0;k<4;k++)gi[k]+=G.array[4*i+k]}for(let k=0;k<4;k++)gi[k]=m?gi[k]/m:200;
 // 옛 입체 눈·입 밑에 구워져 있던 그늘 자국을 둘레 살갗의 밝기로 지운다
 {const G2=G.clone(),ex=(e0+e1)/2;for(const[X,Y,w,v]of[[cx-ex,ey,.062,.074],[cx+ex,ey,.062,.074],[cx,my,.060,.036]]){const In=[],Out=[];
  for(let i=0;i<n;i++)if(b(i)===2&&kind(i)===0&&P.getZ(i)>J[2][2]&&skin(i)){const r=Math.hypot((P.getX(i)-X)/(w*hs),(P.getY(i)-Y)/(v*hs));if(r<1.25)In.push([i,r]);if(r>1&&r<1.7)Out.push(i)}
  if(Out.length>5)for(const[i,r]of In){const f=Math.min(1,(1.25-r)/.35);let W=0;const c=[0,0,0,0];for(const j of Out){const d=1/((P.getX(j)-P.getX(i))**2+(P.getY(j)-P.getY(i))**2+1e-5);W+=d;for(let k=0;k<4;k++)c[k]+=d*G.array[4*j+k]}for(let k=0;k<4;k++)G2.array[4*i+k]=G2.array[4*i+k]*(1-f)+c[k]/W*f}}
  const X=cx,Y=(ey+.05*hs+my-.03*hs)/2,rx=e1+.075*hs,ry=(ey-my)/2+.115*hs,L=[];for(let i=0;i<n;i++)if(b(i)===2&&kind(i)===0&&P.getZ(i)>J[2][2]&&skin(i)&&Math.hypot((P.getX(i)-X)/rx,(P.getY(i)-Y)/ry)<1.15)L.push(i);
  if(L.length>8){const q=[0,1,2].map(k=>{const v=L.map(i=>G2.array[4*i+k]).sort((x,y)=>x-y);return v[v.length*.80|0]});for(let k=0;k<3;k++)gi[k]=q[k];for(const i of L){const r=Math.hypot((P.getX(i)-X)/rx,(P.getY(i)-Y)/ry),f=Math.min(1,(1.15-r)/.4);for(let k=0;k<3;k++)G2.array[4*i+k]=G2.array[4*i+k]*(1-f)+Math.max(q[k],G2.array[4*i+k])*f}}
  g.setAttribute('gi',more(G2,G))}
 const at=(x,y)=>h[Math.max(0,Math.min(NY-1,y))*NX+Math.max(0,Math.min(NX-1,x))];
 for(let y=0;y<NY;y++)for(let x=0;x<NX;x++){const u=-(at(x+1,y)-at(x-1,y))/(2*st),v=-(at(x,y+1)-at(x,y-1))/(2*sy),l=Math.hypot(u,v,1);FP.push(x0+x*st-J[2][0]+u/l*.0022,y0+y*sy-J[2][1]+v/l*.0022,at(x,y)-J[2][2]+.0022/l);FN.push(u/l,v/l,1/l);UV.push(x/(NX-1),y/(NY-1));if(x<NX-1&&y<NY-1&&(has[y*NX+x]||has[y*NX+x+1]||has[(y+1)*NX+x]||has[(y+1)*NX+x+1])){const k=y*NX+x;FI.push(k,k+1,k+NX,k+1,k+NX+1,k+NX)}}
 // 기본 바탕에서 쓰는 속성(빛깔 0.79 = 흰색, 매끈한 조각)
 const N=NX*NY,SPX=[],full=(x,y,s)=>{if(x+s>=NX||y+s>=NY)return false;for(let j=y;j<=y+s;j++)for(let i=x;i<=x+s;i++)if(!has[j*NX+i])return false;return true},any=(x,y)=>has[y*NX+x]||has[y*NX+x+1]||has[(y+1)*NX+x]||has[(y+1)*NX+x+1],cut=(x,y,s)=>{if(x>=NX-1||y>=NY-1)return;const k=y*NX+x;if(s===1?any(x,y):full(x,y,s))SPX.push(k,k+s,k+s*NX,k+s,k+s*NX+s,k+s*NX);else if(s>1)for(const e of[0,s/2])for(const f of[0,s/2])cut(x+f,y+e,s/2)};
 // 멀리 선 사람의 얼굴 곡면은 성기게 그린다(뒤쪽 번호 묶음). 가운데는 넓은 칸, 가장자리만 촘촘한 칸
 for(let y=0;y<NY-1;y+=4)for(let x=0;x<NX-1;x+=4)cut(x,y,4);const n1=FI.length;FI.push(...SPX);const face=attrs(T,FP,FN,FI,[202,202,202,36],gi);face.userData.lod=[[0,n1],[n1,SPX.length]];face.setAttribute('uv1',new T.Float32BufferAttribute(UV,2));
 // 손의 빛깔과 밝기
 const hand={};for(const q of[4,6]){const l=[0,0,0,0];const v=old[q];for(let k=0;k<4;k++){const w=v.map(i=>G.array[4*i+k]).sort((x,y)=>x-y);l[k]=w.length?Math.max(w[w.length*.8|0],gi[k]*.6):gi[k]}hand[q]={tint:[...sk,0],gi:l}}
 // 도구를 쥔 손: 손 가까이에 다른 재질의 조각이 있으면 잡기, 세워 든 긴 도구면 손을 세운다
 const tool={};for(const q of[4,6]){const y=J[q][1]-.215,z=J[q][2]+.063,x=J[q][0]+(q===6?.018:-.018);let up=-9,fw=-9,m=0;for(let i=0;i<n;i++)if(b(i)===q&&kind(i)!==0&&P.getY(i)<J[q][1]-.10||b(i)===q&&kind(i)!==0&&P.getY(i)>J[q][1]+.2){m++;up=Math.max(up,P.getY(i)-y);fw=Math.max(fw,P.getZ(i)-z)}tool[q]={m,up,fw}}
 const hc=(()=>{const v=[];for(let i=0;i<n;i++)if(b(i)===10)v.push(i);const c=v.length?col(v[v.length>>1]):[80,50,40];return'#'+new T.Color(...c.map(q=>(q/255)**2*1.6)).getHexString()})();
 return FACE[a.model]={g,cuffs,lod,face,hand,tool,hc,L:{ex:(e0+e1)/2/hs,my:(my-ey)/hs-(beard?.004:0),beard,brow:hc},hs,noses:Object.values(part).filter(q=>q.nose).length,tri:[n0/3,lod[0][1]/3]};
}
function attrs(T,p,n,i,tint,gi){const N=p.length/3,g=new T.BufferGeometry(),t=new Uint8Array(N*4),l=new Uint8Array(N*4);for(let k=0;k<N;k++){t.set(tint,4*k);l.set(gi,4*k)}g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setAttribute('tint',new T.BufferAttribute(t,4,true));g.setAttribute('gi',new T.BufferAttribute(l,4,true));g.setAttribute('uv',new T.BufferAttribute(new Float32Array(N*2),2));g.setIndex(i);return g}

// ---- 한 사람에게 입힌다. people.js 가 부른다(몸 형상은 이미 strip 을 거친 것)
function withCuff(g,c){if(!c)return g;const A=22,B=8,t=.0125,p=[],n=[],I=[],k0=g.attributes.position.count;
 for(let i=0;i<A;i++)for(let j=0;j<B;j++){const u=i/A*6.28319,v=j/B*6.28319,x=Math.cos(u),z=Math.sin(u),r=Math.cos(v),X=x*(c.rx-t+t*r),Z=z*(c.rz-t+t*r);p.push(c.x+X,c.y+c.a*X+c.b*Z+t*1.25*Math.sin(v),c.z+Z);n.push(x*r,Math.sin(v),z*r);const a=i*B+j,b=i*B+(j+1)%B,d=(i+1)%A*B+j,e=(i+1)%A*B+(j+1)%B;I.push(a,b,d,b,e,d)}
 const r=attrs(T,p,n,I,c.tint,c.gi),o=new T.BufferGeometry();for(const k in g.attributes){const a=g.attributes[k],b=r.attributes[k],m=new a.array.constructor(a.array.length+b.array.length);m.set(a.array);m.set(b.array,a.array.length);o.setAttribute(k,new T.BufferAttribute(m,a.itemSize,a.normalized))}
 o.setIndex([...g.index.array,...I.map(i=>i+k0)]);return o}
const KINDS=['fist','point','grip'],KEYS=Object.keys(BASE),NOD=.42,POINT={think:.85,firm:.8,ask:.35,calm:.35,wow:.3};let turn=0;const LINE=[],pt=new T.Vector3();
// 한 화면에 한 얼굴씩만 고쳐 그린다(말하는 사람은 언제나). 바뀐 얼굴은 줄을 서고 먼저 선 사람부터 그린다.
// 전에는 앞 순서 사람이 차례를 다 가져가서, 뒤 순서 사람은 말할 때가 아니면 눈도 깜빡이지 않았다. 화면 밖 얼굴은 그리지 않는다
const inView=a=>{a.b[2].getWorldPosition(pt).applyMatrix4(cam.matrixWorldInverse);const e=cam.projectionMatrix.elements,z=-pt.z;return z>-.4&&Math.abs(pt.x)*e[0]<z+.6*e[0]&&Math.abs(pt.y)*e[5]<z+.6*e[5]};
const nextFace=()=>{if(turn)return;turn=1;queueMicrotask(()=>turn=0);while(LINE.length){const r=LINE.shift();r.wait=0;if(r.a.lod<2&&inView(r.a)){r.paint();return}}};

export function face(a,F){
 const o=LOOK[a.model]||{},L={iris:'#6b4526',...F.L,...o};[L.lid,L.tilt]=LID[a.model]||[.15,.002];L.light='#'+new T.Color(L.iris).lerp(new T.Color('#ffd98a'),.38).getHexString();
 const cv=document.createElement('canvas');cv.width=W;cv.height=HH;const cx=cv.getContext('2d',{willReadFrequently:true}),tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;tex.channel=1;tex.anisotropy=4;
 const fm=newMat('person');fm.map=tex;fm.transparent=true;fm.depthWrite=false;fm.polygonOffset=true;fm.polygonOffsetFactor=fm.polygonOffsetUnits=-2;const mesh=new T.Mesh(F.face,fm);mesh.receiveShadow=true;mesh.frustumCulled=false;mesh.onBeforeRender=()=>F.face.setDrawRange(...F.face.userData.lod[a.lod?1:0]);a.b[2].add(mesh);
 const hm=newMat('person'),H={};a.mats.push(fm,hm);
 for(const q of[4,6])for(const k of KINDS){const d=HANDS[k+(q===6?'L':'R')],key=q+k,g=F[key]||(F[key]=withCuff(attrs(T,d.p,d.n,d.i,F.hand[q].tint,F.hand[q].gi),F.cuffs[q])),m=new T.Mesh(g,hm);m.receiveShadow=true;m.visible=false;a.b[q].add(m);H[key]=m}
 const held={4:F.tool[4].m>60,6:F.tool[6].m>60};   // 소매 끝 고리만 있으면 51~52점, 도구를 들면 88점부터
 const v={...BASE},q=[...LIPS.rest],s={e:'calm',key:'rest',v,q,n:0};
 let S={cues:[],segs:[],nods:[],last:'calm'},ci=0,si=0,ni=0,dur=0,after=0,react=0,glance=2,lx=0,up=0,rest='calm',ease=1+Math.random()*4,tick=0,nod=0,dirty=true,was=false;
 a.mood=null;a.speak=(t,slow)=>{S=script(t,slow);S.pt=S.segs.map(g=>Math.random()<(POINT[g.e]??.1));ci=si=ni=0;dur=a.talk=S.cues.at(-1).end;ease=0;react=0};
 let want=false;const paint=()=>{want=dirty=false;s.n++;draw(cx,L,v,q);tex.needsUpdate=true};
 const rig={L,F,s,a,paint,wait:0,force:null,hand:null,now:false,nod(){nod=NOD},smile(t=.9){react=t},step(dt,blink){
  const talk=a.talk>0,time=dur-a.talk,m=a.mood,cheer=a.act==='cheer';
  if(talk){while(ci<S.cues.length-1&&time>=S.cues[ci].end)ci++;while(si<S.segs.length-1&&time>=S.segs[si+1].t)si++;while(ni<S.nods.length&&time>=S.nods[ni]){ni++;nod=NOD}}
  if(was&&!talk)after=1.6;was=talk;after-=dt;react-=dt;nod=Math.max(0,nod-dt);
  if((glance-=dt)<0){glance=lx?1.5+Math.random()*4:.6+Math.random()*.7;lx=lx||talk||a.listen?0:Math.random()<.5?-1:1}
  // 가만히 있을 때 몇 초마다 눈의 힘을 바꾼다. 이야기를 나누는 동안에는 졸지 않고 가끔 고개를 끄덕인다
  if((ease-=dt)<0){const r=Math.random(),ear=a.listen;rest=rest!=='calm'?'calm':ear?(r<.65?'smile':'soft'):r<.45?'soft':r<.88?'smile':'doze';ease=rest==='calm'?2.2+Math.random()*3:1.6+Math.random()*2.2;if(ear&&!talk&&after<0&&rest!=='calm'&&Math.random()<.6)nod=NOD}
  const mood=cheer?'laugh':m==='happy'?'joy':m==='surprise'?'wow':m==='worry'?'worry':null;let e;
  if(rig.force)e=rig.force;
  else if(talk){e=S.segs[si]?.e||'calm';if(mood&&(e==='calm'||e==='soft'))e=mood}
  else if(a.toilFace)e=a.toilFace;
  else if(react>0)e='joy';
  else if(after>0&&S.last!=='calm'&&S.last!=='wink')e=S.last;   // 말이 끝난 뒤에도 표정이 잠깐 남는다
  else if(mood)e=mood==='joy'&&rest!=='calm'?'smile':mood;
  else e=a.listen&&S.last==='ask'&&rest==='calm'?'ask':rest;     // 물어보고 대답을 기다리는 얼굴
  s.e=e;s.key=rig.lip||(talk?S.cues[ci]?.key||'rest':mood==='joy'&&e==='smile'?'grin':EXPR[e].m||'rest');
  if(talk&&s.key==='rest'&&e==='worry')s.key='worry';
  // 그림은 1초에 24번(멀면 8번)만 고쳐 그리고, 아주 멀면 그대로 둔다
  nextFace();if(rig.now||dirty||(tick-=dt)<=0&&a.lod<2){tick=a.lod?.12:1/24;const E=EXPR[e],Q=LIPS[s.key],tn=talk&&TONE[e]||[1,1,0],f=rig.now?1:a.lod?.8:.42;let d=0;
   for(const k of KEYS){let g=E[k]??BASE[k],r=f;if(k==='cl'||k==='cr'){if(e==='wink'&&talk&&time-(S.segs[si]?.t||0)>.9)g=0;if(blink<.5)g=1;r=rig.now?1:.62}else if(k==='lx')g+=lx;const n=v[k]+(g-v[k])*r;if(k[0]!=='h')d+=Math.abs(n-v[k])*(k==='bu'||k==='ba'||k==='bt'||k==='tilt'?40:1);v[k]=n}
   if(Math.round(q[4])!==Q[4])for(let i=0;i<6;i++){d+=1;q[i]=Q[i]}   // 동그란 입과 넓은 입은 바로 바꾼다
   for(let i=0;i<6;i++){const g=i===0?Q[0]*tn[0]:i===1?Q[1]*tn[1]:i===3?Q[3]+tn[2]:Q[i],n=q[i]+(g-q[i])*(rig.now?1:.6);d+=Math.abs(n-q[i])*60;q[i]=n}
   if(d>.02||dirty)want=true;if(want){if(rig.now||dirty||talk)paint();else if(!rig.wait){rig.wait=1;LINE.push(rig)}}}
  mesh.visible=inView(a);
  const w=talk||a.listen||after>0?1:.4,R=a.b[2].rotation;R.x+=v.hx*w+(nod>0?.13*Math.sin(nod/NOD*Math.PI):0);R.z+=v.hz*w;
  // 말뜻에 따라(생각·다짐은 자주, 묻는 말은 가끔) 왼팔을 들어 검지를 세운다(뼈대 각도만 바꿈)
  const tip=talk&&!held[6]&&!a.moving&&!a.busy&&S.pt?.[si]&&time-S.segs[si].t>.2&&time-S.segs[si].t<2.1;up+=((tip?1:0)-up)*Math.min(1,dt*7);if(up>.01){const A=a.b[5].rotation,B=a.b[6].rotation,k=up;A.x+=(-.75-A.x)*k;A.z+=(.22-A.z)*k;B.x+=(-1.95-B.x)*k}
  for(const b of[4,6]){const k=rig.hand||(held[b]?'grip':a.act==='call'&&b===4||b===6&&up>.45?'point':'fist');for(const n of KINDS)H[b+n].visible=n===k&&a.lod<1}
 }};return rig;
}
