// Six scenes for the Hanyang picture book. Staging, marks and gestures are illustrative.
// The same two imagined guests as in journey/envoys.js. No rank badges.
const captions={
 hojo:['호조 관리 앞에서 수레의 쌀 두 자루와 창고의 한 자루를 살펴요.','수레에서 한 자루를 들여와 창고에는 두 자루, 수레에는 한 자루가 있어요.'],
 rice:['쌀자루에 바가지를 넣어요. 옆에 빈 그릇이 있어요.','쌀을 한 바가지 떠서 그릇에 담았어요.'],
 ledger:['쌀 세 통 앞에 장부를 펼쳤어요. 아직 금이 두 줄이에요.','한 줄을 더 그어 쌀 세 통을 세 줄로 나타냈어요.'],
 yejo:['예조 관리가 손님을 맞을 자리를 살펴요.','두 손님 자리에 방석을 하나씩 펼쳐 놓았어요.'],
 guest:['붉은 옷 사신이 먼 곳에서 편지 한 통을 가져왔어요.','편지가 사신의 손에서 조선 관리의 손으로 건너갔어요.'],
 feast:['경회루 누각 안에서 두 사신이 잔칫상 앞에 앉았어요.','두 손님 상에 세 빛깔 떡을 한 접시씩 올렸어요.']
}
const ink='#332937',deep='#1c3341',navy='#203c4a',jade='#13655e',jade2='#289381'
const cream='#fff3cf',pale='#fbd692',gold='#ecac46',red='#c44434',wine='#792032'
const earth='#673726',chest='#8f552d',skin='#ffe0b6',line='#7e432e'
const cloth=[
 ['red', '#8a2131','#ed8654','#ffc676'],
 ['blue','#173a63','#509da6','#93dbce'],
 ['jade','#134d4c','#76c4a4','#c9e292'],
 ['porter','#403d58','#9cbccc','#eeefdc']
]
const visitorCloth=who=>who===1?['mulberry','#711b3b','#e76980','#f9ac83']:cloth[who]
const palettes={
 mulberry:['#ee7784','#c63159','#9a214d','#691c3c'],
 sky:['#62bdd4','#a4ddde','#f2ecbd','#ffe5ab'],
 far:['#67ada2','#b5d0a8'],near:['#297c79','#6da581'],
 pond:['#268788','#57b5aa','#bee2b6'],tile:['#498386','#315863','#1c384e'],
 gold:['#fff0a2','#edac4a','#b86c29'],floor:['#e9b675','#f4cd8d','#eeac67'],
 trim:['#223347','#405164','#152a3a'],column:['#812236','#c34a31','#df633d','#9e3023','#712027'],
 skin:['#fff3c8','#ffdaa9','#f8bc88','#df8d61'],ear:['#ffdfad','#f19066'],
 blush:['#ef785f','#fa977e','#ffc397'],hair:['#342734','#4d3841','#241e2b'],hat:['#49506a','#2b2c44','#1e1c31'],
 eye:['#241c2a','#2a1c25','#905132'],sash:['#3c2632','#623737','#352331'],
 jade:['#85d7bc','#35ac95','#187768','#12504f'],blue:['#6bb9c5','#3489ab','#255881','#153d61'],
 red:['#ff9062','#ec5541','#bf3032','#821f31'],porter:['#ccdde1','#8bb9ce','#547d9d','#494260'],
 china:['#708f80','#a4c4a9','#fff2ce','#b8d2b2','#588b84'],
 wood:['#df9d4e','#bc6634','#853821'],straw:['#ffe3a1','#ebbe73','#cb884a','#98491e'],
 mouth:['#511e2c','#c34442'],paper:['#fff8d9','#fff3c6','#f3d994'],
 clay:['#ffeaa9','#de963b','#b96023','#75301d'],grain:['#fffbe5','#ffedc1','#ecc78b']
}
const f=n=>Math.round(n*100)/100
const rep=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
const edge=(s,w)=>s?' stroke="'+s+'"'+(w===2?'':' stroke-width="'+w+'"'):''
const p=(d,b='none',s,w=2)=>'<path d="'+d+'" fill="'+b+'"'+edge(s,w)+'/>'
const l=(d,s,w=2)=>p(d,'none',s,w)
const e=(x,y,a,b,c,s,w=2,t=0)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+a+'" ry="'+b+'" fill="'+c+'"'+edge(s,w)+(t?' transform="rotate('+t+' '+x+' '+y+')"':'')+'/>'
const r=(x,y,a,b,h,c,s,w=2)=>'<rect x="'+x+'" y="'+y+'" width="'+a+'" height="'+b+'"'+(h?' rx="'+h+'"':'')+' fill="'+c+'"'+edge(s,w)+'/>'
const g=(x,y,v,z=1,a=0)=>{
 const tr=(x||y?'translate('+x+' '+y+')':'')+(a?' rotate('+a+')':'')+(z!==1?' scale('+z+')':'')
 return tr?'<g transform="'+tr+'">'+v+'</g>':v
}
const mirror=(x,v)=>g(x,0,v,'-1 1')
const fade=(opacity,v)=>'<g opacity="'+opacity+'">'+v+'</g>'

export function human(id,on=false,uid='human'){
 if(typeof id!=='string'||!Object.prototype.hasOwnProperty.call(captions,id))return ''
 // The six scene initials differ. Prefix each instance and keep frequent paint URLs short.
 const safe=Array.from(String(uid),c=>/[a-z0-9-]/i.test(c)?c:'_'+c.codePointAt(0).toString(16)+'_').join('')
 const prefix='h'+id[0]+(+!!on)+'_'+safe+'_',names=new Map()
 const root=key=>{
  if(!names.has(key))names.set(key,prefix+names.size.toString(36))
  return names.get(key)
 }
 const paint=key=>'url(#'+root(key)+')'
 const defs=new Map()
 function shade(k,axis='v'){
  const key=k+axis
  if(!defs.has(key)){
   const t=axis==='c'?'radialGradient':'linearGradient'
   const coords=axis==='v'?' x2="0" y2="1"':axis==='d'?' x2=".79" y2=".78"':axis==='c'?' cx=".36" cy=".28" r=".77"':''
   const a=palettes[k],colors=a.map((v,i)=>'<stop offset="'+f(i/(a.length-1))+'" stop-color="'+v+'"/>').join('')
   defs.set(key,'<'+t+' id="'+root(key)+'"'+coords+'>'+colors+'</'+t+'>')
  }
  return paint(key)
 }
 function stamp(key,build,x=0,y=0,scale=1,angle=0){
  if(!defs.has(key))defs.set(key,'<g id="'+root(key)+'">'+build()+'</g>')
  const tr=(x||y?'translate('+x+' '+y+')':'')+(angle?' rotate('+angle+')':'')+(scale!==1?' scale('+scale+')':'')
  return '<use href="#'+root(key)+'"'+(tr?' transform="'+tr+'"':'')+'/>'
 }
 function pattern(key,w,h,contents){
  if(!defs.has(key))defs.set(key,'<pattern id="'+root(key)+'" width="'+w+'" height="'+h+'" patternUnits="userSpaceOnUse">'+contents+'</pattern>')
  return paint(key)
 }
 const rules=[],motions=new Map()
 // Tracks use the same coordinate space as the drawing. No script or repeating motion.
 // The final transform is the SVG attribute. Reduced motion skips the animation.
 // Let the effect expire so the ending stays sharp when the parent view is resized.
 function track(v,keys){
  const [_,x=0,y=0,a=0,sx=1,sy=sx,o=1]=keys[on?keys.length-1:0]
  let extra=''
  if(on){
   const pos=keys.some(([,a,b])=>a||b),rot=keys.some(row=>row[3])
   const zoom=keys.some(([,,,,i=1,j=i])=>i!==1||j!==1),visible=keys.some(row=>row[6]!==undefined)
   const byStyle=new Map()
   for(const [t,u=0,w=0,h=0,i=1,j=i,alpha=1] of keys){
    const transform=(pos?'translate('+u+'px,'+w+'px)':'')+(rot?' rotate('+h+'deg)':'')+(zoom?' scale('+i+','+j+')':'')
    const style=(transform?'transform:'+transform+';':'')+(visible?'opacity:'+alpha:'')
    byStyle.set(style,(byStyle.get(style)||'')+t+'%,')
   }
   const frames=Array.from(byStyle,([style,t])=>t.slice(0,-1)+'{'+style+'}').join('')
   if(!motions.has(frames)){
    const k=root('k'+rules.length)
    motions.set(frames,k)
    rules.push('@keyframes '+k+'{'+frames+'}.'+k+'{animation:'+k+' 2.05s ease-in-out}')
   }
   extra=' class="'+motions.get(frames)+'"'
  }
  if(!on&&!o)return ''
  const trs=(x||y?'translate('+x+' '+y+')':'')+(a?' rotate('+a+')':'')+(sx!==1||sy!==1?' scale('+sx+' '+sy+')':'')
  const attrs=extra+(trs?' transform="'+trs+'"':'')+(o===1?'':' opacity="'+o+'"')
  return attrs?'<g'+attrs+'>'+v+'</g>':v
 }
 const reveal=(v,a,b,incoming=true)=>track(v,[[0,0,0,0,1,1,+!incoming],[a,0,0,0,1,1,+!incoming],[b,0,0,0,1,1,+incoming],[100,0,0,0,1,1,+incoming]])
 const flower=(x,y,s=1)=>stamp('fl',()=>p('M0-5C-8-16-13-2-7 1C-17 6-7 15-2 8C4 18 13 9 8 4C19-3 9-12 4-6Q2-7 0-5',cream,earth,1)+e(1,1,3,3,gold),x,y,s)
 function cloud(x,y,z=1){
  return stamp('cloud',()=>p('M-94 0Q-101-8-58-10C-61-28-27-36-17-21Q-2-34 18-21Q45-24 47-11Q54-18 68-9Q124-8 102 0H77Q63 5 43 3L18 5H-24Q-51 3-57 0Z','#fff5d5')+
    l('M-52 10H-12M9 11H64M-1-6C11-12 17-9 15-6S9-4 10-6M35-7H66',cream,2),x,y,z)
 }
 function mountains(quiet=false){
  return r(0,0,640,360,0,shade('sky'))+(quiet?'':e(375,64,34,34,'#fff7cc'))+
   cloud(71,66,.86)+cloud(510,44,.75)+cloud(291,83,.64)+
   p('M0 116Q51 68 105 111Q115 124 168 108C190 100 219 52 231 57L239 49L246 56L257 52Q271 74 292 83L308 80Q337 106 366 100C401 98 414 60 433 71Q444 59 466 89C490 106 506 99 514 87Q536 74 552 92Q599 54 640 94V235H0Z',shade('far'))+
   p('M175 116L239 49L231 75L238 71L213 107L248 80L221 113M250 75L257 52L265 69L259 66L259 80M392 91L432 70L418 93L436 80L424 101','#e9efcd99')+
   p('M0 141Q73 99 110 132Q130 107 149 116Q167 111 187 137Q202 128 204 115Q226 88 251 102Q297 140 337 123Q392 96 439 123Q518 139 532 96Q575 112 640 104V235H0Z',shade('near'))+
   p('M0 138Q70 118 145 132T352 131Q440 110 640 136V219H0Z','#ffe9ad40')+
   (quiet?'':l('M302 44q6-3 12 3q5-8 10-7M332 34q4-5 10-1q4-8 9-6M282 35q4-2 9 1q3-5 7-5','#31606b',2.1))
 }
 function roof(x,y,z=1){
  return stamp('pal',()=>{
   const pane=pattern('panes',8,10,r(0,0,8,10,0,'#fcdf9a')+l('M0 0H8M0 0V10','#8b4c32',2))
   const eaves=pattern('eaves',19,10,r(0,0,19,10,0,jade)+p('M0 5L5 0L10 5L5 10ZM12 4H18V7H12',pale))
   const rays=rep(21,i=>'M'+((i-10)*6)+' -33L'+((i-10)*12)+' 3')
   return r(-112,3,224,75,0,'#aa3c2f',earth)+r(-107,12,214,51,1,pane,earth)+
    l('M-80 11V70M-49 11V70M-17 11V70M17 11V70M49 11V70M80 11V70','#913022',7)+
    r(-119,6,238,13,1,eaves,deep)+r(-125,19,250,6,2,'#e87046',earth)+
    p('M-142-11Q-89-10-60-42Q0-36 60-42Q88-10 142-11L124 6Q0 17-124 6Z',shade('tile'),deep,2.8)+
    l(rays,'#88b2ae',1.65)+
    l('M-144-11Q-125 3 0 3T144-11M-65-45Q0-39 65-45','#263f4b',7)+
    l('M-144-13Q-125 1 0 1T144-13M-65-47Q0-41 65-47','#b0c8b8',2.4)+
    l('M-113-13l3-8l6 3m211-1l5-3l4 8M-62-44l-6-9m130 9l6-9',deep,4)
  },x,y,z)
 }
 function tree(x,y,s=1,green=false){
  return stamp(green?'pine':'tree',()=>{
   const colors=green?['#155350','#267560','#398963','#74ae64']:['#b34423','#db582d','#f3912f','#ffc442']
   const bunch='M-42 1Q-54-15-29-17Q-22-37-1-30Q24-41 30-19Q51-18 42-7Q54 7 27 9Q11 18 0 11Q-28 24-31 10Q-48 12-42 1Z'
   const branch=p('M-27 156C1 107-14 74-7 45C19 15 24 6 33-24L35 3L85-22L43 8Q-7 40 14 97Q32 67 60 50Q75 42 86 15L81 43L122 45L77 51Q23 66 13 132L27 156Z','#5d3828',earth,1.5)+
    l('M-4 136Q9 108 4 72M9 37Q30 14 37 7','#c47c45',4)
   const spots=[[-20,58,1],[47,-2,1.09],[100,25,.93],[-10,3,1.32],[64,25,.75],[125,15,.65]]
   return branch+spots.map(([u,v,w])=>stamp(green?'pn':'gn',()=>p(bunch,colors[0])+g(-4,-8,p(bunch,colors[1]),.98)+g(-4,-15,p(bunch,colors[2]),.88)+p('M-38-23Q-44-36-27-35Q-21-51 1-41Q19-49 20-32Q41-33 32-23Q16-30 4-22Q-9-25-16-20L-24-27Z',colors[3]),u,v,w)).join('')+
    l('M9 32l9-4m67-42 12-5m-114 49 10-6m65 14l-4 6m70 13 5-5m-61-39 11-6',green?'#87b56a':'#ffd15d',4)
  },x,y,s)
 }
 function yard(){
  return mountains()+roof(101,135,.78)+roof(343,145,1.1)+roof(579,138,.76)+
   tree(641,95,'-1.15 1.15',true)+tree(-5,78,1.1)+tree(72,145,.73,true)+
   p('M0 153Q133 181 304 159T640 150V260H0Z','#daaf81')+
   r(0,168,640,67,0,'#ffe6ba')+r(0,153,640,15,0,shade('tile'))+
   l('M0 172H640M0 215H640','#bd6741',4)+
   r(0,217,640,143,0,shade('floor'))+
   p('M0 217H640L550 238L511 226L251 232L240 244L81 241L0 259Z','#a17f7339')+
   l('M0 278H640M0 325H640M82 217L-30 322M209 217L114 360M301 217L277 360M405 217L488 360M542 217L660 331','#b67343',1.3)+
   l('M68 277H292M284 325H591M381 274h87M113 248h55','#ffe7b4',2.4)
 }
 function pineCorners(){
  const twigs=p('M0 0H147Q80 3 47 19L115 42L30 35L0 90Z','#573a2b')+
   l('M8 34L77 10M46 29L126 43M59 24L121 7','#4e3927',4)+
   p('M2 35Q25 16 47 22Q47 3 84 8Q107 17 91 26Q111 20 143 37Q111 44 100 41Q88 58 31 46Q28 65 0 54Z','#236458')+
   p('M1-3H116Q128-1 114 11Q135 19 111 22Q92 14 80 21L77 15Q53 29 24 22Q18 39-4 45Z','#5c9252')
  const spray=stamp('spray',()=>twigs)
  return spray+mirror(640,spray)
 }
 function face(who,thanks=false,beat=58){
  const carrier=who===3
  const c=shade('skin','c'),hair=shade('hair','h')
  const ear=x=>g(x,6,e(0,0,13,15,shade('ear','d'),ink,2.7)+l('M-5-2Q1-10 7-3Q8 4 0 5','#b86747',1.9))
  const cheeks=fade(.70,e(-30,16,15,8,shade('blush','c'))+e(43,15,11,7,shade('blush','c')))
  const blush=l('M-36 16l2-5m4 6 2-4m5 5 2-4m58 3 2-5m4 5 2-5','#e48262',1.6)
  const head=ear(51)+p('M-56 6C-64-32-41-51-4-52Q48-55 55-18L56 1Q62 26 44 39Q21 57-16 47Q-49 39-56 6Z',c,ink,3.1)+
    p('M-52-25Q-5-43 54-25L54-16Q20-26-24-14Q-34-7-36 10L-42 19L-49 12Z','#e990625f')+
    cheeks+blush+
    p('M-54 18Q-72-26-39-45Q18-57 53-33L54-15Q7-30-36-15Q-38-1-46 3L-46 17Z',hair,ink,2.6)+
    l('M-45-14l-3 14m8-15-4 8','#765552',2.1)+ear(-53)
  const nose=p('M12-1Q10 9 14 11Q20 15 21 10Q17 7 18 3Z','#e68761')+e(16,8,2.4,1.5,'#fff1d1')
  function eye(x,y,z){
   return g(x,y,
    p('M-11 2Q-6-12 4-9Q9-8 10 2Q6 9-3 8Q-10 7-11 2','#fff6df')+
    e(2,0,7.4,9,shade('eye'),ink,1.35)+e(-.25,-3.7,2.4,2.4,'#fff')+e(5,3,1.4,1.25,'#ffe494')+
    l('M-12 1Q-6-12 5-8Q9-6 10-2','#402632',2.65),z)
  }
  const brow=p('M-26-10Q-17-21-4-14Q-2-11-5-10Q-17-14-24-7Q-28-7-26-10M28-13Q38-21 47-12L47-9Q39-14 30-9Z','#412734')
  const open=brow+eye(-12,2,1)+eye(37,1,.90)
  const smile=brow+l('M-22 6Q-14-6-3 4M29 3Q36-7 44 4','#3d2530',3.7)+l('M-19 10Q-13 8-10 10M35 9L40 9','#cc734d',1.8)
  const small=p('M1 24Q17 31 30 23Q18 40 1 24Z','#943633','#6f282d',1.35)
  const big=p('M0 24Q16 31 31 23Q27 39 15 39Q4 37 0 24Z',shade('mouth'),'#71242b',1.8)+
    p('M6 27Q13 30 27 25Q18 34 6 27Z',cream)+p('M9 35Q16 30 24 34Q18 40 9 35Z','#f3917c')
  const expression=thanks&&on?reveal(open+small,beat,beat+5,false)+reveal(smile+big,beat,beat+5,true):open+small
  const beard=who===0||who===1?
   p(who===0?'M15 18C6 12 0 25-13 19Q-6 33 15 22C25 29 36 25 39 16Q28 24 22 17Z':
    'M15 19Q10 14-2 18Q-15 25-17 31Q-6 25 3 25Q12 25 15 21Q26 26 36 24L44 29Q40 12 15 19',hair,ink,1.5)+
   p(who===0?'M-1 44Q16 40 29 44Q24 61 14 62Q4 61-1 44Z':'M-38 29Q-21 46 0 43Q15 38 33 44Q46 39 54 26C48 50 32 58 11 66Q-1 63-6 56Q-31 49-38 29Z',hair,ink,2.2)+
   l('M9 46Q8 52 12 55M17 46L16 56M23 47L21 52','#735054',1.3):''
  const wing=carrier?'':who<2?stamp('gauzeWing',()=>p('M-44-34Q-71-26-97-28C-123-30-122-64-98-64Q-70-65-44-56Z','#393949','#1a1c2a',3)+
   l('M-108-52Q-105-65-67-57','#666779',1.9)):stamp('capWing',()=>p('M-44-45Q-74-44-101-48C-118-50-120-67-101-65L-47-57Z',shade('hat'),ink,2.8)+
   l('M-105-61L-69-57M-102-53L-59-49','#6c7082',1.8))
  const hat=carrier?'':wing+mirror(0,g(0,0,wing,.92))+
   (who<2?p('M-51-57L-48-92Q-47-106-19-107L14-107Q42-105 44-90L48-55Z','#222431','#1a1c2a',3)+
    l('M-5-106L-5-78M-39-88Q-38-101-20-100','#494b62',2):
    p('M-47-52C-48-89-43-99-12-101C19-102 41-98 43-60Z',shade('hat','h'),ink,3.1)+
    l('M-38-76Q-33-95-23-95M-17-96L-9-96','#787b8c',2.2))+
   p('M-62-27C-62-69-46-76-9-78Q55-84 60-33L59-24Q16-33-47-21Q-61-19-62-27Z',shade('hat'),ink,3.3)+
   l('M-51-43Q-45-69-26-70M-16-69Q-8-42-14-30M31-66Q44-51 43-33','#55576c',2)+
   p('M-62-28Q7-43 59-33L60-23Q16-32-61-18Z','#232033',ink,2.7)+
   l('M-49-26Q11-37 55-29','#6a697c',1.4)
  const wrap=carrier?p('M-45-47Q-60-63-32-76Q-9-85 2-57Q36-53 46-27Z',hair,ink,3)+
   p('M-58-24Q-31-56-14-54Q30-60 57-27L53-17Q9-30-54-10Z','#fff3ce',ink,2.6)+
   l('M-52-19Q12-41 51-21','#d3ab72',2):''
  return head+nose+expression+beard+(carrier?wrap:hat)
 }
 function coat(who,standing=false){
  const [k,s,t]=visitorCloth(who),robe=shade(k,'d')
  const hem=standing?'L92 243Q6 256-88 243L-65 145':'L87 211H-87L-65 145'
  return p('M56 143'+hem+'L-69 78Q-63 40-32 42L33 40Q72 43 74 84L56 143Z',robe,ink,3)+
   p('M-62 72Q-49 86-50 119L-43 166L-59 170L-61 103Z',s)+
   p('M30 47Q62 47 64 82L51 70Q43 56 30 47Z',t)+
   p('M-32 42Q6 71 40 44L39 51Q12 93-35 57Z',cream,s,2)+
   l('M-34 59Q4 91 39 54',s,5)+l('M-30 58Q7 88 39 54',pale,1.6)+
   l('M35 60Q49 83 45 106',s,2)+e(42,78,2.5,2.5,gold,earth,1.2)+
   p('M-62 141Q8 150 54 139L55 154Q-2 166-62 157Z',shade('sash'),ink,2)+
   l('M-57 146Q7 156 48 143',gold,1.2)+rep(6,i=>r(-52+i*18,146+(i===0?1:4)-Math.max(i-3,0)*2,11,7,2,who===1?'#9bddcd':pale,earth,1.1))+
   l('M-38 165L-43 203M32 164L43 207M-4 169L-1 192',s,2)
 }
 function palm(){
  return p('M-8-12L18-15Q35-25 52-18L64-13C77-14 82-5 73 1Q63 10 41 14Q17 20-8 15Z',shade('skin','d'),line,2.4)+
   l('M73-3Q58 5 48 4M63 6L51 8M51 12L40 13','#b56443',1.6)+
   p('M18-9Q23-3 38-1Q49 1 43 12Q29 19 18 12Z','#f097673e')
 }
 function thumb(){
  return p('M-5-10Q4-16 14-16L34-24C47-28 51-17 42-12L25-3Q11 0-3 1',shade('skin','c'),line,2.2)+
   l('M36-21Q42-23 44-18','#fff2c9',1.8)
 }
 function handover(who,front=false){
  const receiving=who===2,[k,s,t,b]=cloth[who]
  const sequence=[[0,0,0],[10,0,0],[42,63,-23],[57,63,-23],[89,-7,12],[100,-7,12]]
  if(receiving)sequence.forEach(row=>{if(row[1]===0){row[1]=-7;row[2]=12}else if(row[1]===-7){row[1]=0;row[2]=0}})
  if(front)return g(185,261,track(thumb(),sequence))
  const sleeve=p('M44-79C7-72-12-33-9 18Q-7 76 24 82Q81 89 149 36L143-25L86-9Q92-50 64-70Q57-81 44-79Z',shade(k,'d'),ink,3)+
   p('M-2 7C3 29 22 39 57 35Q124 21 141 0L143 33Q64 93 21 78Q-9 68-2 7Z',s)+
   p('M-1-11Q4-67 37-72Q45-76 54-71Q21-61 17-26Z',t)+
   l('M15 2Q45-25 83-10M14 10Q53-5 64-4M95-12L120-15',s,3)+
   l('M34 68Q69 68 112 39',b,1.4)
  const cuff=e(0,7,18,34,s,ink,2.4,-8)+e(4,6,18,31,cream,ink,2.2,-8)+e(8,7,13,26,'#6f372d',earth,1.8,-8)+
   g(6,0,palm())+p('M-12-27Q-3-11-5 31Q-14 38-18 29Q-23-4-30-22Z',s,ink,1.8)+
   l('M-24-23L-14 31M-16-23L-7 28',b,2.3)
  return g(42,261,track(sleeve,sequence.map(([t,x,y])=>[t,0,f(y*.28),0,f(1+x/137),1]))+
    g(137,0,track(cuff,sequence)))
 }
 function letter(){
  return r(-67,-40,134,82,4,shade('paper','d'),earth,3)+
   r(-60,-33,120,68,2,'none',gold,1.5)+
   p('M-65-36L0-3L65-36L65 36L9 3L-65 37Z','#ffe5a6')+
   p('M-66-36L0 5L66-36Q67-40 63-40H-62Q-68-40-66-36Z',cream,'#bd853d',1.8)+
   l('M-67 0H67M0-40V42','#8c2828',7)+l('M-67-1H67M-1-40V42','#e5452a',3.4)+
   l('M-2 2C-49-20-12-28 1-3C18-29 42-17 3 0M-6 3L-19 26M4 2L19 22',wine,5)+
   l('M-2 2C-49-20-12-28 1-3C18-29 42-17 3 0M-6 3L-19 26M4 2L19 22','#f05737',2.8)+
   e(0,0,9,9,gold,wine,2)+flower(-1,-1,.56)
 }
 function guest(){
  const bodies=g(132,126,coat(0),1.12)+mirror(640,g(132,126,coat(2),1.12))
  const heads=g(132,127,track(face(0,true),[[0,0,0,0],[28,4,6,5],[60,6,11,8],[84,0,5,3],[100,0,5,3]]),1.09)+
   mirror(640,g(132,127,track(face(2,true),[[0,3,3,4],[22,2,3,4],[55,5,8,7],[76,7,12,9],[100,2,4,3]]),1.07))
  const sheet=track(letter(),[[0,247,219,-6],[10,247,219,-6],[42,320,197,0],[57,320,197,0],[89,393,219,6],[100,393,219,6]])
  return yard()+pineCorners()+bodies+heads+handover(0)+mirror(640,handover(2))+sheet+
   handover(0,true)+mirror(640,handover(2,true))
 }
 function hallFront(){
  const band=pattern('beam',42,19,r(0,0,42,19,0,'#185251')+
   p('M1 9L12 1L31 1L41 9L31 18H12Z','#2c9073','#9ec688',1.5)+
   p('M10 9Q22-5 33 9Q21 23 10 9',red,cream,1.2)+e(21,9,3,3,pale))
  const post=stamp('post',()=>r(-5,2,46,262,4,shade('column','h'),earth,3)+
   l('M6 26V210','#ff845453',4)+r(-8,215,53,15,3,'#155964',ink,2)+
   r(-12,229,62,23,5,'#d9b593',earth,2)+r(-13,245,66,12,3,'#e2c49e',earth,2)+
   p('M-8 4H87L79 21H62L51 34L30 43H-9Z',jade,deep,2.2)+
   l('M0 37H29L47 28L57 17H76',pale,3)+r(-10,40,53,9,2,jade2,deep,2)+
   g(20,20,flower(0,0),1.2))
  return r(0,0,640,28,0,'#9c2921',earth)+r(0,0,640,19,0,band,deep)+
   l('M0 22H640',pale,2)+post+mirror(640,post)
 }
 function pond(){
  const wave=pattern('waves',181,43,
   l('M2 37H29M36 37H39M32 9H116M121 9H138M119 30H167M21 16H31M136 25H149','#e3f9c6',2.1)+
   l('M14 30H73M56 17H142M153 17H166M116 38H149','#217877',2))
  const rail=pattern('rail',71,62,r(27,0,15,61,0,shade('column','h'),earth,2)+
   r(24,0,22,12,1,jade,deep,2)+r(24,50,22,10,1,jade,deep,2))
  return mountains()+roof(181,104,.60)+roof(501,107,.76)+
   tree(574,87,'-.67 .67')+tree(12,92,.74,true)+tree(258,113,.43)+
   r(0,126,640,12,0,'#f1c57e',chest)+
   r(0,139,640,100,0,shade('pond'))+fade(.55,r(0,141,640,92,0,wave))+
   r(0,171,640,62,0,rail)+r(0,167,640,13,0,shade('wood'),earth)+
   r(0,157,640,12,2,shade('tile'),deep)+l('M0 158H640','#7cad8c',2.4)+
   r(0,222,640,13,0,shade('wood'),earth)+
   r(0,235,640,125,0,shade('wood'))+l('M0 262H640M0 296H640M0 334H640M320 235V360',earth,2.2)+
   p('M87 243H553L656 363H-16Z',jade,earth,3)+l('M2 359L90 247H550L637 359',gold,4)
 }
 function folded(who){
  const [k,s,t,b]=visitorCloth(who)
  const arm=p('M-45 46Q-85 50-101 99Q-112 143-88 159Q-55 172-23 138L-29 85L-45 89Q-32 53-45 46Z',shade(k,'d'),ink,3)+
   p('M-99 114Q-91 147-40 124L-31 140Q-90 185-99 114Z',s)+
   l('M-90 99Q-66 78-44 89M-79 102L-58 93',s,2.5)+
   e(-31,111,16,27,s,ink,2.2,-6)+e(-27,111,15,24,cream,ink,2.2,-6)+e(-24,111,11,19,earth,ink,1.6,-6)+
   l('M-51 89L-43 137M-58 90L-50 139',b,2.5)
  return arm+mirror(0,arm)+
   p('M-27 105Q-7 95 1 98L26 105L27 120Q1 128-25 119Z',shade('skin','d'),line,2.4)+
   l('M-12 101Q2 102 15 109M-18 109Q-5 107 4 112M-12 115L1 117',line,1.8)+
   p('M25 103Q14 96-2 99Q-8 107 9 106L15 112Z',skin,line,1.5)
 }
 function cup(){
  return e(0,25,38,8,'#102b3088')+
   r(-15,20,30,8,3,shade('china','h'),navy,2)+
   p('M-34-5Q-30 24 0 24Q29 24 34-5Z',shade('china','h'),navy,2.2)+
   l('M-30 5Q1 18 30 5',jade,2)+flower(-3,15,.52)+
   e(0,-5,34,11,cream,navy,2)+e(0,-5,29,8,'#699283')+
   e(0,-3,25,5,'#c9e6b7')+l('M-15-2Q-9 0 9-2','#fff',2)
 }
 function tray(){
  const leg=r(-116,299,23,43,4,shade('column','h'),earth,2.5)+r(-118,331,27,10,2,'#cd8947',earth,2)
  return e(0,341,147,14,'#15373768')+leg+mirror(0,leg)+
   p('M-132 294H132V317H115Q112 330 95 330L74 319H-74L-95 330Q-112 330-115 317H-132Z',shade('column','h'),earth,3)+
   l('M-108 318Q-105 332-78 315H78Q105 332 108 318',pale,1.8)+
   p('M-143 300L-125 249L125 249L143 300V309L136 313H-136L-143 309Z',wine,ink,3)+
   p('M-143 300L-119 241H119L143 300L138 304H-138Z','#923e22',earth,3)+
   p('M-134 298L-114 246H114L134 298Z','#1d5f59',gold,3)+
   l('M-136 306H136',pale,2)+g(-87,260,cup())
 }
 function dishes(){
  function cake(x,y,c,z){
   return g(x,y,e(0,7,26,9,'#7b4e273d')+
    p('M-24-3C-25-18 24-20 24-3L24 4Q22 14 1 14Q-20 15-24 5Z',c[0],earth,2.1)+
    e(0,-4,24,11,c[1],c[2],1.4)+l('M-18-7Q-12-12-1-11',cream,2.2)+
    p('M1-4C-7-13-16-5-6-4Q-16 2-3 1Q1 6 5 0Q17 2 9-4Q14-12 1-4Z',z)+e(1,-3,3,2,pale),1)
  }
  return p('M-83-3Q-78 32 0 30Q74 32 83-3Z',shade('china','h'),navy,2.5)+
   e(0,-5,84,26,cream,navy,2.5)+e(0,-5,76,22,'none',jade,2)+e(0,-5,65,18,'#f3dba6','#ce955d',1.4)+
   flower(-70,-3,.53)+flower(70,-3,.53)+
   cake(-29,-17,['#e5c695','#fffbee','#d8ad75'],red)+
   cake(28,-17,['#cb503c','#ffad92','#df6555'],cream)+
   cake(0,0,['#619555','#b4cf73','#659452'],jade)
 }
 function feast(){
  const person=i=>g(164,132,coat(i)+folded(i)+
   track(face(i,true,i?78:40),[[0,0,0],[i?51:12,0,0],[i?78:40,5,8,7],[i?93:62,1,3,2],[100,1,3,2]]),.85)
  const table=g(164,0,stamp('table',tray))
  function place(a){
   const plate=stamp('dish',dishes)
   const shadow=reveal(e(0,291,83,15,'#072a2f91'),a+14,a+34)
   const carrying=stamp('help',()=>p('M-52 40Q-52 19-23 8H23Q53 20 53 39L80 137H-74Z',shade('jade','h'),deep,3)+
    p('M-53 38Q2 56 53 37L56 56Q0 69-56 56Z',cream,deep,2)+
    g(-37,24,palm(),.94)+l('M-55 66Q0 79 57 65',gold,3))
   return g(204,0,shadow+
    track(carrying,[[0,0,439],[a,0,439],[a+32,0,268],[a+47,0,427],[100,0,427]])+
    track(plate,[[0,0,439],[a,0,439],[a+32,0,268],[a+36,0,271],[100,0,271]]))
  }
  return pond()+hallFront()+person(0)+mirror(640,person(1))+table+mirror(640,table)+place(2)+mirror(640,place(47))
 }
 function tag(count){
  const field=count===1?'#9e3c2b':'#13625e'
  return r(-32,-23,64,48,2,'#ac6937',earth,2)+
   r(-32,-26,64,47,2,pale,earth,2)+r(-28,-22,56,39,2,field,earth,1.4)+
   l('M-21 12H21',gold,1.8)+
   (count===1?e(0,-4,12,12,cream,gold,2):
    e(-13,-4,10,10,cream,gold,2)+e(13,-4,10,10,cream,gold,2))+
   e(0,-23,4,4,earth,pale,1.6)+l('M0-23L0-38',earth,5)+l('M0-23L0-38',gold,2.4)
 }
 function weave(){
  return pattern('weave',8,8,l('M1 0V8M5 0V8M0 1H8M0 5H8','#703111',.9)+l('M2 0V8M0 2H8',cream,1))
 }
 function sack(n){
  const d='M-13-43C-30-38-42-31-45-7Q-50 25-46 37Q-47 51-31 52Q0 56 34 52Q49 49 46 35Q53 2 39-24Q32-40 11-43L19-55Q1-60-19-55Z'
  return p(d,shade('straw','c'),earth,2.9)+fade(.36,p(d,weave()))+
   l('M-36-20Q-30-32-20-34M-40-9L-39-13M25 44Q36 43 39 35M-32 41L-36 34M-13-53L-10-48M11-54L9-48',chest,2.2)+
   l('M-17-44Q5-41 16-44',earth,8)+l('M-17-45Q5-42 16-45',gold,4)+
   p('M0-40Q-10-29-19-30Q-23-37-4-42Q6-49 20-37Q21-31 0-40Z',chest,earth,1.8)+
   l('M-6-38Q-20-24-16-16M8-37Q17-28 15-18',earth,2.1)+(n?g(0,4,tag(n)):'')
 }
 function cart(){
  const spokes=rep(8,i=>g(0,0,p('M-4-43L-6-10H6L4-43Z',chest,earth,1.6),1,i*45))
  const wheel=e(0,0,53,53,'#974326',ink,3)+e(0,0,43,43,'#f4ba6b',earth,2)+spokes+
   e(0,0,49,49,'none',gold,2)+
   rep(6,i=>g(0,0,e(0,-18,10,14,shade('gold','d'),earth,1.8),1,i*60))+
   e(0,0,13,13,shade('red','c'),earth,2.4)+e(-3,-5,3,2,'#ffbd6a')
  const slat=r(21,0,207,17,2,shade('wood'),earth,2.1)+e(30,8,3,3,gold,earth,1.3)+e(218,8,3,3,gold,earth,1.3)
  return r(0,261,228,14,3,chest,earth,2.2)+
   r(23,203,14,69,3,chest,earth,2.4)+r(210,207,13,66,2,chest,earth,2.4)+
   g(0,231,slat)+g(0,251,slat)+l('M47 235H129M149 256H190','#f4b967',2)+
   g(117,284,wheel)
 }
 function warehouse(){
  const plank=pattern('plank',24,50,r(0,0,24,50,0,'#603129')+
   l('M1 0V50','#47212a',3)+l('M6 5Q15 16 9 39','#7c3e2c',2))
  return r(390,66,250,228,1,plank,earth,3)+
   p('M390 67H640V168L405 110V267H390Z','#371e28a3')+
   r(382,52,29,211,2,shade('wood','h'),earth,3)+r(618,51,28,215,2,shade('wood','h'),earth,3)+
   l('M412 134H616M412 215H616','#301f26',8)+
   r(371,60,269,14,2,shade('wood'),earth,2.4)+r(381,76,252,14,2,earth,ink,2.2)+
   p('M355 40Q401 66 429-10H652V63H374Z',shade('tile'),deep,3)+
   l(rep(15,i=>'M'+(441+i*15)+' -2L'+(380+i*20)+' 52'),'#77a6a0',2.7)+
   l('M356 40Q371 55 443 55H644',deep,11)+l('M356 38Q371 52 443 52H644','#a6c8ad',3)
 }
 function ledge(){
  return p('M382 251H640V290H359Z',shade('wood'),earth,2.5)+
   r(359,285,281,11,2,'#914a26',earth,2.5)+
   p('M354 296H640V314H351Z','#d5af8d',earth,2.6)+
   l('M357 300H640M382 262H640','#f7d297',2.4)
 }
 function legs(){
  const one=p('M-14-24H11L16-6Q34-1 30 7Q3 14-19 8Z',ink,ink,2)+
   p('M-16-25L13-25L12-7Q1-4-13-8Z',cream,ink,2)+l('M-16 6Q0 10 27 5','#b88763',2)
  return g(-39,259,mirror(0,one))+g(38,259,one)
 }
 function grasp(who){
  const [k,s,t,b]=cloth[who]
  const left=p('M-49 46Q-77 48-85 81Q-100 138-75 153Q-57 169-32 148L-37 91L-58 84Z',shade(k,'d'),ink,3)+
   p('M-86 97Q-80 146-47 123L-39 145Q-83 178-86 116Z',s)+
   l('M-81 93Q-67 83-40 97M-75 99Q-68 94-61 96',s,2.8)+
   e(-53,117,18,27,s,ink,2.2,-6)+e(-49,117,17,24,cream,ink,2.2,-6)
  return left+mirror(0,left)
 }
 function fingers(){
  const grip=p('M-67 1Q-67-9-54-11Q-39-17-36-10Q-31-10-33-3Q-28 0-33 6Q-36 11-45 12Q-64 17-67 1Z',shade('skin','d'),line,2.3)+
   l('M-36-10L-47-7M-34-3L-46-1M-35 5L-45 7','#b9664a',1.6)
  return grip+mirror(0,grip)
 }
 function hojo(){
  const list=r(-47,-30,94,62,2,shade('paper'),chest,2.5)+r(-49,-33,98,8,2,chest,earth,2)+
   l('M-21-15H27M-21 14H29','#cc8458',1.6)+l('M-14-5L-15 6M0-5L-1 6M14-5L13 6',ink,4)
  const guide=g(311,100,legs()+coat(2,true)+grasp(2)+g(0,116,list+fingers())+
   track(face(2,true,75),[[0,1,2,4],[21,1,2,4],[67,-3,0,-3],[89,2,4,4],[100,2,4,4]]),.80)
  const route=[[0,173,75],[8,173,75],[19,191,70,-3],[32,234,96,4],[43,298,137,-1],[57,387,104,2],[69,455,76,-1],[81,465,106],[97,507,100],[100,507,100]]
  const sackRoute=route.slice(0,8).map(([t,x,y,a=0])=>[t,x,y+105,a])
  const load=track(sack(2)+g(0,-3,reveal(fingers(),79,89,false),.82),[...sackRoute,[100,465,211]])
  const coatD=p('M-59 52Q0 30 55 53L62 110L90 223Q10 257-94 227L-67 127Z',shade('porter','d'),ink,3)+
   p('M-58 133Q4 149 64 136L67 149Q2 163-62 150Z',chest,ink,2.4)+
   l('M-42 50L18 91M36 48L-13 113',cream,13)+l('M-39 57L11 93M31 42L-19 108',navy,2.1)+
   l('M-37 161L-51 217M26 161L36 222M1 159L-3 194','#3e5d78',3)
  const steps=track(legs()+coatD,[[0,0,0],[21,0,0],[31,-5,0,-3],[42,5,0,2],[52,-7,0,-3],[58,4,0,2,1,.96],[69,0,0,0,1,.78],[84,0,0,0,1,.78],[100,0,0,0,1,.78]])
  const porter=track(g(0,0,steps+grasp(3)+track(face(3,true,78),[[0,-3,2,3],[21,-2,-2,-3],[65,2,-3,3],[91,1,6,5],[100,1,6,5]]),.84),route)
  const shadeBags=e(570,267,53,9,'#4b2326a3')+reveal(e(465,267,53,9,'#4b2326a3'),67,81)
  const platform=stamp('ledge',ledge)
  return yard()+warehouse()+platform+e(308,314,73,10,'#aa572b5e')+guide+
   track(e(0,0,72,12,'#94492255'),[[0,173,302],[19,191,304],[32,236,322],[43,303,359],[57,385,321],[69,455,267,0,1,1,0],[100,455,312,0,1,1,0]])+
   e(117,337,118,13,'#8937174f')+porter+g(71,179,sack(1))+cart()+
   reveal(crop('front',r(385,240,255,85,0,'white'),platform),68,71)+shadeBags+g(570,209,sack(0),1.05)+load
 }
 function crop(key,shape,body){
  defs.set(key,'<clipPath id="'+root(key)+'">'+shape+'</clipPath>')
  return '<g clip-path="'+paint(key)+'">'+body+'</g>'
 }
 function grains(d,edge=true){
  const seed=(x,y,t,s=1)=>stamp('kernel',()=>
   p('M-6-1Q-5-4 1-3Q8-2 6 1Q4 4-1 3Q-7 2-6-1Z','#fffbea','#cd9253',.85)+
   l('M-3 1Q1 2 4 1','#ffe7ab',1.1),x,y,s,t)
  const pat=pattern('seeds',54,34,seed(7,6,-15)+seed(18,5,24,.84)+seed(31,6,-42)+seed(46,5,18,1.12)+
   seed(8,17,31,.95)+seed(20,16,-20)+seed(34,18,21,1.15)+seed(48,17,-32,.95)+
   seed(6,28,-44,.83)+seed(18,27,18,1.08)+seed(33,28,-18,.98)+seed(46,28,29))
  return p(d,shade('grain','c'),edge?'#aa682d':null,2.4)+p(d,pat)
 }
 function boards(top=0){
  const plank=pattern('grainWood',251,57,r(0,0,251,57,0,shade('floor'))+
   l('M0 1H251M4 20Q42 13 114 20T245 15M38 38Q101 29 121 37T214 33M52 28H181M114 44L184 43M10 48H66','#bd7243',1.4)+
   l('M0 3H251M41 40Q102 31 121 39T214 35M195 48H226','#ffe2a0',2))
  return r(0,top,640,360-top,0,plank)
 }
 function latticeWindow(quiet=false){
  const lattice=pattern('grille',26,26,r(0,0,26,26,0,cream)+l('M0 13H26M13 0V26',chest,3))
  const side=stamp('side',()=>r(0,0,60,201,0,lattice)+r(49,0,23,190,0,shade('wood','h'),earth,3))
  return mountains(quiet)+roof(350,139,1.13)+tree(540,107,'-.73 .73')+tree(75,113,.72,true)+
   side+mirror(640,side)+r(0,160,640,36,1,shade('wood'),earth,2.4)+l('M0 165H640',gold,2.1)
 }
 function openBag(){
  const d='M-114-5Q-133 16-139 57Q-150 127-130 156Q-85 194 56 182Q113 179 130 153Q150 107 136 53Q131 17 114-6Z'
  const rope='M-129 31Q-25 90 127 30'
  return p(d,shade('straw','c'),earth,3.5)+fade(.38,p(d,weave()))+
   p('M-125 142Q-80 167-29 168Q66 174 132 136Q121 176 51 180Q-107 193-125 142Z','#9a49286a')+
   l('M-126 71L-110 45M-132 81L-119 66M-112 122L-94 145M122 63L116 53M119 119L98 156M123 143L109 163','#9d5d30',3.2)+
   l(rope,earth,14)+l(rope,'#dd9747',9)+l(rope,'#ffdc87',4)+
   l('M0 60Q-46 35-50 56Q-48 69 0 60Q60 26 52 54Q41 71 0 60L-53 105M10 60L65 106',earth,8)+
   l('M0 60Q-46 35-50 56Q-48 69 0 60Q60 26 52 54Q41 71 0 60L-53 105M10 60L65 106',gold,3.7)+
   g(3,112,tag(1),1.78,-7)+
   e(0,-2,125,45,shade('straw'),earth,3)+e(0,-2,114,37,'#985025',earth,2.2)+
   crop('grainBag',e(0,-2,114,37,'white'),track(grains('M-108 6C-80-41-22-47 29-38Q83-33 110 5Q85 34 0 35Q-84 33-108 6Z'),
    [[0,0,0],[14,0,0],[25,0,29],[100,0,29]]))
 }
 function foldedRim(){
  const rim='M-121-5C-120 50 120 54 122-5'
  return l(rim,earth,21)+l(rim,'#d18946',16)+l(rim,'#ffe2a0',10)+
   l('M-110 6L-104 21M-93 18L-83 28M-68 26L-57 36M-40 31L-28 40M-10 32L1 42M24 32L34 41M53 29L62 36M81 23L91 29M105 13L112 16',chest,2.3)
 }
 function celadon(){
  const petal=p('M-33 0Q-19-8 0-6Q21-8 33 0Q20 20 0 10Q-24 18-33 0',jade)+
   p('M0 9Q-25-1 0-21Q23-1 0 9M-8 8Q-25 6-24-11Q-16-9-8 8M7 8Q19-12 25-11Q24 4 7 8',cream,jade,2.4)+
   e(0,3,4,4,gold,earth,1.1)
  const lip='M-119-2C-116 39 116 39 119-2'
  const china=shade('china','h')
  const mound=grains('M-103 3Q-89-15-65-21Q-50-35-31-34Q-2-46 16-38Q67-34 104 1Q76 21 0 20Q-75 21-103 3Z')
  return r(-50,73,100,20,8,china,navy,2.6)+l('M-45 87Q-1 92 44 87',jade,2.4)+
   p('M-121 0Q-101 84 0 83Q97 84 121 0Z',china,navy,3.3)+
   l('M-103 29Q-1 84 103 29M-84 51Q0 92 84 51',jade,2)+
   g(0,56,petal,1.18)+g(-65,44,flower(0,0),.86)+g(65,44,flower(0,0),.86)+
   e(0,0,121,33,cream,navy,3.2)+e(0,0,111,26,'#618b7d',navy,1.8)+e(0,5,100,20,'#bed5af')+
   l('M-63 12Q-28 23 40 14',cream,3.5)+
   crop('bowl',p('M-110-50H110V2Q85 24 0 26Q-85 24-110 2Z','white'),
    track(mound,[[0,-21,67],[59,-21,67],[66,-15,45],[83,0,0],[100,0,0]]))+
   l(lip,navy,9)+l(lip,cream,5)
 }
 function sleeve(){
  return p('M161-58Q259-88 355-130L590-189V27Q355 42 174 32Z',shade('jade','d'),ink,3)+
   p('M185 14Q390 26 585-57V23Q385 44 184 27Z','#195551')+
   p('M184-56Q207-11 195 28L160 36Q163-24 142-49Z',jade,ink,2.4)+
   l('M156-50Q177-12 171 32M175-54Q195-12 186 30',pale,3)+
   e(152,-6,23,45,cream,deep,2.8,-12)+e(151,-6,17,37,earth,ink,2.1,-12)
 }
 function dipper(){
  const hand=sleeve()+
   p('M157-28Q131-35 101-26Q88-23 89-4Q87 7 93 11Q113 27 130 20L162 12Q169-9 157-28Z',shade('skin','d'),line,2.5)
  const handle=p('M51-12L149-15Q161-12 155 2L48 9Z',shade('wood'),earth,3)+l('M66-7L147-11',gold,2.8)
  const curled=p('M95 9Q93 17 104 18Q115 26 122 20Q136 22 141 16Q153 16 156 10L150-10Q149-16 139-14Q126-25 120-18Q109-23 106-15Q93-15 95 9Z',shade('skin','d'),line,2.5)+
   l('M107-15Q101-6 106 15M121-18Q113-5 123 18M139-14Q131-4 141 15','#ac5942',2)+
   p('M127-28Q113-32 86-19Q75-11 84-4Q97 1 110-9L121-8Q129 1 148-4Z',shade('skin','d'),line,2.3)+
   l('M126-28Q145-33 156-27',line,2.5)+l('M86-12Q90-16 95-16','#fffadc',2.8)
  const body=p('M-77-5Q-73 46 3 48Q66 43 78-6Z',shade('clay','d'),earth,3.3)+
    l('M-60 12Q-45 33-8 35M-9 39L3 39M39 30L49 24','#ffe086',2.8)+
    e(0,-6,77,23,'#ffe797',earth,3.1)+e(0,-6,68,17,'#ae5f28',earth,2.2)+e(0,-2,57,13,'#d98833')
  const load=grains('M-68-5Q-48-37-7-37Q46-39 68-4Q44 13-2 12Q-53 12-68-5Z')
  return hand+handle+curled+body+
   track(load,[[0,0,8,0,0,0,0],[9,0,8,0,0,0,0],[19,0,0,0,1,1,1],[51,0,0,0,1,1,1],[72,-55,-3,0,.22,.36,1],[77,-69,-2,0,0,0,0],[100,-69,-2,0,0,0,0]])+
   l('M-72 0Q-71 17-2 14Q51 14 70 1','#ffdf7b',3.2)
 }
 function pouring(){
  const run=grains('M-5-5Q-13 27-6 44Q-8 79-13 96Q0 105 22 96Q14 68 16 49Q16 19 8-5Z',false)
  const bits=rep(6,i=>e((i%2?22:-13)+i%3,i*14,7,3.7,'#fffefa','#b26a32',1.3,35+i*28))
  return g(445,137,track(run,[[0,1,-6,0,0,0,0],[52,1,-6,0,0,0,0],[60,0,0,0,1,1.21,1],[66,0,0,0,.87,1.18,1],[70,1,0,0,.81,1.02,1],[77,2,6,0,.57,.72,1],[80,-1,74,0,.39,.04,0],[100,0,68,0,0,0,0]])+
   track(bits,[[0,0,0,0,0,0,0],[55,0,0,0,0,0,0],[61,0,8,0,.84,1.14,1],[73,-4,37,0,1,.65,1],[81,0,76,0,.8,.27,0],[100,0,0,0,0,0,0]]))
 }
 function rice(){
  const mat=p('M340 236L589 230L640 315L360 359L314 281Z','#bb3d31',earth,2)+
   l('M331 280L365 350L627 310L585 240',gold,3)+flower(376,337,.8)+flower(603,300,.8)
  const path=[[0,158,92,0],[12,157,143,4],[23,189,83,-4],[38,411,69,3],[48,506,97,-8],[55,506,99,-33],[73,506,99,-33],[81,506,99,-38],[96,475,100,-6],[100,475,100,-6]]
  return latticeWindow()+boards(197)+mat+e(158,331,148,19,'#8e482763')+e(471,324,102,14,'#5617226c')+
   g(160,149,openBag())+g(467,237,celadon())+pouring()+track(dipper(),path)+g(160,149,foldedRim())
 }
 function riceTub(){
  const stave=p('M-64-2L-56 48Q-2 75 56 48L64-2Z',shade('wood','d'),earth,3)
  return e(2,53,65,16,'#9644266d')+stave+
   l('M-52 11L-45 52M-31 24L-26 58M-5 25L-4 61M23 25L21 57M46 10L42 52',earth,2.2)+
   l('M-43 18L-39 42M-20 30L-18 52M4 29L6 50M29 26L28 40',gold,2.5)+
   l('M-58 36Q-4 61 58 36',ink,10)+l('M-58 36Q-4 61 58 36','#365360',5)+
   e(-32,44,2,2,pale)+e(23,46,2,2,pale)+
   e(0,0,65,27,'#e69f48',earth,3)+e(0,0,59,22,'#944827',earth,2.2)+
   grains('M-57 3Q-54-5-42-8Q-9-29 19-18Q49-13 57 3Q37 21 0 21Q-43 19-57 3Z')+
   l('M-42 17Q-4 33 42 17',pale,2.5)
 }
 function sheaf(){
  const seed=stamp('riceTip',()=>p('M-2 1Q-8-14 9-16Q14-5-2 1','#ecaa35',chest,1.5)+l('M2-5L7-12','#ffe496',1.8))
  return p('M-103 26Q-38-14 33-3Q-37-32-103 26M-83 34Q-61 16-2 19Q-46 40-83 34Z','#54815a','#29554c',2)+
   p('M-69 16Q-17-14 63-16Q-7-44-69 16Z','#8ba550','#29554c',2.2)+
   l('M-105 28Q-33-2 16-29Q46-47 88-15M-103 25Q-9 4 6-5Q34-22 85 8M-96 34Q-22 14 6 17Q37 21 74 28','#9f6b27',3)+
   rep(5,i=>g(20+i*16,[-31,-36,-35,-28,-20][i],seed,1,33+i*15))+
   rep(5,i=>g(18+i*16,[-8,-13,-11,-5,2][i],seed,1,68+i*10))+
   rep(5,i=>g(4+i*16,[18,15,17,21,23][i],seed,1,81+i*7))+
   l('M-65 11L-57 34M-59 9L-52 33',red,4)
 }
 function account(){
  const ties=rep(5,i=>g(0,54+i*58,e(468,0,4.5,4.6,earth)+l('M468 0H491',earth,6)+l('M468 0H491',red,3)))
  const paper='M191 29Q308 25 412 29L483 26L480 321Q344 326 253 320L193 323Q202 174 191 29Z'
  const fibers=pattern('fiber',67,53,
   l('M6 11L12 12M41 29L55 27M26 49L44 48M22 6L33 8','#dab578',1)+
   l('M21 17L30 15M3 40H19M53 46L60 48','#fffdf1',1.6))
  return p('M188 28H475L507 43L507 341L196 348L177 335Z','#73311e69')+
   r(174,20,321,319,7,jade,ink,3)+r(184,29,306,304,5,'#eac281',earth,2.7)+
   l('M190 327Q335 332 481 326M190 31Q199 202 190 321',chest,1.8)+
   p(paper,shade('paper','d'),chest,2)+fade(.52,p(paper,fibers))+
   p('M209 307Q241 282 272 303L412 309L433 293L446 307Z','#dca04c2a')+
   r(211,42,242,262,2,'none','#c59357',1.4)+
   l('M211 138H453','#c89959',1.8)+g(327,89,sheaf(),.92)+
   l('M469 54V286',earth,5)+l('M469 54V286',red,2.7)+ties
 }
 function inkstone(){
  return e(0,55,65,28,'#9b492675')+
   r(-54,-85,108,165,27,ink,deep,3)+r(-52,-90,104,159,26,shade('trim'),ink,2.4)+
   r(-44,-81,88,138,24,'none','#788383',2)+e(0,12,38,39,'#14142a','#617273',2.3)+
   e(0,9,33,32,'#201d30')+
   l('M-26 10Q-26-8-12-13M-2-16L8-16M36-59Q40-38 36-20','#71808a',2.5)+
   g(5,-47,r(-49,-13,101,28,3,'#151526',ink,2.6)+r(-51,-18,101,24,2,shade('hat','d'),ink,2.3)+
    r(-46,-14,86,15,1,'none',gold,1.6)+g(21,-7,flower(0,0),.67),1,-14)
 }
 function writer(){
  const wrist=g(56,-119,g(-152,6,sleeve()),1.13,-31)
  const hand=p('M51-141Q24-152-13-127C-32-119-28-106-35-96Q-36-85-27-83Q-34-66-20-65Q-19-53-9-54Q3-44 16-57Q28-60 33-73Q48-83 58-107Q53-121 51-141Z',shade('skin','d'),line,2.7)+
   l('M-27-83L-11-106M-19-66Q-21-77-8-87M-9-55Q3-59 11-68M9-58Q20-61 25-76','#b85d43',2)
  const shaft=p('M-8-53L-9-228Q0-237 9-228L8-53Z',shade('clay','h'),earth,2.6)+
   l('M-4-209L-4-135',pale,2.3)+r(-10,-225,20,13,2,jade,deep,1.8)+l('M-8-221H8',gold,2.2)+
   p('M0 0Q-18-14-10-45L-10-54H10Q16-28 8-18Q2-12 0 0Z',cream,earth,2.4)+
   p('M0 1Q-18-16-9-39Q-2-26 1-37Q9-29 11-37Q9-17 5-14Z','#211d2b',ink,2)+
   l('M-6-30Q-10-21-5-14','#726874',2)+
   r(-11,-69,22,19,2,ink,deep,2)+l('M-9-66H9M-8-54H9',gold,2.6)
  const thumb=p('M47-125Q34-138 16-121Q5-107 0-102Q-13-92-5-82Q8-76 18-93Q35-93 38-103Z',shade('skin','c'),line,2.4)+
   p('M-2-91Q1-98 7-98Q16-95 10-90Q5-83 0-84Z','#fff0d0','#d07f60',1.3)+
   l('M24-91Q21-85 20-81','#ae563f',1.9)
  return wrist+hand+shaft+thumb
 }
 function mark(){
  return p('M-7 0Q6 9 7 14L5 82Q3 103-2 125L-8 132Q-6 111-10 96Q-7 45-10 20Z','#201b2b')+
   l('M-10 8L-12 31M8 16Q9 42 5 61M3 87L-1 116','#342835',1.2)+
   l('M-4 17Q0 37-1 61','#433644',1.4)
 }
 function ledger(){
  const vessels=rep(3,i=>stamp('tub',riceTub,[93,83,94][i],42+112*i,1.02,[2,-3,3][i]))
  const ink1=g(264,151,mark(),1,-2)+g(334,154,mark(),.99,2)
  const ink2=g(405,152,track(mark(),[[0,0,0,0,1,0,0],[35,0,0,0,1,0,0],[37,0,0,0,1,.015,1],[71,0,0,0,1,1,1],[100,0,0,0,1,1,1]]))
  const pen=track(writer(),[[0,551,253,26],[9,561,262,30],[28,410,151,37],[35,398,152,33],[37,398,154,33],[71,400,284,31],[81,424,270,31],[98,549,243,16],[100,549,243,16]])
  return boards()+vessels+account()+ink1+ink2+g(565,244,inkstone())+pen
 }
 function screen(){
  const edge='M207 50L306 37L415 48L519 34L622 48V208L520 200L413 214L306 204L207 218Z'
  const branch=p('M595 222Q548 180 554 156Q577 135 564 100L536 73L565 95Q593 127 569 157Q581 193 614 214Z',earth)+
   l('M562 162Q538 130 497 129Q457 130 446 104M500 130L474 149M571 119Q579 90 606 89M548 85L506 82M513 83L494 61M530 128L521 103M567 158L597 136',earth,4)+
   l('M560 158Q582 128 567 107M581 194L570 181','#ba7047',2)
  const blossoms=[[520,92,1.18],[494,64,1],[538,80,.88],[570,104,1.4],[594,93,.8],[600,79,1.12],[604,135,1.29],
    [539,137,.81],[495,130,1.19],[521,111,1],[475,147,.95],[450,109,1.2],[470,123,.77],[531,131,.87],[579,179,.83]]
  const bloom=()=>p('M-5-6C-15-6-13 6-6 5C-10 14 3 14 4 7C11 11 17 0 8-2Q16-11 3-9Q-4-16-5-6Z','#ec765b','#ad4133',1.3)+
   e(0,0,4,4,cream)+e(0,0,1.7,1.7,gold)
  const blossom=blossoms.map(([x,y,s])=>stamp('plum',bloom,x,y,s,y%60)).join('')
  const birds=stamp('birds',()=>p('M-8 6L-35 9L-28 4L-45-1L-10-2Q-19-11-20-22L-15-19L-15-28Q-3-25 4-8Q10-16 18-9L27-6L17-5Q17 7-8 6Z',deep)+
   p('M-14 1Q5 4 9-5Q21-3 6 6L-8 6Z',cream)+e(14,-8,1.3,1.3,cream))
  const painting=r(211,47,407,160,0,shade('paper','d'))+e(285,105,31,31,'#f3985e')+
   cloud(353,121,.55)+cloud(382,78,.38)+
   p('M208 146Q238 132 274 153Q309 133 327 148Q337 119 361 129L371 117L386 128Q400 116 424 147Q472 161 495 163Q526 141 623 151V219H208Z','#99b497')+
   p('M216 139Q238 134 291 169Q338 153 367 176Q429 134 462 179Q512 172 619 150V222H216Z','#59887a')+
   p('M208 173Q284 158 370 178Q472 183 592 160L622 167V219H208Z','#f9d59e')+
   l('M244 181H287M280 187H356M387 184H489M490 189H533M337 194H389',cream,2.2)+
   g(363,101,birds,.86,-14)+g(396,110,birds,.47,4)+branch+blossom
  return r(209,200,15,31,1,earth)+r(607,192,14,30,1,earth)+
   p(edge,jade,earth,3)+crop('painting',p('M215 58L306 46L415 56L519 43L613 55V199L520 191L413 205L306 195L215 209Z','white'),painting)+
   l('M307 42V200M415 53V209M519 40V195',jade,7)+
   l('M307 42V200M415 53V209M519 40V195',gold,1.6)+l(edge,earth,2.8)
 }
 function greeting(){
  const knee=p('M-64 140Q-99 151-101 184Q-107 219-54 220L79 216Q121 207 112 183Q112 160 76 151L54 136Z',shade('jade','d'),ink,3.2)+
   p('M-93 194Q3 217 98 180L108 192Q113 209 58 212H-66Q-100 212-93 194Z',jade)+
   l('M-72 202Q0 218 97 199M-77 163Q-37 162-15 198M45 178L79 160',jade,3)
  const left=p('M-49 48Q-95 57-85 137Q-88 176-45 179L13 164L9 112L-30 104Q-28 62-49 48Z',shade('jade','d'),ink,3)+
   p('M-78 99Q-74 64-51 55Q-39 54-44 63Q-61 73-78 99Z','#94deb6')+
   l('M-75 112Q-51 94-27 105M-64 117L-42 110',jade,3)
  const right=p('M44 47Q76 47 103 78L112 136Q67 153 53 121L44 70Z',shade('jade','d'),ink,3)+
   l('M72 78L89 90M60 122L85 112',jade,2.6)
  const hand=stamp('palm',()=>e(0,6,17,33,jade,ink,2.5,-12)+e(5,6,16,30,cream,ink,2.4,-12)+e(8,6,11,26,earth,ink,1.2,-12)+
   l('M-31-19L-18 31M-24-21L-10 33',pale,2.5)+g(13,0,palm()+thumb()))
  return g(110,115,coat(2)+knee+right+g(97,95,hand,.84,-9)+left+g(1,135,hand,.94,5)+
   track(face(2,true,76),[[0,3,4,3],[31,6,9,8],[53,-1,0,1],[81,4,11,9],[100,1,4,4]]),.92)
 }
 function seat(color){
  const [k,s,t]=cloth[color]
  const knot=stamp('fringe',()=>p('M-4-1L-9 17Q0 21 9 17L5-1Z',shade('gold','h'),earth,1.7)+
   e(0,-2,5,6,red,earth,1.6)+l('M-4 5H5M0 8V15',pale,1.5))
  const trim=stamp('bloom',()=>rep(8,i=>g(0,0,
   p('M0-12Q-28-21-6-40L0-48L6-40Q28-21 0-12Z',pale,earth,1.6)+
   p('M0-18Q-17-27 0-39Q17-27 0-18Z',red),1,i*45))+
   e(0,0,17,17,jade,earth,1.3)+flower(0,0,1.31))
  return p('M-89 4Q-101 19-80 30Q0 45 80 30Q98 25 90 4Z',s,ink,2.8)+
   p('M-91 3L-72-34Q-3-53 70-35L91 5Q100 25 81 24Q2 33-84 24Q-98 23-91 3Z',shade(k,'d'),ink,2.6)+
   p('M-87 4L-67-29Q0-44 66-30L85 4Q6-8-87 4Z',t)+
   l('M-84 12L-63-28Q1-43 64-27L84 12Q-1 24-84 12Z',pale,3.4)+
   l('M-74 8L-58-23Q-1-35 58-23L75 8Q0 16-74 8Z',s,1.6)+
   g(0,-9,trim,'.87 .5')+flower(-57,-6,.76)+flower(57,-6,.76)+
   g(-82,28,knot,1,11)+g(82,28,knot,1,-11)
 }
 function arranging(){
  const one=stamp('pusher',()=>p('M-104 167L-110 48L-64 40L-40 168Z',shade('blue','d'),ink,3)+
   p('M-113 57L-115 35L-64 26L-59 45Z',cream,deep,2.5)+
   l('M-109 64L-60 53M-108 70L-59 59',pale,2.2)+
   p('M-106 41Q-119 29-109 12Q-106 3-95 6Q-94-7-85-7Q-80-18-74-15Q-69-14-71 0Q-52-12-50-1Q-51 6-63 12L-70 33Z',shade('skin','c'),line,2.4)+
   l('M-95 6Q-98 15-94 21M-85-7Q-89 4-85 10M-71 0Q-77 8-79 15',line,1.9))
  return one+mirror(0,one)
 }
 function yejo(){
  const rug=p('M233 211L572 209L637 346L193 348Z','#274a5a',earth,3)+
   l('M240 219L567 217L626 338L205 340Z',gold,3)+
   l('M246 226L560 224L613 331L214 333Z','#609985',3)+
   fade(.33,flower(337,276,1.61)+flower(495,276,1.61))
  function settle(i){
   const x=i?221:226,y=i?284:221,a=i?49:1,dx=i?309:521
   const pos=[[a+10,x,y],[a+19,x+19,y-11,-4],[a+36,dx,269,2],[a+40,dx,277]]
   const arms=track(arranging(),[[0,x,425],[a,x,425],...pos,[a+48,dx,418],[100,dx,418]])
   const pad=track(seat(i?2:0),[[0,x,y],...pos,[100,dx,277]])
   return reveal(e(dx,309,98,14,'#1725369e'),a+25,a+36)+pad+arms
  }
  return latticeWindow(true)+boards(198)+r(0,187,640,13,2,shade('wood'),earth)+screen()+rug+
   e(128,321,112,14,'#85442d5c')+greeting()+settle(1)+settle(0)
 }
 const content=({guest,feast,hojo,rice,ledger,yejo})[id]()
 const animation=rules.length?'<style>@media (prefers-reduced-motion:no-preference){'+rules.join('')+'}</style>':''
 return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360" role="img" aria-label="'+captions[id][+!!on]+'" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><defs>'+[...defs.values()].join('')+'</defs>'+animation+content+'</svg>'
}
