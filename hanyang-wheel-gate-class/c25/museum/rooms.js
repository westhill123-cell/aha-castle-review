// The room layouts and objects are imagined for the picture book, not a 1434 inventory.
// The seated view follows one ritual (Sejong 15, fifth month, day 1, third record).
// The green and red robes identify the game roles, not a historical dress code.
// Shared SVG helpers and palette adapted from the project's treats and human plates.
const scenes=['seat','screen','book','brush','ink','bedding','cushion','meal']
const ink='#332937',deep='#1c3341',jade='#13655e'
const cream='#fff3cf',pale='#fbd692',gold='#ecac46',wine='#792032'
const earth='#673726',chest='#8f552d',line='#7e432e'
const palettes={
  lacquer:['#d05032','#a92f22','#791827','#501524'],
  sage:['#209684','#15746d','#0c4b51'],
  silk:['#feeea1','#efbd58','#d79641'],
  ricePaper:['#fff8dc','#ffefc2','#ebc689'],
  stone:['#fff6d6','#fce2ab','#dca569'],
  ivory:['#fdf8e6','#eee3c5','#b99f83'],
  iron:['#152237','#4e6973','#638795','#304457','#1b2135'],
  pot:['#672f24','#ae5434','#e89b55','#bf653c','#6c2f20'],
  glazed:['#fffadf','#cee5c8','#87bcad','#549587','#29635e'],
  rim:['#103f47','#31756e','#87c2af','#4d9486','#134b50'],
  steam:['#fffad8','#ecffff','#ccf6ef'],
  cake:['#ffffef','#fff9de','#ffeac1','#ebbd89'],
  green:['#d8ed8e','#aacf72','#76b35b','#499454','#317149'],
  pink:['#fff1d4','#ffb897','#e76d5b','#ba3d41'],
  herb:['#235842','#3c874c','#6baf5b','#add56e'],
  timber:['#773821','#b65e2c','#edaf59','#df9244','#9f4d25','#6f3323'],
  maple:['#ffd986','#e6ab5d','#d0924d','#bb7338'],
  plum:['#9f4155','#7c2648','#4c2038'],
 sky:['#62bdd4','#a4ddde','#f2ecbd','#ffe5ab'],
 far:['#67ada2','#b5d0a8'],near:['#297c79','#6da581'],
 tile:['#498386','#315863','#1c384e'],
 gold:['#fff0a2','#edac4a','#b86c29'],floor:['#e9b675','#f4cd8d','#eeac67'],
 column:['#812236','#c34a31','#df633d','#9e3023','#712027'],
 skin:['#fff3c8','#ffdaa9','#f8bc88','#df8d61'],ear:['#ffdfad','#f19066'],
 blush:['#ef785f','#fa977e','#ffc397'],hair:['#342734','#4d3841','#241e2b'],hat:['#49506a','#2b2c44','#1e1c31'],
 eye:['#241c2a','#2a1c25','#905132'],
 jade:['#85d7bc','#35ac95','#187768','#12504f'],
 red:['#ff9062','#ec5541','#bf3032','#821f31'],
 china:['#708f80','#a4c4a9','#fff2ce','#b8d2b2','#588b84'],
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

export function rooms(id,on=false,uid='rooms'){
 if(typeof id!=='string'||!scenes.includes(id))return ''
 // Prefix CSS animation names and all local paint references per scene, state and caller.
 const safe=Array.from(String(uid),c=>/[a-z0-9-]/i.test(c)?c:'_'+c.codePointAt(0).toString(16)+'_').join('')
 const prefix='rm'+scenes.indexOf(id)+(+!!on)+'_'+safe+'_',names=new Map()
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
 const paired=(key,body)=>pair(stamp(key,()=>body))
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
 function beam(){
  const bracket=stamp('bracket',()=>p('M-51 3H51L42 19H31L21 36H-21L-31 19H-42Z',shade('red'),ink,2.5)+
   r(-45,11,90,8,2,jade,deep)+r(-33,20,66,7,2,pale,earth)+r(-26,28,52,7,2,jade,ink)+boss(0,14,.96),0,10)
  return r(0,0,640,30,0,shade('sage'))+r(0,22,640,10,1,shade('lacquer'),ink)+
   fillet(-2,3,644)+g(28,0,bracket)+g(612,0,bracket)
 }
 function wall(y=218,dark=false){
  const name=dark?'night':'day'
  const lattice=pattern(name+'Lattice',24,30,
   r(0,0,24,30,0,dark?'#344a59':shade('ricePaper'))+
   l('M0 0H24M0 15H24M0 30H24M6 0V30M18 0V30',dark?'#221e30':'#a65831',dark?3:2.1)+
   l('M6 5V11M18 20V26',dark?'#e1a653':'#f1ac5a',1.7))
  const leaf=stamp(name+'Leaf',()=>r(0,0,80,y,0,shade('wood'),earth)+r(4,5,72,y-62,0,lattice,earth)+
   r(4,y-51,72,46,1,shade('lacquer'),earth)+r(9,y-46,62,35,0,'none',pale,1.5)+
   e(6,y-50,3,4,gold,earth,1.3))
  return rep(8,i=>g(80*i,0,leaf))+r(0,y,640,9,0,shade('wood'),earth)+
   boards(y+8)+l('M320 '+y+'L16 360M320 '+y+'L623 360','#9e4f32',1.3)
 }
 function strawMat(y=254){
  const reed=pattern('straw',27,6,r(0,0,27,6,0,'#f3c371')+
   l('M0 1H27M3 1V5M15 1V5','#eab662',1.3)+l('M7 3H10M18 3H24','#ffdb8e',1.4))
  const corner='M82 '+y+'H558L699 362H-59Z'
  return p(corner,reed,earth,3)+p(corner,'#fff1b522')+l('M92 '+(y+4)+'H548L666 360M92 '+(y+4)+'L-26 360',wine,5)+
   l('M104 '+(y+10)+'H536L642 360M104 '+(y+10)+'L-2 360',cream,3)
 }
 function chamber(){
  return wall(210)+strawMat(226)+pair(column(28,228,34))+beam()
 }
 function brocade(key,color,patternColor){
  return pattern(key,40,42,r(0,0,40,42,0,color)+fade(.42,g(20,21,
   rep(5,i=>g(0,0,e(0,-6,3.1,6,'none',patternColor,1.3),1,i*72))+e(0,0,2.6,2.6,patternColor))+
   l('M0 9L8 0M31 0L40 9M0 33L9 42M31 42L40 33',patternColor,1.5)))
 }
 function dais(){
  // Details echo the game furnishings. The scale and decoration are illustrative.
  const field=brocade('brocade','#136b60','#d0e7a0')
  const panel=stamp('panel',()=>r(0,0,53,151,2,field,earth,3)+r(3,3,47,145,1,'none',gold,2)+
   l('M10 14H42V136H10ZM21 8H31M21 142H31',pale,1.3))
  const seatSide=g(0,0,r(264,188,12,32,2,shade('column','h'),earth)+
   r(262,201,16,6,1,gold,earth)+r(255,157,15,34,2,shade('column','h'),earth)+
   p('M253 158L260 147H274L273 161Z',gold,earth)+e(262,153,7,5,shade('gold'),earth,1.5))
  const chair=shadow(320,218,93,12)+
   r(265,96,110,93,3,shade('red'),earth,3)+r(271,102,98,78,3,pale,earth)+
   r(275,106,90,70,3,shade('lacquer'),earth)+boss(320,135,1.83)+
   r(258,91,124,9,3,shade('gold'),earth,2.7)+highlight('M264 94H375',1.7)+
   paired('seatSide',seatSide)+r(253,181,134,17,3,shade('lacquer'),earth)+r(252,179,136,7,2,gold,earth)+
   p('M274 164H366L380 178H260Z',shade('plum'),earth)+
   l('M264 175H376M283 169H357',pale,1.5)+r(281,202,78,9,1,gold,earth)
  const post=stamp('baluster',()=>r(-5,0,10,47,2,shade('column','h'),ink)+
   r(-6,7,12,5,1,pale,earth,1.4)+e(0,0,8.7,8.7,shade('gold','c'),earth,2.2))
  const wing=rep(4,i=>g(142+i*22,237,r(-10,0,21,18,0,deep,gold,1.9)+e(0,9,5,5,shade('gold','c'))))+
   r(128,196,109,8,1,shade('red'),earth)+r(128,213,109,6,1,gold,earth)+rep(5,i=>g(134+24*i,183,post))
  const floor=shadow(320,270,244,25)+r(120,226,400,43,4,shade('lacquer'),earth,3)+
   r(112,257,416,12,2,shade('wood'),earth)+p('M110 226L160 188H480L530 226Z',shade('wood'),earth,3)+
   p('M168 225L196 194H444L472 225Z','#cc4931',gold,2)+r(112,225,416,9,2,shade('gold'),earth)+
   rep(5,i=>r(236-i*6,227+i*11,168+i*12,12,1,shade('wood'),earth)+
    r(233-i*6,226+i*11,174+i*12,3.7,.5,pale,earth,1.2))
  const postTop=g(0,0,r(175,44,24,164,3,shade('column','h'),earth)+
   l('M183 70V173','#f28a4c',2.2)+r(172,68,30,8,2,gold,earth)+
   r(174,192,26,10,1,shade('gold'),earth))
  const canopy=p('M122 38H518L480 77H160Z',shade('silk'),earth,3)+
   p('M155 49H485L469 66H171Z','#c47c30',earth,1.6)+
   l('M165 55H475','#f4c26e',2)+pair(l('M180 57H238L243 61L248 57H284M210 61H234',cream,1.8))+p('M300 57L320 52L340 57L320 63Z',gold,earth,1.3)+r(116,8,408,14,2,shade('red'),deep)+
   fillet(111,20,418,15)+r(114,35,412,9,2,shade('gold'),earth)+
   r(150,69,340,10,3,shade('gold'),earth)+boss(320,28,1.3)
  return rep(6,i=>g(161+53*i,58,panel))+floor+paired('balusterPost',postTop)+canopy+chair+paired('balusterGroup',wing)
 }
 function minister(civil,front){
  const color=civil?'jade':'red',tone=civil?'#0f615c':'#962331',b=shade(color,'d')
  const arm=stamp('arm'+color,()=>p('M-27 35Q-58 28-71 73Q-89 120-60 129L-29 113L-24 55Z',b,ink,2.6)+
   p('M-66 78Q-64 113-39 116Q-61 140-72 109Z',tone)+l('M-54 59Q-68 77-70 96',cream,2.1))
  const arms=pair(arm,0)
  const armsIn=front?p('M-65 80Q-49 54-18 58L-9 103Q-51 129-66 104M65 80Q49 54 18 58L9 103Q51 129 66 104',b,ink,2.5)+
   pair(e(-18,81,9,23,cream,ink,2.3,-8)+l('M-40 65L-32 102',pale,2.5),0)+
   p('M-18 77Q-4 66 18 76L19 88Q-1 95-16 88Z',shade('skin','d'),line)+l('M-11 75L5 81M14 78Q2 70-3 74',line,1.7):''
  const coat=stamp('garb'+color,()=>arms+p('M-50 180L-44 125Q-47 63-38 38L-22 28H22L38 38Q47 63 44 125L50 180Q-2 192-50 180Z',b,ink,2.9)+
   p('M-40 123L-25 138L-29 181L-48 178Z',tone)+l('M26 139L35 169M-10 138L-16 169',tone,2.5)+
   l('M-36 49Q-2 71 36 49',tone,5)+l('M-32 39Q-2 61 32 39',cream,9)+
   p('M-46 106Q-2 114 46 106V121Q-2 129-46 121Z',ink,deep)+
   rep(5,i=>r(-40+i*17,110+(i%4===0?0:1.8),12,8,2,shade('gold'))))+armsIn
  const ear=pair(e(-39,7,9,11,shade('ear','d'),ink,2.4),0)
  const head=stamp('ministerHead',()=>ear+e(0,3,41,37,shade('skin','c'),ink,2.9))
  const wing=p('M-35-42Q-100-57-86-36Q-80-30-40-30Z',shade('hat'),ink,2.5)+l('M-79-42L-47-37','#77768b',1.7)
  const hat=stamp('wingCap',()=>pair(wing,0)+r(-32,-72,64,43,16,shade('hat','h'),ink,2.7)+
   p('M-46-15Q-45-56-1-55Q45-56 46-15Q3-23-46-15Z',shade('hat'),ink,2.8)+
   l('M-38-21Q0-28 38-21M-21-56Q-21-65-11-66M-34-35Q-24-47-13-47','#696e89',2)+
   l('M-44-16Q0-23 44-16',ink,6))
  const side=p('M-41-14L-35 5L-30-14M41-14L36 5L30-14',ink)
  const eye=stamp('eye',()=>e(0,0,6,7,shade('eye'),ink,1.3)+e(-2,-3,2,2,cream))
  const face=side+pair(e(-25,13,11,6,shade('blush','c'))+g(-16,2,eye)+
   l('M-26-7Q-18-14-8-10',ink,3),0)+
   p('M1 4L5 11Q4 15-2 12','#da7758')+
   p('M0 16Q-13 16-20 24Q-7 23 0 20Q7 23 20 24Q13 16 0 16',ink)+
   l('M-8 26Q1 33 9 26',wine,2.3)+p(civil?'M-12 37Q0 33 12 37Q7 48 0 48Q-7 48-12 37Z':'M-30 26Q-15 37 0 36Q15 37 30 26Q19 47 0 53Q-19 47-30 26',shade('hair','h'),ink,2)
  const back=p('M-41-13H41Q44 27 0 34Q-44 28-41-13Z',shade('hair','h'),ink,2.4)+
   l('M-32-1Q-30 19-10 23M-24 5Q-18 17-8 18M30 0Q26 17 11 21','#735152',2.2)
  return coat+head+(front?face:back)+hat+(front?'':l('M-36 71L-31 97M36 71L31 97M-23 89L-21 99M23 89L21 99',tone,2.7))
 }
 function southCourt(){
  const floor=r(0,183,640,177,0,shade('ivory'))+
   l('M0 202H640M0 229H640M0 265H640M0 309H640M221 183L88 360M419 183L552 360M99 183L0 253M541 183L640 253','#b89470',2)+
   p('M298 184H342L402 360H238Z',shade('stone'),'#93654f',2.5)+
   l('M291 233H349M282 264H358M272 305H368M301 184L248 360M339 184L392 360',cream,2.5)
  const gate=pair(roof(58,139,.88))+roof(320,112,1.25)+
   p('M261 140H379V189H261Z',shade('lacquer'),earth)+
   r(298,144,44,45,0,deep,earth)+r(308,148,24,41,0,shade('sky'))+
   pair(l('M264 140V187M293 140V187M233 141V187','#c4492c',7))+
   r(180,186,280,15,0,shade('ivory'),earth)+r(300,184,40,15,0,shade('stone'))+l('M301 189H339M300 194H340','#b53226',1.7)
  const people=g(179,194,minister(true,true),.98)+g(461,194,minister(false,true),.98)
  return mountains(true)+cloud(290,64,.54)+floor+gate+people+
   paired('exteriorPosts',column(28,374,48))+beam()
 }
 function seat(){
  const carpet=p('M216 272H424L487 360H153Z',brocade('runner','#b23227','#e59d52'),earth)+
    pair(l('M219 275L164 360M231 275L174 360',pale,3.2))
  const people=g(100,256,minister(false,false),.97)+g(540,256,minister(true,false),.97)
  const north=wall(211,true)+carpet+paired('interiorPosts',column(28,234,35))+beam()+dais()+people
  if(!on)return north
  // Turn past a foreground pillar. Each official keeps the same side of the court.
  const pivot=column(-52,410,104)+r(-104,91,104,21,3,shade('gold'),earth)+fillet(-104,61,104,26)+
   r(-104,303,104,22,3,shade('gold'),earth)
  return track(reveal(g(-744,0,southCourt())+crop('pivot',r(-104,0,104,360,0,ink),pivot),0,4)+north,
   [[0],[9],[84,744],[100,744]])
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
 function tug(){
  return g(96,9,sleeve(),.92,12)+
   p('M1-22Q16-33 36-28Q49-25 61-11L91-16Q104-2 99 30Q69 30 44 37Q25 43 6 27Q-1 24 0 15Z',skinFill(),line,2.6)+
   l('M2 24Q11 34 18 23M0 15Q12 25 19 19M1 6Q12 15 24 9','#bd7252',2.1)+
   p('M51-14Q37-28 14-22L-16-18C-31-13-25 2-13 3L13 3Q22 15 38 12',skinFill(),line,2.6)+
   p('M-17-13Q-10-16-6-13L-5-3Q-16 1-21-6Z','#ffeed8','#bf7957',1.3)+
   l('M17 3Q12-4 11-11M52 9Q67 12 71 17','#ce8056',1.9)
 }
 function screenArt(i){
  return stamp('art'+i,()=>{
   const ivory='#ffedb7',green='#95cc86'
   const stem=d=>l(d,'#184e48',5)+l(d,ivory,2.3)
   const bud=(x,y,z,a=0)=>stamp('bud',()=>rep(5,k=>g(0,0,e(0,-9,6.7,9,shade('pink'),ivory,1.5),1,k*72))+
    e(0,0,5.5,5.5,shade('gold'),earth,1.4),x,y,z,a)
   const leaf=(x,y,z,a)=>stamp('petiole',()=>p('M0 0Q-21-18 0-38Q19-18 0 0Z',green,ivory,1.2)+
    l('M0-2V-29','#346e47',1.8),x,y,z,a)
   if(i===0)return stem('M41 186Q31 153 46 133Q52 120 36 95Q28 80 39 55M42 140Q31 119 21 120')+
    leaf(38,166,.76,43)+leaf(41,142,.55,-55)+leaf(46,125,.63,43)+leaf(36,94,.49,-49)+
    bud(37,66,.92)+bud(51,93,.59,30)+bud(23,115,.46)
   if(i===1)return stem('M34 186Q45 144 34 113Q22 77 44 46M31 95Q48 89 56 73M39 153Q55 140 56 123')+
    leaf(35,179,.7,-38)+leaf(37,153,.63,47)+leaf(37,129,.68,-53)+leaf(30,82,.51,-43)+
    leaf(42,53,.41,46)+bud(53,115,.64)+bud(54,70,.62)+bud(33,99,.91,24)
   return stem('M39 186C55 147 25 127 37 91M41 131Q52 117 55 87')+
    leaf(42,166,.68,43)+leaf(41,144,.72,-41)+leaf(37,120,.44,-64)+
    bud(54,86,.45)+bud(36,81,1.06)+bud(52,53,.45,-24)
  })
 }
 function foldPanel(i){
  const shadeSide=i%2===1
  const motif=i<3?screenArt(i):mirror(82,screenArt(5-i))
  const frame=stamp('frame',()=>r(0,0,82,230,0,shade('wood'),ink,3.5)+
    r(4,4,74,222,1,shade('sage'),gold,2.5)+r(10,24,62,177,1,'none',cream,1.8)+
    p('M10 36H17V24M72 36H65V24M10 189H17V201M72 189H65V201','none',gold,2)+
    rep(2,j=>g(41,14+199*j,p('M-24 0H-7L0-5L7 0L0 5L-7 0M7 0H24','none',pale,1.6)+e(0,0,2,2,cream)))+
    l('M7 228V236M75 228V236',earth,5))
  const tint=shadeSide?r(0,1,82,228,0,'#17284249'):r(1,1,80,226,0,'#fff9b214')
  const seam=l('M0 1V230M82 1V230',ink,2.3)+l('M2 16V216',pale,1.25)
  return g(i*82-246,shadeSide?14:-14,'<g transform="skewY('+(shadeSide?-18.854:18.854)+')">'+
   frame+motif+tint+seam+'</g>')
 }
 function screen(){
  // All six faces share the same projected edges. They stay joined throughout the pull.
  const spread=[[0,.34],[10,.34],[69,1],[78,.985],[100,.985]]
  const base=shadow(0,240,287,27,.17)+rep(6,i=>p('M'+(i*82-246)+' '+(i%2?249:221)+'l82 '+(i%2?-28:28)+'l34 11H'+(i*82-238)+'Z','#6d2c2638'))
  const stack=track(base+rep(6,foldPanel),spread.map(([t,k])=>[t,320,62,0,k,1]))
  const grips=spread.slice(0,-1).map(([t,k])=>[t,f(320+246*k),175,0,.91])
  grips.push([97,704,203,11,.91],[100,704,203,11,.91])
  return chamber()+stack+pair(track(stamp('fingers',tug),grips))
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
 function volume(){
  const covers=brocade('bookCloth','#176e6c','#9bdcb4')
  return shadow(0,94,79,12)+r(-64,-89,128,186,3,jade,ink,2.3)+r(-63,-90,126,180,2,shade('ricePaper'),earth)+
    r(-64,-98,128,181,2,covers,ink,2.4)+l('M-62 87H61M-62 93H61','#b77b43',1.3)+
    r(-51,-84,20,91,0,shade('silk'),earth,1.8)+
    l('M50-98V82M50-85H64M50-46H64M50-5H64M50 36H64M50 67H64',pale,3.5)
 }
 function desk(){
  return boards()+r(0,0,640,360,0,'#fcad502c')+
    g(24,130,stamp('volume',volume),1.04,-9)+g(40,111,stamp('volume',volume),1,5)+
    g(520,214,p('M8 15Q17-7 26 8Q36 18 40 7Q49-17 58 8Q68 20 72 9Q82-8 90 15V21H8Z',shade('glazed'),deep,2.6)+
     l('M12 17H86',cream,2),1,-6)+
    g(578,288,stamp('brush',bambooBrush),1.37,9)
 }
 function crane(){
  const body=p('M-23 14Q-47 23-61 12L-48 9Q-41 0-33-2C-45-18-34-47-3-54Q-13-35-1-24Q5-17 15-11C27-24 39-34 55-28Q44-23 41-9L33 4Q6 1-1 14Q-15 23-23 14Z','#fff9dd',deep,2.5)
  const wing=p('M-33-2C-47-18-34-47-3-54Q-13-29 8-19Q-19-18-33-2Z',cream,deep,2.3)+
   p('M-41-14Q-46-45-3-54Q-15-49-18-40L-24-43L-23-37L-31-36L-29-30L-36-28L-33-23Z',deep)+
   l('M-24-26Q-22-34-17-36M-18-24L-14-30M-11-24L-8-28','#89a397',1.8)
  const head=p('M-2 12Q11 4 30 12Q51 22 58 9Q65-6 53-12Q43-15 33-3L21-8Q12-18-7-16',cream,deep,2.3)+
   p('M20 4C41 8 56 22 56 1Q59-4 56-8L48-6Q56 11 30 4Z',deep)+
   p('M37-8Q48-20 55-10L47-6Z','#e44739',wine,1.5)+e(51,-4,2.3,2.3,ink)+
   p('M57-7L83-1L57 0Z',gold,earth,1.5)
  return l('M-33 10L-72 21M-31 8L-76 11',deep,2.3)+body+wing+head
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
 function pictureLeaf(side){
  const sky=shade('steam'),mist='#46857a',mountains='#346c62'
  const wash=side===0?'':side===2?
   p('M0 163Q32 156 46 179Q90 201 111 175L151 147L180 181V224H0Z',mist)+
   p('M0 186Q38 169 54 195Q99 213 146 184L178 195V223H0Z',mountains):
   p('M17 162L37 141L53 133L84 166L117 115L131 123L146 115L188 163V225H17Z',mist)+
   p('M17 185Q46 164 76 181L119 156L146 173L188 177V224H17Z',mountains)+
   p('M82 170L117 115L112 148L124 135L117 160M135 137L146 115L153 139L146 133Z','#a8ceb4')
  const birds=side===0?floweringBranch():side===2?g(99,131,mirror(0,stamp('crane',crane)),.93,9):
   g(101,92,stamp('crane',crane),side===1?.87:.67,-12)
  const goldSun=side===1?e(64,73,32,32,'#e97147'):side===2?e(131,61,24,24,'#ef8055'):e(94,144,65,65,'#f1d69866')
  return r(0,0,208,264,2,shade('ricePaper'),earth,2.4)+r(15,27,178,206,0,side?sky:'#fff7d3')+
   goldSun+fade(.75,cloud(75,79,.44)+cloud(139,163,.5))+g(side===2?15:0,0,wash)+
   p('M15 206Q80 185 137 207L193 201V232H15Z','#7bb69c')+
   l('M37 213L67 212M83 219L124 217M121 209H142M69 224H81',cream,2.2)+birds+
   r(13,25,182,210,0,'none',earth,2.3)+r(8,20,192,220,0,'none',chest,1.2)
 }
 function book(){
  const cloth=brocade('cover','#f7c964','#bc702a')
  const front=r(0,0,208,264,2,shade('silk'),earth,3)+r(2,2,204,260,1,cloth)+
   r(13,13,182,238,1,'none',earth,2.2)+r(17,17,174,230,1,'none',cream,2.1)+
   p('M13 39H33V13M195 39H175V13M13 225H33V251M195 225H175V251','none',earth,2)+
   e(104,133,66,66,shade('sage'),earth,2.6)+e(104,133,60,60,'none',cream,2.2)+
   e(104,133,39,39,shade('gold'),earth,2)+g(104,143,stamp('crane',crane),.78,-15)+
   boss(104,46,.74)+boss(104,220,.74)
  const coverBack=r(0,0,208,264,2,shade('ricePaper'),earth,2.9)+r(8,8,192,248,1,'none',pale,3.2)
  const edges=shadow(-81,269,145,15)+r(-209,11,242,268,3,shade('silk'),earth,2.4)+
   r(-207,6,238,267,2,shade('ricePaper'),earth)+
   l('M-206 266H31M-206 270H31','#cb8a45',1.8)
  const thread='M11 3V261M11 19H31Q34 19 34 24M11 75H31Q34 75 34 80M11 132H31Q34 132 34 137M11 189H31Q34 189 34 194M11 245H31Q34 245 34 250'
  const spine=r(-1,0,34,264,1,cloth,earth,2.5)+
   rep(5,j=>e(11,[19,75,132,189,245][j],7.5,7.5,ink,earth,1.4))+
   l(thread,wine,7.5)+l(thread,'#ed3c2d',5.4)+l('M9 3V260M10 18H30M10 73H30M10 130H30M10 187H30M10 243H30','#ff9073',1.8)
  function turn(v,back,wait){
   const keys=back?[[0,0,0,-24,.01,1,0],[wait+20,0,0,-24,.01,1,0],[wait+21,0,0,-24,.05,1,1],
    [wait+30,0,0,-10,.79,1,1],[wait+41,0,0,0,1,1,1],[100,0,0,0,1,1,1]]:
    [[0,0,0,0,1,1,1],[wait,0,0,0,1,1,1],[wait+11,0,0,10,.79,1,1],
     [wait+20,0,0,24,.05,1,1],[wait+21,0,0,24,.01,1,0],[100,0,0,24,.01,1,0]]
   return track(back?v:g(-208,0,v),keys,true,'Y')
  }
  const pageShadow=turn(g(6,8,r(0,0,209,264,0,'#68262650')),true,11)
  const page=turn(pictureLeaf(1),false,49)
  const spread=edges+g(-208,0,pictureLeaf(0))+page+spine+
   turn(front,false,11)+pageShadow+turn(coverBack,true,11)+turn(pictureLeaf(2),true,49)+
   reveal(l('M0 3V261','#9e6231',3)+l('M-3 6V258M3 6V258','#b8874f80',3),74,90)
  const palm=track(mirror(0,tug()),[[0,-206,221,-20,.69],[11,-206,221,-20,.69],[22,-165,194,-24,.69],
   [31,-11,216,-29,.69],[37,97,220,-36,.69],[48,127,425,-56,.69],[100,127,425,-56,.69]],true)
  return desk()+track(spread+palm,[[0,405,45],[15,405,45],[58,320,45],[100,320,45]])
 }
 function stone(wet=false){
  // A shallow grinding bed adjoins the darker, recessed pool at its far side.
  const rim='M-158-79Q-154-102-120-104L120-104Q154-102 158-79L177 68Q180 99 140 104H-140Q-180 99-177 68Z'
  const well='M-115-53C-111-80-56-84 0-84S110-80 115-53C118-32 72-51 19-42Q12-40 0-25Q-12-40-19-42C-72-51-118-32-115-53Z'
  const bed='M-115-25Q-68-35-24-28Q-12-26 0-12Q12-26 24-28Q68-35 115-25Q140 24 127 59Q102 79 0 79Q-102 79-127 59Q-140 24-115-25Z'
  const carving=stamp('carve',()=>l('M-138-42Q-161-12-151 6Q-143 20-134 14Q-131 8-138 6M-146 23Q-156 37-151 61Q-148 81-121 85M-138 50Q-140 64-128 72','#93afa6',3.1)+
   p('M-140-54Q-153-74-130-85Q-120-67-140-54Z','#739295',deep,1.7)+l('M-137-63L-132-77','#c8ddd1',2.3))
  const slab=shadow(0,93,186,32,.2)+g(0,16,p(rim,shade('hat'),ink,3.7))+
   p(rim,shade('tile'),ink,3.5)+g(0,0,p(rim,'none','#9bb7ac',3.1),.955)+
   pair(carving,0)+p(well,wet?'#172535':'#0c1222',ink,3)+p(bed,shade('iron','d'),deep,3)+
   l('M-107-21Q-64-31-25-24Q-5-21 0-8Q12-23 35-25Q80-29 107-21M-122 62Q-96 82 10 82Q93 82 122 62','#8caaa5',2.4)
  const clear=p('M-102-55C-89-82 72-83 102-57Q108-47 83-51Q18-57 0-38Q-6-53-70-51Q-108-45-102-55Z','#81bfc0')+
   l('M-75-63Q-58-69-31-68M-15-69H2M68-61H85','#fff9cf',3)
  const dark=p(well,'#0e1224')+l('M-86-58Q-77-67-38-68M-18-68H-3M43-59L75-56','#8499a5',3)
  return slab+(wet?clear+reveal(dark,68,90):dark)
 }
 function writingHand(){
  const hand=p('M78-118Q39-148 12-136Q-36-122-35-106Q-41-94-33-84Q-41-71-25-66Q-26-55-12-55Q-1-45 14-58Q29-60 37-69Q70-77 90-78Z',skinFill(),line,2.6)+
   l('M-33-84Q-29-96-13-105M-25-66Q-27-76-12-90M-11-55Q1-58 10-72M8-55Q20-61 26-76','#ab603e',2.2)
  const shaft=p('M-9-50L-10-236Q0-244 10-236L9-50Z',shade('timber','h'),earth,2.6)+
   l('M-5-224V-123',pale,2.4)+r(-11,-235,22,13,2,jade,deep)+l('M-9-230H9',gold,2.2)+
   r(-12,-67,24,18,2,shade('hat','h'),ink,2.4)+l('M-10-63H10M-10-53H10',gold,2.3)
  const thumb=p('M51-117Q29-142 9-112L-7-96Q-22-77-2-76Q9-76 18-87Q39-91 42-100',shade('skin','c'),line,2.6)+
   p('M-7-91Q1-100 8-95Q16-90 7-85Q-1-77-7-81Z','#fff2cf','#c57a50',1.5)+
   l('M26-92Q22-85 20-80','#be6f44',1.8)
  return g(84,-97,sleeve('jade'),1,-19)+hand+shaft+thumb
 }
 function brushNib(){
  const fur=p('M-10-49Q-19-26 0 0Q19-26 10-49Z',shade('ricePaper'),earth,2.4)+
   l('M-7-43Q-9-22 0-10M0-44L3-25M7-41L6-32','#b48459',1.6)
  const damp=p('M-10-36Q-5-29 0-36Q6-28 11-37Q15-18 0 1Q-14-16-10-36Z','#141525',ink,2.7)+
   l('M-7-30Q-7-21-3-14M-3-26L-2-21','#8896a6',1.8)
  const press=p('M-10-43Q-17-21-31 5Q-26 3-20 3L-26 11Q-1 9 8-5Q19-21 10-43Z','#1a1927',ink,2.3)+
   l('M-9-33Q-11-20-20-9M-4-31Q-5-20-13-14','#7d8491',2.1)
  return fur+reveal(damp,10,16)+cross(press,[[0,0],[66,0],[69,1],[86,1],[89,0],[100,0]])
 }
 function inkMark(key,v,keys,y){
  // The clipping edge and the brush travel together. The painted part stays put.
  const timeline=[[0,0],...keys,[100,keys.at(-1)[1]]]
  const motion=sign=>timeline.map(([time,distance])=>[time,distance*sign])
  return g(248,y,track(crop(key,r(-333,-32,334,64,0,ink),track(v,motion(-1),true)),motion(1),true))
 }
 function brush(){
  const paper=shadow(407,323,214,20)+r(199,96,408,234,4,shade('ricePaper'),earth,2.6)+
   r(199,90,408,232,4,'#fff8dc',chest,2.3)+
   fade(.35,rep(38,i=>g(210+i*19%361,100+i*53%214,l('M0 0q5-2 12 0','#d8bc7e',1.4),.7+i%3/6,i%2?9:-14)))
  const dark='#171723'
  const thin=p('M0 0Q21-4 63-3Q115-2 169-4Q201-5 259-3L287-5Q294-3 292 1L279 2Q211-1 154 1Q61 2 3 2Z',dark)
  const wide=p('M1-3Q-1-17 12-16L53-12C119-16 160-13 226-13L277-16Q294-15 296-1Q297 8 289 14L254 12Q212 15 119 12L36 15Q8 19 1 11Z',dark)+
   l('M7 14Q32 17 89 13M104-12L167-14M196 13L249 12','#433537',1.6)+
   l('M12-7Q27-6 42-7M51-6H112M174 7L237 6','#555363',1.5)
  const quill=track(brushNib(),[[0],[65],[69,0,0,0,1,.65],[86,0,0,0,1,.65],[90],[100]])+
   track(writingHand(),[[0],[65],[69,0,17],[86,0,17],[90],[100]])
  const brushPath=[[0,102,132,24],[10,102,192,24],[16,106,192,19],[22,133,139,17],[28,195,134,15],
   [35,248,179,14],[52,540,179,14],[56,557,142,16],[60,421,139,19],[65,282,199,24],
   [67,248,251,19],[69,251,251,18],[86,536,251,18],[88,544,251,18],[94,552,166,15],[100,511,143,13]]
  const dipped=pulse(l('M73 192Q74 186 87 186M112 190Q125 194 112 197','#edeac4',2.7),9,22)
  return boards()+g(4,-27,volume(),1.2,-13)+g(102,222,stone(),.48)+dipped+paper+
   inkMark('thin',thin,[[35,0],[52,292]],179)+
   inkMark('bold',wide,[[67,0],[69,3],[86,288],[88,296]],251)+track(quill,brushPath,true)
 }
 function rubbingHand(){
  const wrist=g(92,-63,sleeve(),.87,-13)+
   p('M82-89Q66-116 35-113C4-110-29-102-39-89Q-51-81-43-68Q-54-58-38-47Q-42-34-27-28Q-19-22 1-31Q18-19 35-35L64-43L94-38Q101-65 82-89Z',skinFill(),line,2.7)+
   l('M-43-68Q-39-76-25-80M-38-47Q-34-57-14-60M-32-32Q-28-40-17-40M35-36Q41-49 52-51','#aa5939',2.2)
  const stick=p('M-27-129L16-129L27-122V-2L-17 2L-27-6Z',shade('hat','d'),ink,3.2)+
   p('M-27-129L-17-120V2L-27-6Z','#161526',ink,1.4)+
   p('M-27-129L-17-120H27L16-129Z','#596275',ink,1.7)+
   r(-13,-116,35,108,3,'none',pale,1.6)+
   flower(4,-104,.74)+flower(4,-25,.8)+l('M-17-119V-11M-4-50L4-43L13-50','#80868f',1.3)
  const thumb=p('M64-91Q56-105 39-101L12-91C-3-86-13-83-12-74Q-13-61 1-62Q21-61 33-68Q52-62 64-73',skinFill(),line,2.6)+
   p('M-5-80Q2-87 12-85L16-73Q5-65-5-69Q-10-73-5-80Z','#fff2da','#b76740',1.6)+
   l('M31-70Q26-74 25-82M46-64Q32-61 30-54','#bd6f47',2)
  return wrist+stick+thumb
 }
 function rubbingTrail(){
  if(!on)return ''
  const key=root('wetTrail')
  rules.push('@keyframes '+key+'{0%,10%{stroke-dashoffset:100;opacity:0}11%{stroke-dashoffset:98;opacity:.72}42%,100%{stroke-dashoffset:0;opacity:1}}#'+root('plate')+' .'+key+'{animation:'+key+' 2.15s linear}')
  return '<path class="'+key+'" d="M-55 24A55 20 0 1 1 55 24A55 20 0 1 1 -55 24" stroke="#161a2a" stroke-width="26" pathLength="100" stroke-dasharray="100 100"/>'
 }
 function dropper(){
  return shadow(0,34,57,13)+
   p('M-40-7L-76-33Q-78-43-63-44Q-46-34-25-36Q-1-52 30-34Q55-23 48 12Q38 38-4 39Q-50 37-40-7Z',shade('glazed','d'),deep,2.7)+
   e(-69,-40,8.5,3.6,deep,cream,1.7,-20)+e(4,-24,18,10,'#9fcbb5',deep,2.1)+e(4,-24,8,5,deep)+
   l('M-28-23Q-12-49 25-31M-32-12Q-34 6-22 15',cream,3.1)+
   p('M6 23Q-14 22-15 2Q-5 2 2 9Q1-3 8-10Q18 0 13 10Q20 2 31 5Q26 23 6 23Z','#f5edcc',jade,2.1)
 }
 function grinding(){
  const basin=stone(true)
  const pool='M-94 28C-86-7-22-4 12 2C51-6 98 1 97 31Q84 65 18 59C-36 69-105 58-94 28Z'
  const water=p(pool,'#78c7d1','#baece0',2)+
   l('M-72 20Q-61 8-31 10M-13 11L4 10M73 43Q59 49 40 50',cream,3.1)
  const mix=rubbingTrail()+reveal(p(pool,'#101222','#182537',2),19,68)+
    reveal(l('M-84 22Q-72 6-36 9M-22 11L-7 10M52 48Q74 46 77 34','#98b0bb',2.7),38,62)
  const whorl=l('M-66 23Q-58 3-15 4M0 3L27 6M58 31Q45 48 9 48M-12 47L-29 44','#788d9c',2.1)
  const ripple=track(g(0,-24,whorl),[[0,0,24,0,1,1,0],[18,0,24,0,1,1,0],[41,0,24,10,1,1,1],[60,0,24,-16,.86,.86,.84],[75,0,24,22,.76,.76,0],[100,0,24,22,.76,.76,0]])
  const move=[[0,-55,3,15]]
  for(let i=0;i<=16;i++){
   const a=Math.PI*(1+i/4)
   move.push([10+4*i,f(Math.cos(a)*55),f(24+Math.sin(a)*20),f(14-Math.cos(a)*3)])
  }
  move.push([79,-18,1,13],[85,5,-42,11],[89,17,-47,13],[96,111,-38,20],[100,116,-37,20])
  const stream=pulse(p('M-29 7Q-8-5-3-38L9-41L15 9Z','#101423')+l('M-13-7L-9-27','#718091',2),74,94)
  return boards()+g(51,-35,volume(),1,-14)+g(57,324,bambooBrush(),1.13,2)+
   g(564,285,dropper(),.9,11)+g(283,212,basin+water+mix+ripple+stream+track(rubbingHand(),move,true),1.14)
 }
 function chestOfDrawers(){
  const drawer=stamp('drawer',()=>r(0,0,111,23,2,shade('wood'),earth,2.4)+
   r(4,3,103,17,2,'none','#ffbc77',1.3)+
   l('M13 9H37M73 11H91','#98482c',1.7)+
   p('M44 11L56 4L68 11L56 18Z',shade('gold'),ink,1.2)+e(56,12,3,3,cream,earth,1.3))
  return shadow(0,98,87,11,.21)+r(-57,72,12,26,2,earth)+r(46,72,12,26,2,earth)+
   r(-62,0,124,86,2,shade('lacquer'),earth,2.6)+rep(3,i=>g(-55,7+i*25,drawer))+
   p('M-67 1L-58-10H58L67 1Z',chest,earth)+r(-67,0,134,7,1,shade('wood'),earth)+l('M-60 1H59',gold,2)
 }
 function restingRoom(){
  const windowView=crop('garden',r(190,0,260,141,0,ink),g(62,-3,mountains(false),.86)+roof(320,112,.49))
  const frame=paired('openWindow',r(178,0,19,145,1,shade('timber','h'),earth)+
   r(184,126,13,5,1,gold,earth,1.6)+r(184,44,13,5,1,gold,earth,1.6))+
   r(175,136,290,9,1,shade('wood'),earth,2.5)
  const ray=p('M202 143H438L298 358H-108Z','#fffdc056')
  return wall(153)+strawMat(170)+windowView+frame+paired('sidePosts',column(25,177,36))+beam()+
   g(97,85,stamp('chest',chestOfDrawers),.91)+g(544,85,stamp('chest',chestOfDrawers),.91)+ray
 }
 function bolster(){
  const field=brocade('bolster','#c33b3d','#ffb669')
  const side=stamp('piping',()=>p('M-4-31Q-15-4-4 31L3 31Q-5-2 3-32Z',shade('gold','h'),wine,1.6))
  return p('M-62-30Q-27-38 57-31Q86-26 83 2Q84 32 55 32Q-19 37-60 31Q-81 25-81 1Q-83-23-62-30Z',shade('red'),ink,3)+
    p('M-45-30Q1-36 50-30Q38-1 50 30Q-7 35-45 30Q-56-2-45-30Z',field)+
    l('M-43-26Q2-30 43-25','#ff9e6e',2.4)+g(-44,0,side)+g(-36,0,side)+
    g(32,0,side)+g(40,0,side)+e(59,0,26,32,shade('plum','d'),ink,2.7)+
    e(59,0,20,25,jade,pale,2.8)+g(59,0,boss(0,0,1.11),'.79 1')+
    p('M-76-5Q-74-21-64-24L-58-25Q-69-18-69-5Z','#ffa077')
 }
 function quiltHalf(){
  const field=brocade('quiltSilk','#248674','#9cd8a1')
  return p('M0-110Q-74-115-145-110Q-161-109-163-91L-168-5Q-173 23-150 27Q-91 34 0 27Z',shade('sage'),deep,2.9)+
   p('M0-110Q-74-115-145-110Q-161-109-163-91L-168-5Q-151 9-92 4Q-42 10 0 4Z',field,deep,2.1)+
   p('M-111-104Q-75-113-31-105T0-104V-16Q-49-1-111-12Z','#89d5ac22')+
   l('M-140-104Q-78-109-8-104M-158-3Q-127 2-96-2Q-50 2-6-2','#9de3bb',2.4)+
   p('M-138-110Q-146-48-143 27H-116Q-120-48-113-112Z',shade('silk','h'),deep,2.3)+
   l('M-133-107Q-138-36-136 25M-128-108Q-133-43-131 25M-121-108Q-127-46-125 25',chest,2)+
   l('M-104 13Q-61 17-9 11M-78 20L-20 17','#4eaf98',2.1)
 }
 function bedMat(){
  return shadow(320,314,257,24,.22)+
   p('M100 175Q101 162 123 162H526Q548 164 551 179L580 303Q583 327 551 328H86Q52 327 60 304Z',shade('ricePaper'),earth,3)+
   p('M100 175Q101 162 123 162H526Q548 164 551 179L579 301Q575 313 561 312H78Q58 309 62 299Z','#fff5d9',chest,2.1)+
   l('M112 176L76 292Q73 303 94 302H550Q566 302 563 292L542 207','#dba85d',2.2)+
   l('M90 320H542','#cd8850',1.9)
 }
 function bedding(){
  // The left half turns around its stitched edge. Do the vertical lift before
  // the horizontal projection so the corner stays high at the midpoint.
  const phases=[[0,1,0,0],[9,1,0,0],[15,.84,17,0],[21,.5,27,0],[27,0,31,0],
   [33,-.5,27,-10],[39,-.84,17,-22],[46,-1,0,-28],[50,-.99,0,-25],[54,-1,0,-27],[100,-1,0,-27]]
  const half=stamp('quilt',quiltHalf)
  const lift=track(half,phases.map(([t,s,a])=>[t,0,0,a]),true,'Y')
  const turn=track(lift,phases.map(([t,s,a,h])=>[t,0,h,0,s,1]),true)
  const edge=track(r(-6,-107,12,129,5,shade('sage','h'),deep,1.5)+l('M0-99V10',pale,1.8),
   phases.map(([t,s,a,h])=>[t,f(-163*s),f(h-163*Math.tan(a*Math.PI/180)),0,1,1,t<=9||t>=46?0:1]),true)
  const ground=track(shadow(0,24,175,13,.23),[[0],[9],[28,82,0,0,.55,1],[100,82,0,0,.55,1]])
  const roll=reveal(p('M7-138Q-14-135-13-108L-15-8Q-17 24 5 27L19 27Q-2 23 0-2L2-119L8-138Z',shade('sage','h'),deep,2.4)+
   l('M-6-101L-9-14Q-12 10 5 19','#70c5ab',2.5),32,45)
  const blanket=track(ground+mirror(0,half)+turn+edge+roll,[[0,382,281],[48,382,281],[66,241,281],[100,241,281]])
  const grasp=mirror(0,stamp('grasp',tug))
  const pulling=track(grasp,[[0,-66,91,24,.8],[9,219,195,20,.8],[15,245,145,20,.8],[21,301,112,22,.8],
    [27,382,97,23,.8],[32,438,77,25,.8],[46,-72,51,10,.8],[100,-72,51,10,.8]])
  const pillowPath=[[0,142,229,-7,.85],[55,142,229,-7,.85],[70,223,113,-9,.9],
   [84,323,188,0,.9],[88,323,193,0,.93,.84],[92,323,190,0,.9],[100,323,190,0,.9]]
  const pillow=track(bolster(),pillowPath)
  const hand=track(grasp,[[0,-60,219,-12,.79],[44,-60,219,-12,.79],[55,82,239,-12,.79],[70,159,123,-8,.79],
    [84,259,191,-7,.79],[88,259,196,-7,.79],[99,-62,304,-16,.79],[100,-62,304,-16,.79]])
  const shadeA=reveal(shadow(141,254,80,20,.31),56,64,false)
  const shadeB=reveal(shadow(325,219,77,16,.4),76,84)
  return restingRoom()+bedMat()+blanket+shadeA+shadeB+pillow+pulling+hand
 }
 function quietWall(){
  const back=wall(137)+strawMat(152)
  const cloth=brocade('quietFlowers','#126559','#dfd393')
  const leaf=stamp('panel',()=>r(0,0,58,117,1,cloth,earth,3)+r(4,4,50,109,0,'none',gold,2.4)+
    r(8,11,42,95,0,'none',pale,1.2)+l('M26 8H32M26 109H32',cream,2))
  const screen=rep(6,i=>g(146+58*i,33+(i%2)*8,'<g transform="skewY('+(i%2?-8:8)+')">'+leaf+'</g>'))
  return back+screen+paired('pillars',column(43,168,39))+beam()+
   p('M0 166L272 145L140 360H0Z','#fffde334')
 }
 function writingTable(){
  const leg=stamp('deskLeg',()=>r(-10,0,20,73,3,shade('column','h'),earth,2.6)+
   r(-12,7,24,9,2,shade('gold'),earth,1.8)+r(-12,62,24,9,2,shade('gold'),earth,1.8)+
   l('M-4 22V56','#ec8041',2.2))
  const rim=p('M-153 13H153V30H139Q132 39 115 40L105 30H-105L-115 40Q-132 39-139 30H-153Z',shade('lacquer'),earth,2.5)+
    l('M-138 23H-90M-73 23H73M90 23H138',gold,2)+
    pair(p('M-87 24L-81 20L-75 24L-81 28Z',gold),0)
  const face=p('M-149-61Q-147-66-139-66H139Q147-66 149-61L178-3Q182 6 172 8H-172Q-182 6-178-3Z',shade('maple'),earth,3)+
   p('M-133-55H133L155-8H-155Z',shade('wood'),chest,2)+l('M-133-54H133L155-8H-155Z',pale,1.6)+
   l('M-102-41Q-55-47 3-41Q75-36 118-44M-136-19Q-85-28-1-21Q85-15 128-28M-43-35Q2-30 54-32M-65-27H-22','#a45331',1.9)+
   l('M-125-47H-71M20-40L68-39M-124-17L-90-19M53-24H96','#f3b65d',1.8)
  return pair(shadow(-142,82,22,6,.35)+shadow(-116,47,18,4,.3),0)+
   pair(g(-116,-26,leg,1.03),0)+pair(g(-142,10,leg),0)+rim+
   r(-179,-1,358,20,4,shade('lacquer'),earth,3)+face+l('M-174 10H174',gold,3.1)
 }
 function floorPad(){
  const field=brocade('cushionSilk','#bd3344','#f4977a')
  const trim='M-95-75Q-90-80-82-80H82Q90-80 95-75L120-21Q127-8 101-7L-101-7Q-127-8-120-21Z'
  const tuft=p('M-25 0Q-32-8-47-4Q-40 2-34 7Q-40 13-47 15Q-34 19-24 13L-11 6Z',pale,wine,1.8)
  return p('M-100-78Q-95-84-79-84H79Q95-84 100-78L126-25Q138 2 121 11Q60 22 0 15Q-60 22-121 11Q-138 2-126-25Z',shade('red','d'),wine,3)+
   p(trim,field,wine,2.2)+l(trim,cream,2.2)+
   p('M-84-73L-112-17H112L84-73Z','none',gold,3.1)+
   l('M-106 1Q-37 7 7 4Q71 9 109 1','#e8664e',3.1)+
   g(0,-50,pair(tuft,0))+e(0,-45,32,21,shade('sage'),pale,2.8)+
   e(0,-45,27,17,'none',gold,1.4)+g(0,-45,boss(0,0,1.47),'1 .67')+
   pair(l('M-130-7Q-119-2-115-3M-127 2L-119 4',wine,2.4)+flower(-75,-45,.66),0)
 }
 function cushion(){
  const table=[[0,464,191,0,.78],[10,464,191,0,.78],[36,320,150,0,.93],[42,320,153,0,.93],[100,320,153,0,.93]]
  const grip=stamp('fingers',tug)
  const desk=track(shadow(0,61,194,29,.21)+writingTable(),table)
  const moving=track(grip,[[0,712,182,0,.75],[10,598,193,0,.75],[36,481,152,0,.82],[42,481,155,0,.82],
   [56,719,180,8,.82],[100,719,180,8,.82]])
  const pad=track(shadow(0,5,137,19,.22)+floorPad(),[[0,139,286,-6,.84],[51,139,286,-6,.84],
   [80,320,321,0,1],[85,320,326,0,1.02,.92],[90,320,324],[100,320,324]])
  const setting=track(mirror(0,grip),[[0,-77,287,-10,.74],[42,-77,287,-10,.74],[51,42,277,-9,.74],
    [80,202,295,-12,.77],[85,201,302,-11,.77],[89,202,298,-11,.77],[100,-66,333,-24,.77]])
  return quietWall()+desk+moving+pad+setting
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
 function prepRoom(){
  const lattice=pattern('pane',32,32,r(0,0,32,32,0,shade('ricePaper'))+
   l('M0 0H32V32H0ZM0 8H8V0M24 0V8H32M0 24H8V32M24 32V24H32','#995332',2.3))
  const wall=r(0,0,640,360,0,shade('maple'))+
    r(0,17,640,165,1,'#b56437',earth)+r(174,0,292,163,2,shade('wood'),earth)+
    r(187,0,266,145,0,lattice,earth)+r(313,0,14,145,1,shade('wood','h'),earth)+
    r(154,142,332,21,2,shade('wood'),earth,3)+l('M168 147H472',gold,2.6)+
    r(0,166,640,17,1,shade('wood'),earth,2.4)
  const beam=paired('shelf',r(-3,68,176,83,0,'#793f2b',earth)+
    r(-3,61,181,11,1,shade('wood'),earth)+r(149,0,22,163,2,shade('timber','h'),earth,2.6)+
    r(-6,137,174,14,2,shade('wood'),earth,2.5))
  const pot=stamp('stew',()=>p('M-62-49Q-54 7 0-2Q54 7 62-49Z',shade('iron','h'),ink,3.6)+
    p('M-64-51Q0-100 64-51Z',shade('iron'),ink,3.3)+
    r(-15,-82,30,12,5,shade('tile'),ink,3)+r(-75,-52,150,11,5,shade('hat'),ink,3.2)+
    l('M-45-59Q-27-70-13-69M-60-48H34M-43-37Q-41-25-32-22','#b5d2bd',2.7))
  const nested=stamp('spares',()=>p('M-35 0Q-30 21 0 23Q30 21 35 0Z',shade('china','h'),deep,2)+
    e(0,0,35,8,shade('rim'),deep,2.2)+l('M-30 2Q0 10 30 2',cream,2))
  const dishes=rep(3,i=>g(541,38-i*9,nested))+g(602,32,nested,.91)
  return wall+beam+boards(183)+jar(26,136,.61)+jar(106,136,.48)+jar(75,61,.47)+jar(121,61,.37)+
   g(554,141,pot,.82)+dishes+r(0,0,640,182,0,'#6e3b2538')+
   p('M191 1H311L247 141H178ZM370 1H444L386 143H315Z','#fff8c228')
 }
 function soban(){
  const leg=stamp('sobanLeg',()=>p('M-30-3Q5 14-13 52Q-24 75-2 78H19Q28 72 18 66Q2 62 12 40Q25 5 17-1Z',shade('timber','h'),earth,3)+
   l('M-6 8Q3 28-8 58Q-14 71 3 73',pale,2.2)+r(-18,57,24,6,2,gold,earth,1.7))
  const aprons=p('M-179-35Q-138 4-89-10Q-58 16-31 7Q0 31 31 7Q58 16 89-10Q138 4 179-35L166-65H-166Z',shade('lacquer'),earth,3)+
    l('M-165-33Q-107 4-83-15Q-60 9-28 2Q1 23 28 2Q60 9 83-15Q107 4 165-33',gold,2.3)
  const plane=e(0,-51,214,68,shade('lacquer'),earth,3.5)+
    e(0,-65,214,68,shade('maple'),earth,3.5)+e(0,-65,202,60,shade('wood'),pale,2)+
    l('M-172-74Q-108-91-15-84T161-83M-140-60Q-91-70-7-60T172-57M-124-37Q-93-44 14-37Q83-34 127-42','#934720',2.1)+
    l('M-164-70Q-113-83-55-80M-88-46Q-67-52 15-46M-106-99Q27-112 111-99','#f0ac5d',1.9)+
    l('M-192-36Q-127 13 0 9T192-36',gold,2.6)
  return g(320,272,shadow(0,60,213,25,.22)+
   pair(shadow(-143,72,34,7,.25)+shadow(-102,37,21,5,.19)+g(-106,-35,leg,.93),0)+
   pair(g(-144,-4,leg),0)+aprons+plane)
 }
 function whiteRice(){
  const mound=p('M-66-1Q-65-11-58-15Q-55-26-44-25Q-37-37-26-34Q-21-44-10-40Q0-49 8-42Q22-44 25-36Q39-40 45-26Q58-28 60-15Q66-14 66-2C53 19-54 18-66-1Z',shade('cake'),chest,2.4)
  const grain=stamp('riceGrain',()=>p('M-6 0Q-2-6 6-2Q8 2 3 3Q-6 4-6 0Z','#fffef0','#d99d58',1.3))
  const seeds=rep(4,row=>rep(3+row*2,i=>g(14*(i-1-row)+(row%2)*3,-33+row*11,
    grain,.89+(i+row)%3*.09,((26*row+47*i)%90)-45)))
  return mound+seeds+l('M-43-21Q-40-27-36-26M-54-12L-47-16M34-28L40-26',cream,2.3)
 }
 function broth(){
  const base=e(0,-1,69,19,'#ac551e',earth,1.9)+e(0,1,66,16,'#e4a141')+
    l('M-53 4Q-41 10-29 9M7 12Q26 10 39 5M46 3L57 0','#ffefa5',2.5)
  const green=stamp('soupGreen',()=>p('M0 0Q-25 5-31-11Q-9-15 0 0Z',shade('green'),'#37603d',1.8)+
    l('M0 0L-21-8',jade,1.6))
  const root=stamp('soupRoot',()=>p('M0 0L18-6L29 2L28 9L11 14L0 7Z','#ffc36c',chest,1.6)+
    p('M0 0L18-6L29 2L11 8Z',cream,chest,1.6))
  return base+g(-40,-5,root,.94,6)+g(10,-5,root,.75,-7)+
   g(1,1,green,.78,-12)+g(3,1,green,.68,33)+g(0,2,green,.58,-45)+
   g(46,3,green,.55,39)+e(-49,1,4,2,cream)+e(9,6,4,2,cream)+e(-7,12,2.5,2,pale)
 }
 function servingBowl(soup){
  const body=stamp('bowl',()=>r(-34,47,68,15,5,shade('china','h'),deep,2.6)+
   p('M-76 0Q-64 58 0 56Q64 58 76 0Z',shade('glazed'),deep,3)+
   e(0,0,76,24,shade('china','h'),deep,3)+e(0,0,70,19,shade('rim'),deep,1.5)+
   l('M-64 19Q-18 41 0 39Q41 37 64 19',jade,2.5)+
   l('M-62 23Q-30 42 0 42Q33 42 62 23','#cde6b9',2.6)+
   l('M-32 56Q0 59 32 56',jade,2.5)+l('M-68 11Q-49 22-29 22',cream,2.6)+
   g(0,39,p('M0 7Q-17 7-22-6Q-13-8-8-5L0-14L8-5Q13-8 22-6Q17 7 0 7Z',cream,jade,2)+
    l('M-7-4L0 3L7-4',jade,1.6)))
  const steam=stamp('steamCurl',()=>p('M-5 0Q-19-12-5-31Q3-43-4-54Q-20-70-4-82Q-6-73 3-65Q20-51 6-34Q-5-18-5 0Z','#fff7d9'))
  const mist=track(g(-18,0,steam,.69)+g(11,5,steam,.55)+g(29,0,steam,.39),
    [[0,0,-23,-2,.85,.75,.81],[32,1,-24,6,1,1,.93],[63,0,-23,-5,.8,.8,.68],[100,0,-21,6,1,1,.89]])
  return g(0,soup?0:-18,mist)+body+(soup?broth():whiteRice())
 }
 function serveGrip(){
  const palm=g(103,57,sleeve(),.91,15)+
   p('M104 26Q82 25 70 11L56-8Q43-21 33-7L14 16Q-16 36-22 56C-24 79 17 87 44 82Q71 81 91 87L108 84Q116 65 104 26Z',skinFill(),line,2.8)
  const fingers=p('M65 55Q59 78 28 83Q-12 88-21 71Q-26 57-14 52Q-6 47 2 54Q7 39 22 47Q29 34 43 39Q49 30 58 33Q68 39 65 55Z',skinFill(),line,2.7)+
   l('M1 53Q11 58 13 71M22 47Q32 54 34 62M43 39Q51 45 51 55M32 73Q50 72 53 62','#bd6547',2.2)+
   l('M-14 59Q-11 55-6 57M11 51L15 51M31 44H36M52 39H56',cream,3)
  const thumb=p('M95 30Q92 16 77 0Q69-12 60-8Q50-4 57 8Q63 17 61 33Q60 44 76 49',skinFill(),line,2.8)+
    p('M61-3Q70-8 74 3L73 11Q68 13 63 9Z','#ffefcc','#b87152',1.5)+l('M64 19L75 19M65 24L74 24','#d5825d',1.9)
  return [palm,fingers+thumb]
 }
 function meal(){
  // An invented kitchen and a small tray, separate from the banquet pavilion.
  const [back,fingers]=serveGrip()
  function setting(soup){
   const start=soup?45:4
   const X=soup?534:106,side=soup?1:-1,Y=soup?107:115
   const end=320+side*91
   const path=[[0,X,Y,0,.92],[start,X,Y,0,.92],[start+14,320+side*143,99],
     [start+28,end,162],[start+32,end,166],[start+35,end,164]]
   const retract=path.concat([[start+41,end+side*72,190],[start+53,320+side*406,202],[100,320+side*406,202]])
   const bowl=track(servingBowl(soup),path.concat([[100,end,164]]))
   const palm=stamp('palm',()=>back),digits=stamp('digits',()=>fingers)
   return reveal(shadow(end,227,77,18,.36),start+12,start+30)+
    track(soup?palm:mirror(0,palm),retract)+bowl+track(soup?digits:mirror(0,digits),retract)
  }
  return prepRoom()+soban()+setting(false)+setting(true)
 }
 const content=({seat,screen,book,brush,ink:grinding,bedding,cushion,meal})[id]()
 const animation=rules.length?'<style>@media (prefers-reduced-motion:no-preference){'+rules.join('')+'}</style>':''
 return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360" id="'+root('plate')+'" aria-hidden="true" focusable="false" overflow="hidden" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><defs>'+[...defs.values()].join('')+'</defs>'+animation+content+'</svg>'
}
