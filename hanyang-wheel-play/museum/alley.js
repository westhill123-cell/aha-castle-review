// Hanyang street. Ten self-contained pictures for the book.
// Original illustrations of mechanisms and crafts. The shop, kiln and chime
// are imagined settings, not a reconstruction of specific artifacts in 1434.
// Drawing vocabulary shared with this project's earlier woodwork plates.
// Pass unique uid values when rendering copies of the same state at once.
const scenes=["kiteHole","reel","potWheel","kiln","carving","print","chime","bar","knot","awning"]
const ink='#153d49',deep='#102e3d',jade='#13655e'
const cream='#fff3cf',pale='#fbd692',gold='#ecac46',red='#c44434',wine='#792032'
const earth='#673726',chest='#8f552d',line='#7e432e'
const palettes={
 string:['#8a4824','#ffd779','#fff6bf','#eac369','#945029'],
 cloth:['#91dec1','#36af9a','#128079','#135061'],
 clothRuby:['#ffbc82','#f56645','#c53934','#8e2537'],
 clay:['#674037','#be7353','#efb681','#ce895d','#914f3b','#572e34'],
 raw:['#f6bd85','#e8b37d','#de9a64','#c67b4c','#8e5439'],
 moist:['#ab6849','#744238','#3b232b'],
 work:['#d6925c','#b57448','#754233'],
 oldTeal:['#163c46','#137074','#99bb8e','#36827b','#1b6665','#173743'],

 steel:['#76979d','#38535f','#202738'],
 paperLight:['#fffef5','#fff4bc','#ffe28c','#ffbe69'],
 floor:['#d99154','#ffd397','#de9a54'],
 oak:['#ffd681','#ee9642','#c56628','#8a4227'],
 cut:['#ffe99e','#fecc69','#e38f3b'],
 elm:['#b96234','#df7f3b','#aa4a29','#69312a'],

 inkstone:['#392427','#69342a','#311e28'],
 pineWood:['#bc6d3e','#da8645','#b04e33','#632e25'],
 ash:['#523538','#31253c','#183240'],
 alive:['#fce07a','#ffc05a','#ea6238'],
 smoke:['#6c7677','#425261','#352f3b'],
 glazeCup:['#44736a','#add4b2','#faf3cd','#92bea0','#396059'],
 stone:['#fff6da','#ecd5ac','#c3a380'],lip:['#fff4d8','#d4b990','#b69b7f'],
 dusk:['#dec3a0','#b89674','#956e58'],ground:['#efc891','#ffe2ac','#f3bd73'],
 brass:['#fff6aa','#f4bf53','#b4752d','#824124'],cedar:['#f7bc69','#d9803b','#944a29'],
 cinnabar:['#74342f','#d7523a','#e66648','#b44333','#792e30'],
 lacquer:['#9b322a','#db5639','#ed6941','#af332f'],iron:['#547779','#364e5e','#202e40'],
 pine:['#184555','#45a277','#77b454'],
 glaze:['#315368','#609294','#23566a','#123046'],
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

export function alley(id,on=false,uid='alley'){
 if(typeof id!=='string'||!scenes.includes(id))return ''
 // Different scene indexes cover shared initials. Use distinct uid values for simultaneous copies.
 const safe=Array.from(String(uid),c=>/[a-z0-9-]/i.test(c)?c:'_'+c.codePointAt(0).toString(16)+'_').join('')
 const prefix='al'+scenes.indexOf(id)+(+!!on)+'_'+safe+'_',names=new Map()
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

 function breeze(d,width=6,fill='#e6fff7',outer='#177a8b'){
  return l(d,outer,width+4)+l(d,fill,width)
 }
 function gust(x,y,z=1,a=0){
  return stamp('gust',()=>breeze('M-92-8Q-32-1 14-14C50-24 35-48 18-37Q11-33 16-27M-116 1H52Q88 2 82 21C78 36 57 35 58 20M-50 13Q-22 12 15 19M74-12Q105-15 109-24',3,'#fbffff','#449f9d'),x,y,z,a)
 }
 function roofs(){
  const one=(x,y,z)=>g(x,y,r(-132,5,264,59,0,'#f8d497',earth,4)+
   l('M-118 21V60M-56 21V62M6 21V62M68 21V62M123 21V60',red,12)+roofLine(0,0),z)
  return grove(75,312,.92)+grove(528,304,1.45)+one(84,322,.71)+one(535,319,.79)+one(245,355,.55)+
   one(389,364,.6)+pineTree(638,367,.91)+pineTree(17,365,.87)+grove(150,365,.46)
 }
 function scrollWind(x,y,z=1){
  return stamp('curl',()=>p('M-36 6C-34-1-25 3-22-3C-18-12-6-5-1-8C10-21 24-14 23-6C43-6 37 18 24 10Q19 7 23 2C12 0 8 9 1 5Q-25 15-36 6Z','#d6ecd0',jade,1.7)+
   l('M-16 4Q-6 0-3 1Q9 1 12-6',jade,1.7),x,y,z)
 }
 function shield(){
  // Five bamboo strips behind one pierced sheet. The aperture is transparent.
  const spars='M-111-126H111M0-130V132M-110 0H110M-110-126L110 132M110-126L-110 132'
  const right=p('M110-73L70-39L110-15Z',jade,ink,1.7)+p('M110-59L87-40L110-29Z','#98e2c7')+
   p('M0 85Q59 77 111 22V133H0Z','#319690')+
   p('M0 104Q37 121 49 101C60 76 88 74 111 78V133H0Z',ink)+
   p('M111 76Q77 69 57 91Q58 71 82 61Q67 60 57 70C59 56 82 51 82 65Q112 42 111 36Z','#a1e1cc',cream,2)+
   p('M111 90L61 133H111Z',red)+
   l('M111 74C56 72 75 104 22 114M7 90Q42 96 56 72M103 24Q77 59 45 66','#ffda79',3)+
   flower(91,110,.95)+flower(47,119,.57)+flower(67,-104,1.07)+flower(93,-104,.78)
  return doubleLine(spars,2.5,'#ffdf8d',earth)+
   '<path fill="'+shade('paper')+'" fill-rule="evenodd" stroke="'+ink+'" stroke-width="4" d="M-112-134H112V134H-112ZM46 0A46 46 0 1 0-46 0A46 46 0 1 0 46 0Z"/>'+
   p('M-111-133H111V-76H-111Z',shade('red'))+
   l('M-110-125H110',wine,4)+l('M-110-118H110M-110-80H110',pale,2.5)+
   right+mirror(0,right)+
   dot(0,-91,31,ink,pale,3)+dot(0,-91,23,gold,cream)+dot(0,-91,18,red)+
   scrollWind(50,-61,.74)+g(0,0,scrollWind(50,-61,.74),'-1 1')+
   fade(.3,l(spars,earth,1.4))+
   dot(0,0,50,'none',gold,3)+dot(0,0,46,'none',ink,2.5)+
   r(-112,-134,224,268,1,'none',deep,3.5)+
   dot(0,0,3,cream,earth,1.4)
 }
 // A single asymmetric magpie is used for the sketch, the relief and the
 // impression. Facing the actual inked surface reverses image coordinates.
 function magpie(c,b){
  const sun=dot(-65,-66,24,'none',c,6)+l('M-108-44H-52M-78-34H-31',c,5)
  const plum=(x,y,s)=>stamp('plum'+c,()=>rep(5,i=>g(0,0,e(0,-11,7,11,c),1,72*i))+
   dot(0,0,6,b)+dot(0,0,3,c),x,y,s)
  const branch=p('M-98 80Q-48 55 7 58L16 38L13 58Q47 59 74 31L71 11L81 29L112 13L96 30L107 30Q70 40 64 51Q93 50 100 70Q77 55 40 63Q-46 64-91 97Z',c)+
   p('M45 52Q23 32 17 80L24 66Q26 95 49 93Q41 66 32 64ZM81 25Q55 6 86-12Q96 6 81 25ZM-12 71Q-34 71-53 92Q-26 96-12 71Z',c)+
   plum(99,50,.83)+plum(53,82,.68)+plum(70,12,.61)
  const tail=p('M-24 14Q-63 52-112 60Q-83 43-74 34L-116 42L-54 15Z',c)
  const legs=l('M1 24L0 50L-18 55M0 50L8 56M23 24L29 50L17 55M30 50L41 52',c,5)
  const bird=p('M-75 28C-37-1-49-31-8-42C9-46 8-73 34-80Q59-89 73-66L106-60L74-50C63-45 53-44 54-23Q68 7 42 24Q19 47-25 30Z',c,c,2)+
   p('M-42 15Q-18-3-14-22Q1-29 11-21Q16-5-15 12L6 9Q-7 18-42 20ZM6 19Q22 5 18-11Q35-1 51-8Q52 12 35 22Q17 33-1 26Z',b)+
   l('M-56 25L-18 18M-53 18L-30 5M76-59L85-59',b,2.6)+
   dot(49,-61,10,b)+dot(50,-60,6.7,c)+dot(53,-63,2.7,b)+
   l('M18-57Q24-69 33-70M44-33Q38-25 29-26',b,3)
  return sun+branch+tail+legs+bird
 }
 function printDesk(){
  const brush=g(512,21,p('M-157 1Q-131 8-118-5Q-107-15-85-6V10Q-120 19-129 10Z',deep,earth,2.5)+
   r(-88,-9,238,19,6,shade('oak'),earth,2.7)+r(-89,-10,30,21,4,shade('iron'),earth,2.3)+
   l('M-54-5H127M-81-5H-63',pale,2.3),1,-2)
  return boards()+r(0,0,640,360,0,'#a64b2536')+brush+
   p('M320 333L331 317L618 323L615 339L348 339Z','#72342452')+
   maple(576,325,.86,82)+maple(607,332,.55,-16,1)+
   r(20,49,300,274,12,'#602a2d8a')+
   r(23,41,295,273,10,shade('elm'),earth,4)+r(23,41,295,261,9,shade('work'),earth,3)+
   rep(2,i=>g(i?23:302,42,r(0,1,16,263,5,shade('oak','h'),earth,2.4)+l('M4 8V256',pale,2)+
    dot(8,14,4,ink)+dot(8,245,4,ink)))+
   r(39,53,263,237,6,'#804128',earth,3.1)
 }
 function relief(inked){
  const color=inked?'#202735':'#f8c172'
  const grooves=pattern('grainCut',48,56,
   r(0,0,48,56,0,inked?'#bb7647':'#904d30')+l('M2 12L28 4M17 32L42 24M8 51L31 43','#753926',3)+
   l('M2 15L25 8M17 35L42 27M8 54L29 47','#ab643f',2))
  const dark=magpie('#422022','#743727'),light=magpie(color,inked?'#cf8552':'#743727')
  return r(-131,-118,262,236,3,grooves)+
   r(-123,-110,246,220,6,'none','#4a2725',8)+
   r(-123,-114,246,220,6,'none',color,5)+g(0,7,dark)+g(0,-1,light)
 }
 function folio(){
  const edge='M7-131Q117-123 282-132L287 125Q202 129 9 126Z'
  return g(4,6,p(edge,'#63382878'))+p(edge,shade('paper'),chest,2.8)+
   r(26,-115,245,222,6,'none','#b5744952',1.7)+
   l('M22-101L19-17M22 67V91M263 117L227 118M124-119H230','#fbfbda',3)
 }
 function sheetPattern(){
  return stamp('positive',()=>g(149,-1,magpie('#172c34','#ffebbd'),'-1 1'))
 }
 function kiteHole(){
  const flight=horizon(244,517)+roofs()+bird(113,107,.91,9)+bird(49,48,.42,-14)
  const d='M-305 47C-240 94-194-22-123-14Q-60-9-11-23C58-48 151 12 235-23'
  const path=breeze(d,10,'#a5ffff','#097a87')+
   l(d,'#faffdd',2.6)+
   p('M216-37L264-36 231-4 234-23Z','#bafffa','#136b7b',3)
  const soft='M-273 67Q-240 73-212 55M-258-2C-210 17-204-61-155-46C-120-34-153-14-161-32M132 10Q173 28 212 5C245-16 268 25 238 24'
  const trails=breeze(soft,4)+gust(204,-71,.56,-7)
  const left=crop('frontWind',r(-320,-80,309,180,0,'white'),path)
  const right=crop('backWind',r(-12,-80,345,180,0,'white'),path)
  const across='<path d="M36-29Q112-13 132-13" stroke="#107485" stroke-width="4" stroke-dasharray="5 9"/>'
  const firefly=track(maple(0,0,.63,-15,1),[[0,-245,36,45,.45,.45,0],[9,-239,35,67,.61,.61,1],[39,-106,-22,194,.54],[56,-28,-23,263,.31],[69,118,-21,320,.36],[91,271,-29,417,.56],[100,280,-44,423,.52]],true)
  const sail=reveal(right,41,54)+firefly+shield()+reveal(left+trails,8,29)+
   reveal(across,47,58)+crop('beforeHole',r(-330,-80,319,180,0,cream),firefly)+
   reveal(dot(0,0,49,'none','#ffe569',4),44,53)+wink(35,36,52,.77)
  return flight+g(315,179,track(sail,[[0,0,0,10],[9,0,0,10],[36,0,-2,-4],[58,0,1,0],[76,0,-3,-10],[100,0,-1,-7]]))+
   track(maple(0,0,.85),[[0,-32,246,0],[41,62,229,130],[87,146,190,286],[100,152,196,312]])
 }
 function reel(){
  // The bridle is the moving end of the line. Both use the same waypoints.
  // A short payout followed by a longer take-up in steady wind.
  const pos=[[0,453,106,-8,.42],[8,453,106,-8,.42],[31,507,80,7,.31],[42,507,80,7,.31],[88,367,180,-11,.82],[100,367,180,-11,.82]]
  const slope=pos.map(([t,x,y])=>[t,0,0,0,f((x-163)*.01),f((2*(y-125)+(x-163))*.01)])
  const tether='<g transform="translate(163 125) matrix(1 -.5 0 .5 0 0)">'+track(l('M0 0L100 100',earth,3.2)+l('M0 0L100 100',cream,1.26),slope)+'</g>'
  const sky=horizon(265,116)+roofs()+gust(298,62,.81,-2)+bird(60,87,.64)
  const knots=l('M0 0L-1-159M0 0L171-159M0 0L86 12',earth,2.8)+dot(0,0,6,pale,earth,2.8)
  const high=track(g(86,-37,shield())+knots,pos)
  // A flat diagram, not flight telemetry. The projected change in length
  // gives the rotation of the bundle at its 102-unit winding radius.
  const length=([,x,y])=>Math.hypot(x-163,y-125)
  const keys=pos.map(row=>[row[0],f(2+(length(row)-length(pos[0]))*180/(102*Math.PI))])
  function disk(x,face){
   const ribs=rep(4,i=>g(0,0,
    r(-10,-99,20,198,6,shade(i%2?'wood':'oak','h'),earth,3)+l('M-6-94V92','#fff09b',2),1,45*i))
   const hubs=rep(8,i=>g(0,0,dot(0,-89,8,shade('brass','c'),earth,2.5)+dot(0,-89,3,earth),1,45*i))
   return g(x,225,track(ribs+hubs+(face?dot(0,-67,7,red,cream,3):''),keys.map(([t,a])=>[t,0,0,a]))+
    dot(0,0,26,shade('gold','d'),earth,4)+dot(0,0,19,ink,pale),'.55 1')
  }
  // The eight crossbars move behind a continuous bundle of thread.
  const rods=rep(8,j=>{
   // Equal and opposite rotations around each projected axle keep the
   // bars horizontal and their endpoints aligned to both sets of spokes.
   const turns=sign=>keys.map(([t,a])=>[t,0,0,sign*(45*j+a)])
   const rod=stamp('barRod',()=>r(-3,-7,142,14,5,shade('cedar'),earth,2.6)+l('M0-4H136',cream,2))
   return g(93,225,track(g(0,-89,track(g(0,0,rod,'1.81818 1'),turns(-1))),turns(1)),'.55 1')
  })
  const curve='M0-102C-75-102-75 102 0 102'
  const coil=g(127,225,p('M0-102H72C147-102 147 102 72 102H0C-75 102-75-102 0-102Z',shade('string'),earth,3)+
   rep(13,j=>g(6*j,0,l(curve,'#965325',2)+g(1.9,0,l(curve,'#fff8bc',1.8))))+
   g(73,0,e(0,0,56,102,shade('string'),earth,2)))
  const stick=r(22,215,278,20,7,shade('iron'),earth,3)
  const axle=stick+disk(93,false)+rods+coil+disk(229,true)+
   r(229,214,68,22,7,shade('inkstone'),deep,2.7)+r(259,208,44,34,9,shade('brass'),earth,3)+
   e(301,225,9,16,gold,earth,2)+e(300,224,4,9,ink,earth)+l('M234 219H255M266 214H290',pale,3)
  const pay=doubleLine('M277 144Q322 168 326 205L338 187M326 205L309 192',5,cream,wine)
  const wind=doubleLine('M256 318Q313 302 324 235L309 245M324 235L334 258',5,'#fff895',wine)
  return sky+axle+tether+high+flash(pay,8,37)+reveal(wind,48,57)+wink(344,171,73,.79)
 }
 function potWheel(){
  // Two halves share a moving profile. At each height the width of the
  // concentric rings, mouth and hand contact is sampled from that profile.
  const poses=[[0,86,39,95,1.35],[8,86,39,95,1.35],[19,83,55,108,1.22],
   [31,78,66,126,1],[44,73,84,143,.75],[64,61,121,151,.54],
   [81,56,137,155,.41],[100,56,137,155,.41]]
  // Interpolate the profile before converting its slope to an angle.
  const steps=poses.flatMap((v,i)=>i>1&&i<poses.length-1?
   [v.map((n,j)=>(n+poses[i-1][j])*.5),v]:[v])
  const frac=x=>Number((x*.01).toFixed(4))
  const around=(a,b,h,k,u)=>f(a+(b-a)*u+120*k*u*(1-u))
  const coords=(u,fn)=>steps.map(([t,a,b,h,k])=>[t,...fn(around(a,b,h,k,u),f(-h*u),t)])
  const rear=horizon(135,492)+grove(166,132,.77)+grove(576,162,.9)+
   rep(2,i=>g(i?568:0,0,r(0,-5,72,240,0,shade('pineWood','h'),earth,3)+l('M15 0V157M57 21V137',chest,4)))+
   r(0,145,640,86,0,shade('work'),earth,3)+r(0,146,640,14,0,shade('elm'),earth,2.4)+
   boards(228)+r(0,0,640,360,0,'#fff0c129')+e(320,334,251,22,'#5829287e')
  const turning=g(320,240,p('M-89 18V93Q0 118 89 93V18Z',shade('elm','h'),earth,4)+
   p('M-223-1V38C-217 117 212 117 223 38V-1Z',shade('oak','h'),earth,4)+
   l('M-221 26C-212 101 213 101 220 26',earth,5)+l('M-214 45C-193 108 181 109 214 45',pale,3)+
   e(0,0,223,62,shade('cedar'),earth,4)+e(0,0,214,56,shade('raw'),cream,2)+
   e(0,0,179,45,'none',earth,3)+e(0,0,135,36,'none',pale,2)+
   g(0,0,track(p('M129-42Q149-49 176-54L199-62L193-37L166-31Z',red,wine,5)+
    p('M-202 4Q-191 45-163 76M10 165Q59 169 106 144M-86-139Q-12-164 25-162','none',cream,9)+
    dot(-65,181,15,cream,earth,5)+dot(-65,181,6,red),[[0,0,0,0],[14,0,0,-40],[76,0,0,-658],[100,0,0,-795]],true), '1 .27')+
   e(0,0,116,28,'#431f2d69'))
  const half=track(
   p('M-355 0H0Q60-50 0-100H-355Z',shade('raw','h'))+
   l('M0 0Q60-50 0-100',earth,3.2),
   steps.map(([t,a,b,h,k])=>[t,a,0,f(Math.atan((a-b)/h)*180/Math.PI),f(k),frac(h)]),true,'X')
  const side=crop('halfOfClay',r(-.5,-183,201,191,0,cream),half)
  const body=track(e(0,0,100,17,shade('clay','h'),earth,3.2),coords(0,(x,y)=>[0,y,0,frac(x),1]),true)+side+mirror(0,side)
  const ridges=[.12,.21,.46,.67,.85].map((u,i)=>
   track(l('M-97-1C-74 18 69 18 97-1',i%2?'#fff1aa8a':'#6f352b5f',i===2?3:2)+
    l('M-68 10Q-49 14-26 14M-13 15H3','#ffefbf84',2.6),coords(u,(x,y)=>[0,y,0,frac(x),1]),true)).join('')
  const rim=track(e(0,0,100,25,shade('clay','h'),earth,3.1)+l('M-80 4Q-51 31 55 17',pale,2.6)+
   e(0,-1,87,20,shade('moist'),earth,2.2)+l('M-60-11Q-12-23 56-12','#c58253',2),
   coords(1,(x,y)=>[0,y,0,frac(x),f(x*.006+.2)]),true)
  const hollow=track(e(0,0,100,28,shade('raw','h'))+l('M-74-12Q-39-24 24-23',pale,3),
   coords(1,(x,y,t)=>[0,y,0,frac(x),f(x*.006+.2),t<10?1:t<24?.32:0]),true)
  const hand=stamp('potterHand',()=>
   p('M315-84L128-53Q94-49 68-59Q58-63 45-56L-7-27Q-24-11-2-6L29-18L-19 7Q-32 21-15 25Q-24 35-4 43Q-9 54 9 57L20 56Q15 65 31 66L92 49Q113 45 137 23L315 26Z',shade('skin','d'),line,3.5)+
   p('M-5-14Q-17-14 3-25L43-47Q54-55 74-47Q38-46 27-28Z','#fff1c4')+
   l('M27-17L53-28M-16 25L44-3M-6 42L57 14M18 56L71 33M88 36L109 16',line,2.4)+
   p('M-6-29Q-18-23-14-15Q-12-11-5-15L4-21Q3-27-6-29ZM-21 10Q-26 16-19 21Q-8 20-1 13Q-2 6-8 4Z','#ffedbc',chest,1.5)+
   p('M-1 25Q19 21 20 13Q34 12 26 21Q9 35 3 32ZM-8-5Q9-18 18-10L12 0L5-3Z','#b57446')+
   p('M141-75L320-119V55L140 49Q120 6 141-75',shade('jade','d'),ink,3.3)+
   p('M119-65L156-77Q143 14 159 48L127 49Q109-10 119-65Z',shade('paper'),earth,2.6)+
   l('M173-78Q157-4 175 47M202-59L257-81',jade,3))
  const touch=u=>track(hand,coords(u,(x,y,t)=>[f(x+(t===0||t===100?61:8)),y,0]),true)
  const arrows=doubleLine('M-203 42C-184 70-111 98-19 96L-35 108M-19 96L-39 82',5,cream,wine)
  return rear+turning+g(320,240,body+ridges+rim+hollow+
   touch(.64)+mirror(0,touch(.55))+reveal(arrows,13,20))+
   wink(218,72,75)+wink(266,111,81,.68)
 }
 function kiln(){
  // A schematic cross-section through one firing chamber, not a surveyed kiln.
  // The pale glazed blank has been fired once already. Fire precedes cooling.
  const yard=horizon(173,80)+pineTree(615,237,1.38)+grove(35,213,1.04)+grass(80,265)+
   reveal(r(0,0,640,290,0,'#4b438446'),40,84)
  const ground=p('M0 292L324 234L640 177V380H0Z',shade('ground'),earth,3.5)
  const outer='M0 338V261L35 251Q52 211 119 207C145 82 256 58 396 50L451 46V26H538V161Q583 167 624 213L680 224V360H0Z'
  const opening='M-8 312V286L47 284Q58 244 114 244H148C189 96 296 94 424 89L482 87V32H512V121Q554 141 555 187V214H493V245H227V274H183V314Z'
  const earthwork=p(outer,shade('cedar'),earth,3)+
   p('M0 331H232L258 292H420L445 273H555L610 245H650V369H0Z','#71392c')+
   l('M10 266L41 260Q64 219 124 217Q161 75 387 60M548 175Q591 184 624 225','#ffdc90',5)+
   l(opening,earth,13)+
   l('M65 226L78 253M101 209L107 248M143 149L179 171M172 110L203 145M222 84L247 123M290 65L304 101M366 53L369 94M445 48L448 88M450 67H486M508 54H539M507 91H537M509 122L542 166M527 160H542M262 271V249M335 263V241M423 257V245M486 236L530 252M132 318L132 334',earth,3.2)+
   rep(19,i=>e(18+33*i,336+10*Math.cos(i*2),i%3*2+4,4,'#bf7951','#562e2e',1.3,i*21))+
   l('M-1 314H183V274H227V245H493V214H555',pale,6)+
   grass(578,188,.92)+grass(612,208,.75)+grass(90,206,.9)
  const active=track(p(opening,shade('alive','c')),[[0,0,0,0,1,1,0],[9,0,0,0,1,1,0],[29,0,0,0,1,1,.93],[45,0,0,0,1,1,1],[72,0,0,0,1,1,0],[100,0,0,0,1,1,0]])
  const log=stamp('split',()=>r(-55,-11,109,22,7,shade('pineWood'),earth,3)+
   l('M-35-5H23M-10 3H42',pale,2)+dot(-48,-1,12,pale,earth,2.8)+dot(-49,-1,7,gold,chest,1.8))
  const hearth=reveal(g(101,299,log,1,-7)+g(112,290,log,.94,11),28,54,false)+
   reveal(p('M38 311Q42 299 60 302Q70 297 87 301Q95 292 112 301Q126 295 151 309Z',shade('smoke'))+
    l('M77 305L83 303M111 304H119M130 308H138',pale,2.2),34,64)
  const flame=p('M-37 1C-62-13-46-46-44-55Q-38-40-27-34C-39-67-8-71-7-106Q22-92 19-54Q34-57 32-71C62-36 60-12 36 1Z',shade('red'),'#ab3923',2)+
   p('M-20 0C-38-11-31-28-31-32Q-23-23-15-26Q-22-43 1-72Q-4-51 10-36C24-23 17-17 26-23Q33-26 34-35Q41-14 20 0Z',shade('gold'))+
   p('M-9 1Q-22-15-10-23Q-9-11 2-33Q21-14 8 0Z','#fff7ab')
  const blaze=track(flame,[[0,101,302,0,0],[5,101,302,0,0],[16,103,302,11,.85,.46],[26,101,303,14,1,.59],
   [35,104,305,5,.9,.47],[46,103,305,14,1,.61],[54,102,305,6,.75,.49],[64,102,305,0,0],[100,102,305,0,0]])
  const stream=doubleLine('M126 243Q146 231 174 168Q217 86 423 107L408 95M423 107L405 117',4,cream,'#be4c26')
  const tongue=track(p('M-20 0Q-50-24-12-50Q-23-22 1-39Q-18-76 38-94Q12-87 36-52Q53-23 4-1Z',shade('alive'),red,2)+
   p('M-7 0Q-27-25 0-28Q-3-15 22-32Q27-14-7 0Z',cream),[[0,139,290,0,0],[15,139,290,0,0],[28,139,290,0,.89],[37,139,290,0,.56],[50,139,290,0,.9],[57,139,290,0,0],[100,139,290,0,0]])
  const glow=crop('flue',p(opening,'white'),hearth+tongue+blaze+flash(stream,21,58))
  const smoke=track(p('M-8 4C-34-7-25-26-8-28Q-2-44 9-39Q28-48 36-34C62-55 79-38 65-25Q78-5 51-8Q45 5 28-2Q15-6 10 4Z',shade('smoke'))+
   l('M-15-9Q-18-17-7-20Q3-31 12-28M39-32Q58-39 58-30','#9aa5a3',3),
   [[0,498,31,0,0],[31,498,31,0,0],[44,498,31,-5,.76,.63],[61,498,22,-4,.9,.72],[77,505,-20,-13,.5],[100,510,-38,-20,.1]])
  const shell='M-114-100Q-109-43-53-18H-47L-52-5Q0 5 52-5L47-18H53Q109-43 114-100Z'
  const petal=stamp('ceramicFlower',()=>rep(8,j=>g(0,0,e(0,-10,3,8,cream),1,45*j))+dot(0,0,4.1,cream))
  const decor=l('M-109-86Q0-52 109-86M-73-35Q0-18 73-35M-47-18Q0-9 47-18',cream,3)+
   rep(5,i=>g((i-2)*39,-50-(i-2)**2*2.3,petal,i===0||i===4?.81:1))+
   e(0,-100,114,16,'none',cream,3)
  const fired=p(shell,shade('glazeCup','h'),deep,3.7)+
   p('M-98-81L-87-77Q-68-42-37-24Q-85-40-98-81ZM64-76L88-81L54-38Z','#ffffff76')+
   decor+e(0,-100,114,17,shade('glazeCup'),deep,3.3)+e(0,-100,105,12,jade,cream,2)+
   l('M-91-89Q-43-75 32-80M-66-68L-39-35M-54-70L-37-47','#ffffdd',4.3)
  const blank=p(shell,'#b5a695',earth,4)+fade(.28,decor)+
   e(0,-100,114,18,'#d5c0a5',earth,3.4)+e(0,-100,103,13,'#8e7564',line,2)
  const ware=g(359,244,reveal(blank,49,71,false)+reveal(fired,48,70)+
   flash(p(shell,'#ffb444a1')+e(0,-100,114,18,'#ff9555b0'),28,62))
  return yard+ground+earthwork+p(opening,shade('ash'))+active+glow+smoke+
   r(446,24,42,12,2,shade('cedar'),earth,2.7)+r(508,24,35,12,2,shade('cedar'),earth,2.7)+ware+
   wink(268,152,72,1.5)+wink(291,170,79,.8)+wink(438,186,82,1.28)
 }
 function carving(){
  const smooth=pattern('boardClean',144,69,
   r(0,0,144,69,0,'#e8a75d')+l('M-1 23Q57 9 144 23M-1 43Q80 33 144 43M38 61H85M17 9H50','#fff19954',2.3))
  const chisel=g(0,0,
   p('M0 0L6-25L63-49L83-30L27-5Z',shade('steel'),deep,3)+
   p('M0 0L6-25L19-12L27-5Z','#d4e2d6',deep,2.2)+l('M13-23L48-37',cream,2)+
   g(58,-37,r(0,-18,142,36,13,shade('elm'),earth,3.2)+r(0,-19,28,38,6,shade('brass'),earth,3)+
    l('M29-9H115M7-13H17','#fdca82',3.5),1,-24))
  const face=g(0,-1,fade(.3,magpie(earth,'#deb36a')))
  const start=g(171,175,crop('reliefBox',r(-131,-118,262,236,2,cream),
   relief(false)+
   track(r(-134,-118,268,241,0,smooth),[[0,0,0],[4,0,0],[77,0,246],[100,0,246]],true)+
   reveal(face,23,53,false)))
  const chips=rep(6,i=>{
   const t=10+10*i,x=i%2?84:243,y=72+i*31
   const chip=stamp('chip',()=>p('M-17 5Q-6 7-9-8C-9-22 16-15 13 0Q13 10 2 15L-19 19Z',shade('cut'),earth,1.8)+
    p('M-8-6C-8-14 3-17 7-7L8 4Q-3 0-12 9Z',shade('cedar'),earth,1.7)+l('M-13 12L-2 10',cream,2))
   return track(chip,[[0,x,y,0,0],[t,x,y,0,0],[t+8,x-31,y-27,-26,.77],[t+24,24+i*47,334-(i%2)*9,130+i*29,i%2?.88:1],[100,24+i*47,334-(i%2)*9,130+i*29,i%2?.88:1]])
  })
  const tool=track(chisel,[[0,84,80,18],[6,84,80,18],[17,227,110,7],[27,84,143,-7],[37,243,172,8],[47,84,207,-8],[57,244,238,7],[67,84,265,-9],[77,243,292,7],[92,305,336,24],[100,305,336,24]],true)
  return printDesk()+start+g(320,176,folio()+sheetPattern())+chips+tool+wink(270,87,77,.96)
 }
 function print(){
  // The page is turned face down, rubbed over the raised ink, then turned
  // back. The reference point at the inner edge stays fixed throughout.
  const leaf=folio()+flash(fade(.27,sheetPattern()),37,79)
  const impression=sheetPattern()
  const turn=track(leaf+reveal(impression,77,79)+
   reveal(g(149,-1,r(-123,-114,246,220,5,'none','#172c34',5)),77,79),
   [[0,0,0,0,1,1],[2,0,0,0,1,1],[11,0,0,-13,.02,1],[20,0,0,0,-1,1],
    [67,0,0,0,-1,1],[77,0,0,14,-.02,1],[90,0,0,0,1,1],[100,0,0,0,1,1]],false,'Y')
  const pad=stamp('rubPad',()=>e(1,-1,57,65,'#5d331e42')+
   r(-52,-65,107,119,34,shade('inkstone','c'),deep,3)+
   rep(5,i=>l('M'+(-48+i*3)+' 15q3 29 25 33M'+(-28+i*12)+' -61l'+(i-2)*3+' 16','#c9874e',2))+
   l('M-46-19Q-40-54-24-56L23-56Q43-52 48-23',gold,3)+
   p('M-34 19Q-51 3-29-21Q-37-53-12-47Q-2-60 8-51Q25-57 32-42Q47-40 47-18Q58 28 37 50L36 144H-21V56L-33 38Z',shade('skin','d'),line,3)+
   p('M-15 40Q-35 21-37 0Q-41-16-30-17Q-19-18-14-7L-4 8',shade('skin','d'),line,2.8)+
   l('M-12-47L-7-23M8-51L12-29M32-42L34-24M-21 22L-14 4M5 39Q24 37 28 25','#b56842',2.4)+
   p('M-9 37Q-30 23-31 6Q-19 27 3 23Q35 20 36-17Q44 4 26 32Q13 38-9 37Z','#ffcd93')+
   p('M-31 74H46L78 337H-76Z',shade('jade','h'),ink,3)+
   p('M-29 60L42 58L47 92L-36 94Z',shade('paper'),earth,2.4)+
   l('M-37 107L47 104M-21 127L-31 224M37 119L53 252',aqua,3))
  const press=track(pad,[[0,127,434,-9],[14,127,434,-9],[23,92,119,-1],[29,92,242,0],
   [35,150,116,6],[41,150,244,-6],[47,215,116,4],[53,215,244,-3],
   [58,253,124,-2],[63,253,244,-14],[68,266,432,-12],[100,266,432,-12]])
  return printDesk()+g(171,175,relief(true))+g(320,176,turn)+press+
   wink(375,95,83)+wink(556,92,81,.71)
 }
 function chime(){
  // The contact ratio is taken from the in-game pendulum. The bell is
  // cut away so the clapper's contact is visible. Curves stand for sound.
  const unit=438,arm=unit*.222,radius=unit*.039,wall=unit*.116
  const angle=Math.asin((wall-radius)/arm)*180/Math.PI
  const breezeDay=horizon(187,512)+grove(28,214,1.2)+grove(534,220,1.07)+pineTree(611,275,1.1)+
   r(0,248,640,112,0,shade('river'))+l('M0 250H640M53 261H225M-3 274H151M170 276H265M397 261H600M542 282H587M34 314H163M8 329H117M298 340H452M505 327H641',aqua,3.2)+
   p('M0 360V298Q51 312 74 360M640 360V290Q605 308 569 360',shade('pine'))+grass(44,347,1.1)+grass(605,354,1.5)
  const beam=r(-8,-4,657,34,0,shade('oldTeal'),deep,4)+
   rep(13,i=>g(i*54-4,8,p('M-26 1Q-10 7 0-11Q12 7 27 1Q23 12 0 10Q-23 12-26 1Z',red,ink,2)+dot(0,2,6,cream,jade)))+
   r(0,19,640,7,0,shade('brass'),earth,2.3)+l('M0 32H640',wine,5)+
   e(320,41,10,19,'none',ink,9)+e(320,41,10,19,'none',gold,3)
  const shell=stamp('bellSide',()=>
   p('M0 1C51 1 53 23 58 45Q64 98 76 115L78 129H50.81L50.81 64Q42 12 0 18Z',shade('oldTeal','h'),deep,3.6)+
   p('M55 38Q60 90 71 107L55 110V57Q48 25 35 18Z','#399380')+
   l('M2 15Q43 15 51 57L51 124H75M42 24L52 20',pale,3.7)+
   r(50,104,27,7,2,shade('brass'),earth,2)+r(49,119,32,11,2,shade('brass'),earth,2.4)+
   l('M58 69L56 55M61 97L59 82',gold,2.5))
  const cavity=p('M-71 110L-46 21Q0-15 46 21L71 110L51 128Q0 146-51 128Z',shade('oldTeal'),deep,3.3)+
   p('M-51 108V54Q0 29 51 54V110Q0 131-51 108Z',shade('inkstone'))+
   p('M-54 104Q0 117 54 104V123Q0 143-54 123Z',shade('jade'),ink,3)+
   l('M-53 119Q0 136 53 119',pale,3)+shell+mirror(0,shell)+
   p('M-52 31Q-42-2 0-1Q42-2 52 31Q0 11-52 31Z',shade('oldTeal','h'),deep,3)+
   l('M-46 25Q0 10 46 25',pale,3)
  const fish=stamp('fishPlate',()=>
   p('M-42-20Q-14-51 25-42Q15-38 7-31M-29 23Q-19 38 3 43L-4 28',shade('oldTeal','d'),ink,3.4)+
   p('M-62-7C-22-39 24-55 68-12Q78 0 72 3Q68 5 59 4L68 11Q29 50-24 26L-63 4Q-77 31-110 30Q-85 10-91-1Q-90-17-105-32Q-79-30-62-7Z',shade('cloth'),deep,3.5)+
   p('M-57-4Q13-51 59-17Q31-42-12-35Q-36-30-57-4Z','#fce4a0')+
   p('M-57 5Q12 30 40 13Q63 15 66 8Q23 47-21 22Z','#95d7a3')+
   l('M-91-22L-67-4M-88 17L-67 3M-47-5Q-16 3 13-2M29-27Q13-6 28 24',pale,2.7)+
   rep(4,i=>g(-36+14*i,-10-(i>0?6:0),l('M2 1Q-5 8 5 12M9 13Q3 21 11 24',pale,2.6)))+
   p('M7 4Q-4 1-35 12Q-8 33 9 9Z',shade('jade'),ink,2.4)+l('M-21 14L2 10',pale,2)+
   dot(46,-9,11,pale,deep,2.8)+dot(47,-9,7,deep)+dot(49,-12,2.6,cream))
  const pivotY=48
  const stem=doubleLine('M0 8V'+f(unit*.518-32),4,pale,deep)+
   dot(0,f(arm),f(radius),shade('gold','c'),deep,2.8)+
   l('M-8 95Q-7 90-1 90',cream,3.2)+
   e(0,f(unit*.518-37),6,8,'none',earth,4)+
   g(0,f(unit*.518),fish)
  const swing=track(stem,[[0],[9],[33,0,0,-angle],[53,0,0,angle],[78,0,0,-angle],[100,0,0,-angle]])
  const bell=g(320,pivotY,cavity+swing+pearl(0,8,.71))
  const echo=stamp('ringOut',()=>rep(3,j=>g(21*j,0,breeze('M88-'+(35+j*15)+'Q'+(117+j*16)+' 0 88 '+(35+j*15),5,'#fff799',wine))))
  const strike=stamp('pulse',()=>p('M-7 0L0-19L5-6L18-12L10 3L20 12L6 10L0 24L-2 7L-15 9Z','#fff8a3',wine,2))
  const marks=g(320,141,flash(echo,33,48)+mirror(0,flash(echo,53,70))+reveal(echo,78,82))+
   g(371,139,flash(strike,33,46)+reveal(strike,78,80))+
   g(269,139,flash(strike,53,67))
  const wind=track(gust(0,0,.91,-8)+maple(-56,34,.61,-45),
   [[0,-102,278,0,1,1,0],[13,91,255,0,1,1,1],[36,229,265,0,1,1,.9],[49,263,265,0,1,1,0],
    [59,112,287,0,1,1,0],[75,159,265,0,1,1,1],[100,223,257,0,1,1,1]])
  return breezeDay+beam+wind+bell+marks
 }
 function bar(){
  // The two leaves stay shut. A long bar engages both stone jambs
  // behind them. The left-hand recess is shown cut away for clarity.
  const plank=pattern('gatewood',63,178,r(0,0,63,178,0,shade('cinnabar','h'))+
   l('M2 0V178',pale,1.4)+l('M17 6Q5 73 19 169M42 13Q53 61 42 113M36 74Q44 138 28 160',wine,1.8)+
   e(27,91,5,17,'none',wine,1.6,7))
  const fastener=stamp('gateNail',()=>dot(1,3,12,'#60232b')+dot(0,0,11,shade('iron','c'),deep,2.4)+
   dot(-1,-1,7,shade('brass','c'),earth,1.7))
  const strap=stamp('edgeBar',()=>
   r(0,-19,224,38,4,shade('elm'),earth,3.6)+l('M0-13H216',pale,2)+
   p('M0-19H94L101-11L122 0L101 11L94 19H0Z',shade('iron'),deep,3.1)+
   rep(4,i=>g(31+i*54,0,fastener,.85)))
  const door=stamp('gateLeaf',()=>
   r(82,-5,235,385,2,plank,earth,5)+
   r(276,-4,40,375,3,shade('elm','h'),earth,4)+
   l('M312 0V360',pale,2.4)+
   g(94,57,strap)+g(94,309,strap)+
   rep(2,i=>g(0,105+i*154,rep(4,j=>g(144+j*50,0,fastener,.66)))))
  const yard=r(0,0,640,360,0,deep)+door+mirror(640,door)+
   l('M320 12V91M320 101V283M320 296V349','#ffda9099',2.4)
  const stones=stamp('jamb',()=>r(-8,-6,126,370,0,shade('dusk','h'),earth,4)+
   rep(5,i=>g(0,-25+i*83,r(-7,0,104,81,5,shade(i%2?'stone':'lip'),earth,3)+
    l('M0 5H92V12M20 72H45M60 72H70',cream,2.7)+
    p('M4 25L17 18L30 21L24 28Z M64 54L71 39L86 44Z','#72574345')))+
   p('M-8 131H117V235H-8Z',shade('inkstone'),earth,3.6)+
   l('M-6 135H115M-6 234H117',deep,5)+l('M-7 239H113',cream,3.3)+
   p('M-7 223H95L117 234H-7Z',shade('lip'),earth,2))
  const side=stamp('jambLip',()=>
   r(-16,123,68,121,3,shade('lip','h'),earth,3.5)+
   l('M-8 131H45V234',cream,3.5)+
   p('M52 130L60 136V233L52 242Z','#ad8058',earth,2.6))
  const timber=p('M-489-39H-7L0-28V28L-9 37H-489Z',shade('oak'),earth,3.8)+
   p('M-488-34H-11L-18-22H-488Z','#ffe399')+
   l('M-475-18H-42M-474-2Q-334-18-234 0T-51 6M-422 22Q-323 22-297 13M-185 19L-66 25',chest,2.5)+
   e(-214,0,32,9,'none',chest,2.2,5)+e(-218,2,13,4,chest)+
   r(-491,-37,25,76,4,shade('iron'),deep,3)+r(-47,-37,23,76,4,shade('iron'),deep,3)+
   dot(-35,-1,6,pale,earth,2)+l('M-460 32H-57',pale,3)+
   r(-115,-35,44,75,8,shade('elm','h'),earth,3.3)+
   e(-94,0,23,23,shade('brass','c'),earth,3)+dot(-94,0,15,shade('wood','d'),earth,3)+l('M-101-4L-91-8',pale,3)
  const motion=[[0,224,183],[11,224,183],[74,565,183],[100,565,183]]
  const pointer=doubleLine('M236 0H424L404-16M424 0L404 16',5,cream,wine)
  return yard+stones+mirror(640,stones)+
   track(r(-462,-29,462,80,4,'#43142b5e')+timber,motion)+side+mirror(640,side)+
   g(0,184,reveal(pointer,10,38,false))+wink(545,171,74,1.35)+wink(93,206,81,.96)
 }
 function knot(){
  // Each outside corner hinges on one edge of the parcel. Opposite ends
  // fold in pairs. The last fold is stylized, not a knot-tying manual.
  const roll=(k,x,y,a)=>g(x,y,
   r(-114,-18,225,41,11,shade(k),deep,2.3)+
   e(105,2,13,21,shade(k),deep,2)+e(105,3,6,12,pale,earth,2.2)+
   rep(6,i=>flower(-76+i*29,1,.58))+l('M-104-11H93','#ffffd57c',2),1,a)
  const shop=boards()+r(0,0,640,360,0,'#d6652e30')+
   roll('clothRuby',41,16,-17)+roll('cloth',40,58,-17)+roll('gold',595,338,-17)+
   roll('clothRuby',609,304,-17)+maple(593,62,1.1,54)+maple(554,79,.74,-30,1)+
   e(320,225,171,62,'#5326335d')
  const tin=p('M-104-43L-86-58H86L104-43V32L87 49H-87L-104 32Z',shade('lacquer'),earth,3.3)+
   l('M-102 25L-81 40H84L101 24',gold,3.4)+
   p('M-109-48L-92-64H92L109-48V8L91 24H-91L-109 8Z',shade('red'),earth,3.1)+
   p('M-109-48L-92-65H92L109-48V-4L92 12H-92L-109-4Z',shade('gold'),earth,2.9)+
   p('M-98-46L-85-57H86L98-47V-8L86 4H-86L-98-8Z',shade('red','d'),wine,2)+
   e(0,-25,44,23,gold,earth,2.5)+
   g(0,-25,rep(8,i=>g(0,0,e(0,-17,9,16,cream,wine,1.5),1,45*i))+dot(0,0,11,red,earth,1.4),'1 .58')+
   rep(2,i=>g(i?68:-68,-26,flower(0,0,.96)))
  const box=r(-137,-73,274,146,7,shade('cloth'),deep,3)+
   l('M-125-60H125V58H-125Z',pale,2.8)+e(0,34,118,27,'#13394a71')+tin
  const flap=stamp('roseCorner',()=>
   p('M-137 0Q-95 20 0 84Q93 21 137 0Q84-16 0-12Q-89-16-137 0Z',shade('clothRuby'),wine,3.2)+
   p('M-112-2Q-90 2-26 43L-66 7Q-1 36 1 74Q6 49 73 5L19 27Q64-1 127-1Q83-12 0-10Z','#b52b3652')+
   l('M-116 0Q-73 17 0 69Q72 20 117-1M-22 14L-6 34',pale,2.6)+flower(1,49,1.07)+flower(47,15,.74)+flower(-49,14,.74))
  const far=g(0,-73,track(flap,[[0,0,0,0,1,-1],[6,0,0,0,1,-1],[24,0,0,0,1,.96],[100,0,0,0,1,.96]]))
  const near=g(0,73,track(flap,[[0,0,0,0,1,1],[21,0,0,0,1,1],[40,0,0,0,1,-1.59],[100,0,0,0,1,-1.59]]))
  const wing=stamp('blueCorner',()=>p('M0-73Q92-35 151-4Q62 38 0 73Q-16 35-13-7Q-13-63 0-73Z',shade('cloth'),ink,3.2)+
   p('M-6-32Q5 26 122-4Q63 12 33 36Q52 32 69 26L4 67Q-9 37-6-32Z','#17496670')+
   p('M4-65Q56-41 70-18Q23-42-3-44Z','#9de5b995')+
   l('M2-60Q53-36 131-4Q81 13 4 60M46 22Q24 19 13 13M16-21L77-6',pale,2.6)+
   flower(104,-4,.94)+flower(31,33,.57)+flower(46,-33,.61))
  const fold=a=>g(137,0,track(wing,[[0],[a],[a+8,0,0,-15,.26,1],[a+15,0,0,13,-.53,1],
   [a+23,0,0,17,-1.06,1],[100,0,0,17,-1.06,1]],false,'Y'))
  const folds=p('M-135 68Q-52 9-19-51L16-47Q86 33 135 69Q52 97-135 68Z',shade('clothRuby'),wine,3.3)+
   p('M-131 67L-5-49Q-62 24-70 63L-43 46Q-63 80-131 67ZM35 37Q12 0 6-41L128 66L90 68Q61 26 43 22Z','#ac2f35')+
   l('M-112 63Q-39 9-21-20M46 39Q25 6 18-9M-106 68Q0 81 113 66',pale,2.3)+
   flower(0,30,1.38)+flower(-35,49,.71)+flower(35,49,.71)
  const tieEnd=stamp('tailCloth',()=>p('M-8-4Q36-43 94-31Q83-9 99 16Q50 24 0 8Z',shade('cloth'),deep,3.4)+
   p('M84-20Q36-19 7 1Q39 2 65-5Q58 1 27 12Q72 11 92 6Q79-4 84-20Z','#174a5d95')+
   l('M15-4Q46-21 66-19M82-30Q74-8 86 13',pale,2.5)+flower(63,-5,.73))
  const tie=track(g(11,-3,tieEnd,.97,-11)+mirror(0,g(12,-4,tieEnd,1,14))+
   p('M-34 5Q-40-16-27-22Q-7-35 25-16Q42-7 29 18Q14 35-19 27Q-32 25-34 5Z',shade('clothRuby'),wine,3.6)+
   p('M-35 17Q-24-26 6-28Q30-25 35-1Q12 3-3 28Q-24 33-35 17Z',shade('cloth','d'),deep,3.1)+
   l('M-26 17Q-12-12 12-17M-8 16L3 5',pale,2.7),
   [[0,0,-49,0,0],[68,0,-49,0,0],[83,0,-68,8,1.12],[95,0,-55,-3,1],[100,0,-55,-3,1]])
  return shop+g(320,184,box+far+near+mirror(0,fold(37))+fold(50)+reveal(folds,65,76)+tie)+
   wink(211,94,80,.92)+wink(435,130,83,.78)
 }
 function awning(){
  const village=horizon(198,71)+grove(130,229,1.04)+grove(382,193,1.2)+
   r(0,263,640,116,0,shade('ground'))+
   l('M-1 267H309M62 295H140M120 316H264M7 346H209','#ffedb1',4)+
   l('M45 282H69M20 332H92M138 350H187','#dfa05e',2.7)+
   r(-4,202,209,64,0,shade('paper'),chest,2.2)+
   rep(5,i=>r(-3+48*i,211,9,56,0,shade('elm'),earth,1.7))+roofLine(99,204,.65)+
   grass(7,268)+grass(81,264,.69)+
   r(394,0,257,288,0,shade('work'),earth,3.3)+
   r(431,38,178,203,0,shade('paperLight'),earth,3)+
   rep(7,i=>r(437+27*i,56,6,159,0,shade('elm'),earth,2.2))+
   rep(4,i=>r(425,69+37*i,193,6,0,shade('elm'),earth,2))+
   rep(2,i=>r(387+i*227,26,36,220,0,shade('elm','h'),earth,3))+
   roofLine(532,7,.98)
  const persimmon=(x,y,z=1,a=0)=>stamp('gam',()=>
   p('M-30-7C-31-25-18-32-1-29C16-34 32-22 31-5Q34 24 6 27Q-29 30-30-7Z',shade('alive','c'),'#852e24',2.8)+
   p('M-28 3Q-9 22 20 9Q17 20 1 20C22 21 29 8 30-7Q37 27 1 26Q-24 28-28 3Z',red)+
   p('M-21-25L-10-33L-5-29L2-37L10-30L22-29L15-19L8-23L2-13L-7-21L-20-15L-16-22Z',shade('pine'),jade,2.1)+
   l('M0-27L4-38',earth,3.8)+l('M-20-8Q-20-3-22 1M-13-10L-8-12',cream,3.5),x,y,z,a)
  const fruit=(x,y,s)=>g(x,y,stamp('basket',()=>
   e(0,41,103,11,'#5f2e34a9')+e(0,-12,106,20,shade('inkstone'),earth,3)+
   persimmon(-19,-65,1.02,-9)+persimmon(31,-62,.96,14)+
   persimmon(-67,-26,1.08,-15)+persimmon(-8,-25,1.13,3)+persimmon(59,-21,1.09,9)+
   p('M-107-14Q0 15 107-14L82 34Q0 54-82 34Z',shade('cedar'),earth,2.8)+
   rep(13,i=>l('M'+f(14*i-84)+' '+f(3-.24*(i-6)**2)+'l'+f((6-i)*2.6)+' 36',chest,4))+
   l('M-96 9Q0 31 96 9M-89 22Q0 43 89 22',pale,2.8)+
   doubleLine('M-108-12Q0 15 108-12',6,pale,earth)),s)
  const stall=e(386,323,258,25,'#82432565')+rep(2,i=>r(180+402*i,274,33,59,1,shade('pineWood','h'),earth,3))+
   p('M153 280L199 244H617L638 280V307H153Z',shade('elm'),earth,3.2)+
   l('M156 281H635M169 294H604',pale,2.7)+fruit(510,233,1.02)+fruit(277,240,.97)+
   persimmon(401,261,.66,17)+persimmon(366,262,.65,-21)
  const shaft=doubleLine('M107 319L130 108M127 114L409 43',7,'#da9944',earth)+
   l('M111 264L119 189',pale,2.5)+
   r(116,110,29,9,3,shade('gold'),earth,2.3)+e(105,324,24,5,'#66374366')
  // Parallel sunlight. The leading edge of the cloth and the edge of
  // the shadow use the same origin and the same deployment schedule.
  const states=[[0,.055],[8,.055],[63,.9],[77,1],[100,1]]
  const edge=states.map(([t,n])=>[t,f(410-281*n),f(44+72*n)])
  const rays=rep(4,i=>g(66+54*i,75,
   '<g transform="matrix(1 0 .64 1 0 0)">'+
   track(p('M-4-21L19-21L45 193H-22Z',A.gradient('sunbeam',['#fff1a000','#fff1a06a:.34','#fff1a047']))+
    l('M8 2L4 178','#ffffcfcd',2.5),states.map(([t,n])=>[t,0,0,0,1,f(1-.79*n)]))+'</g>'))
  const shadeArea=track(p('M0 0H610V351H225Z','#14295263'),edge)
  const tarp=g(410,44,'<g transform="matrix(-1 .25623 1 .043 0 0)">'+
   track(p('M0 0H281V530H0Z',shade('cloth','h'),ink,3.5)+
    rep(6,i=>g(0,i*97,p('M5 10H276L267 31L80 20Z','#ffffb946')+
     l('M2 0H272M19 5L243 7',jade,2.6)))+
    r(234,0,30,534,0,shade('gold','h'),earth,2)+l('M247 0V534',red,6),
    states.map(([t,n])=>[t,0,0,0,n,1]))+'</g>')
  const edgePole=track(g(0,0,
   r(0,0,535,22,1,shade('cloth'),ink,2.7)+
   r(-8,-4,545,8,3,shade('oak'),earth,2.5)+
   l('M1 18H528',pale,3)+
   rep(9,i=>flower(30+60*i,11,.6))+
   p('M-5-8H5V23H-5Z',shade('clothRuby'),wine,2.8),1,2.46),edge)
  return village+stall+rays+shadeArea+shaft+tarp+edgePole+
   track(bird(0,0,.76,0,true),[[0,130,109],[7,130,109],[12,126,97,0,.91,.91,0],[100,126,97,0,.91,.91,0]])+
   track(bird(0,0,.76,-19),[[0,127,103,0,.89,.89,0],[10,127,103,0,.89,.89,0],[16,149,83],[64,306,33,0,.72],[100,324,31,0,.69]])
 }
 const content=({kiteHole,reel,potWheel,kiln,carving,print,chime,bar,knot,awning})[id]()
 const animation=rules.length?'<style>@media (prefers-reduced-motion:no-preference){'+rules.join('')+'}</style>':''
 return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360" id="'+root('plate')+'" aria-hidden="true" focusable="false" overflow="hidden" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><defs>'+[...defs.values()].join('')+'</defs>'+animation+content+'</svg>'
}
