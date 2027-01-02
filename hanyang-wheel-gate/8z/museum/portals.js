// Hanyang 1434 gate and roof atlas. Educational sections and examples.
// Reuses this project's halls.js, roof.js and council.js drawing conventions.
const scenes=["triple","knocker","stud","pavilion","path","stream","ridge","corner"]
const ink='#153d49',deep='#102e3d',jade='#13655e',jade2='#289381'
const cream='#fff3cf',pale='#fbd692',gold='#ecac46',red='#c44434',wine='#792032'
const earth='#673726',chest='#8f552d',line='#7e432e'
const cloth=[
 ['red', '#8a2131','#ed8654','#ffc676'],
 ['blue','#163c60','#509da6','#93dbce'],
 ['jade','#134d4c','#76c4a4','#c9e292']
]
const palettes={
 rolling:['#173e52','#53969b','#99ccc0','#428a93','#163f56'],
 skyLight:['#fff6cf','#c1e5ce','#70bec2'],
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
 blue:['#84deea','#279eb3','#255e94','#173859'],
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

export function portals(id,on=false,uid='portals'){
 if(typeof id!=='string'||!scenes.includes(id))return ''
 // Different scene indexes cover shared initials. Use distinct uid values for simultaneous copies.
 const safe=Array.from(String(uid),c=>/[a-z0-9-]/i.test(c)?c:'_'+c.codePointAt(0).toString(16)+'_').join('')
 const prefix='pg'+scenes.indexOf(id)+(+!!on)+'_'+safe+'_',names=new Map()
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
 function gateCurve(x,large){
  const radius=large?77:62
  const ring=stamp(large?'wideSpan':'sideSpan',()=>{
   const ri=radius,ro=radius+23
   const contour=(ra,rb)=>'M-'+ra+' 0A'+ra+' '+ra+' 0 0 1 '+ra+' 0H'+rb+'A'+rb+' '+rb+' 0 0 0 -'+rb+' 0Z'
   const half=r(ri,0,23,81,1,shade('arch'),earth,2.5)+
    r(ri,28,23,27,0,shade('stone'),earth,2.2)+r(ri-2,73,29,8,1,shade('lip'),earth,2.2)+
    r(ri-2,-3,28,8,1,shade('stone'),earth,2.3)+l('M'+(ri+3)+' 10V23M'+(ri+4)+' 33H'+(ri+20),paper,2.9)
   const mesh=rep(10,i=>{
    const a=(i+1)*Math.PI/11,c=Math.cos(a),s=Math.sin(a)
    return 'M'+f(c*ri)+' '+f(-s*ri)+'L'+f(c*ro)+' '+f(-s*ro)
   })
   return p(contour(ro,ri),shade('stone'),earth,2.8)+l('M-'+(ro-4)+' 0A'+(ro-4)+' '+(ro-4)+' 0 0 1 '+(ro-4)+' 0',paper,3)+
    l(mesh,chest,2.2)+half+mirror(0,half)
  },x,201)
  return ring
 }
 function stoneFront(){
  // Width and crown of the central opening exceed those at each side.
  const band='M0 64H640V282H582V201A62 62 0 0 0 458 201V282H397V201A77 77 0 0 0 243 201V282H182V201A62 62 0 0 0 58 201V282H0Z'
  const parapet=pattern('parapet',52,36,r(0,0,52,36,0,'#dfc299')+
     l('M0 0H52M0 18H52M16 0V18M39 18V36','#9a6d53',2.2)+
     l('M1 2H14M19 2H52M3 20H35',cream,2))
  return p(band,masonry(80,60),earth,2.8)+r(0,42,640,36,0,parapet,chest,2.6)+
    r(0,37,640,9,2,shade('stone'),earth,2.4)+r(0,76,640,10,1,shade('lip'),earth,2.6)+
    l('M0 80H640M0 40H640',paper,2.8)+
    gateCurve(120,false)+gateCurve(320,true)+gateCurve(520,false)
 }
 function tunnelDepth(x,radius){
  const a=radius,b=a-12
  const cavity='M-'+a+' 82V0A'+a+' '+a+' 0 0 1 '+a+' 0V82L'+b+' 62V5A'+b+' '+b+' 0 0 0 -'+b+' 5V62Z'
  const shade=stamp('vault'+a,()=>p(cavity,'#84503c',earth,2.5)+
    l('M-'+(a-4)+' 0A'+(a-4)+' '+(a-4)+' 0 0 1 '+(a-4)+' 0','#ad7350',2.4)+
    l('M-'+a+' 31l12-5M'+a+' 31l-12-5M-'+a+' 56l12-13M'+a+' 56l-12-13',earth,2.1)+
    p('M-'+b+' 62H'+b+'L'+a+' 82H-'+a+'Z','#85453659'))
  return g(x,201,shade)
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
  const beard=who===0?
   p('M15 18C6 12 0 25-13 19Q-6 33 15 22C25 29 36 25 39 16Q28 24 22 17Z',hair,ink,1.5)+
   p('M-1 44Q16 40 29 44Q24 61 14 62Q4 61-1 44Z',hair,ink,2.2)+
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
 function northward(who){
  const [k,s,t]=cloth[who]
  const rear=stamp('back'+who,()=>{
   const hat=stamp('away',()=>e(0,7,59,17,shade('skin','h'),ink,3)+
    p('M-51-25Q-58 44-23 43H23Q58 44 51-25Z',shade('hair','h'),ink,3)+
    l('M-42 0Q-40 25-28 31M-24-5Q-19 17-15 28M37 0Q36 21 28 27','#765451',3)+
    A.use('cap')+p('M-61-35Q0-25 60-37V-12Q0-4-61-12Z','#232337',ink,2.5)+
    l('M-57-24Q0-12 55-24M-49-18Q0-9 47-18','#676981',2))
   return p('M-32 40Q-86 42-87 101Q-92 155-68 152L-88 211H88L68 152Q95 156 86 97Q82 43 32 40Z',shade(k,'d'),ink,3.3)+
    p('M-67 155Q-42 107-64 79Q-52 132-86 134L-80 149ZM67 155Q42 107 64 79Q52 132 86 134L80 149Z',s)+
    l('M-60 78Q-51 106-64 140M60 78Q51 106 64 140M0 67V139M-32 168L-40 204M39 167L45 204',s,3.5)+
    l('M-65 66Q-54 50-34 51M-72 81L-70 75M-76 203H-61M-52 202L-46 178',t,3.5)+
    p('M-65 139Q0 147 65 139V155Q0 164-65 155Z',shade('sash'),ink,2.5)+
    l(rep(6,i=>'M'+(-55+20*i)+' '+(i%5===0?148:151)+'h8'),gold,6.5)+
    p('M-34 35H34L41 51Q0 43-41 51Z',cream,ink,2.5)+hat
  })
  return rear
 }

 function traveller(exiting){
  const z=exiting?.23:.38
  const v=exiting?1:-1,n=6
  const point=t=>[f((exiting?120:558)-38*t/n),f((exiting?258:340)+82*v*t/n),Math.round((z+v*.15*t/n)*1e4)/1e4]
  const tick=i=>8+i*13
  const shoe=stamp('boot',()=>r(-15,-79,30,71,3,shade('buff'),ink,3)+
    p('M-17-33H17V-15Q27-3 17 0H-17Q-27-3-17-16Z',shade('sash'),ink,3)+
    l('M-15-7H15M-10-24L12-19',pale,2.3))
  const legs=rep(2,side=>{
   const placement=i=>{
    const [x,y,k]=point(i<1?0:i>n-1?n:i)
    return [f(x+(side?34:-34)*k),y,0,k]
   }
   const first=placement(side?.5:-.5)
   const keys=[[0,...first],[8,...first]]
   for(let i=0;i<n;i++){
    const swing=i%2===side
    if(swing){
     const [x,y,a,q]=placement(i+.5)
     keys.push([tick(i+.5),x,y-7,8,q])
    }
    keys.push([tick(i+1),...placement(i+(swing?1.5:.5))])
   }
   keys.push([92,...placement(n)],[100,...placement(n)])
   return track(shoe,keys,true)
  })
  const body=exiting?carrying(1,true):northward(1)
  const poses=[]
  for(let i=0;i<=n;i++){
   const [x,y,s]=point(i)
   poses.push([tick(i),x,y,0,s])
  }
  const [x,y,q]=point(0),[u,w,z1]=point(n)
  const floor=track(e(0,-4,112,20,'#7e412e5b'),[[0,x,y,0,q],[8,x,y,0,q],[86,u,w,0,z1],[100,u,w,0,z1]],true)
  const upper=track(g(0,-243,stepCycle(body,tick(0),tick(n),n)),[[0,x,y,0,q],...poses,[100,u,w,0,z1]],true)
  return floor+legs+upper
 }
 function wideGate(){
  const arc='M-89 68V0A89 89 0 0 1 89 0V68'
  const trail=track(gleam(0,0,1.16),[[0,-89,66,0,0],[14,-89,66],[35,-89,0],[49,-77,-44],[63,-44,-77],[76,0,-89],[100,0,-89]])
  const ribbon=l(arc,'#ac5c1e',10)+l(arc,'#ffe974',6)
  return g(320,201,reveal(ribbon,18,56)+trail+mirror(0,trail)+spark(348,110,73,.8))
 }
 function triple(){
  const courtyard=horizon(185,521)+grove(121,196,.9)+grove(486,211,1.1)+
    stoneWall(253)+hallWall(320,226,.45)+roofLine(320,215,.45)+paving(253)
  const openings=tunnelDepth(120,62)+tunnelDepth(320,77)+tunnelDepth(520,62)
  const road=p('M271 253H369L436 368H214Z',shade('arch'),chest,2.2)+
    l('M278 256L229 360M362 256L411 360',paper,3)+l('M249 293H391M233 331H407','#bd8d65',2.2)
  const guardrail=stamp('loftRail',()=>r(0,-8,640,54,0,'#183e50')+
    rep(4,i=>r(51+i*172,-7,22,50,1,shade('cinnabar','h'),wine,2.1))+
    l(rep(24,i=>'M'+(i*28)+' 20v23'),red,5)+
    r(-3,15,646,9,2,shade('red'),earth,2)+l('M0 17H640',pale,2.5)+
    r(-3,-6,646,16,1,shade('mint'),ink,2.4)+l('M0 6H640',jade,4))
  return courtyard+road+openings+guardrail+stoneFront()+wideGate()+traveller(true)+traveller(false)
 }
 function rivet(x,y,z=1){
  return stamp('rivet',()=>dot(0,3,10.5,'#771d32')+dot(0,0,9.8,shade('brass','c'),deep,2.4)+
    e(-2.7,-3.4,3.4,2,cream,null,2,-26),x,y,z)
 }
 function timberLeaf(){
  const knot=l('M6 23V215M21 169C21 149 44 147 34 111Q19 81 24 17M46 266Q53 181 32 157M41 233V266','#ffbd764e',2.4)
  const board=stamp('slab',()=>r(0,0,59,276,1,shade('lacquer','h'),'#892528',3)+knot+
    l('M53 9V111M14 203V259','#ae442d',2.8))
  const band=stamp('strap',()=>p('M0-17H146L161-9L178-13L201 0L178 13L161 9L146 17H0Z',
   shade('iron'),deep,3)+l('M5-12H143L159-5M170-5L178-8L193 0','#81a0a0',2.3)+
   r(-13,-26,30,52,4,shade('iron','h'),deep,3)+l('M-8-20H10M-8 19H10',pale,3)+
   rivet(49,0,.85)+rivet(136,0,.85))
  return rep(7,i=>g(i*59,0,board))+r(392,0,21,276,1,shade('cinnabar','h'),wine,3.8)+
    g(0,51,band)+g(0,228,band)+
    l('M0 1H412M0 275H412',wine,6)+l('M0 5H412M0 271H412','#ffb569',3)+
    rep(6,i=>rivet(29+i*61,22,.74)+rivet(29+i*61,253,.74))+
    rep(4,i=>rivet(31+i*59,137,.86))
 }
 function backPlate(){
  const point=stamp('piercedPetal',()=>p('M-20-41Q-13-57 0-62Q13-57 20-41L0-28Z',shade('iron','h'),deep,2.4)+
      p('M-10-46L0-54L10-46L0-40Z',shade('brass'),deep,2.2))
  return dot(0,4,53,'#7a1e28')+rep(8,i=>g(0,0,point,1,i*45))+
   dot(0,0,43,shade('iron','c'),deep,3)+dot(0,0,38,'none','#729a9a',3)+
   dot(0,0,30,shade('brass','c'),deep,3)+rivet(-34,0,.61)+rivet(34,0,.61)+
   dot(0,0,16,deep)+r(-7,-10,14,22,3,shade('iron','h'),deep,2)
 }
 function bronzeRing(){
  const base=dot(0,57,57,'none',deep,21)+dot(0,57,57,'none',shade('brass','d'),16)+
    l('M-52 36Q-42 8-11 5M-5 109Q34 114 50 77',cream,4.5)+
    l('M-59 61Q-56 89-34 104M18 8Q41 14 53 39','#9f582c',3)
  return base
 }
 function pullingHand(front){
  const sleeve=r(-46,65,92,101,6,shade('blue','h'),ink,3.1)+
   p('M-59 74L45 67L62 178H-75Z',shade('blue','d'),ink,3.4)+
   p('M-49 73L48 67L53 93L-53 101Z',shade('paper'),ink,3.3)+
   l('M-47 80L44 74M-31 112Q-45 127-45 162','#89d3c4',3.3)
  const palm=p('M-35 0Q-51 8-43 29Q-43 48-26 59L-26 87H29L31 58Q52 42 49 16L47-8Q43-20 30-15L18-18L-10-14Z',shade('skin','d'),line,3.2)+
    l('M-31 42Q-10 55 4 48M29 34L13 52','#cc7950',2.4)
  if(!front)return palm+sleeve
  const fingers=rep(4,i=>{
   const x=-30+i*20,y=[-8,-10,-10,-7][i]
   const knuckle=stamp('finger',()=>p('M-10 2Q-12-10 1-10Q10-9 10 1V13Q10 25-1 24Q-11 24-10 12Z',shade('skin','d'),line,2.4)+
     e(0,1,6,7,'#ffe7c2','#de986a',1.6)+l('M-5 13H4','#d7865d',1.8))
   return g(x,y,knuckle,1,[4,0,-3,-6][i])
  })
  const thumb=p('M49 18Q55 1 40-13L25-17Q10-22 6-10Q3-2 18 4L28 13Q20 29 24 38',shade('skin','d'),line,2.9)+
     p('M11-11Q15-19 27-13L24-4Q12-6 11-11Z','#fff0d5','#d7905b',1.6)+
     l('M37 7L31 12','#d3885b',2.3)
  return fingers+thumb
 }
 function knocker(){
  // A pin through the ring's top stays fixed to the plate. Project the leaf and the
  // ring separately. The hand follows the opposite point on the ring, not its hinge.
  const x0=56,y0=28,u=306,v=91,len=114,d=.14,rad=Math.PI/180
  const timeline=[[0,0,0],[19,0,0],[24,0,0],[29,0,10],[35,0,36],[42,0,49],[46,1,49],[50,5,49],[56,14,49],[62,24,48],[69,36,47],[76,46,44],[83,54,40],[90,58,38],[95,58,37],[100,58,37]]
  const swing=[],pull=[],grab=[],thick=[]
  const val=n=>Math.round(1e5*n)/1e5
  for(const [t,a,b] of timeline){
   const c=Math.cos(a*rad),s=Math.sin(a*rad),sn=Math.sin(b*rad),cs=Math.cos(b*rad)
   const dx=-s*sn,dy=cs+d*c*sn
   swing.push([t,0,0,val(Math.atan(d*s/c)/rad),val(c),1])
   const h=cs+d*sn/c
   pull.push([t,0,0,val(Math.atan(dx/(c*h))/rad),1,val(h)])
   const lift=t===0?190:0
   grab.push([t,f(x0+c*u+len*dx),f(y0+v+u*s*d+len*dy+lift),f(-a*.11),f(1-a*.005),1])
   thick.push([t,f(413*c),f(413*d*s),0,f(Math.min(s,(413-413*c)/23)),1])
  }
  const leaf=stamp('leaf',timberLeaf)
  const garden=horizon(165,404)+grove(409,144,1.02)+grove(526,156,1.32)+stoneWall(248)+
    hallWall(364,216,.51)+roofLine(364,202,.51)+paving(248)
  const frame=r(0,0,55,336,1,shade('cinnabar','h'),chest,3)+
    r(0,0,640,28,1,shade('sea'),ink,3)+l('M0 8H640M0 20H640',aqua,3)+
    r(-1,295,642,16,1,shade('cedar'),earth,3)+l('M0 298H640',cream,2.5)
  const fixed=g(882,28,mirror(0,leaf))
  const edge=p('M0 0L22-3V274L0 276Z',shade('cedar','h'),earth,3)+l('M9 11V181M9 232V267',pale,2.2)
  const face=g(x0,y0,track(edge,thick,true)+track(leaf+g(u,v,backPlate()),swing,true,'Y'))
  const pin=r(-12,-11,24,29,6,shade('iron','h'),deep,3)+l('M-7-4V12M7-4V12',gold,2.9)
  const hardware=g(x0,y0,track(g(u,v,track(bronzeRing(),pull,true,'X')+pin),swing,true,'Y'))
  const hand=front=>on?track(pullingHand(front),grab,true):''
  const gleams=wink(370,136,72,1.21)+wink(396,122,73,.78)
  return garden+frame+fixed+face+hand(false)+hardware+hand(true)+gleams
 }
 function woodTie(){
  return stamp('tieTimber',()=>p('M0 0L17-17H420L404 0Z',shade('gold'),earth,3)+
    r(-2,0,405,94,1,shade('cedar'),earth,3.2)+
    p('M403 0L420-17V79L403 94Z',chest,earth,2.9)+
    l('M2 6H399M14 57Q57 49 94 58Q126 68 149 55M260 31Q324 44 377 30M208 17H265',pale,3)+
    l('M5 80Q51 71 80 81T163 79M201 39L276 42M315 64Q371 79 388 55M10 25L72 21',chest,2.4)+
    e(347,36,18,5,'none',chest,2.2,3))
 }
 function upright(){
  return stamp('verticalBoard',()=>p('M-46-134L-26-152H66L46-134Z',shade('cedar'),earth,2.8)+
    p('M46-134L66-152V117L46 135Z',shade('red','h'),wine,2.9)+
    r(-46,-134,92,269,1,shade('lacquer','h'),wine,3.2)+
    l('M-39-129V94M-39 106V125M-38-128H39','#ffbd80',2.8)+
    l('M-27-119V-65Q-26-41-19-36Q-9-27-18-8Q-28 23-24 91M29-117Q30-37 14-12Q3 8 21 67Q26 81 22 109','#a43a32',2.4)+
    l('M-21-89V-75M-15 53Q-15 38-7 16M18-78Q23-42 14-34','#f69155',2.6)+
    e(-22,-15,4,13,'none','#ef8954',2.6,-3)+dot(0,0,6,deep,wine,2.3))
 }
 function nailInset(keys){
  const lens=dot(0,0,128,shade('skyLight','d'))+
    r(24,-54,117,108,1,shade('cedar'),earth,3.4)+
    l('M33-46H120M36 42Q64 39 121 43M81 21Q103 17 134 26',pale,3)+
    l('M41-31Q71-21 120-31M79 4Q103-5 119 0M39 21H64',chest,2.6)+
    r(-18,-152,42,300,1,shade('lacquer','h'),wine,3.6)+
    l('M-11-132V-40M-11 55V114M13 98V51','#ffb271',3)+
    l('M3-105Q-4-69 8-40M3 40V83','#a72b2c',2.5)
  const nail=p('M0-10L72-7L94 0L72 7L0 10Z',shade('iron'),deep,3)+
    l('M0-5L72-3','#cde5ce',3.5)+
    p('M0-27Q-24-23-24 0Q-24 23 0 27Z',shade('brass','h'),deep,3)+
    l('M-17-4Q-15-13-5-18',cream,3.2)
  const spike=track(nail,keys.map(([t,s])=>[t,f(-18-80*s)]),true)
  const shape='section'
  defs.set(shape,'<clipPath id="'+root(shape)+'">'+dot(0,0,124,cream)+'</clipPath>')
  const note=reveal(doubleLine('M-98-57H-40M-60-75L-38-57L-60-39',6),18,33,false)
  return g(492,176,dot(0,8,132,'#6e412f63')+dot(0,0,132,cream,ink,4)+
    '<g clip-path="'+paint(shape)+'">'+lens+note+spike+'</g>'+
    dot(0,0,124,'none',chest,3)+l('M-112-55Q-79-124 0-124',gold,4)+
    spark(-43,-34,72,.96)+wink(43,36,72,.88))
 }
 function tapping(keys){
  const head=p('M-39-16H-12L-5-21H0V21H-5L-12 16H-39V23H-70L-93 8L-77 6L-56 10V-15Z',shade('iron'),deep,3.2)+
    r(-16,-22,16,44,4,shade('iron','h'),deep,3.1)+
    l('M-11-16V15M-66-10H-25M-59 14H-29','#abc6c1',2.7)
  const wood=p('M-67 5L-36 5L-39 203H-72Z',shade('cedar','h'),earth,3.6)+
    l('M-55 24L-59 143M-51 158L-50 194',pale,3.3)+
    r(-69,12,36,26,3,shade('gold'),earth,3)+l('M-61 20H-40M-60 30H-42',earth,2.7)
  return track(wood+head,keys.map(([t,s,d])=>[t,f(-63*s-19-d),0]),true)
 }
 function stud(){
  const sky=horizon(167,369)+grove(599,179,1.54)+grove(35,217,1.04)+stoneWall(267)+paving(267)
  const keys=[[0,1,189],[24,1,189],[32,1,55],[35,1,0],[41,.5,0],[48,.5,39],[54,.5,59],[59,.5,0],[65,0,0],[74,0,44],[89,0,212],[100,0,212]]
  const direction=-23
  const board=rep(3,i=>track(upright(),[[0,(i-1)*119],[5,(i-1)*119],[22,(i-1)*92],[100,(i-1)*92]]))
  const joint=g(0,0,p('M-65-5H-6L2 0L-6 5H-65Z',shade('iron'),deep,2.6)+
    l('M-64-2H-8','#b7d7d4',2.3))
  const shaft=track(joint,keys.map(([t,s])=>[t,0,0,0,s,1]),true)
  const spike=track(rivet(0,0,1.82),keys.map(([t,s])=>[t,-63*s]),true)
  const impact=flash(gleam(3,-29,.93),34,45)+flash(gleam(10,30,1.05),58,70)
  const hammer=on?tapping(keys):''
  const close=rep(2,i=>{
   const x=(i?1:-1)*92,a=70+i*9
   const stud=track(rivet(x,0,1.56),[[0,0,0,0,1,1,0],[a,0,0,0,1,1,0],[a+6,0,-3,0,1,1,.85],[a+12,0,0],[100,0,0]])
   return stud+wink(x+14,-16,a+3)
  })
  const leader=doubleLine('M196 182Q281 78 390 121',3.4,cream)+dot(196,182,3.6,cream,earth,1.7)
  return sky+g(0,136,woodTie())+e(176,320,155,15,'#83563450')+
    g(176,183,board+close+g(0,0,shaft+spike+hammer+impact,1,direction))+
    leader+nailInset(keys)
 }
 function hipRoof(high){
  const id=high?'loftCrown':'loftApron'
  return stamp(id,()=>{
   const ridge=high?78:139
   const shoulder=high?-35:-21
   const shape='M-218-18Q-186 2-'+ridge+' '+shoulder+'Q0 '+(shoulder+7)+' '+ridge+' '+shoulder+'Q186 2 218-18L189 1Q0 20-189 1Z'
   const rays=rep(high?33:41,i=>{
    const t=high?(i-16)/16:(i-20)/20
    return 'M'+f(t*(ridge-2))+' '+f(shoulder+3.5*(1-t*t))+'L'+f(t*192)+' '+f(8-11*t*t)
   })
   const tip=stamp('finial',()=>p('M0 0Q-3-15 7-12Q16-8 11-3Q18 5 33 10L27 14L1 2Z',
     shade('glaze'),ink,3)+l('M5-7L7-7M11 2L20 7',aqua,1.9))
   const crest=high?l('M-78-36Q0-30 78-36',deep,9)+l('M-78-38Q0-32 78-38','#b2d7bc',3)+
     g(78,-36,tip)+g(-78,-36,tip,'-1 1'):''
   const hip='M-217-18Q-182 0-'+ridge+' '+shoulder+'M217-18Q182 0 '+ridge+' '+shoulder
   const eave='M-217-18Q-183 10 0 9Q183 10 217-18'
   const details=pattern('loftBells',19,15,r(0,0,19,15,1,jade)+
     p('M0 4L9 10L19 4',jade2,aqua,1.8)+dot(9,5,2.2,red,pale,1.6))
   return r(-174,-2,348,23,2,details,ink,3)+l('M-174 17H174',red,5)+l('M-174 20H174',pale,2)+
    p(shape,shade('glaze'),ink,3)+l(rays,'#8fc7bf',1.8)+l(hip,deep,5)+l(hip,'#92b3a8',1.9)+
    l(eave,deep,9)+l(eave,'#6fa5a1',2.8)+crest
  })
 }
 function lookoutFloor(high,observer=''){
  // Two wooden storeys with three front bays. The upper roof has a short ridge.
  const z=high?.81:1
  const posts=rep(4,i=>stamp('loftColumn',()=>r(-7,0,14,59,1,shade('cinnabar','h'),wine,2.7)+
    r(-10,48,20,10,2,shade('stone'),earth,2)+p('M-22 0H22L16 8H12L8 16H-8L-12 8H-16Z',jade,ink,2.4)+
    l('M-14 6H14M-9 11H9',gold,2),-150+100*i,0))
  const openings=stamp('loftRoom',()=>r(-151,-5,302,63,1,'#253648',deep,2.7)+
    rep(3,i=>r(-137+100*i,9,74,43,1,'#225760')+stamp('shutter',()=>r(-32,0,64,36,1,'#365465')+l('M-28 4V33M28 4V33M-18 6V31M18 6V31M0 6V31','#49807c',2.9)+l('M-28 7H28M-28 15H28','#214b57',2.3),-100+100*i,12))+posts)
  const railing=stamp('loftBalcony',()=>l(rep(24,i=>'M'+(-149+i*13)+' 41v14'),red,5)+
    r(-158,36,316,7,1,shade('red'),wine,2.1)+l('M-154 38H154',gold,2)+
    r(-159,52,318,6,1,jade,ink,2)+l('M-156 55H156',aqua,2))
  const deck=g(0,-56,openings+(observer?r(-134,5,68,40,1,'#659c90',deep,2)+observer:'')+(high?g(0,5,railing):railing),z+' 1')
  return deck+g(0,high?-64:-60,hipRoof(high),z)
 }
 function lookout(high){
  const front=stamp('looker',()=>{
   const boots=p('M-48 182H-16V243H-71L-67 228L-48 222ZM48 182H16V243H73L68 228L48 222Z',
    shade('sash'),ink,3.8)
   return boots+carrying(1)
  })
  return high?g(-101,27,p('M-63 100Q-74 42-31 40H31Q74 42 63 100Z',shade('blue','d'),ink,3.2)+l('M-30 46Q0 79 35 45',cream,7)+face(1),'-.214 .179'):g(209,272,front,'-.245 .245')
 }
 function pavilion(){
  const sky=horizon(183,543)+grove(16,195,1.47)+grove(110,191,.83)+grove(603,204,1.48)+stoneWall(293)+paving(293)
  const channel=p('M291 286H349L403 362H237Z',shade('arch'),chest,2.3)+l('M296 290L251 358M344 290L389 358',cream,2.6)
  const inner=rep(3,i=>stamp('viewIn',()=>r(-43,218,86,91,2,shade('skyLight'),earth,2)+
    p('M-43 269L-19 247L-7 261L14 250L43 274V293H-43Z','#5c987b')+
    r(-43,290,86,21,0,shade('ground'))+r(-43,281,86,16,0,shade('stone'),chest,2.1)+l('M-43 279H43',ink,6),210+i*110,0))
  const base=g(144,165,tunnelDepth(120,62)+tunnelDepth(320,77)+tunnelDepth(520,62)+stoneFront(),.55)
  const lower=track(lookoutFloor(false),[[0,320,112,0,1,1,0],[5,320,112,0,1,1,0],[17,320,122],[34,320,186],[100,320,186]])
  const upper=track(lookoutFloor(true,reveal(lookout(true),68,75)),[[0,320,17,0,1,1,0],[35,320,17,0,1,1,0],[46,320,42],[68,320,107],[100,320,107]])
  const sight=stamp('sight',()=>p('M0 0L-141-20V20Z','#fff39366')+
    rep(6,i=>dot(-13-22*i,0,3.6,cream,'#a86520',1.7)))
  const views=g(197,273,sight)+reveal(g(225,78,sight),74,84)+
    spark(501,182,31,1.17)+spark(477,86,64,1.21)
  const scene=maple(39,278,.95,42)+track(bird(0,0,.78,0,false,true),[[0,275,74,4],[15,98,52,1],[43,88,48,7],[100,65,71,-3]])
  return sky+channel+inner+lower+upper+base+lookout(false)+views+scene
 }
 function mapRoof(x,y,z=1){
  return stamp('mapRoof',()=>p('M-102-15Q-76-9-48-33H48Q76-9 102-15L90-3Q0 8-90-3Z',shade('glaze'),ink,3.2)+
    l(rep(15,i=>'M'+(7*i-49)+'-30L'+(12*i-84)+'-4'),'#93bdb1',2.1)+
    l('M-51-35H51M-104-15Q-86 1 0 1Q86 1 104-15',deep,6.7)+
    l('M-104-17Q-86-2 0-2Q86-2 104-17M-52-37H52',aqua,2.1)+
    l('M-56-33L-55-42M56-33L55-42',deep,4.5),x,y,z)
 }
 function courtyardGate(x,y,z){
  const gate=stamp('yardGate',()=>{
   const arcades=rep(3,i=>r(-70+48*i,-31,44,32,0,'#664637',ink,3)+
    p('M'+(-69+48*i)+'-1l9-17h22l10 17Z',pale))
   const post=rep(4,i=>r(i*48-77,-39,10,40,1,shade('cinnabar','h'),wine,2.4))
   return r(-82,-57,164,32,0,jade,ink,3)+l('M-69-45H69',aqua,4)+
     arcades+post+r(-82,-34,164,7,0,gold,earth,2.8)+
     mapRoof(0,-38,'1 .45')+r(-62,-60,124,11,1,red,ink,2.3)+
     mapRoof(0,-61,'.84 .45')
  })
  return g(x,y,gate,z+' '+f(z*.85))
 }
 function mainPortal(x,y){
  const face=p('M-105-35H105V0H-105Z',shade('lip'),earth,2.3)+
    l('M-102-29H102M-102-2H102',cream,3)+
    rep(3,i=>g((i-1)*62,0,stamp('passage',()=>p('M-19 0V-12A19 19 0 0 1 19-12V0Z',shade('dusk'),earth,2)+
     p('M-13 0V-10A13 13 0 0 1 13-10V0Z',earth)+p('M-13 0L-8-10H8L13 0Z',pale)),i===1?'1.2 1.05':1))
  const tower=r(-81,-74,162,40,0,shade('cinnabar','h'),ink,2.8)+
    rep(3,i=>r(i*54-75,-55,41,15,1,jade,ink,2.6))+
    l('M-76-39H76',pale,2.6)+mapRoof(0,-55,'1.12 .49')+mapRoof(0,-69,'.93 .49')
  return g(x,y,tower+face,'1 .88')
 }
 function gateWalks(y){
  const tiles=pattern('passages',11,29,r(0,0,11,29,0,shade('glaze'))+l('M3 1V28','#8eb4af',2.3))
  return g(0,y,r(-10,-17,660,18,0,'#d2a16c',chest,2)+
   l(rep(21,i=>'M'+(i*32)+'-15V0'),'#a53c32',6)+
   r(-10,-28,660,15,0,tiles,ink,2.3)+l('M-5-16H645','#84afa1',2.2))
 }
 function mapStream(){
  const bank=stamp('edge',()=>r(0,-5,640,9,0,masonry(41,24),chest,2.2)+l('M0-3H640',paper,2.5))
  const water=r(0,145,640,49,0,shade('river'))+
    waves(89,176,.72)+waves(181,158,.72)+waves(279,176,.58)+waves(443,164,.66)+waves(589,174,.73)+
    g(0,145,bank)+g(0,194,bank)
  const stones=p('M294 137H409L372 203H246Z',shade('stone'),earth,2.8)+
    l('M332 139L286 202M367 139L329 202M279 160L392 160M263 182L379 182','#a17659',2.5)+
    l('M336 140L291 201M365 140L325 201',paper,3.3)
  const rail=(x,d)=>{
   const t='M'+x+' 131l-'+d+' 66'
   return l(t,earth,12)+l(t,'#e3c398',8)+l(t,paper,3.7)+
    rep(4,i=>r(f(x-i*d/3-7),125+22*i,14,16,2,shade('arch'),chest,2.3))
  }
  return water+stones+rail(294,48)+rail(409,37)
 }
 function mapGround(){
  const tiles=pattern('court',85,48,r(0,0,85,48,1,'#f4d399')+
    l('M0 0H85M0 24H85M0 0V24M44 24V48','#ca925a',2.1)+
    l('M5 3H64M32 26H77','#fff3c7',2))
  const tree=(x,y,z)=>g(x,y,e(0,-1,50,10,'#9149324d')+grove(0,-62,1),z)
  return horizon(63,60)+r(0,55,640,305,0,tiles)+
    p('M356 62H440L300 360H88Z',shade('lip'),chest,2.4)+
    p('M387 65H410L230 360H165Z',shade('arch'),chest,2.2)+
    l('M360 66L97 356M435 66L295 356',paper,3.6)+
    tree(69,98,.62)+tree(153,92,.44)+tree(551,94,.58)+tree(610,100,.43)+
   tree(47,296,.53)+tree(418,301,.44)+tree(526,290,.54)+tree(600,296,.47)
 }
 function path(){
  // North is up. A toy light visits the five landmarks; it is not a ceremonial route.
  const palace=g(397,60,r(-63,-4,126,9,1,shade('stone'),chest,2.2)+r(-74,4,148,8,1,shade('arch'),chest,2.3)+
    p('M-29-4H29L37 12H-37Z',shade('stone'),chest,1.9)+l('M-27 1H27M-32 8H32',cream,2)+mainHall(0,-4,.244))
  const plane=mapGround()+gateWalks(131)+mapStream()+gateWalks(244)+gateWalks(330)
  const route=[[0,275,343],[10,282,329],[29,328,244],[49,357,172],[65,400,129],[87,415,65],[100,415,65]]
  const behind=rep(5,i=>{
   const [[t,x,y],[n,a,b]]=route.slice(i,i+2)
   const ray='M'+x+' '+y+'L'+a+' '+b
   return reveal(l(ray,'#a05225',16)+l(ray,'#ffd654',11)+l(ray,'#ffffae',4),t+1,n)
  })
  const street=palace+courtyardGate(365,132,.73)+courtyardGate(283,245,.94)+mainPortal(220,335)
  const chevron=stamp('chevron',()=>p('M0-14L13 11L0 6L-13 11Z','#ffd351',earth,2.3)+l('M-7 6L0-7L7 6',paper,2.5))
  const guide=rep(5,i=>{
   const [t,x,y]=route[i+1]
   return i<4?reveal(g(x,y-5,chevron,1,27),t-4,t+2):spark(x-29,y-11,79)
  })
  const beads=rep(4,i=>{
   const [[t,x,y],[n,a,b]]=route.slice(i+1,i+3),samples=[4,3,1,3][i]
   return reveal(rep(samples,j=>{
    const q=(j+1)/(samples+1)
    return stamp('light',()=>dot(0,0,5.7,'#ffe677',earth,1.7)+dot(0,0,2.8,'#fffbd2'),f(x+(a-x)*q),f(y+(b-y)*q-3))
   }),t+1,n-3)
  })
  const cursor=track(dot(0,0,12,'#fff087a5')+gleam(0,0,.98),route,true)
  return plane+behind+street+beads+guide+cursor
 }
 function spanStone(x,z){
  return stamp('vaultStone',()=>{
   const joints=rep(8,i=>{
    const a=(i+1)*Math.PI/9,c=Math.cos(a),s=Math.sin(a)
    return 'M'+f(81*c)+' '+f(-69*s)+'L'+f(101*c)+' '+f(-89*s)
   })
   const arc='M-101 0A101 89 0 0 1 101 0H81A81 69 0 0 0-81 0Z'
   const reveal=p('M-81 0A81 69 0 0 1 81 0H62C46-65-67-69-71 0Z','#725142',earth,2.8)+
     l('M-56-49L-53-42M-9-68L-11-51M42-57L31-39M73-28L50-21','#ba8f6f',2.2)
   return reveal+p(arc,shade('arch','d'),earth,3.3)+
     l('M-96 0A96 84 0 0 1 96 0',paper,3.5)+l(joints,chest,2.3)
  },x,0,z)
 }
 function railingBeam(){
  return stamp('longRail',()=>{
   const post=stamp('spindle',()=>p('M-8-40Q-11-28-4-22L-5-8L-11-3V2H11V-3L5-8L4-22Q11-28 8-40Z',shade('stone','h'),earth,2.2)+
    l('M-4-32Q1-25 5-32M-5-8H5',chest,2.1))
   const end=stamp('upright',()=>r(-11,-50,22,55,1,shade('lip','h'),earth,2.5)+
    r(-14,-56,28,13,2,shade('stone'),earth,2.4)+l('M-8-51H7M-6-38V-5',cream,2.6))
   return rep(13,i=>g(i*48,0,i%6===0?end:post))+
    r(-2,-49,580,12,3,shade('stone'),earth,2.6)+
    l('M0-46H575',paper,2.8)
  })
 }
 function bridgeSide(){
  const wall=p('M-224-94H479V0H413.29A71.28 60.72 0 0 0 270.72 0H213A81 69 0 0 0 51 0H-224Z',
   masonry(72,54),earth,3)
  const edges=spanStone(132,1)+spanStone(342,.88)+
    r(-225,-8,275,10,1,shade('dusk'),earth,2.7)+r(212,-8,59,10,2,shade('dusk'),earth,2.7)+
    r(413,-8,62,10,2,shade('dusk'),earth,2.7)+
    r(-225,-106,708,17,0,shade('stone'),earth,2.9)+
    l('M-220-102H481',paper,3)+l(rep(13,i=>'M'+(i*61-192)+'-105v14'),chest,2)
  const rail=g(-45,-106,railingBeam())
  return wall+edges+rail
 }
 function diagonal(x,y,body){
  return '<g transform="matrix(1 -.31 0 1 '+x+' '+y+')">'+body+'</g>'
 }
 function stream(){
  // A single leaf moves without changing layers. Solid masonry hides it until it
  // reaches the opening. Surface waves are in front of the abutment.
  const sky=horizon(39,518)+grove(83,21,.94)+grove(245,22,.92)+grove(405,38,.74)+
   r(0,37,640,25,1,masonry(56,47,'bank'),chest,2.8)+l('M0 40H640',cream,3)
  const flow=r(0,62,640,298,0,shade('river'))+
   p('M-5 82Q81 60 207 126T513 128L660 190V60H0Z','#11636e60')+
   p('M217 321Q278 346 374 311T660 233V362H210Z','#54c6b2')+
   l('M-10 81Q108 58 200 120M-15 102Q74 86 148 122M307 331Q373 322 470 283T692 239M506 353Q610 343 644 309','#a9f3cb',4)+
   waves(173,87,.84)+waves(260,71,.72)+waves(425,264,.73)+waves(538,268,1.03)+waves(554,192,.75)+waves(600,236,.62)
  const shadow=p('M0 128L175 73L646 192L651 244L225 350L0 349Z','#0a485c68')+
    p('M174 330L419 250L446 283L228 354Z','#06666f55')
  const keys=[[0,56,92,-24,1.14],[7,58,94,-23,1.16],[20,142,144,8,1.23],[35,226,209,32,1.28],
    [52,312,259,58,1.3],[64,362,287,68,1.39],[78,448,306,135,1.47],[93,537,313,164,1.58],[100,565,310,182,1.61]]
  const ripples=l('M-48-9Q-70 1-43 11M27-12Q66-1 35 11M-17 15Q15 19 31 15','#cefff0',3)+
    e(1,2,38,8,'#15576780')
  const wake=track(ripples,keys.map(([t,x,y,a,z])=>[t,x,y+5,0,f(z*.8)]),true)
  const leaf=track(maple(0,0,1),keys,true)
  const deck=diagonal(73,269,g(-27,-105,railingBeam())+
    p('M-289-105H523L668-4H-144Z',shade('stone'),earth,2.6)+
    l('M-196-99H544M-165-12H658',paper,3)+
    l('M-165-71H549M-145-44H604'+rep(10,i=>'M'+(-97+i*76)+'-104l144 100'),'#bf976d',2.1))
  const bank=diagonal(218,325,bridgeSide())
  const surface=track(waves(266,339,.7)+waves(350,330,.86),[[0,-14,-4],[44,18,3],[100,41,12]])+waves(600,348,.64)+
    spark(590,264,79,1.2)+wink(508,328,76,.91)
  const rush=track(l('M-41-2Q-23-9-11-2M-18 7Q-6 2 6 6T32 2','#cafaeb',3.1),
   [[0,318,269,0,.2,.2,0],[23,318,269,0,.2,.2,0],[43,343,286,0,1,1,1],[61,450,317,0,1.5,1.5,0],[100,455,317,0,1.5,1.5,0]])
  return sky+flow+shadow+rush+wake+leaf+deck+bank+surface
 }
 function slates(side){
  // The two sloping planes share a single ridge axis, (180,-144). Each row of
  // tiles runs down its slope, perpendicular to that axis in the roof model.
  const {symbol,has}=A
  if(!has('run')){
   const bed=rep(4,i=>g(0,i*55,p('M0 0Q24 7 48 0V55Q24 72 0 55Z',shade('tile','h'),deep,2.3)+
     l('M8 54Q24 64 40 54','#81b1ad',2.4)))
   const cap=r(-8,-1,16,221,4,shade('rolling','h'),deep,2.8)+
     l('M-3 0V218','#c8e2cc',1.85)+l('M-7 49Q0 45 7 49M-7 105Q0 101 7 105M-7 162Q0 158 7 162',ink,3)
   symbol('run',bed+cap)
   symbol('edgeRow',cap)
  }
  const mat='matrix(.625 -.5 '+f(side*290/220)+' '+f(118/220)+' 0 0)'
  const plane='<g transform="'+mat+'">'+rep(6,i=>A.use('run',i*48,0))+A.use('edgeRow',288,0)+'</g>'
  const ends=rep(7,i=>stamp('roundEnd',()=>dot(0,0,10,shade('glaze','c'),deep,2.7)+
    dot(0,0,6.5,'none',aqua,1.3)+dot(0,0,2.6,pale),side*290+i*30,118-24*i))
  return plane+ends
 }
 function peakBed(){
  const base=p('M-43-2Q-15-20 0-20L177-164L221-153L42-2L43 23Q-4-3-47 22Z',shade('dusk'),earth,2.7)+
    p('M39-6L218-152V-126L39 19Z',shade('lip','h'),earth,2.3)
  const courses=rep(3,i=>stamp('flatRidge',()=>{
   const side=p('M-42 0L138-144H222L42 0Z',shade('glaze','d'),ink,2.6)+
    p('M42 0L222-144V-134L42 10Z',shade('tile','d'),deep,2.6)
   const face=p('M-42 0Q0 12 42 0V10Q0 22-42 10Z',shade('tile'),deep,2.7)
   return side+face+l('M45 4L218-135M-39 3Q0 14 39 3','#9ac8bd',2.1)
  },0,-11*(i+1)))
  const groove=rep(5,i=>g(36*i,-28.8*i,l('M-42-33Q0-21 42-33',deep,2.1)+l('M-39-35Q0-24 39-35','#9dc6b7',1.8)))
  return base+courses+groove
 }
 function ridgeCap(){
  // Half-round profile projected along the line of the crown. The front lip
  // lies outside the supporting surface. Only the tangent side is visible.
  return stamp('capStone',()=>{
   const shell='M-19.37-24.21L20.63-56.21A31 31 0 0 1 71-32L31 0A31 31 0 0 0-19.37-24.21Z'
   const rim='M-31 0A31 31 0 0 1 31 0H22A22 22 0 0 0-22 0Z'
   return p('M-23 0A23 23 0 0 1 23 0Z',deep)+p(shell,shade('rolling','d'),deep,3)+
     l('M-8-29L28-58M29-11L66-41','#b3ded0',3)+
     l('M-2-24L35-54M31-6L68-36','#265767',2.2)+
     p(rim,shade('mint'),deep,2.9)+l('M-28-3Q-25-26-4-28M7-27Q23-23 27-6',paper,2.6)
  })
 }
 function ridge(){
  const sky=horizon(145,542)+grove(25,213,1.1)+grove(607,199,1.1)
  const gable=p('M-305 147L0 1L310 142V188H-297Z','#fdf1c5',ink,3)+
   p('M-242 146L0 28L242 146H186L0 55L-186 146Z',shade('red'),wine,3)+
   r(-24,24,48,152,2,shade('cinnabar','h'),wine,3.1)+
   l('M-300 124L0 0L300 124',deep,30)+l('M-300 122L0 0L300 122',jade2,23)+
   l('M-300 126L0 4L300 126',aqua,3.4)+l('M-300 136L0 14L300 136',gold,3.6)+
   pearl(0,27,1.35)
  const capping=rep(5,k=>{
   const i=4-k,x=36*i,y=f(-31-28.8*i),start=3+k*16
   return i?track(ridgeCap(),[[0,x,y-56,0,1,1,0],[start,x,y-56,0,1,1,0],[start+6,x,y-32],[start+17,x,y],[100,x,y]]):
     track(ridgeCap(),[[0,-51,-133,-8],[58,-51,-133,-8],[72,-1,-103],[87,0,-31],[100,0,-31]])
  })
  const point=reveal(doubleLine('M-12-136Q18-124 13-86M1-98L13-83L26-99',5.4),44,57,false)
  const flash=spark(-41,-31,81,1.08)+wink(190,-184,24,1.07)+wink(129,-95,70,.99)
  return sky+g(236,231,slates(-1)+slates(1)+gable+peakBed()+capping+point+flash)
 }
 function cornerColumn(){
  const post=r(199,236,100,138,1,shade('cinnabar','h'),wine,3.8)+
    l('M223 264V333M223 342V366M279 307V331','#fd8b635c',4.2)
  const capital=p('M144 213L355 224L347 247L312 252L298 271H202L184 252L154 242Z',
    shade('mint'),ink,3.8)+
   p('M194 257Q247 266 304 257V284Q249 293 194 284Z',jade,deep,3)+
   l('M158 237L220 247M291 247L333 241M201 277Q247 285 296 277',red,6.8)+
   l('M157 232L213 241M287 242L329 236M199 271Q240 278 302 271',gold,3)+
   l('M204 265Q233 269 297 265',aqua,3)+pearl(246,268,.8)
  return post+capital
 }
 function cornerFrame(){
  const canopy=p('M-40 106Q226 154 469 38Q558 156 680 190V361L242 248L-40 221Z',shade('sea'),deep,3)
  const rafter=stamp('eaveWood',()=>r(-2,-11,206,22,5,shade('mint'),ink,3.1)+
    l('M5 4H199','#1c706c',5)+l('M18-6H174',aqua,2.3)+
    r(166,-12,26,24,1,shade('red'),ink,2.1)+l('M172-9V8M186-9V8',gold,2.7))
  const series=(left,n)=>rep(n,i=>{
   const a=left?(i+.25)*.91/n:.13+(i+.12)*.89/n
   const u=1-a
   const x0=left?-54+298*a:244+424*a
   const y0=left?212+36*a:248+110*a
   const x1=left?-40*u*u+452*u*a+469*a*a:469*u*u+1116*u*a+680*a*a
   const y1=left?106*u*u+308*u*a+38*a*a:38*u*u+312*u*a+190*a*a
   const dx=x1-x0,dy=y1-y0+21
   return g(f(x0),f(y0),rafter,f(Math.hypot(dx,dy)/200)+' 1',f(Math.atan2(dy,dx)*180/Math.PI))+
    stamp('rafterTip',()=>dot(0,0,14,shade('red','c'),deep,2.8)+dot(0,0,9.9,'none',pale,2.8)+
      dot(0,0,5,'#b1dfbd',deep,1.5),f(x1),f(y1+21))
  })
  const eaves='M-40 106Q226 154 469 38Q558 156 680 190'
  const edge=l(eaves,deep,33)+l(eaves,'#417280',25)+l(eaves,'#6ea9ac',11)+
    l('M-40 111Q226 159 469 43Q558 161 680 195','#193b52',7)+
    l('M-40 99Q226 147 469 31Q558 149 680 183','#c6e2d5',2.7)
  const channel='M-10 221L239 240L680 359'
  const fascia=l(channel,deep,39)+l(channel,jade,30)+l(channel,red,14)+l(channel,gold,4)+
    l('M-10 210L239 229L680 348',aqua,3.8)
  return canopy+series(true,11)+series(false,7)+edge+fascia
 }
 function eaveCorner(highlight){
  const shape='M-158-20H249Q325-17 418-44L430-3Q354 21 260 22H-158Z'
  const side='M-158 22H260Q365 18 430-3L451 21Q361 48 272 46H-148Z'
  const end='M418-44L440-24L451 21L430-3Z'
  const lineColor=highlight?earth:deep
  const timber=p(side,highlight?shade('wood'):shade('jade'),lineColor,3.5)+
    p(shape,highlight?shade('gold'):shade('mint'),lineColor,3.3)+
    p(end,highlight?shade('cedar'):shade('red'),lineColor,3.4)
  const grain=l('M-124-12L242-12Q336-10 409-34M79 15H264Q355 14 422-8M185 28H277Q360 28 425 8',highlight?cream:aqua,3.4)+
    l('M-38 7H132M201 7L235 8Q274 12 311 3Q345-3 379-6M147-4H272Q348-6 360-12M239 38L310 37M333 34L397 20',
     highlight?'#b7662a':'#1a755f',2.9)+
    l('M428-27L436-19L440 0',highlight?pale:gold,2.8)
  const trim=highlight?
   l('M-97-18H244Q338-17 418-42M-133 44H266Q340 48 450 19','#ffe788',5.3):
   p('M206-18H253L294 0L251 19H206L167 0ZM330-20L379-31L423-21L398 1L345 13L316 0Z',
    '#167165',deep,3)+l('M147-6L175 0L152 9M287-10L307 0L287 9M199 34H275Q362 30 434 11',gold,3.6)+pearl(229,1,.82)+pearl(370,-10,.82)
  return timber+grain+trim
 }
 function corner(){
  // Seen from below. The diagonally projecting timber is already present.
  // Warm light follows it outwards. No framing member moves or disappears.
  const backdrop=horizon(269,377)+grove(563,341,.96)+grove(621,346,1.06)+
   r(0,209,187,164,1,shade('cinnabar'),earth,3.3)+r(-5,254,157,115,1,'#f7d69d',jade,6)+
   l(rep(7,i=>'M'+(10+20*i)+' 257V363')+'M0 277H152M0 305H152M0 319H152M0 347H152',jade,5)
  const post=cornerColumn()
  const deck=cornerFrame()
  const support=g(150,309,eaveCorner(false),1,-37)
  const xray=reveal(r(-3,-2,647,364,1,'#0c304e6c'),4,39)
  const light=reveal(eaveCorner(true),18,55)
  const pulse=track(gleam(0,0,1.49),[[0,46,18,0,0],[8,54,18],[36,153,4],[67,315,-4],[86,426,-24],[100,426,-24]])
  const thrust=reveal(doubleLine('M135 1H241Q319 0 385-17M359-29L388-18L366 4',5.4),43,71)
  const lit=g(150,309,light+thrust+pulse,1,-37)
  return backdrop+deck+support+xray+lit+post+spark(506,44,76,.9)+wink(286,267,39,.91)
 }
 const content=({triple,knocker,stud,pavilion,path,stream,ridge,corner})[id]()
 const animation=rules.length?'<style>@media (prefers-reduced-motion:no-preference){'+rules.join('')+'}</style>':''
 return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360" id="'+root('plate')+'" aria-hidden="true" focusable="false" overflow="hidden" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><defs>'+[...defs.values()].join('')+'</defs>'+animation+content+'</svg>'
}
