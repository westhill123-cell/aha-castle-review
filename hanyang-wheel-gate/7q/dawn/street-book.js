import {leaf,p,pen,oval,dot,box,g,repeat,arrow,sun,trace,glint,reed,dark,russet,cloth} from './drawings.js'
// A small picture dictionary for the four stopping places past the road bend.
const tile='#243d50',stone='#a4977e'
function watchtower(){
 return leaf(oval(160,145,124,8,'#eed397')+box(54,86,212,56,4,stone)+
  repeat(3,i=>g(0,87+i*17,1,
   pen('M54 0H265'+[57,90,123,156,189,222].map(x=>'M'+(x+(i%2?3:20))+' 0V16').join(''),'#eadac2',2)))+
  p('M107 143V126A53 44 0 0 1 213 126V143','#d3c7ae',dark,3)+
  p('M121 143V126A39 34 0 0 1 199 126V143','#405560')+
  p('M139 143V129A20 24 0 0 1 181 129V143','#f6df8d')+
  box(78,52,164,33,1,reed)+repeat(6,j=>box(78+j*31,45,10,38,2,'#b9422f'))+
  pen('M64 78H256M68 85H252',dark,5)+
  p('M30 34Q73 53 119 18H201Q248 54 290 34L273 56Q160 76 46 56Z',tile)+
  pen('M112 14Q160 23 208 14M44 56Q161 73 275 56','#718782',5)+
  pen('M80 68H240','#dfa143',4)+glint(24,84,.94)+glint(278,107,.63))
}
function bird(hot){
 const a=hot?'#db4a2a':'#158a91',b=hot?'#942938':'#295d87'
 const plumes=repeat(3,j=>g(5,9,1,
  p('M0 0Q-5-48-58-42Q-33-9 0 0Z',j===1?'#f6b336':a,b,2)
   +pen('M-40-31Q-22-25-7-11','#fff0a0',3),-10+j*21))
 return pen('M-8 18Q-46 30-47 63M0 23Q-26 53-2 63M-10 11Q-62 10-65 41',b,7)+
  pen('M-8 21Q-47 32-43 64M-10 19Q-63 14-64 42','#f9ba37',3)+
  oval(1,13,33,16,b)+plumes+p('M-3 24Q27 24 31 -21L49-22Q54 37 -3 24',a)+
  p('M47-22Q51-34 70-22L48-15Z','#ee9922')+pen('M38-35Q34-44 18-50M37-29L19-36M43-35L43-53',a,4)+
  dot(40,-23,14,a)+dot(44,-25,6,'#fff8b2')+dot(44,-25,3,dark)
}
function vault(){
 return leaf(box(9,11,302,145,18,'#354953',dark,3)+box(16,18,288,131,13,'none','#ecb64e',2)+
  dot(160,70,19,'#fbbf4a','#b84b2d',4)+
  g(80,83,.89,bird(true),0,.86)+g(240,83,-.89,bird(false),0,.86)+
  glint(159,114,.83,'#fff6bf')+glint(43,102,.63,'#fff6bf')+glint(265,110,.55,'#fff6bf'))
}
export const gate={
 title:'문 안에 숨은 그림',
 draw:key=>key==='found'?vault():watchtower(),
 current:s=>s.phase,
 leaves:[
  ['ceiling','성문에 길이 있어요','아래는 돌을 쌓아 길을 내고, 위에는 나무로 집을 지었어요. 문 안에 서면 천장도 볼 수 있어요.','성문 위에 세운 집을 문루라고 해요. 이 문의 모양은 한양의 여러 성문에서 아이디어를 얻었어요.'],
  ['found','두 새의 이름은 봉황','붉은 새와 푸른 새가 마주 보고 있어요. 길게 휘어진 꼬리를 가진 상상 속 새예요.','오늘날 서울의 혜화문 천장에도 봉황 그림이 있어요. 이곳에서는 손으로 깨우면 깃털이 빛나도록 꾸며 봤어요.']
 ]
}
function face(){
 return p('M-35 -10L-38 -31L-13-22Q1-27 13-22L36-31L33 -6C61 45-57 50-35-10','#d68739','#4b2e26',4)+
  p('M-31-18L-20-16L-28-8M22-16L30-20L29-9M-13-23L-9-10L-3-22H11L3 -8L-2-22',dark)+
  oval(-13,14,15,9,'#fff1d0')+oval(11,14,15,9,'#fff1d0')+dot(0,9,5,dark)+
  repeat(2,i=>g(i?16:-16,0,1,dot(0,0,8,'#fff7df')+dot(-2,-1,4,dark)))
}
function block(){
 return leaf(p('M20 102H295V142H20Z','#b46333',dark,3)+
  p('M21 105V69H78V103H126V69H220V103H259V69H294V105','#cd8a52',dark,3)+
  pen('M22 67H76M128 67H218M261 67H293','#29232b',8)+
  pen('M30 122H133M161 113H221M209 130H279','#ecbb76',4)+
  g(107,56,1,p('M0 0Q20-30 41-19L64-5H34Q22 1 0 0Z','#212a32')+
   p('M39-22L75-48H96L55-12Z','#ad592a',dark,3)+pen('M43-23L55-12',cloth,7))+
  arrow(50,37,90,.77)+arrow(278,37,90,.77))
}
function rub(){
 return leaf(oval(152,141,125,9,'#eddaad')+
  box(34,81,249,54,6,'#964c29',dark,3)+pen('M42 117H162M200 124H271','#ce8139',5)+
  repeat(3,j=>box(43+78*j,63,62,28,3,'#bd7338',dark,3)+box(44+78*j,58,60,10,2,'#252330'))+
  pen('M18 56Q52 51 70 55H302','#aa804b',11)+pen('M18 56Q52 51 70 55H302','#fff7de',7)+
  g(145,32,1,box(-52,-15,104,30,13,'#a05f35',dark,3)+box(-37,-9,74,18,8,'#efbb69')+pen('M-18-6H18',dark,4))+
  arrow(66,30,180,.81)+arrow(223,30,0,.81))
}
function artPrint(){
 // Enlarge the same two characters as the seal at the top right
 // of every print. Mirror the entire mark, including the lettering.
 const pale='#fff8df',ink='#923922'
 const seal=box(-25,-39,50,78,2,ink,'#6b2a1e',2)+box(-21,-35,42,70,.1,ink,pale,1.74)+
  pen('M-10-29H-3M-15-24H2M7-30V-11M8-22H15M-10-10V-4H11',pale,3.75)+
  oval(-6,-16.6,5.7,4,'none',pale,3.6)+oval(-6.4,9,7.3,6.5,'none',pale,3.7)+
  pen('M6 1V15M7 4H15M7 11H14',pale,3.8)+oval(0,23,9.6,5.45,'none',pale,3.8)
 const loops=pen('M30 106H64M108 53H130M99 63H126M25 130H111','#975738',3)
 const wood=box(14,18,126,130,7,'#bd8047','#7b4826',4)+loops+
  dot(69,82,49,'#e3a663','#ffe238',4)+g(69,82,-1.06,seal,0,1.06)
 const sheet=box(180,18,126,130,5,pale,'#b88b4f',4)+
  pen('M190 127H289M188 31H237M200 139H246','#ebd2a4',2.6)+
  dot(251,82,49,'#fffbef','#dda11b',4)+g(251,82,1.06,seal)
 return leaf(wood+arrow(160,82,.0,.728)+sheet)
}
function sign(){
 return leaf(p('M22 33H295L274 55H44Z',tile)+
  pen('M54 46V130M271 46V130',dark,12)+box(29,126,262,15,4,russet)+
  g(90,91,1,box(-29,-42,58,69,3,'#fff1cf',dark,2)+g(0,-5,.60,face())+pen('M-36-42H36M-35 27H35',reed,5))+
  box(160,102,90,20,4,'#d89337',dark,3)+pen('M169 108H237M169 115H237','#ffe7a7',4)+
  g(190,88,.9,box(-45,-13,90,22,3,'#cb5930',dark,3)+pen('M-39-4H35M-39 3H35','#fff5d0',4),-8)+glint(231,70,.89))
}
export const woodcut={
 title:'판에서 종이로',
 current:place=>({ink:'ink',rub:'rub',art:'art',posted:'shop',lay:'rub',remove:'ink',return:'rub',peel:'art'})[place.phase],
 draw:k=>({ink:block,rub,art:artPrint,shop:sign})[k](),
 leaves:[
  ['ink','볼록한 곳에 색이 묻어요','그림을 새겨 놓은 나무판이에요. 붓을 쓸면 높이 남은 곳에만 색이 묻어요.','이 판을 옆에서 본 그림이에요. 칠한 곳과 깎아 낸 곳을 손가락으로 따라가 보세요. 깎아 낸 곳은 붓이 그냥 지나가요.'],
  ['rub','한지에 그림을 옮겨요','종이를 덮고 위에서 쓱쓱 문질러요. 종이와 맞닿은 곳에 색이 옮겨 가요.','종이를 한자리에 놓고 눌러야 그림이 또렷해요. 색이 묻지 않은 곳은 문질러도 종이 빛깔 그대로예요.'],
  ['art','거꾸로 새긴 두 글자','‘한양’은 우리가 오늘 쓰는 글씨예요. 놀이로 새긴 두 글자가 종이에서는 어떻게 보이나요?','1434년에는 아직 한글이 없었어요. 여기서는 놀이로 한글도 찍어요. 종이를 뒤집으면 왼쪽과 오른쪽이 바뀌어 글씨가 똑바로 보여요.'],
  ['shop','한 장 더 찍을까요?','같은 나무판에 다시 색을 칠하면 한 장 더 찍을 수 있어요. 색을 바꾸면 느낌도 달라져요.','조선 후기 한양의 광통교 근처에는 그림이나 책을 파는 가게가 모여 있었어요. 나무판으로 찍은 책도 팔았어요.']
 ]
}
function toy(key,ribs=false){
 const square=key==='shield'
 const a=square?'M-43 -51H43V51H-43Z':key==='ray'?'M0-54L53-5L0 54L-53-5Z':'M-30-50H30L47-32V32L30 50H-30L-47 32V-32Z'
 const lines=square?'M-42-48H42M0-49V50M-42 0H42M-42-48 42 50M42-48-42 50':
  key==='ray'?'M0-51V52M-50-5H50':'M0-49V49M-46-5H46M-30-49 30 49M30-49-30 49'
 const base=square?box(-28,29,56,10,2,russet)+box(-42,-50,84,19,2,'#b9372b')+dot(0,0,23,'#fff9df',tile,4):
  key==='ray'?p('M-53-5L0-54L53-5L0 10Z','#238174')+p('M-39 10L0 51L39 10L0 24Z','#db5b2c')+pen('M0 53q-29 11 -8 26t-6 20','#c1462a',5):
  g(0,0,.94,face())+glint(29,-33,.63)
 return p(a,square?'#ffbf3e':'#ffdeb0',tile,3)+base+(ribs?pen(lines,dark,5)+pen(lines,'#edb453',2):'')
}
function choices(key){
 if(key==='make')return leaf(g(100,79,1.16,toy('shield',true),-7)+g(236,65,.92,toy('ray',true),9))
 if(key==='ray')return leaf(g(169,61,.91,toy(key),13)+g(70,50,.68,trace(0,0))+glint(233,112))
 if(key==='shield')return leaf(g(164,85,1.11,toy(key),-12)+trace(51,79,.66)+trace(264,85,.67)+arrow(96,83,0,.6))
 return leaf(g(98,87,.81,face())+arrow(152,83,0,.8)+g(223,79,1.18,toy('art'),7))
}
const bobbin=()=>g(0,0,1,box(-11,-45,22,90,5,russet,dark,3)+box(-55,-26,110,52,4,'#e5a656',dark,3)+
  repeat(7,j=>pen('M-49 '+(j*7-21)+'H49','#fff1b8',5))+
  pen('M-51 -37V37M51 -37V37',dark,9),-17)
function loft(key){
 if(key==='ground')return leaf(g(85,101,.79,bobbin())+pen('M111 71Q154 62 254 47',dark,3)+
  g(255,43,.56,toy('shield'),16)+arrow(171,44,-9))
 if(key==='high'){
  const roof=box(-33,-18,66,37,3,tile,reed,4)+p('M-29-16L-18 0 18 0 29-16Z','#598788')+pen('M-28-16L-18 0 18 0 28-16M-28 16L-18 0M18 0L28 16','#88a69b',3)
  return leaf(g(203,80,.95,box(-90,-57,180,121,14,'#c5d59a')+
   box(-14,-57,28,121,0,'#e8ba76')+box(-90,-9,180,25,0,'#e8ba76')+
   repeat(4,j=>g((j%2?1:-1)*51,(j<2?-32:39),.88,roof)),10)+
   pen('M199 79Q135 45 66 78',dark,3)+glint(192,74)+g(69,85,1.1,toy('shield'),-22))
 }
 const low=key==='calm'
 return leaf(p('M18 135Q84 115 180 142T304 135V158H18Z','#99b753')+
  g(39,102,.31,bobbin())+pen(low?'M38 97Q63 129 96 123T130 140Q140 149 157 137L235 115':'M41 92L233 53',dark,3)+
  (low?oval(237,128,50,17,'#829644')+g(234,113,1.,toy('shield'),-7,.456):g(234,55,.77,toy('shield'),14))+
  (low?arrow(235,30,90,.91):trace(80,46,.9)+trace(142,81,.5))+glint(279,67,.64))
}
export const kites={
 title:'바람을 타는 종이',
 draw:k=>['ray','shield','art','make'].includes(k)?choices(k):loft(k),
 current:place=>{
  if(place.phase==='pick')return place.key
  if(place.phase!=='flight')return 'make'
  if(place.yard.session.state.wind===0&&place.yard.session.state.y<1.1)return 'calm'
  if(place.yard.mode==='aloft')return 'high'
  if(place.yard.mode==='reel')return 'ground'
  return place.yard.session.state.wind===0?'calm':'fly'
 },
 leaves:[
  ['shield','가운데에 구멍이 쏙','네모난 방패연 한가운데가 뻥 뚫려 있어요. 바람이 지나가는 구멍이에요.','가운데 구멍을 방구멍이라고도 해요. 연을 뒤집고 구멍 위로 대나무 살이 어디를 지나는지 보세요.'],
  ['ray','꼬리가 살랑살랑','가오리연은 위아래가 뾰족해요. 연을 날리면 긴 꼬리가 어느 쪽으로 나부낄까요?','이 가게에서 만든 가오리연에는 대나무 살을 두 개만 붙여요. 하나는 위아래로 길게, 다른 하나는 양 날개를 잇도록 붙여요.'],
  ['art','내 그림도 날 수 있어요','그림전에서 내가 찍은 그림을 연에 옮겨 봐요. 종이에 찍은 무늬가 하늘까지 올라가요.','옛날 우리나라에서는 새해 첫 달에 연을 많이 날렸어요. 여기서는 언제든지 내가 만든 연으로 놀 수 있어요.'],
  ['make','종이 뒤에 숨은 뼈대','가늘고 긴 대나무 막대를 연의 살이라고 해요. 바람이 불어도 종이가 모양을 잡도록 받쳐 줘요.','지금 만드는 연은 어디에 살이 붙나요? 모양이 다른 두 연을 뒤집고 살이 어느 방향으로 지나가는지 살펴보세요.'],
  ['fly','연이 바람을 받아요','바람을 받으면 연을 위로 들어 올리는 힘이 생겨요. 실을 손에 잡고 있으면 연이 멀리 날아가 버리지 않아요.','바람에 비스듬히 걸린 연에는 위로 들어 올리는 힘과 뒤로 미는 힘이 함께 작용해요. 아래로는 지구가 연을 잡아당겨요.'],
  ['calm','바람이 멎으면','바람이 잦아들면 연을 받쳐 주던 힘이 약해져요. 다시 바람이 불면 연이 어떻게 움직이는지 보세요.','연을 높이 띄운 뒤 바람을 멈춰 보세요. 날아가던 연이 잠깐 더 움직이고 나서 내려와요.'],
  ['ground','얼레가 빙글빙글','실을 감고 푸는 도구를 얼레라고 해요. 연이 떠 있을 때 실을 감으면 연이 가까워져요.','줄이 길어지면 연이 더 멀리까지 갈 수 있어요. 바람이 약해서 줄이 늘어지면 실을 풀어도 연이 높이 오르기 어려워요.'],
  ['high','하늘에서 내려다봐요','연이 높이 올라갈수록 길이 가늘어지고 지붕이 작아 보여요. 마당은 어떻게 보이나요?','‘연 옆’, ‘땅에서’, ‘하늘에서’를 번갈아 눌러 보세요. 보는 자리가 달라지면 같은 건물도 다른 모양으로 보여요.']
 ]
}
const patina='#307269',warm='#de9c3a'
function carp(){
 return p('M-41 1Q-13-29 21-8L42-19L35 0L42 19L21 9Q-13 30-41 1Z',patina,dark,2.5)+dot(-21,-3,4,'#ffdb72')+
  pen('M-12-9Q1 1-12 11M3-6L12 0 3 6',warm,3)
}
function bell(inside=false){
 return leaf(pen('M117 9H203M161 9V30',dark,7)+
  p('M109 86Q118 79 120 51Q124 22 160 21Q195 21 199 51Q202 79 211 86Z',patina,dark,4)+
  oval(160,86,51,11,'#244540',dark,3)+pen('M119 58Q160 53 200 58M110 81Q160 72 210 81',warm,5)+
  (inside?p('M126 86Q127 38 155 31Q189 23 192 85Z','#182f36')+pen('M156 35L178 68L200 126','#f8cb65',4)+
   dot(179,67,13,'#37c2ac','#f8dfa1',2)+g(199,129,.91,carp(),19)+glint(214,53,.74)+
   pen('M230 44Q255 60 231 87M243 33Q278 60 246 95','#e58430',5):
   pen('M160 78L159 133',warm,4)+dot(160,87,8,'#50b7a5')+
    g(159,133,.93,carp(),-9)+trace(57,119,.83)+arrow(100,115,14,.6)+trace(257,48,.83)))
}
export const chime={
 title:'처마 끝의 소리',
 draw:key=>bell(key==='inside'),current:place=>place.stage,
 leaves:[
  ['front','물고기가 헤엄쳐요','처마에 매달린 작은 종을 풍경이라고 해요. 바람이 불면 물고기 모양의 판이 흔들려요.','옛 절의 건물이나 탑에서 볼 수 있는 풍경을 이 정자에도 달아 봤어요. 물고기를 살짝 건드릴 때와 멀리 당겼다가 놓을 때를 비교해 보세요.'],
  ['inside','안쪽에서 댕!','물고기가 움직이면 안의 쇠알도 따라 흔들려요. 쇠알이 풍경의 벽에 부딪칠 때 소리가 나요.','풍경이 가늘게 떨리면 둘레의 공기도 떨려요. 이 떨림이 귀에 닿으면 소리가 들려요. 그림의 둥근 선은 울림을 눈으로 볼 수 있게 그린 거예요.']
 ]
}
