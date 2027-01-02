// Original Hanyang picture-book scenes. The garden crosses seasons.
// The family and props follow the game. Its pavilion and street are imagined.
// Shared SVG helpers and the base palette follow the local rooms illustrations.
const scenes=['chick','peck','leafBoat','current','fruit','dried','radish','cucumber','tale','octagon']
const ink='#332937',deep='#1c3341',jade='#13655e'
const cream='#fff3cf',pale='#fbd692',gold='#ecac46',wine='#792032'
const earth='#673726',chest='#8f552d',line='#7e432e'
const palettes={
 brass:['#543d2a','#fbad43','#ffdb87','#c4852a','#714529'],
 mouth:['#511e2c','#c34442'],
 dasom:['#ffdf72','#fac351','#e79434','#bf562b'],
 familyJade:['#9bdbc4','#62c4b2','#27938f','#126366'],
 rose:['#f76b73','#d7415d','#ad2346','#801d46'],
 cuke:['#2d6d3e','#67a83c','#a0ca4a','#649e38','#287443','#184936'],
 bamboo:['#7b4522','#c08c38','#ffd978','#ecc45a','#945a2e'],
 radish:['#65a649','#bada61','#fbf8cd','#fffbe9','#e0cca4'],
 raisins:['#fca44d','#d2742e','#b84c1c','#802e1f','#572322'],
 field:['#e2a154','#f9d379','#ffe49c','#f3b95f'],
 dirt:['#ecb35a','#d6883c','#af622e'],
 yolk:['#fff49a','#ffd339','#f2a224','#db661b'],
 honey:['#ffe689','#ffb51e','#f97715','#be4318'],
 russet:['#fedb88','#d28b48','#944028','#56232a'],
 feather:['#fffceb','#ffefc8','#f9cb87','#c4794a'],
 creamWing:['#fffbd1','#ffde7c','#fcb846','#cf642a'],
 comb:['#f5573e','#cb1d24','#7f1d27'],
 plume:['#5e403f','#392e3a','#1e2236'],
 sun:['#fffaba','#ffd16c','#f79424'],
 pumpkin:['#ffdc71','#ff9a23','#f45c16','#be2d15','#991e1a'],
 lime:['#e3f988','#afda45','#76af36','#328044','#196043'],
 grass:['#538348','#8bbb43','#c8df67'],
 forest:['#589f48','#338151','#20664f','#165146'],
 olive:['#c6dc52','#7db93f','#468336','#245535'],
 autumn:['#ffd44c','#ff972b','#e2541a','#bd3520'],
 stoneBlue:['#9ed0bb','#6a9d97','#416c71','#214554'],
 river:['#67afa0','#4ec9bd','#3cb3bc','#278caa','#266b96'],
 dusk:['#ffeac4','#ffc581','#e77140','#a93b28'],
 plumwood:['#892f21','#c37439','#f6b959','#a34e30','#783225'],
 brown:['#6b4029','#b36634','#85482d','#3c2531'],
 sage:['#209684','#15746d','#0c4b51'],
 silk:['#feeea1','#efbd58','#d79641'],
 stone:['#fff6d6','#fce2ab','#dca569'],
 ivory:['#fdf8e6','#eee3c5','#b99f83'],
 pot:['#672f24','#ae5434','#e89b55','#bf653c','#6c2f20'],
 rim:['#103f47','#31756e','#87c2af','#4d9486','#134b50'],
 timber:['#773821','#b65e2c','#edaf59','#df9244','#9f4d25','#6f3323'],
 maple:['#ffd986','#e6ab5d','#d0924d','#bb7338'],
 plum:['#9f4155','#7c2648','#4c2038'],
 sky:['#62bdd4','#a4ddde','#f2ecbd','#ffe5ab'],
 far:['#67ada2','#b5d0a8'],near:['#297c79','#6da581'],
 tile:['#498386','#315863','#1c384e'],
 gold:['#fff0a2','#edac4a','#b86c29'],floor:['#e9b675','#f4cd8d','#eeac67'],
 column:['#812236','#c34a31','#df633d','#9e3023','#712027'],
 skin:['#fff3c8','#ffdaa9','#f8bc88','#df8d61'],ear:['#ffdfad','#f19066'],
 blush:['#ef785f','#fa977e','#ffc397'],hair:['#342734','#4d3841','#241e2b'],
 eye:['#241c2a','#2a1c25','#905132'],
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

export function garden(id,on=false,uid='garden'){
 if(typeof id!=='string'||!scenes.includes(id))return ''
 // Prefix CSS animation names and all local paint references per scene, state and caller.
 const safe=Array.from(String(uid),c=>/[a-z0-9-]/i.test(c)?c:'_'+c.codePointAt(0).toString(16)+'_').join('')
 const prefix='gd'+scenes.indexOf(id)+(+!!on)+'_'+safe+'_',names=new Map()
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
 const band=(d,width,color,s=ink,w=2)=>l(d,s,width+w*2)+l(d,color,width)
 const gleam=(x,y,s=1)=>stamp('gleam',()=>p('M0-13Q2-2 12 0Q2 2 0 13Q-2 2-12 0Q-2-2 0-13Z','#fff9d5'),x,y,s)
 const wind=(x,y,z=1)=>stamp('wind',()=>l('M-81 0H19C54 0 49-30 31-24Q22-21 25-14M-52 10H74M57 20H12M-63-14H-18','#fff8d0',4.2),x,y,z)
 const stripe=(x,y,w,h)=>r(x,y,w,h,2,shade('gold'),earth,2)
 const rad=Math.PI/180
 function leafy(x,y,z=1,angle=0,tone='olive'){
  return stamp('leaf'+tone,()=>p('M0 0Q-34-8-5-61C-1-42 30-21 0 0Z',shade(tone,'d'),deep,1.6)+
   l('M1 4Q-5-17-5-44M-3-21L6-31M-4-14L-11-25','#e3ed97',1.45),x,y,z,angle)
 }
 function tuft(x,y,z=1){
  return stamp('tuft',()=>p('M-19 1Q-27-6-40-14Q-23-17-14-7Q-14-21-26-34Q-9-29-4-11Q1-36 13-42Q8-26 8-12Q25-30 41-25Q26-19 22-8L37-12L23 2Z',shade('olive'),deep,1.7)+
   l('M-13 0L-22-9M-4-3L-10-19M3-3L6-22M12-3L25-17','#d3ed70',2.3),x,y,z)
 }
 function canopy(x,y,z=1,season='autumn'){
  return stamp('crown'+season,()=>p('M-102 4Q-108-17-86-28Q-82-53-43-52Q-13-80 5-64Q25-72 35-54Q77-57 75-30Q110-19 101 12Q86 24 59 19Q37 37 16 25Q-15 38-37 22Q-61 31-79 16Q-96 17-102 4Z',shade(season),earth,2.2)+
   p('M-90-16Q-80-42-48-38Q-38-50-19-44Q14-62 30-46Q44-52 59-40Q37-39 36-24Q8-37-10-19Q-48-30-61-12Q-75-24-90-16Z','#fff89c69')+
   p('M-82 5Q-70-11-47 0Q-26-17-4 2Q19-7 34 4Q68-11 91 2Q79 23 46 13Q22 28 5 15Q-25 31-43 9Q-68 24-82 5Z','#76373340')+
   l('M-51-14L-62-24M-55-18L-54-27M-13-42L-23-49M-5-41L2-50M58-12L69-23M56-13L57-22','#fff49691',2.8),x,y,z)
 }
 function autumnYard(){
  const fence=stamp('fence',()=>p('M-12 144L-12 91L-4 81L12 85V146Z',shade('timber','h'),earth,2.4)+
   l('M-7 95V135M4 99V118',pale,1.6))
  const trunk=stamp('trunk',()=>p('M-10 154C-1 132 14 135 16 105Q22 56 13 27L-14 12L-1 2L31 26L33 53L60 25L98 9L103 19L69 39L38 73L47 127Q76 143 91 156Z',shade('brown','h'),earth,2.8)+
   l('M26 45L32 75L25 113L12 132M39 87L39 111L53 135M45 57L76 30','#eda555',2.1))
  return mountains()+roof(306,103,.92)+canopy(452,100,.83,'forest')+
   r(0,127,640,233,0,shade('field'))+r(0,136,640,18,0,shade('grass'))+
   rep(16,i=>g(7+i*43,0,fence))+
   r(0,108,640,15,3,shade('wood'),earth,2.3)+l('M0 111H640','#ffda8e',1.9)+
   g(-2,0,trunk)+mirror(640,g(-12,-4,trunk,.91))+canopy(38,36,1.22)+canopy(128,17,.84)+
   canopy(575,21,1.03,'forest')+
   tuft(42,169,.88)+tuft(101,146,.59)+tuft(587,156,.76)+tuft(11,319,1.35)+
   tuft(593,343,1.18)+tuft(627,347,.86)+flower(590,304,.94)+flower(620,321,.79)+
   l('M81 192H117M46 261H151M408 305H445M199 275H228M553 185H619M402 341H526','#fff0b1',3.7)+
   p('M0 279Q118 330 95 355L168 360H0ZM640 242L474 286L523 288L417 311L497 316L386 360H640Z','#b662322a')+
   rep(4,i=>stamp('sand',()=>e(-2,3,5,2.2,'#ac6945')+e(-15,-1,3.5,2.1,'#ca884e')+
     e(10,-4,3.4,1.6,'#a86f4a')+l('M-6 0H2',cream,1.8),[72,268,399,542][i],[221,351,247,274][i],1.25,i%2?13:-4))
 }
 function toe(){
  return stamp('foot',()=>band('M0-27L-1-3L13-1M0-3L10 3M-1-3L-8-1',4.5,'#ed8c27',earth,1.24)+
   l('M0-13V-8M0-3L7-2','#ffcf65',1.7))
 }
 function brightEye(x,y,z=1){
  return stamp('eye',()=>dot(0,0,7.4,shade('eye'),ink,1.3)+dot(-1.7,-2.6,2.8,'#fffef1')+
   dot(3.6,1.1,1.3,cream)+l('M-3 5Q0 6 2 4','#c78959',1.1),x,y,z)
 }
 function hen(){
  const tail=p('M-53-121C-83-173-122-186-115-151Q-135-151-124-123Q-135-113-109-92C-131-73-94-61-71-76Z',shade('plume'),ink,3)+
   l('M-107-159Q-86-135-80-116M-113-139Q-99-119-93-101M-117-112L-101-102','#de935b',3.1)
  const wing=p('M20-108C28-66-34-56-70-66Q-83-69-80-82Q-98-88-91-102Q-108-117-84-128C-41-144 6-136 20-108Z',shade('pot','d'),earth,2.8)+
   p('M-88-108C-80-137-4-134 4-109Q2-98-13-102Q-20-89-38-99Q-47-87-66-101Q-78-96-88-108Z','#ee9046')+
   l('M-78-103Q-68-103-59-108M-74-82Q-47-78-27-91M-81-119Q-49-135-21-122M-57-75Q-29-70-1-85','#ffd987',2.7)+
   l('M-81-82L-67-82M-89-103L-82-101M-45-103L-38-107M-21-109L-15-113',earth,2.1)
  const body=p('M-100-119Q-56-163 15-140L36-173L96-157C117-97 88-24 9-23Q-86-21-100-119Z',shade('feather','d'),earth,3.4)+
   p('M-65-60Q25-2 88-92Q68-36 10-30Q-32-28-65-60Z','#e6a95880')+
   l('M28-67q7 9 15-1M54-78q7 8 13-2M35-84q6 8 12-2M-9-42q6 6 12-1','#cf864b',2.5)
  const comb=p('M-33-26C-57-55-27-63-21-52C-21-79 9-70 8-55C29-74 40-49 23-28Z',shade('comb'),wine,3)+
   l('M-35-51Q-40-49-36-43M-13-59Q-6-62-4-57M18-53L22-48','#ffb48a',3)
  const head=comb+e(37,34,12,26,shade('comb'),wine,2.3,-17)+
   p('M-40-8C-34-64 39-58 45-6Q53 22 32 40L25 52L15 47L4 64L-5 51L-19 57L-25 45L-45 51Q-40 33-55 37Q-41 21-40-8Z',shade('feather'),earth,3)+
   p('M38 1L63 12L37 20Q42 9 38 1Z',shade('honey'),earth,2.5)+l('M41 12H58',earth,1.9)+
   e(2,13,13,7,shade('blush'),null,0,6)+brightEye(14,-2,1.44)+
   l('M4-20Q11-25 20-21M-25-8Q-21-3-27 5',earth,2.8)+
   l('M-11 13L-7 16M-2 12L1 15M9 13L11 16',cream,1.8)
  return mirror(0,g(-24,-5,toe(),1.72,-7)+g(28,-4,toe(),1.65,8)+tail+body+
   track(wing,[[0],[38,1,-4,4],[73,2,-2,2],[100]])+
   track(head,[[0,61,-161,-5],[25,62,-157,7],[43,59,-167,-8],[82,67,-151,11],[100,65,-149,14]]))
 }
 function chickFace(tone='yolk'){
  const dark=tone==='russet'
  return stamp('head'+tone,()=>p('M-30 3C-31-10-26-21-14-27L-23-37Q-10-41-5-34Q-5-44 5-42L8-31C29-28 37-5 28 11Q18 31-4 28Q-29 25-30 3Z',shade(tone,'c'),earth,2.5)+
   p('M-23 11Q-4 18 8 6Q23 2 29 10Q25 29-2 27Q-20 25-23 11Z',shade('creamWing'))+
   l('M-13-24Q-1-30 13-23',dark?'#f6ad68':cream,2.4)+
   e(0,9,9.6,5.2,'#f8874d')+l('M-4 8L-1 11M2 8L4 10','#ffe19c',1.5)+
   p('M27-1Q39-2 46 7Q38 13 26 12Q30 7 27-1Z',shade('honey'),earth,1.75)+
   l('M29 7L42 7',earth,1.5)+brightEye(12,-5,1.02)+
   l('M5-18Q10-21 14-19','#96542f',1.7))
 }
 function chickBody(tone='yolk'){
  const dark=tone==='russet'
  return stamp('fluff'+tone,()=>p('M-23-14Q-55-40-53-16L-44-10Q-63-6-36 6Z',shade(tone),earth,2.3)+
   p('M-40-5Q-30-31 12-27C53-25 53 23 10 30Q-43 34-40-5Z',shade(tone,'d'),earth,2.5)+
   p('M-31 13Q7 24 24-15Q42-7 35 10Q18 43-31 13Z',shade('creamWing'))+
   (dark?l('M-33-5Q-5-8 0-24M-24 3Q0-5 6-18','#5e332a',4):'')+
   p('M7-1Q10 20-25 15Q-39 14-32 6Q-44 2-33-8Q-16-17 7-1Z',shade(dark?'pot':'honey'),earth,2.2)+
   l('M-27 6Q-20 11-11 6M-30-3Q-21-8-13-5',pale,1.8))
 }
 function corn(x,y,z=1,a=0){
  return stamp('seed',()=>p('M-6 0Q0-8 7-2Q4 6-6 0Z',shade('silk'),earth,1.35)+l('M-3-1L1-2',cream,1.1),x,y,z,a)
 }
 function chick(){
  // Keep all five of the yard's chicks, including the cinnamon-coloured one.
  const birds=[
   [56,175,177,177,.74,'yolk'],[196,178,302,187,.76,'honey'],
   [129,245,236,271,.85,'russet'],[66,328,142,323,.87,'honey'],[264,340,342,327,.92,'yolk']
  ]
  const family=birds.map(([x,y,X,Y,s,tone],i)=>{
   const a=6+i*3,b=71+i*4
   const travel=[[0,x,y],[a,x,y],[b,X,Y],[100,X,Y]]
   const beats=(phase=0)=>[[0],[a],...Array.from({length:6},(_,j)=>{
    const k=(j+phase)%2
    return [f(a+(b-a)*(j+.5)/6),k?-3:4,k?0:-6,k?-15:22]
   }),[b],[100]]
   const feet=(j,h)=>g(j,-2,track(toe(),beats(h)))
   const bob=track(g(0,-42,chickBody(tone))+g(17,-69,chickFace(tone)),[
    [0],[a,0,0,2],[a+12,0,-4,-2],[a+24,0,0,3],[a+36,0,-4,-2],
    [a+48,0,0,1],[b,0,-2,-4],[100,1,-4,-8]
   ])
   return track(g(0,0,shadow(2,2,34,7,.25)+feet(-12,0)+feet(11,1)+bob,s),travel)
  }).join('')
  const grains=rep(10,i=>corn([65,86,119,183,102,135,125,194,212,115][i],
   [191,192,214,185,270,294,278,211,207,251][i],.85,i%3*32))
  return autumnYard()+grains+shadow(480,252,116,18)+g(480,254,hen())+
   pulse(l('M369 135L351 132M369 121L354 110M387 115L384 99',cream,4),10,37)+family
 }
 function peck(){
  // Follow the same kernel from the scrape to the tip of the raised bill.
  const kernel=stamp('kernel',()=>p('M-6 1Q-3-8 5-6Q10 3-2 5Z',shade('sun'),earth,1.4)+l('M-2-1L2-4',cream,1.1))
  const dirt=p('M23 4Q26-4 38-5Q41-11 51-10L59-6L64-3L71-2L75 4Z',shade('dirt'),earth,1.5)+
   l('M42-7L47-9M35-3L36-4M51-7L56-5',pale,1.6)
  const cover=track(dirt,[[0],[15],[31,-62,3,0,1,.38],[45,-91,5,0,1.32,.24],[100,-91,5,0,1.32,.24]])
  const dust=rep(5,i=>track(dot(0,0,1.42+i%2,chest,earth,.6),[
   [0,47,-5,0,1,1,0],[15+i*2,47,-5,0,1,1,0],[22+i*2,28-i*7,-14-i*2,0,1,1,1],
   [32+i*2,-6-i*12,0,0,.8,.8,1],[49+i,-9-i*12,3,0,.48,.48,0],[100,-9-i*12,3,0,.48,.48,0]
  ],true))
  const back=track(toe(),[[0,-13,-2],[30,-13,-2],[36,-24,-6,9],[43,-40,-2],[100,-40,-2]])
  const foot=track(toe(),[[0,13,-2],[10,31,-11,-29],[15,36,-3,-31,1,1.22],
   [30,6,-2,5],[44,6,-2],[48,-5,-7,7],[52,-14,-2],[100,-14,-2]])
  const chestFeathers=track(chickBody(),[[0,0,-42],[13,0,-45,-3],[32,0,-43,2],[48,-28,-42],
   [64,-28,-43,29],[69,-28,-43,29],[87,-28,-42,-3],[100,-28,-42]])
  const held=reveal(g(47,8,kernel),64,64.1)
  const head=track(chickFace()+held,[[0,18,-69,7],[16,23,-68,15],[32,21,-67,12],[48,-4,-67,8],
   [64,24,-44,50],[69,24,-44,50],[86,-7,-73,-11],[100,-7,-70,-8]])
  const grain=g(48.08,-2.85,reveal(kernel,64,64.1,false))
  const scratch=reveal(l('M17 5L45 3M8 8L29 7M21 11L46 9','#d58c39',1.5),19,31)
  const action=pulse(l('M62-11L69-16M66-5L74-6M64 0L71 3',cream,2.1),62,76)
  const detail=track(shadow(0,0,39,6,.29),[[0],[31],[48,-28],[100,-28]])
  const ground=p('M0 236Q108 202 267 241Q418 183 640 252V360H0Z',shade('field'))+
   p('M0 229Q136 188 258 229Q124 198 0 267Z','#f4c16b')+
   tuft(53,197,1.6)+tuft(547,206,1.14)+tuft(600,187,.85)+flower(543,172,1.25)+
   l('M62 263H160M493 271H592M371 338H509','#fff0bc',4)+
   rep(4,i=>corn([495,550,483,390][i],[311,291,327,341][i],1.38,[8,-17,38,11][i]))
  return autumnYard()+ground+g(309,293,detail+back+scratch+grain+cover+foot+dust+chestFeathers+head+action,2.33)
 }
 function boulder(x,y,z=1,a=0,moss=false){
  return stamp(moss?'moss':'pebble',()=>e(0,15,105,69,'#1846508a')+
   p('M-98 10Q-98-42-37-56Q11-75 63-40Q106-11 89 34Q63 83-29 63Q-95 50-98 10Z',shade('stoneBlue','d'),deep,2.8)+
   p('M-92-14Q-72-47-38-47Q2-71 57-38Q100-2 45 24Q16 45-29 18Q-82 22-92-14Z','#b8d0ad74')+
   l('M-76-22Q-33-56-2-52M25-50L50-39','#fdf4c3',3.4)+
   l('M-74 19L-45 26L-21 22M-24 29L-8 36M31 37L43 32M57 31L78 9','#3c7776',3)+
   (moss?p('M-54-34Q-48-57-27-57Q-14-72 14-59Q40-68 60-35Q69-14 44-19Q16 5-5-11Q-43 6-54-34Z',shade('olive'))+
     l('M-37-33q7-9 12-3M4-30q8-14 15-6M28-23L31-29','#c9dc69',3)+tuft(24,-55,.8)+leafy(-26,-45,.65,-44):''),x,y,z,a)
 }
 function ripples(x,y,z=1){
  return stamp('ripples',()=>l('M-95-1Q-67-18-18-13M9-11Q60-14 83-4M94 3Q72 15 27 15M-9 14Q-48 18-79 8',cream,3.5)+
   l('M-115 6Q-110 12-88 14M-80 18H-38M49 19Q83 17 100 10','#8bf1e7',3.2),x,y,z)
 }
 function riverYard(){
  const bridge=p('M379 104V49H623V105H576C553 60 454 60 430 104Z',shade('ivory'),deep,2.6)+
   p('M430 104C454 59 553 59 576 104H565Q516 63 441 105Z','#887663')+
   r(372,44,258,13,1,shade('stone'),deep,2)+l('M382 63H615M391 80H452M556 80H616M412 80V99M470 59V76M506 59V70M549 59V80M596 80V99','#996f4f',1.6)+
   r(377,28,249,9,2,shade('stone'),earth,1.8)+
   rep(6,i=>stamp('bridgePost',()=>r(-6,-23,12,25,3,shade('ivory'),earth,1.8)+dot(0,-23,6.6,shade('stone'),deep,1.7),383+i*47,43))
  const bank=rep(5,i=>boulder([32,85,209,340,617][i],[107,103,104,105,100][i],[.43,.29,.5,.47,.49][i],i*4-9))
  return g(0,-14,mountains(true))+roof(223,59,.66)+bridge+
   r(0,100,640,260,0,shade('river'))+
   p('M0 100H640V117L596 131L569 129L588 105L431 102L460 115L405 114L429 122L369 118L255 125L0 112Z','#154a533f')+
   bank+tuft(560,113,.69)+tuft(320,117,.52)+
   l('M0 135H89M133 130H251M335 122H422M479 143H566M573 137H612M21 305H91M472 298H513M212 342H408M343 323H392M489 331H518','#c1f1cc',3.2)+
   l('M365 138H462M153 148H197M491 122H513M470 214H541M58 232H114M85 325H114M117 320H206M373 340H454','#6bddcf',4.5)+
   boulder(3,332,.78,15,true)+boulder(69,345,.48,14)+boulder(637,343,.52,-6,true)+
   tuft(70,337,1.12)+tuft(609,357,.94)+canopy(56,14,.9)
 }
 function acorn(){
  return stamp('skipper',()=>p('M-18-10Q-34-3-32 11M17-12Q32-15 34-27','none',earth,5)+
   dot(-32,11,5,shade('dusk'),earth)+dot(34,-27,5,shade('dusk'),earth)+
   e(0,4,24,15,shade('pot','h'),earth,2.6)+
   p('M-28-31Q-37 2 2 9Q34 5 27-30Z',shade('sun'),earth,2.7)+
   p('M-30-26C-41-56 27-61 32-32Q6-22-30-26Z',shade('pot','d'),earth,3)+
   l('M-23-35L-18-39M-13-39L-9-43M4-40L8-44M18-38L20-40M-27-31Q-5-27 22-34','#f7b45e',2.5)+
   band('M-2-52L-8-62',5,chest,earth,1.6)+leafy(-4,-56,.4,-71)+
   dot(-7,-14,4.5,ink)+dot(17,-16,4.4,ink)+dot(-8,-15.5,1.5,cream)+dot(16,-17.4,1.5,cream)+
   l('M3-10Q6-4 11-11',wine,2.3)+e(-16,-7,4.6,2.7,'#eb7d4a')+e(23,-9,3.4,2.2,'#eb7d4a'))
 }
 function greenBoat(){
  const hull=p('M-137-16Q-40-76 143-29Q81 61-38 27Q-99 17-137-16Z',shade('lime'),deep,3)+
   p('M-119-14Q-57-48 126-26Q18 18-119-14Z','#50843e')+
   l('M-115-16L92-25','#92d64c',3)
  const leaf=p('M-137-15Q-23 8 143-29Q105 36 12 35Q-85 36-137-15Z',shade('olive'),deep,3.2)+
   l('M-122-10Q-17 21 125-20','#ecf978',3)+
   l('M-77 2L-61 14M-50 7L-34 23M-18 8L-5 27M13 8L22 28M42 4L52 21M71-1L80 16M97-9L105 5','#b6dc4e',2.4)
  const sail=band('M4-12V-144',7,chest,earth,2)+
   dot(4,-144,6,shade('sun'),earth,2.2)+band('M-3-130H107M-3-36H107',5.5,'#bd8748',earth,1.7)+
   p('M7-126H103Q130-79 103-40H7Q19-84 7-126Z',shade('silk','d'),earth,2.5)+
   p('M7-126H103L107-117H12ZM13-50H108L103-40H7Z','#c84c2d')+
   p('M100-115Q118-80 100-53L89-54Q109-84 91-116Z','#f7aa49')+
   l('M13-116Q24-83 14-52',cream,3.2)+g(61,-83,boss(0,0,2.04))+
   flower(61,-83,1.54)
  return hull+sail+g(-52,-22,acorn(),1.01,-4)+leaf+band('M-137-15L-153-23',6,'#abca54',deep,1.6)
 }
 function holdingLeaf(){
  const wrist=mirror(0,g(97,-16,sleeve(),.87,7))
  const palm=p('M-102-42L-77-40Q-49-75-14-46L13-25Q20-14 14-7C27 11 11 33-20 22L-58 11L-97 8Z',skinFill(),line,2.7)+
   p('M-56-12Q-18-17 20 4Q20 26-16 24Q-29 23-55 9Z',shade('skin'),line,2.3)+
   l('M-43 4Q-23 18-1 12M-52 9Q-39 12-30 11M-37 15L-24 17','#c47950',2)
  const finger=p('M-68-46Q-44-62-13-47L11-37C35-29 30-6 4-8L-22-16Q-40-6-55-10',skinFill(),line,2.7)+
   p('M6-33Q24-31 21-20Q14-14 3-21Z','#ffefca','#c57b55',1.6)+
   l('M-7-21L-5-32M-11-26L-10-33','#c87b5a',1.9)
  return [wrist+palm,finger]
 }
 function fish(){
  return stamp('fish',()=>p('M-24-3L-48-24Q-56-6-48 1L-51 21L-22 9Z',shade('red','d'),wine,2.1)+
   p('M-29 0Q-8-34 32-6L43 1Q20 26-11 19Z',shade('red'),wine,2.4)+
   p('M-14 16Q13 11 24-8Q4-14-3-10Z','#ffdc88')+
   p('M-6 7L-20 24Q-6 26 9 8Z',shade('honey'),wine,1.8)+
   dot(26,-4,4.6,ink)+dot(27,-5,1.5,cream)+l('M1-16L-7-22L9-20',wine,2.7))
 }
 function leafBoat(){
  const drift=[[0,266,168,-3],[8,266,168,-3],[36,258,230,0],[43,258,230],[51,263,223,1],
   [60,279,226,-2],[85,352,231,1],[100,391,224,-1]]
  const grip=[[0,105,166],[8,105,166],[36,98,220],[43,98,220],[55,54,182,-9],[70,-57,143,-12],[100,-57,143,-12]]
  const [palm,finger]=holdingLeaf()
  const swish=track(ripples(0,0),[[0,258,259,0,1,1,0],[34,258,259,0,1,1,0],[44,258,259,0,1.25,1.2,1],
   [68,260,259,0,1.9,2.5,.37],[83,260,259,0,2.2,2.9,0],[100,260,259,0,2.2,2.9,0]])
  const minnows=track(fish()+g(35,31,fish(),.71,-8),[[0,393,291,2],[48,397,291,2],[57,423,282,-10],[78,479,279,12],[100,549,264,-18]])
  const shade=track(e(0,0,129,13,'#0d464b'),[[0,266,262,0,.8,1,.29],[36,258,260,0,1,1,.66],[48,262,255,0,1,1,.65],[76,325,260,0,1,1,.51],[100,390,254,0,1,1,.58]])
  const wake=track(ripples(0,0,1.29),[[0,258,258,0,.9,1,0],[33,258,258,0,.9,1,0],[39,258,258],[55,272,254],[83,346,259],[100,392,254]])
  return riverYard()+minnows+shade+swish+wake+track(palm,grip)+track(greenBoat(),drift)+track(finger,grip)+
   pulse(gleam(143,252,1.3)+gleam(359,267),36,63)
 }
 function maple(x,y,z=1,a=0){
  return stamp('maple',()=>p('M-5 4L-27 1L-19-6L-38-24L-16-21L-21-34L-7-25L0-49L10-25L25-36L22-22L38-23L22-7L28 2L3 4L3 19L-2 19Z',shade('autumn'),wine,2.1)+
   l('M0 7V-35M-1-4L-24-16M1-4L26-16M0-10L12-21M-1-10L-12-20','#f8d265',2),x,y,z,a)
 }
 function foldedBoat(){
  // Looking down on the same leaf. Its sail is furled across the hull.
  return p('M-83 0Q-17-84 87 0Q5 76-83 0Z',shade('lime'),deep,2.9)+
   p('M-72 0Q-9-58 77 0Q18 43-72 0Z','#428e32')+
   p('M-73 0Q0 34 80 2Q9 68-73 0Z','#95c32d')+
   l('M-78 0Q-21 37 68 7M-50-17Q-1-45 51-12','#ceed73',2.7)+
   l('M-83 0H74M50-2L65-9M51 1L61 10M44-1L51-16M42 1L51 15','#d8f56d',2.1)+
   band('M-82 0L-100 0',5,'#86b638',deep,1.7)+
   g(-31,7,acorn(),.68,-6)+
   g(18,0,band('M-28-23H26M-30-10H27',4.7,chest,earth,1.4)+
    r(-26,-21,49,12,4,shade('silk'),earth,1.8)+l('M-14-21V-10M13-21V-10',wine,3.1)+
    band('M-25-39L-25-4',5,chest,earth,1.4)+dot(-25,-39,4,gold,earth,1.5),1,91)
 }
 function flowing(){
  const paths=[
   'M-22 86Q103 54 169 166C209 239 233 267 309 264C412 266 439 194 489 148Q539 102 659 131',
   'M-22 155Q67 125 138 212C200 288 255 322 330 311C459 294 451 210 554 173Q598 152 660 159',
   'M-14 45Q133 9 197 120C249 208 260 223 315 222C413 220 428 124 466 106Q566 40 666 95',
   'M-9 202C142 190 158 357 313 350C453 352 499 233 570 221Q609 209 664 211'
  ]
  const bands=paths.map((d,i)=>fade(i%2?.42:.33,l(d,'#75e4c6',28))).join('')
  const knots=paths.map((d,i)=>'<g stroke-dasharray="'+(17+i*5)+' 21 '+(35-i*5)+' 37">'+l(d,i%2?'#aaf1df':'#e2ffd1',2.8)+'</g>').join('')
  const tint=p('M0 23Q215-34 258 122Q145 5 0 91ZM0 336C88 324 106 337 138 360H0ZM445 0C465 24 560 59 640 26V0Z','#1b645f88')
  const shore=boulder(13,324,.79,4,true)+boulder(94,355,.66,12)+boulder(167,373,.54,-3)+
   boulder(578,-11,.74,7)+boulder(633,58,.44,8)+
   boulder(565,349,.69,-4)+boulder(640,305,.84,-19,true)+tuft(47,317,1.13)+tuft(613,322,1.27)+
   tuft(523,353,.82)+maple(105,346,.59,-40)+maple(612,42,.52,27)
  const ripple=fade(.78,l('M209 94Q178 130 236 186Q318 251 393 172Q422 155 424 116','#dbfccc',4.1)+
    l('M228 78Q267 41 303 50M363 57Q385 57 406 79M200 145Q199 154 214 169M414 158L408 168',cream,3))
  return r(0,0,640,360,0,shade('river'))+tint+bands+knots+shore+
   boulder(302,112,1.07,3,true)+ripple+maple(351,99,.57,17)+
   l('M14 9Q138-15 182 18M404 53Q424 21 471 14M397 45Q406 33 421 25','#aff7c3',3)
 }
 function current(){
  const route=[
   [0,99,102,23],[6,101,103,24],[16,136,132,45],[28,174,193,52],
   [39,219,247,34],[50,269,270,13],[60,326,275,-3],[70,381,264,-23],
   [80,430,232,-40],[89,482,185,-38],[100,546,155,-14]
  ]
  const wake=l('M-65 24Q-47 39-17 44M-81-20Q-75-28-54-35M4 43Q45 38 67 24',cream,3)+
    l('M-81 24L-120 39M-78-20L-109-36','#a5f8e4',3.3)
  const escort=track(e(0,0,25,18,'#114c6b75')+maple(0,6,.67,-28),[
   [0,32,194,12],[9,46,198,32],[24,83,234,104],[42,151,293,168],
   [57,213,321,191],[72,275,327,221],[85,346,318,278],[100,440,274,293]
  ],true)
  const boat=track(e(-4,5,85,37,'#14373f85')+wake+foldedBoat(),route,true)
  const spangles=pulse(gleam(202,181)+gleam(242,208,.7),17,51)+pulse(gleam(393,213,1.18)+gleam(421,172,.75),50,87)
  return flowing()+escort+boat+spangles
 }
 function calyx(dry=false){
  return stamp(dry?'dryCap':'cap',()=>p('M-5-5L-5-27L5-27L8-2Z',shade('brown','h'),earth,2.4)+
   p('M-4-26Q2-32 5-26Q1-23-4-26Z',pale,earth,1.6)+
   p('M-44 0Q-25-20-8-9Q-13-32 19-18L10-9Q33-17 45 2Q25 12 10 4Q13 17-11 25Q-28 11-15 3Q-33 11-44 0Z',
    shade(dry?'pot':'olive','d'),dry?earth:deep,2.7)+
   l('M-31-2Q-12-2-4-6L-9 13M1-4L28 0',dry?'#e69543':'#c6e269',2.4)+
   e(0,-6,8,4,dry?chest:jade,earth,1.5))
 }
 const skinShape='M-30-61C-57-63-84-38-81 1C-78 47-46 70-11 67Q3 74 16 66C51 69 77 39 81 2C85-45 54-62 29-61Q7-67-30-61Z'
 function persimmon(){
  return stamp('persimmon',()=>p(skinShape,shade('pumpkin','c'),earth,3.6)+
   p('M-79-4C-77-37-63-54-40-57Q-47-43-30-39C-8-35-14-13-38-4Q-56 3-79-4Z','#ffde624d')+
   p('M-64 40C-40 60 0 42 15 34Q60 32 78-14C85 21 54 70 20 63Q6 70-10 64Q-40 70-64 40Z','#b82a2180')+
   l('M45-42Q61-24 54-11M24 46Q29 54 14 64M-19 56L-12 63','#cc4726',2.4)+
   e(-43,-25,17,9,'#fff3a3',null,0,-34)+dot(-61,-5,4.6,'#ffe078')+dot(-29,-42,3.6,'#fffbd0')+
   g(0,-60,calyx()))
 }
 function orchardSky(){
  const wall=stamp('wall',()=>r(0,235,640,110,0,shade('stone'))+r(0,286,640,27,0,shade('wood'))+
   r(-3,212,646,18,0,shade('tile'),deep)+l('M0 235H640','#91694a',4)+
   rep(26,i=>stamp('cup',()=>e(0,0,11.6,9.3,'#476373',deep,1.9)+l('M-6-2Q0-6 6-2','#a6cbbc',1.6),25*i,222)))
  return mountains(true)+cloud(384,101,1.2)+roof(123,186,1.11)+roof(521,182,.89)+wall+
   r(0,299,640,61,0,shade('grass'))+tuft(73,320,1.3)+tuft(597,313,1.21)+
   flower(49,285,1.28)+flower(554,302,.86)+tuft(36,354,.87)+maple(204,338,.55,77)
 }
 function weaving(){
  const cane=pattern('braidStraw',34,18,r(0,0,34,18,0,'#d7883b')+r(0,0,17,8,3,shade('silk'),chest,1.3)+
   r(17,9,17,8,3,shade('silk'),chest,1.3)+l('M1 5H13M20 14H30',cream,1.3))
  const base=e(0,0,161,36,shade('pot'),earth,3.2)+e(0,1,148,28,shade('brown','h'),earth,2.3)+
   l('M-134-10Q-73-24 31-23Q103-23 136-9',gold,2.7)
  const front=p('M-157-3Q0 46 157-3Q145 78 104 87H-112Q-150 68-157-3Z',cane,earth,3.1)+
   band('M-157 0C-114 39 111 39 157 0',11,'#eab55f',earth,2.4)+
   highlight('M-147 3Q-111 20-51 23M-40 24Q36 29 93 19',2.3)+
   rep(9,i=>g(-145+i*36,f(27-1.42*(i-4)**2),l('M-2-5L2 6M2-6L6 5',earth,1.8),1,9*(4-i)))
  return [g(340,280,base),g(340,280,front)]
 }
 function harvestHand(){
  const arm=g(159,25,sleeve(),1,16)
  const palm=p('M171-8L126-5Q97-13 57-33L11-26L-27-16Q-42-12-34 1L-44 5Q-58 11-47 22Q-62 27-52 43Q-39 80 34 87Q77 94 109 72L161 55Q173 26 171-8Z',skinFill(),line,2.8)+
   l('M-34 1L1-4Q22-6 41-1M-47 22Q-19 12 5 14M-49 40Q-17 31 6 32M11-3Q0 17 16 41M35 15Q18 22 22 36','#c8774e',2.6)+
   p('M32 82L161 44L161 55Q104 65 83 82Q56 92 32 82Z','#c36b4180')
  const grip=p('M106 9Q96-6 79-17Q59-33 40-23C27-17 31-4 44 0Q73 8 65 25C66 45 43 60 8 57L-25 47Q-46 35-51 44Q-58 54-49 57Q-53 65-42 69Q-42 80-26 81Q-3 90 43 86Q71 88 97 73',shade('skin','d'),line,2.7)+
   p('M-46 58Q-19 72 4 73L-14 71Q-28 66-46 58ZM-40 69Q-16 81-7 79Q-17 81-40 69Z','#cb7042')+
   p('M36-12Q33-17 45-21Q54-23 57-18L53-6Q44-3 36-12Z',cream,'#c88660',1.6)+
   l('M-45 56Q-22 64-2 66M-39 68Q-16 77 7 76M-27 80Q0 85 8 83M65-11L60-4M84 21Q104 24 114 39M29 61Q46 64 55 55','#c5794d',2.3)
  return [arm+palm,grip]
 }
 function fruit(){
  // Pick one low fruit by hand, then let go inside the basket.
  const branch=p('M-9-1L111 12Q239 58 322 39Q430 33 467-4L521-4Q480 48 394 48L313 60L159 49L72 32L-8 47Z',shade('brown'),earth,3.1)+
   l('M35 27L92 22L176 38L221 42M283 53L345 45M390 38L446 29',gold,3)+
   band('M48 24L52 64M108 26L125 55M435 29L497 38L554 21L616 39',8,chest,earth,2.2)
  const leaves=canopy(47,26,1.18,'olive')+canopy(553,8,1.08,'autumn')+branch+
   g(126,98,persimmon(),.55,5)+g(562,83,persimmon(),.61,-4)+
   leafy(129,50,1.52,-111)+leafy(52,63,1.63,198)+leafy(96,36,.86,-23,'autumn')+
   leafy(421,43,1.63,130)+leafy(520,33,1.11,223)+leafy(615,43,1.41,204)+
   leafy(350,48,1.23,113)+leafy(292,43,1.55,-70)+leafy(254,47,1.35,-135,'autumn')
  const twig=track(leafy(11,0,1.54,62)+leafy(0,0,1.34,-92),[[0,308,50],[30,308,50],[50,311,57,4],
   [63,305,43,-3],[75,310,53,2],[90,308,50],[100,308,50]])
  const [back,front]=weaving(),[behind,thumb]=harvestHand()
  const motion=[[0,317,142],[31,317,142],[46,334,145,-11],[54,338,156,-12],[70,346,216,-4],[80,341,258],[100,341,258]]
  const reach=[[0,466,161,-7],[12,427,182,-10],...motion.slice(1,-1),[89,425,256,-3],[100,724,224,-8]]
  return orchardSky()+leaves+twig+back+track(behind,reach)+track(persimmon(),motion)+
    track(thumb,reach)+front+pulse(l('M298 70L277 86M331 65L344 78M283 61L267 67',cream,4.2),51,69)
 }
 function racks(){
  const weave=pattern('rafters',41,60,r(0,0,41,60,0,shade('plumwood','h'),earth,2.1)+
    l('M14 0V60M18 0V28',pale,2.2))
  const post=r(12,-8,27,372,3,shade('brown','h'),earth,2.8)+
   l('M26 38V324M30 81V219',gold,2)+r(8,30,35,27,3,shade('timber'),earth,2)
  return g(0,56,mountains(true))+roof(78,276,.94)+roof(543,277,.91)+
   p('M0 315L640 311V363H0Z',shade('field'),earth,2.3)+canopy(77,305,.91)+
   canopy(570,324,1.04,'forest')+r(0,338,640,23,0,shade('timber'),earth,2.3)+
   r(0,0,640,34,0,weave)+pair(post)+r(0,20,640,13,2,shade('plumwood'),earth,2.7)+
   r(5,44,630,23,9,shade('timber'),ink,2.6)+
   l('M11 52H627M27 59H219M256 59H543',pale,2.1)+
   pair(rep(3,i=>r(22+i*7,40,7,31,2,shade('silk','h'),earth,1.7)))
 }
 function cutFruit(dry){
  if(!dry)return stamp('peeled',()=>p(skinShape,shade('honey','d'),earth,3.4)+
   l('M-74-18Q-37 3 16-4T73-24M-77 3Q-33 24 4 18Q56 15 77-3M-64 30Q-37 48 16 41Q54 36 70 18','#ffdc758e',6.3)+
   l('M-73-19Q-20 13 66-17M-67 11Q-12 35 65 8M-51 38Q-17 54 52 33','#de721b',2.2)+
   l('M-62-31Q-58-45-25-50M-49-22L-16-18M-60-12L-44-7','#ffefad',3.4)+
   p('M-69 17Q-48 48-7 49Q51 49 76 0Q66 55 19 63Q-33 73-69 17Z','#b34a232d'))
  return stamp('wrinkled',()=>p('M-33-60Q-65-62-68-42L-77-36Q-84-20-75-11Q-89 1-76 20Q-78 38-59 43Q-59 57-40 58Q-25 71-10 65Q11 73 23 63Q38 67 50 53Q73 48 70 29Q86 13 77-3Q86-22 71-36Q73-53 42-58Q12-71-33-60Z',
     shade('raisins','c'),earth,4.3)+
   p('M-32-45Q-22-34-27-13C-34 3-24 20-28 37Q-42 19-41-1T-32-45M11-31Q2-11 12 15L4 48Q24 32 19 12T11-31M43-44Q57-28 48-1Q38 13 40 34Q64 19 58-9T43-44Z','#8632157d')+
   l('M-55-42Q-71-23-55 3Q-60 12-53 24M-31-42Q-20-24-28-9Q-33-4-27 4Q-21 13-26 30M-13-25Q-2-10-9 18M16-39Q26-18 18-7Q26 18 7 40M44-42Q57-24 50-13Q44 6 50 14M65-25Q58 1 64 10','#742c20',3.7)+
   l('M-61-36Q-67-24-61-11M-45-29Q-52-22-46-7M-42 1L-40 13M-21-35L-16-24M-15-5Q-20 8-13 15M8-15Q12-3 9 4M32-39L37-25M35-14Q28 6 31 19M50 27L45 33','#ffb254',3.6)+
   l('M-44 43Q-22 51-15 42M-7 54L5 51M15 46Q30 50 34 36M-67 27L-56 33','#70281f',3.3))
 }
 function dried(){
  const hanging=rep(3,i=>{
   const y=i===1?112:84,delay=5+6*i
   const cord=stamp('knot',()=>band('M-8 18Q-18-2-4-16Q11-25 14-6L7 18',5,pale,earth,1.9)+
    r(-9,11,18,9,3,shade('silk'),earth,2.2))
   const tie=band('M0 12V'+(y-17),5,pale,earth,1.8)+
    g(0,y-21,r(-10,-4,20,9,3,shade('silk'),earth,2)+l('M-8-3L-4 4M1-3L5 4',earth,1.5))
   const change=g(0,60,g(0,0,p(skinShape,'#be5b24'),.89)+reveal(cutFruit(false),delay+38,delay+58,false)+reveal(cutFruit(true),delay+20,delay+47))
   const shrink=track(change,[[0],[delay],[delay+28,0,0,0,.92,.93],[delay+56,0,0,0,.77,.8],[91,0,0,0,.69,.74],[100,0,0,0,.69,.74]])
   const cap=g(0,y,reveal(calyx(),delay+22,delay+50,false)+reveal(calyx(true),delay+21,delay+43),.87)
   const bob=track(g(0,y,shrink)+cap+tie,[[0],[delay],[delay+13,0,0,-5],[delay+28,0,0,2],
    [delay+44,0,0,-4],[delay+57,0,0,1],[91,0,0,-2],[100]])
   return g(128+i*192,55,bob+cord)
  })
  const gust=rep(3,i=>track(wind(0,0,1.01),[[0,11,101,0,1,1,0],[7+i*9,-34,120+i*53,0,1,1,0],
   [14+i*9,98,120+i*53,0,1,1,.89],[49+i*9,536,98+i*58,0,1,1,.94],
   [61+i*9,713,94+i*57,0,1,1,0],[100,713,94+i*57,0,1,1,0]],true))
  return racks()+gust+hanging
 }
 function patch(summer=false){
  const paling=stamp('paling',()=>p('M-15 276L-13 121L1 94L13 118L15 270Z',shade('timber','h'),earth,2.6)+
    l('M-9 120L1 104L8 118M-6 134V197M6 152V181',pale,2))
  return mountains()+roof(471,148,.91)+canopy(19,87,1,summer?'olive':'autumn')+
   canopy(600,117,.8,'forest')+r(0,172,640,188,0,shade('grass'))+
   rep(8,i=>g(5+i*90,0,paling))+
   band('M0 163Q75 168 174 159T379 158T641 162',9,'#daab59',earth,2.6)+
   rep(7,i=>stamp('tied',()=>band('M-14-6L14 7M-13 10L12-4',5,pale,earth,1.7),i*90+5,159))+
   p('M0 208Q52 178 123 211Q171 182 262 209Q323 187 374 213Q420 184 493 203Q563 188 640 218V360H0Z',shade('dirt'),earth,2)+
   l('M27 222Q89 195 135 222M492 220Q563 199 640 223','#ffd992',3.8)
 }
 function radishLeaf(x,y,z,a,tone='olive'){
  return stamp('mu'+tone,()=>p('M0-39Q-15-22-33-45Q-40-61-14-58Q-42-64-39-83Q-35-92-19-85Q-48-115-20-122Q-16-139 6-138Q29-141 28-122Q54-112 23-86Q43-92 44-72Q37-55 16-58Q41-49 27-35Q12-29 0-39Z',shade(tone,'d'),deep,2.6)+
   band('M0 0Q-6-53 3-91',8,'#bade5d','#4a6937',1.5)+
   l('M2-72L4-120M2-97L-19-113M4-92L24-109M1-68L-24-77M4-71L31-76M-2-43L19-47M-1-45L-21-48','#deed82',2.6)+
   l('M-14-124Q-7-133 5-132M-32-83Q-25-83-20-80','#eeefb2',2.2),x,y,z,a)
 }
 function radishTop(){
  return stamp('greens',()=>radishLeaf(-16,7,.88,-63,'forest')+radishLeaf(7,4,.79,15,'forest')+
   radishLeaf(-11,8,1.1,-33)+radishLeaf(4,2,1,1)+radishLeaf(-8,6,.68,-53))
 }
 function radishRoot(){
  return stamp('root',()=>p('M-23 1C-54 7-59 49-51 83Q-39 128-18 147Q-7 159-1 179Q7 164 5 153Q49 124 55 74C62 20 29 1 15 0Z',
    shade('radish'),earth,3)+
   p('M-26 7Q-49 22-33 91Q-30 113-14 126C-46 70-12 38-26 7Z','#ffffd8a6')+
   p('M32 10Q67 71 10 139Q57 102 51 59Q54 30 32 10Z','#707d5154')+
   l('M-44 72L-30 78M-43 82L-30 86M36 89L24 93M-14 113L-5 116M5 130L13 126','#b79260',2.4)+
   l('M-47 88Q-55 104-46 110L-44 124M33 119Q29 132 33 143M26 122Q18 134 19 146M-1 178Q2 189-3 195Q-7 203 2 209M-2 184L9 190M-5 156L-10 176',earth,2.8)+
   e(24,52,5,3,'#a2ae5f',null,0,-19)+l('M-5 10L-7 26M13 12L8 22M-22 40L-26 53','#5b9d46',2.2)+
   dot(34,99,3,chest)+dot(-14,134,2.3,chest)+dot(8,93,2.1,'#bb8c5a')+
   highlight('M-38 41Q-36 27-28 22M-43 57L-42 61',3.6))
 }
 function earthyPatch(){
  const bed=stamp('bank',()=>p('M0 280Q32 230 101 260Q170 236 252 283Q358 238 441 261Q562 233 640 275V360H0Z',shade('dirt'),earth,2.8)+
   rep(14,i=>stamp('soil',()=>p('M-19 6Q-14-4-2 2Q2-12 18-7L14 4Z','#ae5b2e')+
    l('M-9 3L-1 1M6-4L13-4','#ffbe6b',2.3)+dot(30,0,3.5,chest),i*48,307+i%3*15,1.13,i%2?-15:13))+
   l('M45 266Q75 256 112 274M158 268L214 279M502 264Q538 252 576 266','#f5b25d',3.4))
  const neighbor=stamp('nearMu',()=>radishTop()+radishRoot())
  return patch()+g(78,217,neighbor,.62,-14)+g(547,222,neighbor,.64,10)+bed
 }
 function gathering(){
  const arm=g(104,-26,sleeve(),1,17)
  const hand=p('M101-55L65-49Q41-65-8-53L-41-48Q-61-34-41-21L-46-11Q-43 17 17 15Q39 17 69 5L99 3Q114-28 101-55Z',skinFill(),line,3)
  const digits=p('M-34-27Q-52-19-40-10Q-51-7-41 1Q-46 8-22 10L18 13Q64 7 61-33Q46-45 22-31Z',shade('skin'),line,2.8)+
   l('M-39 0Q-15 5 2 2M-40-10Q-22-3 7-9M7 1Q13-4 11-7','#c4784e',2.1)+
   p('M68-43Q38-63 10-48L-23-41Q-42-36-35-23Q-23-11 10-21Q18-5 35-12L46-16',skinFill(),line,2.5)+
   p('M-27-37Q-39-31-26-24L-15-26L-15-38Z','#ffebcd','#c37e55',1.4)+
   l('M4-23Q12-25 10-34M55-10L67-5M28-44L40-46','#be6e45',2)
  return [arm+hand,digits]
 }
 function radish(){
  const [palm,digits]=gathering()
  const plant=palm+radishTop()+radishRoot()+digits
  const lift=track(plant,[[0,324,221],[14,321,213,-4],[26,328,217,4],[48,319,150,-10],[70,282,130,-49],[81,279,125,-55],[100,282,128,-54]])
  const aperture=e(324,268,71,23,shade('brown'),earth,2.8)+e(326,269,54,15,'#46242b')
  const clods=rep(7,i=>track(p('M-9 1Q-9-8 2-8L9 0Q8 7-5 8Z',shade('dirt'),earth,1.3),[
   [0,316,254,0,1,1,0],[27+i*3,309+i*8,254,0,1,1,0],
   [39+i*3,269+18*i,209+i%3*9,39,.93,.9,.91],[58+i*3,219+35*i,281+i%3*9,82,.71,.8,1],[89,216+36*i,289+i%3*9,92,.56,.71,.67],[100,216+36*i,291+i%3*9,92,.56,.71,.44]
  ]))
  const rim=p('M219 270Q252 251 273 266Q298 278 335 269Q371 272 391 261Q411 254 439 272Q464 312 389 339L365 363H212Q161 320 219 270Z',shade('dirt'))+
   l('M217 269Q247 251 276 269T340 271Q367 277 392 263Q412 250 437 271',earth,2.8)+
   l('M229 269Q247 261 258 268M341 278Q378 282 398 263M313 331L334 329','#fcbd72',3.7)+
   tuft(36,332,1.06)+tuft(572,339,.96)+tuft(618,322,.73)+maple(114,325,.72,85)
  return earthyPatch()+aperture+lift+rim+clods+pulse(gleam(401,259)+gleam(439,232,.66),75,98)
 }
 function broad(x,y,z=1,angle=0){
  return stamp('vineLeaf',()=>p('M0 0Q-27 26-58 8L-53 4Q-72 1-74-21L-64-18Q-79-26-86-55L-65-55L-55-61L-61-68Q-64-88-66-96L-44-92L-43-99L-22-93L0-133L12-103L24-96L28-102L42-89L63-94L58-77L64-76L56-59Q74-62 86-52L76-42L82-41Q77-21 64-18L71-9Q67 8 44 13Q20 21 0 0Z',
    shade('olive','d'),deep,2.5)+
   p('M0-3L-61-49L-19-29L1-111L13-37L63-51L8-11Z','#c4ee693d')+
   l('M0 6L1-113M-2-8Q-28-36-70-54M0-17L-28-70M3-25L29-66M1-5Q28-41 65-53M-42-39L-52-27M48-44L53-30M-1-66L-15-80M3-68L15-81',
    '#cdea75',3.2)+l('M-39-7L-58-16M23-7L52-17M24-25L35-28','#bee66a',2),x,y,z,angle)
 }
 function flowerOfVine(){
  return stamp('yellow',()=>rep(5,i=>g(0,0,p('M-5 2Q-25-10-6-40L0-48L7-39Q21-17 8 2Z',shade('sun'),chest,2.1)+
   l('M0-9L-4-30M3-13L7-26','#ed9620',2),1,72*i))+
   dot(0,0,15,'#ee8528',chest,1.7)+dot(0,-1,9,'#ffdb54')+dot(-3,-4,4,cream))
 }
 function growingCucumber(){
  const stripes=rep(6,i=>g(0,i*31,rep(3,j=>stamp('wart',()=>dot(0,1,2.9,'#28592d')+dot(-1,-1,2,'#c7e861'),-18+j*22+(i%2?5:0),32+3*(i+j),.84-j*.035))))
  const shape='M-29 19Q-17-6 4-1Q34-6 43 29C54 77 45 129 38 166Q30 224-13 219C-56 212-30 153-32 110Q-43 42-29 19Z'
  const fruit=p(shape,shade('cuke','h'),deep,3.4)+
   l('M-10 9Q-23 32-12 89T-16 188M14 13Q30 52 20 123T8 201','#a2da5c',3.8)+
   l('M-26 54Q-26 73-22 86M-20 97L-19 124M-24 189Q-25 201-17 205','#e0f7a5',3.4)+
   crop('textures',p(shape,'white'),stripes)+p('M-7 217L7 212L8 222L-4 232Z',shade('forest'),deep,2.2)
  const stages=[[0,.56,.4],[25,.56,.4],[56,.72,.67],[90,1,1],[100,1,1]]
  const green=track(fruit,stages.map(([t,w,h])=>[t,0,0,0,w,h]))
  const bloom=track(flowerOfVine(),stages.map(([t,w,h])=>[t,f(7-h*9),f(224*h),f(-23+29*h),f(1.32-.95*h)]))
  return g(245,86,green+bloom,1,5)
 }
 function tendril(d,start,stop){
  // Reveal along the length of each new curl. The connecting turns pass
  // behind the support, between the visible turns in front of it.
  const key=root('curl'+start)
  if(on)rules.push('@keyframes '+key+'{0%,'+start+'%{stroke-dashoffset:110}'+stop+'%,100%{stroke-dashoffset:0}}#'+root('plate')+' .'+key+'{animation:'+key+' 2.15s linear}')
  const draw=(stroke,w)=>'<path d="'+d+'" class="'+key+'" stroke="'+stroke+'" stroke-width="'+w+
   '" pathLength="100" stroke-dasharray="103 120" stroke-dashoffset="'+(on?0:110)+'"/>'
  return draw('#153d2c',13)+draw('#87bf32',8.5)+draw('#dcfa78',2.5)
 }
 function cucumber(){
  // The separate garden view is a warm-season observation.
  const field=patch(true)+r(0,0,640,360,0,'#fff4b762')+
   broad(98,294,.93,-72)+broad(536,292,1.14,46)+broad(374,390,.88,9)
  const stem='M21 371Q126 287 154 183Q174 89 281 75Q334 29 362-20'
  const plant=band(stem,18,'#5e962c',deep,3)+l(stem,'#b7da40',4.2)+
    band('M180 136L123 91M136 237L92 235M279 71L244 99M223 99L199 59',9,'#91b538',deep,2.4)+
    broad(123,92,.93,-37)+broad(86,232,.92,-48)+broad(314,44,1.01,44)+
    g(200,59,flowerOfVine(),.88,-28)
  const green='M290 68C316 80 304 166 347 179Q373 189 372 167'
  const rootStem=band(green,9,'#89bb33','#153d2c',2.2)+l(green,'#dcfa78',2.5)
  const support=r(439,-5,62,368,3,shade('bamboo','h'),earth,3)+l('M450 3V356M463 93V298','#f9db7b',3)+
   rep(2,i=>stamp('node',()=>r(-35,-7,70,14,5,shade('wood'),earth,2.5)+l('M-29-3H21',pale,2.3),470,i?275:35))
  const back=tendril('M517 221C524 199 430 219 426 189',28,37)+
    tendril('M518 174C523 155 430 163 426 137',47,57)+tendril('M516 123C529 100 425 111 427 85',67,77)
  const front=tendril('M372 167C375 144 356 148 359 171C366 222 505 257 517 221',5,28)+
   tendril('M426 189C422 162 510 206 518 174',37,47)+tendril('M426 137C423 113 506 150 516 123',57,67)+
   tendril('M427 85C426 66 456 68 490 78Q529 90 535 71C539 52 513 49 516 66',77,94)
  const corner=broad(618,365,.97,9)+broad(75,390,1.15,25)+g(584,308,flowerOfVine(),.72,23)
  return field+plant+rootStem+back+support+front+growingCucumber()+corner+
   pulse(gleam(531,128,1.28)+gleam(400,139,.73),69,96)
 }
 function streetFace(mom){
  const c=shade('skin','c'),hair=shade('hair','h')
  const ear=x=>g(x,6,e(0,0,13,15,shade('ear','d'),ink,2.7)+l('M-5-2Q1-10 7-3Q8 4 0 5','#b86747',1.9))
  const cheeks=fade(.70,e(-30,16,15,8,shade('blush','c'))+e(43,15,11,7,shade('blush','c')))
  const blush=l('M-36 16l2-5m4 6 2-4m5 5 2-4m58 3 2-5m4 5 2-5','#e48262',1.6)
  const bun=g(-47,4,e(-11,-4,23,25,hair,ink,2.5)+
    l('M-24-10Q-26 5-14 12M-17-19Q-28-5-8 9','#83594f',2)+
    band('M-36-6L-12-14',3.8,gold,earth,1.2)+dot(-37,-6,4,'#8de5c3',deep,1.3))
  const head=(mom?bun:'')+ear(51)+
   p('M-56 6C-64-32-41-51-4-52Q48-55 55-18L56 1Q62 26 44 39Q21 57-16 47Q-49 39-56 6Z',c,ink,2.6)+
   p('M-54-19Q-20-51 17-48Q40-46 56-20L56-6Q45-28 15-29L-40 8Z','#ec875e52')+cheeks+blush+
   p('M-54 18C-77-35-44-67-7-66Q22-68 32-55Q61-45 56-4Q45-25 19-35Q-2-35-25-15L-42 12Z',hair,ink,2.4)+
   p('M-44 6Q-40-13-8-34C-22-18-39 1-38 14L-44 17Z','#37212b')+
   l('M-40-34Q-13-56 13-47M-29-32Q-6-47 13-43M23-49Q40-46 47-31','#715058',2.1)+
   l('M-13-55L5-54M-40-25L-35-30','#98756b',1.4)+ear(-53)
  const nose=p('M12-1Q10 9 14 11Q20 15 21 10Q17 7 18 3Z','#e68761')+e(16,8,2.4,1.5,'#fff1d1')
  function eye(x,y,z){
   return g(x,y,
    p('M-11 2Q-6-12 4-9Q9-8 10 2Q6 9-3 8Q-10 7-11 2','#fff6df')+
    e(2,0,7.4,9,shade('eye'),ink,1.35)+e(-.25,-3.7,2.4,2.4,'#fff')+e(5,3,1.4,1.25,'#ffe494')+
    l('M-12 1Q-6-12 5-8Q9-6 10-2','#402632',2.65),z)
  }
  const brow=p('M-26-10Q-17-21-4-14Q-2-11-5-10Q-17-14-24-7Q-28-7-26-10M28-13Q38-21 47-12L47-9Q39-14 30-9Z','#412734')
  const open=brow+eye(-12,mom?6:1,1)+eye(37,mom?5:0,.90)
  const smile=brow+l('M-22 6Q-14-6-3 4M29 3Q36-7 44 4','#3d2530',3.7)+l('M-19 10Q-13 8-10 10M35 9L40 9','#cc734d',1.8)
  const small=p('M1 24Q17 31 30 23Q18 40 1 24Z','#943633','#6f282d',1.35)
  const big=p('M0 24Q16 31 31 23Q27 39 15 39Q4 37 0 24Z',shade('mouth'),'#71242b',1.8)+
    p('M6 27Q13 30 27 25Q18 34 6 27Z',cream)+p('M9 35Q16 30 24 34Q18 40 9 35Z','#f3917c')
  const beat=mom?57:71
  const expression=reveal(open+small,beat,beat+5,false)+reveal(smile+big,beat,beat+5)
  const ornament=g(mom?-51:38,mom?-24:-44,
   l('M6 0L13 17',gold,3)+dot(12,16,4.3,'#ffc56a',earth,1)+e(14,22,4,5,'#20baa6',deep,1.3)+
   rep(5,j=>g(0,0,p('M-4 0Q-12-4-6-12Q-3-16 0-13Q5-18 8-10Q10-3 3 1Z',shade('rose'),wine,1.3),1,j*72))+
   dot(0,0,5,shade('sun'),earth,1.4),mom?.65:.99,mom?14:0)
  return head+nose+expression+ornament
 }
 function clothing(mom){
  const color=mom?'familyJade':'dasom',skirt=mom?'plum':'rose',sash=mom?'#9a2b43':jade
  const braid=rep(7,i=>g(-57+2*Math.sin(i*2),-42+i*13,
   e(-5,0,8,12,shade('hair','h'),ink,2.3,-33)+e(6,2,8,12,shade('hair','h'),ink,2.3,27)))+
   g(-56,42,p('M-10-2H9L13 39H-8Z',shade('red'),wine,2)+stripe(-10,1,20,6))
  const dress=p('M-63 60Q0 44 67 65L104 232H-115Z',shade(skirt),ink,3)+
   l('M-43 84L-64 203M45 80L65 210M13 90L14 201M-39 117L-46 158','#76213c7b',3.2)
  const coat=p('M-83 46Q-102 5-32-15Q30-25 61-6Q89 6 75 31L68 84Q21 103-59 84Z',shade(color,'d'),ink,3)+
   r(-7,-46,37,46,9,shade('skin'),earth,2.2)+
   p('M-33-10L22 24L45-10L56-6L22 38L-44-5Z',cream,earth,1.7)+
   l('M22 19L8 11M37 0L29 12','#cea056',1.8)+
   p('M10 26Q-22 12-22 25Q-20 43 12 32L-11 100L-1 105L21 43L25 85L35 83L29 33Q55 41 52 25Q50 20 32 25Z',
    sash,ink,2.3)+dot(20,31,8.4,'#ffd166',earth,1.8)+dot(20,31,3.7,sash)
  return (mom?'':braid)+dress+coat
 }
 function receiveHands(mom){
  const cloth=mom?'familyJade':'dasom'
  const color=mom?jade:gold
  const fingers=p('M-71 12L-51 10Q-35-7-16-3Q-1 2-9 11Q0 12-5 20Q0 28-7 36Q-10 43-26 49L-72 48Z',skinFill(),line,2.8)+
   l('M-34 10L-8 10M-33 20H-7M-37 29L-12 30','#bd754f',1.8)
  const palm=p('M-72 18Q-53 12-43 2L-31-5Q-16-10-16 3Q-13 11-27 18L-21 24L-4 27Q4 32-2 38Q0 46-14 50Q-33 60-48 54L-78 48Z',skinFill(),line,2.7)+
   p('M-28 0Q-22-5-19 2L-21 9L-30 7Z','#fff5cf','#bc714b',1.25)+
   l('M-23 33L-1 36M-29 43L-8 44M-46 21L-40 29','#b96d4a',2)
  const cuff=g(-76,34,p('M-19-24L2-28Q14 0-1 25L-21 22Z',cream,ink,2.6)+
   l('M-10-23Q-1 3-11 23',mom?jade:'#be3447',4.6)+
   l('M-18-20Q-8 3-18 22',mom?'#8eceaa':jade,5),1,-4)
  const forearm=p('M5-57Q-33-59-38-11Q-42 40-5 44Q23 53 120 40L119-6Q63-1 39-29Q17-54 5-57Z',shade(cloth),ink,3.5)+
   p('M-26 23Q4 42 82 21L113 18L114 36Q34 51-6 39Z',color)+
   l('M-27-12Q-27-32-3-41M55 7L88 11',cream,2.2)+l('M16 31Q40 36 65 30',earth,1.8)
  const far=p('M115-3L114 34L4 63L-33 9Q-17-29 28-34L84-6Z',shade(cloth),ink,3.1)
  const offer=[[0,247,224],[15,257,222],[42,319,236],[58,319,236],[83,392,209],[100,394,215]]
  const meet=mom?[[0,268,222],[15,271,220],...offer.slice(2).map(([t,x,y])=>[t,640-x,y])]:
   [...offer.slice(0,4),[79,260,248],[100,196,244]]
  const near=track(forearm,meet.map(([t,x,y])=>[t,55,y+17,0,f((x-141)/120),1]))
  const rear=track(far,meet.map(([t,x,y])=>[t,116,y-15,0,f((x-147)/120),1]))
  const move=track(palm+cuff,meet)
  const second=track(g(0,-17,fingers+cuff,.92,0),meet)
  return {arm:near+move,back:rear+second,offer}
 }
 function promiseView(){
  const bridge=p('M36 140H605V237H556C553 160 384 159 376 237H286Q247 146 113 237H36Z',shade('stone'),earth,2.8)+
   r(20,136,596,19,1,shade('ivory'),deep,2.6)+
   band('M16 117H621',11,'#fff1c8',earth,2)+rep(6,i=>stamp('pillar',()=>
     r(-8,3,16,34,2,shade('ivory'),deep,2.3)+dot(0,1,10,shade('stone'),deep,2.1),[60,145,218,422,495,580][i],101))
  const timePost=r(306,148,28,115,3,shade('ivory'),'#926852',2.3)+
   r(292,172,56,13,3,shade('stone'),deep,2.5)+
   p('M244 133Q253 178 320 178Q386 178 396 133Z',shade('rim','h'),deep,3.1)+
   e(320,133,76,28,shade('brass','h'),ink,2.7)+
   e(320,133,68,23,shade('silk'),deep,2.3)+
   l('M319 118L268 147M319 118L290 154M319 118L320 156M319 118L348 154M319 118L369 146M259 130Q321 167 381 130M273 122Q320 153 370 122',chest,1.5)+
   l('M320 120V153',ink,4)+p('M313 120Q320 113 327 120L320 137Z',gold,deep,2)
  return mountains(true)+r(0,189,640,100,0,shade('river'))+
   r(0,224,640,136,0,shade('field'))+bridge+
   g(320,45,rep(12,i=>g(0,0,l('M0-31V-38','#fff8b6',4.6),1,30*i))+
    dot(0,0,25,shade('sun','c'),'#fff4b9',4.2))+
   canopy(25,44,.83)+canopy(618,36,.91,'forest')+g(13,-7,timePost,.96)
 }
 function tale(){
  // Dasom gives her mother the persimmon chosen together in the original market.
  const left=receiveHands(false),right=receiveHands(true)
  const girl=g(123,187,clothing(false),1.07)+track(streetFace(false),[
    [0,124,126,-5,1.25],[23,130,124,-6,1.25],[48,134,130,4,1.25],[81,122,127,-7,1.25],[100,122,126,-6,1.25]
  ])
  const mother=g(123,160,clothing(true),1.32)+track(streetFace(true),[
    [0,126,105,7,1.23],[33,132,110,12,1.23],[60,134,108,10,1.23],[90,123,99,3,1.23],[100,123,102,4,1.23]
  ])
  const gift=track(g(0,0,persimmon(),.53),left.offer)
  return promiseView()+left.back+mirror(640,right.back)+girl+mirror(640,mother)+
   gift+left.arm+mirror(640,right.arm)+pulse(gleam(264,188)+gleam(375,190,.74),44,70)
 }
 function pavilionGarden(){
  // A top view of the game's invented rest pavilion, with two opposed entries.
  const path=p('M189-10L414-10Q383 54 384 122L439 377H198Q244 202 189-10Z','#ffdfa1')
  const stones=rep(5,i=>stamp('step',()=>p('M-27-11L-9-16L20-14L27-4L19 14L-21 14L-31 5Z',shade('ivory'),earth,1.9)+
     l('M-19-7L-3-12L15-9',cream,2),241+(i%2)*46,12+i*81,1.16,i%2?19:-12))
  const lawn=r(0,0,640,360,0,shade('grass'))+path+stones+
   p('M0 0H97Q152 20 97 93Q-5 198 91 244Q173 286 148 360H0Z',shade('river'),deep,2.3)+
   l('M86 0Q118 22 106 60M43 112Q15 152 23 186M96 264Q135 289 128 323','#ffec9e',3.7)+
   boulder(113,18,.59,-9,true)+boulder(44,242,.46,41)+boulder(77,274,.37,18)
  return lawn+canopy(16,24,.86,'forest')+canopy(608,16,1,'autumn')+
   canopy(599,349,.73,'forest')+canopy(49,355,.81)+
   tuft(174,55,.74)+tuft(592,70,.92)+tuft(561,306,.67)+flower(573,291,.76)+
   maple(39,110,.64,24)+maple(571,113,.45,52)+maple(171,299,.54,-25)
 }
 const atCorner=(j,h)=>[f(h*Math.cos((j*45-67.5)*rad)/Math.cos(22.5*rad)),f(h*Math.sin((j*45-67.5)*rad)/Math.cos(22.5*rad))]
 const polygon=h=>'M'+rep(8,i=>atCorner(i,h).join(' ')+(i===7?'Z':'L'))
 function pavilionTiles(){
  const sector=stamp('roof',()=>{
   const fan=rep(11,i=>{const u=i-5
    return 'M'+f(u*2.4)+' -33L'+f(u*11.5)+' '+f(-139-u*u*.4)
   })
   const fascia=rep(9,i=>stamp('roundTile',()=>dot(0,0,6.4,'#2e4959',ink,1.6)+dot(0,0,2.8,'#7ba39c'),(i-4)*13,f(-139-(i-4)**2*.53)))
   return p('M0 0L-63-152Q0-137 63-152Z',shade('tile'),deep,2.4)+
    l(fan,'#152b3b',7.4)+l(fan,'#749797',4.1)+l(fan,'#41616c',2.3)+
    l('M-29-70Q0-65 29-70M-41-100Q0-93 41-100','#263a48',1.7)+
    band('M-61-148Q0-132 61-148',6.5,'#608889',ink,1.8)+fascia
  })
  const ridge=stamp('ridge',()=>band('M7-18L62-149',12,'#1f3547',ink,2)+
    l('M9-26L59-150','#88a69e',3.6)+p('M50-131L61-164L70-154L63-133Z',deep,ink,2)+
    dot(63,-151,7,shade('tile'),ink,2.2))
  return rep(8,i=>g(0,0,sector,1,i*45))+rep(8,i=>g(0,0,ridge,1,i*45))+
   p(polygon(28),shade('tile'),ink,3)+dot(0,0,18,shade('stoneBlue','d'),deep,2.7)+
   dot(0,0,13,'none',gold,2.6)+dot(0,0,6,shade('gold'),earth,2.2)
 }
 function pavilionDeck(){
  const boards=pattern('grain',69,24,r(0,0,69,24,0,shade('floor'))+l('M0 0H69M62 1V24M9 8H45M24 14H36','#b16f3f',1.7)+
   l('M4 3H58M8 17H46','#ffe193',1.8))
  const steps=stamp('stairs',()=>rep(3,i=>g(0,10*i,r(-44,-137,88,11,2,shade('ivory'),earth,2)+highlight('M-41-135H41',1.6)))+
    pair(r(44,-137,9,31,1,shade('ivory'),earth,2),0))
  const rail=stamp('rail',()=>r(-41,-105,82,14,2,shade('timber'),earth,2.1)+
   r(-44,-111,88,12,2,shade('column'),ink,2.6)+
   rep(3,j=>g(-18+j*18,-105,p('M-5 0L0-4L5 0L0 4Z',jade,pale,1.25))))
  const pillars=Array.from({length:8},(_,i)=>atCorner(i,104)).sort((a,b)=>a[1]-b[1]).map(([x,y])=>
   stamp('pillar',()=>shadow(9,10,22,10,.28)+
     e(0,2,19,11,shade('ivory'),deep,2.3)+
     p('M-13-42H13V0Q0 11-13 0Z',shade('column','h'),ink,2.7)+
     l('M-5-32V-7','#ffb56b',2.3)+
     p('M-16-42H16V-32Q0-26-16-32Z',shade('sage'),deep,2.2)+
     e(0,-42,16,10,shade('timber','d'),ink,2.4)+
     l('M-10-40Q0-35 10-41M-12-4Q0 2 12-4',pale,2.2),x,y)).join('')
  return g(0,9,p(polygon(122),'#8d634a',earth,3.1))+
   steps+g(0,0,steps,'1 -1')+p(polygon(118),shade('ivory'),earth,2.7)+
   p(polygon(110),boards,earth,2.9)+p(polygon(90),'none','#975632',2.6)+
   rep(8,i=>l('M'+atCorner(i,90).join(' ')+'L'+atCorner(i,110).join(' '),earth,2.3))+
   rep(8,i=>i%4?g(0,0,rail,1,i*45):'')+pillars
 }
 function octagon(){
  const base=track(pavilionDeck(),[[0,320,187,0,.86],[8,320,187,0,.86],[38,474,193,0,1.08],[100,474,193,0,1.08]])
  const roofShadow=track(fade(.37,p(polygon(155),'#392733')),[[0,326,188],[8,326,188],[38,166,194,0,.86],[100,166,194,0,.86]])
  const tiles=track(pavilionTiles(),[[0,320,180],[8,320,180],[38,159,170,0,.88],[100,159,170,0,.88]])
  const lights=rep(8,i=>{
   const [x,y]=atCorner(i,151),[u,v]=atCorner(i,104)
   const a=39+i*7.4
   const marks=g(f(159+x*.88),f(170+y*.88),stamp('marker',()=>dot(0,0,10.5,shade('sun'),ink,2.2)+
    dot(0,0,7.9,'none',cream,1.6)+dot(0,0,3,cream)))+
    g(f(474+u*1.08),f(193+(v-42)*1.08),e(0,0,16,10,shade('gold'),earth,2.5)+
     e(0,-1,10,5.8,'none',cream,2.2)+dot(0,-1,2.6,cream))
   const spark=g(f(159+x*.88),f(170+y*.88),gleam(0,0,1.4))+
    g(f(474+u*1.08),f(193+(v-42)*1.08),gleam(0,0,1.4))
   return reveal(marks,f(a),f(a+3))+pulse(spark,f(a+.2),f(a+8))
  })
  return pavilionGarden()+base+roofShadow+tiles+lights
 }
 const content=({chick,peck,leafBoat,current,fruit,dried,radish,cucumber,tale,octagon})[id]()
 const animation=rules.length?'<style>@media (prefers-reduced-motion:no-preference){'+rules.join('')+'}</style>':''
 return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360" id="'+root('plate')+'" aria-hidden="true" focusable="false" overflow="hidden" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><defs>'+[...defs.values()].join('')+'</defs>'+animation+content+'</svg>'
}
