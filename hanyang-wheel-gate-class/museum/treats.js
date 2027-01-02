// Eight interactive picture-book scenes. The food, utensils, people and actions
// depict an imagined Hanyang activity drawing on later food traditions.
// The two documented banquets are 1423 (Gyeonghoeru) and 1434 (Geunjeongjeon).
// National Folk Museum of Korea articles 7814, 7999, 7545, 7852, 7547, 7786, 11985.
// Palette, landscape, figures and vector helpers adapted from this project's
// museum/human.js and museum/council.js. Supply a distinct uid for a second
// concurrent copy of the same scene and state.
const scenes=['siru','pound','mold','flavor','wrap','share','cup','dish']
const ink='#332937',deep='#1c3341',jade='#13655e'
const cream='#fff3cf',pale='#fbd692',gold='#ecac46',wine='#792032'
const earth='#673726',chest='#8f552d',line='#7e432e'
const palettes={
  iron:['#152237','#4e6973','#638795','#304457','#1b2135'],
  pot:['#672f24','#ae5434','#e89b55','#bf653c','#6c2f20'],
  glazed:['#fffadf','#cee5c8','#87bcad','#549587','#29635e'],
  rim:['#103f47','#31756e','#87c2af','#4d9486','#134b50'],
  water:['#65d1d5','#53bbcf','#307e9d','#236b87'],
  steam:['#fffad8','#ecffff','#ccf6ef'],
  cake:['#ffffef','#fff9de','#ffeac1','#ebbd89'],
  green:['#d8ed8e','#aacf72','#76b35b','#499454','#317149'],
  pink:['#fff1d4','#ffb897','#e76d5b','#ba3d41'],
  herb:['#235842','#3c874c','#6baf5b','#add56e'],
  timber:['#773821','#b65e2c','#edaf59','#df9244','#9f4d25','#6f3323'],
  maple:['#ffd986','#e6ab5d','#d0924d','#bb7338'],
  bruise:['#572f27','#9e512c','#cb7e3e'],
  robe:['#fff7cc','#fcb067','#e05b38','#932132'],
  plum:['#9f4155','#7c2648','#4c2038'],
  lagoon:['#85d8c2','#46ada5','#31867f','#1a615d'],
 sky:['#62bdd4','#a4ddde','#f2ecbd','#ffe5ab'],
 far:['#67ada2','#b5d0a8'],near:['#297c79','#6da581'],
 pond:['#268788','#57b5aa','#bee2b6'],tile:['#498386','#315863','#1c384e'],
 gold:['#fff0a2','#edac4a','#b86c29'],floor:['#e9b675','#f4cd8d','#eeac67'],
 column:['#812236','#c34a31','#df633d','#9e3023','#712027'],
 skin:['#fff3c8','#ffdaa9','#f8bc88','#df8d61'],ear:['#ffdfad','#f19066'],
 blush:['#ef785f','#fa977e','#ffc397'],hair:['#342734','#4d3841','#241e2b'],hat:['#49506a','#2b2c44','#1e1c31'],
 eye:['#241c2a','#2a1c25','#905132'],
 jade:['#85d7bc','#35ac95','#187768','#12504f'],
 red:['#ff9062','#ec5541','#bf3032','#821f31'],
 china:['#708f80','#a4c4a9','#fff2ce','#b8d2b2','#588b84'],
 wood:['#df9d4e','#bc6634','#853821'],
 mouth:['#511e2c','#c34442'],
 grain:['#fffbe5','#ffedc1','#ecc78b']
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

export function treats(id,on=false,uid='treats'){
 if(typeof id!=='string'||!scenes.includes(id))return ''
 // Prefix CSS animation names and all local paint references per scene, state and caller.
 const safe=Array.from(String(uid),c=>/[a-z0-9-]/i.test(c)?c:'_'+c.codePointAt(0).toString(16)+'_').join('')
 const prefix='t'+scenes.indexOf(id)+(+!!on)+'_'+safe+'_',names=new Map()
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
 function crop(key,shape,body){
  defs.set(key,'<clipPath id="'+root(key)+'">'+shape+'</clipPath>')
  return '<g clip-path="'+paint(key)+'">'+body+'</g>'
 }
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
 function boards(top=0){
  const plank=pattern('grainWood',251,57,r(0,0,251,57,0,shade('floor'))+
   l('M0 1H251M4 20Q42 13 114 20T245 15M38 38Q101 29 121 37T214 33M52 28H181M114 44L184 43M10 48H66','#bd7243',1.4)+
   l('M0 3H251M41 40Q102 31 121 39T214 35M195 48H226','#ffe2a0',2))
  return r(0,top,640,360-top,0,plank)
 }
 const highlight=(d,w=3)=>l(d,'#fff9d3',w)
 const skinFill=()=>shade('skin','d')
 function handLight(key,y0,y1){
  if(!defs.has(key))defs.set(key,'<linearGradient id="'+root(key)+'" gradientUnits="userSpaceOnUse" x1="0" y1="'+y0+'" x2="21" y2="'+y1+'"><stop stop-color="#fff0c7"/><stop offset=".55" stop-color="#ffc594"/><stop offset="1" stop-color="#e98e63"/></linearGradient>')
  return paint(key)
 }
 const shadow=(x,y,a,b,opacity=.34)=>fade(opacity,e(x,y,a,b,'#692c22'))
 function cross(v,times){
  return track(v,times.map(([t,o])=>[t,0,0,0,1,1,o]))
 }
 function pulse(v,a,b){
  return cross(v,[[0,0],[a,0],[a+(b-a)*.25,1],[a+(b-a)*.65,1],[b,0],[100,0]])
 }
 function gleam(x,y,z=1){
  return stamp('gleam',()=>p('M0-14Q1-1 11 0Q1 1 0 14Q-1 1-11 0Q-1-1 0-14','#fff8b0','#e7a146',1.25),x,y,z)
 }
 function jar(x,y,z=1){
  return stamp('jar',()=>
   e(0,4,72,11,'#5c302551')+
   p('M-44-91Q-43-82-57-70C-77-48-64-27-52-4Q0 9 53-4C89-71 53-68 44-91Z',shade('pot','h'),earth,3)+
   e(0,-92,57,14,shade('wood'),earth,3)+
   p('M-54-92Q-52-111-27-114Q0-119 27-114Q56-111 54-92Q0-79-54-92Z',shade('pot','h'),earth,3)+
   e(0,-114,26,5,'#fdb46d',earth)+
   l('M-62-61Q-26-51 0-54T62-61M-64-48Q0-34 65-48M-51-12Q0 0 51-12',earth,3)+
   highlight('M-44-66Q-51-59-49-43M-48-38L-46-32M-39-102L-31-105',4),x,y,z)
 }
 function kitchen(){
  const lattice=pattern('lattice',36,36,r(0,0,36,36,0,'#ffe2a3')+l('M0 1H36M1 0V36M9 0V9H0M36 9H27V0M0 27H9V36M27 36V27H36','#864532',3))
  const side=r(0,0,66,163,0,lattice)+r(41,0,35,174,0,shade('wood','h'),earth,3)+l('M48 0V159',pale,2.8)
  return mountains(true)+roof(128,130,.92)+tree(528,103,.81)+
   side+mirror(640,side)+r(-7,147,655,22,1,shade('wood'),earth,3)+l('M0 151H640',gold,3)+
   boards(171)+jar(30,236,.8)+jar(593,231,.7)
 }
 function steamPuff(x,y,z,delay){
  const trace=stamp('wisp',()=>p('M-6 0Q-24-13-8-34Q2-48-8-63Q-27-83-7-101Q-10-89 2-79C32-54-5-42 3-20Q7-8-6 0Z',shade('steam'))+
    p('M9-9Q4-21 16-35T21-55Q37-38 25-31T9-9Z','#fffde5'))
  return track(trace,[[0,x,y,0,z,.1,0],[delay,x,y,0,z,.1,0],[delay+19,x+4,y,0,z,z*.84,.93],
    [delay+31,x-6,y,0,z,z,.77],[delay+43,x+2,y,0,z,z*.84,.85],[100,x,y,0,z,z,.9]])
 }
 // In section the perforated base is visible behind a thin steaming cloth.
 function siru(){
  const stove=p('M-16 295Q-14 279 9 272L140 241H510L633 273Q656 280 654 300V368H-17Z',shade('maple'),earth,3)+
   p('M-8 307Q233 322 648 307V363H-8Z','#c77340',earth,3)+
   l('M0 313Q322 328 640 313M20 295L94 276M614 295L556 280','#ffd787',4)+
   l('M83 316L74 360M539 315L554 360M0 346Q324 357 641 346','#8e4228',3)+
   r(171,307,298,81,43,shade('bruise'),earth,3)+
   p('M192 361Q197 326 240 326H402Q443 327 449 361','#452938')+
   reveal(p('M227 362Q227 340 260 344Q278 348 288 337Q308 344 330 341T379 341Q423 345 418 363Z','#e66835')+
    l('M245 354L262 353M281 350L301 351M321 353H352M368 350L394 354','#ffcd6b',5),3,18)
  const body=p('M95 193Q94 291 179 309Q313 340 461 309Q546 291 545 193Z',shade('iron','h'),deep,4)+
   r(49,182,542,25,12,shade('iron'),deep,4)+
   l('M61 188H579M111 215Q117 258 154 274M487 282Q521 258 522 232','#9abcc1',4)
  const cavity='M160 195H480V236Q479 286 434 294Q320 317 206 294Q161 286 160 236Z'
  const swell=p('M154 257Q184 246 212 254T269 255Q291 248 322 254T390 254T452 254L490 253V320H154Z',shade('water'),'#d1fff2',3)+
   l('M175 270Q193 275 222 267M325 291L353 290M411 271Q429 274 470 268M232 280Q250 283 276 278','#b5f1ed',2.5)
  const foam=rep(8,i=>stamp('bubble',()=>e(0,0,6,6,'#9aebef','#edfef3',2)+e(-1,-2,2,2,'#fff'),191+i*36,270+(i*13)%21,[.7,1.35,1][i%3]))
  const bubbles=rep(3,i=>track(g(201+i*114,252,
    e(-18,2,7,7,'#d7fff4')+e(11,5,4,4,'#aff9f7')+e(32,-2,6,6,'#e4fff9')),
   [[0,0,8,0,1,1,0],[5+i*4,0,5,0,1,1,0],[18+i*4,0,-1,0,1,1,1],[30+i*4,0,-17,0,1,1,0],
    [33+i*4,0,4,0,1,1,0],[47+i*4,0,-3,0,1,1,1],[63+i*4,0,-17,0,1,1,0],
    [68+i*4,0,5,0,1,1,0],[82+i*4,0,-9,0,1,1,1],[100,0,-1,0,1,1,.95]]))
  const water=crop('potInside',p(cavity,cream),swell+reveal(foam,7,25)+bubbles)
  const pot=body+p(cavity,'#243647','#7a8f90',4)+water
  const handle=p('M138 102C46 78 59 152 147 136', 'none',earth,24)+
   l('M138 102C46 78 59 152 147 136','#cc7744',16)+l('M112 96C66 88 68 136 122 135','#ffbb68',4)
  const wall=p('M119 86Q126 146 161 190H479Q515 145 521 86Z',shade('pot','h'),earth,4)+
   e(320,86,201,42,shade('wood'),earth,10)+e(320,83,203,41,'#954629','#f3ae62',6)+
   p('M137 89Q319 16 503 89L468 177H172Z',shade('bruise'))+
   l('M130 115Q142 143 160 153M510 115Q498 143 480 153','#ffc676',5)+
   l('M133 141L159 164M507 141L481 164',earth,3)
  const base=p('M159 162Q318 171 481 162L481 188Q323 203 159 188Z','#e79a5a',earth,3.5)+
   rep(5,i=>e(200+i*60,179-Math.abs(i-2),14.5,7.5,deep,'#884229',2))+
   l('M172 186Q315 199 467 186','#ffd389',2)
  const damp=p('M154 128Q157 116 179 122Q198 100 219 112Q226 95 263 98Q275 84 294 95Q319 78 335 87Q361 79 377 96Q396 89 410 104Q442 99 447 115Q478 108 488 128L477 160Q323 177 168 160Z',shade('grain'),'#a35837',2.6)+
   rep(6,i=>stamp('crumb',()=>l('M1 16L4 12L11 13M14 0L19-2M23 17L27 14L33 14M13 16H16','#c98f56',2.5)+
    l('M12 7L14 5M28 8L32 6M3-2L6-3','#fffdea',4),186+i*47,135-(2.5-Math.abs(2.5-i))*9))+
   l('M209 151Q223 144 233 149M271 138L287 137M349 145L358 143M414 152L427 149','#deb36d',3)+
   rep(3,i=>stamp('damp',()=>e(0,0,6,4,'#b6e5d4','#97bbb1',1.3)+e(-1,-1,2.8,1.2,'#fff'),225+i*84,[130,111,126][i],[.9,1.24,1][i]))
  const cooked=p('M154 118Q162 94 191 97Q202 72 252 77Q278 58 324 66Q372 58 395 78Q435 73 453 98Q476 92 486 118L475 160Q320 174 165 160Z',shade('cake','c'),'#9e5732',2.8)+
   highlight('M194 114Q201 96 229 95M254 89Q269 79 297 80M367 83Q392 87 396 93',6)+
   l('M169 148Q322 165 473 148','#efc586',4)+
   l('M210 136L213 133M335 99L338 97M395 130L397 130M362 142L365 141M442 122L445 120','#dcb884',3)
  const lining=l('M143 116Q153 137 166 159Q319 178 474 159L497 116',earth,9)+
   l('M143 116Q153 137 166 159Q319 178 474 159L497 116','#fff6c4',6)+
   l('M169 158Q319 177 471 158','#cc9762',2)
  const heat=[200,260,320,380,440].map((x,i)=>{
   const shift=Math.abs(i-2)*4
   const wisp=stamp('thread',()=>p('M-5 3Q-17-8-7-21T-4-47Q-15-62-3-72Q-4-64 4-54Q20-38 5-19Q-2-8 5 1Z','#f4fff5'))
   return track(wisp,[[0,x,248,0,1,.04,0],[12+shift,x,248,0,1,.04,0],[32+shift,x,248,0,1,1,.96],
     [57+shift,x+2,248,0,.95,.94,.8],[79+shift,x-1,248,0,1,1,.96],[100,x,248,0,1,1,.91]])
  }).join('')
  const through=rep(3,i=>{
   const y=181-i%2
   return track(stamp('through',()=>l('M0 0Q-11-19 1-36T0-79','#d1a670',7)+l('M0 0Q-11-19 1-36T0-79','#fffdf3',5)),
    [[0,260+i*60,y,0,1,0,0],[32+i*2,260+i*60,y,0,1,.01,0],[54+i*2,260+i*60,y,0,1,1,.89],
     [73,260+i*60,y-16,0,1,1,.44],[87,260+i*60,y-27,0,1,1,0],[100,260+i*60,y-27,0,1,1,0]])
  })
  const steam=steamPuff(244,96,.79,53)+steamPuff(318,74,.64,47)+steamPuff(389,98,.82,55)
  return kitchen()+stove+pot+handle+mirror(640,handle)+wall+base+
   reveal(damp,69,74,false)+reveal(cooked,50,68)+lining+heat+through+steam
 }
 function courtyard(){
  const tile=pattern('wallTiles',19,19,l('M1 0V9Q10 18 19 9V0','#a1bfad',2))
  return mountains()+roof(120,121,.96)+roof(572,139,.86)+tree(18,129,.84,true)+
   tree(556,124,.8)+r(0,159,640,37,0,'#efbf79',chest)+
   r(0,148,640,21,2,shade('tile'),deep,3)+r(0,150,640,19,0,tile)+
   r(0,190,640,170,0,'#f7d69a')+
   p('M0 232L115 200L99 222L197 194L130 263L20 330L0 320M644 219L562 205Q582 223 547 230L636 329Z','#daa464')+
   l('M16 272Q98 249 160 208M572 333L606 336M0 352L78 343M497 205L591 238','#c78850',2)
 }
 function anban(){
  const foot=stamp('foot',()=>
   p('M-26-25L-27 8Q-24 13-6 16L22 13Q32 11 30 2L29-28Z',shade('timber','h'),earth,3)+
   l('M-3-17L-5 11M17-13V-1',chest))
  const top='M31 271L106 190Q111 185 121 185H511Q524 185 532 191L606 269Q614 282 594 284L47 285Q25 284 31 271Z'
  return shadow(328,318,284,29,.3)+g(104,333,foot)+g(540,333,foot)+
   p('M30 274L111 200L531 201L608 275L606 309Q603 317 592 318L46 319Q30 318 30 310Z',shade('wood'),earth,3.8)+
   l('M55 293C134 304 190 286 256 296S435 287 591 294M70 308L187 300M295 304Q346 298 387 306L461 306M519 308L583 305',chest,2)+
   e(460,299,24,7,'#bb6732',earth)+e(451,299,7,3,chest)+
   p(top,shade('maple'),earth,3.5)+
   l('M53 261L109 201L182 195L126 215L90 244Q74 264 71 267M562 262Q498 245 461 217Q451 206 370 199L511 195L585 267M199 264Q283 276 429 262M93 269L181 198M501 202Q527 231 543 254','#b56d39',2)+
   highlight('M41 275L589 274M111 192L219 191M394 191L508 192',3)+
   e(277,230,167,36,'#ffe093',chest,2.5)+e(277,231,160,32,shade('bruise'))+
   p('M127 236Q152 206 276 205Q382 205 424 231Q389 259 277 261Q158 261 127 236Z','#d98a46')+
   l('M448 236L488 233M477 239L504 233M73 266L95 254','#fdd485',3)
 }
 function sleeve(color='jade'){
  const c=color==='jade'?jade:wine
  return p('M7-47Q135-94 247-165L482-186V47Q276 55 140 39L10 45Z',shade(color,'d'),ink,3.2)+
   p('M17 14Q169 30 334-35Q291 25 162 36Q44 33 19 43Z',c)+
   l('M49-40Q108-59 132-75M65 25Q127 35 193 18',c,3)+
   p('M-4-42L28-54Q59-17 38 45L-1 46Z',c,ink,2.5)+
   l('M10-45Q39-13 23 42M21-49Q48-18 31 42',pale,3)+
   e(0,0,24,46,cream,deep,3,-8)+e(0,0,17,37,earth,ink,2,-8)
 }
 function mallet(){
  const handle=p('M-88-15Q-105 1-86 14L340 16Q362-1 340-16Z',shade('maple'),earth,3)+
   e(340,0,7,16,chest,earth)+l('M-87-7L336-9','#ffe091',4)+
   l('M-81 6Q36-2 122 5T294 6L332 3M-66 10L102 9','#a35c2c',2)
  const log=p('M-62-48Q-69-3-60 45C-58 68 60 71 62 42L63-48Z',shade('timber','h'),earth,3.6)+
   l('M-52-38Q-58 1-47 43M-38-18Q-41 24-32 34M-23-17C-39 8-13 11-26 46M5-16Q-3 14 0 28M33-11Q26 19 35 34M55-40Q46-6 54 46','#934322',2.5)+
   l('M-41-34Q-47 1-40 21M-8-27Q-16 17-11 44M22-19Q13-3 21 9','#ffca75',3.1)+
   p('M-59 31Q-6 60 61 33L60 44Q54 64-3 64Q-53 63-59 44Z','#a34c25',earth,2.5)+
   l('M-52 40Q0 61 55 41','#f0a054',3)+
   e(-1,-46,62,19,shade('maple'),earth,3.6)+
   l('M-53-48C-43-60 44-62 50-48C56-31-46-29-41-46C-38-55 35-55 30-45C24-36-28-39-21-46Q-17-51 14-45M-36-31L-27-34L-38-37M31-39L54-36','#a65a2d',2.4)+
   highlight('M-54-53Q-20-68 34-58',2.5)+
   e(49,-1,15,23,earth,ink,2.2,-6)
  const front=p('M49-16Q33-4 51 16L88 15L90-15Z',shade('maple'))+
   l('M49-15L97-15M50 15L99 15',earth,3.1)+l('M49-9L97-9','#ffe091',3)+
   l('M56 6L94 6','#ac642c',2)
  function palm(back){
   return stamp(back?'farPalm':'nearPalm',()=>
    p('M-22 20Q-44 11-27-15L-5-26Q12-31 27-43Q47-59 72-63C92-61 104-32 98-14Q70 2 45 13Q29 31 3 34Q-17 33-22 20Z',skinFill(),line,3)+
    l('M25-28Q42-28 52-20','#d79064',2.3))
  }
  function fingers(back){
   return g(0,0,p('M-34-4Q-38-20-20-22Q-11-29 0-25Q11-28 20-21Q37-19 35-7L32 9Q29 19 17 16Q11 26 0 22Q-13 28-20 19Q-34 22-35 7Z',shade('skin'),line,3)+
    l('M-20-22Q-24-5-20 18M-1-24Q-5 2 0 21M19-20Q15 0 17 15','#ad5e40',2.35)+
    highlight('M-28-9V-4M-12-14V-9M7-12V-7M26-11V-8',2.5)+
    p(back?'M-22 3Q-19-9-8-8C5-6 3 0 17 4Q43 13 41 0Q50 23 29 26C11 30-22 20-22 3Z':'M-19-6C-34 1-22 16-10 20L9 29C27 37 45 19 40 7C29 10 23 8 15 2Q-2-13-19-6Z',skinFill(),line,2.6)+
    p(back?'M-15 3Q-12-6-2 0L-6 9Q-14 7-15 3Z':'M-17 2Q-13-4-6-1L-2 4L-8 12Q-18 9-17 2Z','#fff1d5','#c98668',1.6))
  }
  return g(220,-49,sleeve(),.91,-10)+g(121,0,palm(true))+
   g(321,-37,sleeve(),1.1,7)+g(226,0,palm(false))+
   handle+log+front+g(121,0,fingers(true))+g(226,0,fingers(false))
 }
 function pound(){
  defs.set('dough','<linearGradient id="'+root('dough')+'" gradientUnits="userSpaceOnUse" x1="0" y1="-80" x2="0" y2="8"><stop stop-color="#fffde8"/><stop offset=".53" stop-color="#fff3cd"/><stop offset="1" stop-color="#f5d09f"/></linearGradient>')
  const edge='M-118-29Q-108-48-84-48Q-77-62-55-61Q-42-80-16-75Q1-90 22-74Q56-77 62-58Q84-63 89-42Q109-43 119-32'
  const crest=track(p(edge+'Q13-5-118-29Z',paint('dough'))+l(edge,'#9e582d',3),
   [[0],[13],[21,0,-5,0,1,.88],[44,0,-5,0,1,.88],[46,0,-5,0,1,.88],
    [51,0,-10,0,1,.59,0],[100,0,-10,0,1,.59,0]])
  const crumbs=l('M-83-44L-68-48Q-65-42-54-46M-25-63Q-6-55 1-64M1-23L20-27M18-44Q41-54 44-40M45-27L62-29M-33-27Q-36-41-25-43','#ddb073',4)+
   highlight('M-59-53L-49-57M-18-69L-10-66M28-56L33-58M-44-28L-38-31M25-15L33-16',5)
  const sheen=highlight('M-90-33Q-65-46-35-45M-24-48L-12-48M64-41L72-39',5.5)+
   l('M45-13Q93-15 105-26','#edc68b',4)
  const solid=p('M-120-20Q-123-48-62-52Q-34-66 15-60Q60-61 99-46Q132-35 117-19C93 6-78 13-117-13Z',paint('dough'),'#9c5731',3.1)
  const mass=solid+crest+reveal(crumbs,37,65,false)+reveal(sheen,56,82)
  // Three impacts follow the existing workshop. The board and the base of
  // the dough remain level while the volume spreads outward under the head.
  const dough=track(mass,
   [[0,272,253,0,.9,1],[13,272,253,0,.9,1],[21,272,253,0,1.14,.46],[26,272,253,0,1.03,.85],
    [35,272,253,0,1.01,.96],[44,272,253,0,1.03,.88],[51,272,253,0,1.16,.54],
    [56,272,253,0,1.05,.83],[66,272,253,0,1,.99],[74,272,253],[81,272,253,0,1.2,.52],
    [87,272,253,0,1.03,.94],[94,272,253,0,.98,1.04],[100,272,253]])
  const rays=l('M182 173L154 152M157 191L136 186M168 164L150 132M359 176L376 157M378 190L411 176M344 166L355 142','#b95225',6)+
   l('M180 171L153 149M155 189L135 184M166 162L148 130M357 174L374 155M376 188L409 174M342 164L353 140','#fffbb4',3.5)
  const tool=track(mallet(),[[0,256,96,9],[7,248,80,13],[13,266,108,4],[21,272,154],[26,268,110,5],
   [36,247,83,14],[44,267,119,4],[51,272,158],[56,264,118,5],[66,243,82,14],
   [74,267,126,4],[81,272,160],[87,269,111,5],[95,250,85,12],[100,254,99,9]])
  const contact=cross(rays,[[0,0],[16,0],[21,1],[26,0],[46,0],[51,1],[56,0],[76,0],[81,1],[86,0],[100,0]])
  return courtyard()+anban()+shadow(273,244,128,21,.23)+dough+contact+tool
 }
 function leaf(x,y,z,a=0){
  return stamp('leaf',()=>
   p('M0 0Q-42-40 0-87Q37-46 0 0Z',shade('herb','d'),'#284f3e',2)+
   p('M0-1Q10-46 0-86Q37-47 0-1Z','#1e6846a0')+
   l('M0 2Q6-39 0-74M1-18L-9-35M3-26L13-47M2-42L-9-58','#c1d676',2.2),x,y,z,a)
 }
 function silk(color='plum'){
  const stitch=pattern('silk',64,56,
   l('M32 8L55 28L32 48L9 28ZM0-8L9 0L0 8M64-8L55 0L64 8M0 48L9 56M64 48L55 56','#ffd789',1.7)+
   flower(32,28,.66))
  return g(145,0,r(-226,-41,240,516,2,shade(color,'d'),earth,3)+fade(.36,r(-221,-39,226,514,2,stitch))+
   l('M-5-24V500M-16-24V500',pale,3),1,13)
 }
 function board(){
  const planks=pattern('grain',338,60,r(0,0,338,60,0,'#edb970')+
   l('M0 2H338M41 21Q103 7 143 25T245 24L289 16M77 51Q172 23 229 40L301 31M7 11H89M2 42L31 44','#cd8246',1.8)+
   l('M0 5H338M17 54L81 46M226 14Q253 14 300 6','#ffe0a0',2))
  return shadow(318,282,276,63)+
   p('M41 159V202C47 386 594 386 599 202V159Z',shade('timber','h'),earth,3)+
   p('M46 218C96 362 543 362 594 218Q588 260 538 283C430 347 150 347 69 253Z','#a74c27')+
   e(320,159,279,156,planks,earth,3.4)+e(320,159,266,146,'none','#ffdf96',5)+
   e(320,159,255,138,'none','#b46734',2)+
   l('M136 270Q189 295 237 301M62 139Q73 106 108 83M412 297Q498 276 532 246','#fff1a5',3)
 }
 function wheel(carved){
  // Eight diameters match the workshop's sixteen radial spokes.
  // Reverse highlights and shadows for the recessed tool and raised cake.
  const color=carved?'#104f54':'#a95f2b',light=carved?'#efffc8':'#fffed9'
  const mark=carved?'#377e70':'#f5c97f',dir=carved?-1:1
  const bars=rep(8,i=>{
   const u=f(79*Math.cos(i*Math.PI/8)),v=f(79*Math.sin(i*Math.PI/8))
   return 'M'+u+' '+v+'L'+(-u)+' '+(-v)
  })
  function relief(c,width){
   return l(bars,c,width)+e(0,0,79,79,'none',c,width)+e(0,0,21,21,c,c,width*.72)
  }
  return e(0,0,95,95,'none',color,4)+e(0,-1.8*dir,93,93,'none',light,2.7)+
   g(-1.4*dir,-3.6*dir,relief(light,10.6))+g(1.2*dir,3*dir,relief(color,11))+
   relief(mark,6.5)+e(0,0,19,19,'none',color,3.2)+e(0,0,11,11,light,color,3.5)+
   e(0,dir*1.5,8,8,mark)
 }
 function whiteRound(){
  return p('M-126-2V24C-125 108 125 108 126 24V-2Z',shade('grain'),earth,3)+
   l('M-109 42C-93 68-32 75 17 73M62 66Q94 61 106 47','#fffce1',4.6)+
   e(0,0,126,66,shade('cake','c'),chest,3)+
   l('M-113-5Q-107-37-47-49M-32-52Q-22-55-8-55','#ffffec',5)
 }
 function pressGrip(){
  const forearm=g(135,-60,sleeve(),1.1,-8)
  const fingers=p('M-55-30Q-64-60-35-73Q-19-89 6-83Q27-90 46-80Q81-82 120-89Q149-84 149-43L136-30L99-29Q70-8 26-9Q-22-4-55-30Z',skinFill(),line,3)+
   p('M-33-54Q-51-52-55-34Q-61-20-44-13Q-33-7-24-19L-11-39Z',shade('skin'),line,2.6)+
   l('M48-78Q60-75 71-63M7-82Q18-81 25-69M-29-72Q-16-72-13-62','#c98155',2.5)+
   highlight('M-26-73L-13-77M68-74L76-74',3)
  const knob=p('M-47-27Q-25-44-28-54Q-33-60-31-64Q0-72 31-64Q35-61 28-54Q25-42 47-27Q10 0-47-27Z',shade('rim','h'),deep,3)+
   e(0,-61,32,9,shade('glazed'),deep,2)+l('M-19-33Q-8-50-13-55','#dcf2ce',4)
  const thumb=p('M97-44C85-55 58-65 32-63Q17-68-6-66Q-28-64-27-49C-26-37-14-33 3-34L21-30Q61-10 83-31L111-32',skinFill(),line,2.6)+
   p('M-16-59Q-8-64 2-60L2-47Q-13-40-19-48Q-22-53-16-59Z','#fff0d0','#c7825e',1.6)+
   l('M16-55Q18-48 16-44M48-50Q55-51 66-45','#cf8051',2)
  return forearm+fingers+knob+thumb
 }
 function cakeStamp(){
  const shell=p('M-118-32Q-113-62 0-65Q116-64 118-32V1Q108 47 0 50Q-106 50-118 1Z',shade('rim','h'),deep,3.5)+
   l('M-114-15C-81 30 75 31 114-15','#dcefb6',5)+
   rep(7,i=>flower(-91+30*i,15-((i-3)**2)*1.8,.65))
  const top=e(0,-39,118,41,shade('glazed','c'),deep,3)+
   e(0,-39,106,33,'none','#307e78',3)+
   e(0,-39,96,27,'none','#f9ffd5',4)+
   e(0,-39,58,19,shade('rim','h'),deep,2.4)
  const face=e(0,0,118,56,shade('glazed'),deep,3.5)+
   e(0,0,110,51,'none','#fcffcd',3)+g(0,0,wheel(true),'1.04 .5')
  // First turn the underside away. The top only becomes visible after the edge-on view.
  const turn=track(face,[[0,0,0],[19,0,0],[30,0,21,0,1,.08],[31,0,22,0,1,.018,0],
    [66,0,22,0,1,.018,0],[67,0,21,0,1,.08],[82,0,0],[100,0,0]])
  const upper=track(top,[[0,0,-21,0,1,.015,0],[31,0,-21,0,1,.015,0],[32,0,-18,0,1,.1],[42,0,0],
    [54,0,0],[65,0,-18,0,1,.1],[66,0,-21,0,1,.015,0],[100,0,-21,0,1,.015,0]])
  const body=track(shell,[[0,0,0],[19,0,0],[31,0,0,0,1,.55],[42,0,0],[54,0,0],
    [66,0,0,0,1,.55],[82,0,0],[100,0,0]])
  const hand=track(pressGrip(),[[0,0,1],[19,0,1],[31,0,6],[42,0,-14],[54,0,-14],
    [66,0,6],[82,0,1],[100,0,1]])
  return body+upper+hand+turn
 }
 function mold(){
  const cake=track(whiteRound()+reveal(g(0,0,wheel(false),'1.10 .59'),47,50),
   [[0,273,237,0,.85,.91],[40,273,237,0,.85,.91],[48,273,245,0,1.025,.92],
    [55,273,245,0,1.025,.92],[66,273,237],[100,273,237]])
  const stampTrack=track(cakeStamp(),
   [[0,371,117,-5],[15,355,111,-5],[32,284,135,-1],[40,273,190],[48,273,228],[55,273,228],
    [65,276,148],[77,354,116,-5],[90,388,109,-6],[100,381,117,-5]])
  return boards()+silk()+g(7,37,board(),'.97 .93')+
   g(80,324,leaf(0,0,1.02,-37)+leaf(0,0,1.18,-4)+leaf(0,0,.7,43)+flower(0,0,1.6))+
   leaf(586,345,1.26,-52)+leaf(587,344,1.06,-9)+leaf(582,349,.7,29)+
   shadow(273,265,124,51)+cake+stampTrack+
   pulse(gleam(114,212,1.45)+gleam(435,227,1.31)+gleam(409,251,.68),70,99)
 }
 // Curved, lobed mugwort leaves identify the ingredient. Chopped boiled
 // greens in the small bowl and the fingers are what go into the dough.
 function mugwort(x,y,z=1,a=0){
  return stamp('mugwort',()=>
   p('M-1 1Q-12-3-23-16L-17-17L-32-34Q-26-38-13-28L-5-28Q-25-43-25-54L-17-50L-19-65Q-6-63-4-54Q-14-74 0-95Q14-72 6-55Q13-70 26-69Q25-59 20-53L26-56Q23-39 7-32Q17-31 30-43Q35-28 19-23L31-26Q26-10 4-3Z',shade('herb','d'),'#225846',2.8)+
   p('M0-2Q5-39-1-88Q7-66 3-35Q8-45 20-55Q9-39 3-26Q9-29 22-32Q6-17 5-6Z','#6dac53')+
   l('M0 19Q3-24-1-79M1-13L-21-29M1-20L21-34M1-35L-14-52M1-41L17-58','#d6e48d',2.4),x,y,z,a)
 }
 function mash(x,y,z=1){
  return stamp('mash',()=>p('M-37 4Q-49-5-32-14Q-34-29-20-23Q-7-36 4-26Q15-31 21-22Q42-27 39-13Q51-3 35 5Q24 8 14 5Q-3 14-15 5Q-34 11-37 4Z',shade('herb','h'),'#215946',2.2)+
   l('M-27-9Q-20-16-11-12L-5-17M-7-5L3-8M10-16L18-12L24-17M22-6L28-8','#94bd64',4)+
   l('M-20-19L-14-22M7-22L12-21M29-13L34-16','#d5e792',2.6),x,y,z)
 }
 function herbCup(){
  return e(0,45,71,14,'#5c351e60')+
   p('M-74-6Q-71 39-39 42L-31 50Q-4 60 30 50L34 45Q65 40 74-6Z',shade('glazed','h'),deep,3)+
   e(0,-6,74,27,shade('rim'),deep,3)+e(0,-5,70,23,'none','#ffefb1',2)+
   mash(0,-20,1.17)+mash(-25,-9,.91)+mash(28,-9,.88)+mash(0,5,1.12)+
   p('M-73-4Q-26 36 73-8Q68 13 57 18Q-3 45-62 17Z',shade('glazed'),'#416f60',2)+
   l('M-59 19Q0 47 62 14M-31 48Q-2 54 29 47','#215851',2.75)+flower(-2,32,1.18)
 }
 function pinch(){
  const warm=handLight('palmLight',-66,27)
  const hand=p('M17-35C33-62 67-67 99-56Q120-55 140-64L174-73Q207-75 199-22Q198-2 165-4L143-3C108 1 96 19 71 20Q49 36 29 20Q12 27 4 11Q-7 0 4-13Z',warm,line,3)+
   p('M7-20Q-18-15-17-3Q-18 10-4 13Q9 18 18 8Q32 22 45 10L55-18',shade('skin'),line,2.5)+
   l('M0-14L15-7L18 8M24-57Q42-50 48-34M65-15Q45-20 35-8M47 11Q53 2 48-6M70 20L78 5M121-35Q134-39 150-37','#c87a50',2.3)
  const thumb=p('M97-10Q71 3 58-9C47-16 39-18 22-13Q8-8-2-5C-17-2-34-16-24-30Q-19-37-5-41Q5-50 18-51C35-62 49-62 60-58',warm,line,2.8)+
   p('M-17-24Q-11-34 2-31Q12-23 6-16Q-18-6-17-24Z','#fff4d6','#c98056',1.9)+
   l('M18-27L21-19M23-29L26-22','#bb694b',2)+
   highlight('M37-51Q45-54 55-53',3)
  return [g(181,-39,sleeve(),1.15,-5)+hand,thumb]
 }
 function herbDough(){
  const base='M-137-36Q-128-75-65-73Q-5-96 67-77Q109-71 133-42C159-12 95 6 33 6Q-75 9-110-9Q-149-17-137-36Z'
  const gloss=highlight('M-120-40Q-110-57-76-60M-59-65L-49-69M18-72Q60-76 90-57',5)
  const white=p(base,shade('cake','c'),earth,3.2)+gloss+
   l('M-43-16Q37 2 92-24M39-67Q86-51 77-41','#e6c18a',3.8)
  const mixed=p(base,shade('green','c'),'#335f3e',3.4)+fade(.76,gloss)+
   l('M-97-28Q-63-4 13-8Q73-8 110-34M60-55Q82-54 97-39','#55924a',3.6)+
   l('M-71-45L-62-47M-34-24L-31-28M-7-63L1-61M16-30L19-34M47-53L54-50M75-29L80-29M49-17L53-17M-93-33L-90-35','#427a47',3.4)+
   l('M-65-39L-61-39M-21-32L-16-35M29-63L34-60M43-23L50-25M91-42L95-40','#dfef9e',2.4)
  const blend=p('M-132-40Q-90-41-73-54C-37-75-26-52 13-67Q64-85 103-53C68-53 34-23-30-38Q-52-42-78-33Q-104-26-132-40Z',shade('green','d'))+
   l('M-95-25Q-61-42-11-25Q49-6 102-49M-42-61L-30-65','#64974a',4)+mash(-13,-40,.77)+mash(36,-45,.5)
  const fold=p('M-111-42Q-95-113-10-76Q13-73 38-56C0-53 5-33-29-27Q-68-23-111-42Z',shade('cake','d'),'#b38a4e',2.6)+
   l('M-85-47Q-70-76-21-59M-63-32L-50-36M-30-39L-20-44','#84ac56',6)
  return reveal(white,68,73,false)+reveal(mixed,48,67)+
   pulse(blend,27,75)+pulse(fold,46,71)
 }
 function flavor(){
  const basin=shadow(374,298,214,50)+
   p('M133 217C134 381 593 384 595 217Z',shade('timber','h'),earth,3)+
   e(364,219,231,101,shade('maple'),earth,3.4)+e(364,219,214,87,shade('bruise'),chest,3)+
   e(364,236,208,68,shade('maple','d'))+
   highlight('M147 206Q162 164 241 145M186 271Q216 291 264 300M449 304Q527 287 551 265',3.6)+
   l('M174 230Q214 183 315 188M463 278Q516 264 523 246M220 265Q293 295 365 285','#be7847',2.6)
  const greens=track(mash(0,0,.97)+mash(2,-13,.68),[[0,256,114],[10,280,106],[22,343,113],[30,350,179],
    [42,357,200,0,1.5,.68],[51,339,204,0,1.32,.66,0],[100,336,201,0,1,1,0]])
  const [back,front]=pinch()
  const handle=[[0,256,91,-8],[10,280,83,-8],[22,343,90,-9],[31,349,119,-3],
    [42,353,208,-4],[48,338,174,-7],[55,307,183,-10],[62,328,208,-13],
    [67,383,192,-5],[77,412,197,4],[86,395,143,7],[100,407,104,11]]
  const dough=track(herbDough(),[[0,360,261],[33,360,261],[42,358,261,0,1.07,.74],[50,339,259],
    [56,340,263,0,.98,.97],[62,354,264,0,1.04,.76],[68,384,262,0,.98,1.02],[77,387,265,0,1.06,.85],
    [86,384,264,0,.98,1.1],[100,383,265,0,1,1.04]])
  return boards()+g(-52,54,silk('lagoon'),1.23,-10)+g(117,125,herbCup(),1.12)+basin+
   g(114,317,mugwort(0,-6,.88,-67)+mugwort(0,-2,1.27,-23)+mugwort(-3,-2,.97,26)+
    l('M3-12Q5 6 17 20','#456a3f',4))+
   shadow(369,255,144,26)+dough+track(back,handle)+greens+track(front,handle)+
   pulse(gleam(216,213,1.45)+gleam(193,241,.72)+gleam(458,140,.96),80,99)
 }
 function liddedBox(){
  const back=p('M-102-21V21C-100 69 100 70 102 21V-21Z',shade('timber','h'),earth,3)+
   l('M-97 13Q0 76 97 13M-98 20Q0 80 98 20','#ffdb8c',2.4)+
   p('M-106-27V-12C-105 35 105 35 106-12V-27Z',shade('wood'),earth,2.8)+
   e(0,-27,106,37,shade('maple'),earth,3)+e(0,-27,96,30,'none','#fff1ac',3)+
   e(0,-27,85,24,'none','#9d4f2a',2)+
   e(0,-25,30,12,shade('column','h'),line,2)+
   p('M-20-27Q-7-43-15-48H15Q7-43 20-27Q0-14-20-27Z',shade('wood','h'),line,2.3)+
   e(0,-48,18,8,'#ffc875',earth,2.4)+
   l('M-106-16Q-15 34 106-16','#fed679',2)+
   p('M-13 20Q-18 2 0 5Q17 3 13 20Q24 33 0 37Q-23 34-13 20Z','#924124',earth,2)+
   flower(0,21,1.15)+flower(48,-27,1.28)+flower(-48,-27,1.28)
  return back
 }
 function clothEnd(vertical,color){
  const d=vertical?'M-131 0L-6-72Q0-76 6-72L131 0Z':'M0-87L157-3Q162 0 157 3L0 87Z'
  const rope=vertical?'M-117 0L0-64L117 0':'M0-78L145 0L0 78'
  const shine=vertical?'M-93-2L0-54L92-2':'M3-67L126 0L3 67'
  const flowers=vertical?flower(-45,-9,.7)+flower(45,-9,.7)+flower(0,-29,1.35):
   flower(25,-38,.8)+flower(25,38,.8)+flower(96,0,1.4)+flower(48,0,.9)
  return p(d,shade(color,'d'),earth,2.8)+l(rope,'#ffde89',3.3)+l(shine,'#ffeaae9c',1.9)+
   fade(.74,flowers)+
   (vertical?l('M-105-1L-3-11M29-33Q56-15 91-2','#66274560',2.6):
    l('M1-22L64-9M1 32L42 24M68 20L119 2','#75304060',3))
 }
 function packageBody(){
  const half=p('M-3-39Q40-64 73-83Q106-100 123-69C150-23 151 42 129 70Q111 97 13 100L-53 93C-117 49-101-3-3-39Z',shade('jade','d'),deep,3)+
   p('M-24 95Q101 85 127 51L135 29Q143 67 112 80Q75 100-24 95Z','#105954')+
   p('M-15-27Q49-8 112-63Q81-34 76-11Q49 9-9-10Z','#156058')+
   l('M13-24Q72-29 110-73M-38 38Q14 59 122-5','#94dda5',4)+
   l('M-12 66Q62 87 134 16M1 78Q74 92 131 40','#ffda81',3.3)+
   flower(72,23,1.42)+flower(106,4,.72)+flower(48,48,.66)
  return p('M-112-76Q0-100 119-77L119 37Q73 87-109 65Z','#c35236',wine,3)+half+
   p('M7-39C-51-44-98-122-127-66Q-151-17-136 53Q-133 92-30 98Q-79 65-59 24Q-37-17 11-26Z',shade('red','d'),wine,3)+
   p('M-133 25Q-109 67-58 78L-31 97Q-139 93-133 25Z','#90293b')+
   p('M-109-68Q-83-62-39-41Q-93-45-110-53Q-95-45-86-27Q-113-50-109-68Z','#ffbc73')+
   l('M-127-29Q-88 2-53 2M-134-13Q-89 16-59 12','#ffd984',3)+
   l('M-107-48Q-75-28-19-30M-97-39Q-70-13-40-20','#aa3135',3.5)+
   flower(-95,35,1.7)+flower(-119,17,.82)+flower(-67,47,.69)
 }
 function knot(){
  const tail=(color,edge)=>p('M-7 6Q10-17 44-33Q78-50 89-35Q88-10 14 9Z',shade(color,'h'),edge,2.7)+
    l('M3 4Q51-27 80-32M20 4Q52-9 78-26',gold,2)+
    p('M26-5Q50-2 93 24Q73 27 58 43Q41 21 14 14Z',shade(color,'d'),edge,2.7)+
    l('M71 20L56 35M64 17L51 30',pale,3)+highlight('M28 5Q44 13 49 20',2.5)
  return mirror(0,tail('jade',deep))+tail('red',wine)+
   p('M-29-13Q-31-25-14-22Q20-26 31-9Q40 12 18 19Q-14 27-29 10Q-35 2-29-13Z',shade('jade','h'),deep,3.3)+
   p('M-29-12Q-4-26 13-26Q37-21 30-8Q14-8-8 22Q-37 25-29-12Z',shade('red','d'),wine,3)+
   l('M-24 6Q-10-11 15-16M-11 17Q8-1 15-2','#ffd182',2.7)
 }
 function graspCorner(color){
  return g(121,-30,sleeve(color),1,-7)+
   p('M3-21Q25-51 51-43Q81-41 108-56Q130-42 128-7Q97-12 78-4Q52 3 36 12Q16 17 12 6Q-11 6 3-21Z',skinFill(),line,2.9)+
   l('M16-16Q9-12 12 6M26-10Q21-5 25 11M39-9Q36-3 39 9','#ad6649',2)+
   p('M62-19Q50-32 34-33Q13-38 1-29C-18-14-5 3 7-5Q19-15 26-12Q46-3 51-4',skinFill(),line,2.6)+
   p('M3-23Q7-28 13-23L7-11Q-4-8-4-16Z','#fff1d5','#bf7b4e',1.5)
 }
 function wrap(){
  const shadeUnder=track(shadow(0,48,110,29),[[0,0,0,0,1.13,1.19,.58],[16,0,0],[100,0,0]])
  const holder=track(liddedBox(),[[0,0,-20],[14,0,0],[100,0,0]])
  const [palm,thumb]=pinch()
  const setter=track(palm+thumb,[[0,0,-70,0,.86],[14,0,-50,0,.86],[19,5,-54,0,.86],[32,180,-212,-28,.86],[100,180,-222,-28,.86]])
  const top=track(clothEnd(true,'plum'),[[0,0,-87],[20,0,-87],[30,0,-87,0,1,.01],[42,0,-87,0,1,-1.56],[100,0,-87,0,1,-1.56]])
  const lower=track(clothEnd(true,'robe'),[[0,0,87,0,1,-1],[30,0,87,0,1,-1],[42,0,87,0,1,.02],[53,0,87,0,1,1.92],[100,0,87,0,1,1.92]])
  function side(color,i){
   // Rotate upward before folding inwards. This keeps the tip under the fingertips.
   const lift=track(clothEnd(false,color),
    [[0],[40+i],[50+i,0,0,-7],[59+i,0,0,-16],[69+i,0,0,-8],[78+i,0,0,-12],[100,0,0,-12]],false,'Y')
   return track(lift,[[0,131,0],[40+i,131,0],[50+i,131,0,0,.89,1],[59+i,131,0,0,.16,1],
    [69+i,131,0,0,-.51,1],[78+i,131,0,0,-.72,1],[100,131,0,0,-.72,1]])
  }
  function pinchTip(color,i){
   return track(graspCorner(color),
    [[0,361,0],[29+i,361,0],[40+i,285,7],[50+i,269,-11],[59+i,154,-37],
     [69+i,49,-14],[78+i,17,-23],[81+i,26,-23],[89+i,92,-51],[99,352,-64],[100,360,-61]])
  }
  const base=r(-132,-87,264,174,8,shade('red','d'),wine,3)+
   p('M131-86V87H-131Z',shade('jade','d'),deep,2.5)
  const gathering=cross(base+shadeUnder+holder+top+lower+side('jade',1)+mirror(0,side('red',0))+setter,[[0,1],[74,1],[79,0],[100,0]])
  const tied=track(knot(),[[0,0,-31,0,.04,.04,0],[73,0,-31,0,.04,.04,0],[79,0,-31,0,.59,.94],
   [89,0,-31,0,1.1,.84],[96,0,-31],[100,0,-31]])
  return boards()+g(36,62,leaf(0,0,.93,-75)+leaf(0,0,.79,13)+flower(0,0,1.34),1,21)+
   leaf(631,312,1.17,-58)+leaf(624,319,.88,-32)+flower(602,319,1.51)+
   g(320,182,shadow(0,86,148,28)+gathering+reveal(packageBody(),67,75)+tied+
    pinchTip('jade',1)+mirror(0,pinchTip('red',0))+
    pulse(gleam(-153,-79,1.54)+gleam(127,-104,1.01),80,99))
 }
 function plumTray(){
  const plate=p('M33 190Q75 63 151 30Q321-16 489 30Q565 63 607 190L513 316Q472 349 320 350Q168 349 127 316Z',shade('column'),wine,4)+
   p('M33 164Q75 48 151 20Q321-17 489 20Q565 48 607 164L513 291Q472 331 320 332Q168 331 127 291Z',shade('plum','d'),wine,3)+
   l('M44 162Q85 55 158 29Q321-7 482 29Q555 55 596 162L507 284Q470 321 320 322Q170 321 133 284Z','#ffda78',4)
  return plate+e(320,164,245,142,shade('lagoon','c'),gold,4)+
   e(320,164,229,131,'none','#dfe69f',2.5)+
   rep(12,i=>flower(f(320+222*Math.cos(i*Math.PI/6)),f(164+127*Math.sin(i*Math.PI/6)),i%3?.89:1.18))+
   l('M101 60L124 44M507 36L537 55M291 313H345M259 313H270M372 313H383','#ffedad',3)
 }
 function petals(){
  const petal=()=>p('M-9-12C-23-27-36-47-26-58Q-25-73-8-69Q2-81 14-68C41-69 41-35 13-12Z',shade('pink','d'),'#bd5938',2.7)+
   highlight('M-21-48Q-22-61-10-61M-1-64L5-63',4)+
   l('M-12-39L-7-19M2-43L2-26M13-43L8-23','#cf6240',2)
  return rep(7,i=>stamp('petal',petal,0,0,1,f(i*360/7)))+
   e(0,0,24,24,shade('gold','c'),chest,3.2)+
   e(0,0,17,17,'none','#ffe68d',3)+
   e(0,0,8,8,'#fbe487',chest,2)
 }
 function celebrationCake(){
  return p('M-118 0Q-127 135 0 135Q126 135 118 0Z',shade('grain'),earth,3.6)+
   l('M-80 90Q-42 126 8 122M86 84Q68 106 41 114','#fffde6',4)+
   e(0,0,118,103,shade('cake','c'),earth,3.4)+
   e(0,0,108,94,'none','#e2a25d',3)+e(0,-2,103,89,'none','#fffef0',4.2)+
   g(0,0,rep(7,i=>g(0,0,
    p('M-13-67Q-4-91 0-90Q17-79 10-66Q2-59-13-67Z',shade('green','d'),'#478650',2.2)+
    l('M-2-68L3-81','#e0ea90',2.1),1,f(i*360/7+180/7)))+
    petals(),'.99 .9')
 }
 function sharingPalm(color){
  const light=handLight('sharing',-40,119)
  const arm=g(188,81,sleeve(color),1.19,17)
  const palm=p('M179 48Q130 39 129 7L118-19Q113-32 97-23Q83-13 91 8L78 50Q41 92 21 112Q11 141 53 137Q109 138 145 118L184 117Q214 98 201 65Z',light,line,3.2)+
   l('M132 39Q111 73 119 96M103 97Q123 105 133 91M161 82L180 77','#df9666',2.7)
  const grip=p('M174 61Q157 42 144 19C127-4 125-29 109-36Q98-41 89-32C73-15 98 6 97 28Q96 63 119 78',light,line,3)+
   p('M92-22C90-39 110-33 112-19L112-8Q106-1 96-4Z','#fff0d1','#c47954',2)+
   l('M105 11L114 10M105 18L117 16M129 62Q135 62 143 71','#cc7950',2.6)
  const fingers=p('M109 105Q93 138 45 143L22 144Q4 139 8 119C11 110 23 106 36 118Q28 104 45 101Q53 101 62 111Q54 94 67 88Q77 84 87 95Q82 82 95 77Q109 72 115 87Q122 102 109 111',shade('skin'),line,3)+
   l('M35 117L43 134M62 111L68 127M87 95L94 111M107 111Q100 120 90 122','#bd6749',2.6)+
   l('M16 121L20 118M43 111L47 110M67 98L72 96M95 85L101 84','#fff2c7',3)
  return [arm+palm,grip+fingers]
 }
 function share(){
  const cakeHalf=crop('halfSlice',r(0,-130,132,290,0,cream),celebrationCake())
  const crumb=p('M1-102V134Q-11 130-12 97Q-16 49-10 14Q-13-66 1-102Z',shade('grain','h'),'#965a33',2.6)+
   l('M-6-57L-4-46M-9 39V54M-5 91L-6 100','#fffbe7',3)
  function half(color){
   const [arm,grip]=sharingPalm(color)
   return track(arm+reveal(crumb,31,39)+cakeHalf+grip,[[0,0,0],[13,0,-6],[22,0,0,0,.97,1.02],
    [28,0,-2,0,1.05,.98],[36,12,-7,-1],[50,52,-10,-4],[68,92,-7,-6],[81,94,1,-3],[100,91,-2,-4]])
  }
  const thread=track(p('M-15-9Q0-1 15-9V8Q0 0-15 8Z',cream,'#b88447',1.5),
   [[0,0,0,0,1,1,0],[31,0,68,0,1,1,0],[36,0,68,0,1.1,.7,.93],[43,0,68,0,2.5,.34,1],
    [47,0,68,0,3,.12,0],[100,0,0,0,1,1,0]])
  const shine=pulse(gleam(0,-54,1.31)+gleam(26,-21,.75)+gleam(-19,-8,.81),53,82)
  return boards()+plumTray()+g(320,157,shadow(0,95,155,45,.22)+
   mirror(0,half('jade'))+half('red')+thread+shine)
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
 function pavilion(){
  const column=r(-6,0,66,236,0,shade('column','h'),wine,3)+
   p('M-9 198H57L69 219V237H-9Z',shade('tile'),deep,2.5)+
   l('M0 17H60M0 23H60M0 206H62','#edab59',4)
  return pond()+column+mirror(640,column)
 }
 function pitcherGrip(){
  const gripLight=handLight('ewerGrip',5,113)
  return g(358,84,sleeve(),1.09,20)+
   p('M258 97Q253 73 257 56Q251 36 268 23Q286 13 304 25L333 35Q353 44 368 57L363 105Q333 111 322 102Q313 127 283 109Z',gripLight,line,3)+
   p('M237 28C318-54 334 125 230 125', 'none',deep,35)+
   l('M237 28C318-54 334 125 230 125','#60a797',28)+
   l('M237 23C322-54 323 121 230 121','#d5efc4',7)+
   p('M269 29Q260 18 246 29Q238 41 246 49Q236 59 242 69Q234 79 243 88Q241 109 269 109L291 103Q304 98 297 86Q307 78 300 65Q305 53 295 48Q299 33 281 29Z',shade('skin','h'),line,3)+
   l('M246 49L295 48M242 69Q275 66 300 65M243 88L297 86M254 42L252 34M253 62L251 55M254 81L251 75','#b56947',2.6)+
   p('M336 67Q331 46 312 25L290 5Q270-6 260 6Q250 17 269 30L280 41Q289 58 302 62',gripLight,line,2.9)+
   p('M265 11Q269 4 279 9L289 16L278 27Q266 23 265 11Z','#ffeed1','#b66d4b',1.8)+
   l('M291 33L298 28M295 39L302 35','#c6754f',2.3)
 }
 function lotus(){
  const side=p('M0 9Q-33 17-45-11Q-24-15-17-8Q-40-24-30-36Q-4-31 0-3Z','#dfedc2','#276360',2.4)+
   l('M-29-6Q-22 3-8 3M-23-26L-11-9','#81aa82',2.4)
  return side+mirror(0,side)+
   p('M0 4Q-25-17 0-45Q25-17 0 4Z','#fff6ce','#2b7063',2.7)+
   l('M0-8V-30M-32 16Q-7 4 0 13Q11 4 31 16M-16 22Q-4 15 7 19','#2e7467',2.7)
 }
 function pitcher(){
  const body=p('M140-2Q142 18 117 28C71 48 67 133 125 155L128 169Q177 187 224 169L227 155C281 133 288 57 233 28Q208 14 211-2Z',shade('glazed','c'),deep,3.5)+
   l('M124 154Q174 174 229 155M128 166Q174 181 223 166','#2f7569',4)+
   p('M115 29Q174 49 233 29L251 44Q179 72 99 45Z',shade('rim','h'),deep,2.4)+
   l('M106 42Q172 64 245 41','#fff0aa',3.5)+
   p('M110 76C49 68 80-3 2-5Q-11-5 0 8C51 23 24 120 111 123',shade('glazed','d'),deep,3.5)+
   l('M22 12C53 27 50 85 83 90','#fff9cf',5)+
   l('M29 8L18 19M36 14L24 24','#246a62',3)+
   e(5,0,11,5,deep,'#7eb9a2',2,25)+
   l('M98 66Q120 79 113 108M129 113Q120 124 134 128Q144 130 139 121M227 84Q249 82 242 101Q234 110 228 100','#377967',3)+
   g(178,114,lotus(),1.08)+
   highlight('M134 57Q124 61 122 67M108 134L116 141M218 59L226 61',4)
  const lid=p('M117-4Q117-16 175-24Q226-19 235-6L233 6Q176 24 117 6Z',shade('rim','h'),deep,3)+
   e(176,-5,59,14,shade('glazed'),deep,2.7)+
   l('M128-3Q174 13 222-5','#ffe598',3)+
   p('M144-12Q164-16 162-29Q160-40 175-42Q189-40 188-28Q188-18 206-12Q181 1 144-12Z',shade('glazed','c'),deep,3)+
   highlight('M168-33L172-36',2.8)
  return pitcherGrip()+body+lid
 }
 function cuppedHand(){
  const cupping=handLight('cupping',-12,105)
  const arm=mirror(0,g(143,57,sleeve('red'),1.22,17))
  const base=p('M-154 32Q-130 14-108 15Q-91-1-64 0Q-40 8-38 34Q-16 44 29 49Q62 58 57 79Q35 106-29 104Q-89 102-115 91L-145 94Q-174 77-154 32Z',cupping,line,3)
  const fingers=p('M-101 52Q-66 73-17 67Q6 62 8 77Q23 76 22 87Q23 103-15 108L-65 107Q-103 99-118 85',cupping,line,2.8)+
   l('M8 77Q-7 86-45 87M16 97Q-12 101-39 97M-74 85L-77 94','#c17550',2.5)
  const thumb=p('M-133 39C-114 14-95 11-76-1C-60-14-35-11-32 4Q-28 15-48 27L-68 39Q-82 57-105 57',cupping,line,3)+
   p('M-58-2Q-38-9-38 5Q-40 13-50 17L-63 14Z','#fff0cf','#c57e56',1.8)+
   l('M-76 16L-72 22M-83 20L-78 26','#bc6847',2.3)
  return [arm+base,fingers+thumb]
 }
 function waterCup(){
  const [arm,grip]=cuppedHand()
  const body=p('M-80-2Q-69 42-37 56L-34 70Q0 85 34 70L38 55Q69 42 80-2Z',shade('china','h'),deep,3.4)+
   l('M-38 56Q0 69 39 55M-33 66Q0 78 33 66','#246760',3.6)+
   p('M-63 28Q0 61 63 28L52 44Q0 67-53 43Z','#20675e')+
   e(0,-1,80,32,'#fff3c8',deep,3.5)+e(0,0,71,25,shade('maple'),'#854d2c',2.3)+
   e(0,5,53,15,'#fee1ac')+
   flower(0,43,1.48)+l('M-15 43Q-26 31-33 39Q-26 46-15 43M16 43Q27 30 34 38Q28 45 16 43','#fbdf7b',2.8)
  const liquid=track(p('M-72 2Q0 44 72 2V48H-72Z','#50adbf')+
    e(0,0,72,23,shade('water'),'#c4ffec',2.1)+highlight('M-57-5Q-40-16-14-16M18 14L35 13',3.6),
    [[0,0,27,0,.12,.1,0],[35,0,19,0,.16,.14,0],[39,0,13,0,.56,.42],
     [52,0,4,0,.84,.82],[70,0,0,0,1,1],[100,0,0,0,1,1]])
  const rings=rep(3,i=>{
   const start=36+i*11
   return track(e(0,0,36,10,'none','#edfff4',3),[[0,0,13,0,.13,.13,0],
    [start,0,12-i*6,0,.1,.1,0],[start+4,0,9-i*5,0,.54,.55],
    [start+12,0,8-i*4,0,1.25,1,0],[100,0,0,0,1,1,0]])
  })
  const surface=crop('waterLine',e(0,0,70,24,cream),liquid+rings)
  return arm+body+surface+grip
 }
 function cup(){
  const receive=track(waterCup(),[[0,174,237],[7,174,237],[24,219,231],[76,219,231],[90,179,224],[100,171,225]])
  const pour=track(pitcher(),[[0,258,94,-2],[10,256,96,-5],[27,226,161,-26],
   [36,226,161,-29],[59,226,161,-29],[67,226,161,-24],[80,253,101,-6],[100,258,94,-2]])
  const stream=track(p('M-6 0Q-18 22-12 81Q-6 87 0 81Q-5 20 5 0Z','#78dfdf','#2e8299',2.2)+
   highlight('M-2 5Q-10 28-7 79',3.6),
   [[0,226,161,0,1,.01,0],[27,226,161,0,.3,.01,0],[32,226,161,0,.81,.59],
    [35,226,161,0,1,1.04],[39,226,161,0,1,.98],[62,226,161,0,1,.83],[67,226,161,0,.66,.83],[73,222,230,0,.21,.02,.15],
    [75,222,230,0,.2,.01,0],[100,222,230,0,.2,.01,0]],true)
  const lastDrop=track(p('M0-10Q13 5 0 8Q-12 7 0-10Z','#86e7db','#3b8aa4',2)+e(-2,1,2,2,'#ffffff'),
   [[0,226,161,0,.16,.1,0],[67,226,161,0,.16,.1,0],[70,223,171,0,.6,.75],[74,220,224,0,.65,.71],[76,220,230,0,1,.6,0],[100,220,230,0,.2,.2,0]])
  return pavilion()+receive+stream+lastDrop+pour+
   pulse(gleam(103,185,.98)+gleam(208,179,1.13),84,99)
 }
 function guestFace(beat=63){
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
    e(2.4,1.4,7.2,8.5,shade('eye'),ink,1.35)+e(.4,-2.4,2.4,2.4,'#fff')+e(5,4,1.4,1.25,'#ffe494')+
    l('M-12 1Q-6-12 5-8Q9-6 10-2','#402632',2.65),z)
  }
  const brow=p('M-26-10Q-17-21-4-14Q-2-11-5-10Q-17-14-24-7Q-28-7-26-10M28-13Q38-21 47-12L47-9Q39-14 30-9Z','#412734')
  const open=brow+eye(-12,2,1)+eye(37,1,.90)
  const smile=brow+l('M-22 6Q-14-6-3 4M29 3Q36-7 44 4','#3d2530',3.7)+l('M-19 10Q-13 8-10 10M35 9L40 9','#cc734d',1.8)
  const small=p('M1 24Q17 31 30 23Q18 40 1 24Z','#943633','#6f282d',1.35)
  const big=p('M0 24Q16 31 31 23Q27 39 15 39Q4 37 0 24Z',shade('mouth'),'#71242b',1.8)+
    p('M6 27Q13 30 27 25Q18 34 6 27Z',cream)+p('M9 35Q16 30 24 34Q18 40 9 35Z','#f3917c')
  const expression=on?reveal(open+small,beat,beat+5,false)+reveal(smile+big,beat,beat+5,true):open+small
  const beard=p('M15 18C6 12 0 25-13 19Q-6 33 15 22C25 29 36 25 39 16Q28 24 22 17Z',hair,ink,1.5)+
   p('M-1 44Q16 40 29 44Q24 61 14 62Q4 61-1 44Z',hair,ink,2.2)+
   l('M9 46Q8 52 12 55M17 46L16 56M23 47L21 52','#735054',1.3)
  const wing=stamp('capWing',()=>p('M-44-45Q-74-44-101-48C-118-50-120-67-101-65L-47-57Z',shade('hat'),ink,2.8)+
   l('M-105-61L-69-57M-102-53L-59-49','#6c7082',1.8))
  const hat=g(0,0,wing,1)+mirror(0,g(0,0,wing,.92))+
   p('M-47-52C-48-89-43-99-12-101C19-102 41-98 43-60Z',shade('hat','h'),ink,3.1)+
   l('M-38-76Q-33-95-23-95M-17-96L-9-96','#787b8c',2.2)+
   p('M-62-27C-62-69-46-76-9-78Q55-84 60-33L59-24Q16-33-47-21Q-61-19-62-27Z',shade('hat'),ink,3.3)+
   l('M-51-43Q-45-69-26-70M-16-69Q-8-42-14-30M31-66Q44-51 43-33','#55576c',2)+
   p('M-62-28Q7-43 59-33L60-23Q16-32-61-18Z','#232033',ink,2.7)+
   l('M-49-26Q11-37 55-29','#6a697c',1.4)
  return head+nose+expression+beard+hat
 }
 function banquetPlate(){
  function jeolpyeon(color,x,y){
   const center=color==='cake'?'#ed7354':color==='green'?'#e06d31':'#b1333f'
   return g(x,y,
    e(0,17,53,27,'#60272c50')+
    p('M-51 3V16C-48 44 45 48 51 15V-2Z',shade(color,'h'),earth,2.6)+
    e(0,0,51,29,shade(color,'c'),earth,3.1)+
    e(0,0,43,23,'none',color==='cake'?'#d58942':'#fff7b1',2.3)+
    g(0,0,rep(7,i=>stamp('floret'+color,()=>e(0,-19,7.35,13.5,center,cream,1.9),
     0,0,1,f(i*360/7))), '1 .61')+
    e(0,0,9,6,'#ffdc66',chest,1.8)+
    highlight('M-43-6L-33-13M-26-17L-20-19',3))
  }
  return p('M-156-2Q-147 53-70 60L-65 71Q0 86 65 71L70 60Q147 52 156-2Z',shade('glazed','h'),deep,3.7)+
   l('M-69 61Q0 74 69 61M-60 71Q0 84 60 71','#33766a',3)+
   e(0,-1,156,53,'#fff0c0',deep,3.2)+
   e(0,-2,145,46,shade('rim','d'),'#2b6864',2.8)+
   e(0,-1,135,37,shade('glazed','c'),'#d2dca7',2.2)+
   leaf(1,30,.89,-72)+leaf(25,25,1.22,69)+
   jeolpyeon('cake',0,-31)+jeolpyeon('green',-61,-3)+jeolpyeon('pink',61,-3)
 }
 function guestTorso(){
  const robe=p('M-68 22Q-81-42-43-51Q8-65 49-49Q91-32 76 3L88 119H-96Z',shade('red','d'),ink,3.2)+
   p('M-52-49Q-10-29 34-52Q5-13-52-36Z',cream,wine,3)+
   l('M-51-30Q-5-5 37-43M-65 45L-43 63M49 29L73 6',wine,4)+
   l('M-49-26Q-13-2 32-37',gold,2)
  return robe
 }
 function guestSleeve(){
  const arm=p('M41-60Q77-59 136-23Q187-4 186 49Q182 107 128 103L83 94Q39 79 38 20L55 0Q81-29 41-60Z',shade('red','d'),ink,3.1)+
   p('M64 34Q83 77 172 68L163 91Q108 114 64 75Z',wine)+
   l('M74-28Q98-19 109-7M121-17Q154 3 155 14','#ffb571',4)+
   l('M91 7Q134-13 167 31M83 30Q97 53 148 55',wine,3)+
   e(127,29,33,39,wine,ink,3,-12)+e(121,29,31,36,cream,ink,2.5,-9)+
   e(117,27,28,30,wine,ink,2.5)
  const palm=p('M138 16Q123-2 103-10C88-19 82-9 91-1L99 8L75 1Q58-4 57 7Q46 10 52 21Q46 30 58 36Q54 45 77 48Q108 64 131 49Q146 41 138 16Z',skinFill(),line,2.9)+
   l('M57 7Q88 17 103 21M52 21Q79 31 95 32M58 36L81 42M99 8Q116 15 120 25','#b46747',2.5)+
   l('M92-9L99-7M61 4L67 6M56 14L63 16','#ffe6af',3)
  return arm+palm
 }
 function receiveGrip(){
  const thumb=p('M141 12Q124-18 108-15Q96-12 102 0Q113 9 108 20Q108 40 125 43Q143 44 145 30Q148 23 141 12Z',skinFill(),line,2.9)+
   p('M107-8Q113-12 120-7L124 0L112 5Z','#fff3d2','#b36148',1.6)+
   l('M122 10L128 7M120 15L132 11','#d57b55',1.9)
  const fingers=p('M132 40Q132 52 120 55Q108 67 76 60Q62 61 63 51Q66 45 79 45Q81 37 91 39Q99 30 109 34L113 31Q128 22 132 40Z',shade('skin'),line,2.5)+
   l('M79 45L88 54M91 39L101 52M109 34L114 46','#c97151',2.2)
  return thumb+fingers
 }
 function servingHand(){
  const light=handLight('offering',5,112)
  const arm=g(123,119,sleeve(),.92,69)
  const palm=p('M93 136Q89 108 61 102Q38 92 39 67L75 35Q113 1 142 39L147 71Q139 90 157 103Q150 135 93 136Z',light,line,3)
  const fingers=p('M91 114Q54 96 27 95C6 93 7 71 29 74Q26 62 43 64Q46 52 61 55Q68 38 84 44Q115 51 121 65Q126 78 114 91',light,line,2.9)+
   l('M29 74Q45 74 58 83M43 64L74 75M61 55L94 68M33 88Q50 87 53 92','#c07348',2.6)+
   highlight('M21 80L29 82M38 69L44 70M52 60L60 62M74 49L79 50',3)
  const thumb=p('M148 98Q158 79 151 46L141 24Q136 10 128 8Q113 5 110 17Q107 24 114 35Q121 41 114 58Q111 76 99 84',light,line,3)+
   p('M119 17Q125 11 131 17L135 26Q130 33 121 30Q115 23 119 17Z','#fff5d0','#c77c50',1.7)+
   l('M121 39L134 38M123 44L134 44M112 87Q117 84 120 74','#ca7254',2.4)
  return [arm+palm,fingers+thumb]
 }
 function dish(){
  const [back,front]=servingHand()
  const both=v=>v+mirror(0,v)
  const serve=[[0,227,229],[11,224,228],[43,354,226,0,.83],[52,359,234,0,.82],[61,359,234,0,.82],
   [74,336,320,0,.93],[89,312,419],[100,312,438]]
  const plate=[[0,227,229],[11,224,228],[43,354,226,0,.83],[52,359,234,0,.82],[72,359,234,0,.82],[87,359,228,0,.82],[100,359,231,0,.82]]
  const guestArm=[[0,381,226,0,.77,1],[14,382,226,0,.79,1],[42,359,234],[72,359,234],[87,359,228],[100,359,231]]
  const head=track(mirror(0,guestFace(57)),[[0,380,117,-7],[14,380,118,-7],[44,373,115,-4],
   [52,369,113,-3],[64,364,118,-5],[77,364,118,-2],[93,366,112,0],[100,366,114,-1]])
  const mat=p('M39 297L581 297L655 361H-7Z',shade('wood'),earth,3)+
   p('M68 307L564 307L623 358H21Z',shade('plum','h'),wine,3)+
   l('M32 354L73 312H561L609 353','#fcbd62',3)+
   l('M64 348L87 321H548L575 348','#d7834f',2)
  return pavilion()+g(374,208,guestTorso(),1.11)+
   track(both(guestSleeve()),guestArm)+head+mat+
   shadow(360,319,138,17,.37)+
   track(both(back),serve)+track(banquetPlate(),plate)+
   track(reveal(both(receiveGrip()),36,49),guestArm)+track(both(front),serve)
 }
 const content=({siru,pound,mold,flavor,wrap,share,cup,dish})[id]()
 const animation=rules.length?'<style>@media (prefers-reduced-motion:no-preference){'+rules.join('')+'}</style>':''
 return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360" id="'+root('plate')+'" aria-hidden="true" focusable="false" overflow="hidden" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><defs>'+[...defs.values()].join('')+'</defs>'+animation+content+'</svg>'
}
