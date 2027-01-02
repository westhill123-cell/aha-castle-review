// Illustrated teaching scenes, not historical facsimiles. The 1434 instruments
// use enlarged details and one path at a time. The last plate uses modern jamo.
// Shared local palette and SVG primitives adapted from the museum's room plates.
const scenes=['incense','scroll','sunClock','shadow','waterClock','bead','bell','hangul']
const ink='#332937',deep='#1c3341',jade='#13655e'
const cream='#fff3cf',pale='#fbd692',gold='#ecac46',wine='#792032'
const earth='#673726',chest='#8f552d',line='#7e432e'
const palettes={
 bowl:['#a05e36','#d88e45','#f7c671','#ffe392','#fff1b9'],
 sun:['#ffffd5','#ffeb79','#ffbd2d','#fc7e19'],
 cloudShade:['#e0f4f1','#b0d0d7','#7d9eb4'],
 brass:['#402d26','#a6602d','#e49d48','#ffdf80','#cc8332','#783e28','#432728'],
 patina:['#192b39','#17484f','#29746e','#4a9886','#22635e','#163e46','#15273a'],
 bronze:['#9bd4aa','#4e9684','#226565','#193c4a','#1f3141'],
 copper:['#fff2a3','#ffb049','#d35120','#93251f','#481a22'],
 steel:['#f8f8e7','#b4cada','#688399','#2e3f58','#1d203a'],
 pool:['#bdf9ea','#67dbc9','#38a9be','#157b9d','#12557d'],
 ripple:['#f4ffcb','#3ee2ec','#1793c3'],
 night:['#172333','#203b4c','#2e625c','#78936e'],
 plumwood:['#82432b','#ab652e','#ebaf56','#a6532c','#742c1e'],
 dusk:['#fde4af','#e7a863','#cc713b','#aa452c'],
 lacquer:['#d05032','#a92f22','#791827','#501524'],
 sage:['#209684','#15746d','#0c4b51'],
 silk:['#feeea1','#efbd58','#d79641'],
 ricePaper:['#fff8dc','#ffefc2','#ebc689'],
 stone:['#fff6d6','#fce2ab','#dca569'],
 ivory:['#fdf8e6','#eee3c5','#b99f83'],
 pot:['#672f24','#ae5434','#e89b55','#bf653c','#6c2f20'],
 glazed:['#fffadf','#cee5c8','#87bcad','#549587','#29635e'],
 steam:['#fffad8','#ecffff','#ccf6ef'],
 pink:['#fff1d4','#ffb897','#e76d5b','#ba3d41'],
 herb:['#235842','#3c874c','#6baf5b','#add56e'],
 timber:['#773821','#b65e2c','#edaf59','#df9244','#9f4d25','#6f3323'],
 sky:['#62bdd4','#a4ddde','#f2ecbd','#ffe5ab'],
 far:['#67ada2','#b5d0a8'],near:['#297c79','#6da581'],
 tile:['#498386','#315863','#1c384e'],
 gold:['#fff0a2','#edac4a','#b86c29'],floor:['#e9b675','#f4cd8d','#eeac67'],
 column:['#812236','#c34a31','#df633d','#9e3023','#712027'],
 skin:['#fff3c8','#ffdaa9','#f8bc88','#df8d61'],hat:['#49506a','#2b2c44','#1e1c31'],
 jade:['#85d7bc','#35ac95','#187768','#12504f'],
 red:['#ff9062','#ec5541','#bf3032','#821f31'],
 wood:['#df9d4e','#bc6634','#853821']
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

export function courtLife(id,on=false,uid='courtLife'){
 if(typeof id!=='string'||!scenes.includes(id))return ''
 // Prefix CSS animation names and all local paint references per scene, state and caller.
 const safe=Array.from(String(uid),c=>/[a-z0-9-]/i.test(c)?c:'_'+c.codePointAt(0).toString(16)+'_').join('')
 const prefix='cl'+scenes.indexOf(id)+(+!!on)+'_'+safe+'_',names=new Map()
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
 function track(v,keys,linear=false){
  const angle=' rotate('
  const [_,x=0,y=0,a=0,sx=1,sy=sx,o=1]=keys[on?keys.length-1:0]
  let extra=''
  if(on&&(keys.length!==2||keys[0].slice(1).join()!==keys[1].slice(1).join())){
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
 function boards(top=0){
  const plank=pattern('grainWood',251,57,r(0,0,251,57,0,shade('floor'))+
   l('M0 1H251M4 20Q42 13 114 20T245 15M38 38Q101 29 121 37T214 33M52 28H181M114 44L184 43M10 48H66','#bd7243',1.4)+
   l('M0 3H251M41 40Q102 31 121 39T214 35M195 48H226','#ffe2a0',2))
  return r(0,top,640,360-top,0,plank)
 }
 const highlight=(d,w=3)=>l(d,'#fff9d3',w)
 const skinFill=()=>shade('skin','d')
 const shadow=(x,y,a,b,opacity=.34)=>fade(opacity,e(x,y,a,b,'#692c22'))
 function cross(v,times){
  return track(v,times.map(([t,o])=>[t,0,0,0,1,1,o]))
 }
 function pulse(v,a,b){
  return cross(v,[[0,0],[a,0],[a+(b-a)*.25,1],[a+(b-a)*.65,1],[b,0],[100,0]])
 }
 const pair=(detail,x=640)=>detail+mirror(x,detail)
 function boss(x,y,z=1){
  return stamp('boss',()=>rep(8,i=>g(0,0,e(0,-8,4.4,6.3,shade('gold'),earth,1),1,i*45))+e(0,0,6,6,'#fff3b4',earth,1.1),x,y,z)
 }
 function fillet(x,y,w,h=16){
  const silk=pattern('braid',34,16,r(0,0,34,16,0,'#117268')+
   p('M2 8L10 2L18 8L10 14Z',wine,pale,1.7)+e(10,8,2,2,cream)+l('M21 8H32M26 4V12','#cde9b6',2.6))
  return g(x,y,r(0,0,w,16,1,silk,deep,1.8)+l('M1 0H'+(w-1)+'M1 16H'+(w-1),gold,2),'1 '+f(h/16))
 }
 function column(x,foot=253,width=36){
  const half=width/2
  return g(x,0,r(-half,0,width,foot,3,shade('column','h'),ink,2.6)+
   l('M'+(-half*.53)+' 57V'+(foot-19),'#ef9757',2.6)+
   r(-half-4,foot-12,width+8,8,2,wine,ink)+r(-half-6,foot-6,width+12,12,3,shade('ivory'),earth)+
   r(-half-2,foot-17,width+4,5,1,gold,earth,1.6)+r(-half-2,31,width+4,19,2,shade('sage'),deep)+
   l('M'+(-half-1)+' 43h'+(width+2)+'M'+(-half-1)+' 54h'+(width+2),pale,3))
 }
 function brocade(key,color,patternColor){
  return pattern(key,40,42,r(0,0,40,42,0,color)+fade(.42,g(20,21,
   rep(5,i=>g(0,0,e(0,-6,3.1,6,'none',patternColor,1.3),1,i*72))+e(0,0,2.6,2.6,patternColor))+
   l('M0 9L8 0M31 0L40 9M0 33L9 42M31 42L40 33',patternColor,1.5)))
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
 const dot=(x,y,r,color,stroke,w)=>e(x,y,r,r,color,stroke,w)
 const band=(d,width,color,ed=ink,v=3)=>l(d,ed,width+v*2)+l(d,color,width)
 const chain=(x,y,z=1)=>stamp('chain',()=>dot(0,0,11,shade('brass','h'),deep,2.3)+dot(0,0,6,shade('gold','d'),earth,1.8)+e(-1,-3,3,1.4,cream),x,y,z)
 const stripe=(x,y,w,h=8)=>r(x,y,w,h,1,shade('gold'),earth,1.8)+l('M'+(x+3)+' '+(y+1)+'h'+(w-6),cream,1.35)
 function gleam(x,y,z=1){
  return stamp('gleam',()=>p('M0-16Q1-1 13 0Q1 2 0 16Q-1 1-13 0Q-1-1 0-16Z','#fff6bd','#fff7c9',1),x,y,z)
 }
 function ceremony(){
  const pillar=stamp('pill',()=>r(94,-5,42,257,3,shade('column','h'),ink,3)+
   l('M109 68V208','#e87741',3)+stripe(90,208,50,6)+
   r(89,218,52,13,2,shade('lacquer'),ink)+r(81,231,68,21,4,shade('ivory'),earth,2.5)+
   l('M84 239H146',chest,1.5)+r(86,19,58,24,2,shade('sage'),deep)+
   p('M66 0H164L154 25H140L127 41H103L90 25H76Z',shade('red'),ink,2.5)+
   stripe(81,15,68,7)+boss(115,20,.95))
  const outside=mountains()+roof(10,160,.79)+roof(630,160,.79)+
   r(0,196,640,164,0,shade('ivory'))+l('M0 209H640M0 231H640','#997052',1.6)
  const panel=brocade('curtain','#102e38','#558779')
  return outside+pair(p( 'M136 0H235L209 224H136Z',shade('lacquer'),ink,2.8))+
   r(146,0,348,229,0,shade('night'),ink,3)+fade(.59,r(151,0,338,199,0,panel))+
   r(152,209,336,22,1,shade('timber','h'),earth,3)+
   r(144,186,352,27,1,shade('column','h'),earth,3)+stripe(141,203,358,7)+
   pair(pillar)+r(0,0,640,12,0,jade,ink)+l('M0 9H640',gold,3)+
   p('M0 252H640V285H0Z',shade('stone'),earth,2.2)+l('M0 258H640',cream,3)+
   p('M94 254H546L716 360H-76Z',shade('ivory'),earth,2.6)+
   l('M97 261H543L710 365M99 261L-66 360',cream,3)+
   l('M0 329L64 290M571 291L636 334M23 339L89 300M552 302L619 347','#998576',2)+
   r(0,342,640,18,0,shade('timber','h'),earth,2.7)+stripe(-1,344,642,5)+
   p('M93 276H547L667 342H-27Z',shade('red'),ink,3.2)+
   l('M48 334L114 285H526L594 334ZM111 286L38 334H5M529 286L602 334H635',pale,2.1)
 }
 function smoke(x,y,path,delay,z=1,rise=0){
  // Thin-tipped curls grow from the perforations, with a softer outer edge.
  const plume=fade(.12,l(path,'#d4fff0',27))+fade(.24,l(path,'#e2fffa',17))+
    fade(.86,p(path,shade('steam')))
  return g(x,y,track(plume,[
   [0,0,0,0,.12,.04,0],[delay,0,0,0,.12,.04,0],
   [delay+16,0,0,-2,.56,.36,.84],[delay+42,0,0,2,.89,.79,.94],
   [83,0,0,-1,1.03,1.02,.88],[100,0,0,rise,1,1,.96]
  ]),z)
 }
 function incense(){
  // One imagined close view of a paired ritual object mentioned in 1432.
  const foot=stamp('foot',()=>p('M239 256L272 267Q253 271 254 289L261 301L256 311L220 311L216 303Q235 291 230 276Z',shade('patina','h'),ink,3)+
   l('M234 297Q245 282 239 275','#88c4a2',3)+stripe(220,305,37,5))
  const handle=stamp('handle',()=>p('M213 241C143 239 135 201 135 170L135 153Q138 145 150 149Q168 158 204 155L220 160L224 194L208 198L201 176L159 175C159 205 173 215 219 220Z',shade('bronze','d'),ink,3.5)+
    l('M215 231C173 229 146 215 146 163Q175 170 210 166L214 193',gold,5)+
    l('M144 151Q153 157 172 158M164 216Q155 210 151 199',cream,2.5)+boss(154,166,.84))
  const body=shadow(320,316,161,18,.5)+pair(foot)+pair(handle)+
   p('M196 206C193 266 238 293 321 294C401 293 448 266 444 206Z',shade('patina','h'),ink,3.6)+
   p('M202 222C210 262 286 274 340 273Q409 272 439 237Q426 294 319 291Q216 292 202 222Z','#10263a73')+
   l('M201 232Q205 267 257 283M240 242Q255 270 292 274','#86bd96',2.7)+
   e(320,211,128,29,shade('patina','h'),ink,3.2)+
   p('M190 207C201 236 438 236 450 207V222C437 251 203 251 190 222Z',shade('brass','h'),ink,2.9)+
   highlight('M206 223Q249 237 330 232M397 230Q426 226 436 221',2.2)+
   rep(9,i=>{const a=(i-4)*.27
    return g(f(320+108*Math.sin(a)),f(242+20*Math.cos(a)),stamp('leaf',()=>
     p('M0 17Q-19 11-13-12Q0-9 0-2Q2-9 13-12Q17 8 0 17Z','#2a7366',pale,2)+
     p('M0 11Q-10 1 0-9Q10 1 0 11Z',shade('gold'),earth,1.5)),f(Math.cos(a))+' '+f(.61+.33*Math.cos(a)),f(-31*Math.sin(a)))
   })+p('M301 280Q320 275 339 280L334 308L343 315Q350 325 320 325Q290 325 297 315L306 308Z',shade('patina','h'),ink,3)+
   stripe(303,303,34,6)+boss(320,283,.92)+highlight('M308 316L319 314',2.6)
  const lid=p('M204 203Q214 159 295 143H345Q426 154 436 203Q431 231 320 231Q209 231 204 203Z',shade('patina','h'),ink,3)+
   p('M217 192Q263 161 320 164Q383 162 423 194Q386 149 324 145Q249 143 217 192Z','#9ddaaf66')+
   p('M198 198C210 222 430 222 442 198L449 207C434 237 205 237 191 207Z',shade('brass','h'),ink,2.6)+
   highlight('M204 207Q225 213 241 214M248 216Q265 220 334 219',2.3)+
   rep(7,i=>{const a=(i-3)*.33
    return stamp('vent',()=>p('M0-16Q21-1 14 9Q0 19-14 9Q-21-1 0-16Z',shade('brass','d'),deep,2)+
     p('M0-11Q16 3 8 7Q0 11-8 7Q-16 3 0-11Z','#111b2d',pale,1.2),f(320+102*Math.sin(a)),f(191-6*a*a),f(Math.cos(a))+' 1',f(22*a))
   })+p('M293 143Q305 132 307 123H333Q335 132 347 143Q323 159 293 143Z',shade('brass','h'),earth,2.5)+
   e(320,121,21,14,shade('bronze','c'),ink,2.6)+e(320,124,17,8,'none',gold,2.2)+
   dot(320,109,7,shade('gold'),earth,2)+l('M310 114L305 117',cream,2)
  const left='M0 0C-4-29-59-23-54-59C-52-79-16-82-18-104C-21-123-44-122-51-116C-36-135-9-124-12-101C-14-76-48-72-44-57C-39-34 11-37 0 0Z'
  const right='M0 0C-11-29 43-33 39-55C35-76-17-74-11-99C-8-114 19-125 19-106C6-123-20-96 9-88C35-82 60-69 49-45C35-23 2-32 0 0Z'
  const main='M0 0C-23-33 26-42 32-69C41-103-34-98-22-133C-15-154 36-150 17-177C45-156-7-147-10-131C-14-106 61-113 47-67C39-43-8-34 0 0Z'
  return ceremony()+body+lid+smoke(257,188,left,4,1.04,2)+smoke(383,188,right,18,1.09,-3)+smoke(320,191,main,10,.97,2)
 }
 function roller(){
  // Shaft runs behind the thumb. The fingers and palm support the far side.
  const wrist=g(88,6,sleeve(),.85,6)+
   p('M-4-41C26-53 54-37 60-18L88-23Q99-2 88 29L45 39Q31 45 0 44Q-23 17-4-41Z',skinFill(),line,2.8)+
   p('M15 28Q36 31 55 20Q46 34 85 22L87 27L45 38Q24 43 19 39Z','#db855b8c')+
   l('M51-20Q44-20 32-17M28 29Q45 14 60 21M51 20Q57 23 58 25','#bc714b',2)
  const cap=stamp('rollerCap',()=>e(0,-121,24,7,shade('pot','h'),ink,2.2)+
   r(-14,-147,28,25,5,shade('patina','h'),ink,2.8)+stripe(-17,-137,34,6)+
   r(-19,-147,38,9,3,shade('brass','h'),ink,2)+l('M-13-145H6',cream,1.6)+
   r(-24,-123,48,16,3,shade('brass','h'),earth,2)+l('M-22-111H22',pale,2)+
   r(-24,-106,48,10,1,jade,ink,2)+stripe(-24,-98,48,5))
  const shaft=r(-23,-114,46,228,3,shade('ricePaper','h'),earth,3.5)+
    r(-21,-88,42,178,0,shade('ricePaper','h'))+r(-20,-92,7,184,1,'#fff9de')+
    l('M-14-91V88M15-91V93','#d9ad62',1.7)+cap+g(0,0,cap,'1 -1')
  const thumb=p('M60-25Q45-48 16-39Q4-35-12-38C-37-40-38-17-17-12Q-3-6 16-10Q24 9 47 2',skinFill(),line,2.9)+
   p('M-22-34Q-15-36-8-32L-10-18Q-23-17-28-25Q-29-30-22-34Z','#ffefcc','#c47a54',1.55)+
   l('M11-12q5-4 4-12M9-21l-2 6','#c67b55',2)
  const fingers=rep(3,i=>stamp('tip',()=>p('M-24 0C-43-3-45 17-24 18L-4 17Q11 11-1 1Z',shade('skin'),line,2.2)+
   p('M-11 4Q1 3-2 12Q-5 15-12 13Z','#fff0d4','#cd8758',1.35),i*1.4,-8+i*15,1-i*.064,-4-i*2))
  return wrist+shaft+fingers+thumb
 }
 function ceremonyPicture(){
  const guest=stamp('guest',()=>r(-15,-3,30,5,2,ink)+
    p('M-17-4L-13-38Q0-53 13-38L17-4Z',jade,deep,2)+l('M-13-19H13',gold,3.4)+
    dot(0,-44,10,'#efb573',earth,1.7)+r(-11,-61,22,14,5,deep)+
    p('M-8-55L-25-60L-24-54L-7-52M8-55L25-60L24-54L7-52',deep))
  const order=rep(3,i=>g(225-25*i,254-i*13,guest,f(.86-i*.11)))
  return p('M139 198Q168 137 197 178L229 129L246 142L267 108L293 136L310 113L352 146Q404 104 410 143Q435 149 448 179Q485 132 504 199Z','#a8c5a3')+
   p('M147 193Q180 160 213 190Q230 165 252 179T306 193Q364 154 387 172Q435 137 501 192V203H147Z','#477e6c')+
   dot(380,133,21,'#fd8950')+l('M158 142H216M167 149H217M419 135H488M452 129H476','#dbaa62',3.2)+
   p('M228 197H414L497 255H143Z','#fad494')+
   p('M301 192H339L364 256H278Z','#b84c3f',earth,1.6)+
   roof(320,163,.61)+
   r(302,178,36,31,1,deep)+l('M302 177H338V205M302 177V205',gold,2.8)+
   p('M306 206H334L346 223H294Z',shade('ivory'),earth,1.9)+
   l('M304 211H336M299 217H340','#9c6847',1.6)+pair(order)
 }
 function scroll(){
  // Picture as a visual proxy for the message. No pseudo-script or historical seal.
  const cloth=brocade('scarf','#8e252a','#e79855')
  const desk=boards()+r(0,46,640,274,0,cloth)+
   l('M0 51H640M0 312H640',gold,6)+l('M0 61H640M0 303H640','#c86a48',2)+
   boss(52,79,1.3)+boss(588,79,1.3)+boss(52,281,1.3)+boss(588,281,1.3)
  const picture=r(99,67,442,228,0,shade('ricePaper'),earth,3.5)+
   fillet(99,73,442,17)+fillet(99,271,442,17)+r(119,98,402,165,0,'none',chest,2)+
   r(125,103,390,155,1,'none',gold,1.8)+ceremonyPicture()
  const times=[[0,44],[12,44],[51,150],[81,212],[100,209]]
  const opening=track(r(-1,-146,2,292,0,'white'),times.map(([t,d])=>[t,320,180,0,d,1]))
  // A mask allows an animated group here. Nested groups are invalid in a clipPath.
  defs.set('letter','<mask id="'+root('letter')+'" maskUnits="userSpaceOnUse" x="0" y="0" width="640" height="360">'+opening+'</mask>')
  const paper='<g mask="'+paint('letter')+'">'+picture+'</g>'
  const shadeBelow=track(shadow(0,0,1,14,.38),times.map(([t,d])=>[t,320,328,0,d+20,1]))
  const pull=track(stamp('roller',roller),times.map(([t,d])=>[t,320+d,180]))
  return desk+shadeBelow+paper+pair(pull)
 }
 function solarYard(){
  const ridge=p('M0 148Q35 99 73 112L107 92L136 112L193 73L205 84Q241 62 257 89L289 79Q303 92 317 94L338 104Q352 70 383 80L424 61L457 104L491 91Q520 100 534 121L580 104Q619 112 640 98V204H0Z',shade('far'))+
   p('M147 124L193 73L187 96L198 91L167 119M406 87L424 61L421 82L429 78L419 93','#bce0bd')
  const rail=stamp('rail',()=>r(0,211,640,45,0,shade('stone'),earth,2)+r(-2,189,644,20,3,shade('glazed'),deep,2.5)+
   r(-2,203,644,7,2,shade('ivory'),earth,2)+rep(6,i=>stamp('stonePost',()=>
    r(-14,175,28,77,3,shade('ivory'),deep,2)+e(0,174,16,15,shade('glazed'),deep,2.4)+
    p('M-20 175H20L16 184H-16Z',shade('ivory'),deep,2)+l('M-7 193V239',cream,2.4),47+i*109,0)))
  return r(0,0,640,360,0,shade('sky'))+cloud(15,34,.65)+cloud(267,58,.37)+
   cloud(630,51,.65)+ridge+roof(0,149,.69)+roof(640,149,.69)+
   r(0,237,640,123,0,shade('ivory'))+rail+
   l('M0 259H640M0 319H640M144 256L0 347M494 256L640 347','#b08a6f',2)+
   l('M0 255H640M0 315H640M137 256L0 341M501 256L640 341',cream,3)+
   shadow(320,322,220,26,.31)
 }
 function cradle(){
  const stand=stamp('stand',()=>p('M155 238L192 248Q204 283 179 307L187 322H125L138 305Q172 285 155 238Z',shade('patina','h'),ink,3.5)+
   stripe(125,314,61,8)+boss(161,300,.75)+highlight('M172 278L171 284',2))
  const rim=rep(40,i=>{const h=Math.PI*i/20
   const x=Math.sin(h),y=Math.cos(h)
   return 'M'+f(320+x*213)+' '+f(183+y*103)+'L'+f(320+x*(i%5?224:231))+' '+f(183+y*(i%5?109:112))
  })
  return pair(stand)+
   e(320,308,98,26,shade('patina','h'),deep,2.5)+e(320,302,90,23,shade('brass','h'),earth,2)+
   p('M79 183C86 260 188 320 320 320C449 320 552 265 561 183Z',shade('patina','h'),deep,3.5)+
   e(320,192,241,117,shade('patina','h'),ink,3.4)+
   e(320,183,241,117,shade('brass','h'),ink,3)+
   e(320,183,233,113,'none',pale,2.5)+
   e(320,183,229,111,shade('patina','h'),deep,2)+
   l(rim,cream,3.2)+
   e(320,183,211,103,shade('gold'),ink,2.8)+e(320,183,207,99,shade('bowl'),earth,2.6)+
   p('M114 183A206 98 0 0 1 526 183Q506 98 320 96Q135 97 114 183Z','#612e243d')+
   l('M160 130Q214 97 292 97M362 96Q430 102 469 123','#ffe7a5aa',2)+
   l('M104 244Q118 257 154 269M173 275Q192 284 218 288M352 301Q456 294 504 260','#ffe5a9',3)
 }
 // A schematic equinox section. Project a family of great circles through the
 // pole. Every tip lies on the middle seasonal curve, opposite the moving sun.
 const rad=Math.PI/180
 function point(hour,t){
  const a=hour*rad,b=t*rad
  return [f(320-207*Math.sin(a)*Math.sin(b)),f(183+99*(.866*Math.cos(a)*Math.sin(b)-.5*Math.cos(b)))]
 }
 function curves(){
  const path=(n,coord)=>'M'+rep(n,i=>coord(i).join(' ')+(i===(n-1)?'':'L'))
  const hours=rep(9,j=>path(10,i=>point(15*(j-4),i*12)))
  const dates=rep(5,j=>path(15,i=>point(-70+i*10,90+(j-2)*13)))
  const guide=path(15,i=>point(-70+i*10,90))
  return crop('dial',e(320,183,206,98,'white'),l(hours,'#8d4a31',2.45)+l(dates,'#cb7542',1.76)+
    l(guide,'#8f4b2d',2.1))
 }
 function daylight(){
  const rays=rep(12,i=>g(0,0,l('M0-32V-41','#fff4b3',5.4),1,30*i))
  return dot(0,0,52,'#fff2a033')+rays+dot(0,0,27,shade('sun','c'),'#fff2ac',3.3)+
   p('M-21-1Q-16-20-3-20Q-15-11-21-1','#fffef0')
 }
 function overcast(){
  return p('M-69 30C-107 30-110-3-89-11Q-79-17-67-14C-63-40-45-42-32-34C-14-62 33-53 40-16Q56-26 73-8C105-11 110 30 72 30Z',shade('cloudShade'),deep,2.3)+
   p('M-95 9Q-103-16-65-12Q-60-34-43-33Q-25-32-22-17C-20 7-52 1-39-9Q-36 1-26-6C-32-13-52-7-46 8Q-37 21-22 16C-4 10-11-25-28-31C-7-53 23-44 36-14C16-14 16-1 22 5C27-9 41-12 47-8Q62 0 40 8Q66 14 61-2Q80-9 91 10C84-2 61-5 58 8C47 25 6 7-1 15Q-17 25-38 17C-55 13-70-2-95 9Z','#fffce1')+
   l('M-76 38H-47M-32 40H25M39 35H84','#ecf4db',3.6)
 }
 function solar(cloudy){
  const times=cloudy?[[0,45],[100,45]]:[[0,-45],[8,-45],...Array.from({length:11},(_,i)=>[15+i*7,-37.5+i*7.5]),[92,45],[100,45]]
  const sun=track(daylight(),times.map(([t,h])=>[t,f(320+333*Math.sin(h*rad)),f(183-138*Math.cos(h*rad))]),true)
  const shadeOfSky=cloudy?cross(r(0,0,640,360,0,'#224665'),[[0,0],[52,0],[69,.22],[88,.3],[100,.3]]):''
  const mist=cloudy?track(overcast(),[[0,109,56],[9,109,56],[77,550,86],[100,537,85]]):''
  // Small interlocking bands trace the projected curve even at solar noon.
  const color='#242338'
  const cast=rep(6,j=>{
   const length=15,width=f(21-2.1*j)
   const move=times.map(([t,h])=>{
    const [x,y]=point(h,length*j),[u,v]=point(h,length*(j+1))
    return [t,x,y,f(Math.atan2(v-y,u-x)/rad),f(Math.hypot(u-x,v-y)/30),1]
   })
   return track(r(-2,-width/2,35,width,4,color),move,true)
  })+track(dot(0,0,5.3,color),times.map(([t,h])=>[t,...point(h,90)]),true)
  const trail=cloudy?cross(cast,[[0,.97],[53,.97],[64,.24],[73,.03],[100,.03]]):cast
  const edge=cloudy?cross(l('M320 134Q184 175 174 244','#514161',23),[[0,0],[51,0],[64,.95],[79,.18],[100,.18]]):''
  const brass=shade('brass','h')
  const needle=e(320,133,27,12,brass,ink,2.5)+
   e(320,133,18,8,brass,deep,1.9)+
   p('M304 133Q318 118 336 133L320 183Z',brass,ink,3)+
   p('M307 133L318 130L320 172Z','#ffeda0')+
   p('M319 130L334 133L320 178Z','#ba3b1f')+l('M322 136V170','#ec7144',1.7)
  return solarYard()+sun+cradle()+curves()+fade(.26,edge)+trail+needle+shadeOfSky+mist
 }
 const sunClock=()=>solar(false),cloudCover=()=>solar(true)
 function clockRoom(water=false){
  // A plain background supports three close views of the same teaching model.
  const panel=pattern('slats',68,360,r(0,0,68,360,0,shade(water?'night':'wood'))+
    l('M2 0V360M8 0V360','#1b1d3190',2.2)+
    l('M11 0V360M48 24Q39 86 47 114T49 294M26 143Q19 199 33 251',water?'#bde2b235':'#f6bd654a',2))
  const middle=water?mountains()+r(266,0,374,280,0,panel)+
   roof(68,174,1.05)+r(0,239,288,41,0,shade('tile'))+
    g(50,0,column(209,273,31)):r(0,0,640,360,0,panel)+
   r(34,12,572,258,3,shade('night'),ink,4)+r(45,20,550,241,3,'none','#94955e',2)+
   fade(.15,r(46,21,548,238,1,brocade('engraving','#143746','#78ac89')))
  return middle+boards(278)+pair(column(15,287,24))+
   r(-2,270,644,15,1,shade('plumwood','h'),ink,2.4)+l('M0 271H640',pale,2)+
   fillet(-2,0,644,14)+g(0,341,fillet(-2,0,644,20))
 }
 function ball(big=false){
  const key=big?'steel':'copper'
  return stamp(key+'Marble',()=>dot(0,0,20,shade(key,'c'),big?ink:earth,1.8)+
   e(-6,-8,7.1,4.4,'#fffcde',null,0,-32)+
   l('M-16 3Q-14 12-6 14M0 15Q5 15 11 9',big?'#85abd2':'#ffab5b',1.45)+
   dot(5,-11,2,cream)+e(15,1,1.2,3.3,big?'#b4d4ec':'#ffda74'))
 }
 function inlet(){
  // Cutaway through a supply vessel and an outlet above the receiving jar.
  const stand=shadow(157,306,126,14)+
   rep(2,i=>stamp('post',()=>r(-17,185,34,123,3,shade('plumwood','h'),ink,2.8)+stripe(-15,293,30,9)+
   l('M-8 220V280',gold,2.4),57+i*195,0))+
   r(45,248,213,18,1,shade('timber'),earth,3)+r(23,166,261,38,3,shade('plumwood','h'),earth,3)+
   fillet(27,179,253,16)+stripe(20,163,268,8)
  const jar=p('M43 54Q8 116 67 164L239 164Q292 130 262 54Z',shade('patina','h'),deep,3)+
   e(152,50,119,23,shade('brass','h'),ink,3)+e(152,48,107,14,shade('bronze'),deep,2)+
   e(152,48,99,10,shade('night'),deep,1.8)+highlight('M78 44Q108 39 165 41M193 42H221',2.1)+
   r(48,153,212,11,3,shade('brass','h'),ink,2.5)
  const hole='M52 70Q146 81 250 70Q266 108 237 146H71Q46 121 52 70Z'
  const waterline=p(hole,shade('night'),gold,3)+crop('feed',p(hole,'white'),
   track(r(27,0,249,120,0,shade('pool'))+
   e(151,0,113,6,shade('ripple'),deep,1.7)+highlight('M57 0Q84-5 124-1M159 1H204',2.6),
    [[0,0,78],[7,0,78],[79,0,135],[100,0,135]],true))+
    l('M76 95Q74 112 85 126M93 131L96 135','#fff1b7aa',3.4)
  const channel=p('M224 123L369 142Q381 143 380 157L380 166H349V158L223 144Z',shade('bronze'),ink,3)+
   l('M227 132L353 149',pale,3)+p('M216 120L242 124L237 150L211 145Z',shade('brass','d'),earth,2)+
   stripe(345,161,39,8)
  return stand+jar+waterline+channel
 }
 function floatRod(withStem=true){
  const stem=r(-9,-153,18,154,4,shade('column','h'),ink,2.7)+
   r(-12,-153,24,10,2,shade('brass','h'),earth,2)+highlight('M-5-137V-25',2.1)+
   l(rep(9,i=>'M8 '+(-128+i*12)+'h'+(i%3?-6:-13)),cream,2.2)
  return (withStem?stem:'')+r(-17,-16,34,12,2,shade('pot','h'),ink,2)+
   p('M-46-4H46V6Q43 22 0 23Q-43 22-46 6Z',shade('brass','h'),ink,2.6)+
   e(0,-4,46,11,shade('dusk'),earth,2.4)+e(0,-6,23,7,shade('timber','h'),ink,2)+
   l('M-35-2Q-6 6 22 1',cream,2.5)+
   stripe(-17,-20,34,9)
 }
 function receivingJar(){
  const b=shadow(451,318,144,13)+
   r(318,151,265,169,18,shade('patina','h'),ink,3)+
   l('M323 166V299M579 166V298','#8db7a3',2)+
   r(309,303,283,17,4,shade('brass','h'),deep,2.8)+r(316,293,270,8,1,shade('gold'),earth,2.3)+
   r(335,154,230,138,6,shade('tile'),gold,2.8)+
   e(451,149,142,22,shade('brass','h'),ink,3)+e(451,149,129,13,shade('night'),deep,1.9)+
   l('M335 148Q358 138 424 139',cream,2.2)
  const t=[[0,267],[22,267],[82,187],[100,187]]
  const mouth=track(r(329,0,243,149,0,shade('pool'))+
   e(447,0,124,6,shade('ripple'),deep,1.7)+
   highlight('M349 0Q381-6 406-1M527 0H563M402 21H422M491 32H519',2.5)+
   fade(.6,l('M370 20H389M422 34H460M398 59H420M547 15H564M479 69H490M374 41H403',cream,2.5)),
   t.map(([k,y])=>[k,0,y]),true)
  const shell=b+crop('inside',r(336,150,228,143,2,'white'),mouth)
  const rod=track(floatRod(),t.map(([k,y])=>[k,475,y]),true)
  const surface=track(l('M426 5Q465 18 525 6L547 8','#87e6ce',8)+highlight('M426 4Q476 15 524 4',3.2),t.map(([k,y])=>[k,0,y]),true)
  const splash=track(pulse(p('M-27 1Q-20-7-13-1Q-28-24-8-8Q-4-20 7-6Q19-22 14-3Q36-9 21 0Z',shade('ripple'))+
   l('M-19-13L-21-15M17-18L21-23M26-11L29-12',cream,3.2),17,84),t.map(([k,y])=>[k,369,y]),true)
  const stream=track(r(-10,0,20,100,9,shade('ripple','h'),'#296580',1)+highlight('M-4 8V91',2.7),[
   [0,365,164,0,1,.025,0],[7,365,164,0,1,.025,0],[10,365,164,0,1,.16,1],
   [16,365,164,0,1,.55,1],[22,365,164,0,1,1.05,1],[79,365,164,0,1,.3,1],
   [82,365,181,0,1,.07,.8],[83,365,187,0,1,.01,0],[100,365,187,0,1,.01,0]
  ],true)
  const meniscus=rep(5,i=>l('M567 '+(184+i*22)+'h'+(i%2?7:12),cream,2.6))
  return shell+meniscus+rod+surface+stream+splash
 }
 function waterClock(){
  const signal=r(527,22,75,63,8,shade('patina','h'),ink,2.4)+
    r(539,27,53,51,17,shade('night'),gold,1.9)+g(566,52,ball(),.8)+
    band('M462 29H521L547 74H583',11,'#ce8934',ink,2.4)+
    l('M464 26H522L548 71H583',pale,2.7)+chain(531,46)+
    pulse(l('M454 45L440 51M453 35L434 35M456 25L445 20','#ffe898',4),79,99)
  return clockRoom(true)+signal+receivingJar()+inlet()
 }
 function gate(){
  const pivot=[119,78]
  const rod=r(-11,0,22,217,3,shade('column','h'),ink,2.8)+r(-14,-1,28,11,2,shade('brass','h'),earth,2)+
   l('M-6 15V201',pale,2)+l(rep(10,i=>'M10 '+(22+17*i)+'h'+(i%2?-16:-9)),cream,3.2)
  const shaft=r(27,236,106,97,7,shade('patina','h'),ink,2.8)+r(37,243,86,82,4,shade('night'),gold,1.8)+
    e(80,239,56,10,shade('brass','h'),ink,2)+e(80,239,44,6,shade('night'),deep,1.5)
  const lift=track(rod+g(0,217,r(-38,0,86,84,0,shade('pool'))+
   e(5,0,43,4,shade('ripple'),deep,1.8)+g(0,0,floatRod(false),.67)+
   l('M-28 7Q1 11 31 6M-31 24H-19M16 40H35',cream,2.4)),
   [[0,75,63],[3,75,63],[20,75,43],[100,75,43]])
  const post=shaft+crop('rodLift',p('M36 25H124V326H36Z','white'),lift)
  const lever=band('M-60-24H-12L18 34H75',13,'#d89633',ink,2.5)+
    l('M-59-27H-11L20 31H75',pale,3.1)
  return post+g(...pivot,track(lever,[[0],[3],[20,0,0,23],[100,0,0,23]]))+chain(...pivot,1.22)+
    pulse(l('M74 46L57 35M59 52L44 50','#fff5bd',4),2,21)
 }
 function slide(x,y,z=1,angle=0){
  return g(x,y,r(-16,0,265,23,3,shade('bronze'),ink,2.8)+
    l('M-16 1H249',pale,3.5)+l('M-11 12H246','#98b69a',2.3)+
    rep(5,i=>chain(9+i*57,13,.53)),z,angle)
 }
 function rocker(){
  // The copper sphere tips the long arm down on the left. Its cam follower
  // retracts the pin through the ramp, so the blue iron sphere can pass.
  const tilt=[[0],[44],[50,0,0,-8],[59,0,0,-22],[100,0,0,-22]]
  const arm=r(-281,-10,299,20,5,shade('lacquer'),ink,3)+
   l('M-269-5H5',gold,3)+l('M-270 5H-12',wine,3)
  const ladle=p('M-334-48Q-311-8-283-16Q-252-10-238-47L-229-43Q-235-3-260 4Q-279 14-305 3Q-333-8-344-42Z',shade('brass','h'),ink,2.9)+
   l('M-335-40Q-319-3-285-7Q-254-6-239-31',pale,3.4)
  const part=g(505,220,track(arm+ladle,tilt,true))
  const bracket=r(484,218,43,83,4,shade('timber','h'),ink,3)+stripe(476,298,58,11)+
    l('M491 241V285',gold,3.1)
  const stopper=r(-10,-71,20,71,4,shade('timber','h'),earth,2.6)+
    r(-12,-74,24,12,3,shade('brass','h'),ink,2.6)+chain(0,0,.86)
  const follow=track(stopper,tilt.map(([t,,,a=0])=>[t,388,f(201-117*Math.tan(a*rad))]),true)
  return bracket+part+chain(505,220,1.48)+follow+
    pulse(l('M198 165L177 157M237 159L247 144M247 174L268 167','#fff7bb',4),43,57)
 }
 function channel(){
  return r(514,191,98,124,3,shade('night'),ink,3)+
   r(500,194,17,119,2,shade('timber','h'),ink,2)+r(606,149,18,168,2,shade('timber','h'),ink,2)+
   stripe(602,145,25,10)+stripe(501,311,123,9)+l('M610 167V294',gold,2.2)
 }
 function bead(){
  const small=track(g(0,0,ball(),1.22),[
   [0,164,79],[3,164,79],[12,164,86],[20,169,100],[27,184,107],
   [32,203,116],[37,215,135],[44,222,179],[50,219,219],[59,220,288],[100,220,288]
  ],true)
  const large=track(g(0,0,ball(true),2.09),[
   [0,336,114],[59,336,114],[68,356,118.4],[77,413,131],[85,495,149],
   [89,538,165],[93,561,184],[97,562,210],[100,562,243]
  ],true)
  const ramp=slide(278,147,1,12.4)
  const tube=r(514,294,102,16,3,shade('brass','h'),ink,2.8)+
    stripe(506,278,114,16)+l('M521 205V267M601 205V267','#97b4a4',2.7)
  return clockRoom()+channel()+ramp+rocker()+stripe(367,178,43,11)+gate()+small+large+tube+
    pulse(l('M369 103L377 89M390 106L408 96M401 115L422 114',pale,4.3),60,78)
 }
 function striker(){
  // Carved teaching figure. A pivot in the shoulder supports the striking arm.
  const body=p('M258 139Q294 119 324 143L336 230H244Z',shade('jade','h'),ink,3.1)+
   p('M256 155Q275 167 272 224L251 224Z','#19646b')+
   p('M301 182L321 138L331 143L309 192Z',shade('silk'),earth,1.8)+
   l('M253 217L263 158M278 128L306 169','#bbda9e',3.3)+
   r(244,208,92,11,3,shade('pot','h'),ink,3)+
   stripe(241,218,98,12)+r(261,229,58,75,2,shade('timber','h'),ink,3)+stripe(257,289,66,10)+
   r(241,298,102,20,2,shade('plumwood','h'),ink,3)+stripe(234,310,116,9)
  const head=p('M263 67Q290 47 324 71Q344 80 344 101L350 108Q351 115 343 114Q342 142 302 141C275 139 256 125 252 104Z',shade('dusk','d'),ink,3)+
   p('M267 87Q292 77 322 83L328 87Q296 80 267 92Z','#ffe2a1')+
   p('M265 86L286 85L274 109L279 128Q268 131 256 116Q239 87 252 75Z','#653926',earth,2)+
   e(279,110,11,13,shade('pot','h'),earth,2.4,-24)+e(282,111,5,7,gold,earth,2,-23)+
   l('M312 95Q319 89 327 94',ink,3.1)+e(321,103,5.1,6.4,ink)+dot(323,101,1.65,cream)+
   l('M321 122Q329 129 338 119',wine,2.6)+
   l('M298 109L302 114M303 108L308 114M323 135L307 134M310 131L302 129','#b05235',2)+
   e(278,47,21,14,shade('hat','h'),ink,2.6)+r(260,50,43,12,5,gold,earth,2.4)+
   p('M246 83Q238 47 281 51Q315 37 338 74L335 87L264 98L248 92Z',shade('hat','h'),ink,3)+
   l('M252 75Q260 55 278 57M282 65Q284 55 296 54','#736a63',2.3)+
   p('M246 77Q282 67 337 70L342 85Q308 77 252 98Z',shade('red','h'),wine,2.5)+
   l('M248 79Q287 70 337 72M255 95Q284 83 334 83',pale,2.2)+boss(304,77,.76)
  return shadow(296,321,80,10)+body+r(269,115,43,21,4,shade('timber','h'),earth,2)+g(-4,-11,head)
 }
 function strikingArm(){
  const tool=g(108,75,
   r(-48,-6,54,12,3,shade('dusk'),ink,2.3)+r(-22,-13,45,26,5,shade('timber'),ink,2.8)+
   r(-21,-14,8,28,2,shade('gold'),earth,2)+r(12,-14,8,28,2,shade('gold'),earth,2)+
   highlight('M-10-7H8',2),1,39)
  const hand=g(70,43,dot(0,0,15,shade('dusk','c'),earth,2.8)+l('M1-13Q12-6 9 7M-5-13Q4-6 3 4','#b95531',2.2),1,-6)
  const sleeve=g(0,0,p('M-13 16Q-20-6-3-22L63-24Q75-9 63 24Z',shade('jade'),ink,3.4)+
   p('M-4 10H66L62 22Z','#145a5d')+
   l('M47-21Q57-1 47 18M55-23Q65-1 55 19',gold,3.2)+
   l('M13-14H43','#cbe995',2.5),'1 .85',31)
  return tool+hand+sleeve
 }
 function gongMetal(){
  const crowns=rep(7,i=>stamp('crown',()=>p('M0 13Q-14 2 0-14Q14 1 0 13Z',shade('gold'),earth,1.7),-45+15*i,-54,.85))
  const face=stamp('lug',()=>rep(3,i=>rep(3,j=>dot(i*11,j*11,4,shade('brass','d'),deep,1.4))))
  const base=p('M-59-60Q-57-81 0-82Q57-81 59-60Q61 20 76 60Q0 80-76 60Q-61 20-59-60Z',shade('patina','h'),ink,3.5)+
   crowns+stripe(-60,-47,120,8)+g(-48,-30,face)+g(26,-30,face)+
   p('M-72 40Q0 52 72 40L76 58Q0 74-76 58Z',shade('brass','h'),ink,2.5)+
   l('M-68 46Q2 58 68 46',pale,2.7)+e(0,61,76,9,shade('night'),ink,3.1)+
   e(0,63,61,5,'none',gold,1.5)+boss(0,4,2.05)+dot(0,4,9,shade('brass','h'),earth,2)+
   l('M-60 28Q-48 24-43 3M43 23L49 5','#7cb49c',2.6)+
   p('M-26-77Q-22-100-9-95L-2-90L7-96Q23-99 26-77L13-80Q6-92 0-79Q-7-90-15-80Z',shade('brass','h'),earth,2.2)
  return g(0,116,base)+dot(0,13,13,'none',gold,5)
 }
 function bell(){
  const chute=r(55,21,104,83,2,shade('night'),ink,3)+pair(r(44,17,18,86,4,shade('timber','h'),ink,2.6),214)+
   stripe(41,98,132,12)+l('M69 52V90M144 52V90','#92bdad',2.4)
  const support=r(212,240,39,83,3,shade('timber','h'),ink,3)+stripe(205,315,54,9)
  const hammerMount=r(443,11,140,20,3,shade('timber'),ink,3)+
   stripe(436,19,154,8)+r(504,20,18,35,4,shade('brass','h'),ink,2)
  const bar=r(-117,-10,272,20,5,shade('lacquer'),ink,3)+l('M-111-5H147',gold,3.3)+
   p('M-188-52Q-173-10-126-17Q-82-12-66-53L-55-48Q-57 0-113 5Q-182 14-198-47Z',shade('brass','h'),ink,3.1)+
   l('M-190-47Q-170-2-123-9Q-86-3-66-33',pale,3.3)
  const link=r(-7,-34,14,34,2,shade('timber','h'),ink,2.8)+stripe(-13,-37,26,9)+chain(0,0,.96)
  const rise=[[0,0],[32,0],[40,-6],[52,-16.4],[67,-5],[82,-8.8],[94,-7],[100,-7]]
  const bearing=g(232,255,track(bar,rise.map(([t,a])=>[t,0,0,a])))+chain(232,255,1.41)
  const pin=track(link,rise.map(([t,a])=>[t,346,f(234+114*Math.tan(a*rad))]))
  const arm=g(294,144,track(strikingArm(),rise.map(([t,a])=>[t,0,0,f(29*a/16.4)])))+chain(294,144,1.43)
  const sphere=track(g(0,0,ball(true),2.1),[
   [0,107,67],[5,107,67],[14,107,81],[22,107,111],[27,107,148],[32,107,196],
   ...rise.slice(2).map(([t,a])=>[t,f(107+47*Math.sin(a*rad)),f(196-125*Math.sin(a*rad))])
  ],true)
  const impact=pulse(l('M62 165L49 152M161 168L178 149M169 189L190 186',pale,4.3),30,46)
  const ring=g(513,37,track(gongMetal(),[[0],[52],[60,0,0,-4],[69,0,0,1.6],[75,0,0,-1],[82,0,0,.5],[94],[100]]))
  const notes=l('M586 130Q600 140 591 161M595 112Q618 142 605 178M434 96L416 81M427 117L399 109M439 79L430 62','#ffdc62',5)
  const waves=cross(notes,[[0,0],[52,0],[59,1],[66,.3],[74,1],[83,.47],[95,.93],[100,.95]])+
    pulse(gleam(440,151,1.4),51,66)
  return clockRoom()+chute+striker()+support+bearing+pin+arm+hammerMount+ring+sphere+impact+waves
 }
 function bambooBrush(){
  const grip=r(-8,-178,16,127,5,shade('timber','h'),earth,2)+
   l('M-4-159V-80',pale,1.9)+r(-9,-179,18,11,3,jade,ink)+l('M-8-174H8',gold,2.2)+
   p('M-3-180Q-9-200-1-201Q9-203 3-180','none',ink,3)
  return grip+r(-10,-65,20,16,2,shade('hat','h'),ink)+
   l('M-9-61H9M-9-53H9',gold,2.2)+
   p('M-9-49Q-18-18 0 0Q16-21 9-49Z',cream,earth,2.3)+
   p('M-10-33Q-4-26-2-35Q2-25 10-35Q10-15 0-1Q-11-13-10-33',shade('hat'),ink,1.7)+
   l('M-7-29L-5-17','#819395',2)
 }
 function floweringBranch(){
  const blossom=(x,y,z,a=0)=>stamp('blossom',()=>rep(5,i=>g(0,0,p('M0 0C-25-11-18-31-6-28Q0-23 6-28C18-31 25-11 0 0',shade('pink'),wine,1.8),1,72*i))+
   rep(6,i=>g(0,0,l('M0 0L0-11',pale,2.3)+e(0,-10,2.3,2.3,cream),1,60*i))+e(0,0,6,6,shade('gold'),earth,1.2),x,y,z,a)
  const leaf=(x,y,a)=>g(x,y,p('M0 0Q-19-18 0-39Q10-15 0 0Z',shade('herb'),deep,1.1)+l('M0 0V-25',cream,1.4),.87,a)
  return p('M20 190Q36 145 73 128L99 117L112 101L132 95L151 63L139 96L173 87L139 102L111 109L93 128L74 135Q62 138 59 147L100 151L139 129L118 151L144 153L116 159L95 157L53 155Q35 163 20 202Z','#5c4133')+
   l('M68 130L61 98L81 68M60 96L41 86M64 128L57 111L39 105M98 154L112 179',deep,3.3)+
   leaf(78,129,-7)+leaf(94,150,53)+leaf(71,94,17)+leaf(131,96,-15)+leaf(119,157,132)+
   blossom(84,65,.52,14)+blossom(47,95,.47)+blossom(72,119,.84)+blossom(144,76,.76,-13)+blossom(125,115,.48)+blossom(149,151,.69)
 }
 function writingDesk(){
  const cloth=brocade('cover','#166561','#b5d8ac')
  const paper=p('M72 33Q309 22 576 35L580 317Q334 305 67 322Z',shade('ricePaper'),earth,3)+
    p('M70 41Q323 32 566 42L567 309Q312 296 78 312Z','#fff8df',chest,2)+
    p('M579 317L567 309L565 41L576 35Z',shade('silk'),earth,1.5)+
    l('M88 51Q309 42 556 52M88 299Q263 286 555 299','#e4b76c',1.8)+
    l('M67 322Q324 312 581 322M60 327Q290 320 569 328',pale,2.5)
  const cord=rep(5,j=>stamp('binding',()=>dot(79,0,5,'#753a28')+band('M79 0H47',3.5,pale,earth,1.4),0,59+j*59))
  const tie=band('M50 44V306',4,pale,earth,1.7)+cord
  const brush=g(611,291,bambooBrush(),1.32,-3)
  return boards()+shadow(319,322,279,24,.42)+
   r(41,23,550,308,3,cloth,ink,3.2)+r(46,30,538,297,1,'none',gold,2.4)+
   paper+tie+g(-78,-16,floweringBranch(),.92,-26)+
   g(582,160,p('M-11-21Q-15-29-4-31L49-31Q65-31 61-19L58 23Q58 36 48 36H0Q-12 36-12 22Z',shade('glazed'),deep,2.4)+
    boss(1,-12,.48)+boss(49,19,.48)+l('M0 2H51',jade,2.7),1,5)+
   fade(.18,g(617,296,bambooBrush(),1.32,-3))+brush
 }
 function hangul(){
  // Contemporary teaching example only. The strokes spell one real syllable
  // without a typeface dependency. No copy of a historical text or page.
  const raised=(shape,inked)=>g(0,4,fade(.27,shape(earth)))+shape(inked)
  const h=raised(c=>l('M-26-62H26M-54-31H54',c,18)+e(0,23,36,27,'none',c,18),'#bb342b')
  const a=raised(c=>l('M0-70V63M0-4H46',c,20),'#087568')
  const steps=[[0,435,216,1,1],[12,435,216,1,1],[35,432,261,1,.68],
    [55,394,269,1,.46],[73,280,269,1.15,.47],[83,251,268,1.24,.63],[91,254,268,1.23,.63],[100,254,268,1.23,.63]]
  const n=raised(c=>track(l('M4 0H100',c,20),steps.map(([t,,,x])=>[t,0,0,0,x,1]))+
    track(l('M0 0V-83',c,20),steps.map(([t,,,,y])=>[t,0,0,0,1,y]))+dot(0,0,10,c),'#253451')
  const glint=(x,y,z)=>g(x,y,p('M0-17Q1-1 13 0Q1 1 0 17Q-3 2-13 0Q-3-3 0-17',gold,'#cf672e',1.5),z)
  const first=track(h,[[0,171,177],[9,171,177],[42,275,137],[51,271,139],[100,271,139]])
  const vowel=track(a,[[0,306,176],[9,306,176],[40,382,141],[53,366,141],[100,366,141]])
  const end=track(n,steps.map(([t,x,y])=>[t,x,y]))
  return writingDesk()+first+vowel+end+
   pulse(glint(187,91,1.1)+glint(460,134,.74),43,66)+
   pulse(glint(423,249,1.24)+glint(213,265,.79),78,99)
 }
 const content=({incense,scroll,sunClock,shadow:cloudCover,waterClock,bead,bell,hangul})[id]?.()||''
 const animation=rules.length?'<style>@media (prefers-reduced-motion:no-preference){'+rules.join('')+'}</style>':''
 return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360" id="'+root('plate')+'" aria-hidden="true" focusable="false" overflow="hidden" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><defs>'+[...defs.values()].join('')+'</defs>'+animation+content+'</svg>'
}
