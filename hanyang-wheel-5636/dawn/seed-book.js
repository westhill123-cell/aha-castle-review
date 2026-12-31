import {sprig} from './leaf-print.js'
import {leaf,p,pen,oval,dot,box,g,repeat,arrow,petal,sun,glint,reed,dark,russet} from './drawings.js'
const sprout=(key,x,y,s=1,r=0)=>g(x,y,s,g(-64,-64,1,sprig(key)),r)
const mound=(x,y,s)=>g(x,y,s,p('M-80 0Q-74-10-62-8Q-49-24-29-20Q-19-32 0-25Q23-34 31-20Q60-17 58-9Q77-10 80 0Z','#a46535')+
 pen('M-54-9L-46 -11M-25 -18L-16-20M17-17L31-14M51-8H55','#edb46f',4))
function blossom(id){
 const rad=id==='mu',cabbage=id==='baechu'
 if(rad)return leaf(p('M16 95Q40 72 81 78T211 77Q288 61 305 87V134H16Z','#ebc799')+
  pen('M26 96H64M157 98H230M69 118L86 116M239 119H276','#c1874e',6)+
  pen('M104 117Q97 136 104 146M101 129L81 135M106 123L127 136M93 111L66 117','#a46535',3)+sprout(id,109,78,.91,-43)+
  arrow(238,60,-90,.95)+pen('M204 55H214M260 71H274','#bb783e',4))
 if(cabbage)return leaf(sun(44,43,.9)+mound(151,139,1.34)+sprout(id,151,77,1.32)+
  pen('M63 111Q19 81 65 65L53 83M254 112Q297 78 257 56L267 78',reed,5))
 return leaf(pen('M24 59Q72 20 125 43M215 44Q248 43 262 16M62 49V81',reed,6)+
  p('M74 35Q79 4 115 15Q117 32 74 35','#93b942')+petal(66,93,1.55,id==='eggplant'?'#9664bf':'#ffcd32','#e9972d')+
  arrow(134,91,0,1.12)+sprout(id,215,88,1.18)+pen('M41 121L27 130M85 126L90 137','#e7b552',4))
}
const handles=id=>{
 if(id==='mu')return p('M-23-34Q-18-54 0-54Q23-54 25-33L17 18Q13 48 0 61Q-15 45-18 18Z','#fff9d9','#ad995f',2)+
  p('M-22-33Q-20-54 0-53Q25-53 23-33L20-18Q17-46 0-46Q-15-47-20-19Z','#85af4c')+
  pen('M-4-51L-8-62M3-50L8-63',reed,6)+pen('M-5-38Q2-5 1 37M-16-20L-3-10 12-20M-10 0L-3 6 10-1','#ddcf94',3)
 if(id==='baechu')return p('M-17 49Q-32 32-38 -13C-45-37-32-51-23-43Q-10-59 0-52Q16-61 26-44Q45-47 39-11Q35 38 16 49Z','#fff6cf',reed,5)+
  repeat(4,j=>g(0,43-j*3,1-.201*j,pen('M-7 0Q-29-18 -29-54Q-29-88-7-84L-2-66M7 0Q30-18 29-58Q31-88 9-91L5-69', ['#80b740','#abc23e','#eabe34','#f5ba26'][j],5),0,1-.197*j))+
  pen('M-15 49H15','#c49447',5)
 const egg=id==='eggplant',edge=egg?'#623d78':'#447f40'
 return p(egg?'M-10-55Q-14-24-30-4C-43 24-29 59 0 57C34 61 41 21 27-4Q14-29 12-55Z':'M-19 -42Q-17 -57 1-57Q17-56 19-41L23 41Q18 57 0 57Q-18 56-20 43Z',egg?'#fff1c7':'#d6e897',edge,6)+
  (egg?p('M-6-67L4-66L3-55Q21-51 23-34L8-42L1-29L-9-42L-20-34Q-18-52-6-55Z',reed):oval(1,0,15,47,'#f7f9bc'))+
  repeat(egg?10:12,j=>g((j%2?1:-1)*(egg?8+(j%3)*4:7),(egg?-6:-36)+Math.floor(j/2)*(egg?11:14),1,oval(0,0,2.6,4.6,egg?'#c69245':'#fffef1',egg?'#b68139':'#8fab55',1),j%2?-33:33))
}
function section(id){
 return leaf(sprout(id,70,84,1.03)+arrow(143,85,0,.8)+g(225,84,1.06,handles(id),13)+
   glint(280,43,.74)+glint(173,127,.6))
}
function balance(even){
 const arm=even?0:13
 const top=i=>[161+i*92*Math.cos(arm*Math.PI/180),45+i*92*Math.sin(arm*Math.PI/180)]
 return leaf(oval(160,143,114,9,'#f1dfb8')+
  pen('M160 42V136',dark,11)+box(126,133,69,13,5,russet)+
  g(161,45,1,pen('M-94 0H94',dark,9),arm)+dot(161,45,11,'#efac31',dark,4)+
  [-1,1].map(i=>{
   const [x,y]=top(i)
   return g(x,y,1,pen('M-49 74L0 1 49 74','#a9652d',3)+
    (even&&i<0?sprout('eggplant',-14,54,.467,18)+sprout('cucumber',14,51,.47,-12):
      sprout(i<0?'eggplant':'mu',0,53,.574,i<0?21:38))+
    p('M-51 70H51Q45 87 32 87H-32Q-45 87-51 70','#c78434',dark,3)+pen('M-44 74H43','#ffdc76',4)+dot(0,0,6,russet))
  }).join('')+(even?pen('M115 36H142M179 36H206','#399165',4):arrow(261,30,90,.72)))
}
const drop=(x,y,s)=>g(x,y,s,p('M0 -22Q2-17 10-6C28 26-29 26-10-6Z','#61b6be','#247486',2)+pen('M-7 3Q-6 8-2 9','#eefaff',3))
function wash(){
 return leaf(p('M28 82L45 133Q150 155 272 133L293 82','#ba743a',dark,4)+oval(160,81,133,31,'#7fc4c6',dark,6)+
  pen('M53 115Q160 133 265 115','#f6bd6e',6)+sprout('mu',150,68,.79,41)+
  pen('M73 81Q62 96 117 95M180 94Q237 92 238 80','#e8fcfc',4)+drop(68,47,.71)+drop(235,37,.87)+glint(195,66))
}
function wings(key){
 const tongue=key==='wings',thread=key==='cocoon'
 const base=p('M18 133Q36 35 152 59C213 79 237 125 291 131Q93 164 18 133Z','#8eba4b',reed,4)+
  pen('M29 130Q111 84 260 129M86 110L125 74M118 105L172 80M144 107L191 142M178 110L214 101','#d6e88e',5)
 if(tongue){
  const a=p('M-1 24C-25 48-61 45-54 14L-47 -2C-83-50-60-64-40-53Q-9-35-1 3Z','#fffdf5','#474743',3)+
  p('M-44-55C-69-70-85-34-47-2Q-59-17-52-27Q-54-45-32-47Z','#3c4141')+
  dot(-37,-17,6,'#40403e')+dot(-27,-2,4,'#414543')+pen('M-3 5L-46-4M-6 14L-31 33','#c7d3b1',2)
  return leaf(g(117,88,1.13,a+g(0,0,-1,a,0,1)+oval(0,9,5,30,dark)+dot(0,-22,7,dark)+
   pen('M0 -23Q3-42 17-49M0 -24Q-3-42-15-48',dark,2.8),18)+petal(253,103,1.56)+
   pen('M253 107V148','#507d39',5)+glint(241,42,.8))
 }
 if(key==='caterpillar')return leaf(base+dot(93,84,12,'#fffaea')+dot(66,111,8,'#fffaea')+
   repeat(9,i=>g(244-i*15,85-Math.sin(.76*i)*11,1,dot(0,0,13,'#719e34','#4d7528',2)+dot(0,-4,3,'#eed346')+pen('M0 12v5',reed,3)))+
   dot(112,87,17,'#568221',reed,2)+dot(104,87,3,dark)+pen('M109 97Q106 101 99 99',dark,2))
 if(thread)return leaf(pen('M42 133Q150 131 253 26',reed,18)+pen('M56 128Q154 122 240 32','#95b348',5)+
   p('M90 121L102 99L139 70L168 42L189 44L205 26L201 52L189 73L125 112Z','#95bf56',reed,4)+
   p('M111 101L168 49L180 57L132 101Z','#c1d98a')+pen('M127 83L145 98M117 92L131 104','#749241',3)+
   pen('M117 122Q122 58 163 59Q191 59 201 67','#936238',5)+
   pen('M117 122Q122 58 163 59Q191 59 201 67','#fff6c2',3))
 return leaf(base+oval(131,81,14,22,'#f8df6b','#ae7c28',2)+
   pen('M128 62Q119 89 132 101M137 65Q140 83 135 100','#fff6bc',3)+arrow(184,39,145,.9)+glint(102,46,.62))
}
const stages=['egg','caterpillar','cocoon','wings']
function art(key){
 if(key==='scale'||key==='balanced')return balance(key==='balanced')
 if(stages.includes(key))return wings(key)
 if(key.endsWith('-inside'))return section(key.slice(0,-7))
 return key==='basin'?wash():blossom(key)
}
function view(place,ui){
 const {placeName,phase,vegetable}=ui.dataset
 if(placeName==='leaf')return stages[place.bug.index]
 if(placeName==='scale'){
  const s=place.scale.physics
  return s.equal&&s.settled?'balanced':'scale'
 }
 if(placeName==='basin'&&phase!=='clean')return 'basin'
 if(placeName==='table'&&phase!=='skin')return vegetable+'-inside'
 return vegetable
}
export const garden={
 title:'가게 뒤 작은 밭',current:view,draw:art,
 leaves:[
  ['mu','흙 속에 숨은 무','잎 아래가 하얗고 통통해요. 무를 쑥 뽑아서 끝에 난 가느다란 뿌리도 찾아보세요.','무의 줄기와 잎을 무청이라고 해요. 무청을 말린 시래기로 따끈한 국을 끓일 수도 있어요.'],
  ['baechu','잎이 잎을 감싸요','잎이 한 장, 또 한 장 포개져요. 커다란 배추 한 포기도 이렇게 잎이 모여서 자랐어요.','배추는 안에서 새 잎이 나와요. 바깥의 큰 잎이 감싸고 있는 속잎은 무슨 색일까요? 씻어서 속을 들여다보세요.'],
  ['eggplant','보라색 꽃 아래','가지가 어디에 달렸는지 보세요. 꽃이 피었던 자리에 매끈한 열매가 자라요.','이 밭의 가지는 꽃도 보라색이고 열매도 보라색이에요. 열매 꼭대기에는 꽃을 받치던 꽃받침이 남아 있어요.'],
  ['cucumber','덩굴에 달린 오이','노란 꽃 아래를 보세요. 작던 오이가 점점 길어져요. 오이도 꽃이 핀 자리에 맺히는 열매예요.','오이는 위로 뻗어 자랄 수 있어요. 돌돌 말리는 덩굴손으로 곁에 있는 막대나 줄을 붙잡아요.'],
  ['basin','흙이 씻겨 내려가요','표주박을 기울여 물을 부어 보세요. 돌려 가며 문지르면 흙에 가려졌던 빛깔이 드러나요.','채소를 뒤쪽까지 빙 돌려 보세요. 매끈한 곳과 울퉁불퉁한 곳에 빛이 비치는 모습이 조금씩 달라요.'],
  ['mu-inside','통통해진 무','무를 길게 가른 모습이에요. 푸른빛이 돌던 윗부분과 하얀 속살을 번갈아 보세요.','무는 잎에서 만든 양분을 굵은 부분에 모아 둬요. 뿌리의 윗부분과 떡잎 바로 아래의 짧은 줄기가 함께 굵어져요.'],
  ['baechu-inside','노란 잎이 꼭꼭','안쪽 잎은 노랗고 바깥쪽 잎은 초록이에요. 햇빛이 안쪽까지는 잘 들어가지 않아요.','잎에 초록빛을 내는 엽록소가 생기려면 빛이 필요해요. 겉잎에 싸여 빛을 적게 받은 속잎은 연한 빛깔을 띠어요.'],
  ['eggplant-inside','가지 속에 작은 씨','보라색 껍질 속은 연한 빛깔이에요. 돋보기를 움직여 속살에 모여 있는 작은 씨를 찾아보세요.','가지가 자라면서 열매 속 씨도 자라요. 품종이나 열매가 익은 정도에 따라 씨의 크기와 빛깔도 달라져요.'],
  ['cucumber-inside','오이 씨가 나란히','길쭉한 씨가 오이 한가운데에 줄지어 있어요. 돋보기로 씨의 모양을 따라가 보세요.','우리는 보통 오이가 다 익기 전에 따서 먹어요. 이때는 씨가 아직 작고 부드러워요.'],
  ['scale','아래로 기우는 쪽','두 접시에 채소를 올려 보세요. 흔들림이 멎으면 더 무거운 쪽이 아래에 있어요.','가운데 받침에서 양쪽 접시까지 거리가 같아요. 그래서 어느 쪽에 채소를 올리든 양쪽 무게를 똑같은 조건에서 견줘 볼 수 있어요.'],
  ['balanced','개수는 달라도 돼요','채소가 한 개 있는 쪽과 두 개 있는 쪽도 무게가 같으면 나란해져요. 다른 채소로도 해 보세요.','그림 속 오이와 가지를 합한 무게가 무 하나와 같아요. 여기서는 비교하기 쉽게 무게를 정했어요. 실제 무는 저마다 무게가 달라요.'],
  ['egg','알 하나가 붙었어요','배추흰나비는 배추 잎에 알을 낳아요. 아주 작은 알을 크게 그려 놓았어요.','알 하나는 길이가 1밀리미터쯤 돼요. 알에서 애벌레가 나오면 바로 곁에 먹을 잎이 있어요.'],
  ['caterpillar','누가 잎을 갉았을까?','잎과 비슷한 빛깔을 한 애벌레가 있어요. 잎을 누르면 앞으로 기어가며 갉아 먹어요.','몸을 따라 난 가는 선을 찾아보세요. 애벌레는 배추 잎을 먹고 자라다가 번데기가 돼요.'],
  ['cocoon','실에 기댄 번데기','꼼짝 않고 붙어 있는 번데기를 돌려 보세요. 몸을 받쳐 주는 가느다란 실이 있어요.','겉으로는 아주 조용해 보여요. 그 안에서는 날개를 펴고 날아다닐 나비의 몸이 만들어지고 있어요.'],
  ['wings','하얀 날개를 활짝','검은 무늬가 있는 흰 날개가 보여요. 배추흰나비가 꽃을 향해 날아가요.','애벌레 때는 잎을 갉아 먹더니 이제는 꽃꿀을 먹어요. 돌돌 말아 둔 긴 입을 꽃에 뻗어 꿀을 빨아 먹어요.']
 ]
}
