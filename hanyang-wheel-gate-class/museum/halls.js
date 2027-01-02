// Hanyang 1434 palace atlas. Educational sections and examples.
// Reuses this project's roof landscape, birds and trim and council SVG helpers.
const scenes=["arch","doors","railing","waterway","dais","pillars","bracket","rank"]
const ink='#153d49',deep='#102e3d',jade='#13655e',jade2='#289381'
const cream='#fff3cf',pale='#fbd692',gold='#ecac46',red='#c44434',wine='#792032'
const earth='#673726',chest='#8f552d',line='#7e432e'
const cloth=[
 ['red', '#8a2131','#ed8654','#ffc676'],
 null,
 ['jade','#134d4c','#76c4a4','#c9e292']
]
const palettes={
 stone:['#fff6da','#ecd5ac','#c3a380'],lip:['#fff4d8','#d4b990','#b69b7f'],
 dusk:['#dec3a0','#b89674','#956e58'],ground:['#efc891','#ffe2ac','#f3bd73'],
 arch:['#fffbe2','#f5deb0','#dba674'],keystone:['#fff394','#ffc454','#e59035'],
 brass:['#fff6aa','#f4bf53','#b4752d','#824124'],cedar:['#f7bc69','#d9803b','#944a29'],
 cinnabar:['#74342f','#d7523a','#e66648','#b44333','#792e30'],
 lacquer:['#9b322a','#db5639','#ed6941','#af332f'],iron:['#547779','#364e5e','#202e40'],
 pine:['#184555','#45a277','#77b454'],sea:['#12675d','#34aa9c','#8cddc2'],
 glaze:['#315368','#609294','#23566a','#123046'],mint:['#ade5b4','#48b59a','#197063'],
 buff:['#fff5cc','#f0bf7d','#a9592b'],
 river:['#137e83','#4bbcb3','#9edcc5'],
 tile:['#498386','#315863','#1c384e'],
 gold:['#fff0a2','#edac4a','#b86c29'],
 skin:['#fff3c8','#ffdaa9','#f8bc88','#df8d61'],ear:['#ffdfad','#f19066'],
 blush:['#ef785f','#fa977e','#ffc397'],hair:['#342734','#4d3841','#241e2b'],hat:['#49506a','#2b2c44','#1e1c31'],
 eye:['#241c2a','#2a1c25','#905132'],sash:['#3c2632','#623737','#352331'],
 jade:['#85d7bc','#35ac95','#187768','#12504f'],
 red:['#ff9062','#ec5541','#bf3032','#821f31'],
 wood:['#df9d4e','#bc6634','#853821'],
 mouth:['#511e2c','#c34442'],paper:['#fff8d9','#fff3c6','#f3d994']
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

export function halls(id,on=false,uid='halls'){
 if(typeof id!=='string'||!scenes.includes(id))return ''
 // Different scene indexes cover shared initials. Use distinct uid values for simultaneous copies.
 const safe=Array.from(String(uid),c=>/[a-z0-9-]/i.test(c)?c:'_'+c.codePointAt(0).toString(16)+'_').join('')
 const prefix='hp'+scenes.indexOf(id)+(+!!on)+'_'+safe+'_',names=new Map()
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

 const dark=deep,paper='#fff7d7',aqua='#95e3c4'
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
 function horizon(h=163,moon=512,overcast=false) {
  const {gradient,symbol,use}=A
  const sky=gradient('air',overcast?['#4789a7','#a1d1d7:.4','#fff0ce:.82']:['#61b9de','#afebeb:.35','#fff0c3:.75'])
  const light=overcast?'#ddf1e9':'#fff8df'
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
  return box(0,0,640,360,sky)+(overcast?'':dot(moon,62,41,'#ffedbe50')+dot(moon,62,34,'#fff1bd81')+dot(moon,62,27,'#fff4c7'))
   +veil(overcast?.82:.92,use('c',moon-107,75,'.85 .73')+use('c',moon+83,47,'.72 .7')+use('c',moon>300?112:516,55,'1.5 1')+use('c',300,108,'.72 .56'))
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
 function bird(x,y,k=1,r=0,perched=false,flip=false){
  const {has,symbol,use}=A
  const key=perched?'b':'f'
  if(!has(key)){
   // White belly, rust throat and split tail of a barn swallow.
   const tail=perched?'M-7-17L-48 0-24-3-45 10-1-8Z':'M-14 0L-58-12-36 3-54 17-5 7Z'
   const wing=perched?'M8-17C-7-20-21-10-34-4Q-13-2 3-9Z':'M5-3C3-25-26-43-54-35C-35-28-29-12-21-5Q-14 2 0 2Z'
   const face=dot(11,-5,13,'#223751',dark,2.4)
    +p('M-1-5Q10-3 20-11Q28-4 19 4L4 7Z','#ed6542')
    +p('M16-1Q8 2 1-1Q9 8 17 4Z','#ffac71')
    +p('M21-6L35-3 22 0Z','#fcc650',dark,1.8)
    +dot(14,-8,4.1,paper)+dot(14.6,-8,3,dark)+dot(15.5,-9,1.2,'white')
   const body=p('M-31 2Q-23-6-10-9Q16-12 20-2C18 12-8 19-31 2Z','#fff4d1',dark,2.4)
    +p('M-31 3Q-26-12-2-11L6-5Q-8-6-15 7Z','#263c58')
   const back=perched?l('M-6-7L-8 0H-2M4-7L1 0H6','#863b2e',2.4):p('M-5-1C-20 14-15 21-34 39Q-6 31 5-5Z','#1b344e',dark,2.5)
   const gleam=perched?'M-17-10Q-10-16-3-15':'M-7-16Q-15-26-32-29M-15-14L-26-23'
   symbol(key,p(tail,'#213850',dark,2)+back+g(0,perched?-15:0,body+face)+p(wing,'#244465',dark,2.3)+l(gleam,'#609db5',3))
  }
  return use(key,x,y,flip?f(-k)+' '+k:k,r)
 }
 function pearl(x,y,k){
  const {symbol,has,use}=A
  if(!has('pearl'))symbol('pearl',
   dot(0,0,22,'#104f52',ink,2.4)+dot(0,0,17,'#5daf91',paper,1.8)+
   p('M0-7C10-20 18-7 8 0C20 8 9 18 0 8C-10 19-18 8-8 0C-19-9-8-19 0-7Z','#e55442',ink,2)+dot(0,0,5.2,gold,paper,1.4))
  return use('pearl',x,y,k)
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

 function roofLine(x,y,z=1){
  return stamp('roofLine',()=>{
   const rays=rep(35,i=>{
    const t=(i-17)/17
    return 'M'+f(t*78)+' '+f(-47-5*t*t)+'Q'+f(t*114)+' '+f(-19-t*t*14)+' '+f(t*168)+' '+f(9-t*t*14)
   })
   const bells=rep(35,i=>{
    const t=(i-17)/17
    return 'M'+f(t*168-2)+' '+f(10-t*t*14)+'h4'
   })
   const finial=stamp('dragonTip',()=>p('M63-53L80-53Q75-65 84-63Q92-60 88-53Q98-44 116-38L112-35L75-48Z',shade('glaze'),dark,2.7)+
    l('M81-59L85-57M89-49Q99-43 107-41','#b9d2c6',2.1))
   return r(-153,5,306,19,0,jade,dark,2.7)+
    l('M-153 22H153',red,5)+l('M-153 19H153',gold,2)+
    p('M-182-14Q-136-8-84-52Q-21-46 84-52Q135-9 182-14L166 6Q0 25-166 6Z',shade('glaze'),dark,3.2)+
    l(rays,'#91bdba',1.7)+
    l('M-187-15Q-151 12 0 10T187-15M-82-54Q0-49 82-54',dark,8)+
    l('M-187-18Q-151 9 0 7T187-18M-82-57Q0-52 82-57','#bfd9c8',2.6)+
    l(bells,'#66a6a5',3.5)+
    finial+mirror(0,finial)+l('M-178-14l-3-9 9 6 5-4 1 6M178-14l3-9-9 6-5-4-1 6',dark,4)
  },x,y,z)
 }
 function hallWall(x,y,z=1){
  const panes=pattern('doorsOfHall',12,14,r(0,0,12,14,0,'#fbe2aa')+l('M0 0H12M0 0V14M6 0V14',jade,2.3)+l('M0 8H12',chest,1))
  return stamp('hallWall',()=>r(-141,1,282,58,1,shade('lacquer'),earth,3)+
   r(-136,12,272,40,1,panes,ink,2.2)+
   l('M-139 21H139M-139 45H139',chest,4)+
   rep(6,i=>stamp('narrowPost',()=>r(-6,3,12,58,1,shade('cinnabar','h'),earth,2)+
    r(-8,56,16,7,2,shade('stone'),chest,1.6)+
    p('M-14 1H14L9 11H-9Z',jade,ink,2.2)+l('M-10 6H10',pale,2),-136+54.4*i,0))+
   l('M-147 62H147',earth,6)+l('M-147 62H147',cream,3),x,y,z)
 }
 function mainHall(x,y,z=1){
  return stamp('hall',()=>hallWall(0,-132,'.79 .71')+roofLine(0,-146,.84)+
    hallWall(0,-62)+roofLine(0,-84),x,y,z)
 }
 function stoneWall(y=225){
  const cap=pattern('wallCap',16,16,r(0,0,16,16,0,'#375766')+l('M0 0V16M4 0V16','#698e90',2))
  return r(0,y-48,640,48,0,'#f6d8ad')+r(0,y-55,640,11,0,cap,deep,2.4)+
    l('M0 '+(y-41)+'H640M0 '+(y-8)+'H640','#b87550',4)+l('M0 '+(y-35)+'H640',cream,3)
 }
 function paving(y=218,center=320){
  const steps=[0,.14,.33,.61,1]
  return r(0,y,640,360-y,0,shade('ground'))+
   l(rep(5,i=>'M0 '+f(y+(360-y)*steps[i])+'H640')+rep(9,i=>'M'+f(center+(i-4)*96)+' '+y+'L'+f(center+(i-4)*196)+' 366'),'#c28554',1.9)+
   l(rep(4,i=>'M'+(29+i*101)+' '+f(y+(360-y)*steps[i]+3)+'h'+(116+i*17)),'#ffefba',3)
 }
 function masonry(w,h,key='masonry'){
  return pattern(key,w,h,r(0,0,w,h,0,'#d9b993')+
   p('M0 0H'+w+'V'+h/2+'H0Z','#e4cba3')+
   l('M0 0H'+w+'M0 '+h/2+'H'+w+'M0 0V'+h/2+'M'+w/2+' '+h/2+'V'+h,'#866654',3)+
   l('M4 3H'+(w-4)+'M0 '+(h/2+3)+'H'+(w/2-4)+'M'+(w/2+4)+' '+(h/2+3)+'H'+w,'#fff2d2',2.7)+
   l('M8 '+f(h*.28)+'h15M'+f(w*.61)+' '+f(h*.69)+'h9M'+f(w*.24)+' '+f(h*.81)+'h7M'+f(w*.72)+' '+f(h*.34)+'h6','#b99573',2.4))
 }
 function doubleLine(d,w=5,color='#ffeda2',base=earth){
  return l(d,base,w+4)+l(d,color,w)
 }
 function spark(x,y,t,z=1){
  return wink(x,y,t,z)+wink(x+19,y+7,t+4,.57*z)
 }
 function thrust(h=70){
  return stamp('down'+h,()=>p('M-7 0H7V'+(h-19)+'H18L0 '+h+'L-18 '+(h-19)+'H-7Z',shade('gold'),earth,2.7)+
    l('M-2 4V'+(h-14)+'M-9 '+(h-16)+'L0 '+(h-6)+'L9 '+(h-16),cream,3.1))
 }
 function woodenBand(x,y,w){
  const patternBand=pattern('frieze',68,32,r(0,0,68,32,1,jade)+
    p('M0 1L19 6L34 14L49 6L68 1V31L44 22L34 17L24 21L0 31Z',jade2,'#97deb1',2.1)+
    pearl(34,16,.54))
  return g(x,y,r(-w/2,0,w,36,1,'#185252',ink,3)+r(-w/2,4,w,24,0,patternBand,ink,1.8)+
    l('M-'+w/2+' 1h'+w+'M-'+w/2+' 31h'+w,'#ec6842',4)+l('M-'+w/2+' 33h'+w,'#ffd27e',2))
 }
 function pillarHead(x,y,z=1){
  return stamp('capital',()=>p('M-74-7H74L70 4Q69 13 50 13L39 23V31H-39V23L-50 13Q-69 13-70 4Z',shade('mint'),ink,3.5)+
    l('M-64 5H64M-42 15H42M-36 26H36',jade,8)+
    l('M-64 4H64M-44 12H44M-34 21H34',aqua,2.6)+
    l('M-64 0H64M-40 18H40M-35 29H35',gold,2.7)+pearl(0,6,.79),x,y,z)
 }
 function face(who,thanks=false,beat=58){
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
  const expression=
   thanks&&on?reveal(open+small,beat,beat+5,false)+reveal(smile+big,beat,beat+5):open+small
  const beard=who===0||who===1?
   p(who!==1?'M15 18C6 12 0 25-13 19Q-6 33 15 22C25 29 36 25 39 16Q28 24 22 17Z':
    'M15 19Q10 14-2 18Q-15 25-17 31Q-6 25 3 25Q12 25 15 21Q26 26 36 24L44 29Q40 12 15 19',hair,ink,1.5)+
   p(who!==1?'M-1 44Q16 40 29 44Q24 61 14 62Q4 61-1 44Z':'M-38 29Q-21 46 0 43Q15 38 33 44Q46 39 54 26C48 50 32 58 11 66Q-1 63-6 56Q-31 49-38 29Z',hair,ink,2.2)+
   l('M9 46Q8 52 12 55M17 46L16 56M23 47L21 52','#735054',1.3):''
  const wing=stamp('capWing',()=>p('M-44-45Q-74-44-101-48C-118-50-120-67-101-65L-47-57Z',shade('hat'),ink,2.8)+
   l('M-105-61L-69-57M-102-53L-59-49','#6c7082',1.8))
  const hat=stamp('cap',()=>wing+mirror(0,g(0,0,wing,.92))+
   p('M-47-52C-48-89-43-99-12-101C19-102 41-98 43-60Z',shade('hat','h'),ink,3.1)+
   l('M-38-76Q-33-95-23-95M-17-96L-9-96','#787b8c',2.2)+
   p('M-62-27C-62-69-46-76-9-78Q55-84 60-33L59-24Q16-33-47-21Q-61-19-62-27Z',shade('hat'),ink,3.3)+
   l('M-51-43Q-45-69-26-70M-16-69Q-8-42-14-30M31-66Q44-51 43-33','#55576c',2)+
   p('M-62-28Q7-43 59-33L60-23Q16-32-61-18Z','#232033',ink,2.7)+
   l('M-49-26Q11-37 55-29','#6a697c',1.4))
  return head+nose+expression+beard+hat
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
 function shoes(start,end,stride=65,n=8){
  const lower=stamp('boots',()=>p('M-25-102L26-102L16-29L-16-27Z',shade('buff'),ink,3)+
   l('M-12-70L-3-33M3-52L6-33','#b37c5a',2.2)+
   p('M-17-35H17L17-21Q27-16 37-14Q44-2 33 0H-18Z',shade('sash'),ink,3)+
   l('M-16-8H36M-12-25L15-32M-13-32L15-23',pale,2.3))
  const leg=side=>{
   const q=f(stride/2),keys=[[0,side*q],[start,side*q]]
   for(let i=1;i<=n;i++){
    const dx=i%2===1?-side:side,dt=(end-start)/n
    if(dx>0)keys.push([f(start+dt*(i-.5)),0,-18,8])
    keys.push([f(start+dt*i),dx*q])
   }
   return track(lower,[...keys,[100,side*q]],true)
  }
  return g(0,243,leg(-1)+leg(1))
 }
 function carrying(who,smile=false){
  const scroll=r(-63,92,126,45,4,shade('paper'),earth,2.6)+
   r(-64,89,128,11,4,shade('gold'),earth,2.2)+r(-8,88,16,51,1,shade('red','h'),wine,2.2)+
   e(0,108,13,13,shade('gold','c'),earth,2)+flower(0,108,.82)
  return coat(who)+grasp(who)+scroll+g(0,115,fingers())+face(who,smile,90)
 }
 function stepCycle(v,start,end,count=8){
  const bob=[[0],[start]]
  for(let i=1;i<=count;i++){
   bob.push([f(start+(end-start)*(i-.5)/count),0,-5,i%2===1?1:-1])
   bob.push([f(start+(end-start)*i/count)])
  }
  return track(v,bob.concat([[100]]))
 }
 function maple(x,y,z=1,a=0,kind=0){
  return stamp('maple'+kind,()=>p('M-2 9Q-10 9-17 6L-11 3L-22-4L-12-3L-13-13L-5-7L0-22L5-7L13-13L12-3L22-4L11 3L17 6Q10 10 2 9Z',shade(kind?'gold':'red','d'),earth,2.2)+
   l('M0 19V-12M0 5L-10-2M0 5L11-3',kind?earth:'#ffcc62',1.8),x,y,z,a)
 }
 function waves(x,y,z=1){
  return stamp('waves',()=>l('M-52-4Q-42-10-29-5T-4-5M-11 6Q3 0 14 4T40 4M-40 8H-23M1-9H22M30-9H35',cream,2.5)+
    l('M-30 14H16M18-2L34-4M-38 1H-25','#237e80',2),x,y,z)
 }
 function stream(y=274){
  return r(0,y,640,360-y,0,shade('river'))+
   rep(8,i=>g(0,0,waves((i*173)%644,y+20+(i*11)%(342-y),f(.73+.1*(i%4)))))
 }
 function archStone(index){
  const central=index===0
  const s=Math.sin(Math.PI/18),c=Math.cos(Math.PI/18)
  const a=f(182*s),b=f(182*c),u=f(127*s),v=f(127*c),i=f(109*s),j=f(109*c)
  const arc=(width,h,r,dir=1)=>'M-'+width+' -'+h+'A'+r+' '+r+' 0 0 '+dir+' '+width+' -'+h
  const face=arc(a,b,182)+'L'+u+' -'+v+'A127 127 0 0 0 -'+u+' -'+v+'Z'
  const soffit=arc(u,v,127)+'L'+i+' -'+j+'A109 109 0 0 0 -'+i+' -'+j+'Z'
  const shape=p(soffit,central?'#c47c2f':'#876046',earth,2.7)+
   p(face,shade(central?'keystone':index%2?'stone':'arch','d'),central?'#8c411e':'#785442',3.1)+
   l('M-26-175Q0-179 26-175M-25-169L-20-137','#fff9d8',3.3)+
   l('M-17-130Q0-133 18-130L25-168','#98603a8c',3)+
   l(index%2?'M10-141l4-2m-23-14h6m6 5h8':'M-9-145h3m5-16 6-1m-18-3h4','#bb7650',2.3)
  let stone=shape
  if(central){
   const rig=l('M-20-270V-179M20-270V-179',earth,7)+l('M-20-270V-179M20-270V-179',pale,3.2)
   const grips=r(-24,-184,9,10,2,shade('wood'),earth,1.9)+r(15,-184,9,10,2,shade('wood'),earth,1.9)
   stone=track(shape+reveal(rig+grips,41,50,false),[[0,0,-52],[23,0,-52],[44],[100]])
  }else if(Math.abs(index)===1){
   stone=track(shape,[[0,0,-19],[6,0,-19],[22],[100]])
  }
  return g(0,0,stone,1,index*20)
 }
 function archFrame(){
  const rib=p('M-126 0A126 126 0 0 1 126 0H111A111 111 0 0 0-111 0Z',shade('cedar','h'),earth,3)+
   l('M-120 0A120 120 0 0 1 120 0','#ffd790',2.8)
  const fan=rep(7,i=>stamp('brace',()=>r(-5,-114,10,117,1,shade('cedar','h'),earth,2.4)+
   e(0,-106,2.6,2.6,gold,earth,1.2)+l('M0-94V-67',pale,1.9),0,0,1,(i-3)*23))
  const tie=r(-125,-8,250,20,2,shade('wood'),earth,2.7)+
   l('M-120-4H119M-108 4H-68M5 5H76','#ffce76',2.3)+
   rep(5,i=>e(-108+i*54,1,3.4,3.4,shade('gold'),earth,1.7))
  const legs=rep(3,i=>stamp('trestle',()=>r(-8,-48,16,49,2,shade('wood','h'),earth,2.7)+
   l('M-3-41V-8',pale,2.3)+r(-13,-6,26,7,2,chest,earth,2),i*92-92,0))
  const blocks=rep(3,i=>stamp('wedge',()=>p('M-21 57H21L25 66H-23Z',shade('wood'),earth,2.3),i*92-92,0))
  const support=track(fan+rib+tie,[[0],[51],[66,0,29],[100,0,29]])
  return reveal(blocks,48,53,false)+reveal(g(0,58,track(legs,[[0],[51],[66,0,0,0,1,.4],[100,0,0,0,1,.4]]))+support,64,77,false)
 }
 function arch(){
  const bg=horizon(173,449)+grove(25,128,1.3)+grove(534,132,.9)+
   grove(228,255,.85)+grove(406,255,.96)+stoneWall(287)+mainHall(320,287,.5)+paving(287)+
   p('M134 314H260L210 360H64ZM380 314H523L623 360H441Z','#9b694749')
  const face=p('M-333-91H-154L-128-18V68H-333Z',masonry(90,78),'#735343',3)+
   r(-324,-101,172,14,2,shade('lip'),earth,2.7)+l('M-320-98H-158',cream,2.4)+
   r(-323,54,194,16,2,shade('dusk'),earth,2.6)+l('M-322 57H-136',pale,2.4)+
   p('M-127 0H-109V52L-127 67Z','#916048',earth,2.7)+
   l('M-126 30L-109 25',earth,2.3)+
   r(-184,0,57,34,1,shade('arch'),earth,2.9)+r(-188,35,61,33,1,shade('stone'),earth,2.9)+
   l('M-180 4H-133M-184 39H-133',paper,3)
  const arch=rep(9,i=>archStone(i-4))
  const down=doubleLine('M0-151V-124M-11-137L0-123L11-137',5)
  const thrust=doubleLine('M-46-147Q-125-121-145-53M-152-71L-146-50L-126-58',4)
  const arrows=reveal(down,21,29,false)+reveal(thrust+mirror(0,thrust),54,70)+
    spark(-22,-181,45,1.1)+wink(37,-146,48)
  const birdPath=track(bird(0,0,.64),[[0,62,68,-6],[28,114,60,-4],[64,181,92,20],[81,242,159,11,.87],[100,331,160,3,.73]])
  return bg+birdPath+g(320,246,face+mirror(0,face)+archFrame()+arch+arrows)
 }
 function gateHead(){
  const pillar=stamp('pillar',()=>r(4,23,76,296,1,shade('cinnabar','h'),'#6e342a',3)+
   l('M22 88V179M22 198V211M59 119V243','#fca46077',3)+
   p('M-2 285H81L87 310V327H-2Z',shade('lip'),earth,3)+l('M0 307H84',cream,4)+
   p('M-9 14H93L85 44L69 52V74H16V53L-8 42Z',shade('mint'),ink,3)+
   l('M-5 32H88M18 65H66',pale,4)+l('M7 41H78M18 58H66',jade,3)+pearl(42,44,.83))
  const band=pattern('frieze',77,28,r(0,0,77,28,0,jade)+p('M-1 14L18 3H57L78 14L57 25H18Z','#359e80',aqua,2)+pearl(38,14,.61))
  return r(72,44,15,269,1,earth)+r(552,44,15,269,1,earth)+pillar+mirror(640,pillar)+
   r(-3,0,646,29,0,band,deep,2)+r(-3,28,646,17,1,shade('lacquer'),earth,2.8)+
   l('M0 34H640',pale,3.5)+r(82,45,476,15,0,shade('sash'),ink,2.5)+l('M88 50H556',gold,2.2)
 }
 function doorFace(){
  return stamp('leafOfGate',()=>{
   const board=stamp('plank',()=>r(0,0,33.7,237,0,shade('lacquer','h'),'#822b28',2.1)+
    l('M3 9V100M3 114V232M17 14Q12 45 21 60T17 99M18 143Q23 161 10 197','#ffbd7544',2.1))
   const boss=stamp('boss',()=>dot(0,2,6.4,'#68212c')+dot(0,0,5.6,shade('brass','c'),earth,1.8)+dot(-1.8,-1.6,1.9,cream))
   const strap=stamp('hinge',()=>p('M-8-8H70Q78-15 88-7L107 0L88 7Q77 14 70 8H-8Z',shade('iron'),deep,2.5)+
    r(-10,-14,20,28,4,shade('iron','h'),deep,2.5)+l('M-7-10H7M-7 10H7M20-4H70',pale,2.3)+
    g(26,0,boss,.66)+g(77,0,boss,.75))
   const ring=stamp('ring',()=>p('M0-21L12-12L22 0L12 14L0 21L-12 13L-22 0L-12-12Z',shade('iron','h'),ink,2.5)+
    dot(0,0,15,shade('brass','c'),earth,2.5)+dot(0,0,8,deep)+
    dot(0,21,16,'none',earth,9)+dot(0,21,16,'none',gold,5)+
    r(-5,-5,10,15,4,shade('brass','h'),earth,2)+l('M-12 22Q-12 30-4 32',cream,2))
   return r(0,0,236,237,0,'#99302f',earth,3)+rep(7,i=>g(f(i*33.7),0,board))+
    r(224,0,12,237,0,shade('cinnabar','h'),wine,2.5)+
    l('M0 4H235M4 232H234',earth,4.5)+
    rep(5,i=>g(0,[28,75,119,184,213][i],rep(6,j=>i===1&&j===5?'':g(21+j*34,0,boss))))+
    g(0,28,strap)+g(0,119,strap)+g(0,213,strap)+g(190,56,ring)
  })
 }
 function doors(){
  // Orthographic depth is projected onto the downward axis. Local x = 0 is the hinge.
  const yard=horizon(181,421)+grove(235,202,1.11)+grove(479,191,1.51)+
   hallWall(333,170,.82)+roofLine(333,152,.82)+stoneWall(268)+paving(268)+
   r(0,290,640,19,0,shade('wood'),earth,3)+l('M0 296H640',pale,2.6)+
   p('M0 307H640V360H0Z','#6d412f55')
  const pos=[[0,0],[36,0],[44,5],[49,12],[53,19],[57,27],[61,35],[65,44],[68,51],[71,57],[75,63],[78,68],[81,71],[84,74],[88,76],[92,77],[100,77]].map(([t,b])=>{
   const a=b*Math.PI/180,c=Math.cos(a),s=Math.sin(a)
   return [t,f(c*236),f(s*27),f(Math.atan(27*s/(236*c))*180/Math.PI),Math.round(1e5*c)/1e5,f(s)]
  })
  const swing=pos.map(([t,x,y,a,c])=>[t,0,0,a,c,1])
  const edgeKeys=pos.map(([t,x,y,a,c,s])=>[t,x,y,0,Math.min(s,f((236-x)/18)),1])
  const keeper=stamp('keeper',()=>p('M-13-28H13L17-17V17L13 28H-13L-17 17V-17Z',shade('iron','h'),ink,2.9)+
   r(-10,-19,20,38,3,shade('iron','d'),deep,2.1)+l('M-9-15V13M8-15V13','#92b4b3',2.6)+
   e(0,-22,4,4,gold,earth,1.4)+e(0,22,4,4,gold,earth,1.4))
  const edge=p('M0 0L17-3V233L0 237Z',shade('wood','h'),earth,2.3)+l('M8 25V94M8 118V211','#eaa155',2.5)
  const timber=r(114,142,223,30,4,shade('cedar'),earth,3)+
   l('M120 147H329M166 154Q231 151 265 156T331 156',pale,2.5)+l('M122 166H231M245 165H319',chest,2)+
   r(119,144,9,26,2,shade('brass','h'),earth,2.1)+r(324,144,10,26,2,shade('brass','h'),earth,2.1)+
   rep(5,i=>l('M'+(262+i*7)+' 150l-3 14',earth,2.8))
  const bolt=track(timber,[[0],[6],[28,-107],[100,-107]])
  const cuff=g(154,157,keeper)+g(205,157,keeper)
  const face=doorFace()
  const left=g(84,59,track(edge,edgeKeys,true)+track(face+bolt+cuff,swing,true,'Y'))
  const right=mirror(640,g(84,59,track(edge,edgeKeys,true)+track(face,swing,true,'Y')))
  const socket=mirror(640,g(84,59,track(g(172,157,keeper),swing,true,'Y')))
  const cue=reveal(doubleLine('M369 177H275M290 163L273 177L290 191',5.6),7,21,false)
  const lit=g(320,310,track(p('M-167 0H167L200 60H-200Z','#fff5a761'),pos.map(([t,x])=>[t,0,0,0,f((236-x)/184),1]),true))
  const swallows=track(bird(0,0,.48),[[0,199,114],[38,199,114],[69,305,83,-9],[100,434,90,5]])
  return yard+lit+swallows+gateHead()+right+left+socket+cue+flash(gleam(319,211,1.3),25,41)+
   spark(222,130,70,.94)+wink(379,81,75,.76)
 }
 function bridgePier(x){
  const support=stamp('twinSpan',()=>{
   const ring=p('M-110 0A110 86 0 0 1 110 0H86A86 66 0 0 0-86 0Z',shade('stone'),earth,2.8)+
    l('M-104 0A104 81 0 0 1 104 0',paper,3.2)+
    l(rep(8,i=>{
     const a=Math.PI*(i+1)/9
     return 'M'+f(Math.cos(a)*86)+' '+f(-66*Math.sin(a))+'L'+f(Math.cos(a)*110)+' '+f(-86*Math.sin(a))
    }),chest,2.4)
   const vault=p('M-87 0A87 66 0 0 1 87 0H69A69 46 0 0 0-69 0Z','#765447',earth,2.6)+
    l('M-70-31L-56-23M-26-63L-21-44M48-54L39-38M74-28L64-18','#a98c6d',2.6)
   const shadow=p('M-105 1Q-59-21 19-12Q132 1 84 16Q-16 29-105 1Z','#10565e65')
   return shadow+vault+ring
  })
  return g(x,311,support)
 }
 function railing(){
  // The deck is almost flat. Its slight crown rises under a continuous handrail.
  const start=6,end=94,x0=112,x1=528,z=.515,n=10
  const slope=x=>f(6*((x-320)/270)**2)
  const route=[[0,x0,204+slope(x0)]]
  for(let i=0;i<=n;i++){
   const x=f(x0+(x1-x0)*i/n)
   route.push([f(start+(end-start)*i/n),x,204+slope(x)])
  }
  route.push([100,x1,204+slope(x1)])
  const legs=shoes(start,end,(x1-x0)/(z*n),n)
  const man=g(0,-f(243*z),legs+stepCycle(carrying(2,true),start,end,n),z)
  const walk=track(e(0,0,61,7,'#9d472156')+man,route,true)
  const backdrop=horizon(149,366)+grove(50,147,1.05)+grove(157,155,.77)+grove(622,137,1.18)+
    hallWall(461,147,.66)+roofLine(461,131,.66)+stoneWall(217)+stream(257)
  const banks=p('M0 202Q320 181 640 202V312H526A86 66 0 0 0 354 312H286A86 66 0 0 0 114 312H0Z',masonry(86,66),earth,2.8)+
    p('M0 306Q44 300 99 309L122 325H0ZM640 306Q577 303 534 310L510 325H640Z','#7d6c50',earth,2.8)+
    bridgePier(200)+bridgePier(440)+r(288,292,64,22,2,shade('lip'),earth,2.6)+
    r(290,287,60,9,2,shade('dusk'),earth,2)+l('M294 301H347',paper,3)
  const deck=p('M0 182Q320 165 640 182V212Q320 194 0 212Z',shade('arch'),earth,2.5)+
   l('M0 190Q320 172 640 190M0 203Q320 185 640 203','#b58a5d',2)
  const rail='M55 155Q320 143 585 155'
  const railStone=stamp('stoneRail',()=>l(rail,earth,17)+l(rail,'#dfbf92',12)+
   l('M55 152Q320 140 585 152','#fff5d1',4)+l('M55 160Q320 148 585 160','#b68861',2))
  const spindles=rep(9,i=>{
   const x=56+66*i
   const end=i===0||i===8
   return stamp(end?'railEnd':'lotus',()=>end?
    r(-15,-16,30,80,2,shade('stone','h'),earth,2.6)+p('M-17-12V-23Q0-31 17-23V-12Z',shade('lip'),earth,2.6)+
    l('M-10-21H10M-9 0V48',paper,3):
    p('M-13 4Q-19 17-7 22L-9 42L-15 49V56H15V49L9 42L7 22Q19 18 13 4Z',shade('lip','h'),earth,2.5)+
    l('M-9 10Q-8 18 0 19Q10 17 10 10M0 8V18M-8 39H8M-11 49H11',chest,2.2),x,149+slope(x))
  })
  const front=p('M0 208Q320 189 640 208V224Q320 204 0 224Z',shade('lip'),earth,2.6)+
   l('M0 212Q320 193 640 212',paper,3)+
   l(rep(9,i=>'M'+(56+66*i)+' '+f(198+slope(56+66*i))+'v14'),chest,1.8)
  const far=g(19,-15,spindles+railStone,'.94 .962')
  const trace=track(l('M0 0H74','#ffef78',9),route.map(([t,x,y])=>[t,x-37,f(y-55)]),true)
  const light=track(gleam(0,0,1.1),route.map(([t,x,y])=>[t,x+23,f(y-55)]),true)
  const leaf=track(maple(0,0,.7),[[0,146,323,12],[56,188,334,-15],[100,247,344,18]])
  const ripples=waves(181,313)+waves(441,313)+waves(330,333,1.2)+waves(520,351)+leaf+
    g(500,331,track(maple(0,0,.62,35,1),[[0],[100,50,12,33]]))
  return backdrop+banks+far+deck+walk+spindles+railStone+front+
   reveal(trace+light,1,10)+spark(583,123,78,.97)+ripples
 }
 function headGate(){
  const qi=rep(20,i=>{
   const t=f((i-9.5)/9.5)
   return 'M'+f(t*82)+' 0L'+f(t*131)+' 33'
  })
  const face=stamp('hipSide',()=>p('M-85-1L-134 33Q-80 29 0 34Q80 29 134 33L85-1Z',shade('glaze'),ink,2.8)+
   l(qi,'#8fbeb6',1.5)+l('M-87 0L-134 33Q-40 30 0 34Q40 30 134 33L87 0',deep,6)+
   l('M-87 0L-133 30Q-40 27 0 31Q40 27 133 30L87 0','#b1d8c1',1.9))
  const ends=stamp('hipEnd',()=>p('M-132-34H-117L-82 0L-120 34H-132Z',shade('glaze','h'),ink,2.2)+
   l('M-129-12H-105M-129 12H-105M-130 0H-92','#96c1b5',2))
  const gallery=pattern('corridor',11,31,r(0,0,11,31,0,shade('glaze'))+l('M2 0V31','#86b5ad',2)+l('M0 15H11',ink,3.9))
  return stamp('birdEyeGate',()=>r(-324,-14,648,34,0,red,earth,2)+r(-324,-17,648,32,0,gallery,ink,2.3)+
    p('M-138-30H138V36H-138Z','#64382250')+
    ends+mirror(0,ends)+face+g(0,0,face,'1 -1')+
    l('M-93 0H93M-130-30V30M130-30V30',ink,7)+l('M-89-1H89','#a4ccbb',2.6))
 }
 function paleSteps(){
  return stamp('approach',()=>r(-97,0,194,60,1,shade('lip'),earth,2.5)+
   l('M-90 4H90M-90 12H90M-90 20H90M-90 28H90M-90 36H90','#fff7d5',3)+
   l('M-90 7H90M-90 15H90M-90 23H90M-90 31H90M-90 39H90','#b79372',2.4)+
   r(-27,-4,54,64,1,shade('arch'),chest,1.8)+l('M-19 0V54M19 0V54',cream,2.4))
 }
 function streamCourse(y,lower){
  const d=lower?'M-20-6C61-16 162 14 258 1Q340-8 416 4Q544 13 662-5':'M-15 0Q78-14 175 0Q257 8 339-3Q472-14 670 3'
  const current=l(d,'#066777a8',29)+l(d,'#4ad3c3',17)+l(d,'#cdfac6',4)
  const tip=stamp('currentTip',()=>p('M-20-14L13 0L-20 14L-11 0Z','#fff9bc',ink,2.4))
  const arrows=lower?g(78,-6,tip)+g(322,-3,tip)+g(542,6,tip):g(138,-3,tip)+g(290,1,tip)+g(556,-3,tip)
  const leaf=lower?
   track(maple(0,0,.92,-14,1),[[0,46,-8],[18,46,-8],[35,134,3,23],[57,269,2,51],[76,385,1,103],[98,483,6,141],[100,483,6,141]]):
   track(maple(0,0,1.05,42,0),[[0,121,-5],[9,121,-5],[28,220,4,24],[49,333,-4,45],[66,443,-8,89],[85,531,-6,135],[100,616,0,167]])
  const wake=lower?waves(24,13,.7)+waves(148,-19,.78)+waves(440,23,.54):waves(71,21,.7)+waves(489,-24,.73)+waves(578,22,.6)
  return g(0,y,wake+reveal(current,6,25)+reveal(arrows,17,35)+leaf)
 }
 function waterway(){
  // North is above. The moving leaves pass west to east under the closed, fixed rails.
  const stones=pattern('court',99,55,r(0,0,99,55,0,'#f5d6a1')+
   l('M0 0H99M0 27H99M49 0V27M0 27V55','#c08657',2)+
   l('M0 2H48M53 2H99M4 30H99M24 47H43','#fff1c5',2.4))
  const side=stamp('bank',()=>r(0,-7,640,110,0,stones)+
   r(0,92,640,15,1,masonry(58,44,'bankStones'),earth,2.4)+l('M0 95H640',paper,3)+
   g(320,54,paleSteps())+g(320,21,headGate()))
  const river=r(0,0,640,360,0,shade('river'))+
   p('M0 117Q85 151 178 125T380 126T640 117V96H0ZM0 246C90 218 216 258 304 235S507 261 640 227V284H0Z','#106f75a0')+
   l('M0 127Q81 148 176 127T370 127T645 125M-25 235Q31 228 108 240T267 241T387 238T493 240T670 233','#caead3',2.8)
  const deck=stamp('topSlab',()=>r(246,96,148,168,0,shade('lip'),earth,2.4)+
   r(287,96,66,168,0,shade('arch'),chest,2.6)+l('M294 96V264M346 96V264',paper,3.7)+
   l(rep(6,i=>'M249 '+(109+28*i)+'H391'),'#b98e64',2)+
   l(rep(5,i=>'M249 '+(111+28*i)+'H391'),cream,2.1))
  const rail=stamp('bankRail',()=>r(236,88,19,187,5,shade('dusk','h'),earth,2.6)+
   r(235,89,14,182,6,shade('stone','h'),chest,2.5)+
   rep(5,i=>stamp('bankRailPost',()=>r(-11,-9,22,19,3,shade('stone','d'),earth,2.2)+
     r(-6,-5,12,10,2,'#fff1cc',chest,1.5),242,93+43*i)))
  const bridgeShadow=p('M236 107H426V253H236Z','#17374977')+
   p('M224 180L245 167H399L418 180L398 193H245Z',shade('dusk'),earth,2.5)+
   l('M235 179H408',pale,2.4)
  const surface=track(deck,[[0],[18],[34,0,0,0,1,1,.22],[100,0,0,0,1,1,.22]])
  const view=side+g(0,360,side,'1 -1')+bridgeShadow+streamCourse(143,false)+streamCourse(218,true)
  const scenery=maple(71,56,.78,28,1)+maple(120,67,.49,-7)+maple(577,297,.87,52)+maple(551,309,.55,26,1)+
    spark(601,208,63)+wink(467,150,49,.76)
  return river+view+surface+rail+mirror(640,rail)+scenery
 }
 function terrace(x,y,z=1){
  const wall=stamp('platform',()=>{
   const deck=p('M-246 0L-217-28H217L246 0Z',shade('arch'),earth,2.3)+
    l('M-138-27L-150 0M-93-27L-101 0M-34-27L-38 0M34-27L38 0M93-27L101 0M138-27L150 0M-227-15H227','#cca77a',1.8)
   const face=r(-241,1,482,39,1,masonry(86,38,'plinth'),earth,2.5)+
     r(-245,38,490,8,1,shade('lip'),earth,2.2)+r(-247,-1,494,10,1,shade('stone'),earth,2.6)+
     l('M-241 1H241M-241 40H241',paper,2.4)
   const corner=stamp('marblePost',()=>r(-6,-29,12,30,1,shade('lip','h'),chest,2)+
    p('M-7-24V-29Q0-39 7-29V-24ZM-8-3H8V2H-8Z',shade('stone'),earth,1.9)+
    l('M-2-21V-7M-2-29H2',paper,1.8))
   const wing=g(211,-26,corner,.75)+g(225,-14,corner,.86)+
    l('M211-42L241-21',earth,7.4)+l('M211-42L241-21','#eddcb8',4.3)+
    rep(8,i=>stamp('mullion',()=>p('M-5-21H5L3-3L6-1H-6L-3-3Z',shade('stone','h'),chest,1.7),109+16*i,0))+
    r(101,-23,139,8,2,shade('stone'),earth,2.1)+l('M105-21H239',paper,2)+
    g(102,0,corner)+g(172,0,corner)+g(240,0,corner)
   const steps=p('M-103 0H103L124 50H-124Z',shade('lip'),earth,2.4)+
    rep(6,i=>{
     const y=i*8,w=103+i*3.3
     return l('M-'+f(w)+' '+y+'H'+f(w),paper,4)+l('M-'+f(w+2)+' '+(y+5)+'H'+f(w+2),'#9c755b',2.4)
    })
   // The centre is clear. The path and light follow one adjacent stair.
   const slab=p('M-34-1H34L43 50H-43Z',shade('stone'),earth,2.5)+
    p('M-25 3H25L32 44H-32Z',shade('arch'),chest,1.7)+
    l('M-28 40L-22 6H22',paper,2.5)
   const guide=p('M94-4H107L129 48V52H115Z',shade('stone'),earth,2.3)+
    l('M99 1L116 40',paper,2.6)+g(122,50,corner,.9)
   return deck+face+wing+mirror(0,wing)+steps+slab+guide+mirror(0,guide)
  },x,y,z)
  return wall
 }
 function dais(){
  const sky=horizon(144,529)+grove(20,202,1.66)+grove(613,177,1.75)+stoneWall(283)
  const floor=paving(281,289)
  const x=294
  // Move forward in two steps; the hall grows and the distant wall shifts more slowly.
  const hall=mainHall(x,161,.766)
  const stairs=terrace(x,268,1.29)+terrace(x,189)
  const center=p('M240 328H349L365 367H221Z',shade('arch'),chest,2.2)+
    l('M251 330L235 364M339 330L350 364',paper,3)
  const arrow=stamp('rise',()=>p('M-8 19V-2H-20L0-21L20-2H8V19Z',shade('gold'),earth,2.7)+
     l('M-11-6L0-16L11-6M-3 0V14',paper,3))
  const low=reveal(g(389,299,arrow,1.19,-11),4,17)
  const high=reveal(g(366,213,arrow,.99,-10),44,57)
  const marker=track(gleam(0,0,1),[[0,421,336,0,.25],[6,403,326],[37,373,259],[44,369,245],[78,357,182],[92,352,169,0,.68],[100,352,169,0,.68]])
  const landing=rep(3,i=>stamp('yellowDot',()=>dot(0,0,3.3,'#ffe973',chest,1.3),377-3*i,261-8*i))
  const ending=spark(343,161,79,.91)+wink(373,164,75,.71)
  const path=low+reveal(landing,32,44)+high+reveal(marker,1,6)+ending
  const front=track(stairs+center+path,[[0],[8],[42,-91,-26,0,1.21,1.10],[48,-91,-26,0,1.21,1.10],[88,-173,-54,0,1.4,1.19],[100,-173,-54,0,1.4,1.19]])
  const palace=track(hall,[[0],[8],[42,-91,-44,0,1.21],[48,-91,-44,0,1.21],[88,-173,-88,0,1.4],[100,-173,-88,0,1.4]])
  const sentinel=track(bird(0,0,.91,0,true,true),[[0,534,155],[8,534,155],
   [42,555.14,144.5,0,1.21],[48,555.14,144.5,0,1.21],[88,574.6,130.45,0,1.4],[100,574.6,130.45,0,1.4]])
  return sky+floor+palace+front+sentinel
 }
 function plinth(x){
  return stamp('baseStone',()=>e(3,34,79,13,'#9e563651')+
    p('M-61 9L-58 30Q-55 43 0 43Q56 43 58 30L61 9Z',shade('dusk','h'),earth,3)+
    p('M-60 10L-54-1A54 13 0 0 1 54-1L60 10Q60 24 0 24Q-58 24-60 10Z',shade('lip','h'),earth,3)+
    e(0,0,54,14,shade('arch','d'),chest,2.3)+
    l('M-50 23L-49 33M-51 12L-39 15M-42 17Q-25 23 6 21M2 31H10M-21 27H-27',cream,2.6)+
    l('M37 25L44 24M30 30H36M-28 11Q-13 14 14 12','#966943',2.4),x,281)
 }
 function lift(){
  // The pillar turns around the lower edge touching the stone. The ropes hang vertically.
  const beam=stamp('roundWood',()=>p('M-35 0Q-34-90-31-154H31Q34-90 35 0Q0 14-35 0Z',shade('cinnabar','h'),wine,3.6)+
    l('M-19-142L-21-83M-21-72L-21-37M21-54V-24','#f6a46f6e',3)+
    l('M-27-2Q-13 2 13 1','#f37644',3)+
    e(0,-154,31,5,shade('cedar'),earth,2.7)+l('M-16-154H17',pale,2.1))
  const pivot=[[0,0,0,-72],[4,0,0,-72],[37],[100]]
  const sling=track(doubleLine('M-5 2V-309M6 0V-304',4.2,pale),pivot.map(([t,x,y,a=0])=>[t,0,0,-a]))
  const rope=doubleLine('M-32-119Q-1-111 32-119M-32-112Q0-104 32-112',4.2,pale)+
   g(0,-113,sling)+r(-9,-119,18,15,4,shade('cedar'),earth,2.3)+l('M-3-117V-107M4-116V-108',pale,2.6)
  const hoist=track(g(35,0,beam+reveal(rope,37,45,false)),pivot)
  return g(155,281,beam)+g(450,281,hoist)
 }
 function pillars(){
  const sky=horizon(124,232)+grove(37,169,1.32)+grove(443,174,1.11)+grove(627,152,1.67)+
    stoneWall(222)+paving(222)
  const platform=p('M30 254H610L670 331H-30Z',shade('arch'),earth,3)+
    l('M32 257H608M65 259L20 326M254 257L237 327M391 257L410 327M580 258L627 327','#cc9b61',2.1)+
    r(-6,328,652,38,0,masonry(128,58),earth,2.8)+r(-4,320,648,16,1,shade('stone'),earth,2.8)+
    l('M0 324H640',paper,4)
  const base=plinth(155)+plinth(485)
  const rafters=pillarHead(155,120)+pillarHead(485,120)+woodenBand(320,82,539)+roofLine(320,48,1.69)
  const canopy=track(rafters,[[0,0,-162],[44,0,-162],[67],[100]])
  const shadeRoof=reveal(p('M0 223H640V278Q322 307 0 278Z','#6d373128'),44,66)
  const weight=stamp('pressure',()=>thrust(93))
  const force=x=>g(x,152,track(weight,[[0,0,-21,0,1,.43,0],[65,0,-21,0,1,.43,0],[75,0,0,0,1,.76],[86,0,6,0,1,1.26],[100,0,6,0,1,1.26]]))+
    spark(x+39,274,79,1.12)+wink(x-42,262,81,1.05)
  const flight=track(bird(0,0,.76,-4),[[0,64,76],[34,214,67,5],[63,277,149,18],[100,365,159,-12]])
  return sky+platform+shadeRoof+base+lift()+canopy+force(155)+force(485)+flight
 }
 function block(x,y,z=1){
  return stamp('shoeBlock',()=>{
   const face=p('M-33-1H33V11L22 18V25H-22V18L-33 11Z',shade('jade'),ink,3)+
    p('M-32 1H32V8H-32Z',shade('gold'),ink,2.1)+
    l('M-21 18H21',ink,3.9)+l('M-18 21H18',aqua,2.6)
   return face+p('M-10 0H10V8L5 12H-5L-10 8Z',red,ink,2)+l('M-4 5H4',cream,2)
  },x,y,z)
 }
 function bracketTier(top){
  const w=top?222:146
  const edge=stamp('bearingEnd',()=>p('M-42 0H0V12Q-6 31-42 42Z',shade('jade'),ink,3)+
    l('M-6 9Q-16 29-38 32',aqua,3))
  const beam=p('M-'+w+' 0H'+w+'V13Q'+(w-11)+' 36 '+(w-57)+' 42H-'+(w-57)+'Q-'+(w-11)+' 36-'+w+' 13Z',
    shade(top?'jade':'sea'),ink,3.5)+
    l('M-'+(w-22)+' 12H'+(w-22),jade,13)+
    l('M-'+(w-55)+' 36H'+(w-55),dark,5)+
    l('M-'+(w-51)+' 35H'+(w-51),top?aqua:gold,2.4)
  const ends=g(w,0,edge)+mirror(0,g(w,0,edge))
  const trim=g(w,0,p('M-34 6H0Q-7 20-22 24Q-41 29-63 26L-75 21Q-52 22-43 17Z',
    top?gold:'#fc8755',ink,2.3)+
    l('M-12 9Q-23 20-49 20',paper,2.3))
  const band=l('M-'+(w-8)+' 3H'+(w-8),aqua,3)+
     l('M-'+(w-84)+' 17H'+(w-84),ink,10)+l('M-'+(w-84)+' 17H'+(w-84),top?'#ea7650':'#cde3a8',4.2)+
     trim+mirror(0,trim)
  // The cross-piece at centre faces us end-on. Its arc is decorative.
  const end=stamp('crossEnd',()=>p('M-29 0H29L35 36L18 42H-18L-35 36Z',shade('red'),ink,3.2)+
     p('M-28 4H28L24 32L0 39L-24 32Z',jade,ink,2.5)+
     l('M-23 9H23M-19 27L0 34L19 27',gold,2.7)+pearl(0,20,.76))
  const seats=top?[-181,-106,0,106,181]:[-106,0,106]
  const blocks=seats.map(x=>block(x,-25)).join('')
  return beam+ends+band+end+blocks
 }
 function eaveFront(){
  const tile=stamp('tileSide',()=>p('M0-46H61V20Q32 53 0 20Z',shade('tile'),ink,3.4)+
   l('M10-21V20Q31 37 51 21V-24','#649ba3',2.6)+
   p('M-10-32H10L17 25H-17Z',shade('glaze','h'),ink,3)+
   dot(0,23,17,shade('tile','c'),ink,3)+dot(0,23,12,jade,'#b5d7c7',1.9)+
   p('M0 15L3 20L9 23L3 26L0 31L-3 26L-9 23L-3 20Z','#7eb9ad'))
  const rafter=stamp('rafter',()=>p('M-19 40H19L15 89H-15Z',jade,ink,3)+
    l('M-10 61L-6 83M10 61L7 83',aqua,3)+
    dot(0,47,19,shade('jade'),ink,3.2)+dot(0,47,14,red,gold,2)+
    flower(0,48,.92))
  return r(-8,-35,656,126,0,'#154350')+woodenBand(320,83,660)+
     rep(12,i=>g(-15+i*61,0,rafter))+
     r(-10,29,660,11,2,shade('red'),ink,2.7)+l('M0 38H640',gold,3)+
     rep(12,i=>g(-45+i*61,0,tile))
 }
 function bracket(){
  const sky=horizon(237,573)+grove(16,309,1.16)+grove(112,322,.79)+grove(608,308,1.3)+stoneWall(363)
  const column=g(320,254,r(-53,19,106,120,1,shade('cinnabar','h'),wine,3.4)+
    l('M-28 64V89M31 69V101','#ed805155',4)+
    r(-56,26,112,21,2,shade('jade'),ink,3)+
    l('M-53 32H53M-53 44H53',gold,3)+
    p('M-78-7H-44V0H44V-7H78V7L51 27H-51L-78 7Z',shade('mint'),ink,3.5)+
    l('M-74 3H74M-52 22H52',jade,6)+l('M-70 7H70M-52 24H52',gold,3.4)+
    p('M-28-1H28L22 16H-22Z',red,ink,2.3)+l('M-16 6H16',cream,3))
  const arrow=stamp('seatArrow',()=>thrust(31))
  const drop=(body,y,d,a,b)=>track(body,[[0,320,y-d],[a,320,y-d],[b,320,y],[100,320,y]])
  // The three gaps close in order, keeping the bearing faces in contact at rest.
  const first=drop(bracketTier(false),212,44,5,28)
  const second=drop(bracketTier(true),145,88,30,55)
  const cover=drop(g(-320,0,eaveFront()),1,132,57,78)
  const guides=reveal(g(320,216,arrow),4,13,false)+
    reveal(g(213,106,arrow)+g(426,106,arrow),30,39,false)
  const sparkles=spark(273,251,25,.91)+spark(462,176,51,1.05)+spark(147,114,76,.9)+spark(537,121,78,1.2)
  const birdPath=track(bird(0,0,.95,-5),[[0,79,181],[67,95,221,12],[100,121,236,-22]])
  return sky+column+first+second+cover+guides+sparkles+birdPath
 }
 function northward(who){
  const [k,s,t]=cloth[who]
  const rear=stamp('back'+who,()=>{
   const hat=stamp('away',()=>e(0,7,59,17,shade('skin','h'),ink,3)+
    p('M-51-25Q-58 44-23 43H23Q58 44 51-25Z',shade('hair','h'),ink,3)+
    l('M-42 0Q-40 25-28 31M-24-5Q-19 17-15 28M37 0Q36 21 28 27','#765451',3)+
    A.use('cap')+p('M-61-35Q0-25 60-37V-12Q0-4-61-12Z','#232337',ink,2.5)+
    l('M-57-24Q0-12 55-24M-49-18Q0-9 47-18','#676981',2))
   const shoes=stamp('heels',()=>rep(2,i=>g(i?34:-34,0,r(-16,200,32,40,4,shade('sash'),ink,2.8)+
    l('M-14 235H14M-14 221L14 214M-14 214L14 221',pale,2))))
   return shoes+
    p('M-32 40Q-86 42-87 101Q-92 155-68 152L-88 211H88L68 152Q95 156 86 97Q82 43 32 40Z',shade(k,'d'),ink,3.3)+
    p('M-67 155Q-42 107-64 79Q-52 132-86 134L-80 149ZM67 155Q42 107 64 79Q52 132 86 134L80 149Z',s)+
    l('M-60 78Q-51 106-64 140M60 78Q51 106 64 140M0 67V139M-32 168L-40 204M39 167L45 204',s,3.5)+
    l('M-65 66Q-54 50-34 51M-72 81L-70 75M-76 203H-61M-52 202L-46 178',t,3.5)+
    p('M-65 139Q0 147 65 139V155Q0 164-65 155Z',shade('sash'),ink,2.5)+
    l(rep(6,i=>'M'+(-55+20*i)+' '+(i%5===0?148:151)+'h8'),gold,6.5)+
    p('M-34 35H34L41 51Q0 43-41 51Z',cream,ink,2.5)+hat
  })
  return rear
 }
 function turnNorth(front,who){
  if(!on)return front
  const half=(a,b)=>[[0,0,0,0,1,1,a],[80,0,0,0,1,1,a],[85,0,-3,0,.8,1,a],
   [87,0,-4,0,.76,1,b],[94,0,0,0,1,1,b],[100,0,0,0,1,1,b]]
  return track(front,half(1,0))+track(northward(who),half(0,1))
 }
 function sleeves(who){
  const [k,s,t]=cloth[who]
  const robe=shade(k,'d')
  const sleeve=stamp('sleeve'+who,()=>
   p('M-44 44Q-68 44-79 70Q-99 119-73 145Q-48 162-8 137L-12 84Q-33 89-43 76Z',robe,ink,3.2)+
   p('M-85 103Q-71 130-9 108L-9 136Q-79 174-85 103Z',s)+
   l('M-58 71Q-63 92-21 94M-59 82Q-45 103-19 102',s,3.1)+
   l('M-48 94Q-34 102-24 99',t,2.4)+
   p('M-22 86L-10 84Q-18 108-5 137L-15 141Q-29 124-22 86Z',cream,ink,2.2))
  return g(8,-3,sleeve+mirror(-8,sleeve))
 }
 function attending(who){
  return stamp('courtier'+who,()=>coat(who)+sleeves(who)+face(who))
 }
 function procession(){
  // Seen from the south, east is on the viewer's right. Colours belong to the game.
  const rows=[
   [-39,227,205,.287,8,64,10],
   [55,163,263,.379,18,53,4],
   [-69,79,330,.506,33,76,4]
  ]
  return rep(3,i=>{
   const [a,b,y,z,t,u,n]=rows[i]
   const feet=shoes(t,u,(b-a)/(n*z),n)
   const walk=who=>{
    const official=stepCycle(attending(who),t,u,n)
    const lower=e(0,241,106,17,'#803e2c41')+turnNorth(feet+official,who)
    return track(g(0,-f(z*243),lower,z),[[0,a,y],[t,a,y],[u,b,y],[100,b,y]],true)
   }
   const star=wink(b+f(z*82),y-f(z*252),82,z*2.07)
   return walk(0)+star+mirror(640,walk(2)+star)
  })
 }
 function rank(){
  const y=181
  const landscape=horizon(127,502)+grove(56,146,1.14)+grove(594,152,.97)+stoneWall(y)+
    paving(y)+mainHall(320,122,.54)
  const platform=terrace(320,161,.52)+terrace(320,134,.42)
  const road=p('M291 184H349L411 365H229Z',shade('arch'),chest,2.2)+
    l('M297 185L242 363M344 185L397 363',cream,3.2)+
    l('M283 209H357M271 243H369M255 289H385M236 346H404','#bc8b57',2.3)
  return landscape+road+platform+procession()
 }
 const content=({arch,doors,railing,waterway,dais,pillars,bracket,rank})[id]()
 const animation=rules.length?'<style>@media (prefers-reduced-motion:no-preference){'+rules.join('')+'}</style>':''
 return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360" id="'+root('plate')+'" aria-hidden="true" focusable="false" overflow="hidden" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><defs>'+[...defs.values()].join('')+'</defs>'+animation+content+'</svg>'
}
