// 틈틈이 만나는 그림 이야기: 구역마다 하나. 박물관 설명판처럼 읽는다. 글 속에서 스스로 묻고, 잠깐 뒤 그림이 움직이며 까닭이 이어진다(고르기, 맞고 틀림 없음)
// k 는 world.js FIND 의 이름. t 제목, s 여는 글, q 글 속에 숨은 물음, w 까닭, a 한 줄, src 근거(검수 화면에만 나온다)
const I='#33261b',P=(d,f='none',w=3,s=I,x='')=>`<path d="${d}" fill="${f}" stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${x}/>`,
R=(x,y,w,h,f,r=0,s=I,sw=3,m='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" stroke="${s}" stroke-width="${sw}" ${m}/>`,
C=(x,y,r,f,s=I,w=3,m='')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" stroke="${s}" stroke-width="${w}" ${m}/>`,
E=(x,y,a,b,f,s=I,w=3,m='')=>`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}" stroke="${s}" stroke-width="${w}" ${m}/>`,
G=(c,b,m='')=>`<g class="${c}" ${m}>${b}</g>`,
TX=(x,y,t,z=17,f=I,m='')=>`<text x="${x}" y="${y}" font-size="${z}" fill="${f}" text-anchor="middle" font-weight="800" ${m}>${t}</text>`,
TAG=(x,y,t,w,f='#fff6e2',c=I,z=17)=>R(x-w/2,y-16,w,31,f,10,c==='#fff'?f:'#c9b07a',2)+TX(x,y+5.5,t,z,c),
SKY='<rect width="400" height="280" fill="#cfe6f3"/>',STONE='#e2d1a8',STONE2='#d3be8f',WOOD='#a9743f',WOOD2='#8a5a2e',LEAF='#8fae55',STEEL='#8b929d',HOT='#ee6a2c';
const wall=(x0,y0,x1,y1,h=30,w=58)=>{let b='';for(let j=0,y=y0;y<y1;y+=h,j++)for(let x=x0-(j%2?w/2:0);x<x1;x+=w){const a=Math.max(x,x0),e=Math.min(x+w,x1);if(e-a>4)b+=`<rect x="${a}" y="${y}" width="${e-a}" height="${Math.min(h,y1-y)}" fill="${(j*3+Math.round(x/w))%3?STONE:'#dac798'}" stroke="#b39d6c" stroke-width="2"/>`}return b};
const sun=(x,y,r=20)=>Array.from({length:8},(_,i)=>{const a=i*Math.PI/4;return P(`M${(x+Math.cos(a)*(r+7)).toFixed(1)} ${(y+Math.sin(a)*(r+7)).toFixed(1)}L${(x+Math.cos(a)*(r+15)).toFixed(1)} ${(y+Math.sin(a)*(r+15)).toFixed(1)}`,'none',5,'#eda02c')}).join('')+C(x,y,r,'#f8c545','#d98f1e');
// ---- 나이테: 넓고 좁은 무늬
const RING=[9,5,12,4,6,13,10,4,5,11,7,3,6,12,5,8,10,4,7,11,5,9],rs=RING.reduce((a,b)=>a+b,0),RK=344/rs,rx=RING.map((_,i)=>28+RK*RING.slice(0,i).reduce((a,b)=>a+b,0));
const strip=(y,h,a,b,f)=>RING.slice(a,b).map((w,i)=>`<rect x="${rx[a+i].toFixed(1)}" y="${y}" width="${(w*RK).toFixed(1)}" height="${h}" fill="${f}"/><rect x="${(rx[a+i]+w*RK-3.4).toFixed(1)}" y="${y}" width="3.4" height="${h}" fill="#7a4d25"/>`).join('')+`<rect x="${rx[a].toFixed(1)}" y="${y}" width="${((b<RING.length?rx[b]:372)-rx[a]).toFixed(1)}" height="${h}" fill="none" stroke="${I}" stroke-width="3"/>`;
// ---- 둥근 땅: 눈높이 h 에서 땅에 닿는 눈길
const GX=84,GR=420,GT=184,GY=GT+GR,EX=GX+40,see=h=>{const dx=EX-GX,dy=GR+h,t=Math.atan2(dx,dy)+Math.acos(GR/Math.hypot(dx,dy));return {x:GX+GR*Math.sin(t),y:GY-GR*Math.cos(t)}},
sight=(h,L)=>{const s=see(h),ey=GT-h,d=Math.hypot(s.x-EX,s.y-ey);return `M${EX} ${ey}L${(s.x+(s.x-EX)/d*L).toFixed(1)} ${(s.y+(s.y-ey)/d*L).toFixed(1)}`};
const thermo=(x,y,c)=>R(x-11,y,22,74,'#fff',11)+`<rect class="${c}" x="${x-5}" y="${y+8}" width="10" height="64" fill="#d6392e"/>`+C(x,y+80,15,'#d6392e');
const PIC={
mill:()=>SKY+P('M-5 246C70 214 150 224 210 230S340 214 405 238V285H-5z',LEAF)+[[34,60,0],[18,104,.5],[40,150,1]].map(([x,y,d])=>G('gust',P(`M${x} ${y}h44c14 0 14-18 2-18M${x+14} ${y+13}h52`,'none',5,'#5d9cc4'),`style="animation-delay:${d}s"`)).join('')+TAG(58,206,'바람',58,'#5d9cc4','#fff')
 +P('M176 238L186 116H244L254 238z',STONE)+P('M181 178H249M184 146H246M178 210H252','none',2,'#b39d6c')+P('M203 238V206a12 12 0 0124 0V238z',WOOD2)+R(208,150,15,20,'#4d5c6b',7)
 +G('cap',P('M222 102H276','none',15,I)+P('M222 102H274','none',9,WOOD2)+P('M176 118L215 66L254 118z','#b0603f')+`<g transform="translate(276 102)"><g transform="scale(.34 1)"><g class="sail">${[0,90,180,270].map(a=>`<g transform="rotate(${a+20})">${R(3,-92,27,70,'#f7ecd2',2)}${P('M3 -68H30M3 -46H30','none',3,'#b39d6c')}${P('M0 0V-94','none',7,WOOD2)}</g>`).join('')}</g></g>${C(0,0,8,WOOD)}</g>`),
page:()=>'<rect width="400" height="280" fill="#efe2c0"/>'+[[14,206,'일곱 살 무렵'],[138,172,'열네 살 무렵'],[262,138,'스무 살 안팎']].map(([x,y,t],i)=>R(x,y,124,262-y,i%2?STONE2:STONE)+TX(x+62,y+32,t,17)).join('')+P('M-5 262H405V285H-5z','#c9b487',4)
 +G('up d1',E(76,192,46,9,'#c79a5a')+P('M52 188c-7-16-5-27 1-34h20c6 7 8 18 1 34zM74 160c12-2 13 16 1 18','#7fa7bf')+P('M53 154l-5-7h16','none',3)+P('M88 170h22l-3 19H91z','#d9b13f')+TX(76,132,'예절과 심부름',16,'#2f7d4b'))
 +G('up d2',P('M178 166V118c0-20 44-20 44 0v48c-10 9-34 9-44 0z',STEEL)+P('M178 128h44M200 110v62','none',6,'#d9b13f')+P('M183 128h12M205 128h12','none',5,'#1c1e23')+TX(200,92,'기사 곁에서 돕기',15,'#33261b'))
 +G('',P('M296 62h46v34c0 18-14 28-23 33-9-5-23-15-23-33z','#244f8c')+P('M319 62v67M296 86h46','none',6,'#f0b62f')+P('M362 134V64l-5-10-5 10v70z','#dfe4ea')+P('M344 112h26M357 112v20','none',6,WOOD2))+G('ask',TX(326,42,'기사',17))+G('up d3',TX(326,42,'드디어 기사!',16)),
wood:()=>'<rect width="400" height="280" fill="#efe2c0"/>'
 +G('ask',wall(0,150,92,280)+wall(308,150,400,280)+P('M40 150L78 108H372L330 150z','#c08a52')+R(40,150,290,56,WOOD)+P('M330 150L372 108V164L330 206z','#e3bf87')+P('M336 200C338 176 348 156 368 146M336 188c2-16 8-26 20-34M344 196c2-12 10-22 24-30M352 188c2-8 8-14 16-18','none',2.6,'#a06a35')+P('M60 168c50-8 90 8 150 0M80 188c60 8 120-8 210 0','none',2.5,WOOD2)+TAG(186,62,'성에 쓰인 나무 기둥',176))
 +G('fade',TX(200,42,'나이를 아는 나무',17)+strip(54,58,0,22,'#ecd0a0')+[6,8,11,13,16].map(i=>P(`M${(rx[i]).toFixed(1)} 118V154`,'none',2.5,'#2f7d4b','class="fit" stroke-dasharray="5 5"')).join(''))
 +G('slide',strip(160,58,5,17,'#e3bf87')+TX((rx[5]+rx[17])/2,246,'성에 쓰인 나무',17))+G('fade late',P(`M${rx[17].toFixed(1)} 152V128`,'none',5,'#c3342b')+P(`M${(rx[17]-7).toFixed(1)} 138l7-11 7 11`,'none',5,'#c3342b')+TAG(334,240,'나무를 벤 해',112,'#c3342b','#fff')),
lime:()=>SKY+P('M0 252H400V285H0z','#c9b487')+`<rect class="mort" x="22" y="42" width="232" height="210" stroke="${I}" stroke-width="3"/>`
 +[[22,42,92,56],[130,42,124,56],[22,114,52,58],[90,114,98,58],[204,114,50,58],[22,188,112,64],[150,188,104,64]].map(r=>`<rect x="${r[0]+1.5}" y="${r[1]+1.5}" width="${r[2]-3}" height="${r[3]-3}" rx="7" fill="${STONE2}" stroke="#a08a58" stroke-width="2.5"/>`).join('')
 +G('ask',[[122,60],[122,84],[60,106],[110,106],[170,106],[82,134],[82,158],[196,134],[196,160],[60,180],[142,206],[142,234],[214,180]].map(p=>C(p[0],p[1],2.6,'#9fc4d6','none',0)).join('')+P('M286 96l44 26-30 22-28-30z','#b9c0c8')+P('M318 134l28 34','none',10,WOOD2)+TAG(326,206,'말랑한 석회 반죽',130,'#fff6e2',I,15)+P('M262 206L200 180','none',3,'#b98a2c'))
 +[[340,70],[372,104],[330,132],[364,164],[338,200],[378,214],[350,38],[384,60]].map(([x,y],i)=>G('air',C(x,y,11,'#e8f6fd','#5d9cc4',3),`style="animation-delay:${(i*.38).toFixed(2)}s"`)).join('')+G('fade',TAG(334,232,'공기',58,'#5d9cc4','#fff'))+G('fade late',P('M138 14l5 10 11 1-8 8 2 11-10-5-10 5 2-11-8-8 11-1z','#f0b62f')+TAG(222,24,'돌처럼 단단!',118)),
scaf:()=>SKY+wall(20,26,380,254,32,60)+P('M20 26H380V254H20z','none',4)+P('M-5 254H405V285H-5z',LEAF,4)+[84,200,316].flatMap(x=>[[x,96],[x,186]]).map(p=>R(p[0]-11,p[1]-11,22,22,'#3d3226',2)).join('')
 +G('plank',R(48,166,304,13,'#c08a52',3)+P('M90 172h60M210 173h70','none',2,WOOD2),'style="--t:1.5s"')+G('plank',R(48,76,304,13,'#c08a52',3)+P('M120 82h60M240 83h70','none',2,WOOD2),'style="--t:2.1s"')
 +[84,200,316].flatMap((x,i)=>[[x,186,i],[x,96,i+3]]).map(([x,y,i])=>G('log',C(x,y,13,'#d9ae73')+C(x,y,6,'none','#a06a35',2),`style="transition-delay:${(.15+i*.16).toFixed(2)}s;transform-origin:${x}px ${y}px"`)).join('')
 +G('up d4',P('M250 254V84M282 254V84M250 236h32M250 214h32M250 192h32M250 150h32M250 128h32M250 106h32','none',6,WOOD2)+R(112,138,50,28,STONE,3)+P('M172 144h26l-4 22h-18z',WOOD)+P('M172 144c4-16 22-16 26 0','none',3)+R(130,50,44,26,STONE,3)),
smithy:()=>'<rect width="400" height="280" fill="#5b5048"/><rect y="236" width="400" height="44" fill="#463c35"/>'+P('M0 236H400','none',3)+P('M270 142H396','none',15,I)+P('M270 142H396','none',9,'#6d7480')
 +G('fire',[[150,1],[176,1.3],[202,1.5],[228,1.25],[252,.95]].map(([x,s])=>`<g transform="translate(${x} 246) scale(${s})">${P('M0 0C-20-4-18-26-6-40-6-28 2-28 2-46 16-30 22-6 0 0z','#f28a2e',2.5,'#b3491f')}${P('M0-2C-9-6-6-18 0-24 6-16 9-6 0-2z','#ffd75a',0,'none')}</g>`).join(''))
 +G('ring',P('M124 142A76 27 0 01276 142','none',23,I)+P('M124 142A76 27 0 01276 142','none',17,'','class="iron"'))
 +G('ball',C(200,104,67,'#aab1bb')+P('M160 74c8-14 20-20 34-22','none',7,'#e9edf1')+TX(200,112,'쇠공',22,I))
 +G('ring',P('M124 142A76 27 0 00276 142','none',23,I)+P('M124 142A76 27 0 00276 142','none',17,'','class="iron"'))
 +G('ask',TAG(326,192,'차가운 쇠고리',116)+P('M306 172L284 156','none',3,'#fff6e2')+TAG(82,44,'공이 걸렸어요',120))+G('fade late',TAG(320,44,'구멍이 커져서 쏙!',142)),
spiral:()=>SKY+P('M-5 236C80 218 130 232 200 228S330 220 405 236V285H-5z',LEAF)+P('M110 16V252C140 272 260 272 290 252V16C260 36 140 36 110 16z',STONE,4)+E(200,16,90,15,STONE2,I,4)+[46,76,106,136,166,196,226].map(y=>P(`M112 ${y}C142 ${y+19} 258 ${y+19} 288 ${y}`,'none',2,'#b39d6c')).join('')
 +RN.map(y=>rung(y).map(([x,v])=>R(x-5,v-5,10,10,'#3a2b1d',2,I,1.5)).join('')).join('')
 +RN.map((y,j)=>[-90,-60,-30,0,30,60].map((t,i)=>G('lay',P('M'+rl(y,t,t+30,90,-8).join('L')+'L'+rl(y,t+30,t,112,-8).join('L')+'z',WOOD,2.5)+P('M'+rl(y,t,t+30,112,-8).join('L')+'L'+rl(y,t+30,t,112,0).join('L')+'z',WOOD2,2.5)+(i?P(`M${rq(y,t,110,0).join(' ')}L${rq(y,t,91,14).join(' ')}`,'none',4,WOOD2):''),`style="--t:${(.3+(j*6+i)*.11).toFixed(2)}s"`)).join('')).join('')
 +G('haul',G('hs',P('M-36-12L-7-24','none',3,'#8a6a3a')+R(-64,-24,29,24,'#d5d8dc',3,I,3))+man(0,0,50,'#c3502b'))
 +G('ask',P('M96 92L128 104','none',3)+TAG(56,84,'작은 구멍',92))+G('fade late',TAG(340,40,'완만한 길',94)),
vat:()=>SKY+P('M-5 226C90 214 250 218 405 224V285H-5z',LEAF)+[14,386].map(x=>P(`M${x} 44V244`,'none',9,WOOD2)).join('')+P('M14 58C130 68 270 68 386 58','none',3,'#8a6a3a')
 +CV(82,'#d8d27c')+G('up d1',CV(200,'#6fae93'))+G('up d3',CV(318,'#2f62b4'))
 +P('M34 176h96l-9 78H43z',WOOD)+P('M37 198h90M41 234h82','none',5,'#6a4a2c')+E(82,176,48,12,'#b3b04e')+[[58,174],[66,179],[100,172],[108,178],[92,181]].map(([x,y])=>E(x,y,5,3,'#3f6fb8',I,1)).join('')
 +[0,1].map(j=>G('vair',[0,1,2].map(i=>P(`M${j*118+128} ${96+i*20}c8-7 16 7 26 0`,'none',4,'#4aa3dc')).join(''),`style="animation-delay:${.6+j*.5}s"`)).join('')
 +G('ask',TAG(82,30,'막 꺼낸 천',98))+G('fade late',TAG(200,30,'공기를 만나면',118)+TAG(318,30,'파란 천!',88)),
port:()=>`<defs><clipPath id="arc"><path d="M92 262V120a108 92 0 01216 0V262z"/></clipPath></defs><rect width="400" height="280" fill="#b7a273"/>`+wall(0,0,400,264,33,66)
 +`<g clip-path="url(#arc)"><rect width="400" height="280" fill="#6b7078"/><g class="fade"><rect width="400" height="180" fill="#cfe6f3"/>${sun(256,74,15)}${P('M60 176C120 140 160 158 214 150S300 144 340 168V285H60z',LEAF)}${P('M196 151C200 190 150 220 118 270H286C256 222 214 190 206 151z','#dcc48e',2.5,'#b39d6c')}</g>
 ${G('cart',P('M222 170V92M222 94l36 11-36 13z','#c3342b')+P('M160 200c0-46 84-46 84 0z','#f3ead3')+P('M154 198h96l-9 26h-78z',WOOD)+C(176,226,15,WOOD2)+C(176,226,4,'#f3ead3')+C(228,226,15,WOOD2)+C(228,226,4,'#f3ead3'))}
 ${[114,157,200,243,286].map(x=>P(`M${x} 18V248`,'none',10,I)+P(`M${x} 18V246`,'none',5,'#8d8a86')).join('')}${[74,128,182,236].map(y=>P(`M88 ${y}H312`,'none',10,I)+P(`M88 ${y}H312`,'none',5,'#8d8a86')).join('')}${[114,157,200,243,286].map(x=>P(`M${x-6} 246h12l-6 15z`,'#8d8a86',2)).join('')}</g>`+P('M92 264V120a108 92 0 01216 0V264','none',5)+P('M0 264H400','none',5)+G('fade late',TAG(200,24,'누가 오는지 보여요!',164)),
table:()=>'<rect width="400" height="280" fill="#efe2c0"/>'+P('M0 60H400M0 28H400','none',2,'#d9c79c')+P('M-5 136H405V285H-5z','#b98550')+P('M0 180H400M0 230H400','none',2.5,WOOD2)
 +E(86,176,72,20,'#dfe4ea')+P('M34 166c-4-40 34-62 70-54 26 6 34 34 22 54-28 14-66 14-92 0z','#a8552c')+P('M126 142c14-2 18-8 26-10 8-6 18 4 10 10 6 8-6 14-12 8-8 0-14 4-24 6z','#f3ead3')+P('M56 134c10-14 24-18 40-16M52 152c6 4 14 6 22 6','none',4,'#d98a4e')
 +G('steam',P('M66 100c-8-10 8-16 0-28M96 94c-8-10 8-16 0-28','none',5,'#7fb6d4'))+P('M338 130h34l-5 46h-24z','#d9b13f')+P('M335 130h40','none',6)+E(352,218,30,13,WOOD2)+E(352,214,24,9,'#d99a3a')
 +G('bread',P('M160 218c-14-40 22-56 72-56s86 16 72 56c-20 18-124 18-144 0z','#c98a45')+P('M170 212c-10-30 20-42 62-42s72 12 62 42c-20 12-104 12-124 0z','#f0d6a2',2,'#c98a45')+[[190,186],[212,202],[250,180],[276,198],[262,212],[202,178]].map(p=>E(p[0],p[1],4,2.6,'#d9b474','none',0)).join('')+E(232,198,40,14,'#b5672f','none',0,'class="soak"'))
 +G('meat',P('M200 190c-4-20 16-28 36-26s34 14 28 28c-16 10-48 10-64-2z','#a8552c')+P('M212 180c8-8 18-10 30-8','none',4,'#d98a4e')),
well:()=>'<rect width="400" height="112" fill="#cfe6f3"/><rect class="cold" width="400" height="112" fill="#dfe6ee"/><rect y="110" width="400" height="170" fill="#b58a58"/><rect y="176" width="400" height="104" fill="#9a7146"/>'+P('M0 111H400','none',5,'#7c9147')+[[36,150],[62,214],[212,148],[236,238],[30,250],[376,150]].map(p=>E(p[0],p[1],9,6,'#c9a777','none',0)).join('')
 +R(98,84,96,200,'#4a4038')+[0,1,2,3,4,5,6].map(i=>R(82,82+i*29,22,29,i%2?STONE:STONE2,3,I,2.5)+R(188,82+i*29,22,29,i%2?STONE2:STONE,3,I,2.5)).join('')+'<rect x="106" y="218" width="80" height="66" fill="#58a6cf"/>'+P('M106 220q10-7 20 0t20 0 20 0 20 0','none',4,'#dff1fa')
 +P('M92 82V30M200 82V30M84 32H208','none',8,WOOD2)+P('M146 34V174','none',4,'#d8bd84')+P('M130 176h32l-4 30h-24z',WOOD)+P('M130 176c4-14 28-14 32 0','none',3)
 +G('hotday',sun(268,42,19)+G('fade',TAG(268,92,'여름',54,'#e07b2c','#fff')))+G('coldday',[[246,22],[274,40],[292,14],[256,58],[300,62]].map(([x,y])=>P(`M${x-8} ${y}h16M${x-4} ${y-7}l8 14M${x+4} ${y-7}l-8 14`,'none',3,'#5d86b8')).join('')+TAG(268,92,'겨울',54,'#5d86b8','#fff'))
 +G('fade',thermo(350,6,'air1')+thermo(350,160,'air2')+TAG(284,196,'늘 비슷해요',98)),
red:()=>'<rect width="400" height="280" fill="#efe2c0"/>'+P('M0 252H400V285H0z','#c9b487')+P('M196 34H392','none',9,WOOD2)
 +G('cloth',P('M232 34h112v104c-20 8-36-6-56 0s-38 8-56 0z','','2.5',I,'class="dye"')+P('M262 40v86M290 40v88M318 40v88','none',2,'#00000022'))
 +P('M206 176h164l-14 78H220z',WOOD)+P('M212 206h152M217 234h142','none',4,'#6d7480')+E(288,176,82,17,WOOD2)+`<ellipse class="bath" cx="288" cy="177" rx="70" ry="11.500"/>`
 +G('ask',R(40,190,118,62,WOOD,4)+R(34,180,130,16,WOOD2,4)+P('M72 197v54M126 197v54','none',5,'#6d7480')+R(54,162,92,18,'#c3202b',7)+R(58,145,84,17,'#a81a26',7)+R(54,128,90,17,'#c3202b',7)+TAG(99,98,'귀한 빨간 천',112))
 +G('fade',P('M-4 58C50 62 92 86 146 78M70 74c10 22 8 40 26 52','none',9,WOOD2)+[[34,42,-30],[84,58,20],[140,60,-14],[118,132,60],[58,104,120]].map(([x,y,a])=>`<g transform="translate(${x} ${y}) rotate(${a})">${P('M0 22C-18 16-8 8-16 2-18-8-6-8-8-18-4-28 4-28 8-18 6-8 18-8 16 2 8 8 18 16 0 22z','#6f9440',2.5)}${P('M0 20V-16','none',2,'#4d6b2a')}</g>`).join('')+TAG(94,206,'참나무에 사는 벌레',148,'#fff6e2',I,15))
 +[[24,62],[52,66],[106,80],[126,82],[78,92],[86,108]].map(([x,y],i)=>G('fade',C(x,y,8,'#8e2230')+C(x-2.5,y-2.5,2.2,'#e59aa0','none',0))+G('bug',C(x,y,8,'#8e2230')+C(x-2.5,y-2.5,2.2,'#e59aa0','none',0),`style="--x:${288-x+(i-2.5)*18}px;--y:${168-y}px;animation-delay:${(1+i*.13).toFixed(2)}s"`)).join(''),
merlon:()=>{const a=.6,fx=GX+GR*Math.sin(a),fy=GY-GR*Math.cos(a),u=GT-78;return SKY+`<g transform="translate(${fx.toFixed(1)} ${fy.toFixed(1)}) rotate(${(a*57.3).toFixed(1)})">${P('M-9 3V-9h18V3z',STONE,2.2)}${P('M-12-8L0-17 12-8z','#c3342b',2.2)}</g>`+C(GX,GY,GR,LEAF,I,4)+R(GX-26,u,42,82,STONE)+P(`M${GX-32} ${u}v-14h12v7h10v-7h10v7h10v-7h12v14z`,STONE)+P(`M${GX-26} ${u+26}h42M${GX-26} ${u+52}h42`,'none',2,'#b39d6c')
 +G('ask',P(sight(8,150),'none',4,'#c3342b','stroke-dasharray="9 7"')+TAG(272,78,'먼 마을이 안 보여요',164)+P(`M290 95L${(fx+2).toFixed(0)} ${(fy-30).toFixed(0)}`,'none',3,'#b98a2c'))
 +G('fade',P(sight(8,30),'none',3,'#c3342b','stroke-dasharray="6 6"')+P(sight(84,14),'none',4,'#2f7d4b','stroke-dasharray="9 7"')+TAG(272,92,'높은 곳: 약 10킬로미터',186,'#2f7d4b','#fff',16)+TAG(120,246,'땅에서: 약 4킬로미터',168,'#c3342b','#fff',16))
 +G('eye',P('M-14 0C-8-9 8-9 14 0 8 9-8 9-14 0z','#fff')+C(2,0,5,I),`style="--ax:${EX}px;--ay:${GT-8}px;--by:${GT-84}px"`)},
drop:()=>SKY+P('M-5 238H405V285H-5z',LEAF)+P('M44 238V32M356 238V32','none',12,WOOD2)+P('M30 32H370','none',10,WOOD2)+G('flapL',P('M60 104H196','none',9,WOOD))+G('flapR',P('M204 104H340','none',9,WOOD))
 +G('fall',P('M92 98c-14-20-6-44 22-50 30-6 50 14 46 34 0 10-6 16-12 16z','#b9ac8c')+P('M108 64c8-6 16-6 24-3','none',4,'#e6dcc0'))+G('fall',P('M258 98c-7-9-2-22 11-23 14 0 19 13 13 23z','#b9ac8c')+P('M264 84c3-2 5-3 9-2','none',3,'#e6dcc0'))
 +G('ask',TX(125,90,'큰 돌',18)+TX(270,68,'작은 돌',18))+G('dust',[[80,237],[172,237],[248,238],[294,238]].map(p=>E(p[0],p[1],13,7,'#e9ddba','#b39d6c',2)).join('')+TX(126,164,'쿵!',28,'#b3491f')+TX(270,194,'톡!',22,'#b3491f')+TAG(200,32,'거의 같이 땅에!',146))};
// ---- 넓은 안마당의 다섯 장
const RN=[250,163,76],rq=(y,t,r,d=0)=>{const a=t*Math.PI/180;return [(200+r*Math.sin(a)).toFixed(1),(y-43*(t+90)/180+r*.17*Math.cos(a)+d).toFixed(1)]},rl=(y,a,b,r,d=0)=>{const L=[];for(let i=0;i<=12;i++)L.push(rq(y,a+(b-a)*i/12,r,d).join(' '));return L},
rung=y=>[-66,-44,-22,0,22,44,66].map(t=>rq(y,t,90));
const CV=(x,c)=>P(`M${x-34} 60h68v84c-11 7-23-5-34 0s-23 7-34 0z`,c,3)+P(`M${x-12} 68v66M${x+12} 68v68`,'none',2,'#00000022')+[-26,26].map(d=>R(x+d-3,53,6,15,'#c79a5e',1.5,I,1.5)).join('');
const RF=(x,y,w,e)=>{const l=Math.hypot(w,e-y),a=w/l,b=(e-y)/l,n=Math.round(l/19);let o=R(x-w+14,e-6,2*w-28,242-e,'#f1dfb6')+P(`M${x-w+8} ${e}L${x} ${y+5}L${x+w-8} ${e}z`,'#f1dfb6',0)+P(`M${x-w+14} 236V${e-4}M${x+w-14} 236V${e-4}`,'none',7,WOOD2);for(const s of[-1,1])for(let i=n-1;i>=0;i--){const d=i*l/n,k=l/n*1.42,p=`M${(x+s*a*d+s*b*2).toFixed(1)} ${(y+b*d-a*2).toFixed(1)}L${(x+s*a*(d+k)+s*b*8).toFixed(1)} ${(y+b*(d+k)-a*8).toFixed(1)}`;o+=P(p,'none',10)+P(p,'none',5.4,i%2?'#b2563d':'#c56a4b')}return o+E(x,y-3,8,7,'#a44c35')};
const man=(x,y,h,c)=>`<g transform="translate(${x} ${y}) scale(${(h/100).toFixed(3)})">${P('M-9 0V-40M9 0V-40','none',11,'#5b4632')+P('M-19-38C-21-66-14-76 0-76S21-66 19-38z',c,4)+C(0,-88,12,'#f0c9a0',I,4)+P('M-12-90C-12-104 12-104 12-90 6-96-6-96-12-90z',WOOD2,3)}</g>`;
const rub=[[158,70,17,12],[192,64,15,11],[226,72,18,12],[252,60,12,10],[146,96,12,10],[176,94,16,11],[210,98,15,12],[244,96,15,11],[158,122,16,12],[192,124,15,11],[226,126,16,12],[254,122,11,11],[146,150,12,11],[176,150,16,12],[210,152,16,11],[243,152,15,12],[160,178,17,12],[194,180,15,12],[227,180,16,11],[253,178,11,11],[147,206,12,11],[177,206,16,12],[211,208,16,12],[245,206,14,12],[162,232,17,11],[197,234,15,10],[231,233,17,11]];
Object.assign(PIC,{
fill:()=>SKY+P('M-5 246H405V285H-5z',LEAF)+`<rect x="130" y="50" width="140" height="196" fill="#d6c296"/>`+rub.map(([x,y,a,b],i)=>G('drops',E(x,y,a,b,['#b5a67f','#a39a86','#c2ad7c'][i%3],'#7d7257',2.2),`style="transition-delay:${(.9+(rub.length-i)*.045).toFixed(2)}s"`)).join('')
 +[0,1,2,3,4,5].map(i=>R(90,50+i*32.67,i%2?40:46,32.67,i%2?STONE:STONE2,3,I,2.6)+R(i%2?270:264,50+i*32.67,i%2?40:46,32.67,i%2?STONE2:STONE,3,I,2.6)).join('')
 +G('cover',wall(90,50,310,246,32.67,60)+P('M90 50H310V246H90z','none',3)+TX(200,156,'?',84,'#8a7444'))+man(46,248,112,'#4f7fb0')
 +G('fade late',TAG(200,27,'작은 돌과 석회 반죽',168,'#8a5a2e','#fff')+P('M340 128L292 152','none',4,'#fff6e2')+TAG(350,120,'다듬은 돌',86)),
tile:()=>SKY+P('M-5 236C90 230 300 230 405 236V285H-5z',LEAF)+[[20,60],[52,30],[88,64],[130,40],[176,62],[214,36],[232,92],[376,40],[388,96],[348,24]].map(([x,y])=>P(`M${x} ${y}l-5 15`,'none',3,'#6fb1d6')).join('')
 +RF(102,118,86,152)+RF(300,54,72,152)+[102,300].map(x=>P(`M${x-22} 235c-7-20 4-29 15-33l-5-9h24l-5 9c11 4 22 13 15 33z`,'#dcc494')).join('')
 +G('ask',TAG(102,262,'조금 기운 지붕',122)+TAG(300,262,'많이 기운 지붕',122))
 +G('fade d1',P('M312 50L388 150M288 50L212 150','none',6,'#2f8fd8')+P('M388 150v34M212 150v34','none',5,'#2f8fd8')+P('M380 176l8 11 8-11M204 176l8 11 8-11','none',5,'#2f8fd8'))
 +G('fade d2',P('M214 112C196 106 184 110 168 122','none',5,'#5b7f9c')+P('M180 108l-13 14 18 3','none',5,'#5b7f9c'))
 +G('fade late',[[128,158],[126,174],[118,166],[116,184]].map(([x,y])=>P(`M${x} ${y-8}c5 7 6 13 0 13s-5-6 0-13z`,'#4fa9e2',1.8,'#2a6f9f')).join('')+TAG(102,262,'바람에 밀려 틈으로',156)+TAG(300,262,'얼른 흘러내려요',138)),
gran:()=>SKY+'<rect y="232" width="400" height="50" fill="#9a7146"/>'+P('M-5 232H405','none',5,'#7c9147')+[[40,250],[96,262],[150,252],[206,264],[262,252],[318,263],[368,250]].map(([x,y])=>P(`M${x} ${y-7}c5 7 6 13 0 13s-5-6 0-13z`,'#6fb1d6',1.6,'#3f7ea6')).join('')
 +[[104,0],[200,0],[296,0]].map(([x])=>P(`M${x-13} 234L${x-9} 200H${x+9}L${x+13} 234z`,STONE2)+R(x-20,190,40,12,STONE,5)).join('')
 +R(76,176,248,14,WOOD)+P('M86 176V104H314V176z','#f1dfb6')+P('M100 176C120 128 160 118 200 118S282 130 300 176z','#e3b04a')+[[150,146],[176,134],[204,130],[232,138],[258,152],[190,156],[222,160],[160,166],[250,168],[128,166],[276,168]].map(([x,y])=>E(x,y,4.4,2.6,'#c48a2c','none',0)).join('')
 +P('M86 176V104M314 176V104','none',9,WOOD2)+P('M56 112L118 44H282L344 112z','#dcb865')+P('M78 98H322M96 78H304M112 60H288','none',2.4,'#b08c3c')+TX(200,160,'곡식',18,'#6b4413')
 +[[0,204,0],[20,220,.7],[-10,212,1.4]].map(([x,y,d])=>G('blow',P(`M${30+x} ${y}h62c12 0 12-13 2-13`,'none',5,'#4d96c4'),`style="animation-delay:${d}s"`)).join('')
 +G('fade late',TAG(316,260,'바람이 지나가요',134,'#4d96c4','#fff',16)+TAG(64,260,'축축한 땅',84)),
stable:()=>'<rect width="400" height="280" fill="#d9c39a"/>'+[0,1,2,3,4,5,6].map(i=>P(`M${i*66+6} 0V214`,'none',2.4,'#b99d6b')).join('')+P('M-5 236C60 226 120 240 190 232S330 228 405 236V285H-5z','#e3bf5c',3,'#b98a2c')+P('M20 252l16-8M70 262l18-5M124 256l14-9M206 262l18-7M286 256l16-8M340 264l18-6','none',3,'#b98a2c')
 +P('M284 118C306 128 310 168 302 216 296 206 292 200 288 188 286 164 284 140 278 124z','#4a2f1c')
 +P('M176 166C180 190 178 206 174 240L178 250H160L163 240 160 196z','#7c4e2a')+P('M240 172C232 192 226 204 232 220L222 240 226 248 238 246 246 222C250 206 256 196 258 184z','#7c4e2a')
 +P('M268 110C286 116 291 136 285 156 281 172 271 180 269 192L273 208 266 240 270 250H250L253 240 256 210C250 194 240 186 236 174 210 184 182 182 164 172L163 206 159 240 163 250H143L147 240 147 206C143 186 136 170 131 152 121 149 112 146 104 140 98 156 90 168 80 178 71 185 59 180 59 169 62 152 72 134 83 116L84 99 95 109C107 94 124 90 140 101 160 111 180 105 200 109 226 113 250 102 268 110z','#a8693a')
 +P('M94 108C108 92 126 88 144 101 138 110 132 118 130 130 122 122 112 116 100 118 92 124 84 122 86 112z','#4a2f1c',2.4)+P('M80 134q7 7 14 1','none',3.6)+C(67,171,2.6,I,'none',0)+P('M62 180q8 1 12-4','none',2.4)
 +P('M143 250h20M250 250h20M160 250h18M224 249h13','none',7,'#33261b')+G('zz',TX(52,104,'쿨',22,'#5b4632')+TX(30,76,'쿨',28,'#5b4632'))
 +G('fade',C(245,166,17,'none','#c3342b',5)+P('M260 156L288 122','none',4,'#c3342b')+C(328,84,60,'#fff6e2','#c3342b',5)
 +'<g transform="translate(14 4)">'+P('M322 22C334 32 344 26 340 42L338 70C346 78 344 94 332 96 320 96 314 86 318 74L324 48C318 40 316 28 322 22z','#f4ead2')+P('M316 105C324 100 340 100 347 106L340 124 339 136H325L324 124z','#f4ead2')+'</g>')
 +G('fade',P('M336 100L318 116','none',0)+TX(295,72,'무릎뼈',14)+G('cap2',P('M322 104L334 114','none',4,'#c98a45')+E(320,94,8,12,'#f0b62f')))+G('fade late',TAG(328,164,'찰칵! 잠겼어요',126,'#c3342b','#fff',16)),
bed:()=>SKY+[[34,24],[84,40],[136,20],[176,46],[232,26],[282,42],[330,20],[376,40]].map(([x,y],i)=>G('rain',P(`M${x} ${y}v20`,'none',4.5,'#4d96c4'),`style="animation-delay:${(i%4*.22).toFixed(2)}s"`)).join('')
 +'<rect x="0" y="176" width="198" height="106" fill="#8d6238"/><rect class="flood" x="0" y="176" width="198" height="106" fill="#4d96c4"/>'+P('M0 176H198','none',5,'#6b4a2a')
 +P('M202 285V232H222L246 146H354L378 232H400V285z','#8d6238',0)+P('M202 232H222L246 146H354L378 232H400','none',5,'#6b4a2a')
 +[[98,176,'sad'],[300,146,'']].map(([x,y,k])=>P(`M${x} ${y}C${x-2} ${y+18} ${x-22} ${y+22} ${x-30} ${y+44}M${x} ${y}C${x+4} ${y+22} ${x-4} ${y+36} ${x+2} ${y+58}M${x} ${y}C${x+4} ${y+18} ${x+22} ${y+22} ${x+32} ${y+42}M${x-14} ${y+24}l-14 2M${x+16} ${y+22}l14 0`,'none',4.5,'#f3e6c8')+G(k||'glad',P(`M${x} ${y}C${x-3} ${y-20} ${x+3} ${y-34} ${x} ${y-56}`,'none',7,'#4f7f35')+P(`M${x} ${y-20}C${x-18} ${y-46} ${x-44} ${y-40} ${x-50} ${y-26} ${x-36} ${y-12} ${x-16} ${y-8} ${x} ${y-20}zM${x} ${y-28}C${x+18} ${y-54} ${x+44} ${y-48} ${x+50} ${y-34} ${x+36} ${y-20} ${x+16} ${y-16} ${x} ${y-28}zM${x} ${y-50}C${x-16} ${y-68} ${x-8} ${y-84} ${x+2} ${y-88} ${x+14} ${y-80} ${x+16} ${y-64} ${x} ${y-50}z`,'#7fb04a'),`style="transform-origin:${x}px ${y}px"`)).join('')
 +P('M200 0V285','none',5,'#fff6e2')+TAG(56,20,'평평한 땅',88)+TAG(346,20,'높인 땅',88)
 +G('fade late',P('M238 160C232 184 226 206 212 224M208 212l3 14 13-5M362 160C368 184 374 206 388 224M392 212l-3 14-13-5','none',5,'#4d96c4')+TAG(98,262,'물에 잠긴 뿌리',122,'#c3342b','#fff',16)+TAG(300,262,'숨 쉬는 뿌리',108,'#2f7d4b','#fff',16))
 +[[264,192],[288,214],[318,208],[336,190],[276,176]].map(([x,y],i)=>G('bub',C(x,y,5.5,'#e8f6fd','#5d9cc4',2),`style="animation-delay:${(1.6+i*.3).toFixed(1)}s"`)).join(''),
postern:()=>'<rect width="400" height="280" fill="#a9c16c"/>'+P('M176 285C180 262 184 244 184 224H216C216 244 222 262 226 285z','#dcc48e',2.5,'#b39d6c')+P('M250 62C254 30 300 10 405 4V24C320 26 278 38 274 62z','#dcc48e',2.5,'#b39d6c')
 +P('M72 58H328V222H72z','#d9c494',4)+P('M96 82H304V198H96z','#b9cc7e',3)+[[72,58],[328,58],[72,222],[328,222]].map(([x,y])=>C(x,y,24,STONE2)+C(x,y,14,STONE,I,2.4)).join('')
 +R(118,96,64,40,'#4b6791',3)+P('M118 116H182','none',2.5)+R(236,156,54,30,'#b0603f',3)+P('M236 171H290','none',2.5)+C(252,112,13,'#7f9f45')+C(136,168,13,'#7f9f45')
 +R(172,196,56,30,'#dcc48e',2,'#b39d6c',2)+C(166,212,17,STONE2)+C(234,212,17,STONE2)+R(250,54,24,32,'#dcc48e',2,'#b39d6c',2)
 +P('M150 252C168 240 176 258 196 248S232 240 250 254','none',22,'#5b4632')+P('M150 252C168 240 176 258 196 248S232 240 250 254','none',15,WOOD)+P('M172 250l-12-16M214 246l12-16','none',6,WOOD2)+TAG(312,256,'나무가 쓰러졌어요',146,'#c3342b','#fff',16)
 +G('ask',TAG(72,256,'어디로 나갈까요?',130,'#fff6e2','#33261b',16))+G('fade',P('M202 180C204 140 256 140 262 92L262 60C266 34 310 18 392 14','none',5,'#2f7d4b','stroke-dasharray="9 8"')+P('M206 38L246 62','none',4,'#2f7d4b')+TAG(172,30,'작은 뒷문',86,'#2f7d4b','#fff',16))
 +G('walker',C(0,0,11,'#f0c9a0')+P('M-11-2C-11-16 11-16 11-2 5-7-5-7-11-2z',WOOD2,2.4)+C(9,8,6,'#c98a45',I,2.4))});
export const pic=(k,s)=>`<svg class="qp ${k}${s?' sol':''}" viewBox="0 0 400 280" role="img" aria-label="${(QUIZ.find(q=>q.k===k)||{}).t||'그림'}">${PIC[k]()}</svg>`;
export const QUIZ=[
{k:'mill',g:'숨은 원리',t:'바람을 마주 보는 풍차',s:'풍차 날개는 바람을 정면으로 받아야 잘 돌아요.',q:'그런데 바람의 방향이 바뀌면 어떻게 했을까요?',w:'처음 나온 풍차는 나무 집을 통째로 돌렸어요. 뒤에 나온 탑 풍차는 지붕만 돌려도 날개가 따라 돌아서, 다시 바람을 정면으로 받아요.',a:'탑 풍차는 지붕만 돌려서 바람을 마주 봐요.',
src:'유럽의 초기 풍차는 몸통 전체를 돌리는 기둥 풍차(post mill). 탑 풍차(tower mill)는 지붕만 돌려 날개를 바람 쪽으로 맞춤. 초기에는 뒤쪽 긴 막대로 지붕을 돌림 (Wikipedia: Tower mill, Windmill)'},
{k:'page',g:'옛날 이야기',t:'기사가 되는 첫걸음',s:'기사가 되고 싶은 아이는 일곱 살 무렵 성에 들어왔어요.',q:'맨 먼저 무엇을 배웠을까요?',w:'처음에는 식탁에서 시중을 들고 심부름을 하며 예절을 익혔어요. 몸이 자라면서 말과 창을 다루는 훈련이 늘어났지요.',a:'기사가 되는 첫걸음은 싸움이 아니라 예절이었어요.',
src:'일곱 살 무렵 시동(page), 열네 살 무렵 종자(squire), 스물 안팎 기사. 나이는 정해진 법이 아니라 대체로 그랬다는 뜻 (Wikipedia: Page, Squire · World History Encyclopedia: How to Become a Medieval Knight)'},
{k:'wood',g:'숨은 원리',t:'나무가 남긴 무늬',s:'성에 쓰인 나무 기둥을 보고 언제 벤 나무인지 알아낼 수 있어요.',q:'어떻게 알아낼까요?',w:'나무를 자른 자리에는 해마다 하나씩 생긴 둥근 줄무늬가 있고, 잘 자란 해에는 줄 사이가 넓어요. 그래서 나이를 아는 나무와 무늬를 맞추면 벤 해를 알 수 있어요.',a:'나이테는 나무가 해마다 남긴 일기예요.',
src:'연륜연대: 나이테의 넓고 좁은 차례를 기준 자료와 맞춰 벤 해를 찾음 (Historic England 성 목재 보고서: Prudhoe, Lancaster, White Tower)'},
{k:'lime',g:'숨은 원리',t:'말랑한 반죽, 단단한 벽',s:'돌 사이에 바른 석회 반죽은 처음에는 말랑해요. 그런데 햇볕이 들지 않는 그늘에서도 단단해져요.',q:'왜 그럴까요?',w:'석회 반죽은 공기 속의 이산화탄소를 조금씩 받아들여 다시 돌로 변해요. 그래서 아주 천천히 굳어요.',a:'석회 반죽은 공기를 만나 다시 돌이 돼요.',
src:'소석회가 이산화탄소와 만나 탄산칼슘(석회석 성분)이 되며 굳음. 시멘트보다 느림 (Rodriguez-Navarro 외, 석회 탄산화 총설 · RILEM 보고서)'},
{k:'scaf',g:'옛날 이야기',t:'성벽에 난 네모난 구멍',s:'오래된 성벽을 보면 네모난 구멍이 줄지어 뚫려 있어요.',q:'이 구멍은 왜 생겼을까요?',w:'높은 벽을 쌓을 때 벽에 통나무를 꽂고 그 위에 널빤지를 깔아 딛고 섰어요. 일을 마치고 통나무를 빼면 구멍이 남아요.',a:'성벽의 네모난 구멍은 일꾼들이 딛고 선 발판 자국이에요.',
src:'비계 구멍(putlog hole). 로마 시대부터 쓴 방법이고 보마리스 성 등에 지금도 남아 있음 (Wikipedia: Putlog hole)'},
{k:'smithy',g:'숨은 원리',t:'쇠공과 쇠고리',s:'쇠공이 쇠고리에 걸려서 지나가지 못해요. 그런데 고리를 뜨겁게 달구면 공이 쏙 빠져요.',q:'왜 그럴까요?',w:'쇠고리가 뜨거워지면 사진을 크게 늘린 것처럼 통째로 커져요. 그래서 구멍도 함께 커져요. 진짜로는 아주 조금이에요.',a:'쇠고리를 달구면 구멍도 같이 커져요.',
src:'고체의 열팽창: 구멍도 같은 비율로 커짐(고리와 공 실험). 그림은 알아보기 쉽게 크게 그림'},
{k:'port',g:'옛날 이야기',t:'구멍이 숭숭 난 창살문',s:'창살문은 성을 지키는 문인데 구멍이 숭숭 나 있어요.',q:'왜 판자로 꽉 막지 않았을까요?',w:'창살문을 내려 길을 막아도 틈으로 밖이 보여요. 그래서 누가 왔는지 살피며 성을 지킬 수 있었어요.',a:'창살문은 닫혀 있어도 밖이 보이는 문이에요.',
src:'격자 사이로 밖을 살피고 지킴 (PBS NOVA: Gatehouse · Curriculum Visions: portcullis). 가볍고 나무가 덜 드는 이점도 있음'},
{k:'table',g:'옛날 이야기',t:'옛날 잔칫상의 접시',s:'옛날 성의 잔칫상에는 고기를 덜어 먹는 특별한 접시가 있었어요.',q:'무엇으로 만든 접시였을까요?',w:'며칠 지나 단단해진 빵을 두툼하게 썰어 접시처럼 썼어요. 고기 국물이 스며든 빵은 나중에 먹거나 나누어 주기도 했어요.',a:'옛날 잔칫상에는 먹을 수 있는 빵 접시가 있었어요.',
src:'빵 접시(trencher). 14세기부터 나무·금속 접시로 바뀜 (Wikipedia: Trencher · World History Encyclopedia: Food in an English Medieval Castle). 가난한 이에게 나누어 준 일은 널리 전하지만 기록이 많지 않아 ‘나누어 주기도’로 씀'},
{k:'well',g:'숨은 원리',t:'여름에도 시원한 우물물',s:'무더운 여름에도 깊은 우물의 물은 시원해요.',q:'왜 그럴까요?',w:'깊은 땅속은 여름에도 겨울에도 온도가 거의 그대로예요. 여름에는 바깥이 훨씬 더워지니까 우물물이 시원하게 느껴져요. 깊은 동굴이 여름에 서늘한 것도 같은 까닭이에요.',a:'우물물이 차가워진 게 아니라 바깥이 더워진 거예요.',
src:'얕은 물은 철 따라 바뀌지만, 10미터쯤 되는 깊이에서는 한 해 동안 1도 안팎만 바뀜 (USGS 델라웨어 지하수 온도 조사: 35피트에서 56.0~57.8°F)'},
{k:'red',g:'옛날 이야기',t:'귀하고 비싼 빨간 천',s:'옛날에는 새빨간 천이 아주 귀하고 비쌌어요.',q:'왜 그랬을까요?',w:'참나무에 붙어사는 작은 벌레를 모아 말려서 빨간 물감을 얻었어요. 벌레를 아주 많이 모아야 해서 무척 비쌌지요.',a:'옛날의 귀한 빨간 천은 작은 벌레가 물들였어요.',
src:'케르메스(kermes): 지중해 참나무에 사는 깍지벌레 암컷을 말려 얻은 물감. 중세의 가장 귀한 모직물에 씀 (Wikipedia: Kermes, Scarlet · FIT Fashion History)'},
{k:'merlon',g:'숨은 원리',t:'높은 곳에서는 더 멀리',s:'앞을 가리는 것이 없는 들판에서도 높이 올라가면 더 멀리 보여요.',q:'왜 그럴까요?',w:'지구는 커다란 공처럼 둥글어서 먼 곳은 굽은 땅 너머로 가려져요. 높이 올라가면 그 너머까지 볼 수 있어요.',a:'높은 곳에 오르면 둥근 지구의 더 먼 곳까지 보여요.',
src:'지평선까지의 거리는 약 3.57 × √(눈높이 m) 킬로미터. 아이 눈높이 1.2m 약 3.9km, 이 성벽 위 눈높이 약 7.3m 약 9.6km. 그림의 굽은 땅은 크게 과장함'},
{k:'drop',g:'숨은 원리',t:'큰 돌과 작은 돌',s:'큰 돌과 작은 돌을 같은 높이에서 함께 떨어뜨려요.',q:'큰 돌이 훨씬 먼저 떨어질 것 같지요?',w:'그런데 두 돌은 거의 같이 떨어져요. 지구가 큰 돌을 더 세게 끌어당기지만, 큰 돌은 움직이게 하기도 그만큼 더 어렵거든요.',a:'무거운 돌도 가벼운 돌도 거의 같이 떨어져요.',
src:'떨어지는 빠르기는 무게와 상관없음(갈릴레이, 뉴턴). 돌처럼 공기의 방해가 작은 물건에 맞는 말이라 ‘거의’로 씀'},
{k:'fill',g:'옛날 이야기',t:'두꺼운 벽의 속',s:'성벽은 어른 두 명이 길게 누운 것만큼 두꺼워요. 겉에는 네모난 돌이 반듯하게 쌓여 있지요.',q:'속까지 모두 네모난 돌일까요?',w:'네모나게 다듬은 돌은 양쪽 겉에만 쌓았어요. 그 사이는 다듬지 않은 작은 돌과 석회 반죽으로 채웠어요. 다듬을 돌이 줄어서 두꺼운 벽도 더 빨리 쌓을 수 있었어요.',a:'겉은 다듬은 돌, 속은 작은 돌과 석회 반죽!',
src:'중세 성벽은 양쪽 겉에 다듬은 돌을 쌓고 속은 막돌과 석회 반죽으로 채움 (World History Encyclopedia: Medieval Castle · Wikipedia: Rubble masonry). 이 마을의 새 성벽 두께는 3.2미터'},
{k:'spiral',g:'옛날 이야기',t:'탑을 감은 길',s:'프랑스 쿠시 성의 높은 탑에는 작은 구멍들이 있었어요. 구멍은 탑을 빙글빙글 돌며 꼭대기까지 이어졌지요.',q:'무엇을 하던 구멍일까요?',w:'나무를 꽂아 발판을 놓던 구멍이에요. 옛 건물을 연구한 한 건축가는, 이 발판이 탑을 감아 오르는 완만한 길이었고 그 길로 돌과 나무를 올렸을 거라고 생각했어요.',a:'빙 돌아서 가면 높은 탑도 완만한 길!',
src:'비올레르뒤크 《프랑스 중세 건축 사전》 5권 "Échafaud"(비계): 쿠시 성 큰 탑에 나선으로 이어진 비계 구멍이 있고, 기울기가 완만한 나선 길로 모든 재료를 올릴 수 있었다고 풀이함. 구멍은 관찰, 비탈길로 썼다는 것은 그의 풀이라 "생각했어요"로 적음. 쿠시 성은 1220년대에 지었고 큰 탑은 1917년에 부서져 "있었어요"로 적음 (Wikipedia: Château de Coucy)'},
{k:'vat',g:'숨은 원리',t:'꺼내면 색이 바뀌는 천',s:'파란 물감 통에서 막 꺼낸 천은 파랗지 않고 누르스름해요. 바람을 쐬면 초록빛이 돌다가 파랗게 변하지요.',q:'통 속에서는 왜 파랗지 않을까요?',w:'대청이라는 풀로 만든 물감은 통 속에 녹아 있을 때 누르스름해요. 천에 스며든 물감이 공기를 만나야 파란색으로 바뀐답니다.',a:'파란색은 통 밖에서, 공기를 만나 나타나요!',
src:'Wikipedia "Vat dye": 통 속에서는 노랗다가 공기가 닿으면 초록을 거쳐 파랑이 됨("it changes from yellow, in the dyebath, to green and then blue as the air hits it"). "Isatis tinctoria": 대청 잎에서 얻는 파란 물감이 이 방식이며, 유럽 염색의 세 기둥은 대청(파랑), 웰드(노랑), 꼭두서니(빨강)'},
{k:'tile',g:'숨은 원리',t:'지붕이 비탈진 까닭',s:'창고 지붕도, 마구간 지붕도 비탈져 있어요. 평평하면 만들기 더 쉬울 텐데요.',q:'왜 비탈지게 만들었을까요?',w:'지붕이 조금만 기울면 빗물이 천천히 흘러요. 그러면 바람에 밀려 기와 틈으로 들어가기 쉽지요. 많이 기울면 빗물이 얼른 흘러내린답니다.',a:'많이 기운 지붕은 빗물이 타고 내려가는 미끄럼틀이에요!',
src:'Viollet-le-Duc 「Tuile」: 비탈이 아주 완만하면 바람에 날린 가랑비가 기와 사이로 들어감("Si la pente est très-faible, par les temps de pluie fine chassée par le vent, l\'eau s\'introduit entre les tuiles"). 비탈은 물이 잘 흐를 만큼 넉넉해야 함'},
{k:'gran',g:'숨은 원리',t:'발이 달린 창고',s:'이 곡식 창고는 받침돌 위에 올려서 땅에 닿지 않아요.',q:'왜 바닥을 띄웠을까요?',w:'땅의 축축한 기운이 마루에 바로 닿지 않고, 마루 밑으로 바람도 지나가요. 그래서 곡식이 눅눅해지지 않게 지킬 수 있어요.',a:'바람이 지나가면 곡식이 보송보송해요!',
src:'바닥을 띄우면 아래로 바람이 통해 곡식이 눅눅해지는 것을 줄임. 약 11,000년 전 요르단 창고에도 띄운 바닥이 있었음 (Scientific American 2009 · Historic England: Hungerford granary). 버섯 모양 받침돌은 주로 17세기 뒤의 것이라 그 이름은 쓰지 않음'},
{k:'stable',g:'숨은 원리',t:'서서 조는 말',s:'말은 선 채로 꾸벅꾸벅 졸 때가 많아요.',q:'다리에 힘이 빠져서 넘어지지 않을까요?',w:'말은 뒷다리의 무릎뼈를 자물쇠처럼 걸어 잠글 수 있어요. 그러면 다리가 굽지 않아서 힘을 거의 들이지 않고 서 있어요. 깊은 잠을 잘 때는 말도 바닥에 누워요.',a:'다리를 찰칵 잠그고 서서 졸아요!',
src:'말의 버팀 장치(stay apparatus): 무릎뼈를 넓적다리뼈의 턱에 걸어 뒷다리가 굽지 않게 함. 깊은 잠(렘수면)은 누워서 잠 (Wikipedia: Stay apparatus · PMC1571089 · The Horse)'},
{k:'bed',g:'숨은 원리',t:'숨 쉬는 뿌리',s:'이 텃밭은 흙을 땅보다 높이 쌓아서 만들었어요.',q:'왜 흙을 높였을까요?',w:'뿌리도 흙 사이의 공기로 숨을 쉬어요. 흙이 물에 오래 잠기면 뿌리가 숨을 쉬기 어려워요. 흙을 높이면 비가 많이 와도 남는 물이 아래로 빠져요.',a:'물이 잘 빠지면 뿌리가 숨을 쉬어요!',
src:'뿌리는 흙 알갱이 사이의 산소로 호흡하고, 높인 두둑은 물에 잠긴 시간을 줄임 (University of Missouri Extension G6985 · Cornell: Raised Beds)'},
{k:'postern',g:'옛날 이야기',t:'뒤쪽의 작은 문',s:'이 성에는 크고 멋진 성문이 있어요. 그런데 뒤쪽 벽에 작은 문이 하나 더 있어요.',q:'왜 문을 하나 더 냈을까요?',w:'큰 성문 앞이 막혀도 작은 문으로 드나들 수 있어요. 눈에 잘 띄지 않는 곳에 있어서 조용히 오가기 좋고, 문이 작아서 지키기도 쉬웠어요.',a:'작은 뒷문은 성의 또 다른 길!',
src:'포스턴(postern): 성 뒤쪽이나 눈에 덜 띄는 곳에 낸 작은 문. 작아서 지키기 쉬움 (Wikipedia: Postern · Castles and Manor Houses: Gates)'}];
export const quizOf=k=>QUIZ.find(q=>q.k===k);
const CSS=`.qp{display:block;width:100%;height:100%;border-radius:14px;background:#efe2c0;font-family:inherit}
.qp g{transform-box:view-box}.qp .ask{opacity:1;transition:opacity .35s}.qp.sol .ask{opacity:0}.qp .fade{opacity:0;transition:opacity .6s}.qp.sol .fade{opacity:1}.qp.sol .late{transition-delay:2.1s}
.qp .up{opacity:0;transform:translateY(16px);transition:opacity .45s,transform .45s}.qp.sol .up{opacity:1;transform:none}.qp.sol .d1{transition-delay:.35s}.qp.sol .d2{transition-delay:1.1s}.qp.sol .d3{transition-delay:1.85s}.qp.sol .d4{transition-delay:2.6s}
.qp .gust{animation:qgust 2.4s ease-in-out infinite}@keyframes qgust{0%{transform:translateX(-26px);opacity:0}40%{opacity:1}100%{transform:translateX(30px);opacity:0}}
.qp .cap{transform-origin:215px 102px;transition:transform 1.3s ease-in-out .25s}.qp.sol .cap{transform:scaleX(-1)}.qp.sol .sail{animation:qspin 4.2s linear 1.7s infinite}@keyframes qspin{to{transform:rotate(360deg)}}.qp .sail{transform-origin:0 0;transform-box:view-box}
.qp .slide{opacity:0;transform:translateX(-96px);transition:opacity .4s,transform 1.5s ease-in-out .5s}.qp.sol .slide{opacity:1;transform:none}.qp .fit{opacity:0;transition:opacity .3s}.qp.sol .fit{opacity:1;transition-delay:2s}
.qp .mort{fill:#fffdf4;transition:fill 1.6s}.qp.sol .mort{fill:#bfa873;transition-delay:1.6s}.qp .air{opacity:0}.qp.sol .air{animation:qair 2.2s ease-in 3 both}@keyframes qair{0%{opacity:0;transform:none}25%{opacity:1}75%{opacity:1}100%{opacity:0;transform:translateX(-120px)}}
.qp .log{transform:scale(0);transition:transform .3s}.qp.sol .log{transform:none}.qp .plank{transform:translateX(-420px);transition:transform .7s ease-out}.qp.sol .plank{transform:none;transition-delay:var(--t)}
.qp .fire{opacity:0;transform:scaleY(.2);transform-origin:200px 246px}.qp.sol .fire{animation:qfire 2.1s ease-in-out both}@keyframes qfire{0%{opacity:0;transform:scaleY(.2)}20%,38%,58%,78%{opacity:1;transform:scaleY(1)}30%,48%,68%{opacity:1;transform:scaleY(.86)}100%{opacity:0;transform:scaleY(.1)}}
.qp .iron{stroke:#6d7480;transition:stroke 1.3s .3s}.qp.sol .iron{stroke:#ee6a2c}.qp .ring{transform-origin:200px 142px;transition:transform 1.4s .5s}.qp.sol .ring{transform:scale(1.13)}.qp .ball{transition:transform .8s cubic-bezier(.45,0,.75,.5)}.qp.sol .ball{transform:translateY(102px);transition-delay:2.15s}
.qp .cart{opacity:0;transform-origin:202px 158px;transform:scale(.3)}.qp.sol .cart{opacity:1;transform:none;transition:opacity .4s .7s,transform 2.6s ease-out .7s}
.qp .steam{animation:qsteam 2.6s ease-in-out infinite}@keyframes qsteam{0%,100%{opacity:.25;transform:translateY(5px)}50%{opacity:.95;transform:translateY(-3px)}}.qp .bread{opacity:0;transform:translateY(70px)}.qp.sol .bread{opacity:1;transform:none;transition:opacity .3s .2s,transform .8s ease-out .2s}
.qp .meat{opacity:0;transform:translate(-128px,-44px)}.qp.sol .meat{opacity:1;transform:none;transition:opacity .2s 1.1s,transform .9s ease-in-out 1.2s}.qp .soak{opacity:0;transform:scale(.3);transform-origin:232px 198px}.qp.sol .soak{opacity:.75;transform:none;transition:opacity 1s 2.1s,transform 1.4s 2.1s}
.qp .cold,.qp .coldday{opacity:0}.qp.sol .cold,.qp.sol .coldday{animation:qwin 7s 1s infinite}.qp.sol .hotday{animation:qsum 7s 1s infinite}@keyframes qwin{0%,42%{opacity:0}50%,92%{opacity:1}100%{opacity:0}}@keyframes qsum{0%,42%{opacity:1}50%,92%{opacity:0}100%{opacity:1}}
.qp .air1{transform-origin:350px 78px;transform:scaleY(.95)}.qp.sol .air1{animation:qhot 7s 1s infinite}@keyframes qhot{0%,42%{transform:scaleY(.95)}50%,92%{transform:scaleY(.16)}100%{transform:scaleY(.95)}}.qp .air2{transform-origin:350px 232px;transform:scaleY(.48)}
.qp .dye{fill:#fffaf0;transition:fill .8s 3.2s}.qp.sol .dye{fill:#c3202b}.qp .bath{fill:#a9d3e6;transition:fill .9s 2.2s}.qp.sol .bath{fill:#b01c2a}.qp.sol .cloth{animation:qdip 2.2s ease-in-out 2.7s both}@keyframes qdip{0%,100%{transform:none}45%,60%{transform:translateY(44px)}}
.qp .bug{opacity:0}.qp.sol .bug{animation:qbug .9s ease-in both}@keyframes qbug{0%{opacity:1;transform:none}85%{opacity:1}100%{opacity:0;transform:translate(var(--x),var(--y))}}
.qp .eye{transform:translate(var(--ax),var(--ay));transition:transform 1.2s ease-in-out .2s}.qp.sol .eye{transform:translate(var(--ax),var(--by))}
.qp.merlon.sol .fade{transition-delay:1.3s}.qp .flapL{transform-origin:60px 104px}.qp .flapR{transform-origin:340px 104px}.qp.sol .flapL{transform:rotate(85deg);transition:transform .3s .5s}.qp.sol .flapR{transform:rotate(-85deg);transition:transform .3s .5s}
.qp.sol .fall{transform:translateY(139px);transition:transform .85s cubic-bezier(.33,0,.67,.33) .6s}.qp .dust{opacity:0}.qp.sol .dust{opacity:1;transition:opacity .15s 1.45s}
.qp .cover{transition:transform 1.1s cubic-bezier(.6,0,.3,1) .3s,opacity .3s 1.2s}.qp.sol .cover{transform:translateY(-260px);opacity:0}.qp .drops{opacity:0;transform:translateY(-70px)}.qp.sol .drops{opacity:1;transform:none;transition:opacity .15s,transform .35s ease-in}
.qp .blow{opacity:0}.qp.sol .blow{animation:qblow 2.6s linear infinite both}@keyframes qblow{0%{transform:translateX(-60px);opacity:0}15%,80%{opacity:1}100%{transform:translateX(290px);opacity:0}}
.qp .zz{animation:qsteam 2.6s ease-in-out infinite}.qp .cap2{transition:transform .5s cubic-bezier(.5,0,.3,1.6) 1.4s}.qp.sol .cap2{transform:translate(7px,-20px)}
.qp .rain{animation:qrain .9s linear infinite}@keyframes qrain{0%{transform:translateY(-30px);opacity:0}25%{opacity:1}100%{transform:translateY(66px);opacity:0}}.qp .flood{opacity:0;transition:opacity 1.6s .4s}.qp.sol .flood{opacity:.72}.qp .sad{transition:transform 1.6s ease-in 1.4s}.qp.sol .sad{transform:rotate(38deg) scaleY(.82)}.qp .bub{opacity:0}.qp.sol .bub{animation:qbub 2s ease-in-out infinite both}@keyframes qbub{0%,100%{opacity:0;transform:translateY(5px)}50%{opacity:1;transform:translateY(-5px)}}
.qp .walker{opacity:0;transform:translate(200px,180px)}.qp.sol .walker{animation:qwalk 4.2s ease-in-out .7s both}@keyframes qwalk{0%{opacity:0;transform:translate(200px,180px)}8%{opacity:1}30%{transform:translate(236px,136px)}50%{transform:translate(262px,92px)}65%{transform:translate(262px,60px)}80%{transform:translate(296px,29px)}100%{opacity:1;transform:translate(374px,15px)}}
.qp .lay{opacity:0;transition:opacity .25s}.qp.sol .lay{opacity:1;transition-delay:var(--t)}.qp .haul{opacity:0;transform:translate(150px,171px)}.qp.sol .haul{animation:qhaul 4.4s linear 2.5s both}.qp.sol .hs{animation:qhs 4.4s linear 2.5s both}@keyframes qhs{0%{transform:translateY(0)}55%{transform:translateY(7px)}100%{transform:translateY(14px)}}@keyframes qhaul{0%{opacity:0;transform:translate(150px,168px)}8%{opacity:1}30%{transform:translate(190px,160px)}55%{transform:translate(226px,150px)}80%{opacity:1;transform:translate(262px,136px)}100%{opacity:1;transform:translate(282px,127px)}}
.qp .vair{opacity:0}.qp.sol .vair{animation:qvair 1.7s ease-in-out infinite}@keyframes qvair{0%{transform:translateX(-9px);opacity:0}40%{opacity:1}100%{transform:translateX(9px);opacity:0}}
@media(prefers-reduced-motion:reduce){.qp *{animation-duration:.01s!important;animation-delay:0s!important;animation-iteration-count:1!important;transition-duration:.01s!important;transition-delay:0s!important}}
.qz{display:grid;grid-template-columns:minmax(0,1.08fr) minmax(0,1fr);gap:20px;width:min(940px,88vw);align-items:center}.qpic{aspect-ratio:400/280;border:4px solid var(--line);border-radius:18px;overflow:hidden;min-width:0}
.qtag{display:inline-block;background:var(--green);color:#fff;font-size:16px;font-weight:800;border-radius:9px;padding:2px 12px;margin:0 0 8px}.qtag.old{background:#a8743a}.qq{margin:0;font-size:21px;line-height:1.48;font-weight:700;text-wrap:pretty}.qk{margin:4px 0 12px;font-size:25px;line-height:1.38;font-weight:880;color:#b3491f;text-wrap:balance}
.qk i{display:inline-block;width:7px;height:7px;margin:0 0 3px 6px;border-radius:50%;background:#b3491f;animation:qdot 1.2s ease-in-out infinite}.qk i:nth-of-type(2){animation-delay:.2s}.qk i:nth-of-type(3){animation-delay:.4s}.qside.on .qk i{visibility:hidden;animation:none}@keyframes qdot{0%,100%{opacity:.2}50%{opacity:1}}
.qmore{visibility:hidden;opacity:0;transform:translateY(10px)}.qside.on .qmore{visibility:visible;opacity:1;transform:none;transition:opacity .55s,transform .55s}.qz:not(:has(.on)){cursor:pointer}
.qw{margin:0 0 12px;font-size:20px;line-height:1.52;text-wrap:pretty}
.qa{margin:0 0 16px;padding:11px 16px;border-radius:14px;background:#fbe3a0;border:3px solid var(--gold);font-size:21px;line-height:1.42;font-weight:850;text-wrap:balance}.qb{display:flex;gap:9px;align-items:center}.qb button{background:var(--paper2);font-size:18px;white-space:nowrap}.qb .hear{flex:none;color:var(--blue)}.qb .main{background:var(--blue);margin-left:auto;font-size:21px;min-height:56px;padding:8px 24px}
.book em{display:block;font-style:normal;font-weight:800;margin:8px 0 0;padding:7px 12px;border-radius:10px;background:#fbe3a0;color:var(--ink)}.book em.yet{background:#f7ebd0;color:#8b734e;font-weight:600}.book div button{margin:9px 0 0;font-size:17px;min-height:44px;padding:5px 16px;background:var(--blue);color:#fff}
.card:has(.qz){padding:20px 24px 22px}.card:has(.qz) h2{margin-bottom:10px;font-size:26px}
@media(max-width:900px){.qb button{font-size:16px;padding:8px 12px}.qb .main{font-size:18px;padding:8px 18px}}
@media(max-width:700px){.qz{grid-template-columns:minmax(0,1fr);gap:12px;width:calc(96vw - 50px);max-width:560px}.card:has(.qz) h2{min-height:46px;padding-right:66px}.qq{font-size:19px}.qk{font-size:22px;margin-bottom:9px}.qw,.qa{font-size:18px}}
@media(max-height:520px) and (orientation:landscape){.card:has(.qz){padding:10px 16px 12px}.card:has(.qz) h2{font-size:18px;margin-bottom:4px}.card:has(.qz) .x{width:46px;min-height:44px;top:8px;right:10px;font-size:20px}.qz{gap:14px;width:min(860px,calc(96vw - 34px));grid-template-columns:minmax(0,1fr) minmax(0,1.12fr)}.qtag{font-size:14px;margin-bottom:4px}.qq{font-size:16px;line-height:1.4}.qk{font-size:18px;margin:2px 0 6px}.qw{font-size:16px;margin-bottom:8px;line-height:1.42}.qa{font-size:16px;padding:7px 12px;margin-bottom:9px}.qb button{font-size:16px;min-height:46px;padding:6px 12px}.qb .main{font-size:17px;min-height:46px}}`;
if(typeof document!=='undefined'){const s=document.createElement('style');s.textContent=CSS;document.head.append(s)}
// 그림을 처음부터 다시 움직인다
export const replay=s=>{s.classList.remove('sol');void s.getBoundingClientRect();requestAnimationFrame(()=>requestAnimationFrame(()=>s.classList.add('sol')))};
const HEAR='<button class="hear" aria-label="소리 내어 읽기"><i data-i="sound"></i></button>',tag=q=>`<span class="qtag${q.g==='옛날 이야기'?' old':''}">${q.g}</span>`;
// 문장마다 한 덩어리: 줄은 문장 사이에서 먼저 바뀐다(core.js byLine 과 같은 뜻. 이 파일은 quizall.html 도 쓰므로 따로 둔다)
export const sen=t=>/</.test(t)?t:t.replace(/([.!?…][”"’)]?)\s+(?=\S)/g,'$1\n').split('\n').map(x=>`<span class="sen">${x}</span>`).join(' ');
const all=q=>`${q.w} ${q.a}`;export const nb=t=>t.replace(/ 수 (?=[있없])/g,'\u00a0수\u00a0').replace(/([아어여해려쳐져와춰내겨워러]) (?=줘|줬|주[면었는고세]|보세|봐|두[면었]|있)/g,'$1\u00a0').replace(/([가-힣]) (?=때(?![가-힣])|때[는도에]|않)/g,'$1\u00a0');
// 카드로 보여 준다. U = {card,S,speak,hush,icons,loud}, seen = 이미 본 이야기(기다리지 않고 바로 다 보인다)
// 여는 글과 물음을 먼저 읽고 → 물음을 다 읽어 주면(소리가 없으면 3.6초 뒤, 늦어도 7초 뒤) 그림이 움직이며 까닭이 나온다. 카드를 누르면 바로 나온다
// 물음을 아직 읽어 주는 중이면 끊지 않고, 다 읽은 다음 까닭을 이어 읽는다
export async function ask(k,U,seen){const q=quizOf(k),T=[];let open=false,end=false,voice=false,told=false;
const p=U.card(q.t,`<div class="qz"><div class="qpic">${pic(k,0)}</div><div class="qside">${tag(q)}<p class="qq">${sen(nb(q.s))}</p><p class="qk">${nb(q.q)}<i></i><i></i><i></i></p><div class="qmore" aria-live="polite"><p class="qw">${sen(nb(q.w))}</p><p class="qa">${sen(nb(q.a))}</p><div class="qb">${HEAR}<button data-b="re">그림 다시 보기</button><button class="main" data-b="ok">알겠어요</button></div></div></div></div>`,{on(e,c){
 const side=e.querySelector('.qside'),g=e.querySelector('.qp'),on=(n,f)=>side.querySelector(n).onclick=v=>{v.stopPropagation();f()};
 const tell=()=>{if(told||end||seen||!U.loud())return;told=true;U.speak(all(q))};
 const show=()=>{if(open||end)return;open=true;T.forEach(clearTimeout);side.classList.add('on');replay(g);if(!seen)U.S.pop()};
 on('[data-b=ok]',()=>{U.S.click();c()});on('[data-b=re]',()=>{U.S.click();replay(g)});on('.hear',()=>{told=true;U.speak(`${q.s} ${q.q} ${all(q)}`)});
 if(seen)return show();
 e.querySelector('.qz').onclick=()=>{show();tell()};T.push(setTimeout(()=>{if(!voice){show();tell()}},3600),setTimeout(show,7000));
 if(U.loud())U.speak(`${q.s} ${q.q}`,()=>{voice=true},()=>{show();tell()})}});
await p;end=true;T.forEach(clearTimeout);U.hush()}
