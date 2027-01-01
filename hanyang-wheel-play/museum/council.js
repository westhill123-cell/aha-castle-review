// Hanyang CP08 learning scenes. Original drawings with the palette, basic faces,
// landscape and SVG helpers adapted from this project's museum/human.js.
// Ministry scenes use invented examples. The cart matches road/cart.js, ox.js and festival.js.
// Early records include the wooden bridges proposal (1421) and flag signals in drill (1424).
// https://sillok.history.go.kr/id/kda_10307003_003
// https://sillok.history.go.kr/id/kda_10609024_002
// AKS Encyclopedia of Korean Culture entries for 공조 E0004443, 문선사 E0019518,
// 군호 E0006736, 형조 E0063559, 흉배 E0065867, 멍에 E0018116 and 달구지 E0013708.
// Supply a distinct uid for another simultaneous copy of the same scene and state.
const scenes=['gong','yi','byeong','hyeong','ox','wheel']
const ink='#332937',deep='#1c3341',navy='#203c4a',jade='#13655e',jade2='#289381'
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
 ox:['#ffe293','#ef9d48','#c56429','#853123'],muzzle:['#8f6660','#654542','#352633'],
 field:['#f9db8c','#ffe8a7','#e4ac5f'],steel:['#76979d','#38535f','#202738'],
 buff:['#fff5cc','#f0bf7d','#a9592b'],
 river:['#137e83','#4bbcb3','#9edcc5'],
 sky:['#62bdd4','#a4ddde','#f2ecbd','#ffe5ab'],
 far:['#67ada2','#b5d0a8'],near:['#297c79','#6da581'],
 tile:['#498386','#315863','#1c384e'],
 gold:['#fff0a2','#edac4a','#b86c29'],floor:['#e9b675','#f4cd8d','#eeac67'],
 trim:['#223347','#405164','#152a3a'],column:['#812236','#c34a31','#df633d','#9e3023','#712027'],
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

export function council(id,on=false,uid='council'){
 if(typeof id!=='string'||!scenes.includes(id))return ''
 // The six scene initials differ. Prefix each instance and keep frequent paint URLs short.
 const safe=Array.from(String(uid),c=>/[a-z0-9-]/i.test(c)?c:'_'+c.codePointAt(0).toString(16)+'_').join('')
 const prefix='c'+id[0]+(+!!on)+'_'+safe+'_',names=new Map()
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
    rules.push('@keyframes '+k+'{'+frames+'}#'+root('plate')+' .'+k+'{animation:'+k+' 2.4s '+(linear?'linear':'ease-in-out')+'}')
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
 function gleam(x,y,z=1){
  return stamp('gleam',()=>p('M0-15Q1-2 10 0Q2 1 0 15Q-1 1-10 0Q-1-1 0-15Z','#fff9ca','#ffb636',1.8),x,y,z)
 }
 function wink(x,y,start,scale=1){
  return g(x,y,track(gleam(0,0,scale),[[0,0,0,0,0],[start,0,0,0,0],[start+8,0,0,-14,1.15],[start+16,0,0,0,.78],[100,0,0,0,.78]]))
 }
 function flash(v,a,b){
  return on?track(v,[[0,0,0,0,1,1,0],[a,0,0,0,1,1,0],[a+4],[b-5],[b,0,0,0,1,1,0],[100,0,0,0,1,1,0]]):''
 }
 function lockFlower(x,y,z=1,n=6){
  return stamp('lockFlower'+n,()=>{
   const petal=()=>e(0,-17,11.8,16,shade('gold'),earth,2.4)+l('M-6-17Q-6-27 0-28',cream,2.5)
   return rep(n,i=>stamp('petal',petal,0,0,1,i*360/n))+e(0,0,13.6,13.6,shade('red','c'),earth,2.2)+
    e(-4,-5,5,3,'#ffe681',null,2,-14)+l('M2 8Q7 7 7 3',wine,1.8)
  },x,y,z)
 }
 function grass(x,y,z=1){
  return stamp('sprig',()=>p('M-8 1Q-18-12-22-11Q-8-13-3-4Q-3-19 7-23L3-5Q8-17 21-13Q13-10 8 1Z','#4f854e','#36674b',1.3)+l('M0-5L4-17M-5-3L-13-8M7-4L13-10','#b9cc5d',2),x,y,z)
 }
 function passage(d,begin=35,end=93){
  return [[0],[begin],[end,d],[100,d]]
 }
 function road(travel,start=35,end=93){
  const sweep=g(0,0,e(23,259,20,3,'#ad673e62')+e(113,329,12,3,'#ad673e62')+
   l('M53 267H124M82 262H103M169 291H202M151 292H157M24 317H51M68 316H77M126 341H186','#c27a48',2)+
   l('M10 328H61M111 274H163M153 346H210M184 271h9','#fff2b7',3)+
   grass(37,231,1.3)+grass(13,233,.72)+flower(24,218,.92)+flower(43,224,.6)+grass(133,226,.7)+grass(145,225,1))
  const path=rep(5,i=>stamp('dust',()=>sweep,(i-1)*229-68))
  return mountains()+
   tree(-12,84,'.86 .86',true)+tree(603,79,'-.89 .89')+
   p('M-10 161Q89 153 162 185Q233 158 381 170Q482 187 596 147L640 150V237H0Z','#8ca956')+
   p('M-10 192Q111 185 254 209T656 187V231H-10Z','#c2c65d')+
   r(0,225,640,135,0,shade('field'))+l('M0 229H640','#e7a662',3)+
   g(0,0,track(path,passage(travel,start,end),id==='ox'))+
   p('M0 340Q62 323 109 360H0ZM509 360Q576 342 640 333V360Z','#91b553')+
   grass(36,353,1.35)+flower(16,342,1.08)+flower(54,351,.77)+grass(606,358,1.2)+grass(629,357,.9)+flower(619,349,1)
 }
 function bundle(color='jade'){
  const d='M-5-36C-17-36-44-24-47 1Q-50 28-32 33Q-6 41 35 32Q55 26 46 1C41-22 20-31 7-36L1-29Z'
  const [line,light]=({red:['#971e34','#ffc67c'],blue:['#144268','#78d1cc'],clay:['#904423','#ffe0a0'],jade:['#1d6259','#a6efba']})[color]
  return stamp('b'+color,()=>p(d,shade(color,'c'),ink,2.9)+
   l('M-29 28Q-34-10-4-33Q-5-15-18 3M6-34Q35-7 28 23M17 1Q15-20 5-28',line,2.3)+
   l('M-41-3Q-35-23-17-26M14-27Q29-20 32-12',light,3)+
   l('M-46 1Q2 18 46 1',earth,6)+l('M-46 0Q2 16 46 0',cream,4)+
   p('M-5-34C-24-32-34-52-14-53Q-2-50 0-42Q14-60 24-50Q30-35 8-33Z',shade(color),ink,2.8)+
   l('M-19-48L-10-44M16-48L9-42',light,2)+e(0,-35,10,7,shade(color,'c'),ink,2.3)+
   rep(5,i=>g(-39+i*19,15+(i%2)*2,flower(0,0,.42))))
 }
 function wagon(){
  // Side elevation. The frame and its axle stay put, the hub turns around the axle.
  const ear=()=>r(-8,-69,16,69,1,shade('wood','h'),earth,2.2)+r(-10,-70,20,7,2,shade('gold'),earth,1.8)
  const panel=()=>r(-117,0,234,20,2,shade('wood'),earth,2.5)+
   l('M-104 4H107M-75 12Q-14 16 9 11T91 13','#f4b674',1.6)+
   e(-107,10,4,4,shade('gold'),earth,1.5)+e(107,10,4,4,shade('gold'),earth,1.5)
  return r(-122,-15,244,23,2,shade('wood'),earth,2.7)+
   p('M-33 2H32V25Q-3 39-33 25Z','#573122',ink,2.3)+
   r(-108,-56,216,47,0,'#66302b',earth)+
   g(-43,-55,bundle('red'),1,-9)+g(44,-58,bundle('jade'),1.12,8)+g(-3,-105,bundle('clay'),.78,-3)+
   g(0,-32,stamp('panel',panel))+g(0,-58,stamp('panel',panel))+
   g(-108,0,stamp('post',ear))+g(108,0,stamp('post',ear))+
   rep(2,i=>g(i?108:-108,0,e(0,-49,4,4,gold,earth,1.5)+e(0,-23,4,4,gold,earth,1.5)))+
   l('M-84-9H-44M59-9H106','#ffbf78',2)+r(-90,2,180,10,1,shade('sash'),ink,2)
 }
 function rollingWheel(radius,dist,start,end){
  const spoke=()=>p('M-7-105L-6-30L-9-20H9L6-30L7-105Z',shade('wood','h'),ink,2.4)+
   l('M-2-90V-33','#fdb769',2)
  const rim=e(0,0,107,107,'none',ink,32)+e(0,0,107,107,'none',shade('steel','d'),26)+
   e(0,0,104,104,'none',earth,22)+e(0,0,104,104,'none',shade('wood','d'),17)+
   e(0,0,108,108,'none','#ffce80',1.8)+e(0,0,92,92,'none',ink,3)+
   rep(12,i=>stamp('stud',()=>l('M22-92L26-110',earth,1.8)+e(0,-104,4,4,shade('gold'),ink,1.3),0,0,1,30*i))
  const axle=e(0,0,32,32,shade('wood','d'),ink,3.3)+e(0,0,25,25,shade('gold','c'),earth,2.3)+
   rep(6,i=>stamp('nail',()=>e(0,-28,1.8,1.8,pale,earth,1),0,0,1,60*i))
  const wheel=rep(12,i=>stamp('spoke',spoke,0,0,1,30*i))+rim+axle+lockFlower(0,102,.65,5)
  const angle=Number((-180*dist/(Math.PI*radius)).toFixed(5))
  return g(0,0,track(wheel,[[0],[start],[end,0,0,angle],[100,0,0,angle]],id==='ox'),Number((radius/123).toFixed(7)))
 }
 function wheel(){
  // The gold pin in the game fits horizontally. Show its stem in a separate side view.
  const begin=39,end=95,dx=-47,travel=220,run=passage(dx,begin,end)
  const wagonBody=g(0,-35,wagon(),1.88)+
   rollingWheel(123,travel-dx,begin,end)+
   e(0,0,20,20,shade('steel','h'),ink,2.4)+e(0,0,12,12,'#211e29','#b6ada2',2)+
   track(lockFlower(0,0,1.15),[[0,0,0,0,.2,.2,0],[22,0,0,0,.2,.2,0],[34,0,0,0,1.2,1.2],[39,0,0,0,1.15,1.15],[100,0,0,0,1.15,1.15]])+
   wink(-33,-31,33,1.1)+wink(37,14,35,.82)+
   reveal(l('M52-124Q-71-176-130-44M-137-76L-130-43L-101-63',earth,13)+l('M52-124Q-71-176-130-44M-137-76L-130-43L-101-63',cream,6),40,53)
  const scene=road(travel,begin,end)+g(203,194,track(e(0,123,136,12,'#944c396f')+wagonBody,run))
  const point=track(l('M0 0L204-26',ink,8)+l('M0 0L204-26',cream,4),run)
  const focus=g(245,194,point)
  const spoke=p('M-84-180H-57L-48-38H-91Z',shade('wood','h'),earth,3)+l('M-81-148L-76-67','#fdd285',3)
  const housing=spoke+g(0,0,spoke,'1 -1')+
   r(-107,-59,80,118,14,shade('wood'),earth,3.5)+
   l('M-97-42H-43M-52 40H-93','#f4ac60',3.5)+
   r(-46,-61,22,121,5,shade('steel'),ink,2.6)+
   e(-37,42,4,4,pale,earth,1.5)+e(-37,-42,4,4,pale,earth,1.5)
  const axle=r(-175,-26,179,52,5,shade('gold'),earth,3.5)+
   r(-175,-20,173,7,3,'#fff0a2')+e(3,0,11,26,shade('clay','h'),earth,3)+e(5,0,6,13,deep,earth,2)+
   p('M-27-10H5C2-6 2 6 5 10H-27Q-34 0-27-10Z','#562e23',earth,1.6)
  const stop=p('M-46-8H2V8H-46Q-56 0-46-8Z',shade('steel'),ink,2.6)+l('M-41-4H-5','#86d3cf',2.9)+
   r(-6,-25,13,50,3,shade('gold'),earth,2.5)+g(12,0,lockFlower(0,0),'.79 1.59')
  const guide=l('M58-43H20M32-55L17-43L32-31',ink,9)+l('M58-43H20M32-55L17-43L32-31',pale,4.8)
  const lock=track(stop,[[0,88],[8,88],[31,20],[34,20],[100,20]])+
   reveal(guide,10,24,false)+wink(55,-44,30,1.36)+wink(65,-17,33,.64)+
   reveal(l('M19-78l9 15M56-82l-3 18M85-63L72-50',red,4),31,41)
  const under=fade(.29,e(-2,9,144,146,'#492514'))+e(0,0,143,143,shade('paper','c'),earth,5)
  const glass=crop('lens',e(0,0,136,136,cream),housing+axle+lock)+
   e(0,0,138,138,'none',jade,7)+e(0,0,132,132,'none',pale,4.5)+l('M-113-76Q-76-135-9-137',cream,2.7)
  return scene+focus+g(484,171,under+glass)
 }
 function oxHead(){
  const horn=stamp('horn',()=>p('M-11 5Q-35-25-14-59Q-12-63-9-60C-12-33-2-24 14-17Q17 4-11 5Z',shade('buff','h'),ink,3.3)+
   p('M-22-44Q-13-69-9-60L-9-41Z',ink)+l('M-17-31Q-15-18-6-12M-17-28L-10-29',cream,2.2))
  const ear=stamp('oxEar',()=>p('M0-5Q18-29 55-14Q42 21 16 16Q-2 15 0-5Z',shade('ox'),earth,3)+
   p('M8 6Q24-9 43-9Q24 13 8 9Z','#ec8061',chest,1.8)+l('M6-5Q21-18 44-13',pale,2.3))
  const ears=g(-44,-27,mirror(0,ear),.78,10)+g(32,-24,track(ear,[[0],[13,0,0,-17],[26,0,0,1],[44,0,0,-7],[68,0,0,6],[85,0,0,-8],[100,0,0,-10]]),.91,-5)
  const head=p('M-53-32C-40-60 18-67 45-35Q71-10 51 29Q43 50 5 53L-38 55Q-66 37-53 0Q-64-16-53-32Z',shade('ox','c'),ink,3.2)+
   p('M-51 1Q-36 4-30-17Q-25-27-16-19Q-17 4-2 21L-42 52L-59 32Z','#ffe3a078')+
   p('M51-27Q62-10 42 11Q46 21 31 32L21 35L18 47Q52 39 56 7Q59-12 51-27Z','#94342150')+
   g(-40,-36,horn,.79,-15)+g(31,-45,mirror(0,horn),1,17)+
   p('M-42-43Q-55-73-24-63C-10-80 16-71 22-60Q32-58 33-43Q28-37 16-42Q1-26-11-44Q-39-26-42-43Z',shade('wood','d'),earth,2.5)+
   l('M-36-55Q-47-45-34-45Q-28-45-25-51M-12-61Q-22-58-16-48M-2-61Q11-62 15-51','#e8974a',3)
  const eye=stamp('oxEye',()=>e(0,2,12.5,14,cream,earth,1.7)+e(-2,3,11,13,shade('eye'),ink,2.2)+
   e(-5,-1,4,4,'#fff')+e(1,8,2,2,pale)+l('M-13-3Q-6-18 10-8L15-12M13-4L19-6',ink,3))
  const blink=track(g(-42,-6,eye,.67)+g(12,-2,eye,1.1),[[0],[18],[21,0,0,0,1,.07],[25],[66],[69,0,0,0,1,.07],[72],[100]])
  const cheek=e(25,19,17,9,shade('blush','c'),null,2,-12)+l('M15 20l2-4m4 4 2-4m5 1 2-4','#d85c41',2)
  const features=l('M-49-18Q-43-26-35-20M1-24Q14-33 24-23','#79311e',4)+blink+cheek
  const snout=p('M-66 11Q-46-6-21 8Q2 11 4 35Q11 63-24 68Q-59 71-74 49Q-88 30-66 11Z',shade('buff','c'),earth,3)+
   p('M-70 45Q-55 61-16 41L-2 35Q-5 61-31 61Q-65 62-70 45Z','#ffd6a4')+
   l('M-62 46Q-45 65-21 47M-45 54L-47 38','#7c3627',3.4)+
   p('M-78 21C-72 7-43 3-28 14Q-16 27-29 39Q-44 48-69 39Q-83 36-78 21Z',shade('muzzle','c'),ink,2.8)+
   e(-70,28,4,6,'#291e2a')+e(-39,27,6,7,'#241b25',null,2,32)+e(-57,16,9,3,'#ffc69e',null,2,-8)+
   e(-16,23,2,2,chest)+e(-8,30,2,2,chest)+e(-16,35,2,2,chest)
  return ears+head+features+snout
 }
 function oxLeg(x,front,far,distance){
  const hoof=stamp('hoof',()=>p('M-16-2L-23 8Q-24 15-13 14L11 13L11-3Z',shade('muzzle'),ink,2.6)+
   l('M-14 11L-11 3M-10 11L-7 6',ink,1.6)+l('M-20 10L-15 8','#b7815c',2))
  const shank=front?'M-21-130Q-14-88-15-63Q-21-54-12-40L-15-2Q-3 5 11-2L9-41Q17-56 14-65Q21-99 17-120':
   'M-34-102Q-34-74-16-63L-5-47L-14-6Q-8 5 9 1L15-38Q27-48 18-60Q16-80 25-88'
  const leg=p(shank,far?'#9f4520':shade('ox','h'),earth,3.3)+
   l(front?'M-7-82L-8-61M-7-36L-9-11':'M-21-83Q-17-67 2-52M3-35L-5-10',far?'#cf7241':'#ffcc7d',3.4)+
   p('M-14-14Q-9-10 10-12L11-2Q1 5-16-2Z',far?'#d29763':'#ffe3a8',earth,2.2)+hoof
  // Four staggered feet. During each stance the hoof tracks the moving road.
  // Shear about the hoof keeps the upper leg attached to the shoulder or hip.
  const phase=front?(far?0:2):(far?1:3)
  const poses=[[-distance/8,0],[0,0],[distance/8,0],[0,-14]]
  const steps=[]
  for(let n=0;n<=8;n++){
   const [offset,lift]=poses[(n+phase)%4]
   // Enter and exit the stride with all four hooves on the ground.
   const u=phase===3&&(n===0||n===8)?(n?1:-1)*distance/4:offset
   const v=n===0||n===8?0:lift
   steps.push([28+n*8.5,u,v,Number((Math.atan(u/120)*180/Math.PI).toFixed(4)),1,f(1+v/120)])
  }
  steps.unshift([0,...steps[0].slice(1)])
  steps.push([100,...steps[steps.length-1].slice(1)])
  return g(x,far?300:313,track(g(0,-14,leg),steps,true,'X'))
 }
 function ox(){
  const start=28,end=96,dx=-29,traveled=111
  const scene=road(traveled+dx,start,end)
  const body=p('M166 127C183 92 211 89 265 109Q283 116 320 110C376 98 404 126 393 171L381 198C374 222 337 237 301 234Q258 230 239 239Q222 243 207 225Q188 210 175 182Z',shade('ox','d'),earth,3.4)+
   p('M207 208Q233 228 267 223Q310 230 339 210L323 230Q293 231 262 230L241 235Q220 243 207 208Z','#ffe6aa')+
   l('M223 116Q244 108 260 123M277 120C307 134 343 106 365 124M195 201L211 215','#ffda83',4.5)+
   l('M330 210Q310 187 335 157M238 211Q247 191 245 173','#b4612e',2.8)
  const tail=g(378,133,track(l('M0 0Q31 19 25 54Q24 76 35 86',earth,11)+l('M0 0Q31 19 25 54Q24 76 35 86','#db823e',5)+
   p('M33 78Q28 96 53 104Q60 88 33 78Z',shade('muzzle'),earth,2.7),[[0],[23,0,0,-10],[44,0,0,8],[70,0,0,-18],[100,0,0,-8]]))
  const draw='M214 163L420 220L537 253'
  const straps='M188 163Q187 218 209 220Q224 218 231 178'
  const frame=l(draw,ink,18)+l(draw,chest,13)+l('M220 159L420 216L493 236','#eea453',4)+
   e(420,220,13,13,shade('sash'),ink,2.9)+e(420,220,8,8,shade('gold'),earth,2.3)
  const cart=g(537,217,wagon(),.96)+g(537,253,rollingWheel(60,traveled,start,end)+lockFlower(0,0,.61))
  const arc='M175 117Q207 65 224 128L233 163'
  const bow=l(straps,earth,6)+l(straps,gold,2)+e(208,219,7,8,shade('gold'),earth,2)+
   l(arc,ink,26)+l(arc,chest,20)+l(arc,'#f6b15b',5)+
   l('M185 104Q206 77 219 114',deep,30)+l('M185 104Q206 77 219 114',jade2,24)+l('M185 102Q206 77 220 112','#97dfc1',5)+
   rep(4,i=>g(218+i*2,131+i*7,l('M-6 1L14-5',earth,8)+l('M-6 1L14-5',cream,4.8)))+
   rep(3,i=>g(250+i*7,171+i*2,l('M0-11L-6 9',earth,8)+l('M0-11L-6 9',pale,4.8)))+
   e(232,166,13,14,shade('wood'),ink,3)+e(232,165,7,7,shade('gold'),earth,1.8)
  const spot='M183 89Q207 67 225 96Q235 117 246 151L423 202Q445 220 420 238L221 181Q206 170 206 134Q201 119 174 117'
  const charge=flash(l(spot,'#fff1a7aa',16),4,29)+reveal(l(spot,'#874628',5.2)+l(spot,'#fff9a6',3.2),10,21)
  const route=flash(l('M236 166L420 220L525 250','#fff8a0',10),19,41)
  const arrow='M379 191L288 165M315 157L287 165L303 187'
  const indicator=reveal(l(arrow,earth,11)+l(arrow,'#fffaaa',5),32,47)+
   reveal(l('M214 56L224 31M236 68L258 50M249 89L276 83',earth,8)+l('M214 56L224 31M236 68L258 50M249 89L276 83','#fff67e',4)+l('M185 86Q217 65 231 110L246 152','#fff484',4.2),8,18)+
   wink(232,96,12,1.2)+wink(254,140,19,1)+wink(444,208,28,.92)+wink(561,229,39,.92)
  const head=g(133,141,track(oxHead(),[[0],[19,2,-9,3],[34,0,3,-6],[48,-2,-3,0],[67,0,4,-3],[81,0,-3,1],[100,-2,3,-4]]),1.04)
  const shadow=e(290,307,140,15,'#8c502c55')+e(526,312,105,10,'#8c502c55')
  const oxen=tail+oxLeg(206,true,true,traveled)+oxLeg(319,false,true,traveled)+
   l('M191 148L433 205L534 225',earth,13)+body+oxLeg(366,false,false,traveled)+oxLeg(252,true,false,traveled)
  const team=shadow+oxen+charge+frame+bow+route+cart+head+indicator
  return scene+track(team,passage(dx,start,end),true)
 }
 function face(who,thanks=false,beat=58){
  const carrier=who>=3, guard=who>=5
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
  const expression=chat?talking(open,small,beat,eye):
   thanks&&on?reveal(open+small,beat,beat+5,false)+reveal(smile+big,beat,beat+5):open+small
  const beard=who===0||who===1||who===4||who===5?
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
  const wrap=guard?helmet(who):carrier?p('M-45-47Q-60-63-32-76Q-9-85 2-57Q36-53 46-27Z',hair,ink,3)+
   p('M-58-24Q-31-56-14-54Q30-60 57-27L53-17Q9-30-54-10Z',who===4?'#b34130':cream,ink,2.6)+
   l('M-52-19Q12-41 51-21','#d3ab72',2):''
  return (guard?neckGuard(who):'')+head+nose+expression+beard+(carrier?wrap:hat)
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
 function inkstone(){
  return e(0,55,65,28,'#9b492675')+
   r(-54,-85,108,165,27,ink,deep,3)+r(-52,-90,104,159,26,shade('trim'),ink,2.4)+
   r(-44,-81,88,138,24,'none','#788383',2)+e(0,12,38,39,'#14142a','#617273',2.3)+
   e(0,9,33,32,'#201d30')+
   l('M-26 10Q-26-8-12-13M-2-16L8-16M36-59Q40-38 36-20','#71808a',2.5)+
   g(5,-47,r(-49,-13,101,28,3,'#151526',ink,2.6)+r(-51,-18,101,24,2,shade('hat','d'),ink,2.3)+
    r(-46,-14,86,15,1,'none',gold,1.6)+g(21,-7,flower(0,0),.67),1,-14)
 }
 function talking(open,small,beat,eye){
  const brows=l('M-28-19Q-14-19-5-11M30-12L47-18','#4c2931',4.8)
  const concerned=brows+eye(-12,2,1)+eye(37,1,.91)
  const mouth=e(0,0,10,7,shade('mouth'),wine,2)+p('M-7 1Q0-2 8 1Q2 8-7 2Z','#f58a79')
  const moving=g(15,33,track(mouth,[[0,0,0,0,1.15,.72],[beat,0,0,0,1.1,.72],[beat+6,0,0,0,.82,1.19],[beat+11,0,0,0,1,.56],
   [beat+15,0,0,0,.67,1.1],[beat+20,0,0,0,1,.67],[100,0,0,0,1,.67]]))
  const voice=beat>30?[[0,1],[2,1],[7,0],[41,0],[45,1],[63,1],[68,0],[100,0]]:[[0,1],[23,1],[28,0],[100,0]]
  const speaking=voice.map(([u,a])=>[u,0,0,0,1,1,a])
  const listening=voice.map(([u,a])=>[u,0,0,0,1,1,1-a])
  return reveal(concerned,2,12,false)+reveal(open,2,12)+track(moving,speaking)+track(small,listening)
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
 function shoes(start,end,guard=false,stride=65){
  const lower=stamp('boots',()=>p('M-25-102L26-102L16-29L-16-27Z',shade('buff'),ink,3)+
   l('M-12-70L-3-33M3-52L6-33','#b37c5a',2.2)+
   p('M-17-35H17L17-21Q27-16 37-14Q44-2 33 0H-18Z',guard?shade('sash'):shade('clay'),ink,3)+
   l('M-16-8H36M-12-25L15-32M-13-32L15-23',guard?pale:'#ffe0a3',2.3))
  const leg=side=>{
   const q=f(stride/2),keys=[[0,side*q],[start,side*q]]
   for(let i=1;i<=6;i++){
    const dx=i%2===1?-side:side,dt=(end-start)/6
    if(dx>0)keys.push([f(start+dt*(i-.5)),0,-18,8])
    keys.push([f(start+dt*i),dx*q])
   }
   return track(lower,[...keys,[100,side*q]],true)
  }
  return g(0,243,leg(-1)+leg(1))
 }
 function walk(v,start,end){
  const bob=[[0],[start]]
  for(let i=1;i<=6;i++){
   bob.push([f(start+(end-start)*(i-.5)/6),0,-5,i%2===1?1:-1])
   bob.push([f(start+(end-start)*i/6)])
  }
  return track(v,bob.concat([[100]]))
 }
 function beams(){
  return r(0,0,640,22,0,shade('wood'),earth,3)+r(0,0,640,12,0,jade,deep,2.6)+
   l('M0 7H640M0 16H640',pale,2.3)+p(rep(15,i=>'M'+(9+i*43)+' 6l9-6 9 6-9 6Z'),red,pale,1.6)
 }
 function brook(){
  const ripple=stamp('ripple',()=>l('M-24 0q10-5 22 0t17-1M-9 6h18m41 5h18M-54-9H-29','#d7f7d8',2.5)+l('M-3 10H26M28-6H58','#348885',2.2))
  const shore=p('M0 147Q69 163 122 173Q142 191 94 201L111 222Q75 231 0 240Z','#4f9564')+
   p('M0 159Q59 158 83 176L34 181L79 192L59 213L0 220Z','#b9c94d')+
   p('M-8 163Q20 150 32 167C54 159 77 174 69 189Q32 203 0 191Z','#6b7771',deep,2)+
   l('M0 162L23 160L30 167L42 164L59 169','#b1b797',3.2)
  const fish=stamp('fish',()=>p('M-35 0Q-16-20 12-4L28-17L26-4L33 9L11 1Q-14 15-35 0Z','#ffd278','#ab5c38',1.8)+
   p('M-23-6Q-5-17 9-5L2 3Q-11-6-20 1Z',red)+e(-26,-2,2,2,ink)+l('M-18-5L-15 5',cream,2.5))
  return mountains()+roof(159,116,.63)+roof(486,102,.72)+tree(0,61,.87,true)+tree(590,74,'.78 .78')+
   p('M0 139Q100 141 310 159L640 152V360H0Z',shade('river'))+
   p('M0 150Q178 126 222 144L274 146L246 155Q153 165 0 167ZM376 149L389 144Q443 143 450 131Q586 131 640 157Q507 164 376 149Z','#629356')+
   r(404,139,162,13,1,'#d7ad72',earth,1.5)+l('M402 140H565M404 147H565',chest,1.4)+
   l('M56 170H123M419 157H535M491 162H546','#abe4bf',2.5)+
   rep(9,i=>g(32+((i*179)%632),158+((i*79)%197),ripple,f(.8+(i%4)*.22)))+
   shore+mirror(640,shore)+
   g(416,334,track(fish,[[0],[40,-20,-6,8],[71,-60,0,-7],[100,-97,-5,4]]),1.1)+
   g(200,339,track(fish,[[0],[100,-47,-14,7]]),.68)+
   g(350,349,ripple)+g(149,337,ripple)+g(541,330,ripple)
 }
 function bridge(){
  const panel=stamp('plank',()=>p('M-46 279L-46 291H45V278Z',chest,earth,2.6)+
   p('M-45 211H44L45 280H-46Z',shade('wood','h'),earth,2.8)+
   l('M-37 215L-35 272M-15 217Q-4 234-17 253Q-22 261-21 274M29 218L32 272M9 240Q3 251 7 263','#ed9e53',2.3)+
   l('M-28 217L-29 250M18 232L13 263M-40 278H39','#fdc476',2.4)+
   e(-12,248,3,9,chest)+e(2,219,3,3,gold,earth,1.5)+e(2,273,3,3,gold,earth,1.5))
  const plank=rep(3,i=>g(92*(i+1),0,panel))
  const rail=stamp('rail',()=>r(-6,0,652,17,1,shade('wood'),earth,3)+l('M0 4H640',pale,2))
  const support=stamp('pier',()=>r(-17,287,34,42,3,shade('wood','h'),earth,3)+
   p('M-55 284L-17 318L-18 297L-32 283M53 284L18 317V297L34 283',chest,earth,2)+
   l('M-26 329H23M-35 335H33M-20 339H13','#e5efc6',3)+
   l('M-6 308V324',pale,2.2))
  return g(0,215,rail)+g(0,277,rail)+g(136,0,support)+g(512,0,support)+
   g(320,0,plank+mirror(0,plank))+
   p('M0 292L113 313Q72 327 0 321ZM640 293L548 315L640 323Z','#a58662',earth)+
   p('M0 309Q66 311 103 349L123 360H0ZM640 303Q561 305 523 360H640Z','#67a252')+
   grass(44,332,1.7)+grass(73,347,.83)+grass(591,332,1.4)+grass(553,351,.95)+
   flower(11,329,1.1)+flower(47,341,.84)+flower(70,354,1.15)+flower(596,348,1.1)+flower(622,322,.87)
 }
 function gong(){
  const start=43,end=97,scale=.72,dx=364
  const bank=brook()+r(219,192,202,22,2,shade('wood'),earth,2.8)
  const pants=e(318,195,95,12,'#58342666')+
   e(264,188,30,19,shade('buff'),earth,2.5)+e(377,188,30,19,shade('buff'),earth,2.5)
  const bow=[[0],[9],[29,0,20,4],[38,0,20,4],[54],[92,0,0,-5],[100,0,0,-5]]
  const worker=pants+g(320,78,
   jacket(4)+track(face(4,true,42),bow),.82)
  const armPose=[[0,0,-12,0,1,.86],[8,0,-12,0,1,.86],[33,0,0,0,1,1.47],[37,0,0,0,1,1.47],[58],[100]]
  const sleeves=g(320,87,track(grasp(4),armPose),.85)
  const board=p('M-45 34V46H45V34Z','#b46431',earth,3)+
   p('M-45-35H45V34H-45Z',shade('gold','d'),earth,3)+
   l('M-41-31H41M-36-25V26M-14-32Q-6-15-16 4Q-22 13-18 29M27-29L31 27M37-25L39 11','#fff2ac',2.8)+
   l('M8-26Q16-4 10 7T11 26M-28-11L-30 26','#b76928',2)+
   e(-9,5,4,11,'none','#bd6e27',2)+e(-8,5,2,6,'#d68735')+
   e(1,-27,3,3,gold,earth,1.5)+e(1,27,3,3,gold,earth,1.5)
  const down=[[0,321,166,-7],[8,321,166,-7],[33,320,246],[36,320,244],[39,320,246],[100,320,246]]
  const secure=track(board,down)+
   track(fingers(),[...down.slice(0,3),[35,320,244],[45,320,179],[58,320,184],[100,320,184]])+
   wink(265,267,32,1.03)+wink(379,223,33,.9)
  const porter=g(0,0,shoes(start,end,false,dx/(6*scale))+walk(jacket(3)+grasp(3)+g(0,115,bundle('red'),1.34)+
   g(0,119,fingers(),1.21)+face(3,true,90),start,end),scale)
  const pass=track(e(0,0,64,11,'#4d231e65')+g(0,-f(scale*243),porter),
   [[0,132,256],[start,132,256],[end,132+dx,256],[100,132+dx,256]],true)
  return bank+worker+bridge()+sleeves+secure+pass
 }
 function office(){
  return latticeWindow(true)+beams()+
   r(0,194,640,91,1,'#8b452d',earth,3)+
   l('M0 205H640M0 222H640','#e79150',4)+l('M0 209H640M0 227H640',earth,2)
 }
 function writingDesk(){
  return boards(222)+r(0,218,640,10,1,shade('wood'),earth,2.6)+
   r(0,340,640,20,1,shade('wood'),earth,2.5)+l('M0 345H640',pale,2.2)+
   r(10,348,620,12,0,shade('sash'),earth,1.9)
 }
 function brush(){
  return stamp('brush',()=>p('M-5-29L-6-150Q0-157 6-150L5-29Z',shade('clay','h'),earth,2.4)+
   l('M-2-137V-90',pale,1.8)+r(-7,-150,14,9,2,jade,deep,1.5)+l('M-6-146H6',gold,1.7)+
   p('M0 0Q-11-6-7-33H6Q12-18 5-10Q2-5 0 0Z',cream,earth,1.9)+
   p('M0 0Q-11-7-6-21Q0-12 1-19Q6-13 8-19Q7-7 0 0Z','#211d2b',ink,1.9)+
   r(-8,-46,16,14,2,ink,deep,1.6)+l('M-6-43H6M-6-34H6',gold,1.9))
 }
 function paperStack(){
  const book=stamp('book',()=>r(-65,-15,130,34,3,shade('sash'),ink,2.3)+
   r(-60,-17,122,33,3,shade('paper'),earth,1.9)+l('M-57 12H59M-57 7H59','#cca56a',1.4)+
   p('M-65 3V-21H67V3Z',shade('jade'),deep,2.6)+l('M-60-16H61M-57-1H60',pale,1.7)+
   l('M-46-21V1M-38-21V1',cream,3))
  return e(-6,18,77,13,'#863b2955')+book+g(-5,-30,book,1,-3)
 }
 function reach(who,x,y,points,left=false){
  const dir=left?-1:1
  const keys=points.map(([t,u,v])=>{
   const dx=(u-x)*dir,dy=v-y
   const a=f(Math.atan2(dy,dx)*180/Math.PI)
   return [t,0,0,a,f((Math.hypot(dx,dy)-9)/86),.9]
  })
  const sleeve=g(x,y,track(arm(who,'none'),keys),left?'-1 1':1)
  const closed=g(-dir*17,-4,grip(),left?'-.81 .81':.81)
  const palm=g(-dir*22,0,openHand(),left?'-.83 .83':.83)
  const hand=left?reveal(closed,20,26)+reveal(palm,20,26,false):reveal(closed,45,52,false)+reveal(palm,45,52)
  const fingers=track(hand,points)
  return [sleeve,fingers]
 }
 function taskScroll(){
  const roller=stamp('roll',()=>r(-129,-5,258,11,5,shade('wood'),earth,2)+
   r(-112,-11,224,22,10,shade('paper'),chest,2.6)+l('M-101 6H101','#c48b51',2)+
   rep(2,i=>g(i?1:-1,0,g(0,0,r(106,-11,12,22,3,jade,deep,2)+
    r(118,-8,9,16,2,shade('gold'),earth,1.6)+l('M111-8V8',pale,1.6)),i?1:'-1 1')))
  const tie=r(-14,-14,28,38,3,shade('red','h'),wine,2.4)+
   p('M-10 17L-30 41L-16 40L-15 49L1 25L18 46L21 36L32 36L10 15Z',shade('red'),wine,2.7)+
   p('M-1 1Q-29-31-37-11Q-39 7-2 9Q31 16 35-6Q33-26-1 1Z',shade('red'),wine,2.7)+
   l('M-27-8L-14-4M22-6L13-4','#ffb35e',3)+e(0,5,10,10,shade('gold'),earth,2.2)+flower(0,5,.58)
  const bridge=stamp('map',()=>r(-106,0,212,116,1,shade('paper'),chest,2.5)+
   p('M-64 5C-79 40 27 23-3 63Q-34 97 1 112H71Q31 83 62 61Q91 31-9 23L-19 5Z','#85d5c0')+
   l('M-42 9Q-41 26 4 27M4 87L23 91M17 102H45M55 39Q64 46 57 50',jade,2)+
   r(-63,50,151,27,1,shade('wood'),earth,2.3)+
   l(rep(9,i=>'M'+(i*16-52)+' 51v24'),earth,2)+
   r(-65,46,155,7,1,gold,earth,2)+r(-65,73,155,7,1,gold,earth,2)+
   rep(3,i=>g(i*66-55,0,r(-4,39,8,16,1,red,earth,1.7)+r(-4,67,8,16,1,red,earth,1.7)))+
   grass(-76,83,.75)+grass(86,35,.61)+grass(-55,91,.53))
  const open=[[0,0,0,0,1,.12],[61,0,0,0,1,.12],[92],[100]]
  const lower=[[0,0,14],[61,0,14],[92,0,116],[100,0,116]]
  const flight=[[0,198,193],[8,198,193],[34,315,183],[43,315,183],[61,407,198],[100,407,198]]
  return track(track(bridge,open)+track(roller,lower)+roller+reveal(tie,46,60,false),flight)+
   wink(532,246,74)+wink(280,280,81,1.1)
 }
 function yi(){
  const official=g(136,111,coat(0)+track(face(0,true,52),[[0],[22,6,3,5],[40,8,8,7],[61],[100]]),.91)
  const clerk=g(500,116,coat(2)+track(face(2,false),[[0],[23,5,6,5],[37,10,12,9],[53,0,4,1],[78,5,6,8],[100,5,6,8]]),'-.9 .9')
  const arms=[
   reach(0,95,173,[[0,129,207],[8,129,207],[34,231,197],[43,231,197],[63,127,237],[100,127,237]]),
   reach(0,174,172,[[0,265,207],[8,265,207],[34,283,197],[43,283,197],[63,211,235],[100,211,235]]),
   reach(2,455,180,[[0,374,233],[8,374,233],[34,358,196],[43,358,196],[61,315,205],[100,315,205]],true),
   reach(2,544,178,[[0,480,232],[8,480,232],[34,406,196],[43,406,196],[61,504,205],[100,504,205]],true)
  ]
  const table=writingDesk()+g(55,287,inkstone(),'.63 .47',-4)+g(99,327,brush(),.75,75)+
   g(196,286,paperStack(),.93,-6)+g(592,282,inkstone(),'.53 .43',5)+g(544,325,brush(),.66,16)
  return office()+official+clerk+table+arms.map(a=>a[0]).join('')+taskScroll()+arms.map(a=>a[1]).join('')
 }
 function helmet(who){
  const trim=who===5?red:jade
  return stamp('iron',()=>p('M-65-23Q-65-74-7-83Q49-84 62-31L57-22Z',shade('steel','d'),ink,3.5)+
   l('M-51-41Q-40-69-15-72M31-69Q44-52 44-43','#a3c7be',3.4)+
   p('M-9-80Q5-91 13-79Q22-54 22-26H7Q8-64-9-80Z',shade('gold','h'),earth,2.4)+
   r(-17,-89,30,9,3,shade('gold'),ink,2.4)+e(-3,-92,9,9,shade('gold','c'),earth,2.4)+
   p('M-66-35Q-17-47 67-35L71-21Q17-32-66-19Z',shade('trim'),ink,3)+
   l('M-60-23Q-2-34 63-25',pale,2.5)+rep(7,i=>e(i*19-54,Math.round(-31-4*Math.sin(i*.52)),2.2,2.2,gold))+
   p('M-44-23Q16-36 67-25L74-22Q24-27-17-17Z',shade('steel'),ink,2))+
   l('M-58-37Q-5-49 58-38',trim,4)
 }
 function neckGuard(who){
  const trim=who===5?red:jade
  const guard=stamp('earGuard',()=>p('M-59-35L-79 43L-32 54V-20Z',shade('trim'),ink,3.3)+
   l('M-63-4L-47 1M-67 9L-53 14M-72 23L-43 31',gold,2.3))
  return guard+mirror(0,guard)+l('M-68 2L-77 39L-39 47M68 2L78 41L39 49',trim,5)
 }
 function armor(who){
  const [key,s,t]=cloth[who]
  const row=pattern('plateRows',25,23,r(0,0,25,23,2,shade('steel'),ink,2)+
   l('M2 17H22',deep,1.5)+r(4,3,3,7,1,gold)+r(17,3,3,7,1,gold)+l('M8 15H16','#96aba6',1.4))
  const panel=stamp('breast',()=>p('M-63 75Q-31 68 0 56Q28 67 63 75L57 147Q2 165-58 147Z',row,ink,3.4)+
   l('M-54 143Q-12 158 58 141',gold,3.4)+
   p('M-62 145L64 141L81 186L12 204L4 157L-6 204L-82 192Z',row,ink,3.4))
  return p('M-52 48Q0 36 54 48L78 89L51 131L85 204Q0 226-81 203L-53 134L-74 79Z',shade(key,'d'),ink,3.3)+
   panel+
   p('M-45 40Q0 69 42 39L56 62Q10 98-50 69Z',shade(key),ink,3)+
   l('M-43 65Q-7 86 47 62',pale,2.8)+
   p('M-66 129Q-6 144 63 128L65 144Q3 161-68 143Z',shade('sash'),ink,2.3)+
   r(-16,135,38,17,4,shade('gold'),earth,2.2)+r(-8,139,24,9,2,chest,earth,1.5)+
   p('M-69 50L-31 67L-40 103L-86 86Z',row,ink,2.7)+
   l('M-71 51L-34 67M-82 85L-43 101',t,3)
 }
 function cityGate(){
  const blocks=pattern('wall',81,43,r(0,0,81,43,0,'#e9ccb0')+l('M0 0H81M0 22H81M0 0V22M40 22V43','#927263',2.5)+
   l('M0 2H81M0 24H81','#fff1c9',2)+l('M9 13H24M54 31H74','#d4a87f',3.3))
  const arch='M-67 267V210A67 67 0 0 1 67 210V267Z'
  const tunnel=p(arch,'#301d2b',ink,4)+
   p('M-47 267V214A47 47 0 0 1 47 214V267Z',shade('sky'),deep,3)+
   p('M-46 230L-29 208L-17 216L8 190Q30 212 46 210V267H-47Z','#629f82')+
   p('M-47 236Q-4 217 47 231V267H-47Z','#267a65')+
   p('M-57 267L-16 238H13L58 267Z','#f2cc8a')
  const door=stamp('gateDoor',()=>p('M-63 202L-39 210V261L-65 269Z',shade('red','h'),ink,2.4)+
   l('M-64 216L-40 220M-65 246L-41 244','#3d3342',5)+
   rep(3,i=>e(-54,220+i*13,3,3,shade('gold'),earth,1.3)))
  const portal=tunnel+door+mirror(0,door)+l('M-74 265V210A74 74 0 0 1 74 210V265','#97765f',17)+
   l('M-74 264V210A74 74 0 0 1 74 210V264','#fff1c3',11)+
   rep(7,i=>g(0,210,l('M0-81V-67',chest,2.5),1,-78+26*i))+
   l('M-81 232H-67M-81 254H-67M67 232H81M67 254H81',chest,2.5)
  return mountains()+tree(100,61,1.15,true)+
   r(0,173,640,118,0,blocks)+r(0,164,640,13,2,shade('tile'),deep,2.5)+
   rep(15,i=>r(i*44,149,33,20,1,blocks,earth,1.9))+
   roof(491,76,1.19)+r(332,128,322,146,0,blocks,chest,2.9)+
   r(326,116,330,16,2,shade('tile'),deep,2.7)+l('M331 120H640','#8ec2b8',2.5)+
   r(0,265,640,95,0,shade('floor'))+g(491,0,portal)+
   l('M0 267H417M565 267H640M0 313H640M0 351H640M80 268L-7 360M252 268L179 360M404 268L367 360M528 268L565 360M615 268L686 360','#b97747',2.2)+
   l('M140 316H313M404 316H514M401 354H635','#fff0c4',3)
 }
 function standard(){
  // The colors and timing are invented signals for the activity.
  const pole=r(-7,-164,14,358,5,shade('wood','h'),ink,2.7)+
   r(-10,-164,20,12,3,shade('gold'),earth,2.4)+e(0,-169,10,10,shade('gold','c'),earth,2.1)
  const flag=p('M6 0Q39-17 77-4Q120 11 145-8Q138 9 119 23Q130 39 146 51Q124 79 73 61Q44 50 6 69Z',shade('red','d'),wine,3)+
   p('M19-1Q68-10 85 7L71 56Q33 48 19 57Z','#ea553c')+
   l('M12 7Q40-9 80 4Q103 15 131 6M12 59Q42 45 77 56Q111 69 133 52',pale,4)+
   l('M23 21Q54 7 89 24M79 40Q103 54 124 43','#f99853',3.7)+
   l('M14 5L14 61',gold,3)+rep(3,i=>r(-8,i*27+4,23,7,2,pale,earth,1.7))
  const silk=track(flag,[[0,0,0,23,.55,.96],[7,0,0,23,.55,.96],[21,0,0,-7,.57,.92],[33,0,0,2,.69,.92],
   [49,0,0,-3],[69,0,0,3,.95,1],[86,0,0,-3],[100]],false,'Y')
  return pole+g(0,-140,silk)
 }
 function guard(){
  const start=31,end=92,x=319,dx=159,z=.63
  const blade=p('M-10-113L-8-132L0-162L8-132L10-113Z',shade('steel','h'),ink,3)+
   l('M0-156V-115',cream,2.8)+r(-6,-118,12,354,3,shade('wood','h'),ink,2.9)+r(-9,-119,18,14,2,gold,ink,2)+
   p('M-3-108Q-22-94-22-63L-16-70L-12-55Q-3-71 2-102Z',shade('red'),wine,2)
  const spear=g(101,100,track(g(0,-95,blade),[[0,0,0,5],[27,0,0,8],[76,0,0,8],[87],[100]]))
  const pauldron=g(42,77,arm(1,'none'),'.68 .77',16)
  const hand=g(87,96,grip(),.74)
  const pose=g(-55,92,arm(1,'hold'),.67,45)+pauldron+spear+hand
  const view=stamp('sentry',()=>face(6))
  const look=track(view,[[0,0,0,0,-1,1],[19,0,-4,6,-1,1],[25,0,7,-3,-1,1],[28,0,0,0,-1,1],[28.01],[80],[88,0,-5,-4],[100]])
  const actor=shoes(start,end,true,dx/(z*6))+walk(armor(1)+pose+look,start,end)
  const stand=track(e(0,1,66,11,'#66332362')+g(0,-f(243*z),actor,z),
   [[0,x,308],[start,x,308],[end,x+dx,308],[100,x+dx,308]],true)
  return stand+wink(430,106,82,.87)+wink(530,121,83,1)
 }
 function byeong(){
  const hold=[[0,194,298],[6,194,298],[23,184,192],[30,184,201],[100,184,201]]
  const raise=hold.map(([t,u,v])=>[t,0,0,f(Math.atan2(v-220,u-122)*180/Math.PI),f(Math.hypot(u-122,v-220)/92),.91])
  const captain=g(92,143,armor(0)+g(-55,87,arm(0,'hold'),.74,52)+
   track(face(5),[[0],[10],[21,3,-2,-8],[39,3,-3,-4],[90,0,2,4],[100]]),1.08)
  const signal=g(122,220,track(arm(0,'none'),raise))+
   track(standard()+g(-14,-2,grip(),.85),hold)+
   flash(l('M187 20L168 5M212 19L225 6M263 28L281 12',earth,7)+l('M187 20L168 5M212 19L225 6M263 28L281 12','#fff2a5',4),20,43)+
   wink(265,25,28,.86)
  return cityGate()+guard()+captain+signal+
   grass(615,342,1.25)+grass(594,351,.9)+flower(622,323,.87)+flower(601,344,.7)
 }
 function hall(){
  const post=stamp('vermilion',()=>r(-16,0,33,234,0,shade('column','h'),wine,2.8)+
   r(-20,211,42,28,4,'#c7b99e',earth,2)+l('M-16 216H15',cream,2)+
   r(-20,25,40,12,1,jade,deep,2.3)+r(-24,17,48,12,1,red,wine,2)+l('M-22 21H20',pale,3))
  return mountains(true)+roof(320,151,1.21)+
   r(0,170,640,66,0,'#ffe0af')+r(0,163,640,10,1,shade('tile'),deep,2.2)+
   l('M0 180H640M0 214H640',chest,3)+r(0,228,640,132,0,shade('floor'))+
   l('M62 230L-72 357M177 230L105 370M482 232L568 365M590 230L688 353M0 285H640M0 349H640',chest,1.6)+
   g(166,0,post)+g(476,0,post)+beams()
 }
 function hearingDesk(){
  const corner=stamp('corner',()=>r(-15,277,30,64,3,shade('wood','h'),earth,3)+
   r(-20,320,40,17,4,shade('sash'),ink,2.4)+l('M-13 324H14',gold,3))
  const page=stamp('leaf',()=>p('M0 0Q-70-9-108-1L-130 54Q-50 42 0 54Z',shade('paper'),chest,2.4)+
   l('M-92 2Q-65 0-26 3M-112 46Q-69 40-16 47','#cca26c',1.8))
  return e(319,338,198,14,'#77311d4c')+g(188,0,corner)+g(451,0,corner)+
   r(165,278,310,38,4,shade('sash'),ink,2.9)+r(184,288,274,18,3,shade('wood'),gold,2.1)+
   p('M190 216H450L486 278V289H154V278Z',shade('wood'),earth,3)+
   p('M190 216H450L486 278H154Z',shade('floor'),earth,2.4)+
   l('M160 281H479','#ffca6d',2.6)+
   g(320,226,page+mirror(0,page))+l('M320 229V277','#bf844d',2)+
   g(320,325,bundle('red'),.79)
 }
 function record(right){
  const drawing=stamp('portrait',()=>p('M-10-10Q-21-26-4-26Q7-26 9-12',ink,ink,1.8)+
   e(0,0,17,17,shade('skin'),earth,2)+p('M-17-1Q-15-19 0-18Q15-18 17-2Z',ink)+
   e(-7,2,2,2,ink)+e(7,2,2,2,ink)+l('M-4 9Q1 12 5 8',line,1.6))
  const portrait=drawing+p('M-17-6Q0-15 17-6L17 0Q0-7-17 0Z',right?red:cream,earth,1.5)+(right?p('M-9 6Q0 2 10 6Q7 9 0 7Q-5 9-9 6M-5 15Q0 20 6 15L2 21H-1Z',ink):'')
  const point=right?342:225,beat=right?71:30
  const strokes=p('M-1-4Q9-6 30-4L46-7Q50-3 43-1Q12-2 3 1Z',navy)+
   p('M0 11Q20 10 18 8L36 10Q27 15 5 15Z',deep)
  return g(point,254,reveal(portrait,beat,beat+5))+
   g(point+27,248,track(strokes,[[0,0,0,0,0,1],[beat+5,0,0,0,0,1],[beat+12],[100]]))
 }
 function dispute(who){
  const right=who===4,signal=right?45:5
  const trouser=p('M-57 113Q-91 159-100 208H77L59 120Z',shade('buff'),earth,3.3)+
   l('M-44 163L-64 202M17 159L41 204',chest,3)
  const shoulder=g(-51,83,arm(who,'hold'),.8,68)
  const speak=track(face(who,'talk',signal),[[0,6,-4,7],[signal,0,0,3],[signal+9,9,-5,6],[signal+17,4,1,4],[signal+25],[100]])
  const posture=g(47,82,track(arm(who),[[0,0,0,-12,.68],...(right?[[12,0,0,39,.68],[39,0,0,39,.68]]:[]),[signal,0,0,-4,.69],[signal+8,0,0,-26,.7],
   [signal+18,0,0,-8,.7],[signal+30,0,1,49,.68],[100,0,1,49,.68]]))
  const call=l('M68-4L94-13M72 11H99M71 24L95 34',earth,7)+l('M68-4L94-13M72 11H99M71 24L95 34','#ffda72',3.6)
  const quiet=right?reveal(call,2,8,false)+flash(call,signal,signal+23):reveal(call,signal+15,signal+21,false)
  return g(87,165,trouser+jacket(who)+shoulder+posture+speak+quiet,.95)
 }
 function officer(){
  const view=stamp('judge',()=>face(1))
  const lean=[[0,0,0,0,-1,1],[12,-15,0,-8,-1,1],[23,-15,0,-8,-1,1],[32,-6,5,-4,-1,1],
   [43,0,7,0,-1,1],[43.01,0,7],[53,13,0,8],[65,13,0,8],[79,5,8,5],[92],[100]]
  const listen=track(view,lean)
  const base=g(320,116,coat(1)+listen,.9)
  const leftHand=g(270,174,track(arm(1,'open'),[[0,0,0,84,.6],[11,0,0,-12,.55],[26,0,0,-8,.55],
   [37,0,0,87,.55],[100,0,0,87,.55]]),'-1 1')
  return base+leftHand
 }
 function pen(){
  const stroke=[[0,281,244,4],[24,281,244,4],[30,224,255,-12],[34,249,248,-10],[42,298,249,-5],
   [48,298,239,-5],[66,293,237,-3],[71,341,254,6],[76,372,248,9],[83,412,249,11],[93,407,234,11],[100,407,234,11]]
  const pivot=[343,187]
  const points=stroke.map(([t,x,y,a])=>{
   const rad=a*Math.PI/180,dx=x+38*Math.sin(rad)-pivot[0],dy=y-38*Math.cos(rad)-pivot[1]
   return [t,0,0,f(Math.atan2(dy,dx)*180/Math.PI),f(Math.hypot(dx,dy)/92),.55]
  })
  const writing=g(0,0,brush(),.57)+g(-11,-37,grip(),.65)
  return g(...pivot,track(arm(1,'none'),points))+track(writing,stroke)
 }
 function hyeong(){
  return hall()+officer()+hearingDesk()+record(false)+record(true)+pen()+dispute(3)+mirror(640,dispute(4))
 }
 const content=({gong,yi,byeong,hyeong,ox,wheel})[id]()
 const animation=rules.length?'<style>@media (prefers-reduced-motion:no-preference){'+rules.join('')+'}</style>':''
 return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360" id="'+root('plate')+'" aria-hidden="true" focusable="false" overflow="hidden" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><defs>'+[...defs.values()].join('')+'</defs>'+animation+content+'</svg>'
}
