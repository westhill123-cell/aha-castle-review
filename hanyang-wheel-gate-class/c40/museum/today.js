// Modern comparisons are fictional illustrations of familiar work, distinct from the palace scenes.
const ink='#342d3a',rim='#603726',honey='#ffc04a',snow='#fff8dd'
const rep=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
const g=(x,y,a,s=1,angle=0)=>'<g transform="translate('+x+' '+y+') rotate('+angle+') scale('+s+')">'+a+'</g>'
const p=(d,c='none',s='none',w=2)=>'<path d="'+d+'" fill="'+c+'" stroke="'+s+'" stroke-width="'+w+'"/>'
const l=(d,c=ink,w=2)=>p(d,'none',c,w)
const r=(x,y,w,h,c,rx=0,s='none',a=2)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+rx+'" fill="'+c+'" stroke="'+s+'" stroke-width="'+a+'"/>'
const o=(x,y,w,h,c,s='none',a=2)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+w+'" ry="'+h+'" fill="'+c+'" stroke="'+s+'" stroke-width="'+a+'"/>'
const shadow=(x,y,w)=>o(x,y,w,w*.18,'#53331e', 'none').replace('<ellipse','<ellipse opacity=".23"')
const spark=(x,y,s=1)=>g(x,y,p('M0-16Q1-2 12 0Q1 2 0 16Q-2 2-12 0Q-2-2 0-16',snow,'#d87816',1.4),s)
const red='#be4332',teal='#126c6b'
export function cityToday(id,on,uid){
 const gradients=[]
 const color=(key,list,way='v')=>{
  const label=uid+'-'+key
  gradients.push('<linearGradient id="'+label+'" x2="'+(way==='v'?'0':'1')+'" y2="'+(way==='h'?'0':'1')+'">'+list.map((v,i)=>'<stop offset="'+i/(list.length-1)+'" stop-color="'+v+'"/>').join('')+'</linearGradient>')
  return 'url(#'+label+')'
 }
 const sky=color('sky',['#65bddf','#ccecee','#ffe7ac']),wall=color('wall',['#cde4dc','#ebecd9','#ffdda6'])
 const hair=color('hair',['#65483e','#392d3b','#282436'])
 const skin=color('skin',['#ffdfad','#ffdfb3','#efaa79']),bronze=color('bronze',['#d69b68','#e6af75','#c58455'])
 const blue=color('blue',['#3e8199','#256083','#193a5c'],'d'),pine=color('pine',['#45b8a6','#157874','#16514f'],'d')
 const persimmon=color('red',['#ff9a67','#dc5d40','#ab392a'],'d')
 const sun=color('sun',['#fff29c','#ffc843','#e08121'])
 const land=color('land',['#ffdfab','#dfaa70']),grass=color('grass',['#bfd873','#7da656'])
 const dark=color('dark',['#47606e','#293441','#212838'])
 const water=color('water',['#67c2d1','#3e87ae'])
 const wood=color('wood',['#d59a5a','#b46c38','#814327'])
 const camo=color('army',['#879e6e','#516d51','#354f44'])
 const glass=color('glass',['#285b79','#62a6b4','#b2dedd'],'d')
 const motion=on&&!(typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches)
 const shift=(body,x,y,time=.8)=>!motion?body:'<g><animateTransform attributeName="transform" type="translate" values="'+x+' '+y+';0 0" keyTimes="0;1" calcMode="spline" keySplines=".35 0 .3 1" dur="'+time+'s" fill="freeze"/>'+body+'</g>'
 const bloom=(x,y,body,delay=.15)=>g(x,y,!motion?body:'<g><animateTransform attributeName="transform" type="scale" values=".001;.001;1.09;1" keyTimes="0;'+delay+';.86;1" dur="1.1s" fill="freeze"/>'+body+'</g>')
 const tree=(x,y,s=1)=>g(x,y,
  p('M-6 1L-3-72L4-72L8 1Z','#8a5630',rim,1.8)+l('M0-28L-18-52M0-44L21-67','#754522',5)+
  ['#377a53','#3a9368','#73b65b','#97cc62'].map((c,i)=>o([0,16,-17,-3][i],-55-i*13,30-i,24+i*2,c,'#396945',1)).join('')+
  l('M-19-93Q-14-104-2-104M-34-66Q-31-74-27-74','#ceec83',5),s)
 function outside(h=167){
  let a=r(0,0,640,360,sky)+o(504,62,33,33,'#fff9c7')
  for(const [x,y,s] of [[152,42,1],[346,69,.75],[557,87,.61]]){
   a+=g(x,y,p('M-73 7Q-72-5-49-3Q-34-27-10-12Q16-41 36-11Q68-15 75 6Z','#ffffeb'),s)
  }
  a+=p('M0 118Q91 59 188 129Q272 98 373 153Q484 62 640 101V232H0Z','#85b6a3')
  a+=rep(12,i=>{
   const height=48+(i*31%67),x=i*54
   return g(x,h-height,r(0,0,49,height,i%3?'#bfd6ce':'#efdbc4',3,'#64969b',1.1)+r(36,0,13,height,'#91b5b8')+r(7,-5,28,6,'#98b6b6')+rep(Math.floor(height/18),j=>r(5,8+j*18,11,8,'#6a9cab')+r(20,8+j*18,11,8,'#7daab8')))
  })
  return a+r(0,h,640,360-h,grass)
 }
 function person(x,y,scale,style,coat,dir=1,signal=false,swarthy=false){
  const face=swarthy?bronze:skin,hard=style==='visor',army=style==='soldier',bun=['bun','judge','host'].includes(style)
  let s=shadow(0,0,56)+r(-32,-63,26,58,dark,6,ink,2)+r(4,-63,26,58,dark,6,ink,2)+
   o(-22,-7,19,10,ink)+o(19,-7,18,10,ink)+l('M-37-4H-12M6-4H32','#976748',3)
  if(bun)s+=o(-34,-139,24,39,hair,ink)+o(-44,-188,21,20,hair,ink)
  s+=r(-12,-137,24,32,face,8,rim)+
   p('M-43-52L-38-101Q-33-120-12-119L0-109L12-119Q31-118 37-99L42-52Q0-41-43-52Z',coat,ink,2.8)
  s+=p('M-17-116L0-106L15-116L0-76Z',army?'#c1c995':'#fff6da',ink,1.45)
  s+=p('M-24-111L-17-119L0-108L-12-93ZM17-119L22-108L12-93L0-108Z',army?'#6d8752':'#fffefa',ink,1.3)
  if(!army&&!hard)s+=p('M0-109L6-104L2-99L6-89L0-79L-6-89L-2-99L-6-104Z',style==='judge'?'#a74183':'#b54235')
  if(hard)s+=l('M-22-105L-26-54M24-106L28-54M-37-70H37','#ffe279',8)+l('M-37-70H37',snow,3)
  if(army)s+=rep(5,i=>g(i*12-26,i%2?-71:-94,p('M-9-4H6L4 4L-3 8L-12 3Z',i%2?'#364737':'#96a266')))
  for(const j of [-1,1]){
   const show=signal&&j===1
   const hand=show?[64,-128]:[j*37,-65]
   const d=show?'M31-100Q57-72 64-120':'M'+j*30+'-98Q'+j*52+'-78 '+j*38+'-66'
   s+=l(d,ink,24)+l(d,coat,19)+o(...hand,12,12,face,rim,2.1)
   if(show&&!army)s+=o(58,-131,5,8,face,rim,1.4)
  }
  if(!army&&style!=='judge')s+=r(-30,-95,18,22,snow,2,rim,1.6)+r(-28,-94,14,5,teal,1)+o(-21,-84,3,3,red)+l('M-26-78H-16',teal,1.5)
  let head=o(-49,-4,11,13,face,rim)+o(49,-4,11,13,face,rim)+o(0,0,52,47,face,rim,2.5)
  head+=p('M-51 7Q-61-13-49-40Q-25-69 10-58Q45-59 51-33Q58-13 50 3L38-22Q14-15-7-33Q-21-14-42-18Z',hair,ink,2.6)
  head+=l('M-41-35Q-30-48-10-47M-27-36L-20-39','#84604a',3.8)
  if(bun)head+=p('M-47-23Q-53-1-42 19L-38-6L-29-27L-10-30L3-45Z',hair)
  for(const j of [-1,1]){
   head+=o(j*22+4,4,5.9,8.8,ink)+o(j*22+6,1,2.1,2.7,'white')+o(j*35+2,18,7.6,4.6,swarthy?'#d77f57':'#fa9876')
   head+=l('M'+(j*22-4)+'-10q6-5 15-1',rim,3.6)
  }
  head+=l('M3 8L6 12L1 13','#b87851',1.6)+l(signal?'M-7 21Q4 34 15 21':'M-7 22Q4 29 14 22',rim,3)
  if(['judge','glasses'].includes(style))head+=o(-18,4,17,16,'none',ink,2.5)+o(26,4,17,16,'none',ink,2.5)+l('M-1 2H9',ink,2.6)
  if(hard||army){
   head+=p('M-56-18Q-56-67 0-67Q56-66 56-18Z',army?camo:sun,ink,2.6)
   head+=army?l('M-47-29Q-36-53-19-33M-3-64L12-45L29-51M32-39L44-24','#98ac6d',8):r(-9,-68,18,43,sun,8,rim,1.5)
   head+=r(-61,-28,126,12,army?'#415b43':honey,6,ink,2.3)
  }
  if(style==='host'){
   head+=l('M-47-12Q-49-63 1-64Q47-64 51-10','#253955',5)+r(45,-16,13,27,dark,6,ink)+l('M50 9Q48 26 26 24',ink,3)+o(26,24,4,3,ink)
  }
  if(army&&signal)s+=g(65,-143,r(-7,-30,4,36,ink)+r(-11,-13,22,40,dark,5,ink)+r(-8,-9,16,10,'#9fdb93',2)+l('M-5 6H5M-5 11H5',snow,2))
  s+=g(0,-153,head,1,signal?-4:0)
  return g(x,y,s,(scale*dir)+' '+scale)
 }
 function table(x,y,w,h){
  return r(x+9,y,w-18,h,wood,5,rim,3)+r(x,y,w,18,wood,5,rim,3)+r(x+16,y+28,w-32,h-42,'none',11,'#e6ac66',3)+l('M'+(x+8)+' '+(y+5)+'h'+(w-16),'#ffe3a0',2)
 }
 function hall(){
  let s=r(0,0,640,360,wall)
  for(const x of [29,417])s+=g(x,22,r(0,0,192,168,snow,6,rim,3)+r(6,6,180,156,sky)+o(142,52,23,23,snow)+rep(6,i=>r(6+30*i,88-i%3*20,29,72+i%3*20,i%2?'#c5d6d6':'#89b3c4'))+l('M96 1V163M6 106H186',snow,7)+r(-8,158,208,13,wood,3,rim,2))
  return s+r(0,205,640,155,land)+r(0,200,640,14,wood,0,rim)+rep(8,i=>l('M'+(i*84)+' 214L'+(i*122-107)+' 364','#c78a51'))+r(0,7,640,6,'#cc8452')
 }
 function bridge(){
  let a=outside(162)+r(0,193,640,167,water)+rep(16,i=>l('M'+(i*73%647)+' '+(248+i*23%65)+'h'+(23+i%3*11),'#bceae6',3))
  a+=rep(4,i=>g(i*197-14,243,p('M0 0H91L72 20V50Q53 57 19 50V21Z','#d7caba','#635456',2.2)+p('M69 18L87 0H54V52H72Z','#a19d99')+l('M3 52Q47 59 91 52','#e5f7ed',3.3)))
  a+=r(-9,209,667,40,'#d8d0bf',3,ink,2.6)+r(0,209,640,11,'#4c5962')+l('M0 232H640','#a8917b',3)+r(0,197,640,14,'#9ea7aa',0,ink)
  a+=rep(23,i=>r(i*30,168,7,31,'#688386',2,ink,1.4))+r(-3,165,647,7,'#e6cf9b',2,ink)
  const bus=r(-80,-80,170,66,pine,9,ink,2.5)+r(-74,-73,153,32,glass,4,ink)+
   rep(5,i=>r(i*26-60,-72,4,31,snow))+r(50,-72,7,32,snow)+r(-79,-36,168,8,snow,3)+
   [-46,57].map(i=>o(i,-14,14,14,ink)+o(i,-14,7,7,'#caddd3')).join('')+o(85,-33,5,6,'#ffefaa',rim)+r(-61,-88,90,8,'#cee1dd',3,ink)
  a+=on?shift(g(473,210,bus),-240,0,1.48):g(148,210,bus)
  a+=p('M0 284L282 266L399 360H0Z',land,'#835837',3)+tree(17,146,.93)
  a+=g(274,234,r(-10,-14,20,67,honey,4,ink)+g(0,0,r(0,-8,142,16,snow,5,ink)+rep(5,j=>p('M'+(11+j*26)+'-7h13l-7 14H'+(4+j*26)+'Z',red)),1,on?-73:0)+o(0,0,11,11,rim)+o(0,0,6,6,honey))
  return a+person(111,349,1.29,'visor',persimmon,1,on)+g(186,278,r(-22,-19,44,55,snow,3,ink)+r(-12,-24,24,10,teal,3,ink)+l('M-11-4H12M-11 5H7',teal,2.2)+(on?l('M-11 19L-4 26L10 12',teal,6):''),.98,6)+(on?spark(584,134):'')
 }
 function park(){
  let a=outside(169)+p('M255 173Q471 211 430 242L298 360H640Q588 258 517 216L329 169Z',land)+tree(84,225,.95)+tree(611,207,1.3)
  const bench=g(305,301,r(-66,-36,12,37,teal,3,ink)+r(60,-36,12,37,teal,3,ink)+r(-73,-72,12,66,teal,5,ink)+r(65,-72,12,66,teal,5,ink)+rep(3,i=>r(-80,-80+i*18,166,16,wood,4,rim,2))+r(-86,-32,180,17,wood,3,rim))
  a+=shadow(312,306,112)+shadow(524,244,83)
  if(on){
   a+=bloom(524,244,tree(0,0,1.73))+bloom(307,300,g(-307,-300,bench),.42)+spark(443,107)+spark(372,190,.9)
   a+=rep(10,j=>g((j*241%385)+219,320+j%3*11,l('M0 0L0-12','#3b7854',3)+o(0,-15,6,6,j%2?'#df622e':'#fffbd2')+o(0,-15,3,3,'#ffba2d')))
  }else{
   a+=g(514,230,p('M-61 0Q-30-34 8-25Q39-32 59 0Z','#936040',rim)+l('M0-7V-68M0-59L10-73','#824927',8)+o(-9,-59,14,6,'#7bbb4a','#466f3b'))
   a+=g(289,281,r(-2,-62,10,84,wood,3,rim)+r(-57,-97,120,78,snow,4,rim)+l('M-27-66H31M-27-53H31M-25-43V-73M28-43V-73','#775543',7))
  }
  a+=person(113,348,1.2,'bun',pine,1,on)
  const coin=(x,y)=>g(x,y,o(0,0,17,17,sun,rim,2)+o(0,0,12,12,'none','#fff5a8',2)+p('M-8-6L-5 6L0-5L5 6L8-6M-9 0H9','none','#9d5819',2))
  return a+g(183,268,r(-60,-46,122,86,snow,7,ink,2)+r(-24,-53,48,12,blue,4,ink)+coin(-29,-9)+coin(-15,9)+l('M11-8H49M11 2H42',teal,4)+(on?l('M14 16l8 7l16-12',red,5):''),.93,6)
 }
 function radio(){
  let a=r(0,0,640,360,sky)+o(523,68,36,36,'#fffad9')
  a+=p('M0 143L144 42L277 175L414 63L640 147V360H0Z','#83a6a0')+p('M0 209Q132 124 250 191Q307 229 421 175T640 142V360H0Z','#4a826b')
  for(const i of [0,1])a+=tree(i?622:42,196,i?1.25:1.1)
  a+=p('M326 274Q358 200 640 203V360H0Z',grass)+person(478,238,.78,'soldier',camo,-1,on)
  a+=p('M0 260Q185 204 353 327L440 360H0Z','#abc366')+person(152,353,1.34,'soldier',camo,1,on)
  a+=g(204,267,r(-22,-33,44,77,dark,6,ink)+r(-17,-27,34,19,'#bfe894',4,ink)+l('M-14 4H13M-14 11H13M-14 18H13','#abc4ae',3)+r(7,-67,8,34,ink,2),.94,-10)
  if(on)a+=rep(4,j=>bloom(264+j*36,114-j*6,l('M-9-26Q12 0-9 26','#427579',10)+l('M-9-26Q12 0-9 26','#fff9b4',6),.09+j*.14))+spark(404,62)
  return a
 }
 function bubble(x,y,mark,side,delay){
  const cloud=p('M-55-17Q-55-39-33-39H33Q55-39 55-16V14Q55 35 34 35H-8L-33 49L-28 35H-36Q-55 35-55 16Z','#fffbea',ink,3)
  const flower=rep(6,j=>g(0,0,o(0,-13,8,11,'#dc6153',rim,1.4),1,60*j))+o(0,0,9,9,honey,rim)
  const leaf=p('M-19 18Q-28-13 23-23Q29 24-19 18Z','#69b766',teal,2.4)+l('M-27 27L10-10M-6 5V-7M-1 2H11',teal,2.8)
  const heart=p('M0 23L-20 4C-37-18-9-31 0-13C16-31 38-13 19 5Z',red,rim)
  return bloom(x,y,g(0,0,cloud+(mark==='leaf'?leaf:mark==='flower'?flower:heart),side+' 1'),delay)
 }
 function hearing(){
  let a=hall()+r(212,18,215,185,wood,5,rim,3)
  a+=r(252,21,136,184,dark,22,rim,3)+person(320,206,.78,'judge',dark)
  a+=table(161,142,318,112)+g(320,182,r(-35,-27,70,49,pine,7,rim,2)+l('M0-20V17M-24-10H24M-11 17H11M-21-10L-32 4H-10L-21-10M21-10L10 4H32L21-10',snow,2.8),.87)
  a+=person(103,345,1.03,'bun',blue,1,on)+person(534,345,1.03,'short',persimmon,-1,on)
  a+=table(167,308,300,90)+g(311,285,r(-66,-32,141,64,snow,2,rim)+l('M-51-18H50M-52 0H32M-52 18H47','#ba965a',2.4)+(on?l('M-44-26q9 14 18 0t21 0 M-37-6q5 8 11 2t20-5M-30 12Q-4 0 4 14',ink,3):'')+g(42,1,r(-4,-36,8,54,blue,2,ink)+p('M-4 18H4L0 30Z','#f5c572',ink,1.5),1,28),.95,-6)
  if(on)a+=bubble(134,73,'flower',1,.01)+bubble(509,73,'leaf',-1,.48)
  return a
 }
 function reception(){
  let a=hall()+p('M91 330L164 225H474L550 330Z','#b34239',rim,2)+l('M117 316L175 234H463L527 316Z',honey,4)
  a+=o(320,61,37,37,glass,teal,3)+o(320,61,17,36,'none',snow)+l('M284 62H356M290 45Q320 52 350 45M290 78Q320 71 350 78',snow,2)
  a+=person(320,298,.88,'host',pine,1,on)+person(110,345,1.08,'short',blue,1,on)+person(525,345,1.08,'bun',persimmon,-1,on,true)
  return a+(on?bubble(174,64,'heart',1,.07)+bubble(473,66,'heart',-1,.51)+spark(233,166)+spark(410,153):'')
 }
 function staff(){
  let a=hall()+tree(593,266,1.45)
  const screen=g(463,182,r(-9,-27,17,29,dark)+r(-42,-8,86,8,dark,3)+r(-70,-121,140,101,dark,8,ink)+r(-63,-113,126,85,glass,4)+r(-49,-107,99,72,snow,4)+r(-42,-99,43,53,wall)+o(-20,-83,12,12,skin,rim)+p('M-38-53Q-26-87-3-53Z',blue)+l('M12-84H42M12-72H42M12-61H30',teal,5))
  a+=r(368,131,93,141,pine,18,ink,3)+table(314,181,284,100)+screen
  a+=person(100,339,1.19,'glasses',blue,1,on)
  const visitor=person(305,348,1.09,'bun',persimmon,1,on)
  a+=on?shift(g(41,0,visitor),-77,0,.95):g(-36,0,visitor)
  a+=g(167,245,r(-56,-48,112,98,snow,6,rim)+r(-27,-43,54,8,teal,3)+r(-39,-19,78,45,land,4,rim)+l('M-28 14V-9H22V3H-13V19M12 3V18H33',teal,4)+o(22,-9,6,6,red),.91,7)
  return a+(on?bloom(446,268,g(0,0,p('M-73 0H-5V-23L38 11L-5 46V23H-73Z',sun,rim,3)+l('M-62 9H8',snow,4),.85))+spark(391,95):'')
 }
 const body=({gong:bridge,yi:staff,hyeong:hearing,byeong:radio,hojo:park,yejo:reception})[id]()
 return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><defs>'+gradients.join('')+'</defs>'+body+'</svg>'
}