// Hanyang educational plates. Diagrams and landscapes illustrating common
// hanok principles, not a 1434 survey. The name tablet intentionally has no
// writing. Two equal cups on a simple centrally supported serving tray.
// Style and drawing routines adapted from this project's portals and duties.
// Pass different uid values to two simultaneous copies of the same state.
const scenes=["lattice","threshold","maru","railingWood","plaque","ondol","reflection","fish","tray"]
const ink='#153d49',deep='#102e3d',jade='#13655e'
const cream='#fff3cf',pale='#fbd692',gold='#ecac46',red='#c44434',wine='#792032'
const earth='#673726',chest='#8f552d',line='#7e432e'
const palettes={
 brightCarp:['#fff195','#ffb82e','#f48131','#ef5d38','#b6332e'],
 goldFin:['#ffe998','#ffbd48','#eb6539','#b53630'],
 leafLight:['#e0eb91','#8bce73','#41936b','#1f7259'],
 fishWater:['#6cd2c4','#36afa8','#168787','#105773'],
 paperGlow:['#fffef3dd','#fffac277','#fff4a401'],
 steel:['#76979d','#38535f','#202738'],
 paperLight:['#fffef5','#fff4bc','#ffe28c','#ffbe69'],
 floor:['#d99154','#ffd397','#de9a54'],
 oak:['#ffd681','#ee9642','#c56628','#8a4227'],
 cut:['#ffe99e','#fecc69','#e38f3b'],
 elm:['#b96234','#df7f3b','#aa4a29','#69312a'],
 lantern:['#ffd584','#ffe5b8','#ffedcd','#cbac86'],
 inkstone:['#392427','#69342a','#311e28'],
 pineWood:['#bc6d3e','#da8645','#b04e33','#632e25'],
 ash:['#523538','#31253c','#183240'],
 alive:['#fce07a','#ffc05a','#ea6238'],
 smoke:['#6c7677','#425261','#352f3b'],
 skyPond:['#96dfd7','#69c1b7','#389299','#226786'],
 pond:['#136967','#529889','#7bd7b7'],
 lotus:['#fff2d9','#ff9983','#d04655'],
 glazeCup:['#edf7cf','#b2dfbb','#65b89d','#246863'],
 tea:['#6c3022','#bc7338','#dc9744'],
 stone:['#fff6da','#ecd5ac','#c3a380'],lip:['#fff4d8','#d4b990','#b69b7f'],
 dusk:['#dec3a0','#b89674','#956e58'],ground:['#efc891','#ffe2ac','#f3bd73'],
 brass:['#fff6aa','#f4bf53','#b4752d','#824124'],cedar:['#f7bc69','#d9803b','#944a29'],
 cinnabar:['#74342f','#d7523a','#e66648','#b44333','#792e30'],
 lacquer:['#9b322a','#db5639','#ed6941','#af332f'],iron:['#547779','#364e5e','#202e40'],
 pine:['#184555','#45a277','#77b454'],
 glaze:['#315368','#609294','#23566a','#123046'],mint:['#ade5b4','#48b59a','#197063'],
 river:['#137e83','#4bbcb3','#9edcc5'],
 gold:['#fff0a2','#edac4a','#b86c29'],
 skin:['#fff3c8','#ffdaa9','#f8bc88','#df8d61'],
 jade:['#85d7bc','#35ac95','#187768','#12504f'],
 red:['#ff9062','#ec5541','#bf3032','#821f31'],
 wood:['#df9d4e','#bc6634','#853821'],
 paper:['#fff8d9','#fff3c6','#f3d994']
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

export function woodwork(id,on=false,uid='woodwork'){
 if(typeof id!=='string'||!scenes.includes(id))return ''
 // Different scene indexes cover shared initials. Use distinct uid values for simultaneous copies.
 const safe=Array.from(String(uid),c=>/[a-z0-9-]/i.test(c)?c:'_'+c.codePointAt(0).toString(16)+'_').join('')
 const prefix='ww'+scenes.indexOf(id)+(+!!on)+'_'+safe+'_',names=new Map()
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
 function doubleLine(d,w=5,color='#ffeda2',base=earth){
  return l(d,base,w+4)+l(d,color,w)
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

 function pineTree(x,y,s=1){
  return stamp('pineTree',()=>{
   const canopy=()=>p('M-36 0Q-47-9-32-14Q-31-28-12-23Q-4-36 10-28Q20-28 21-18Q38-24 37-8Q48 1 26 6Q20 16 5 8Q-14 17-17 9Q-31 10-36 0Z','#156659',deep,1.9)+
    p('M-33-10Q-29-22-16-18Q-5-33 6-25Q14-26 17-20Q5-22 0-12Q-17-14-20-8Z','#70af6b')+
    l('M-25-13L-17-15M-9-19L-5-23M16-16L20-11M22-5L27-8','#dfe088',2.7)
   return p('M-12 7L3-37L-35-58L1-47L-16-98L12-48L39-68L18-41L1 4Z',chest,earth,3)+
     stamp('crown',canopy,-7,-81)+stamp('crown',canopy,-36,-49,.82)+stamp('crown',canopy,32,-60,.79)
  },x,y,s)
 }

 function maple(x,y,z=1,a=0,kind=0){
  return stamp('maple'+kind,()=>p('M-2 9Q-10 9-17 6L-11 3L-22-4L-12-3L-13-13L-5-7L0-22L5-7L13-13L12-3L22-4L11 3L17 6Q10 10 2 9Z',shade(kind?'gold':'red','d'),earth,2.2)+
   l('M0 19V-12M0 5L-10-2M0 5L11-3',kind?earth:'#ffcc62',1.8),x,y,z,a)
 }
 function waves(x,y,z=1){
  return stamp('waves',()=>l('M-52-4Q-42-10-29-5T-4-5M-11 6Q3 0 14 4T40 4M-40 8H-23M1-9H22M30-9H35',cream,2.5)+
    l('M-30 14H16M18-2L34-4M-38 1H-25','#237e80',2),x,y,z)
 }

 function lattice(){
  // The uncovered side of the window shows the source, the paper diffuses it.
  // A bamboo shadow crosses the lit paper. The view stays softer than the gaps.
  const trim=pattern('wainscot',78,76,r(0,0,78,76,0,shade('pineWood','h'))+
   l('M0 0V76M78 0V76M4 0V76',earth,3)+l('M15 3Q24 13 19 31T21 73M61 5V63','#efa461',1.8))
  const room=r(0,0,640,360,0,shade('jade'))+r(0,212,640,104,0,trim)+boards(300)+
   l('M0 301H640',earth,4)
  const light=stamp('lightDisc',()=>dot(0,0,65,'#fee89344')+dot(0,0,50,'#fff0a56a')+
   dot(0,0,34,'#fff3b1','#fce48c',2.5)+dot(-5,-4,26,'#fffbd8')+
   l(rep(8,i=>{
    const t=(i+.25)*Math.PI/4
    return 'M'+f(39*Math.sin(t))+' '+f(39*Math.cos(t))+'L'+f(48*Math.sin(t))+' '+f(48*Math.cos(t))
   }),'#fff5ab',4.8))
  const outside=r(435,12,160,204,0,A.gradient('dawn',['#6ab5c8','#cee9c6','#fff1bc']))+
   track(light,[[0,505,211],[6,505,211],[53,512,80],[100,512,80]])+
   p('M405 197L484 117L508 142L523 137L592 171V224H405Z','#56999a')+
   p('M413 184Q459 133 513 172Q548 131 595 176V224H408Z','#327d71')+
   grove(580,176,.54)+l('M516 104H584M527 112H561M446 73H474','#f5f7d8',3)
  const dark=shade('lantern','d')
  const texture=pattern('fibre',57,45,l('M7 8l9 2m15 11 19-3m-42 16 5 1m22 3 8-1M25 9h3','#713d2633',1.5)+
   l('M15 21l8 2M46 6l5 2M25 35h5','#fffcdd99',1.7))
  const window=r(67,28,377,188,0,dark)+reveal(r(67,28,377,188,0,shade('paperLight','c')),14,49)+
   r(67,28,377,188,0,texture)
  const leaf=stamp('bambooLeaves',()=>p('M0 0Q-50-5-65-37Q-25-32 0 0Q-33-51-20-66Q-2-53 0 0Q13-44 43-42Q29-13 0 0Q42-21 63-5Q26 6 0 0Q26 19 30 50Q9 37 0 0Z','#6e573d'))
  const stalk=p('M-16 0L5-74L47-119L41-112L14-65L-3 0ZM8-60L82-99L45-75L8-51Z','#6f5536')+
   g(47,-110,leaf,.75,3)+g(85,-92,leaf,.54,39)+g(11,-69,leaf,.46,-25)
  const silhouette=track(stalk,[[0,133,218,0,1,1,.09],[12,133,218,0,1,1,.09],[40,132,218,-5,1,1,.4],[70,122,218,7,1,1,.35],[100,127,218,0,1,1,.35]])
  const cloud=stamp('paperCloud',()=>p('M-56 3Q-50-11-23-7Q-14-32 14-22Q27-20 30-9Q56-10 62 7L30 13H-60Z','#dfb56a'))
  const behind=window+silhouette+fade(.19,g(334,182,cloud,1.12)+g(398,154,cloud,.62))+
   reveal(e(346,109,207,161,shade('paperGlow','c')),24,58)
  const lattice=stamp('slats',()=>{
   const grille=rep(5,i=>'M'+(12+i*39)+' 0V180')+'M0 25H180M0 53H180M0 121H180M0 153H180'
   return l(grille,'#77422e',8)+l(grille,'#b56436',4)+
    r(1,0,178,181,0,'none',earth,8)+r(3,2,174,176,0,'none','#eb9551',2.5)+
    r(0,22,179,4,0,chest)
  })
  const jamb=stamp('redJamb',()=>r(-10,-3,20,251,2,shade('cinnabar','h'),earth,3)+
   p('M-17 0H17V20L12 32H-12L-17 20Z',shade('jade'),ink,2.5)+
   r(-13,216,26,30,2,shade('mint'),deep,2.2)+pearl(0,232,.51)+l('M-16 16H16M-13 222H13',pale,2.7))
  const frame=g(78,32,lattice)+g(259,32,lattice)+
   r(67,2,520,31,2,shade('wood'),earth,3)+r(68,211,521,24,2,shade('wood'),earth,3)+
   l('M74 25H584M73 217H586',pale,2.6)+g(67,0,jamb)+g(445,0,jamb)+g(582,0,jamb)+
   r(39,234,565,15,2,shade('oak'),earth,3)
  const shaft=p('M85 220H429L619 360H164Z','#fff9b665')+
   p('M151 220H193L293 360H236ZM332 220H409L576 360H497Z','#fff7a447')
  const book=stamp('book',()=>p('M-76 4L-49-18H77V-3L51 18H-76Z',shade('paper'),earth,2.6)+
   p('M-76 3L-49-18H77L50 3Z',shade('jade','d'),deep,2.4)+
   l('M-72 12H48M54 9L69-2','#c67d42',1.9)+l('M-40-15L-59 3',cream,3)+
   rep(4,i=>l('M'+(-40-5*i)+' '+(-14+4*i)+'h-10',gold,2.5)))
  const pen=stamp('brush',()=>r(-4,-90,8,116,3,shade('cedar','h'),earth,2)+
   r(-6,-92,12,14,2,shade('steel','h'),ink,2)+
   p('M-5-92Q-13-106 2-131Q2-119 7-111Q12-101 5-92Z',shade('paper'),earth,2.4)+p('M-5-108Q-3-121 2-131Q4-116 8-108L0-111Z',deep))
  const pot=e(132,226,34,7,'#25454d',deep,2.5)+g(138,251,pen,1.14,-12)+g(149,258,pen,.83,14)+g(135,247,pen,.79,-32)+
   g(132,250,e(0,61,62,12,'#50202c65')+p('M-34-25Q0-13 34-25L29 55Q4 71-31 55Z',shade('glazeCup','h'),ink,3)+
    l('M-30-15Q-2-6 30-15M-29 44Q0 55 29 44',jade,3)+pearl(0,18,.88))
  const desk=p('M49 265H345L396 314V340H8V313Z',shade('elm'),earth,3)+
    p('M49 265H345L396 314H8Z',shade('oak'),earth,3)+l('M22 319H384M45 303H118',pale,3)+
    g(263,287,book,1)+g(266,271,book,.97)+pot
  return room+crop('skyGap',r(449,26,134,190,0,cream),outside)+
   crop('paper',r(72,27,371,191,0,cream),behind)+frame+
   reveal(shaft,22,59)+desk+reveal(r(0,0,640,360,0,'#0d365c69'),10,48,false)+
   wink(422,272,60,1)+wink(482,313,70,.82)
 }
 function threshold(){
  // Orthographic opening. Vertical hinge lines stay seated between the
  // timber lintel and the raised sill while the two leaves meet.
  const view=horizon(143,336)+grove(262,151,.95)+grove(489,147,1.06)+
   r(0,182,640,132,0,shade('ground'))+
   r(0,183,640,51,0,'#dbb48a')+r(0,175,640,17,2,shade('glaze'),deep,2.6)+
   l('M0 179H640M0 190H640','#abd6b2',2)+l('M0 221H640',chest,5)+
   p('M248 229H368L441 302H192Z','#ffe3b1')+l('M235 248H391M215 265H408M315 232L325 288','#c7925f',2.1)+
   grass(297,232,.78)+grass(382,230,.79)+bird(300,183,.65,0,true)
  const wall=r(0,0,640,312,0,shade('stone'))+
   r(0,174,640,119,1,shade('jade'))+
   l('M0 202H640M0 184H640',gold,4)+r(0,269,640,36,1,shade('elm'),earth,3)
  const side=stamp('wallColumn',()=>r(-18,-5,36,310,2,shade('cinnabar','h'),earth,3.2)+
   p('M-30 0H30L28 40L17 57H-17L-28 40Z',shade('jade'),deep,2.6)+
   l('M-24 35H24M-18 44H18',pale,2.4)+pearl(0,14,.83)+
   r(-25,273,50,39,3,shade('stone'),earth,2.6)+l('M-19 280H19',cream,3))
  const sill=r(111,280,418,32,1,shade('wood'),earth,3.7)+
   p('M112 280L124 270H516L529 280Z',shade('cut'),earth,2.7)+
   l('M118 286H523M168 302H292M341 297Q394 293 467 297',pale,2.8)
  const sillLight=reveal(p('M151 280L158 272H482L489 280Z','#fffbb1')+
   r(152,281,336,27,1,'#ffe87280')+l('M154 285H486M163 52H476','#fff095',5),56,85)
  const tall=r(132,24,376,32,2,shade('oak'),earth,3)+l('M147 30H492',cream,3)
  const ribbon=r(146,0,348,24,0,shade('jade'),deep,3)+l('M155 8H483M155 18H483',gold,2.6)+
   rep(8,i=>pearl(177+41*i,12,.45))
  const frame=tall+ribbon+g(130,0,side)+g(510,0,side)
  const patterning=pattern('doorPane',23,56,r(0,0,23,56,0,shade('paperLight'))+
    l('M10 0V56M0 14H23M0 22H23',chest,3))
  const hinge=stamp('hinge',()=>r(-7,-11,31,22,2,shade('iron'),deep,2.2)+
   r(-4,-14,9,28,3,shade('brass','h'),earth,2.3)+dot(16,0,4,gold,earth,1.4))
  const leaf=stamp('panel',()=>
    r(0,0,172,222,1,shade('elm','h'),earth,3)+
    r(13,13,144,99,1,patterning,earth,2.9)+
    r(14,130,142,78,1,shade('pineWood'),earth,2.7)+
    r(24,139,122,59,1,'none',pale,2)+
    l('M5 6H166V216M8 117H161M7 129V209H161',gold,2)+
    l('M16 126H151M62 132V207M110 132V207',earth,2.2)+
    l('M31 147Q47 170 38 191M93 148V185M128 170V191','#f7b063',1.8)+
    dot(148,122,12,shade('brass','h'),earth,2.3)+
    e(148,137,10,14,'none',earth,5.8)+e(148,137,10,14,'none',gold,3)+dot(148,121,4,shade('iron'),earth,1.7))
  const door=track(leaf,[[0,0,0,0,.32,1],[12,0,0,0,.32,1],[72],[100]])
  const panels=g(148,56,door+g(0,33,hinge)+g(0,179,hinge))+
    g(492,56,door+g(0,33,hinge)+g(0,179,hinge),'-1 1')
  const light=g(320,313,track(p('M-172 0H172L220 50H-227Z','#fff6b3b8'),[[0,0,0,0,.68,1],[12,0,0,0,.68,1],[72,0,0,0,0,1],[100,0,0,0,0,1]]))
  const shoes=stamp('slipOns',()=>p('M-25 9Q-42 1-23-8Q2-19 39-7Q47 7 30 11Q-3 17-25 9Z',shade('stone'),earth,2.4)+
    p('M-16 7Q-29 5-26-4Q-6-12 17-9Q6-1 17 8Q-7 11-16 7Z',shade('jade'),deep,2)+
    e(-4,1,14,5,'#362333')+l('M19-7Q10-1 21 9',red,3))
  return wall+crop('inside',r(145,51,350,243,0,cream),view)+boards(303)+light+sill+panels+
    frame+sillLight+g(64,322,shoes,.96,-11)+g(68,341,shoes,.96,-3)+
    wink(459,291,67,1.1)+wink(173,289,72,.77)
 }
 function maru(){
  // Lower the viewpoint to see through the open space. The top of the floor
  // foreshortens as one unit joining independently projected front and rear.
  const drop=(v,dy)=>track(v,[[0],[5],[48,0,dy],[100,0,dy]])
  const garden=horizon(184,494)+grove(90,196,.87)+grove(557,183,1.24)+
   p('M-5 224L103 225Q181 231 287 216T513 221Q583 201 646 217V384H-5Z','#719d4d')+
   p('M0 268Q182 245 312 250Q430 259 640 241V398H0Z',shade('ground'))+
   l('M11 315H136M361 269H553M409 278H513','#fff5c7',3)
  const shadeEdge=p('M46 289L581 289L640 412Q537 399 422 412T136 402L0 395Z','#124d5b88')
  const post=stamp('maruFoot',()=>r(-18,0,36,86,2,shade('elm','h'),earth,3)+
   p('M-24 80H25L31 106H-30Z',shade('dusk'),earth,2.6)+
   l('M-11 17V65M-19 84H18',pale,2.2))
  const back=r(105,-76,430,254,0,'#26514e',earth,3)+
   r(172,-26,296,193,2,shade('stone'),earth,3)+
   p('M160 139H478L511 180H127Z',shade('oak'),earth,2.9)+l('M149 160H490M192 151H416',chest)+
   r(210,-26,220,156,2,pattern('insideRoom',23,37,r(0,0,23,37,0,'#ffe4ac')+l('M0 25H23M11 0V37','#975130',3)),earth,3)+
   rep(4,i=>g(112+[0,78,338,416][i],-42,
    stamp('sidePillar',()=>r(-15,0,30,221,0,shade('cinnabar','h'),earth,3)+
     r(-17,204,34,17,1,shade('jade'),deep,2.4)+l('M-14 209H13',pale,2.5))))+
   g(140,171,post,'.81 1.38')+g(510,171,post,'.81 1.38')
  const floor=p('M110 0H530L598 75H42Z',shade('cut'),earth,3)+
   l(rep(7,i=>'M'+(110+60*i)+' 0L'+f(42+(556/7)*i)+' 75'),earth,2.4)+
   l('M87 30H555M68 54H578M99 16H542',chest,2.6)+
   l('M90 34H550M76 58H569M120 19H537','#ffeda4',3)
  const plane=g(0,178,track(floor,[[0],[5],[48,0,-47,0,1,.186667],[100,0,-47,0,1,.186667]]))
  const solid=stamp('joist',()=>r(-23,257,46,111,0,shade('elm','h'),earth,3.3)+
   p('M-30 359H29L37 387H-38Z',shade('stone'),chest,2.9)+
   l('M-25 365H25M-15 314V351M16 323V344',pale,3)+
   p('M-43 281H43L31 311H-32Z',shade('jade'),deep,2.9)+l('M-40 290H39M-32 304H32',gold,2.9))
  const edge=g(100,0,solid)+g(540,0,solid)+
   r(41,253,558,39,1,shade('pineWood'),earth,3)+r(36,248,568,16,2,shade('oak'),earth,3.2)+
   l('M41 253H599M54 273H231M435 273H568',pale,2.8)+
   l('M170 283Q234 276 318 283Q360 285 420 276M467 282H495',chest,2.4)+
   rep(5,i=>dot(100+i*110,279,5,shade('brass'),earth,1.9))
  const earthFloor=p('M0 419Q195 371 365 401Q480 413 640 393V500H0Z',shade('ground'))+
   l('M17 414H181M452 425H559M205 402H370M138 447H199',cream,3.4)+
   grass(44,400,1.1)+grass(501,407,.78)+grass(605,387,1)+
   maple(408,419,.73,68)+maple(202,434,.65,-23,1)
  const breeze=stamp('fresh',()=>l('M-188 0C-143-33-61 19-21 1C21-13 67-12 153-1M137-13L155-1L136 8','#126868',10)+
   l('M-188 0C-143-33-61 19-21 1C21-13 67-12 153-1M137-13L155-1L136 8','#b3fff4',5.8)+
   l('M-138 9Q-119 5-89 11M-123 18H-71M26 8Q65 2 94 9M101-20H128',cream,3))
  const gusts=track(breeze,[[0,-155,336,0,1,1,0],[37,-155,262,0,1,1,0],[48,168,232],[91,320,229],[100,330,229]],true)+
   track(g(0,0,breeze,.49),[[0,-200,260,0,1,1,0],[54,-200,260,0,1,1,0],[77,107,267],[100,253,265]],true)
  const drift=(t,z,kind)=>track(maple(0,0,z,0,kind),[[0,-59,316],[t,-45,251],[t+13,153,223,120],[t+26,347,241,214],[t+39,551,217,300],[100,583+(61-t)*5,231,350]],true)
  return drop(garden,-33)+drop(shadeEdge+earthFloor,-108)+drop(back,-47)+
   plane+gusts+drift(41,.91,1)+drift(57,.75,0)+drop(edge,-108)
 }
 function waterline(y){
  return p('M0 '+y+'H640V404H0Z',shade('skyPond'))+
   rep(13,i=>waves((i*143+39)%637,y+24+(i*73)%208,f(.42+(i%4)*.18)))+
   l('M55 '+(y+5)+'H219M387 '+(y+8)+'H600','#d5f5d4',3)
 }
 function duck(x,y,s,flip=false){
  const d=stamp('mallard',()=>p('M-37-6L-58-19L-50-1Q-33 17 19 8Q33 6 35-8Q35-20 23-23Q12-13-3-11Z',cream,earth,2.4)+
   p('M9-13Q18-19 27-23Q40-18 33 2L15 8Z',shade('wood'),earth,2)+
   p('M-44-9Q-23-24 8-13L17-7Q-8 7-44-9Z',shade('glaze'),deep,2)+
   l('M-29-10Q-21-5 1-9','#9cd4c9',2.4)+
   p('M28-26L50-20Q43-15 26-18Z',gold,earth,2.2)+
   p('M12-17C-1-38 32-49 35-30Q39-22 30-16L31-11L15-13Z',shade('mint'),deep,2.4)+
   dot(25,-30,3.5,'#17253d')+dot(26,-31,1.3,cream)+l('M13-15L31-11',cream,3.7))
  return g(x,y,e(-4,8,57,7,'#1e666f60')+d+l('M-57 8H39M19 14H42M-71 3H-58','#e8fad4',3),flip?f(-s)+' '+s:s)
 }
 function baluster(){
  return stamp('baluster',()=>
   r(-14,0,28,188,0,shade('cinnabar','h'),earth,3.2)+
   p('M-22 0H22L16 33H-16Z',shade('mint'),deep,2.6)+
   p('M-19 172L-14 128H14L20 172Z',shade('jade'),deep,2.6)+
   r(-20,135,40,9,2,shade('gold'),earth,2)+l('M-10 39V117','#ff9759',3)+
   r(-19,29,38,8,1,shade('gold'),earth,2)+
   p('M-13 27Q-33 66-65 66Q-75 53-62 50C-31 55-43 22-86 43Q-68 10-48 16L-25 9H-12Z',shade('jade'),deep,3.2)+
   l('M-19 23Q-47 57-50 31M-54 58Q-70 64-65 56',pale,3))
 }
 function railingWood(){
  const lift=(v,d)=>track(v,[[0],[6],[73,0,d],[100,0,d]])
  const view=horizon(102,341)+grove(155,104,.72)+grove(547,91,.9)+
   pineTree(89,129,.82)+pineTree(461,126,.61)+
   p('M0 133L75 109L200 117L235 140L291 139L273 145H0ZM640 127L556 121L532 109L412 130L369 142L392 147H640Z','#568355')+
   waterline(143)+
   p('M27 155L78 122L145 124L179 147L213 155L158 165L101 154Z',shade('stone'),chest,2.2)+
   p('M83 122L170 137L190 151L139 147L129 157L87 150Z','#828f78')+
   l('M50 167H117M136 169H194M427 149H531',cream,3)
  const pair=track(duck(0,0,.91),[[0,273,200],[40,290,194],[83,306,184],[100,311,183]],true)+
   track(duck(0,0,.58,true),[[0,430,186],[48,419,179],[75,410,180],[100,404,178]],true)
  const bigPost=stamp('newel',()=>r(-27,51,54,322,1,shade('cinnabar','h'),earth,3)+
   r(-31,46,62,21,2,shade('glaze'),deep,3)+r(-34,36,68,14,2,shade('cut'),earth,2.9)+
   p('M-20 37Q-41 2-8-11L0-20L8-11Q41 2 20 37Z',shade('jade','h'),deep,3)+
   p('M0-12Q-13 17 0 35Q15 17 0-12Z',shade('mint','h'),deep,1.8)+
   l('M-20 6Q-23 22-14 31M20 5Q25 22 16 31',pale,2.7)+
   r(-32,244,64,61,2,shade('jade'),ink,3)+pearl(0,275,.9)+l('M-32 248H32',gold,4))
  const head=r(0,91,640,38,4,shade('elm'),earth,3)+
   r(-4,89,647,15,4,shade('cinnabar'),earth,2.8)+
   l('M0 94H640M0 123H640',pale,3)+
   l('M86 111H278M310 111H609','#8e2c2a',2.8)
  const bars=rep(4,i=>g(118+134*i,124,baluster(),'.92 1'))+
   r(0,275,640,49,1,shade('cinnabar'),earth,3.4)+
   r(-2,268,644,14,2,shade('cut'),earth,2.4)+
   r(0,305,640,20,1,shade('jade'),deep,3)+l('M0 313H640',pale,2)+
   g(42,39,bigPost)+g(598,39,bigPost)
  const rim=g(0,91,track(p('M0 0L34-11H606L640 0Z',shade('oak'),earth,2.4),
   [[0,0,0,0,1,0],[6,0,0,0,1,0],[73],[100]]))
  return r(0,0,640,15,0,'#61b9de')+lift(view+pair,13)+lift(boards(321)+head+rim+bars,133)+wink(250,159,63,.68)+wink(460,176,69,.75)
 }
 function plaque(){
  // A mounted blank board on the front of a gate. Inset wood grain,
  // corner ornaments and hanging hardware only. No imitated characters.
  const base=horizon(216,337)+grove(237,230,.71)+grove(407,233,.75)+
   p('M0 249H640V360H0Z',shade('ground'))+
   p('M280 250H359L508 360H105Z','#ffefbb')+
   l('M0 279H640M0 309H640M0 351H640M320 250V278M231 280L188 309M408 280L459 309',chest,2)
  const grille=pattern('gatePattern',16,24,r(0,0,16,24,0,shade('lacquer'))+
   l('M8 0V24M0 12H16',wine,2.5))
  const door=stamp('sideGate',()=>r(0,130,188,164,0,grille,earth,3)+
   r(0,244,189,48,1,shade('elm'),earth,3)+
   l('M0 233H186M0 165H186',jade,11)+l('M0 233H186M0 165H186',gold,2.5)+
   r(0,292,216,12,2,shade('stone'),earth,2))
  const column=stamp('facadePillar',()=>r(-18,81,36,215,1,shade('cinnabar','h'),earth,3.2)+
   r(-23,272,46,32,1,shade('stone'),chest,2.6)+r(-27,293,54,15,2,shade('lip'),earth,2.7)+
   p('M-28 138H28L17 164H-17Z',shade('jade'),deep,3)+l('M-22 154H22',pale,2)+
   l('M-12 178V251','#e87145',3))
  const shafts=door+mirror(640,door)+rep(4,i=>g([44,184,456,596][i],0,column))
  const shadeBoard=r(-4,80,648,70,0,shade('jade'),deep,3)+r(0,136,640,19,0,shade('lacquer'),earth,3)+
   l('M0 103H640M0 132H640M0 144H640',pale,2.6)+
   r(0,86,640,13,2,shade('cinnabar'),earth,2.8)+
   rep(16,i=>g(20+40*i,117,stamp('lozenge',()=>p('M-16 0L0-10L16 0L0 10Z',red,cream,2.4)+dot(0,0,4,gold,earth,1.6))))
  const hook=stamp('mount',()=>r(-8,78,16,17,3,shade('brass','h'),earth,2.1)+dot(0,84,4,shade('steel'),deep,1.4))
  const brace=stamp('tier',()=>p('M-35 46H35L29 69H-30Z',shade('mint'),deep,3)+
   p('M-31 62H31L18 86H-18Z',shade('jade'),deep,2.8)+r(-27,72,54,10,2,shade('elm'),earth,2.4)+pearl(0,62,.74))
  const lintel=shadeBoard+rep(8,i=>g(42+i*80,11,brace))+g(222,0,hook)+g(418,0,hook)+
   g(320,49,roofLine(0,0),'1.92 .74')
  const ear=stamp('hanger',()=>r(-9,-52,18,29,3,shade('brass','h'),earth,2.5)+dot(0,-45,5,deep,earth,2))
  const corner=stamp('scroll',()=>
   p('M0 0H42V6H28Q29 22 13 18V30H0Z',shade('brass'),earth,2)+
   l('M20 6Q29 12 17 14Q11 12 15 8M6 9V22',cream,1.8)+dot(6,6,3.8,shade('iron'),earth,1.7))
  const carved=stamp('carvedCloud',()=>p('M-2-5Q16-3 16-12Q20-16 25-12Q35-22 42-14Q56-15 50-4Q36 4 34-5Q28 0 16 1Q9 3-2-5Z','#9b5a2b','#eab258',1.6)+l('M18-6Q30-4 38-11Q35-4 45-5',gold,1.6))
  const tablet=g(-98,0,ear)+g(98,0,ear)+
   p('M-157-34L-148-43H157V38L146 47H-157Z',shade('elm'),deep,3.6)+
   r(-157,-42,309,83,2,shade('glaze'),deep,3)+r(-152,-37,299,72,1,shade('wood'),gold,3)+
   r(-144,-31,283,60,0,shade('inkstone'),deep,3)+
   l('M-138-26H133V24H-138Z','#facb6c',2.7)+
   l('M-130-8C-61-19-54-7-8-13S77-18 126-14M-106 12Q-56 9-16 11T99 9M-126 17H-70M44-9H114','#b9c9c51d',1.9)+
   g(-156,-42,corner)+g(151,-42,corner,'-1 1')+g(-156,40,corner,'1 -1')+g(151,40,corner,'-1 -1')+
   g(-128,-5,carved,'.84 .73')+g(123,13,carved,'-.84 .73')+l('M-106 6Q-63-10-34-5T55-4Q87-9 108-12M-134 16Q-90 17-40 7T86 11','#bd744536',2.3)
  const raise=track(tablet,[[0,320,291],[12,320,291],[62,320,123],[71,320,129],[100,320,129]])
  const guides=g(320,225,stamp('up',()=>doubleLine('M0 0V-38M-14-25L0-39L14-25',6,cream,wine)))
  const shadow=track(e(0,0,171,12,'#59242972'),[[0,320,338],[12,320,338],[62,320,326,0,.57,.51,.18],[100,320,326,0,.57,.51,.18]])
  return base+shafts+lintel+shadow+reveal(guides,10,22,false)+raise+
   wink(178,114,70,1.28)+wink(454,155,79,1.14)+wink(228,82,69,.73)
 }
 function ondol(){
  // One flue seen in section. The hearth, the underfloor duct and the
  // chimney are continuous. The heated slab stays between them and the room.
  const yard=horizon(128,94)+grove(33,159,1.02)+grove(585,151,.68)+
   p('M0 190Q162 151 365 204Q536 215 640 177V360H0Z',shade('ground'))
  const pane=pattern('paperPane',21,32,r(0,0,21,32,0,shade('paperLight'))+l('M10 0V32M0 21H21',chest,3.1))
  const column=stamp('timber',()=>r(-16,24,32,184,1,shade('elm','h'),earth,3)+
    r(-20,168,40,32,1,shade('lip'),earth,2.7)+l('M-17 174H16',cream,3))
  const room=r(143,29,341,166,0,shade('stone'),earth,3)+
   r(173,55,285,101,0,shade('jade'),deep,2.5)+r(188,61,255,83,0,pane,earth,3)+
   l('M316 62V144',earth,12)+l('M316 65V140',gold,5)+
   p('M149 151H489L514 198H122Z',shade('ground'),earth,3.3)+
   g(141,0,column)+g(489,0,column)+r(91,22,431,33,1,shade('elm'),earth,3)+
   r(88,20,441,16,2,shade('jade'),deep,3)+l('M91 27H523',gold,2.5)+
   g(307,3,roofLine(0,0),'1.3 .76')
  const cushion=stamp('bedroll',()=>p('M-68 0Q-72-15-61-21Q-15-14 60-20Q73-14 65 2Z',shade('red'),wine,2.7)+
   l('M-61-5H63',pale,3)+p('M-57-21Q-63-27-51-36Q-31-38 44-34Q58-33 57-21Z',shade('paper'),chest,2.6)+
   r(-52,-36,17,14,2,shade('jade'),deep,1.8)+r(28,-35,17,14,2,shade('jade'),deep,1.8)+
   g(36,-29,flower(0,0,.61))+g(-44,-29,flower(0,0,.61)))
  const furnishings=g(379,179,cushion)+e(224,179,53,5,'#71401f50')+
   p('M187 165H249L266 177H179Z',shade('jade'),deep,2.4)+l('M184 174H256',gold,2.3)
  const earthwork=pattern('clayWall',46,37,r(0,0,46,37,0,'#a45b38')+
   p('M7 5L19 3L25 9L16 15L8 13ZM0 22L12 24V30H0ZM30 16H40L43 27L33 30L26 24Z','#b87946',earth,1.4)+
   l('M12 8H17M31 20L37 19M16 28L22 29','#d49b67',2.1))
  const stone=pattern('stack',46,38,r(0,0,46,38,0,shade('dusk'))+
   l('M0 18H46M0 0H46M6 0V18M33 18V38',earth,2.6)+l('M10 3H41M0 21H28M37 21H47','#fbe2a6',2))
  const foundation=p('M0 229L34 225L46 211H124V198H503V223H549V337H0Z',earthwork,earth,3.2)+
   r(0,331,640,29,0,earthwork,earth,2.8)+
   r(528,93,83,237,1,stone,earth,3.2)+
   r(519,312,102,20,1,shade('lip'),earth,3)+r(516,77,108,20,1,shade('stone'),earth,3.1)
  const channel='M12 320V288Q12 243 59 243H123Q142 243 161 241H551V76H589V291Q589 302 576 302H485L468 295H172Q149 294 143 320Z'
  const mouth=p(channel,shade('ash'),deep,4.1)+
   l('M8 315V282Q15 235 56 234H120M537 237V104M601 106V292',pale,3.1)
  const lip=p('M132 320L154 278H172L197 297H165L151 323Z','#7f4c35',earth,3)
  const slab=stamp('floorStone',()=>p('M1 212H63L64 237L59 243H6L0 238Z',shade('lip','d'),earth,2.9)+
   l('M7 225H31M47 235H56',cream,2.9)+l('M15 235H24M41 222H54',chest,2.1))
  const stones=rep(6,i=>g(124+64*i,0,slab))+r(124,197,384,20,0,shade('cut'),earth,3.1)+
   l('M129 202H502',cream,3.4)
  const equip=p('M27 308L112 290L123 309L32 323Z',shade('wood'),earth,2.9)+
    e(34,316,10,9,shade('cut'),earth,2.6)+
    p('M53 296L126 308L125 323L48 311Z',shade('wood'),earth,2.7)+
    e(51,303,9,9,shade('cut'),earth,2.5)
  const flame=p('M-26 0Q-43-11-35-42L-19-27Q-28-52-3-62Q-12-46 12-29L22-56Q49-29 25 0Z',shade('alive'),wine,2.3)+
   p('M-14 0L-17-22L-6-15L-2-39Q8-35 7-17L19-26L13-1Z','#fff9a1')
  const blaze=g(83,302,track(flame,[[0,0,0,0,.1,0],[3,0,0,0,.1,0],[12,0,0,0,.95,.86],[20,0,0,5,1,.72],[27,0,0,-5,1.14,.86],[49,0,0,7,.91,.78],[69,0,0,-4,1,.93],[81,0,0,3,1.12,.78],[100,0,0,-4,1,.92]]))
  const flow=g(88,0,track(r(0,239,485,82,0,A.gradient('flowTone',['#c64a24','#f39230','#903633'])),[[0,0,0,0,0,1],[11,0,0,0,0,1],[56,0,0,0,1,1],[100]]))
  const arrow=stamp('along',()=>l('M-39 0H31M19-11L32 0L19 11',earth,9)+l('M-39 0H31M19-11L32 0L19 11','#ffef9c',5))
  const arrows=rep(4,i=>g(192+i*101,264,track(arrow,[[0,-39,0,0,1,1,0],[24+i*9,-39,0,0,1,1,0],[36+i*9],[100]])))
  const pipe=g(0,304,track(r(550,-228,41,229,0,shade('smoke')),[[0,0,0,0,1,0],[52,0,0,0,1,0],[74],[100]]))
  const up=reveal(g(570,236,arrow,'.88 .88',-90),62,70)+reveal(g(570,149,arrow,'.88 .88',-90),67,75)
  const below=crop('underFloor',p(channel),flow+arrows+pipe+up+blaze)
  const warmth=rep(6,i=>g(124+i*64,0,reveal(
   r(1,216,62,25,2,'#ef6b218f')+r(0,198,64,17,0,'#ffa023a8')+l('M2 202H62','#fff584',5),
   22+i*7,35+i*7)))
  const hearth=reveal(p('M159 152H470L473 197H157Z','#ff95365e')+
   l('M162 191H467M168 186H245M288 185H395','#fff583',4),28,76)
  const puff=p('M-11 1Q-21-7-10-20Q-27-31-12-39Q-21-60 3-60Q13-81 31-63Q53-69 54-52Q67-39 45-34Q22-30 19-20Q8-16 13 1Z',shade('smoke'),deep,2.2)+
   l('M-4-53Q8-55 13-50Q24-64 36-53M-10-28Q0-22 7-30','#a5b1a6',3.1)+
   dot(-30,-52,4,'#526568')
  const chimney=g(570,79,track(puff,[[0,0,0,0,0],[76,0,0,0,0],[90,0,0,-6,.96,.91],[100,0,0,0,1,.95]]))
  return yard+room+foundation+mouth+below+lip+equip+stones+warmth+hearth+furnishings+chimney
 }
 function reflection(){
  // An island pavilion inspired by Gyeonghoeru. The undisturbed image is
  // inverted across the waterline at y=180. Ripples affect only that image.
  const pillar=stamp('lakeColumn',()=>r(-6,107,12,48,1,shade('stone','h'),chest,2.1)+
    r(-9,105,18,8,1,shade('lip'),chest,1.9)+r(-9,151,18,7,1,shade('lip'),chest,1.9)+
    l('M-3 115V148',cream,1.9))
  const top=stamp('veranda',()=>r(-5,59,10,51,1,shade('cinnabar','h'),earth,2.3)+
    p('M-13 65H13L8 77H-8Z',jade,deep,1.8)+l('M-9 71H9',pale,2.2))
  const rail=pattern('deckRail',15,17,r(1,0,5,17,0,shade('lacquer'),earth,1.6))
  const island=p('M101 167L131 155H508L540 169V180H99Z',shade('stone'),earth,2.8)+
   r(100,165,440,13,1,shade('lip'),chest,2.4)+
   l(rep(11,i=>'M'+(120+40*i)+' 166V177'),chest,1.7)+l('M101 168H539',cream,2.3)
  const floor=p('M149 65H491V105H149Z','#734040')+
   r(151,68,338,29,0,'#185452')+
   rep(7,i=>g(182+46*i,0,stamp('hallBay',()=>r(-15,71,30,27,0,'#fedda1',chest,2)+
    l('M-5 71V96M5 71V96M-14 84H14',chest,2))))+
   rep(8,i=>g(159+46*i,0,top))+
   r(145,92,350,14,1,rail,earth,1.9)+r(140,90,360,5,1,red,earth,1.6)+
   r(138,103,364,11,1,shade('elm'),deep,2.6)+l('M140 106H501',gold,2.2)+
   roofLine(320,53,'1.22 .72')
  const built=r(150,111,339,46,1,'#478990')+
   p('M157 139Q189 112 215 138T268 136Q294 118 322 134Q360 144 375 131Q420 112 453 138L482 129V157H157Z','#32685e')+
   rep(7,i=>g(185+45*i,0,stamp('distance',()=>r(-5,113,10,42,0,shade('dusk','h'),deep,1.5)+
    r(-7,113,14,6,1,'#8d796a',deep,1.6))))+
   rep(8,i=>g(159+46*i,0,pillar))+island+floor
  const sky=horizon(127,86)+pineTree(620,155,.9)+pineTree(131,154,.44)+grove(48,123,1)+grove(557,134,.83)+
    r(0,154,640,27,0,shade('pine'))+
    p('M0 161H42L77 176H151V180H0ZM483 180L564 161L640 166V180Z','#a6b951')
  const shore=stamp('shoreline',()=>crop('above',r(0,0,640,180,0,'white'),sky+built))
  const mirrorImage=stamp('imageOnWater',()=>g(0,360,shore,'1 -1'))
  const bands=on?rep(18,i=>{
   const mid=185+i*10
   const amp=f((i%2?-1:1)*(8+Math.sin(1.25*i)*6))
   const start=f(29+Math.abs(mid-263)*.37)
   const k=[[0],[start],[start+10,amp,1.6],[start+22,-amp,-1.4],[start+33,f(.72*amp),1],[100,f(-.8*amp),i%2?-1:1]]
   return crop('strip'+i,r(0,mid-5.5,640,11,0,cream),track(mirrorImage,k))
  }):''
  const change=on?crop('waveRegion',e(249,266,324,91,cream),bands):''
  const tint=A.gradient('pondOverlay',['#164a5666','#16647b58','#46b5ad77'])
  const wave=stamp('crest',()=>e(0,0,114,30,'none','#164f6381',2)+
    l('M-101-14C-77-31-5-37 46-26M99-16Q137 0 69 23M-29 29Q-84 28-104 12','#ffefbfd9',2.2)+
    l('M-86-9Q-34-28 21-19M5 23Q51 21 74 13M-122 5L-115 14',aqua,2.1))
  const rings=rep(3,i=>g(227,263,track(wave,[[0,0,0,0,0],[28+i*16,0,0,0,0],
    [49+i*16,0,0,0,.72],[100,0,0,0,f(2.02-.59*i)]])))
  const leaf=track(maple(0,0,.81),[[0,83,124,30],[5,92,134,62],[17,144,186,110],[28,227,263,215,1,.56],
    [62,247,269,247,1,.57],[100,275,269,264,1,.53]])
  const splash=flash(g(227,262,l('M-24-4L-30-18M-11-13L-13-28M13-13L22-24M26-3L36-7',cream,4.3)),28,43)
  return r(0,0,640,360,0,shade('pond'))+shore+mirrorImage+change+r(0,180,640,180,0,tint)+
   l('M1 181H634M9 188H78M553 191H628',cream,2.7)+
   waves(569,242,.81)+waves(87,333,.91)+waves(486,330,.68)+
   rings+splash+leaf+wink(407,299,73,.75)+wink(201,217,61,.69)
 }
 function lotusPad(x,y,k=1,a=0){
  // Broad unbroken lotus blade with veins radiating from the central stalk.
  return stamp('pad',()=>{
   const rib=p('M0 0Q-15-50 1-98Q-7-42 0 0Z','#c9e786')+
    l('M-3-46L-22-67M-6-69L10-81','#bcdf80',2.1)
   return e(0,9,103,104,'#165c595f')+
    p('M-98-19Q-100-57-65-71Q-55-90-30-91Q-5-114 20-99Q56-105 73-75Q99-65 99-38Q117-15 100 13Q108 42 79 60Q68 91 42 88Q14 113-10 97Q-37 104-57 82Q-88 79-92 51Q-116 25-98-19Z',shade('leafLight','c'),jade,3.7)+
    rep(14,i=>g(0,0,rib,f(.82+(i%4)*.043),f(i*360/14)))+
    l('M-89-21Q-91-54-60-64M-46-78Q-32-93-17-89M11-95Q28-93 43-90M-86 26Q-84 52-55 60','#edee9c',3.4)+
    p('M-8-1Q-19-18 5-12L16-4L27-4Q12 7 8 15Q1 2-8-1Z','#c0da67',jade,2.1)+
    dot(0,0,6,'#e0ed89',jade,1.8)+
    e(40,-15,12,10,'#68c8bd',jade,2.2,-19)+e(38,-19,5,3,cream)+dot(27,-31,5,aqua,jade,1.4)+dot(26,-33,2,cream)
  },x,y,k,a)
 }
 function lotusFlower(x,y,z=1){
  const petal=stamp('petal',()=>p('M0-5C-29-23-7-45 0-57C8-47 28-18 0-5Z',shade('lotus'),wine,1.8)+
    l('M0-8Q-4-22 0-41','#fffbdf',2))
  return stamp('lotusBlossom',()=>rep(10,i=>g(0,0,petal,1,36*i))+
   rep(7,i=>g(0,0,petal,.67,f(17+360*i/7)))+
   dot(0,0,15,shade('gold','c'),chest,2)+rep(6,i=>g(0,0,dot(0,-8,2.2,earth),1,60*i)),x,y,z)
 }
 function fish(){
  // Overhead view. The paired fins and the forked tail turn in the plane
  // of the water. The body trails a smaller lateral movement.
  const water=r(0,0,640,360,0,shade('fishWater','c'))+
   p('M298-3L132 360H59L250-3ZM437-4L307 361H233L389-4Z','#fffca427')+
   l('M0 320Q181 260 279 385M213-15Q247 67 197 117M490-20Q585 21 574 147M640 327Q532 282 547 226','#176d61',8)+
   rep(8,i=>waves(15+(i*139)%624,25+(i*231)%309,f(.54+.06*i)))+
   fade(.45,lotusPad(265,34,.49,54)+lotusPad(129,340,.84,-13)+lotusPad(630,92,.75,71))
  const tail=p('M4-13Q-18-15-36-34Q-69-74-109-57Q-87-31-39 0Q-87 31-109 57Q-69 74-36 34Q-18 15 4 13Z',shade('goldFin','h'),wine,3.7)+
   p('M-10-6Q-59-55-96-54Q-69-44-28-7ZM-10 6Q-59 55-96 54Q-69 44-28 7Z','#ffd16a')+
   l('M-13-10Q-53-54-87-59M-27-7L-80-42M-13 10Q-53 54-87 59M-27 7L-80 42','#af3e2a',2.2)+
   l('M-47-27L-80-49M-47 27L-80 49',cream,2.2)
  const paddle=stamp('pairedFin',()=>p('M9 5Q-9-41-57-40Q-59-17-4 6Z',shade('goldFin'),wine,3)+
   l('M-5-4L-49-32M-7-12L-35-31M-15-2L-47-20',pale,2.3))
  const eye=stamp('eyeFish',()=>e(66,-32,14,13,'#ffcc54',wine,2.7,-38)+
   dot(69,-31,10.4,'#fff9da',earth,1.7)+dot(72,-31,7.8,deep)+dot(75,-33,3.3,'#fff')+dot(70,-28,1.4,pale))
  const scales=pattern('scales',29,27,
   l('M16-15Q-8-1 16 12Q-8 24 16 39M31-2Q7 12 31 26','#b74328',2.2)+
   l('M14-9Q3 0 13 7M14 18Q3 27 13 34M27 5Q18 11 27 20','#ffdc75',2.6))
  const body=stamp('carp',()=>{
   const shape='M-115-11C-73-10-52-61 8-58Q49-56 76-31Q102-22 112-2Q101 21 78 31Q39 62 6 58C-56 61-75 12-115 11Z'
   return p(shape,shade('brightCarp','c'),wine,3.3)+
    p('M-97-9C-71-11-45-51 14-48Q35-46 53-33C-11-35 8 1-97-9Z','#ffdd76')+
    p('M-65 32Q-39 27-35 14Q-18-3-2 7Q18 18 36 4L51 40Q19 63-11 56Q-45 53-65 32Z','#ffbe55')+
    p('M-79-12Q-25-67 41-44L55 25Q5 84-77 15Z',scales)+
    p('M43-47Q70-44 79-29L73-17L84-9L105-11L111 0L97 16Q68 21 72 34Q61 43 39 47Q64 14 43-47Z','#ffba55')+
    l('M55-33Q27-30 44-9M55 33Q27 30 44 9M93-13Q106-4 104 3Q102 10 93 13',wine,3.2)+
    l('M-88 1Q-29-8 16 2M-23-43Q4-55 28-46M63-16Q83-12 86-6','#fff0aa',3.5)+
    p('M-81 1Q-57-20 1-4L16-1Q-29 16-81 1Z',shade('goldFin'),wine,2.6)+
    l('M-59-3L-43-1M-34-5L-22-2M-19-4L-5-3',cream,2.5)+eye+g(0,0,eye,'1 -1')+
    l('M105-4Q125-6 124-16M105 4Q123 7 124 15',wine,2.1)+
    p('M105-10Q117-8 114-1Q119 6 107 9Q113 1 105-10Z','#f36e42',wine,2)
  })
  const wags=[[0,0,0,-16],[10,0,0,22],[20,0,0,-28],[30,0,0,26],[40,0,0,-27],[50,0,0,26],
   [60,0,0,-22],[70,0,0,24],[80,0,0,-17],[90,0,0,13],[100,0,0,-5]]
  const fins=wags.map(([t,,,a])=>[t,0,0,f(-.71*a)])
  const motion=wags.map(([t,,,a])=>[t,0,0,f(-.17*a)])
  const pectoral=g(24,-43,track(paddle,fins))+g(24,43,track(paddle,fins),'1 -1')
  const animal=track(g(-106,0,track(tail,wags))+pectoral+g(-51,23,paddle,'.65 -.65')+
    g(-51,-23,paddle,.65)+body,motion)
  const slide=[[0,187,191,16],[13,204,199,13],[33,266,217,5],[53,330,226,-3],[71,383,213,-12],[91,426,190,-12],[100,436,188,-8]]
  const shadow=e(-16,24,127,47,'#15385147')
  const travel=track(shadow+animal,slide,true)
  const bubble=stamp('airBubble',()=>dot(0,0,9,'#d6fffd39','#b9f6e9',1.9)+e(-3,-4,3.5,2.1,'#f3fff2',null,2,-43))
  const bubbles=rep(5,i=>track(g(0,0,bubble,f(.48+(i%3)*.28)),[[0,319+i*19,199+i*6],[100,356+i*13,67+i*11]],true))
  const wake=track(g(0,0,waves(-211,38,.85)+waves(-200,-42,.61)),slide,true)
  const front=track(lotusPad(0,0,'1.36 1.24',-28),[[0,88,101],[47,77,85,-6],[100,85,89,3]])+
   lotusPad(-24,250,1,20)+lotusPad(648,346,1.29,-47)+lotusPad(521,-14,.94,116)+
   lotusFlower(476,49,1)+lotusFlower(72,211,.89)+
   e(180,55,9,7,'#b7ede3',jade,2,-17)+dot(177,52,3,cream)
  return water+wake+travel+bubbles+front+wink(435,115,70,.89)+wink(238,287,78,.68)
 }
 function tray(){
  // Two identical cups on a symmetrical tray supported in the middle.
  // Both cups keep contact. Water stays level as the carrier corrects the tilt.
  const landscape=horizon(143,297)+grove(105,158,.9)+grove(574,170,.97)+
   p('M0 163H640V262H0Z',shade('river'))+
   l('M50 172H190M256 181H388M458 184H571M40 199H590','#c5eac1',3.1)+
   r(0,193,640,15,2,shade('elm'),earth,2.8)+r(0,208,640,54,0,shade('jade'))+
   rep(9,i=>r(13+i*76,206,12,55,1,shade('lacquer','h'),earth,2))
  const post=stamp('redPillar',()=>r(-23,-9,46,261,0,shade('cinnabar','h'),earth,3)+
   p('M-42-4H42L32 38L22 58H-22L-37 31Z',shade('jade'),deep,2.6)+
   r(-31,47,62,13,2,shade('cut'),earth,2.8)+pearl(0,20,.98)+
   r(-31,219,62,36,2,shade('stone'),earth,3))
  const room=landscape+boards(255)+g(26,0,post)+g(614,0,post)+
   r(55,1,531,20,0,shade('elm'),earth,3)+l('M58 8H580',pale,3)+
   r(0,0,640,360,0,'#fff2c32d')+e(321,313,284,25,'#87482949')
  const cradle=p('M-17 35Q-53 36-79 21Q-89 11-78 5Q-73 0-63 4Q-67-7-52-8L-11-2H33Q59-6 60 7Q75 10 61 22L41 43L27 76L-16 72Z',shade('skin','d'),line,3.3)+
   p('M-63 4Q-44 14-14 11C-2-13 47-12 54 8Q34 6 14 20Q-16 38-54 23Z','#ffdfaa')+
   p('M27 14Q1 20-9 14Q-15 7-10 1L6-3Q36-8 46 6Q53 14 39 24',shade('skin','c'),line,2.5)+
   l('M-64 5Q-54 13-23 11M-48 21L-24 22M42 29Q31 42 27 53M-12 42Q-3 44 2 50','#bc6747',2.4)
  const sleeve=p('M-86 111L-37 45L54 54L91 111Z',shade('jade','d'),deep,3.1)+
   p('M-36 36L52 47L52 68L-45 55Z',cream,chest,2.8)+
   p('M-50 55L60 67L66 86L-62 71Z',shade('jade'),deep,2.5)+l('M-45 65L55 76',pale,3)+
   l('M-33 77L-44 103M33 84L48 107',jade,3.6)
  const pitch=[[0,8],[9,8],[43,4],[51,4],[86,0],[100,0]]
  const angles=d=>pitch.map(([t,a])=>[t,0,0,a*d])
  const under=p('M-271-26H271L259 0H-258Z',shade('elm'),earth,3.5)+
   p('M-270-26L-229-72H227L270-26Z',shade('pineWood'),earth,3.3)+
   p('M-252-34L-222-64H220L251-34Z','#8d392b',earth,2.3)+
   l('M-244-39H246M-219-60H217',pale,2.6)+
   l('M-264-18H265M-257-6H258',gold,3)
  const band=stamp('bloom',()=>p('M0 0Q-47-18-49-33Q-21-33 0-8Q24-34 48-32Q39-16 0 0Z',jade,'#14504b',1.9)+
   p('M0 0Q-21-26 0-38Q19-29 0 0Z',shade('lotus'),wine,1.9)+
   l('M-38-26L-6-8M9-9L37-26M0-6V-28',cream,2.5))
  const cup=stamp('teacup',()=>e(0,0,68,9,'#36243388')+
   p('M-28-22H28L36-3Q1 5-36-3Z',shade('glazeCup','h'),jade,3)+
   p('M-69-86Q-63-28-27-13Q1-3 27-13Q65-31 69-86Z',shade('glazeCup','h'),deep,3.7)+
   p('M-59-64Q2-42 62-65Q59-49 49-41Q-15-34-54-46Z','#85bda5')+
   l('M-58-53Q-3-42 58-53M-33-6Q2 1 34-6',jade,3)+
   l('M-61-63Q-3-44 61-63M-49-51Q-43-35-27-25','#ebf7bd',3.2)+
   g(0,-15,band,.85)+e(0,-86,69,19,shade('glazeCup'),deep,3.6)+
   e(0,-86,60,14,'#216259',jade,2.1))
  const surface=stamp('waterTop',()=>e(0,0,59,13,shade('tea'),earth,2.2)+
   l('M-38-2Q-27-8-3-7M10-6H22M31 5H47','#ffcb72',2.4))
  const pair=cup+crop('lipOfCup',e(0,-86,60,14,cream),g(0,-81,track(surface,angles(-1))))+
   l('M-60-76Q5-55 59-76',cream,3)
  const first=track(pair,[[0,-63,-46],[9,-63,-46],[43,-115,-46],[100,-115,-46]])
  const other=track(pair,[[0,167,-46],[51,167,-46],[86,115,-46],[100,115,-46]])
  const plate=under+first+other+
   r(-272,-34,544,13,2,shade('lacquer'),earth,3)+l('M-267-29H266',pale,2.5)+
   g(0,-14,pearl(0,0,.73))+rep(2,i=>g(i?226:-226,-14,flower(0,0,.72)))
  const hold=g(320,253,sleeve+track(cradle+plate,angles(1)))
  return room+hold+wink(123,214,82,1.1)+wink(522,214,82,1.1)
 }
 const content=({lattice,threshold,maru,railingWood,plaque,ondol,reflection,fish,tray})[id]()
 const animation=rules.length?'<style>@media (prefers-reduced-motion:no-preference){'+rules.join('')+'}</style>':''
 return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360" id="'+root('plate')+'" aria-hidden="true" focusable="false" overflow="hidden" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><defs>'+[...defs.values()].join('')+'</defs>'+animation+content+'</svg>'
}
