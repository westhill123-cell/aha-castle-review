// Hanyang. These six scenes illustrate work and hospitality through invented
// examples. The details of a given office or ritual could differ.
// Palette, faces, landscapes and drawing helpers extend museum/council.js,
// human.js and rooms.js. A separate uid identifies each simultaneous copy.
const scenes=['post','seal','hearing','clue','bow','letter']
const ink='#332937',deep='#1c3341',jade='#13655e'
const cream='#fff3cf',pale='#fbd692',gold='#ecac46',red='#c44434',wine='#792032'
const earth='#673726',chest='#8f552d',line='#7e432e'
const cloth=[
 ['red', '#8a2131','#ed8654','#ffc676'],
 ['blue','#173a63','#509da6','#93dbce'],
 ['jade','#134d4c','#76c4a4','#c9e292'],
 ['porter','#403d58','#9cbccc','#eeefdc'],
 ['clay','#8c3828','#ffcc6c','#fff2bc']
]
const palettes={
 brass:['#876027','#da973c','#fff291','#edb155','#99602a'],
 plum:['#ef6764','#cd2f47','#92213a','#571d34'],
 leaf:['#daf293','#87bc42','#4a8c46','#1b5b42'],
 silk:['#488cc0','#28659e','#1e4775','#182d54'],
 field:['#f9db8c','#ffe8a7','#e4ac5f'],
 buff:['#fff5cc','#f0bf7d','#a9592b'],
 sky:['#62bdd4','#a4ddde','#f2ecbd','#ffe5ab'],
 far:['#67ada2','#b5d0a8'],near:['#297c79','#6da581'],
 tile:['#498386','#315863','#1c384e'],
 gold:['#fff0a2','#edac4a','#b86c29'],floor:['#e9b675','#f4cd8d','#eeac67'],
 column:['#812236','#c34a31','#df633d','#9e3023','#712027'],
 skin:['#fff3c8','#ffdaa9','#f8bc88','#df8d61'],ear:['#ffdfad','#f19066'],
 blush:['#ef785f','#fa977e','#ffc397'],hair:['#342734','#4d3841','#241e2b'],hat:['#49506a','#2b2c44','#1e1c31'],
 eye:['#241c2a','#2a1c25','#905132'],sash:['#3c2632','#623737','#352331'],
 jade:['#85d7bc','#35ac95','#187768','#12504f'],blue:['#6bb9c5','#3489ab','#255881','#153d61'],
 red:['#ff9062','#ec5541','#bf3032','#821f31'],porter:['#ccdde1','#8bb9ce','#547d9d','#494260'],
 wood:['#df9d4e','#bc6634','#853821'],
 mouth:['#511e2c','#c34442'],paper:['#fff8d9','#fff3c6','#f3d994'],
 clay:['#ffeaa9','#de963b','#b96023','#75301d']
}
const f=n=>Math.round(n*100)/100
const rep=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
const edge=(s,w)=>s?' stroke="'+s+'"'+(w===2?'':' stroke-width="'+w+'"'):''
const p=(d,b='none',s,w=2)=>'<path d="'+d+'"'+(b==='none'?'':' fill="'+b+'"')+edge(s,w)+'/>'
const l=(d,s,w=2)=>p(d,'none',s,w)
const e=(x,y,a,b,c,s,w=2,t=0)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+a+'" ry="'+b+'" fill="'+c+'"'+edge(s,w)+(t?' transform="rotate('+t+' '+x+' '+y+')"':'')+'/>'
const r=(x,y,a,b,h,c,s,w=2)=>'<rect x="'+x+'" y="'+y+'" width="'+a+'" height="'+b+'"'+(h?' rx="'+h+'"':'')+' fill="'+c+'"'+edge(s,w)+'/>'
const g=(x,y,v,z=1,a=0)=>{
 const tr=(x||y?'translate('+x+' '+y+')':'')+(a?' rotate('+a+')':'')+(z!==1?' scale('+z+')':'')
 return tr?'<g transform="'+tr+'">'+v+'</g>':v
}
const mirror=(x,v)=>g(x,0,v,'-1 1')
const fade=(opacity,v)=>'<g opacity="'+opacity+'">'+v+'</g>'

export function errands(id,on=false,uid='errands'){
 if(typeof id!=='string'||!scenes.includes(id))return ''
 // Keep paint references and animation names local to this instance.
 const safe=Array.from(String(uid),c=>/[a-z0-9-]/i.test(c)?c:'_'+c.codePointAt(0).toString(16)+'_').join('')
 const prefix='er'+scenes.indexOf(id)+(+!!on)+'_'+safe+'_',names=new Map()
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
 function track(v,keys,linear=false,shear=''){
  const angle=shear?' skew'+shear+'(':' rotate('
  const [_,x=0,y=0,a=0,sx=1,sy=sx,o=1]=keys[on?keys.length-1:0]
  let extra=''
  if(on){
   const pos=keys.some(([,a,b])=>a||b),rot=keys.some(row=>row[3])
   const zoom=keys.some(([,,,,i=1,j=i])=>i!==1||j!==1),visible=keys.some(row=>row[6]!==undefined)
   const byStyle=new Map()
   for(const [t,u=0,w=0,h=0,i=1,j=i,alpha=1] of keys){
    const transform=(pos?'translate('+u+'px,'+w+'px)':'')+(rot?angle+h+'deg)':'')+(zoom?' scale('+i+','+j+')':'')
    const style=(transform?'transform:'+transform+';':'')+(visible?'opacity:'+alpha:'')
    byStyle.set(style,(byStyle.get(style)||'')+t+'%,')
   }
   const frames=Array.from(byStyle,([style,t])=>t.slice(0,-1)+'{'+style+'}').join('')
   const motionKey=frames+(linear?'L':'E')
   if(!motions.has(motionKey)){
    const k=root('k'+rules.length)
    motions.set(motionKey,k)
    rules.push('@keyframes '+k+'{'+frames+'}#'+root('plate')+' .'+k+'{animation:'+k+' 2.15s '+(linear?'linear':'ease-in-out')+'}')
   }
   extra=' class="'+motions.get(motionKey)+'"'
  }
  if(!on&&!o)return ''
  const trs=(x||y?'translate('+x+' '+y+')':'')+(a?angle+a+')':'')+(sx!==1||sy!==1?' scale('+sx+' '+sy+')':'')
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
 function crop(key,shape,body){
  defs.set(key,'<clipPath id="'+root(key)+'">'+shape+'</clipPath>')
  return '<g clip-path="'+paint(key)+'">'+body+'</g>'
 }
 function grass(x,y,z=1){
  return stamp('sprig',()=>p('M-8 1Q-18-12-22-11Q-8-13-3-4Q-3-19 7-23L3-5Q8-17 21-13Q13-10 8 1Z','#4f854e','#36674b',1.3)+l('M0-5L4-17M-5-3L-13-8M7-4L13-10','#b9cc5d',2),x,y,z)
 }
 function jacket(who){
  const [k,s,t,b]=cloth[who]
  return stamp('jacket'+who,()=>p('M-27 42L-54 50Q-67 63-61 97L-54 135L-67 163Q-10 177 66 159L57 134L61 72Q59 48 29 43Z',shade(k,'d'),ink,3.2)+
   p('M-57 79Q-52 106-24 132L-54 131Z',s)+p('M-52 52L12 109L45 52L33 44H-31Z',cream,s,2.9)+
   p('M-32 48L40 96L32 105L-43 53Z',b,ink,2.3)+
   p('M26 43L-49 116L-43 126L40 47Z',cream,ink,2.5)+l('M26 48L-44 116',t,3.7)+
   l('M-43 81L-20 97M37 111L22 126',s,3.1)+
   p('M-57 127Q4 139 60 126L59 142Q0 155-57 142Z',shade('sash'),ink,2.5)+
   l('M-54 131Q3 143 56 131',pale,2.5)+p('M29 142L17 170L31 169L37 142L41 162L55 158L44 139Z',shade(k),ink,2.2)+
   e(36,137,10,7,t,ink,2.3))
 }
 function arm(who,hand='open'){
  const [k,s,t,b]=cloth[who]
  const sleeve=stamp('sleeve'+k,()=>p('M-14-19Q-35 4-16 33Q14 65 82 38L84-27L41-21Q9-40-14-19Z',shade(k,'d'),ink,3.3)+
   p('M-20 17Q9 38 68 15L76 38Q5 58-20 17Z',s)+
   l('M-11-13Q-1-25 27-18M53-12L69-16',t,5)+
   l('M3 10Q16 1 41 3M22 14L36 12',s,2.8)+
   e(80,6,13,32,s,ink,2.6,-3)+e(84,6,12,29,cream,ink,2.4,-3)+e(87,6,9,20,earth,ink,2.1,-3)+
   l('M63-17L65 35',b,3))
  if(hand==='none')return sleeve
  return sleeve+g(90,5,hand==='open'?openHand():grip())
 }
 function openHand(){
  return stamp('openHand',()=>g(0,0,palm()+thumb(),.82))
 }
 function grip(){
  return stamp('grip',()=>p('M-4-13L8-16Q13-25 25-23Q36-24 39-14Q45-13 45-7Q47 1 42 5Q42 16 30 18Q19 24 11 15L-5 13Z',shade('skin','d'),line,2.5)+
   l('M39-14Q28-16 23-12M44-6L28-7M42 5L28 3M37 13L27 11','#ab6643',1.9)+
   p('M3-11Q5-22 18-19L31-12Q35-2 26-2L15-6Q8 5 1 0',shade('skin','c'),line,1.9))
 }
 function beams(){
  return r(0,0,640,22,0,shade('wood'),earth,3)+r(0,0,640,12,0,jade,deep,2.6)+
   l('M0 7H640M0 16H640',pale,2.3)+p(rep(15,i=>'M'+(9+i*43)+' 6l9-6 9 6-9 6Z'),red,pale,1.6)
 }
 const shadow=(x,y,w,h,alpha=.28)=>fade(alpha,e(x,y,w,h,'#643122'))
 const both=(a,span=640)=>a+mirror(span,a)

 function face(who,thanks=false,beat=58){
  const carrier=who>=3
  const c=shade('skin','c'),hair=shade('hair','h')
  const ear=x=>g(x,6,e(0,0,13,15,shade('ear','d'),ink,2.7)+l('M-5-2Q1-10 7-3Q8 4 0 5','#b86747',1.9))
  const cheeks=fade(.70,e(-30,16,15,8,shade('blush','c'))+e(43,15,11,7,shade('blush','c')))
  const blush=l('M-36 16l2-5m4 6 2-4m5 5 2-4m58 3 2-5m4 5 2-5','#e48262',1.6)
  const head=stamp('head',()=>ear(51)+p('M-56 6C-64-32-41-51-4-52Q48-55 55-18L56 1Q62 26 44 39Q21 57-16 47Q-49 39-56 6Z',c,ink,3.1)+
    p('M-52-25Q-5-43 54-25L54-16Q20-26-24-14Q-34-7-36 10L-42 19L-49 12Z','#e990625f')+
    cheeks+blush+
    p('M-54 18Q-72-26-39-45Q18-57 53-33L54-15Q7-30-36-15Q-38-1-46 3L-46 17Z',hair,ink,2.6)+
    l('M-45-14l-3 14m8-15-4 8','#765552',2.1)+ear(-53))
  const nose=p('M12-1Q10 9 14 11Q20 15 21 10Q17 7 18 3Z','#e68761')+e(16,8,2.4,1.5,'#fff1d1')
  function eye(x,y,z){
   return stamp('eye',()=>p('M-11 2Q-6-12 4-9Q9-8 10 2Q6 9-3 8Q-10 7-11 2','#fff6df')+
    e(2,0,7.4,9,shade('eye'),ink,1.35)+e(-.25,-3.7,2.4,2.4,'#fff')+e(5,3,1.4,1.25,'#ffe494')+
    l('M-12 1Q-6-12 5-8Q9-6 10-2','#402632',2.65),x,y,z)
  }
  const brow=p('M-26-10Q-17-21-4-14Q-2-11-5-10Q-17-14-24-7Q-28-7-26-10M28-13Q38-21 47-12L47-9Q39-14 30-9Z','#412734')
  const open=stamp('eyes',()=>brow+eye(-12,2,1)+eye(37,1,.90))
  const smile=brow+l('M-22 6Q-14-6-3 4M29 3Q36-7 44 4','#3d2530',3.7)+l('M-19 10Q-13 8-10 10M35 9L40 9','#cc734d',1.8)
  const small=p('M1 24Q17 31 30 23Q18 40 1 24Z','#943633','#6f282d',1.35)
  const big=p('M0 24Q16 31 31 23Q27 39 15 39Q4 37 0 24Z',shade('mouth'),'#71242b',1.8)+
    p('M6 27Q13 30 27 25Q18 34 6 27Z',cream)+p('M9 35Q16 30 24 34Q18 40 9 35Z','#f3917c')
  const chat=thanks==='talk'
  const listening=thanks==='listen'
  const expression=listening?gaze():chat?talking(open,small,beat):
   thanks&&on?reveal(open+small,beat,beat+5,false)+reveal(smile+(thanks==='bow'?small:big),beat,beat+5):open+small
  const beard=who===0||who===1||who===4?
   p(who!==1?'M15 18C6 12 0 25-13 19Q-6 33 15 22C25 29 36 25 39 16Q28 24 22 17Z':
    'M15 19Q10 14-2 18Q-15 25-17 31Q-6 25 3 25Q12 25 15 21Q26 26 36 24L44 29Q40 12 15 19',hair,ink,1.5)+
   p(who!==1?'M-1 44Q16 40 29 44Q24 61 14 62Q4 61-1 44Z':'M-38 29Q-21 46 0 43Q15 38 33 44Q46 39 54 26C48 50 32 58 11 66Q-1 63-6 56Q-31 49-38 29Z',hair,ink,2.2)+
   l('M9 46Q8 52 12 55M17 46L16 56M23 47L21 52','#735054',1.3):''
  const wing=carrier?'':stamp('capWing',()=>p('M-44-45Q-74-44-101-48C-118-50-120-67-101-65L-47-57Z',shade('hat'),ink,2.8)+
   l('M-105-61L-69-57M-102-53L-59-49','#6c7082',1.8))
  const hat=carrier?'':stamp('cap',()=>wing+mirror(0,g(0,0,wing,.92))+
   p('M-47-52C-48-89-43-99-12-101C19-102 41-98 43-60Z',shade('hat','h'),ink,3.1)+
   l('M-38-76Q-33-95-23-95M-17-96L-9-96','#787b8c',2.2)+
   p('M-62-27C-62-69-46-76-9-78Q55-84 60-33L59-24Q16-33-47-21Q-61-19-62-27Z',shade('hat'),ink,3.3)+
   l('M-51-43Q-45-69-26-70M-16-69Q-8-42-14-30M31-66Q44-51 43-33','#55576c',2)+
   p('M-62-28Q7-43 59-33L60-23Q16-32-61-18Z','#232033',ink,2.7)+
   l('M-49-26Q11-37 55-29','#6a697c',1.4))
  const wrap=carrier?p('M-45-47Q-60-63-32-76Q-9-85 2-57Q36-53 46-27Z',hair,ink,3)+
   p('M-58-24Q-31-56-14-54Q30-60 57-27L53-17Q9-30-54-10Z',who===4?'#b34130':cream,ink,2.6)+
   l('M-52-19Q12-41 51-21','#d3ab72',2):''
  return head+(listening?g(-11,1,nose):nose)+expression+(listening?g(-11,0,beard):beard)+(carrier?wrap:hat)
 }
 function coat(who){
  const [k,s,t]=cloth[who],robe=shade(k,'d')
  const hem='L87 211H-87L-65 145'
  return p('M56 143'+hem+'L-69 78Q-63 40-32 42L33 40Q72 43 74 84L56 143Z',robe,ink,3)+
   p('M-62 72Q-49 86-50 119L-43 166L-59 170L-61 103Z',s)+
   p('M30 47Q62 47 64 82L51 70Q43 56 30 47Z',t)+
   p('M-32 42Q6 71 40 44L39 51Q12 93-35 57Z',cream,s,2)+
   l('M-34 59Q4 91 39 54',s,5)+l('M-30 58Q7 88 39 54',pale,1.6)+
   l('M35 60Q49 83 45 106',s,2)+e(42,78,2.5,2.5,gold,earth,1.2)+
   p('M-62 141Q8 150 54 139L55 154Q-2 166-62 157Z',shade('sash'),ink,2)+
   l('M-57 146Q7 156 48 143',gold,1.2)+rep(6,i=>r(-52+i*18,146+(i===0?1:4)-Math.max(i-3,0)*2,11,7,2,pale,earth,1.1))+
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
 function plumMark(){
  // A fictional flower mark. It does not transcribe any historical seal text.
  return stamp('imprint',()=>r(-28,-28,56,56,2,'none','#b82127',5.6)+
   r(-22,-22,44,44,0,'none','#df3b24',1.6)+
   rep(5,i=>g(0,0,p('M0-3C-17-6-9-26 0-18C9-26 17-6 0-3Z','#c52c27'),1,i*72))+
   e(0,0,5.5,5.5,'#fff2c5','#bd2729',2.6)+
   p('M-25-9h-4m53-8h4M-6 27h8','none','#ff8059',1.4))
 }
 function villageSketch(){
  const gate=r(-23,-8,46,34,0,'#d17a3c',earth,2)+r(-10,3,20,21,0,deep,earth,2)+
   l('M-21-2H21M-20 1V24M20 1V24',pale,2)+
   p('M-35-17Q-22-15-13-30Q0-28 13-30Q24-15 35-17L28-9H-28Z',jade,deep,2.7)+
   l('M-34-16Q0-11 34-16M-16-30L16-30',deep,2.4)
  return p('M-60 6L-34-32L-15-18L6-46L24-36L33-41L63 6Z','#8eb7a0')+
   p('M-51-6L-32-30L-21-23L-32-21L-36-16L-38-19ZM-5-27L6-46L25-36L17-34L10-37L8-34L5-37Z',cream)+
   p('M-62 12Q-46-5-28 5Q-2 13 28 2Q43-4 63 10V19H-62Z','#558863')+
   p('M-68 34Q-47 28-24 33Q0 36 29 31Q52 27 68 33Q45 42 16 40T-40 42Z','#48a5a0')+
   l('M-50 36H-25M18 38L49 34','#dfefd3',1.8)+
   p('M-35 40Q0 12 35 40L34 32Q0 7-34 32Z',shade('clay'),earth,2)+
   l('M-32 30V22M-14 22V16M14 22V16M32 30V22M-32 22L-14 16H14L32 22',earth,2.3)+
   g(0,-5,gate,.86)
 }
 function appointment(marked=false){
  const paper=r(-127,-71,258,148,5,'#713a2863')+
   p('M-128-71Q-55-76 3-73Q65-77 128-71L126 40Q128 54 127 70Q63 75-10 72Q-70 70-128 73Z',shade('paper'),earth,2.6)+
   r(-119,-64,238,128,1,'none','#ce954c',1.9)+r(-114,-59,228,118,0,'none','#edc77e',1.3)+
   l('M-110-47H-87M-109-47V-26M110-47H88M110-47V-28M110 47H89M110 47V28M-110 47H-87M-110 47V29',chest,1.8)+
   g(-35,-2,villageSketch())
  const curl=stamp('curl',()=>r(-6,-78,12,156,4,shade('brass','h'),earth,2.2)+
   r(-5,-65,10,130,1,shade('paper','d'),chest,1.5)+
   l('M0-54V52',cream,2.6)+r(-7,-71,14,6,2,jade,deep,1.3)+r(-7,65,14,6,2,jade,deep,1.3))
  return paper+g(-128,0,curl)+g(128,0,curl)+(marked?g(66,8,plumMark()):'')
 }
 function tiledGate(x,y,z){
  // A local office with its entrance open.
  const doors=r(-94,8,188,105,0,'#bc472e',earth,3)+
   r(-82,14,164,89,0,shade('sash'),ink,3)+r(-47,17,94,92,0,shade('sky'))+
   p('M-47 65L-25 47L-9 53L10 38L21 44L47 36V93H-47Z','#5d9475')+
   p('M-47 77Q0 74 47 77V110H-47Z','#fce0a1')+
   both(p('M-77 20L-47 28V102L-77 108Z',shade('column','h'),earth,2.6)+
     l('M-74 33L-50 39M-74 92L-50 88',ink,5)+e(-56,67,4,4,gold,earth)+
     r(-92,7,17,108,1,shade('column','h'),earth,2.8)+r(-95,101,22,11,2,shade('paper'),earth),0)+
   r(-101,107,202,12,2,'#ecdaa8',earth,2)+r(-114,119,228,12,2,'#dbc69c',earth)+
   l('M-101 112H99M-108 122H107',cream,2.1)
  return g(x,y,roof(0,0,1)+doors+r(-107,6,214,24,2,jade,deep,2.5)+
   l('M-104 13H104M-104 25H104',pale,2)+
   p(rep(8,i=>'M'+(-96+25*i)+' 19l7-4 7 4-7 4Z'),red,pale,1.5))
 }
 function lane(){
  const wall=r(0,155,640,72,0,'#f6d9a5',earth)+r(0,146,640,15,2,shade('tile'),deep,2)+
   l('M0 170H640M0 213H640','#c68352',5)
  return mountains()+roof(166,128,.94)+tree(642,71,'-1 1',true)+wall+tree(16,61,1.05,true)+
   r(0,221,640,139,0,shade('field'))+
   p('M150 227Q433 234 518 216Q464 249 596 289L665 317V360H118Q-17 291 150 227Z','#ffeca6')+
   tiledGate(468,93,1.09)+
   l('M363 252H404M256 263H275M42 294H97M79 315H113M294 342H395M531 263H598M571 307H623','#dfad65',2.8)+
   l('M32 305H61M385 296H433M574 295H618M182 347H239M252 330H260',cream,4)+
   grass(13,239,1.1)+grass(41,243,.71)+grass(618,246,1.25)+flower(605,232,.62)+
   g(6,358,grass(20,0,1.6)+grass(59,0,1.17)+flower(38,-8,.8))+grass(620,353,1.6)
 }
 function boot(official){
  return stamp(official?'boot':'shoe',()=>
   p('M-25-112L26-112L16-29L-16-27Z',shade('buff'),ink,3)+
   l('M-13-63L-4-33M5-53L8-33','#b37c5a',2.1)+
   p('M-17-35H17L18-22Q25-18 37-15Q48-2 33 0H-19Z',shade(official?'sash':'clay'),ink,3)+
   l('M-16-8H36M-12-25L15-32M-13-32L15-23',official?pale:'#ffe0a3',2.5))
 }
 function traveller(){
  // The leading foot lifts as the planted foot moves back with the road.
  const steps=sign=>{
   const keys=[[0,sign*25],[7,sign*25]]
   for(let i=0;i<4;i++){
    const front=(i%2?-1:1)*sign<0
    keys.push([15+16*i,0,front?-18:0,front?9:0],[23+16*i,front?25:-25])
   }
   keys.push([80,sign*22],[100,sign*22])
   return track(boot(true),keys,true)
  }
  const arm=p('M-47 49C-71 49-94 73-100 91C-113 113-122 147-100 157Q-81 168-46 146L-41 82Z',shade('jade','d'),ink,3)+
   l('M-61 62Q-80 80-78 103','#16615e',4)+e(-90,124,18,30,jade,ink,2.9,-17)+
   e(-89,124,14,23,cream,ink,2.3,-17)+e(-89,124,9,16,earth,line,1.9,-17)
  const fingers=stamp('wrap',()=>p('M-100 113Q-99 104-88 104L-72 111Q-60 122-74 125L-85 123Q-79 129-81 134Q-83 145-96 139Q-106 130-100 113Z',shade('skin'),line,2.4)+
   l('M-99 122L-87 127M-96 132L-89 134','#ba704a',1.7)+
   p('M-78 113Q-72 112-70 118L-74 121L-81 118Z','#fff3d7'))
  const held=track(both(arm,0)+g(0,122,appointment(true),.66)+both(fingers,0),[[0],[71],[85,0,-8],[100,0,-6]])
  const greeting=track(face(2,true,79),[[0],[70],[84,4,6,6],[95,3,1,2],[100,3,1,2]])
  const bob=[[0],[7]]
  for(let k=0;k<4;k++)bob.push([15+k*16,0,-6,k%2?-1:1],[23+k*16])
  const move=track(coat(2)+held+greeting,[...bob,[100]])
  const legs=g(0,245,steps(-1)+steps(1))
  return track(shadow(0,241,92,15)+legs+move,[[0,106,117,0,.69],[7,106,117,0,.69],[71,258,118,0,.88],[100,258,118,0,.88]],true)
 }
 function welcome(){
  const bootPair=g(0,244,both(g(31,0,boot(false)),0))
  const sleeve=g(-49,81,arm(3,'hold'),.72,91)
  const salute=g(45,80,track(arm(3),[[0,0,0,61,.8],[16,0,0,61,.8],[37,0,0,-38,.82],
    [48,0,0,-17,.82],[57,0,0,-32,.82],[74,0,0,-9,.8],[100,0,0,9,.76]]))
  const head=track(face(3,true,32),[[0,0,0,4],[25,2,-3,-2],[55,1,1,2],[72,1,-1,2],[86,5,7,9],[100,1,3,3]])
  return mirror(640,g(136,117,shadow(0,240,97,15)+bootPair+jacket(3)+sleeve+salute+head,.91))
 }
 function post(){
  return lane()+traveller()+welcome()
 }
 function boards(top=0){
  const plank=pattern('grainWood',251,57,r(0,0,251,57,0,shade('floor'))+
   l('M0 1H251M4 20Q42 13 114 20T245 15M38 38Q101 29 121 37T214 33M52 28H181M114 44L184 43M10 48H66','#bd7243',1.4)+
   l('M0 3H251M41 40Q102 31 121 39T214 35M195 48H226','#ffe2a0',2))
  return r(0,top,640,360-top,0,plank)
 }
 function sleeve(color='jade'){
  const c=({jade,blue:'#173a63',porter:'#3f4b67',clay:'#954125',red:wine})[color]||wine
  return p('M7-47Q135-94 247-165L482-186V47Q276 55 140 39L10 45Z',shade(color,'d'),ink,3.2)+
   p('M17 14Q169 30 334-35Q291 25 162 36Q44 33 19 43Z',c)+
   l('M49-40Q108-59 132-75M65 25Q127 35 193 18',c,3)+
   p('M-4-42L28-54Q59-17 38 45L-1 46Z',c,ink,2.5)+
   l('M10-45Q39-13 23 42M21-49Q48-18 31 42',pale,3)+
   e(0,0,24,46,cream,deep,3,-8)+e(0,0,17,37,earth,ink,2,-8)
 }
 const skinFill=()=>shade('skin','d')
 function inkDish(){
  return shadow(0,18,55,32,.26)+
   e(0,11,47,36,shade('brass','h'),earth,2.7)+e(0,0,49,36,shade('gold'),earth,2.7)+
   e(0,0,42,30,shade('sash'),earth,2.2)+e(0,3,40,25,shade('red','d'),wine,1.9)+
   p('M-28 15Q-44-4-19-14Q1-21 14-11Q-28-9-28 15Z','#ff9b5b')+
   p('M-18-5Q-4-12 13-8L14 8Q-4 11-17 10Z','#c72f28')+
   l('M-41-10Q-28-29-3-32M7-32H16M-23 41L-10 44',cream,2.3)
 }
 function papers(){
  const pile=stamp('folio',()=>r(-60,-51,120,92,3,'#da904b',earth,2.3)+
    r(-59,-54,118,89,3,shade('paper'),chest,1.7)+
    r(-59,-56,118,87,2,shade('jade'),ink,2.6)+
    l('M47-56V31M47-48H59M47-31H59M47-13H59M47 5H59M47 21H59',pale,3.4)+
    r(-46,-41,16,52,0,shade('gold'),earth,1.4))
  return g(51,16,pile,1,-9)+g(37,3,pile,1.1,7)
 }
 function bracingHand(front){
  if(!front)return g(-12,48,sleeve(),.86,111)+
   p('M-35 43C-45 9-42-47-18-62L10-74Q19-84 30-78L44-61L43 15Q26 36 7 52Q-13 59-35 43Z',skinFill(),line,3)+
   p('M-35-46Q-32-56-17-60L4-65L4-44Q-26-28-35-46M-38-20Q-39-37-26-38L4-43V-21Q-25-12-38-20',skinFill(),line,2.7)+
   l('M-34 2Q-18 6-6-10M-32 12Q-22 15-15 11','#c27747',2.1)
  return p('M-18 14Q-4 14 4 6Q20-3 23-18Q29-36 44-49Q53-59 46-69Q39-79 26-72Q13-65 4-48Q-7-33-21-22',shade('skin','c'),line,2.9)+
    p('M25-60Q34-76 44-65Q47-57 37-51L27-52Z','#fff0d5','#bb7651',1.7)+
    l('M13-46L24-39M9-44L18-38M-8-18Q0-12 9-16','#c57b54',2)
 }
 function officialSeal(){
  const base=r(-53,-50,106,103,4,'#903127',ink,3.1)+r(-55,-54,110,101,3,shade('brass','h'),earth,3.4)+
   r(-58,-73,116,102,3,shade('gold','d'),earth,3)+
   r(-50,-66,100,87,2,'none','#8b4b24',2)+
   l('M-51-63V19H47M-45 25H26M-48 34H48','#fff4ae',2.5)+
   l('M-48 41H47','#935123',2.1)+
   r(-37,-44,74,44,8,shade('brass'),earth,2.7)+
   p('M-25-12L-31-75Q-30-109 0-112Q30-108 30-75L25-12Q0-1-25-12Z',shade('brass','h'),earth,3)+
   l('M-20-23V-68Q-22-102 5-103M-11-26V-52',cream,3)+
   e(0,-81,12,10,'#8f551f',earth,2.3)+e(0,-79,6,6,'#6f351c')
  const sleeveHand=g(113,-48,sleeve(),1.04,4)+
   p('M110-80Q77-84 58-95Q45-109 7-104L-22-100Q-37-103-46-93Q-54-85-48-75C-59-64-55-51-45-47Q-49-34-37-28Q-29-17-12-17Q9-14 20-22Q47-15 70-20L113-19Q124-42 110-80Z',skinFill(),line,3)+
   l('M-48-75Q-41-79-23-81M-45-47Q-40-54-17-55M-37-28Q-35-36-24-37M48-90Q57-80 73-79','#b56144',2.3)
  const grip=p('M83-72Q56-95 35-81Q21-70 5-65Q-13-61-10-47Q-7-33 14-38L38-46Q60-30 76-41',shade('skin','c'),line,3)+
   p('M-4-56Q3-62 13-60L19-49Q8-40-3-45Z','#fff1cb','#bd704a',1.7)+
   l('M32-46Q28-50 28-57M33-46Q46-50 51-53M70-37L89-35','#cf8255',2.2)
  return sleeveHand+base+grip
 }
 function seal(){
  const imprint=g(399.48,216.24,reveal(plumMark(),41,46),1.78)
  const inkShadow=track(r(-54,-47,108,96,5,'#643120'),[[0,443,201,-4,1.2,1.05,.08],
   [33,399,216,0,1,1,.33],[49,399,216,0,1,1,.33],[80,534,163,7,1.19,1.06,.1],[100,534,163,7,1.19,1.06,.1]])
  const stamp=track(officialSeal(),[[0,453,119,-8],[9,453,119,-8],[28,399,160,0],[39,399.48,216.24,0],
   [51,399.48,216.24,0],[69,401,138,0],[83,514,124,11],[100,517,125,11]])
  return boards()+papers()+g(575,267,inkDish())+g(52,297,bracingHand(false))+g(282,202,appointment(),1.78)+
   g(52,297,bracingHand(true))+imprint+inkShadow+stamp
 }
 function embroidery(leaf){
  if(leaf)return stamp('sprout',()=>
   p('M-11 16C-25 4-21-20 21-25Q27 21-11 16Z',shade('leaf','d'),'#234d41',2.9)+
   l('M-21 25L15-17M-9 10L-9-7M-5 6L11 5M1-2L2-14M6-8L15-8','#285242',3.2)+
   l('M-14 20L16-16M-12 3L-12-6M4 8H11','#ffed94',1.55))
  return stamp('blossom',()=>rep(5,i=>stamp('petal',()=>p('M0-3C-20-6-16-32 0-27C16-31 16-12 0-3Z',shade('plum'),wine,2)+
   l('M-4-18Q-6-24 1-23','#ffbc95',2.2),0,0,1,i*72))+
   e(0,0,10,10,shade('gold'),wine,2.6)+e(-2,-3,3.2,2.6,cream))
 }
 function swatch(leaf){
  const textile=p('M-39-33L-18-38Q1-32 21-37L40-32Q34-13 39 3L36 36Q18 33 3 39L-18 36L-42 38Q-37 21-40 5Z',shade('paper'),earth,2.7)+
   l('M-31-26L-19-30M-8-28H7M18-30L32-27M31-16V-5M32 10V23M-31-17L-30-5M-31 6L-30 20M-30 30L-15 28M-6 31H9M20 28H31','#a76b35',2.2)
  return textile+embroidery(leaf)
 }
 function parcel(){
  return stamp('bundle',()=>{
   const folded=p('M-82-59Q-47-74 0-60Q47-74 82-59Q111-46 112 23Q121 57 84 67Q18 84-78 68Q-118 59-111 27Q-114-40-82-59Z',shade('silk'),deep,3.8)
   const pleat=stamp('twist',()=>p('M-13-64Q-85-91-99-42Q-75-42-68-26L-92 34Q-36 6 5-36Z',shade('blue','d'),deep,3.2)+
    p('M-106 1C-91-32-28-44 0-68Q-9-27-41 3Q-85 53-99 52Q-108 41-106 1Z',shade('silk','d'),deep,2.6)+
    l('M-92 4Q-47-14-20-40M-83 18L-68 10M-78-45L-43-53','#92c8db',2.9)+
    p('M-73 63Q-55 39-23 42L-11 56Q-16 74-73 63Z','#193757'))
   const bow=stamp('knotLoop',()=>p('M-11-60Q-70-53-77-99Q-40-120-1-73Z',shade('blue','d'),ink,3.1)+
    p('M-15-65Q-43-57-65-93Q-43-92-15-65Z','#1d466c')+l('M-66-98Q-47-108-24-85M-56-84L-43-75',pale,2.4))
   return folded+both(pleat,0)+both(bow,0)+
    l('M-92 51Q-66 61-7 61Q59 64 93 51',pale,3.3)+
    r(-24,-89,48,36,13,shade('blue','d'),deep,3.3)+
    l('M-15-81Q-7-86 10-82M-5-59Q6-56 17-66','#b2dddc',2.8)
  })
 }
 function lap(){
  return stamp('lap',()=>p('M-47 0Q-27-16 0-10Q28-17 47 0V61Q40 77 0 94Q-40 77-47 61Z',shade('silk','d'),deep,3.2)+
    l('M-38 3V55Q-21 74 0 82Q21 74 38 55V3',pale,2.5)+
    l('M-15 11Q-28 30-18 46M26 8Q30 28 21 40M-13 65L0 72L13 65','#70a9c1',2.7)+
    r(-7,77,14,11,2,shade('gold'),earth,1.3))
 }
 function closedParcel(){
  return shadow(0,67,127,23)+parcel()+g(0,-44,lap())
 }
 function townHall(){
  const beam=stamp('upright',()=>r(-17,0,34,234,0,shade('column','h'),wine,2.8)+
   r(-20,211,42,28,4,'#c7b99e',earth,2)+l('M-16 216H15',cream,2)+
   r(-20,25,40,12,1,jade,deep,2.3)+r(-24,17,48,12,1,red,wine,2)+l('M-22 21H20',pale,3))
  return mountains(true)+roof(320,148,1.1)+
   r(0,167,640,63,0,'#ffdfa8')+r(0,162,640,10,1,shade('tile'),deep,2.2)+
   l('M0 180H640M0 215H640',chest,3)+r(0,226,640,134,0,shade('floor'))+
   both(g(37,0,beam))+beams()
 }
 function liftGrip(){
  return g(96,9,sleeve('blue'),.92,12)+
   p('M1-22Q16-33 36-28Q49-25 61-11L91-16Q104-2 99 30Q69 30 44 37Q25 43 6 27Q-1 24 0 15Z',skinFill(),line,2.6)+
   l('M2 24Q11 34 18 23M0 15Q12 25 19 19M1 6Q12 15 24 9','#bd7252',2.1)+
   p('M51-14Q37-28 14-22L-16-18C-31-13-25 2-13 3L13 3Q22 15 38 12',skinFill(),line,2.6)+
   p('M-17-13Q-10-16-6-13L-5-3Q-16 1-21-6Z','#ffeed8','#bf7957',1.3)+
   l('M17 3Q12-4 11-11M52 9Q67 12 71 17','#ce8056',1.9)
 }
 function swatchGrip(leaf,held=false){
  const skin=shade('skin','d')
  const palm=p('M-98 16C-76 15-70 6-65-7Q-57-34-42-30Q-29-24-12 13L10 28Q17 56-17 56Q-43 56-60 49L-90 58Q-109 48-98 16Z',skin,line,2.7)
  const thumb=p('M-68 19Q-67 1-50-12L-35-23Q-26-31-20-23Q-12-16-26-5Q-36 2-41 19',shade('skin','c'),line,2.5)+
   p('M-32-20Q-22-27-21-18L-26-12Q-32-11-35-16Z','#fff1d1','#ce855e',1.3)
  const fingers=p('M-54 40Q-48 27-37 32Q-31 21-18 29Q-11 21 0 30Q9 26 14 34Q23 48 4 54Q-25 61-45 50',skin,line,2.6)+
   l('M-37 32Q-31 34-30 41M-18 29Q-13 33-11 41M0 30L6 38M-55 11L-59 9','#b66646',2.1)
  const cuff=held?g(-166,30,arm(leaf?4:3,'none'),.87,2):
    mirror(0,g(92,37,sleeve(leaf?'clay':'porter'),.81,14))
  return cuff+palm+swatch(leaf)+thumb+fingers
 }
 function checking(leaf){
  const delay=leaf?22:0
  // The outer end folds up around the knot. Its stitched tip stays under the thumb.
  const turns=[[0,1],[12+delay,1],[21+delay,.37],[28+delay,-.55],[40+delay,-.2],[100,-.2]]
  const turn=track(lap(),turns.map(([t,k])=>[t,0,-44,0,1,k]))
  const lining=g(0,-7,e(0,0,36,36,cream,pale,3)+embroidery(leaf))
  const bag=g(196,179,shadow(0,67,127,23)+parcel()+lining+turn,1.04)
  const hand=track(mirror(0,stamp('inspect',liftGrip)),
   [[0,83,-76,54,.82],[3+delay,83,-76,54,.82],
    ...turns.slice(1,-1).map(([t,k])=>[t,186,f(179+1.04*(-42+87*k)),49,.83]),
    [52+delay,75,-93,58,.82],[100,75,-93,58,.82]])
  const sample=track(swatchGrip(leaf),[[0,79,296,-7],[51+delay,79,296,-7],
    [64+delay,110,216,-3],[69+delay,113,224,-3],[100,113,224,-3]])
  return bag+hand+sample
 }
 function clue(){
  return townHall()+boards(86)+r(0,77,640,14,1,shade('wood'),earth,2.3)+l('M0 81H640',gold,2.1)+
   checking(false)+mirror(640,checking(true))
 }
 function gaze(){
  const eye=stamp('pupil',()=>e(0,0,7.3,9.1,shade('eye'),ink,1.3)+e(-2,-3.5,2.4,2.4,cream))
  const look=track(both(g(-21,2,eye),0),[[0],[8,-5],[31,-5],[47,5],[71,5],[87,0,3],[100,0,3]])
  const eyes=both(e(-21,3,12,8,cream)+l('M-34-1Q-24-9-11-4',ink,3),0)+look
  return both(l('M-31-13Q-22-17-11-14',ink,3),0)+
   reveal(eyes,86,92,false)+reveal(both(l('M-31 6Q-21-6-11 6',ink,4),0),86,92)+
   p('M-12 26Q4 32 16 25Q6 39-12 26Z',wine)
 }
 function talking(open,small,beat){
  const quiet=p('M4 31Q15 27 27 31','none',wine,3)
  const mouth=e(0,0,11,8,shade('mouth'),wine,1.9)+p('M-7 1Q0-2 8 1Q2 8-7 2Z','#f18775')
  const speech=g(15,32,track(mouth,[[0,0,0,0,1,.2,0],[beat,0,0,0,1,.2,0],
   [beat+4,0,0,0,1,1.2,1],[beat+9,0,0,0,1,.51,1],[beat+13,0,0,0,.8,1,1],
   [beat+18,0,0,0,1,.53,1],[beat+22,0,0,0,1,1,1],[beat+27,0,0,0,1,.2,0],[100,0,0,0,1,.2,0]]))
  return open+reveal(quiet,beat,beat+4,false)+speech+reveal(small,beat+25,beat+29)
 }
 function listener(){
  const head=track(face(1,'listen'),[[0],[12,-12,1,-8],[28,-12,1,-8],[37,-9,8,-6],
   [50,12,1,8],[66,12,1,8],[75,9,8,6],[85,0,2],[93,0,9],[100,0,3]])
  const hand=track(arm(1),[[0,51,75,133,.52],[75,51,75,133,.52],[84,55,79,67,.61],
   [94,56,74,12,.63],[100,56,74,22,.63]])
  return g(320,113,coat(1)+both(hand,0)+head,.86)
 }
 function speakMark(start){
  const path='M0-12Q10-3 0 8M11-19Q27-2 11 14M24-25Q45-1 24 20'
  const cue=stamp('voice',()=>l(path,wine,7.6)+l(path,'#ffd76d',3.8))
  return track(cue,[[0,153,135,0,.5,.5,0],[start,154,135,0,.5,.5,0],
    [start+6,157,133,0,.92,.92,1],[start+11,155,135,0,.68,.68,.72],
    [start+20,158,134,0,.95,.95,1],[start+27,160,135,0,.8,.8,0],[100,160,135,0,.8,.8,0]])
 }
 function speaker(leaf){
  const who=leaf?4:3,k=leaf?'clay':'porter',t=leaf?45:6
  const facePose=track(face(who,'talk',t),[[0,0,0,-3],[t,0,0,-3],[t+7,4,4,4],[t+15,1,-3,1],
    [t+24,5,1,3],[t+30,3,3,3],[90,4,6,7],[100,3,1,3]])
  const coat=p('M-74 215L-53 130H60L76 215Z',shade('buff'),earth,2.4)+jacket(who)+
    g(42,76,arm(who),.61,128)+
    p('M-28 47Q-61 41-77 76Q-92 121-79 159L-26 157Q-30 99-23 91',shade(k,'d'),ink,3)
  const sample=track(swatchGrip(leaf,true),[[0,116,288,8,.76],[t,116,288,8,.76],[t+11,157,206,-5,.83],
   [t+23,157,206,-5,.83],[t+30,137,249,-2,.8],[100,137,249,-2,.8]])
  return g(77,133,coat+facePose,1.02)+speakMark(t)+sample
 }
 function hearing(){
  // Both accounts get a turn. Neither speaker is judged or penalised.
  const desk=p('M180 240H460L542 334V360H98V334Z',shade('wood'),earth,3)+
   p('M180 238H460L542 334H98Z',shade('floor'),earth,3)+
   l('M103 341H537M115 354H525',pale,3)
  return townHall()+listener()+desk+both(g(251,279,closedParcel(),.55))+
    speaker(false)+mirror(640,speaker(true))
 }
 function reception(){
  const edge=stamp('edge',()=>r(-14,0,28,324,0,shade('column','h'),earth,2.6)+
   r(-17,276,34,28,2,shade('paper'),earth)+
   l('M-13 270H13M-13 40H13',gold,4)+p('M-24 28H22Q16 45-19 37Z',jade,ink,2))
  const stone=p('M0 224H640V360H0Z',shade('floor'))+
   l('M0 253H640M0 311H640M165 224L19 360M245 224L178 360M320 224V360M395 224L462 360M475 224L621 360','#bc723e',1.8)+
   l('M11 255H166M208 255H400M497 255H632M87 314H348M412 314H520M14 342H55M337 325H383',cream,1.8)
  const rail=stamp('rail',()=>p('M0 173H38L34 190H3Z',shade('gold'),earth,2.2)+
   r(5,190,28,40,1,shade('column','h'),earth,2.2)+r(1,220,36,10,1,shade('gold'),earth,1.8))
  return mountains()+roof(314,147,1.17)+tree(637,84,'-1.13 1.13')+tree(-8,102,.92,true)+
   r(0,188,640,40,0,'#a7c88d')+stone+r(-3,180,646,14,1,shade('column'),earth,2.4)+
   r(-3,211,646,10,1,shade('wood'),earth,2)+rep(6,i=>g(1+i*120,0,rail))+
   both(g(0,0,edge))+beams()
 }
 function joined(who){
  const [k,s,t,b]=cloth[who]
  const rear=p('M31 51Q65 38 81 88Q94 135 68 137Q41 148 15 119Z',shade(k,'d'),ink,3)+
   e(84,100,23,33,s,ink,2.5)+e(82,101,18,28,cream,ink)+
   p('M94 90Q112 85 120 103Q123 119 99 124Q83 130 68 119L64 96Z',skinFill(),line,2.6)
  const outer=p('M-28 47Q-71 38-83 94Q-92 145-58 153Q-5 167 53 132Q70 102 50 78L-29 86Q-17 73-25 62Z',shade(k,'d'),ink,3)+
   p('M-79 97Q-69 146-28 136Q3 135 46 104L51 127Q-12 167-60 147Q-77 139-79 97Z',s)+
   l('M-68 83Q-58 55-34 58M-54 97Q-45 89-26 86M-64 134Q-48 148-25 141',t,3.3)+
   l('M-61 102Q-20 78 12 90M-42 112Q-8 96 28 102',s,2.7)+
   e(46,107,19,32,s,ink,2.7,-9)+e(50,106,15,30,cream,ink,2.2,-9)+
   e(54,105,12,23,earth,ink,2,-9)+l('M8 81Q26 101 23 137M17 80Q34 99 31 135',b,3.2)
  const clasp=p('M49 94L74 88Q88 81 103 90Q115 98 112 108Q111 119 91 121Q71 123 55 116Z',shade('skin','d'),line,2.6)+
    l('M83 93Q101 93 107 99M86 101L109 106M84 110L102 114','#b36344',2.1)+
    p('M103 86Q86 81 73 93Q65 101 79 104L93 98Q107 100 113 94',skinFill(),line,2.5)+
    l('M74 96Q80 99 83 94',cream,2.4)
  return rear+outer+clasp
 }
 function courtesy(who){
  const [k,s,t]=cloth[who],d=who===0?7:0
  const flounce=p('M-57 120L-72 167L-87 213Q-14 234 89 215L68 157L56 121Z',shade(k,'d'),ink,3.5)+
   p('M-59 147L-41 162L-52 214L-80 209Z',s)+
   l('M-43 168L-52 209M-12 161L-22 207M25 170L40 215M46 168L58 208',s,3)+
   l('M-69 212Q8 227 75 215',t,2.4)
  const band=p('M-65 138Q2 145 64 138L67 156Q0 166-66 156Z',shade('sash'),ink,2.6)+
   rep(7,i=>r(-60+i*18,143+(i===0||i===6?0:2),13,8,2,shade('gold'),earth,1.3))
  const torso=p('M-63 149Q-85 60-39 43Q5 31 39 43Q78 55 64 148Z',shade(k,'d'),ink,3)+
   p('M-35 47Q3 75 37 45L38 55Q10 88-36 56Z',cream,s,2.3)+
   l('M-34 58Q2 84 36 56',pale,2.4)
  const lift=track(joined(who),[[0,0,1,12],[10+d,0,1,12],[30+d,-1,-2,-8],
   [61,-1,-2,-8],[89,0,-2,-4],[100,0,-2,-4]])
  const facePose=track(face(who,'bow',23+d),[[0],[12+d],[38+d,3,4,5],[60,3,5,5],[92,2,2,4],[100,2,2,4]])
  const bend=v=>g(0,138,track(g(0,-138,v),[[0],[10+d],[43+d,0,2,25],
    [58+d,0,2,25],[89,0,1,16],[100,0,1,16]]))
  const upper=crop('upper'+who,r(-120,8,280,138,1,ink),bend(torso))
  return g(134,112,shadow(0,243,96,16)+g(-27,240,boot(true))+g(26,245,boot(true))+
    flounce+upper+band+bend(lift+facePose),.915)
 }
 function bow(){
  return reception()+courtesy(0)+mirror(640,courtesy(2))
 }
 function packet(){
  // Folded paper and a red cord connect this close view with the envoy scene.
  const leaves=r(-116,-65,232,138,3,'#c9904f',earth,3)+
   r(-118,-69,236,137,2,shade('paper'),earth,2.8)+
   p('M-116-73Q-16-68 117-73V60Q64 65-114 62Z',shade('paper','d'),earth,2.6)+
   p('M-115-70Q-24-64 115-70V-50L34-20H-22L-115-49Z','#fff7d9')+
   l('M-115-48L-18-16H23L115-48M-114 24L-55 2M114 24L55 2','#be8050',2.2)+
   l('M-108 52H108M-113 67Q0 71 112 66','#ebc775',2.3)
  const trim=l('M-117 1H117M-2-70V71',wine,12)+l('M-117 1H117M-2-70V71','#d74731',8)+
   l('M-117-1H116M-4-69V70','#ff9474',2.7)
  const knot='M-1-2C-39-53-70-18-16-6L4-2C57-53 64-4 13-5'
  const cord=d=>l(d,wine,11)+l(d,'#e5462f',7)+l(d,'#ffb05e',2.1)
  const tails=track(cord('M2 2Q25 16 26 43M-5 3Q-15 18-33 30'),
   [[0],[9],[21,0,0,12],[40,0,0,-7],[52],[61],[74,0,0,10],[91,0,0,-7],[100]])
  const bow=cord(knot)+tails+
   p('M-13 0L-3-14L13-3L4 12Z',shade('gold'),wine,2.4)+
   p('M-7-9L11 4L6 11L-12-2Z','#cf322c',wine,1.6)
  return leaves+trim+bow
 }
 function offer(who){
  const giving=who===0,k=cloth[who][0]
  const hand=stamp('support',()=>
   p('M-66-17Q-35-12-24-21Q-7-33 20-32L58-27Q72-26 69-15L77-13Q90-10 81 1Q89 10 76 15L65 16Q61 28 34 28Q11 36-10 29C-29 25-37 28-63 40Q-77 20-66-17Z',shade('skin','d'),line,3)+
   p('M-53 19Q-31 11-9 20Q26 26 57 20Q39 32 8 29L-21 25L-61 37Z','#ec9a70')+
   l('M69-15L38-19M81 1L38-6M65 16L35 10M26-16Q27 0 16 9M-11-8Q-17 4-12 11','#aa5c43',2.1)+
   l('M48-23L58-22M56-11L70-8M58 1L72 5M39 17L50 19','#ffdfac',2.4))
  const thumb=stamp('overlap',()=>p('M-45 0Q-26-25-15-32Q-3-40 23-44C46-49 49-29 33-25Q10-23 2-8Q-5 6-23 11',shade('skin','c'),line,2.7)+
   p('M24-40Q39-45 39-34L35-29L23-29Q19-34 24-40Z','#fff3d3','#cd8454',1.6)+
   l('M3-34L8-26M-1-32L4-25M-23 0L-13 1','#d78257',2.3))
  const pressure=giving?[[0],[49],[59,0,7,-13],[100,0,7,-13]]:[[0,0,7,-13],[36,0,7,-13],[47],[100]]
  const fingers=track(thumb,pressure)
  const reach=stamp('arm'+k,()=>g(-65,9,mirror(0,sleeve(k)),.96,-22)+hand)
  const two=v=>g(-3,-67,v,'.92 -.92',5)+g(5,64,v,1,-3)
  const path=[[0,110,188],[8,110,188],[37,204,164],[60,204,164],[91,110,188],[100,110,188]]
  const position=v=>giving?track(two(v),path):mirror(640,track(two(v),path))
  return [position(reach),position(fingers)]
 }
 function letter(){
  // The receiving thumbs close before the sender lets go. Between 37 and
  // 60 percent the sheet is supported on both sides and stays still.
  const [redArms,redThumbs]=offer(0),[jadeArms,jadeThumbs]=offer(2)
  const sheet=track(packet(),[[0,226,188],[8,226,188],[37,320,164],[60,320,164],[91,414,188],[100,414,188]])
  return g(-160,-45,reception(),1.5)+redArms+jadeArms+sheet+redThumbs+jadeThumbs
 }
 const content=({post,seal,hearing,clue,bow,letter})[id]()
 const animation=rules.length?'<style>@media (prefers-reduced-motion:no-preference){'+rules.join('')+'}</style>':''
 return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360" id="'+root('plate')+'" aria-hidden="true" focusable="false" overflow="hidden" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><defs>'+[...defs.values()].join('')+'</defs>'+animation+content+'</svg>'
}
