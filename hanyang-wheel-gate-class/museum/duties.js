// Crafts and signals, Hanyang picture book. Educational examples, not replicas.
// Helpers, character anatomy and palette from this project's council and portals.
// Sejong records 1421-07-03 (kda_10307003_003) and 1424-09-24 (kda_10609024_002).
// Flag drill abridges a sequence that also used drums and gongs.
// Other scenes illustrate principles without dating the individual objects.
const scenes=["axle","joint","bridgeFix","flag","beacon","night","measure"]
const ink='#153d49',deep='#102e3d',jade='#13655e'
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
 polished:['#fffcef','#ffedbb','#d6934c'],
 binFront:['#e69c48','#d97830','#af5029','#893727'],
 tray:['#9b5634','#774230','#673329'],
 storm:['#2649658f','#35597178','#1d426543','#17336529'],
 smoke:['#475461','#343747','#211e2a'],
 dayFog:['#547b86','#abcaba','#fdf3cf'],
 darkSky:['#152746','#25577d','#6eacc1','#ffc482'],
 nightSoil:['#4b5870','#394e69','#203246'],
 nightStone:['#557589','#465873','#3a4962'],
 lamp:['#fffce3','#ffe782','#f9943c','#dd5030'],
 glow:['#fff3a4b9','#fdba4d66','#ee783401'],
 lantern:['#dc7040','#ffe977','#fff4a9','#f5ac43','#bb4538'],
 steel:['#76979d','#38535f','#202738'],field:['#f9db8c','#ffe8a7','#e4ac5f'],
 trim:['#223347','#405164','#152a3a'],floor:['#e9b675','#f4cd8d','#eeac67'],
 porter:['#ccdde1','#8bb9ce','#547d9d','#494260'],clay:['#ffeaa9','#de963b','#b96023','#75301d'],
 oak:['#ffd681','#ee9642','#c56628','#8a4227'],
 cut:['#ffe99e','#fecc69','#e38f3b'],
 elm:['#b96234','#df7f3b','#aa4a29','#69312a'],

 stone:['#fff6da','#ecd5ac','#c3a380'],lip:['#fff4d8','#d4b990','#b69b7f'],
 dusk:['#dec3a0','#b89674','#956e58'],
 arch:['#fffbe2','#f5deb0','#dba674'],
 brass:['#fff6aa','#f4bf53','#b4752d','#824124'],cedar:['#f7bc69','#d9803b','#944a29'],
 cinnabar:['#74342f','#d7523a','#e66648','#b44333','#792e30'],
 iron:['#547779','#364e5e','#202e40'],
 pine:['#184555','#45a277','#77b454'],
 glaze:['#315368','#609294','#23566a','#123046'],
 buff:['#fff5cc','#f0bf7d','#a9592b'],
 river:['#137e83','#4bbcb3','#9edcc5'],
 tile:['#498386','#315863','#1c384e'],
 gold:['#fff0a2','#edac4a','#b86c29'],
 skin:['#fff3c8','#ffdaa9','#f8bc88','#df8d61'],ear:['#ffdfad','#f19066'],
 blush:['#ef785f','#fa977e','#ffc397'],hair:['#342734','#4d3841','#241e2b'],
 eye:['#241c2a','#2a1c25','#905132'],sash:['#3c2632','#623737','#352331'],
 blue:['#84deea','#279eb3','#255e94','#173859'],
 jade:['#85d7bc','#35ac95','#187768','#12504f'],
 red:['#ff9062','#ec5541','#bf3032','#821f31'],
 wood:['#df9d4e','#bc6634','#853821'],
 mouth:['#511e2c','#c34442']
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

export function duties(id,on=false,uid='duties'){
 if(typeof id!=='string'||!scenes.includes(id))return ''
 // Different scene indexes cover shared initials. Use distinct uid values for simultaneous copies.
 const safe=Array.from(String(uid),c=>/[a-z0-9-]/i.test(c)?c:'_'+c.codePointAt(0).toString(16)+'_').join('')
 const prefix='du'+scenes.indexOf(id)+(+!!on)+'_'+safe+'_',names=new Map()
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
   const coords=axis==='v'?' x2="0" y2="1"':axis==='d'?' x2=".79" y2=".78"':axis==='c'?(k==='glow'?' cx=".5" cy=".5" r=".5"':' cx=".36" cy=".28" r=".77"'):''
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

 const aqua='#95e3c4'
 const dot=(x,y,a,c,s,w=2)=>e(x,y,a,a,c,s,w)
 const box=(x,y,w,h,c)=>r(x,y,w,h,0,c),veil=fade
 const A={
  has:key=>defs.has(key),
  symbol:(key,v)=>{if(!defs.has(key))defs.set(key,'<g id="'+root(key)+'">'+v+'</g>')},
  use:(key,x=0,y=0,k=1,a=0)=>stamp(key,()=>'',x,y,k,a),
  gradient:(key,colors)=>{
   if(!defs.has(key))defs.set(key,'<linearGradient id="'+root(key)+'" x2="0" y2="1">'+colors.map((s,i)=>{
    const [c,q=f(i/(colors.length-1))]=s.split(':')
    return '<stop offset="'+q+'" stop-color="'+c+'"/>'
   }).join('')+'</linearGradient>')
   return paint(key)
  }
 }
 function horizon(h,moon) {
  const {gradient,symbol,use}=A
  const sky=gradient('air',['#61b9de','#afebeb:.35','#fff0c3:.75'])
  const light='#fff8df'
  const peaks=gradient('far',['#77b7bc','#b7d6c3','#fce4b2'])
  const faded=gradient('close',['#568e92','#83baa4','#d7d79c'])
  symbol('c',p('M-73 14C-72 4-52 4-43 4Q-43-10-23-8C-20-25 15-29 24-11Q47-14 51 4Q81 4 86 13Q64 21 38 17H-36Q-65 19-73 14Z',light)
   +l('M-84 15Q-79 14-77 14M-64 23H-23M40 23H64',light,3)+
   l('M-30 2C-22-8-9 6 1-2S4-15 0-10M26 9H51','#b1d9d3af',2.3))
  // Broad, layered ridgelines remain quiet behind the construction.
  const mountains=p('M-20 24L6 4 28 11 52-21 62-18 81-41 91-37 105-55Q112-60 120-48L139-17 152-22 160-10 178-16 207 8 231-3 249 13 278-5 308 10 336-14 349-13 369-39 380-34 393-41 419-11 438-14 450 0 476-8 496-3 531-44 541-41 573-70Q586-83 596-67L616-38 626-37 656-7V126H-20Z',peaks)
   +p('M25 29L80-30 71-6 99-28 112-52 104-17 91-4 97-15ZM306 40L371-34 358-6 375-15 357 14ZM484 20L531-38 521-8 582-71 562-29 539-15 551-33Z','#fef4cf56')
   +l('M1 44H88M49 52H194M392 40H473M445 46H571M539 17H608', '#ffefd08a',4)
   +p('M-20 60Q28-5 68 23L83 19Q116 19 142 53L157 50Q180 65 218 70Q263 29 314 65Q367 59 385 69Q404 48 431 54Q472 9 505 44Q554 2 570 38Q602-3 657 13V280H-20Z',faded)
   +p('M-20 102Q55 61 96 78T175 76Q208 46 269 87T386 101Q460 58 511 76T678 31V299H-20Z','#579787')
  return box(0,0,640,360,sky)+(dot(moon,62,41,'#ffedbe50')+dot(moon,62,34,'#fff1bd81')+dot(moon,62,27,'#fff4c7'))
   +veil(.92,use('c',moon-107,75,'.85 .73')+use('c',moon+83,47,'.72 .7')+use('c',moon>300?112:516,55,'1.5 1')+use('c',300,108,'.72 .56'))
   +g(0,h,mountains)
 }
 function grove(x,y,k=1){
  const {has,symbol,use}=A
  if(!has('trees')){
   const puff='M-57 14C-71-2-53-18-38-18Q-42-39-21-37C-17-51 7-57 13-42Q36-47 40-27Q53-25 51-12C75-10 69 20 49 18Z'
   symbol('trees',
    p(puff,'#eb9141')+p('M-57 11C-70 1-54-18-38-18Q-42-39-21-37C-17-51 7-57 13-42Q36-47 36-25Q12-27 9-12Q-16-22-16-11Q-49-21-57 11Z','#ffcd49')+
    p('M-35-22Q-34-37-17-32C-15-46 1-46 5-39Q-6-41-10-29Q-31-30-35-22Z','#fff19e')+
    p('M-5 62L-1 13-27-6 0 7 12-21 5 6 36-10 23 1 3 13 6 62Z','#815239')+
    p('M-56 27Q-70 23-76 11Q-76 3-65 5Q-68-4-54-6Q-42-13-36-2Q-18-8-12 5Q-5 15-19 21L-50 27Z','#de6538')+
    l('M-55 0l-3 5m10-9-2 6m18 5-1 4m42-43 4-4m6 16 5-3M39-5l5-3M-20-27l-6 4M-9-21l5-3','#ffe898',4))
  }
  return use('trees',x,y,k)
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

 function crop(key,shape,body){
  defs.set(key,'<clipPath id="'+root(key)+'">'+shape+'</clipPath>')
  return '<g clip-path="'+paint(key)+'">'+body+'</g>'
 }
 function grass(x,y,z=1){
  return stamp('sprig',()=>p('M-8 1Q-18-12-22-11Q-8-13-3-4Q-3-19 7-23L3-5Q8-17 21-13Q13-10 8 1Z','#4f854e','#36674b',1.3)+l('M0-5L4-17M-5-3L-13-8M7-4L13-10','#b9cc5d',2),x,y,z)
 }
 function boards(top=0){
  const plank=pattern('grainWood',251,57,r(0,0,251,57,0,shade('floor'))+
   l('M0 1H251M4 20Q42 13 114 20T245 15M38 38Q101 29 121 37T214 33M52 28H181M114 44L184 43M10 48H66','#bd7243',1.4)+
   l('M0 3H251M41 40Q102 31 121 39T214 35M195 48H226','#ffe2a0',2))
  return r(0,top,640,360-top,0,plank)
 }
 function stoneWall(y=225){
  const cap=pattern('wallCap',16,16,r(0,0,16,16,0,'#375766')+l('M0 0V16M4 0V16','#698e90',2))
  return r(0,y-48,640,48,0,'#f6d8ad')+r(0,y-55,640,11,0,cap,deep,2.4)+
    l('M0 '+(y-41)+'H640M0 '+(y-8)+'H640','#b87550',4)+l('M0 '+(y-35)+'H640',cream,3)
 }

 function doubleLine(d,w=5,color='#ffeda2',base=earth){
  return l(d,base,w+4)+l(d,color,w)
 }
 function spark(x,y,t,z=1){
  return wink(x,y,t,z)+wink(x+19,y+7,t+4,.57*z)
 }
 function workshop(){
  const grille=pattern('grille',34,34,r(0,0,34,34,0,'#fceaba')+
   l('M0 17H34M17 0V34',earth,3.3)+l('M19 0V34M0 19H34','#db9551',1.7))
  const post=stamp('post',()=>r(0,-10,28,201,1,shade('elm','h'),earth,3)+
   l('M5 1V140','#f4a051',2.8)+l('M20 25V95',earth,2.4)+r(-3,136,34,13,2,shade('jade'),ink,2))
  return horizon(151,400)+grove(158,119,.7)+grove(518,145,1)+
   r(0,0,125,175,0,grille)+r(527,0,114,175,0,grille)+g(116,0,post)+g(510,0,post)+
   r(0,142,640,25,0,shade('wood'),earth,2.8)+l('M0 147H640',pale,3)+
   p('M0 167H640V248H0Z',shade('pine'))+boards(218)+l('M0 218H640',earth,3)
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
  const expression=thanks&&on?reveal(open+small,beat,beat+5,false)+reveal(smile+big,beat,beat+5):open+small
  const beard=who===0||who===1||who===4||who===5?
   p(who!==1?'M15 18C6 12 0 25-13 19Q-6 33 15 22C25 29 36 25 39 16Q28 24 22 17Z':
    'M15 19Q10 14-2 18Q-15 25-17 31Q-6 25 3 25Q12 25 15 21Q26 26 36 24L44 29Q40 12 15 19',hair,ink,1.5)+
   p(who!==1?'M-1 44Q16 40 29 44Q24 61 14 62Q4 61-1 44Z':'M-38 29Q-21 46 0 43Q15 38 33 44Q46 39 54 26C48 50 32 58 11 66Q-1 63-6 56Q-31 49-38 29Z',hair,ink,2.2)+
   l('M9 46Q8 52 12 55M17 46L16 56M23 47L21 52','#735054',1.3):''
  const wrap=guard?helmet(who):carrier?p('M-45-47Q-60-63-32-76Q-9-85 2-57Q36-53 46-27Z',hair,ink,3)+
   p('M-58-24Q-31-56-14-54Q30-60 57-27L53-17Q9-30-54-10Z',who===4?'#b34130':cream,ink,2.6)+
   l('M-52-19Q12-41 51-21','#d3ab72',2):''
  return (guard?neckGuard(who):'')+head+nose+expression+beard+wrap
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
 function boot(guard){
  return stamp('boots',()=>p('M-25-102L26-102L16-29L-16-27Z',shade('buff'),ink,3)+
   l('M-12-70L-3-33M3-52L6-33','#b37c5a',2.2)+
   p('M-17-35H17L17-21Q27-16 37-14Q44-2 33 0H-18Z',guard?shade('sash'):shade('clay'),ink,3)+
   l('M-16-8H36M-12-25L15-32M-13-32L15-23',guard?pale:'#ffe0a3',2.3))
 }
 function parade(x,y,z,dx,start,end,n,actor,guard=false){
   // During contact the foot offsets cancel horizontal travel. The first and
   // final half strides leave the feet a natural distance apart at rest.
   const leg=boot(guard),q=f((dx/z-40)/(2*(n-1))),feet=[[[0,-20],[start,-20]],[[0,20],[start,20]]]
   const move=[[0,x,y],[start,x,y]],bounce=[[0],[start]]
   const ticks=[[0],[start]]
   for(let i=1;i<=n;i++){
    const dt=(end-start)/n,peak=f(start+dt*(i-.5)),land=f(start+dt*i)
    const right=i%2?1:-1
    feet[i%2?0:1].push([peak,0,-21,7])
    feet[0].push([land,right*(i===n?20:q)])
    feet[1].push([land,-right*(i===n?20:q)])
    move.push([land,i===n?x+dx:f(x+z*(20+q*(2*i-1))),y])
    bounce.push([peak,0,-5,right],[land])
    ticks.push([peak,0,0,right],[land])
   }
   const sway=(body,k)=>track(body,ticks.map(([t,,,a])=>[t,0,0,(a||0)*k]).concat([[100]]))
   const legs=feet.map((keys,i)=>track(leg,keys.concat([[100,i?20:-20]]),true)).join('')
   const march=g(0,243,legs)+track(actor(sway),bounce.concat([[100]]))
   const shade=e(0,0,64,11,'#56253263')
   return track(shade+g(0,-f(z*243),march,z),move.concat([[100,x+dx,y]]),true)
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
 function axle(){
  // A raised frame keeps the two wheels clear of the floor. Each wheel spins
  // around its local origin before the oblique projection flattens the circle.
  const scene=horizon(167,373)+grove(112,158,.93)+grove(566,157,.88)+stoneWall(224)+
   boards(224)+p('M0 224H640V253L220 272L0 310Z','#8a473326')+
   e(321,307,209,19,'#7b402a36')
  const foot=stamp('foot',()=>p('M-30 303L-14 168H13L36 303H18L1 212L-9 303Z',shade('elm','h'),earth,3)+
   r(-27,245,58,14,1,shade('cedar'),earth,2.6)+
   r(-39,294,80,16,3,shade('wood'),earth,2.7)+
   r(-23,168,46,19,3,shade('iron'),ink,2.3)+
   l('M-36 298H37M-19 249H25M-10 194L-13 232',pale,2)+
   dot(-16,252,2.4,gold,earth,1)+dot(19,252,2.4,gold,earth,1))
  const rig=r(259,276,123,12,1,shade('wood'),earth,2.5)+g(252,0,foot)+g(388,0,foot)
  const spindle=stamp('spindle',()=>r(171,144,278,35,1,shade('oak'),earth,3)+
   e(449,161.5,9.5,17.5,shade('wood'),earth,3)+
   l('M173 150H449M177 154H274M320 154H383','#ffda7a',2.5)+
   l('M180 169C231 166 295 174 328 167S418 163 449 168M185 159H250M296 159Q311 154 340 160','#ad5326',2)+
   e(171,161.5,9.5,17.5,shade('cut'),earth,3)+e(171,161.5,5.5,11.5,'none',chest,2)+
   l('M166 157L170 160L167 164',cream,1.9))
  const socket=stamp('socket',()=>p('M-19-17V19L-11 28H11L19 19V-17H13V13L7 19H-7L-13 13V-17Z',shade('steel'),ink,2.1)+
   l('M-15-13V12L-8 22H8',aqua,2)+dot(12,19,2,gold))
  const rear=stamp('rearRim',()=>
   e(0,0,106,106,'none',ink,35)+e(0,0,106,106,'none',shade('steel'),29)+
   e(0,0,100,100,'none',chest,14)+
   e(0,0,29,33,shade('elm'),earth,3),19,0,'.51 1')
  const spoke=()=>p('M-9-105L-7-32L-10-21H10L7-32L9-105Z',shade('cedar','h'),earth,3.7)+
   l('M-3-89V-39','#ffcf79',3)
  const rim=stamp('rim',()=>rep(12,i=>stamp('spoke',spoke,0,0,1,30*i))+
   e(0,0,106,106,'none',ink,35)+e(0,0,106,106,'none',shade('steel','d'),29)+
   e(0,0,103,103,'none',earth,23)+e(0,0,103,103,'none',shade('cedar','d'),18)+
   e(0,0,110,110,'none',pale,2)+e(0,0,92,92,'none',earth,3)+
   rep(12,i=>stamp('jointStud',()=>l('M21-90L26-110',earth,2.7)+dot(0,-103,4.7,shade('gold'),earth,1.9),0,0,1,30*i))+
   p('M-23-118Q0-123 23-118L15-84L0-76L-15-84Z',shade('red'),wine,3)+dot(0,-102,10,shade('gold'),cream,2)+
   dot(0,0,37,shade('cedar','d'),earth,4.6)+dot(0,0,29,shade('gold','c'),earth,3.4)+
   dot(0,0,20,'#372434',ink,3)+l('M-13-9Q-4-18 10-11',chest,3.4))
  const rotation=[[0],[40],[95,0,0,481],[100,0,0,481]]
  const wheel=rear+g(0,0,track(rim,rotation),'.51 1')
  const shift=side=>[[0],[7],[38,side*103],[100,side*103]]
  const roll=side=>g(side===1?78:543,161.5,track(e(8,147,75,12,'#69382642')+wheel,shift(side)))
  const shaft=spindle+g(252,161,socket)+g(388,161,socket)
  const guide=g(0,0,doubleLine('M154 107H195M183 95L196 107L183 119',6,'#fff79b',wine))
  const nearEnd=track(crop('tip',p('M0 109H78V205H0Z'),track(spindle,shift(-1))),shift(1))
  const strokes=doubleLine('M183 304C134 304 98 250 98 159M88 174L98 157L108 174M533 128C551 225 514 300 457 304M473 292L456 304L473 315',4)
  return scene+rig+roll(-1)+shaft+roll(1)+nearEnd+
   reveal(guide+mirror(640,guide),6,18,false)+
   flash(strokes,46,92)+
   wink(144,137,38,1.05)+wink(472,127,39,1.02)+wink(204,93,80,.86)
 }
 function joint(){
  // The two faces project along (-74,-50). Clip the tongue at the moving
  // socket mouth. A separate translucent cutaway reveals it only after seating.
  const table=workshop()+p('M0 276H640V308L0 292Z','#77392a51')
  const tools=g(324,328,
    r(-14,-9,226,18,6,shade('cedar'),earth,2.7)+r(-29,-26,73,50,4,shade('elm'),earth,2.9)+
    e(-24,-1,12,25,shade('cut'),earth,2.6)+e(-23,-1,8,16,'none',chest,1.6)+
    l('M-9-19H36M-7-14H17M55-5H194','#ffcc77',2.4)+
    l('M2 12Q9 7 35 12M70 3Q130-1 189 5',earth,1.7),.78,-7)
  const grain=(knot=true)=>stamp('longWood'+knot,()=>p('M0 0H438V148H0Z',shade('oak'),earth,3.7)+
   l('M5 6H433M12 12H204M197 66Q239 65 262 60C329 47 326 25 429 38M66 122Q187 108 235 119Q286 130 424 110','#ffd684',3)+
   l('M4 24Q83 30 157 22T375 31M281 85Q327 76 361 84T422 89M28 136Q118 129 197 133T419 129M114 80H201M11 99H114M91 46H231M385 51H425','#af542c',2.5)+
   (knot?p('M123 78Q154 51 200 70Q181 84 123 78Z','#f8b24e',chest,2.4)+
   e(160,71,16,6,'#964120',earth,1.8):l('M138 71Q181 57 219 71T310 57M231 82H287','#ae4f29',2.1))+
   l('M77 62Q147 33 204 54Q242 70 268 62M307 65Q364 53 406 64','#c7622c',2.7))
  const bed=stamp('topCut',()=>p('M0 128L-74 78H364L438 128Z',shade('cut'),earth,3.4)+
   l('M-55 84H361M17 121H414M33 114H185','#fff0ae',3)+
   l('M-21 95Q111 87 218 100T372 97M225 114H393M9 106H115M263 93H368','#d77a36',2.5))
  const lMove=[[0],[13],[65,136],[100,136]],rMove=[[0],[13],[65,-124],[100,-124]]
  const left=g(-210,0,bed+g(0,128,grain(false)))
  const right=g(488,0,
   p('M0 128L-74 78V226L0 276Z',shade('elm','h'),earth,3.7)+
   l('M-69 91L-6 133V265L-68 222Z','#f1a24a',2.9)+
   l('M-68 113L-8 154M-63 208L-12 242M-65 216L-13 252M-55 110V120','#fcbb6b',2)+
   p('M-18 168L-56 142V210L-18 236Z','#351f2c',earth,4)+
   p('M-54 208L-20 231V209Z','#98512c')+l('M-18 168L-56 142V210L-18 236Z',cream,3)+
   bed+g(0,128,grain()))
  const tongue=g(210,0,p('M0 168L-38 142H68L106 168Z','#ffee84',earth,3)+
   p('M0 168H106V236H0Z',shade('cut'),earth,3.1)+
   l('M7 175H99M9 228H99M-23 149H66','#fff5ad',3.1)+
   l('M16 187Q40 192 91 185M8 205H59M46 219L96 214M-12 156L70 157','#c37731',2.2))
  const cut='M-64 0H432V142L470 168V360H-64Z'
  const keyway=track(crop('slot',p(cut),track(tongue,[[0],[13],[65,260],[100,260]])),rMove)
  const look=p('M308 142H414L452 168V236H346L308 210Z','#76392b8a')+
   p('M346 168H452V236H346Z',shade('cut'))+
   l('M353 174H445M357 228H441',cream,3)+l('M367 187Q386 192 437 185M354 205H405M392 219L442 214','#bc762f',2.2)+
   '<g stroke-dasharray="9 6">'+doubleLine('M308 142H414L452 168V236H346L308 210ZM308 142L346 168H452M346 168V236',2.6,'#fff9c5',chest)+'</g>'
  const plane=track(right,rMove)+keyway+track(left,lMove)+reveal(look,71,80)
  const guide=doubleLine('M337 184H390M372 167L391 184L372 201',7,'#fff494',wine)
  const curl=stamp('curl',()=>p('M-32-2Q-13 0-4-15C3-23 28-16 24 2Q20 19 1 11L-5 14L-18 6L-6 5L-1 0L-24 12Z',shade('cut'),chest,1.8)+
   p('M0 9Q16 11 12-5Q0-16-4-4Q-10 5-16-8C-12-25 20-19 16 1Q16 10 0 9Z',pale,chest,1.9)+l('M3 5Q12-1 4-5',earth,2.2))
  return table+tools+plane+g(67,316,curl,.85,14)+g(138,304,curl,'.72 .55',-15)+g(543,326,curl,1.02,15)+
   p('M23 333L53 329L59 335L39 341ZM185 316L209 327L194 328ZM244 326L278 335L254 337ZM590 292L624 306L606 306Z',pale,chest,1.5)+
   reveal(guide,13,24,false)+spark(363,105,64,1.3)+wink(463,239,76,1.18)
 }
 function bridgeFix(){
  // Inspired by the order to replace seven vulnerable wooden bridges. The
  // piers, spans, weather transition and traveller illustrate a generic crossing.
  const sun=horizon(115,420)+grove(8,129,.91)+grove(566,112,.87)+grove(658,136,.91)
  const tide=p('M0 155Q124 147 225 160Q317 175 456 151T640 154V360H0Z',shade('river'))+
   p('M0 156L161 149L233 166Q198 171 80 177L0 190ZM640 140L479 143L429 158L555 163L640 179Z','#507d5d')+
   l('M130 169H218M385 174H440M468 179H577M254 187H341M234 193H307','#8dcbb6',3)
  const ripple=stamp('rip',()=>l('M-44 1H-25Q-16-4-3 0T17 0H40M-25 8H-12M8-8H24','#d4fae8',3)+l('M-8 6H20M15 11H34','#389997',2.2))
  const channels=rep(11,i=>{
   const x=131+(i*157)%396,y=188+(i*79)%165
   return g(x,y,ripple,f(.55+i%4*.15))
  })
  const bay=stamp('shore',()=>p('M-8 187Q80 176 128 180L162 219L152 275Q94 321-8 325Z','#827460',earth,3)+
   p('M2 227L150 222L134 271L108 281L91 269L66 291L0 306Z','#b69265')+
   p('M-7 160Q71 159 135 180L163 216L152 243Q128 240 103 259L69 258Q18 283-12 265Z','#82b059','#426447',2.8)+
   p('M0 188L120 193L151 209L149 235L123 242Q65 251 0 242Z',shade('field'))+
   p('M0 280L45 273L71 283L99 273L131 286L108 309L70 325L0 338Z','#989687','#37535a',2.6)+
   p('M0 285L37 279L59 289L93 280L123 286L69 305L35 292L0 304Z','#e4d5aa')+
   l('M0 308L34 294L71 308M68 315L54 327M86 282L71 295','#67655d',2.6)+grass(17,192,1.1)+grass(111,271,1.1)+
   l('M54 263Q55 247 67 240M74 260Q71 256 85 251','#335347',2.5)+flower(66,242,.95)+flower(85,250,.77))
  const banks=bay+mirror(640,bay)+g(131,316,ripple,.85)+g(517,321,ripple,.85)
  const loose=stamp('bard',()=>r(-52,-12,104,27,4,chest,earth,3)+r(-52,-15,104,23,3,shade('cedar'),earth,2)+
   l('M-40-9H34M-31-3Q11-8 39-1',pale,2)+e(13,0,7,3,chest)+dot(-42,-3,2,gold,earth,1))
  const broken=stamp('split',()=>p('M122 210L196 209L222 207L201 222L223 227L204 234L216 254L121 254Z',chest,earth,2.7)+
   p('M122 191H217L205 196L226 198L197 203L227 208L213 211L223 218L206 219L218 225L206 228L225 233L192 235L218 242H121Z',shade('cedar'),earth,2.8)+
   l('M122 205H200M122 223H200M179 201Q168 197 140 200M158 214H200M150 230H190',earth,2)+
   l('M126 196H147M128 227H174M157 210H212M181 196H204',pale,3)+r(150,254,18,33,1,shade('wood','h'),earth,2.5)+
   l('M129 285H183M141 292H163',cream,2.8))
  const debris=reveal(broken+mirror(640,broken),6,18,false)+track(loose,[[0,303,235,11],[18,289,307,-8],[36,264,397,-24],[100,264,397,-24]],true)+
   track(loose,[[0,398,294,-17],[15,410,361,5],[23,417,392,9],[100,417,392,9]],true)
  const spray=stamp('spume',()=>p('M-58 8Q-12 3-29-21Q-16-23-5-9Q6-31 29-21L18-1Q33-9 48-5L59 4Z','#c4f3db')+
   l('M-51 10H-25M-18 8H56M-9-16L-15-28M-27-19L-35-28M33-13L41-19','#f1f9dd',4))
  const flood=reveal(g(260,274,spray,.66)+g(405,323,spray,.77)+g(383,232,spray,.42),8,19,false)
  const base=stamp('abut',()=>p('M-17 260H24L33 312H-27Z',shade('dusk','d'),earth,3.2)+
   r(-19,253,37,54,2,shade('stone','h'),chest,2.8)+p('M-28 304H26L32 316H-33Z',shade('lip'),chest,2.6)+
   p('M-43 250H44L32 270H-33Z',shade('dusk'),earth,2.7)+r(-45,247,90,14,2,shade('stone'),chest,2.8)+
   l('M-40 251H39M-12 275V295M-25 309H12',cream,2.7)+l('M5 277L13 286M-4 296V300','#c29973',2.2)+g(0,318,ripple,1.05))
  const slab=stamp('slab',()=>
   r(0,197,130,54,1,shade('arch'),chest,3)+r(0,235,130,19,1,shade('lip'),chest,2.8)+
   l('M4 201H126M3 238H128M30 211L62 210M67 219H106M12 226H41',cream,3)+
   l('M33 245H59M104 248H118M77 206H89M13 220H20','#b68e69',2.5))
  const install=(v,x,t,dx)=>g(x,0,track(v,[[0,0,-dx,0,1,1,0],[t,0,-dx,0,1,1,0],[t+4,0,-f(.7*dx)],[t+11],[100]]))
  const build=install(base,255,12,59)+install(base,385,13,59)+
   install(slab,125,19,68)+install(slab,385,21,68)+install(slab,255,26,93)+
   wink(254,203,35,1)+wink(384,246,35,.94)
  const walker=parade(81,221,.621,471,42,98,8,()=>jacket(3)+grasp(3)+g(0,115,bundle('red'),1.35)+g(0,119,fingers(),1.23)+face(3,true,90))
  const shower=pattern('rain',83,104,
    l('M19 5L6 33M72 21L54 61M43 65L29 96','#d6f4f3',2.7)+l('M21 67L15 79M53 10L49 21M81 68L78 77','#a4cbcf',2))
  const downpour=reveal(r(0,0,640,360,0,shade('storm'))+
    track(fade(.69,r(-80,-112,810,472,0,shower)),[[0],[18,-44,108],[100,-44,108]],true),10,29,false)
  const foam=track(ripple,[[0,325,172],[39,326,219],[70,330,308],[100,331,341]],true)
  return sun+tide+channels+foam+banks+debris+flood+build+downpour+walker
 }
 function pennant(){
  // The colors and timing are invented signals for the activity.
  const pole=r(-7,-164,14,235,5,shade('wood','h'),ink,2.7)+
   r(-10,-164,20,12,3,shade('gold'),earth,2.4)+e(0,-169,10,10,shade('gold','c'),earth,2.1)
  const flag=p('M6 0Q39-17 77-4Q120 11 145-8Q138 9 119 23Q130 39 146 51Q124 79 73 61Q44 50 6 69Z',shade('red','d'),wine,3)+
   p('M19-1Q68-10 85 7L71 56Q33 48 19 57Z','#ea553c')+
   l('M12 7Q40-9 80 4Q103 15 131 6M12 59Q42 45 77 56Q111 69 133 52',pale,4)+
   l('M23 21Q54 7 89 24M79 40Q103 54 124 43','#f99853',3.7)+
   l('M14 5L14 61',gold,3)+rep(3,i=>r(-8,i*27+4,23,7,2,pale,earth,1.7))
  const silk=track(flag,[[0,0,0,34,.42,1.07],[7,0,0,34,.42,1.07],[21,0,0,-7,.57,.92],[33,0,0,2,.69,.92],
   [49,0,0,-3],[69,0,0,3,.95,1],[86,0,0,-3],[100]],false,'Y')
  return pole+g(0,-140,silk)
 }
 function flag(){
  const fence=stamp('timberFence',()=>r(-37,-31,74,8,1,shade('cedar'),earth,2)+r(-38,-14,76,8,1,shade('wood'),earth,2)+
   p('M-7 4V-39L0-46L7-39V4Z',shade('elm','h'),earth,2)+l('M-3-35V0',pale,2)+dot(0,-27,2,gold))
  const yard=horizon(147,527)+grove(627,160,.98)+grove(32,150,.8)+grove(555,178,.5)+
   r(0,214,640,146,0,shade('field'))+
   rep(10,i=>g(72*i,218,fence))+
   p('M0 220L165 229L217 242L287 243L221 260L0 271ZM385 232L527 224L640 218V259Z','#dc9c544d')+
   l('M0 346H640M210 280H352M401 267H611M294 316H589M252 235H370',cream,3)+
   l('M20 338H239M299 325H379M144 270H272M411 250H491M522 342H616','#c98a53',2.6)+
   rep(6,i=>g(185+83*i,312,e(0,0,17,4,'#d18e4d5c',null,2,-12)))+
   grass(24,232,.8)+grass(618,241,1)+grass(601,239,.77)
  const dust=stamp('dust',()=>p('M-41 1Q-58-8-42-15Q-38-28-16-20Q-8-16-14-10Q4-13 9-2Z','#ffedc7')+
   l('M-54-4H-19M-63-16H-51M-30 6H8','#fff3ce',3))
  const file=(x,uniform)=>{
   const suit=stamp('uniform'+uniform,()=>armor(uniform))
   const wave=sway=>g(53,78,sway(g(0,0,arm(uniform,'hold'),.56,58),15))+
    suit+g(-56,82,sway(g(0,0,arm(uniform,'hold'),.73,51),-18))+
    stamp('helmetOn'+uniform,()=>face(uniform===1?6:5))
   return parade(x,294,.635,150,30,90,4,wave,true)
  }
  const tread=rep(4,i=>{
   const t=31+i*15
   return g(242+i*38,295,track(dust,[[0,0,0,0,.28,.28,0],[t,0,0,0,.28,.28,0],[t+7,-12,-4,0,.67,.65,.86],[t+20,-32,-10,0,1,1,0],[100,-32,-10,0,1,1,0]]))
  })
  const legs=g(0,243,g(-22,0,boot(true))+g(22,0,boot(true)))
  const officer=g(67,148,legs+armor(0)+g(-55,87,arm(0,'hold'),.66,57)+
   track(face(5),[[0],[7],[19,2,-2,-6],[42,3,-3,-3],[84,0,3,3],[100]]),.75)
  const hold=[[0,144,254],[7,144,254],[22,150,157],[27,147,162],[100,147,162]]
  const reach=hold.map(([t,u,v])=>[t,0,0,f(Math.atan2(v-207,u-91)*180/Math.PI),f(Math.hypot(u-91,v-207)/94),.70])
  const raise=g(91,207,track(arm(0,'none'),reach))+track(g(0,0,pennant(),.84)+g(-12,0,grip(),.7),hold)
  const call=flash(doubleLine('M207 23L210 10M237 31L249 17M264 47L286 38',4),18,41)
  return yard+e(72,330,70,10,'#6c332259')+tread+file(276,1)+file(408,2)+officer+raise+call
 }
 function pineTree(x,y,s=1){
  return stamp('pineTree',()=>{
   const canopy=()=>p('M-36 0Q-47-9-32-14Q-31-28-12-23Q-4-36 10-28Q20-28 21-18Q38-24 37-8Q48 1 26 6Q20 16 5 8Q-14 17-17 9Q-31 10-36 0Z','#156659',deep,1.9)+
    p('M-33-10Q-29-22-16-18Q-5-33 6-25Q14-26 17-20Q5-22 0-12Q-17-14-20-8Z','#70af6b')+
    l('M-25-13L-17-15M-9-19L-5-23M16-16L20-11M22-5L27-8','#dfe088',2.7)
   return p('M-12 7L3-37L-35-58L1-47L-16-98L12-48L39-68L18-41L1 4Z',chest,earth,3)+
     stamp('crown',canopy,-7,-81)+stamp('crown',canopy,-36,-49,.82)+stamp('crown',canopy,32,-60,.79)
  },x,y,s)
 }
 function beacon(){
  // The first plume stays above its own stack. Its neighbour lights a second,
  // independent signal after looking across the valley (Sejong 15, 6/23).
  const gorge=horizon(217,324)+
   p('M0 192Q73 160 141 184L217 206L250 201L292 222Q327 201 369 200L403 187L449 201L507 193L640 230V345H0Z',shade('dayFog'))+
   p('M176 235Q284 213 321 237Q288 251 269 269L318 278Q243 291 200 310L247 317L300 322V360H150Z','#87c7c2')+
   l('M196 236H274M249 248H287M216 279H262M172 307H231M235 326H265','#fff3c8',3)+
   p('M0 165L63 161L86 167L147 158L167 166L192 177L218 207L248 232L257 240L213 244L206 253L152 262L165 273L202 289L173 296L126 317L148 360H0Z',shade('pine'))+
   p('M0 171L86 156L177 165L215 207L177 196L152 203L89 191L60 208L0 214Z','#c0ca66')+
   p('M119 202L136 190L145 195L166 188L180 192L207 225L194 221L205 243L174 226L153 237L108 233Z','#638d79')+
   p('M136 190L129 217L145 238L154 204L171 230L167 188L179 208L190 218L177 191L167 187L150 195Z','#c7c897')+
   pineTree(6,171,.78)+pineTree(50,171,.43)+pineTree(179,185,.35)+
   p('M0 305Q-4 265 26 271Q51 242 80 266Q111 258 122 280Q156 281 161 315L173 360H0Z','#146864')+
   pineTree(90,340,.72)+grove(3,305,1.12)+
   p('M130 360Q171 327 226 327Q259 289 306 292L366 271Q389 255 433 266L584 252L640 223V360Z',shade('pine'))+
   p('M201 360L255 316L310 304Q362 267 459 274L620 249L644 265V360Z','#9ba74f')+
   p('M258 327C324 268 398 283 496 272Q588 259 640 304L640 330L549 345L434 324L346 335Z',shade('field'))+
   l('M301 320H392M499 321H600M515 331H578',cream,2.8)+pineTree(642,282,.76)
  const rock=stamp('mound',()=>e(0,0,92,14,'#69393263')+
   p('M-72-9L-56-77Q0-93 56-77L72-9Q20 15-72-9Z',shade('dusk','d'),earth,3.3)+
   p('M-68-10L-55-75Q-16-68 22-76L40-2Q-27 1-68-10Z',shade('lip'))+
   p('M-81 1L-76-16Q0-1 76-16L81 1Q0 22-81 1Z',shade('dusk','h'),earth,3)+
   l('M-59-54Q0-40 59-54M-64-33Q0-20 64-33M-20-65L-21-49M18-66L19-49M-34-50L-36-29M0-47V-27M37-50L39-29M-48-30L-51-12M-14-28L-16-9M16-28L18-9M49-31L52-12M-33-8V7M1-6V10M32-8V7',earth,2.4)+
   l('M-56-51L-40-48M-27-47L-6-45M-62-30L-43-27M-29-26H-5M-71-12L-42-8',cream,2.7)+
   p('M-66-85Q0-104 66-85V-67Q0-50-66-67Z',shade('stone','h'),earth,3.2)+
   e(0,-85,66,14.5,shade('stone'),earth,3)+e(0,-84,49,8,'#412a2c',chest,2.4)+
   l('M-60-76V-66M-32-72V-62M5-69V-60M40-72V-63M60-77V-67',chest,2.5))
  const plume=stamp('plume',()=>p('M-21 1Q-17-12-23-23C-40-30-35-47-20-56Q-35-63-24-80Q-10-91-2-95C-17-115-1-135 20-134Q23-163 52-155Q69-168 86-146Q122-144 111-115Q109-93 75-96Q75-77 51-78Q21-76 24-65C46-58 44-31 26-31Q18-17 24 1Z',shade('smoke'),deep,2.3)+
   p('M-21-49Q-4-55-5-76Q-4-87 16-94C5-122 34-119 33-133Q49-152 73-135Q42-138 45-117C15-113 19-101 18-93Q44-88 38-80Q18-83 9-75C-2-63 11-38-21-49Z','#66737b')+
   l('M7-120Q16-131 32-128M43-143Q54-149 66-141M83-135Q97-133 92-119M-15-69Q-14-79-5-80M-20-36Q-11-28 1-38M14-52Q28-48 18-39','#92a2a2',3.3)+
   dot(112,-153,5.5,'#53636c')+dot(126,-113,7,'#47515c')+dot(88,-171,4,'#62717b'))
  const far=g(112,168,rock+g(0,-84,track(plume,[[0,0,0,1,.79,.72],[19,0,0,-1,1.04,.98],[47,0,0,-3,1.07,1],[72,0,0,3,.98,.95],[100,0,0,2,1,.96]])),.62)
  const near=g(501,301,rock+g(0,-84,track(plume,[[0,0,0,0,.1,.02,0],[48,0,0,0,.1,.02,0],[56,0,0,-5,.41,.33],[84,0,0,-3,.93,1.08],[100]])))
  const body=e(0,243,67,12,'#7333254f')+
   g(0,243,g(-21,0,boot(true))+g(21,0,boot(true)))+armor(1)
  const look=track(face(6),[[0,0,0,0,-1,1],[16,0,-5,4,-1,1],[29,0,0,2,-1,1],[34,0,5,-3,-1,1],[34.01,0,5,3],[41,0,-2,1],[78,0,-4,-5],[100,0,-7,-5]])
  const brow=g(-55,80,track(g(0,0,arm(1,'none'),'1.04 .66')+g(92,0,track(openHand(),[[0,0,0,106],[25,0,0,106],[43,0,0,240],[100,0,0,240]]),.92),[[0,0,0,-108],[25,0,0,-108],[43,0,0,-235],[100,0,0,-235]]))
  const raise=g(47,77,track(g(0,0,arm(1),.69),[[0,0,0,69],[33,0,0,69],[46,0,0,-13],[69,0,0,-13],[93,0,0,55],[100,0,0,55]]))
  const sentry=g(365,186,raise+body+look+brow,.48)
  const signal=flash(doubleLine('M326 130L311 112M313 149L288 143M313 167L291 175',4),15,36)+
   flash(doubleLine('M455 203L440 182M479 186L470 167M535 191L548 171',4),48,69)
  return gorge+far+near+sentry+signal+grass(272,332,.92)+grass(410,324,.84)+grass(609,331,1.3)+
   g(594,347,flower(0,0,1.11)+flower(29,-7,.8))
 }
 function night(){
  // A generic city gate. Its watch, lighting and wall are a staged illustration.
  const star=stamp('star',()=>p('M-1-9Q0-1 7 0Q0 1 0 9Q-1 1-7 0Q-1-1-1-9Z','#ffedaa'))
  const sky=r(0,0,640,360,0,shade('darkSky'))+
   dot(81,56,48,'#d4d49124')+dot(81,56,40,'#f0c98a4a')+dot(81,56,32,'#fff1b6')+
   e(95,51,5,6,'#fad9a1')+e(72,68,9,6,'#f8da9f')+
   g(139,30,star,.74)+g(27,109,star,.69)+g(102,91,star,.5)+g(18,24,star)+g(178,48,star,.6)+
   rep(15,i=>dot(5+(i*73)%183,7+(i*17)%139,1.2,'#ffeab4'))+
   p('M0 106Q28 91 46 100Q57 86 72 97Q94 100 95 105ZM125 66Q134 47 156 59Q170 58 177 67Z','#a2bbd264')+
   p('M0 165L32 142L62 154L101 103L122 127L153 103L200 150V236H0Z','#264968')
  const stone=pattern('Night',88,56,r(0,0,88,56,0,shade('nightStone'))+
   l('M0 0H88M0 28H88M1 0V28M44 28V56','#192a42',3.2)+l('M4 3H83M0 31H40M49 31H88','#7c90a3',1.9)+
   l('M33 14H43M54 44H76M9 48H21','#37526b',2.7))
  const bars=pattern('highWindows',21,30,r(0,0,21,30,0,shade('lamp'))+
   l('M0 4H21M0 25H21M4 0V30M15 0V30','#793737',3))
  const beam=stamp('roofBeam',()=>r(-7,0,14,64,0,shade('cinnabar','h'),deep,2.7)+
   p('M-20 8H20L14 22H-14Z',jade,deep)+l('M-16 14H16',gold,2.4))
  const wall=r(0,211,263,84,0,stone,deep,2.7)+r(0,205,222,13,2,shade('glaze'),deep,2.4)+
   rep(5,i=>r(i*46-4,190,34,16,1,stone,deep,2))+
   r(213,0,427,73,1,'#6d2134')+r(224,16,416,29,1,bars,deep,3)+
   rep(6,i=>g(225+82*i,0,beam))+
   p('M167-10L640-23V27Q302 32 167-10Z',shade('tile'),deep,3)+
   l('M171 0Q307 36 640 26',deep,14)+l('M171 0Q307 36 640 26',jade,9)+
   l('M179-1Q307 34 640 24',pale,2.3)+
   r(192,61,452,247,0,stone,deep,3)+r(184,50,460,17,2,shade('tile'),deep,2.6)+
   l('M189 53H640','#92b9be',2.7)
  const path=r(0,294,640,66,0,shade('nightSoil'))+
   l('M0 294H640M0 314H640M0 349H640M289 294L230 360M443 314L449 360M546 294L615 360M57 294L-13 360','#192339',2.5)+
   l('M259 317H381M427 317H487M507 352H640M0 353H114M228 296H314','#627893',2.6)+
   g(406,294,track(p('M-106 0H106L165 66H-165Z','#fce49260'),[[0,0,0,0,.5,1],[9,0,0,0,.5,1],[53,0,0,0,0,1],[100,0,0,0,0,1]]))
  const throat='M300 294V198A106 106 0 0 1 512 198V294Z'
  const distant=r(288,87,247,207,0,'#1c233b')+r(341,135,129,159,0,shade('darkSky'))+
   p('M315 253L345 216L376 233L403 202L450 235L467 208L513 249V294H315Z','#1b384d')+
   p('M320 269L361 246H454L492 271V299H321Z','#964a40')+
   r(333,256,156,15,1,bars,earth,2)+
   p('M320 248L372 225H446L492 248L449 254H369Z',shade('glaze'),deep,3)+
   r(288,276,240,19,0,'#d09454')+g(396,174,star,.84)+g(426,158,star,.53)
  const pin=stamp('tack',()=>dot(0,0,5,shade('brass','c'),earth,1.8)+dot(-1,-1,1.9,pale))
  const leaf=stamp('outerDoor',()=>r(0,72,106,222,0,shade('cinnabar','h'),deep,3)+
   l('M26 78V290M53 78V290M80 78V290M101 81V290','#721f2c',2.4)+
   l('M29 78V287M56 78V287M83 78V287','#f69f68',1.7)+
   rep(3,j=>g(0,140+62*j,r(-1,-9,106,18,2,shade('iron'),deep,2.5)+
    rep(4,i=>g(13+26*i,0,pin))))+
   dot(84,206,16,shade('brass','h'),earth,3)+
   e(84,224,13,16,'none',deep,6.8)+e(84,224,13,16,'none',gold,3.3)+dot(84,207,5,shade('steel'),deep,2))
  const closing=track(leaf,[[0,0,0,-21,.5,1],[9,0,0,-21,.5,1],[53],[100]],false,'Y')
  const doors=crop('throat',p(throat),distant+g(300,0,closing)+g(512,0,closing,'-1 1'))
  const arch=l('M284 294V198A122 122 0 0 1 528 198V294','#192339',38)+
   l('M284 294V198A122 122 0 0 1 528 198V294','#a3b1bb',31)+
   l('M273 292V198A133 133 0 0 1 539 198V292','#e8d6bc',3)+
   l('M295 292V198A111 111 0 0 1 517 198V292','#75839a',5)+
   rep(12,i=>g(406,198,l('M0-140V-105','#344763',2.9),1,f(-90+i*180/11)))+
   l('M266 232H300M266 263H300M512 232H546M512 263H546','#2a415b',3)
  const sill=stamp('gateFoot',()=>r(-21,-14,42,16,2,'#7f8fa6','#233750',3)+l('M-17-11H16','#e6ccb5',2.4))
  const closed=flash(doubleLine('M381 158L364 139M405 153V129M429 157L444 137',3.8),52,70)
  const pole=g(35,0,p('M-8 86L0 42L8 86Z',shade('steel','h'),deep,2.5)+l('M0 48V86',cream,2)+
   r(-5,83,10,245,2,shade('wood','h'),deep,2.4)+r(-8,83,16,13,3,shade('brass'),earth,2)+
   p('M-7 97Q-24 104-21 130L-16 124L-11 138Q-14 113 2 98Z',shade('red'),wine,2))
  const footing=g(0,243,g(-23,0,boot(true))+g(23,0,boot(true)))
  const head=track(face(5),[[0],[39,0,-4,-3],[57,0,4,4],[63,0,2,1],[63.01,0,2,0,-1,1],[80,0,-4,-2,-1,1],[100,0,0,0,-1,1]])
  const guard=e(132,328,89,18,'#15193292')+
   g(134,145,footing+armor(1)+head+g(-51,85,arm(1,'none'),.84,158),.75)+pole+
   g(48,231,grip(),'-.71 .71')
  const glow=g(0,62,dot(0,0,115,shade('glow','c')))
  const lamp=l('M-21 32L0 1L21 32',earth,3)+
   p('M-16 25Q-48 44-23 85Q-2 98 23 84Q44 45 17 25Z',shade('lantern','h'),wine,3)+
   l('M-11 29Q-25 60-12 87M12 29Q22 60 12 87M-26 43Q0 49 27 43M-28 73Q0 79 26 73','#b86735',1.8)+
   r(-23,24,46,9,1,shade('iron'),earth,2.4)+r(-25,83,50,9,1,shade('iron'),earth,2.4)+
   l('M0 92V113M-4 96L-8 109M4 96L8 109',red,3)+dot(0,97,4,shade('gold'))
  const gripAt=[[0,223,198],[45,223,198],[70,218,152],[89,218,155],[100,218,155]]
  const reach=gripAt.map(([t,x,y])=>[t,0,0,f(Math.atan2(y-204,x-162)*180/Math.PI),f(Math.hypot(x-162,y-204)/95),.62])
  const light=track(glow,gripAt)+g(162,204,track(arm(1,'none'),reach))+
   track(lamp+g(-13,0,grip(),.66),gripAt)
  return sky+wall+path+doors+'<g stroke-linecap="butt">'+arch+'</g>'+g(284,294,sill)+g(528,294,sill)+closed+guard+light
 }
 function measure(){
  // No capacity is asserted. The wood measure, pole and collecting tray
  // expose the difference between a heaped and a level fill.
  const sack=stamp('fullSack',()=>p('M-32-106Q-43-147-15-140Q4-148 34-135Q49-131 32-101Q94-23 66 25Q11 42-64 27Q-100-18-32-106Z',shade('buff'),chest,3)+
   p('M-57-17Q21 2 65-17L68 5Q2 23-64 6Z','#c38847')+
   r(-36,-108,74,12,4,shade('elm'),earth,2.5)+
   l('M-15-90Q-43-57-40-36M-1-94Q16-70 48-56M-27-132L-12-110M15-128L10-110',chest,2.8)+
   l('M-26-119L-19-113M-31-104H26M-31-76L-41-58M-47-3L-8 1',cream,3))
  const lattice=pattern('grainShop',29,29,r(0,0,29,29,0,'#ffdea0')+l('M0 13H29M13 0V29',chest,4))
  const shop=r(0,0,640,235,0,shade('pine'))+
   r(0,0,640,135,0,'#357c71')+rep(5,i=>r(i*143,0,13,161,0,'#184c51'))+
   r(0,0,162,103,1,lattice,earth,3)+r(488,0,152,103,1,lattice,earth,3)+
   r(0,98,640,22,1,shade('wood'),earth,3)+l('M0 102H640','#feb05d',3)+
   g(19,181,sack,.9)+g(595,177,sack,.87)+boards(180)+
   p('M0 0H640V185H0Z','#222f3e33')
  const tray=p('M24 321L154 190H634V241L555 343H24Z',shade('wood'),earth,3)+
   p('M24 323L154 190H634L556 324Z',shade('cedar'),earth,3)+
   p('M44 316L161 200H615L549 316Z',shade('tray'),earth,2.8)+
   l('M28 329H551M585 268L622 207M66 303L153 218','#ffd178',3)+
   l('M34 337H62M106 337H284M357 336H500',chest,2.1)+
   e(279,294,198,18,'#451e268a')
  const corner=stamp('boundCorner',()=>p('M0 0H55V12H25V31H0Z',shade('steel'),deep,2.3)+
   l('M4 4H48M4 8V25','#82bbb2',2.2)+dot(14,16,4.1,shade('brass','c'),earth,1.4)+dot(40,6,2.7,gold,earth,1.4))
  const box=p('M125 195H435L525 105V216L435 306H125Z',shade('elm','h'),earth,3.5)+
   r(125,195,310,111,0,shade('binFront'),earth,3)+
   p('M435 288L521 202V215L435 301Z',chest)+
   l('M438 214L522 130M442 282L516 208M137 206H428M133 281H429',earth,3)+
   l('M148 212H394M160 291H398M448 211L511 149M461 242L511 192','#ffbe67',3)+
   l('M163 229Q197 219 241 229T325 228M286 261C339 250 345 236 398 251M183 263H255M147 249H210M341 223H403','#ffac5b',2.4)+
   l('M245 253Q284 223 333 241Q284 238 245 253M139 277H411M161 258L206 255M155 236H240M268 272L399 261M451 232L510 173',chest,2)+
   g(126,197,corner)+g(434,197,corner,'-1 1')+g(126,305,corner,'1 -1')+g(434,305,corner,'-1 -1')+
   p('M125 195L215 105H525L435 195Z',shade('cut'),earth,3.3)+l('M137 191H431L513 109M159 168L217 109H446','#fff0b0',3)
  const rice=stamp('kernel',()=>p('M-9-1C-8-6 2-6 7-4Q13 0 7 3Q1 6-6 3Q-10 2-9-1Z',shade('polished'),chest,1.2)+l('M-4-2H5','#fffdf0',2.2))
  const texture=pattern('kernels',76,43,r(0,0,76,43,0,'#f5d799')+
   [[8,7,-22],[27,6,13],[46,7,-27],[66,5,15],[1,21,-31],[77,21,-31],[17,21,40],[34,18,-10],[55,18,-31],[66,24,27],[11,35,8],[29,34,-27],[43,29,43],[55,35,-18],[74,37,-30],[-2,37,-30]].map(([x,y,a])=>g(x,y,rice,.95,a)).join(''))
  const level=p('M150 183L216 117H488L422 183Z',texture,earth,2.6)
  const crest='M158 178Q160 161 180 154Q182 138 195 140Q201 124 218 121Q221 105 235 104Q232 92 252 90Q260 69 275 72Q286 52 303 52Q309 38 325 45Q336 24 352 43Q377 34 386 53Q406 49 414 68Q434 66 445 87Q455 83 464 105L486 124Q393 164 320 175Z'
  const heap=p(crest,texture,chest,2)+
   p('M164 178Q231 164 298 129Q396 110 447 87L485 124Q420 162 353 173Z','#cc884228')+
   g(220,120,rice,1.21,-41)+g(286,66,rice,1.1,-17)+g(345,38,rice,1.09,23)+g(404,59,rice,1.06,29)+g(474,113,rice,1,43)
  // The lower moving edge runs on both rims. Equal and opposite translations
  // keep the remaining mound stationary under the moving cut plane.
  const travel=[[0,124],[9,124],[73,448],[100,448]]
  const advance=travel.map(([t,x])=>[t,-x])
  const cut=p('M229 0Q116 70 90 105L0 195V360H640V0Z')
  const excess=track(crop('excess',cut,track(heap,advance,true)),travel,true)
  const front=p('M10 183Q10 175 24 168Q21 157 38 151Q29 137 49 132Q43 120 69 115Q58 93 86 91Q80 79 101 74Q112 49 128 69Q149 61 150 82Q167 100 150 115Q131 130 109 138Q64 164 10 183Z',texture,chest,1.9)+
   g(103,76,rice,.95,-25)+g(128,73,rice,.88,27)+g(84,112,rice,1,36)
  const heapFront=g(51,144,track(g(-51,-144,front),
   [[0,0,0,0,0],[18,0,0,0,0],[35,0,0,0,.91],[47,0,0,0,.96],[59,0,0,0,.69],[70,0,0,0,.46],[74,8,15,0,0],[100,8,15,0,0]]))
  const pole=p('M-45 203L80 78H102V96L-23 221H-45Z',shade('elm'),earth,2.7)+
   p('M-45 203L80 78H102L-23 203Z',shade('cut'),earth,2.2)+
   l('M-33 198L81 84M-10 177L35 132M42 125L66 101','#fff4b3',2.8)+
   l('M-16 202L72 114M35 158L97 96',chest,2)+
   p('M-45 203H-23V221H-45Z',shade('cut'),earth,2.4)+
   p('M-43 201L-23 181H-1V199L-21 219V201ZM61 97L72 86H94V104L83 115V97Z',shade('jade','d'),deep,2.3)+
   l('M-35 197L-24 186H-9M69 94L73 90H89',pale,2)
  const swipe=track(heapFront+pole,travel,true)
  const spill=rep(9,i=>{
   const begin=54+i*2,x=f(124+(begin-9)*324/64+75),y=114+i%3*8
   const grain=g(0,0,rice,1.02,17*i)+g(12,8,rice,.91,-13*i)+g(-11,15,rice,.91,28*i)
   const rest=488+(i*29)%39,base=283+(i*53)%11
   return track(grain,[[0,x,y,0,0],[begin,x,y,0,0],[begin+3,x+11,y-5,-13,.86],[begin+10,rest-8,165,91],[begin+17,rest,base,176],[begin+20,rest+2,base-6,219],[begin+24,rest+5,base,234],[100,rest+5,base,234]],true)
  })
  const caught=g(511,300,track(p('M-66 5Q-61-15-48-14Q-42-32-28-31Q-13-52 3-38Q18-49 24-28Q38-24 42-17Q53-6 56 2Z',texture,chest,2.2),
   [[0,0,0,0,0],[68,0,0,0,0],[80,0,0,0,.64,.53],[96],[100]]))
  const stray=g(88,298,rice,1,24)+g(112,311,rice,.96,-29)+g(98,276,rice,.99,-14)
  return shop+tray+box+level+excess+swipe+caught+spill+stray+
   spark(244,136,79,.9)+wink(398,175,75,.92)
 }
 const content=({axle,joint,bridgeFix,flag,beacon,night,measure})[id]()
 const animation=rules.length?'<style>@media (prefers-reduced-motion:no-preference){'+rules.join('')+'}</style>':''
 return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360" id="'+root('plate')+'" aria-hidden="true" focusable="false" overflow="hidden" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><defs>'+[...defs.values()].join('')+'</defs>'+animation+content+'</svg>'
}
