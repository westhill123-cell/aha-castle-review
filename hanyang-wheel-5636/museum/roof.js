// Gwanghwamun observation drawings. General construction principles, simplified sections.
// Relief, colors and patterns are original examples, not evidence of a particular 1434 roof.
// https://portal.nrich.go.kr/kor/archeologyUsrView.do?idx=23283&menuIdx=567
// https://encykorea.aks.ac.kr/Article/E0038928
// https://folkency.nfm.go.kr/topic/detail/8410
// https://heritage.go.kr/heri/html/HtmlPage.do?pageNo=5_2_2_0&pg=%2Fcul%2FcultureEasySub01_13.jsp
const ink='#153d49',dark='#102e3d',paper='#fff7d7',gold='#ffcd63',aqua='#95e3c4'
const f=n=>Math.round(n*1000)/1000
const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
function p(d,fill='none',stroke='',w=2,extra=''){
 return `<path d="${d}" fill="${fill}"${stroke?` stroke="${stroke}" stroke-width="${w}"`:''}${extra?' '+extra:''}/>`
}
const line=(d,c=ink,w=2,extra='')=>p(d,'none',c,w,extra)
const oval=(x,y,rx,ry,c,s='',w=2)=>`<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(rx)}" ry="${f(ry)}" fill="${c}"${s?` stroke="${s}" stroke-width="${w}"`:''}/>`
const dot=(x,y,r,c,s='',w=2)=>oval(x,y,r,r,c,s,w)
const box=(x,y,w,h,c)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/>`
function location(x,y,k,r){
 return x||y||k!==1||r?` transform="translate(${f(x)} ${f(y)})${r?' rotate('+f(r)+')':''}${k!==1?' scale('+k+')':''}"`:''
}
const g=(x,y,s,k=1,r=0)=>'<g'+location(x,y,k,r)+'>'+s+'</g>'
const veil=(opacity,s)=>'<g opacity="'+opacity+'">'+s+'</g>'
function art(id,on,uid){
 // Scope all paint servers, symbols, selections and keyframes to this drawing.
 const key=Array.from(String(uid),c=>/[A-Za-z0-9-]/.test(c)?c:'_'+c.codePointAt(0).toString(36)+'_').join('')
 const root='r'+key+'-'+id+(on?'1':'0')
 const tag=k=>root+'-'+k,ref=k=>'url(#'+tag(k)+')'
 const defs=new Map(),rules=[]
 const def=(k,content)=>{if(!defs.has(k))defs.set(k,content);return ref(k)}
 function gradient(k,stops,axis='y'){
  if(defs.has(k))return ref(k)
  const dir=axis==='x'?'':axis==='y'?' x2="0" y2="1"':' gradientUnits="userSpaceOnUse" x1="'+axis[0]+'" y1="'+axis[1]+'" x2="'+axis[2]+'" y2="'+axis[3]+'"'
  return def(k,`<linearGradient id="${tag(k)}"${dir}>`+stops.map((s,i)=>{
   const [color,at=i/(stops.length-1)]=s.split(':')
   return `<stop offset="${f(at)}" stop-color="${color}"/>`
  }).join('')+'</linearGradient>')
 }
 const symbol=(k,shape)=>def(k,`<g id="${tag(k)}">${shape}</g>`)
 const has=k=>defs.has(k)
 const use=(k,x=0,y=0,scale=1,r=0)=>`<use href="#${tag(k)}"${location(x,y,scale,r)}/>`
 const cut=(k,d,body)=>`<g clip-path="${def(k,`<clipPath id="${tag(k)}">${p(d)}</clipPath>`)}">${body}</g>`
 function timed(shape,frames,duration=.6,delay=0,curve='ease-out'){
  if(!on)return shape
  const target=tag('z'+rules.length)
  rules.push(`#${target}{animation:${target} ${duration}s ${curve} ${delay}s backwards}@keyframes ${target}{${frames}}`)
  return `<g id="${target}">${shape}</g>`
 }
 const show=(s,t=0,d=.36)=>timed(s,'from{opacity:0}to{opacity:1}',d,t)
 const lift=(s,x,y,d=.7,t=0)=>timed(s,`from{transform:translate(${x}px,${y}px)}to{transform:none}`,d,t,'cubic-bezier(.32,0,.14,1)')
 function picture(shape){
  const css=rules.length?'<style>@media (prefers-reduced-motion:no-preference){'+rules.join('')+'}</style>':''
  return `<svg xmlns="http://www.w3.org/2000/svg" id="${root}" viewBox="0 0 640 360" overflow="hidden" aria-hidden="true" focusable="false" stroke-linecap="round" stroke-linejoin="round">${css}<defs>${[...defs.values()].join('')}</defs>${shape}</svg>`
 }
 return {on,gradient,symbol,has,use,cut,timed,show,lift,picture}
}

function horizon(A,h=163,moon=512,overcast=false) {
 const {gradient,symbol,use}=A
 const sky=gradient('air',overcast?['#4789a7','#a1d1d7:.4','#fff0ce:.82']:['#61b9de','#afebeb:.35','#fff0c3:.75'])
 const light=overcast?'#ddf1e9':'#fff8df'
 const peaks=gradient('far',['#77b7bc','#b7d6c3','#fce4b2'])
 const faded=gradient('close',['#568e92','#83baa4','#d7d79c'])
 symbol('c',p('M-73 14C-72 4-52 4-43 4Q-43-10-23-8C-20-25 15-29 24-11Q47-14 51 4Q81 4 86 13Q64 21 38 17H-36Q-65 19-73 14Z',light)
  +line('M-84 15Q-79 14-77 14M-64 23H-23M40 23H64',light,3)+
  line('M-30 2C-22-8-9 6 1-2S4-15 0-10M26 9H51','#b1d9d3af',2.3))
 // Broad, layered ridgelines remain quiet behind the construction.
 const mountains=p('M-20 24L6 4 28 11 52-21 62-18 81-41 91-37 105-55Q112-60 120-48L139-17 152-22 160-10 178-16 207 8 231-3 249 13 278-5 308 10 336-14 349-13 369-39 380-34 393-41 419-11 438-14 450 0 476-8 496-3 531-44 541-41 573-70Q586-83 596-67L616-38 626-37 656-7V126H-20Z',peaks)
  +p('M25 29L80-30 71-6 99-28 112-52 104-17 91-4 97-15ZM306 40L371-34 358-6 375-15 357 14ZM484 20L531-38 521-8 582-71 562-29 539-15 551-33Z','#fef4cf56')
  +line('M1 44H88M49 52H194M392 40H473M445 46H571M539 17H608', '#ffefd08a',4)
  +p('M-20 60Q28-5 68 23L83 19Q116 19 142 53L157 50Q180 65 218 70Q263 29 314 65Q367 59 385 69Q404 48 431 54Q472 9 505 44Q554 2 570 38Q602-3 657 13V280H-20Z',faded)
  +p('M-20 102Q55 61 96 78T175 76Q208 46 269 87T386 101Q460 58 511 76T678 31V299H-20Z','#579787')
 return box(0,0,640,360,sky)+(overcast?'':dot(moon,62,41,'#ffedbe50')+dot(moon,62,34,'#fff1bd81')+dot(moon,62,27,'#fff4c7'))
  +veil(overcast?.82:.92,use('c',moon-107,75,'.85 .73')+use('c',moon+83,47,'.72 .7')+use('c',moon>300?112:516,55,'1.5 1')+use('c',300,108,'.72 .56'))
  +g(0,h,mountains)
}
function grove(A,x,y,k=1){
 const {has,symbol,use}=A
 if(!has('trees')){
  const puff='M-57 14C-71-2-53-18-38-18Q-42-39-21-37C-17-51 7-57 13-42Q36-47 40-27Q53-25 51-12C75-10 69 20 49 18Z'
  symbol('trees',
   p(puff,'#eb9141')+p('M-57 11C-70 1-54-18-38-18Q-42-39-21-37C-17-51 7-57 13-42Q36-47 36-25Q12-27 9-12Q-16-22-16-11Q-49-21-57 11Z','#ffcd49')+
   p('M-35-22Q-34-37-17-32C-15-46 1-46 5-39Q-6-41-10-29Q-31-30-35-22Z','#fff19e')+
   p('M-5 62L-1 13-27-6 0 7 12-21 5 6 36-10 23 1 3 13 6 62Z','#815239')+
   p('M-56 27Q-70 23-76 11Q-76 3-65 5Q-68-4-54-6Q-42-13-36-2Q-18-8-12 5Q-5 15-19 21L-50 27Z','#de6538')+
   line('M-55 0l-3 5m10-9-2 6m18 5-1 4m42-43 4-4m6 16 5-3M39-5l5-3M-20-27l-6 4M-9-21l5-3','#ffe898',4))
 }
 return use('trees',x,y,k)
}
function bird(A,x,y,k=1,r=0,perched=false,flip=false){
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
  const back=perched?line('M-6-7L-8 0H-2M4-7L1 0H6','#863b2e',2.4):p('M-5-1C-20 14-15 21-34 39Q-6 31 5-5Z','#1b344e',dark,2.5)
  const gleam=perched?'M-17-10Q-10-16-3-15':'M-7-16Q-15-26-32-29M-15-14L-26-23'
  symbol(key,p(tail,'#213850',dark,2)+back+g(0,perched?-15:0,body+face)+p(wing,'#244465',dark,2.3)+line(gleam,'#609db5',3))
 }
 return use(key,x,y,flip?f(-k)+' '+k:k,r)
}
function star(A,x,y,k=1,col=paper){
 return g(x,y,p('M0-13Q1-2 10 0Q1 2 0 13Q-1 2-10 0Q-1-2 0-13Z',col),k)
}

function seal(A,x,y,k=1,r=0,simple=false){
 const {has,symbol,use,gradient}=A
 const name=simple?'small':'seal'
 if(!has(name)){
  const body=gradient('clay',['#a6d3c7','#537f84:.22','#244858:.9','#17394b'])
  const face=gradient('fired',['#164252','#487782:.5','#92baac'])
  const relief=gradient('relief',['#9dcdbb','#669a98:.35','#214a60'])
  const petal=p('M0-22C-36-47-8-82 0-83C8-82 36-47 0-22Z',relief,'#1c4152',3.3)+
   p('M-11-65Q-18-53-6-34Q-11-53 0-72Z','#d1e1c0')+
   p('M-3-23Q-21-37-26-68Q-7-54-3-23Z',relief,'#234a5c',2.6)
  if(!simple){
   symbol('lot',petal)
   symbol('seed',dot(0,-15,4.1,'#183f50')+dot(-.5,-16.8,3.6,'#b2d8c1'))
  }
  const petals=simple?
   repeat(8,i=>g(0,0,oval(0,-51,14,26,'#84aba5','#193c4a',5),1,i*45)):
   repeat(8,i=>use('lot',0,0,1,45*i))
  const center=dot(0,0,25,body,ink,4)+(simple?dot(0,0,13,'#9bc0ae'):repeat(6,i=>use('seed',0,0,1,i*60))+dot(0,0,6.4,paper,ink,2.7))
  symbol(name,dot(0,6,101,'#0f2b39',dark,3.5)+dot(0,0,101,body,dark,3.5)+dot(0,1,86,face,'#0c3948',4.5)+
   line('M-94-3A94 94 0 0 1 62-71','#d4e9cb',3.4)+petals+center)
 }
 return use(name,x,y,k,r)
}
function drop(A,x,y,k=1,r=0){
 const {has,symbol,use,gradient}=A
 if(!has('drop')){
  const d=gradient('blue',['#baefff','#43c4fb:.43','#1686cb'])
  symbol('drop',p('M0-28C-3-13-14-5-14 4A14 14 0 0 0 14 4C14-4 4-12 0-28Z',d,'#135374',2.2)+
   p('M-2-15C-4-9-15 1-9 4C-6 6-8 0-2-15Z','white')+
   line('M4 13Q9 11 10 6','#b1ffff',2.6)+dot(7,2,1.4,'white'))
 }
 return use('drop',x,y,k,r)
}
function pearl(A,x,y,k){
 const {symbol,has,use}=A
 if(!has('pearl'))symbol('pearl',
  dot(0,0,22,'#104f52',ink,2.4)+dot(0,0,17,'#5daf91',paper,1.8)+
  p('M0-7C10-20 18-7 8 0C20 8 9 18 0 8C-10 19-18 8-8 0C-19-9-8-19 0-7Z','#e55442',ink,2)+dot(0,0,5.2,gold,paper,1.4))
 return use('pearl',x,y,k)
}

function tileForm(A,dx,h,runs){
 const {has,symbol,use,gradient}=A
 const s=h*h/(dx*dx+h*h),axis=(a,b)=>[f(a*s),f(a*s*dx/h),f(b*s),f(b*s*dx/h)]
 const chalk=gradient('rim',['#b7d6c7','#719594:.29','#2b5e70:.75','#163e51'])
 const skin=gradient('drain',['#214356','#315963:.16','#699e9f:.56','#558991:.8','#2a5766'],axis(0,210))
 const body=gradient('barrelBody',['#244252','#58848b:.13','#99c1b6:.32','#5e9694:.52','#274f60:.84','#193447'],axis(-52,52))
 const bright=runs===1&&gradient('arched',['#174e5e','#4c9d9c:.13','#abecdb:.32','#65bfb7:.52','#287779:.84','#124451'],axis(-52,52))
 const parts=path=>repeat(runs-1,i=>g((i+1)*dx/runs,-h*(i+1)/runs,path))
 // Front trough edges meet at x=0, 210. The ends of the curved cover rest
 // about 25 units down both neighbouring slopes, spanning the joint.
 const trough=`M0 0l${dx} ${-h}q105 74 210 0l${-dx} ${h}q-105 74-210 0Z`
 symbol('bed',
  p('M0 0Q105 74 210 0V14Q105 88 0 14Z',chalk,dark,3)+
  p(trough,skin,ink,3)+
  p(`M67 32l${dx} ${-h}q9 3 23 4l${-dx} ${h}Z`,'#b1e0c527')+
  parts(line('M2 5Q105 78 208 5','#193c4a87',7)+line('M2 0Q105 74 208 0','#133b4c',3.1)+line('M12 3Q105 62 197 3','#9cbeb3',2.6))+
  line('M72 12l6-2m1 6 3-1m24-15 7-3m4 4 3-1m30-17 1-3','#ceeacc70',2.2)+
  line('M10 8Q105 70 198 9','#c9e1c4',3.5)+
  line('M14 18Q101 75 199 17','#174052',1.8))
 const rim='M-52 24C-46-52 46-52 52 24L40 21C35-35-35-35-40 21Z'
 // End-on silhouette of the semi-cylinder. Stop the exposed surface
 // where its tangent is parallel to the roof slope so the back lip
 // cannot fold over the front profile in an oblique view.
 const at=t=>[-52+t*(18+t*(258-172*t)),24+228*t*(t-1)]
 const slope=t=>[18+516*t*(1-t),228*(2*t-1)]
 let lo=0,hi=1
 for(let i=0;i<14;i++){
  const t=(lo+hi)/2,[x,y]=slope(t)
  if(dx*(h*x+dx*y)<0)lo=t
  else hi=t
 }
 const start=dx>0?lo:0,stop=dx<0?hi:1
 const handle=(t,k)=>at(t).map((v,i)=>v+k*slope(t)[i]*(stop-start)/3)
 const curve=[at(start),handle(start,1),handle(stop,-1),at(stop)]
 const [a,b,c,d]=curve.map(pt=>pt.map(f).join(' '))
 const [e,j,l,m]=curve.map(pt=>[f(pt[0]+dx),f(pt[1]-h)].join(' '))
 const arch='M'+a+'L'+e+'C'+j+' '+l+' '+m+'L'+d+'C'+c+' '+b+' '+a+'Z'
 const inside=dx<0?'M-40 21C-35-35 35-35 40 21L8-18Q-35-9-40 21Z':'M-40 21C-35-35 35-35 40 21Q35-9-8-18Z'
 const joint='M'+a+'C'+b+' '+c+' '+d
 function cover(fill){
  return p(inside,'#1a3547',dark,2.6)+p(arch,fill,dark,3.5)+A.cut('exposed',arch,
    line(`M-22-26l${dx} ${-h}`,'#b1e0c6b8',3.7)+
    line(`M26-20l${dx} ${-h}`,'#1f4d5e8c',2.4)+
    line('M-28-39l3-1m-10 8 3-1m37-16 7-2m2-4 3-2','#dcecc491',2.4)+
    parts(g(0,3,line(joint,'#152e43a3',6))+line(joint,dark,3)+g(0,-3,line(joint,'#b0ccc1',2.5))))+
    p(rim,chalk,dark,3)+line('M-48 15Q-32-49 19-26','#d5e1c5',3)+
    line('M-38 15C-25-31 25-31 38 15','#183346',2.5)
 }
 symbol('half',cover(body))
 if(!has('special')&&runs===1)symbol('special',cover(bright))
 const shadow=p(`M-58 29l${dx} ${-h}q57-47 123-1l${-dx} ${h}Q0-14-58 29Z`,'#132d3e80')
 return {tile:x=>use('bed',x),cap:(x,special=false,lifted=false)=>g(x,0,(lifted?'':shadow)+use(special?'special':'half'))}
}
function deck(A,y){
 const {gradient,symbol,use}=A
 const base=gradient('mud',['#a26849','#d7a164','#a95838'])
 symbol('support',p('M-57 75H57L41 89H28V108H-28V89H-41Z','#ae4934',dark,3)
  +p('M-50 78H50L26 88H-26Z',gold)+box(-23,89,46,21,'#14706c')+pearl(A,0,96,.59))
 return box(-525,y-75,1230,240,'#7d342b')+box(-525,y-75,1230,147,base)+
  line('M-519 66H683','#733b32',39)+line('M-519 57H683','#f39a57',7)+
  line('M-519 85H689','#133946',28)+line('M-519 84H689','#2c8b73',17)+
  line('M-515 88H679',aqua,4)+repeat(8,i=>use('support',i*116-314))+
  line('M-517 102H708','#7f382f',16)+line('M-517 99H708','#d86340',6)
}
function su(A){
 const {on,lift,show}=A
 const {tile,cap}=tileForm(A,-79,96,1)
 const field=horizon(A,155,527)+grove(A,17,153,1.3)+grove(A,625,139,1.12)
 const cover=cap(0,true,true)
 const exposed=
  p('M-91-90L-12 8 2 16 12 8-67-90Z','#ffffa072')+
  line('M-79-96L0 0V14','#713b29',15)+line('M-79-96L0 0V14','#ffae30',9)+line('M-78-96L1 0V14','#fff7ac',3)
 const guides=line('M-52 24L-44-88','#193e4f',4.8,'stroke-dasharray="5 10"')+
  line('M-52 24L-44-88','#fff2b5',2.8,'stroke-dasharray="5 10"')+
  p('M52 11Q60-20 54-41L42-39 58-76 79-43 68-43Q70-14 52 11Z','#ffd25c',ink,3.6)+
  line('M60-19L62-38',paper,3)
 const focus=on?
  exposed+show(guides,.36)+g(8,-112,lift(cover,-8,112,.74,.09))+
  show(star(A,62,-135,.92)+star(A,45,-161,.52)+star(A,-17,19,.8),.65):
  cap(0,true)
 return field+`<g transform="matrix(1 -.042 0 1 320 257)">`+
  deck(A,0)+repeat(4,i=>tile((i-2)*210))+
  cap(-210)+cap(210)+focus+'</g>'+
  bird(A,77,186,1.16,-3,true)
}
function am(A){
 const {on,gradient,show,timed}=A
 const {tile,cap}=tileForm(A,140,181,3)
 const water=gradient('water',['#83f6ff','#269ada:.55','#1268b7:.93'])
 // The stream follows the low point of each curved section. Its last
 // drops leave the roof vertically after the water reaches the edge.
 const brook='M265-170Q253-189 234-165C208-147 208-119 188-101C168-84 155-107 146-92C139-77 165-79 152-56C141-38 126-25 113-22C99-19 85-15 86-2C88 12 72 10 69 34Q101 44 142 33C147 16 157 17 159 7C164-14 151-7 168-25Q191-42 196-62C201-71 207-74 222-76C240-88 213-95 231-110Q281-144 265-170Z'
 const trail=p(brook,water,'#114f80',3)+
  line('M250-167Q229-157 219-126M196-102Q188-92 159-88M153-46Q128-16 107-13M102 5Q83 22 82 29','#c9ffff',6)+
  line('M240-124Q218-103 217-93M192-66Q189-51 180-43M151 1L133 21','#5ce4ff',4)+
  p('M247-120L205-91 209-127 218-121 240-150 253-140 234-115Z',paper,'#1a709c',2.1)+
  p('M175-28L119 10 129-35 139-27 162-54 178-44 156-16Z',paper,'#1a709c',2.6)
 const flow=p('M69 34Q106 41 142 33C140 49 126 53 122 50C109 49 115 73 104 74C90 76 110 44 92 49C69 61 68 44 69 34Z',water,'#0f517d',3)+
  line('M79 38Q78 48 86 45M99 40Q110 40 104 57','#ceffff',4)+
  drop(A,69,72,.74)+dot(53,48,5,'#47c8ff',paper,2)
 // This prominent droplet tracks the low center of the curved tile
 // until it clears the eave, then falls below the front lip.
 const leading=on?g(135,80,timed(drop(A,0,0,.98,-4),
  '0%{transform:translate(124px,-280px) rotate(1deg) scale(1.72)}12%{transform:translate(110px,-227px) rotate(31deg)}48%{transform:translate(46px,-151px) rotate(39deg)}82%{transform:translate(-17px,-47px) rotate(23deg)}100%{transform:none}',1.17,0,'linear')):''
 const stream=on?
  timed(g(10.5,3.7,trail,.9),'from{clip-path:inset(-15% -20% 100% -20%)}to{clip-path:inset(-15% -20% -10% -20%)}',.86,.14,'linear')+
  show(flow,.92,.27)+leading+show(star(A,257,-116,1)+star(A,171,-111,.65)+star(A,139,24,.8),.72):
  ''
 const drops=on?
  show(drop(A,453,45,.78,-13)+drop(A,417,73,.59,-11)+drop(A,472,64,.5,-20),.11):
  drop(A,430,58,1.74,9)+drop(A,480,48,.68,-8)+drop(A,385,73,.47,18)
 return horizon(A,138,226)+grove(A,-3,139,1.03)+
  `<g transform="matrix(1 .052 0 1 171 247)">`+deck(A,0)+repeat(5,i=>tile((i-2)*210))+
  repeat(5,i=>cap((i-2)*210))+stream+'</g>'+drops+
  bird(A,202,49,.89,-17)
}

function post(A,x,y,k=1){
 const {gradient,has,symbol,use}=A
 if(!has('post')){
  const red=gradient('cinnabar',['#74342f','#d7523a:.23','#e66648:.36','#b44333:.66','#792e30'],'x')
  symbol('post',box(-32,0,64,300,red)+
   line('M-32 0V294M32 0V294','#612f30',3)+
   line('M-18 21V87M-18 98V148M22 81V208','#eb986036',2.2)+
   p('M-54-20H54L51-8H46L34 11V28H-34V11L-46-8H-51Z','#226659',ink,3)+
   line('M-51-15H51M-37 5H37M-33 25H33',gold,4)+
   line('M-31 12H31',aqua,3)+pearl(A,0,-3,.6))
 }
 return use('post',x,y,k)
}
function eaves(A){
 const {on,gradient,symbol,use,show,timed}=A
 const stone=gradient('stone',['#fff3c7','#be9976'])
 const stucco=gradient('wash',['#f4c990','#ffe9bc'])
 const ground=gradient('sand',on?['#bead87','#90b5ad']:['#e9b775','#ffdda1'])
 const backdrop=horizon(A,190,527,on)+grove(A,350,240,.64)+grove(A,605,234,1.23)+
  box(171,256,479,42,stucco)+box(148,294,546,21,'#a88871')+
  line('M227 255H651','#344858',12)+line('M230 246H658','#5b7779',6)+
  line('M236 249H674','#23394d',4,'stroke-dasharray="5 9"')+
  box(0,306,640,55,ground)+p('M0 306H363L410 370H0Z',on?'#ccaf82':'#d99558')+
  line('M416 316h59m61 21h38m16-16h24m-155 31h13M333 330h14M250 347H280',on?'#d6e5d9':'#ffebb9',4)
 const shade=on?box(0,0,640,306,'#28618b51'):''
 const wall=box(-6,66,187,270,'#9a4c36')+
  box(-2,112,137,165,'#1a4545')+box(-2,128,124,137,stucco)+
  line('M-4 146H128M-4 233H128M-4 248H128M-4 159H128'+repeat(8,i=>'M'+(i*17-6)+' 109V264'),'#276756',5)+
  line('M-8 117H131V271H-5','#214442',8)+
  p('M0 269H143V307H0Z','#bf4e37',dark,3)+line('M7 277H130V299H7','#ea8950',4)+
  A.cut('column','M130 96H222V292H130Z',post(A,177,131,1.13))+p('M132 287H221L226 296V318H126V296Z',stone,'#734839',3)+
  p('M-8 309H230L252 325V340H-8Z',stone,'#835645',3)+
  line('M-4 324H249','#fff3d7',5)+line('M14 327V338M81 327V339M207 329V337','#a57e62',2)
 // The red column is recessed. The brightly lit eave projects well past it.
 const cantilever=p('M-4 85L433 78 408 126Q353 140 288 139L284 148H255V165H229V177H-5Z','#154451',dark,4)+
  p('M-5 122H387Q369 143 329 147H294Q271 145 271 163H139L119 145H-6Z','#47a184',ink,3)+
  p('M-8 135H360L342 145H294L272 154H-5Z','#d65637',ink,2.6)+
  line('M-5 144H283L301 137H348','#ffbc57',4)+
  p('M108 138H281Q253 146 248 165H209L196 180H150L144 168H122Z','#147467',ink,3)+
  line('M128 159H224L241 149M136 163H213',aqua,4)+
  line('M154 174H194',gold,4)+pearl(A,177,151,.93)+
  line('M-2 165H121','#21565a',24)+line('M-2 160H118','#61bf97',5)+
  line('M-4 169H121','#eec765',3)
 const bracket=p('M198 238H305L299 252H275L266 265H198Z','#206958',ink,3.4)+
  line('M202 243H300',gold,4)+line('M209 252H264',aqua,3)+pearl(A,218,252,.5)
 const roof=gradient('canopy',['#112c40','#508084:.56','#193d51'])
 const body=p('M-7-32H231Q337 35 468 63L444 108Q214 133-14 106Z',roof,dark,4)
 const y=i=>f(110-i*i*.27+.6*i)
 let joints='',shine='',skirt='',caps='',trim=''
 for(let i=0;i<13;i++){
  const x=-6+38*i,base=y(i)
  const d=`M${x} ${base} Q${x-58} ${f(base*.52)} ${x-209} -30`
  const depth=27
  joints+=d
  shine+=`M${x-1} ${f(base-3)}Q${x-59} ${f(base*.52)-2} ${x-209} -32`
  if(i<12)skirt+=`M${x} ${base}q19 8 38 ${f(y(i+1)-base)}v12q-19 11-38 ${f(base-y(i+1))}Z`
  caps+=seal(A,x,base,.169,0,true)
  if(i<12)trim+=pearl(A,x+20,base+depth,.44)
 }
 const ribs=line(joints,dark,20)+line(joints,'#547984',14)+line(shine,'#9fbfb4',4)
 const edge=p(skirt,'#416674',dark,2.5)+caps
 const beam='M-14 125Q179 149 445 101'
 const verge=line(beam,dark,36)+line(beam,'#116c60',29)+line(beam,'#6aba94',17)+
  line(beam,'#154b43',9)
 const housed=wall+cantilever+bracket+verge+body+ribs+edge+trim+
  bird(A,255,237,1.48,-2,true)+(on?
   line('M300 202l8-7m-4 17 10-2',gold,4):
   p('M292 207Q306 188 319 193Q314 211 292 207Z','#87b640',ink,2)+line('M291 209l18-11',ink,1.6))
 if(!on)return backdrop+housed
 const drizzle=repeat(42,i=>{
  const x=405+(i*137+i*i*23)%241,y=(i*103+i*i*7)%337-16
  return `M${x} ${y}l-5 ${11+i%4*4}`
 })+repeat(19,i=>`M${(i*119)%391} ${(i*31)%94-14}l-3 14`)
 const shower=timed(line(drizzle,'#efffffce',2.5),'0%{opacity:0;transform:translate(8px,-34px)}100%{opacity:1;transform:none}',.38)
 const wet=p('M352 333Q358 321 404 320Q432 310 474 318C521 319 542 343 497 345Q470 354 396 344Q349 344 352 333Z','#72d3e1','#386977',2.4)+
  oval(425,333,41,8,'#268ec4','#f2fcdf',3.7)+oval(425,333,20,3.7,'#a6f3ee')+
  p('M400 331Q389 313 375 311Q393 308 405 318Q409 308 408 295Q417 315 423 316L441 303Q437 314 436 322Q450 314 466 315L441 331Z','#51d2fc','#1c73a3',2.6)+
  line('M405 328l-5-8M412 317l5 8M434 326l7-3','#e5fff0',3.3)+
  dot(384,301,5.7,'#70e4f9',paper,2)+dot(450,301,4,'#70e4f9',paper,2)
 // Leading drops leave first. Each follower starts only after the
 // outlet has cleared, so no two droplets stack while moving.
 const drips=repeat(5,i=>{
  const [x,y,k,d,t]=[[395,158,.81,.33,.83],[434,154,.63,.31,.88],
   [431,214,1.24,.54,.55],[389,235,.9,.58,.47],[415,280,1.02,.69,.23]][i]
  const dx=(x>400?431:393)-x,dy=120-y
  return g(x,y,timed(drop(A,0,0,k),`0%{opacity:0;transform:translate(${dx}px,${dy}px) scale(.3)}16%{opacity:1}100%{transform:none}`,d,t,'ease-in'))
 })
 const ribbon=(d,w)=>line(d,'#1e526e',w+3)+line(d,'#47c5fc',w)+line(d,'#e7ffff',w*.21)
 const channels=ribbon('M263-9Q371 42 430 82',9)+ribbon('M225-9Q334 45 393 88',7)
 const runoff=p('M425 86Q429 98 427 113Q431 129 435 110Q434 99 438 84Q430 75 425 86Z','#63d7fc','#186081',2)+
  p('M388 88Q391 94 390 112Q393 125 396 115Q396 99 398 87Q393 81 388 88Z','#63d7fc','#186081',2)+
  line('M430 94v11M392 97v8','#eefdfc',2.3)
 return backdrop+shade+shower+housed+show(channels+runoff,.16)+repeat(3,i=>seal(A,374+i*38,y(10+i),.169,0,true))+drips+show(wet,.95)
}

function end(A){
 const {on,gradient,symbol,use,show,timed}=A
 const field=horizon(A,158,526)+grove(A,632,193,1.1)
 const {tile,cap}=tileForm(A,-138,157,2)
 // Round, embossed end on each semi-cylinder. The intervening eave
 // tiles terminate in a distinct bowed, pendant flange.
 const fired=gradient('edge',['#538184','#315461','#163a48'])
 symbol('pendant',
  p('M0 2Q105 74 210 2L161 65Q124 71 105 86Q86 71 49 65Z',fired,dark,3.3)+
  line('M36 25Q105 62 174 25M61 60Q93 64 105 76Q122 66 148 59','#87ae9d',3.5)+
  repeat(2,i=>g(105,0,
   line('M5 49Q24 61 33 51Q42 41 52 49M21 56Q25 45 14 46','#adc2a2',3.8)+
   p('M20 56Q13 64 0 58Q8 70 20 56','#95bba9'),i?-1+' 1':1))+
  dot(105,49,5,'#92b4a7',ink,1.6))
 symbol('ribend',p('M-40-18H40V17L28 31H-28L-40 17Z','#146050',ink,3)+
   line('M-30-6H31M-28 15H27','#78c29b',5)+pearl(A,0,3,.8))
 const timber=box(-251,14,823,279,'#3e3939')+
  box(-251,174,823,100,'#7e342d')+line('M-225 182H562','#d25e3a',11)+
  post(A,83,204,.84)+post(A,399,204,.84)+
  line('M-242 72H554','#13393a',86)+line('M-242 73H553','#53a888',48)+
  line('M-242 103H562','#dd573a',13)+line('M-243 105H562','#f7aa50',4)+
  repeat(10,i=>use('ribend',i*86-190,112))+
  line('M-209 157H546','#1c4744',29)+line('M-211 152H546','#55ac86',9)+
  line('M-201 160H546',gold,4)
 const closeUp='<g transform="matrix(1 -.09 0 1 161 171)">'+timber+
  repeat(4,i=>tile((i-1)*210))+
  repeat(3,i=>cap(i*210))+
  repeat(4,i=>use('pendant',(i-1)*210))+'</g>'+
  repeat(3,i=>seal(A,161+210*i,199-i*18.9,.62))
 const flying=bird(A,536,47,.94,10,false,true)
 if(!on)return field+closeUp+flying+star(A,113,158,.87)+star(A,97,145,.52)
 const brass=gradient('brass',['#ffefa5','#eaa849','#984228'])
 const carved=gradient('grip',['#972e22','#e86237','#8d3428'],'x')
 const lens=g(0,0,
  p('M-17 125H17V224C17 246-17 246-17 224Z',carved,dark,4)+
  line('M-18 141H18M-17 207H17M-16 221H16','#8e4625',13)+
  line('M-17 140H17M-16 206H16M-14 220H14',gold,7)+
  line('M-9 154V194','#ffb269',3.4),1,-44)+
  dot(0,0,141,brass,dark,5)+dot(0,0,130,'#183949','#fcdf88',3.3)+
  seal(A,0,-3.5,1.205)+
  line('M-129-25A132 132 0 0 1 -28-129',paper,5.5)+
  line('M52 117A130 130 0 0 0 123 42','#f39e4a',4)+
  p('M-107-10Q-83-92-12-107Q-95-100-107-10Z','#fff7cf89')
 const ring=dot(161,199,70,'none',dark,11)+dot(161,199,70,'none',gold,7)+
  line('M100 167Q122 130 156 130',paper,3)
 const guides='M211 148L341 57M218 240L368 279'
 const flight=g(-112,-160,timed(flying,'from{transform:translate(112px,160px)}to{transform:none}',.45))
 return field+closeUp+flight+show(ring,.03,.2)+show(line(guides,dark,5.8)+line(guides,paper,3,'stroke-dasharray="6 9"'),.18)+
  g(439,160,timed(lens,'0%{opacity:0;transform:translate(-278px,39px) scale(.48)}45%{opacity:1}82%{transform:translate(8px,-3px) scale(1.022)}100%{transform:none}',.68,.15))+
  show(star(A,343,63,1.47)+star(A,325,37,.67)+star(A,542,238,.88),.83)
}

function rafter(A){
 const {on,gradient,symbol,use,show,timed}=A
 const {tile,cap}=tileForm(A,-469,513,3)
 const field=horizon(A,184,537)+grove(A,43,269,1.47)+grove(A,635,243,1.54)+
  box(0,304,640,63,gradient('court',['#edb474','#ffda9c']))+box(0,294,640,14,'#cc9166')+
  line('M2 320H12M203 344H243M263 325H307M513 340H539M570 321H602M608 321H615','#ffe5ab',3.7)
 const lacquer=gradient('purlin',['#56bd9c','#1b806a:.32','#175650:.67','#163b41'])
 const oak=gradient('oak',['#9a5031','#f6a955:.21','#ffd58c:.42','#ec9141:.75','#9f4f30'],'x')
 const ends=gradient('endgrain',['#ffedb1','#ffcb79:.53','#ee9549'])
 // The horizontal purlins are below the sloping round rafters. The
 // covering is removed with its board and bedding, as a single layer.
 symbol('support',p('M-28-3H28L19 9H12V16H-12V9H-19Z','#286e65',ink,2.4)+
   line('M-20 3H20',gold,3)+pearl(A,0,8,.49))
 symbol('beam',p('M-32-20H381V20H-32Q-55 0-32-20Z',lacquer,dark,3.3)+
  line('M-28-12H378','#86d1a5',4)+line('M-31 10H377','#2e9474',2.5)+
  oval(381,0,14,20,'#bf7040',ink,3)+oval(383,-1,10,15,'#f6ba69','#884330',2)+
  p('M-27 20H368V35H-27Z','#c44734',dark,2.9)+
  line('M-24 25H367','#f79a56',4)+
  repeat(6,i=>use('support',i*64,31)))
 symbol('cross',p('M-23 0L66 74V106L-23 24Z','#7e3b31',ink,3)+line('M-10 20L57 73','#da5e30',5))
 const frame=post(A,75,190,.82)+post(A,395,190,.82)+use('cross',72,170)+use('cross',392,170)+
  use('beam',75,154)+post(A,143,261,.95)+post(A,463,261,.95)+use('beam',143,223)
 // -43 degrees in this orthographic drawing projects 222 units of
 // timber onto roughly 151 by 162. End-grain ellipses share one axis.
 symbol('log',
  p('M-19-223A19 13 0 0 1 19-223L19-95Q19-22 17 0H-17Q-18-20-19-95Z',oak,'#743d2a',3.4)+
  line('M-11-203C-15-135-9-125-12-62M-9-34V-21M8-205Q4-167 9-131T10-74M12-62Q8-43 11-20','#98512990',2.1)+
  line('M-4-191Q-5-115-2-104T-3-48M4-64V-26','#fff6b78f',2.5)+
  oval(0,0,17.7,13.4,ends,'#783727',3.2)+
  oval(0,-.6,11.4,8,'none','#c66e39',1.8)+oval(-1,-.5,6,4.4,'none','#da8042',1.8)+
  line('M-10-6Q-4-12 8-9',paper,1.7))
 const shadows=A.cut('shadow','M41 134H467V179H41ZM100 205H522V244H100Z',veil(.23,repeat(6,i=>use('log',546-i*66,294,1,-43))))
 const wood=shadows+repeat(6,i=>use('log',537-i*66,289,1,-43))
 const face=p('M11 103H452L603 262V279H164L11 117Z','#84452f',dark,3.2)+
  p('M12 100L164 260H603V271H164L12 109Z','#d9944e',dark,2.5)+
  line('M167 267H600','#fece81',3)+
  g(180,253,p('M-52 24L-521-489H783L1312 24Z','#97603f',ink,4)+
    repeat(6,i=>tile(i*210))+repeat(7,i=>cap(i*210))+
    repeat(7,i=>seal(A,i*210,14,.51,0,true)),.32)
 const layers=on?
  g(-93,-345,timed(face,'0%{transform:translate(93px,345px)}50%{transform:translate(32px,168px)}100%{transform:none}',.95,.14,'ease-in-out'))+
  show(star(A,286,147,1.27)+star(A,307,133,.72)+star(A,224,249,.93),.84):
  face
 return field+'<g transform="matrix(1 -.12 0 1 0 0)">'+frame+wood+layers+'</g>'+
  bird(A,555,90,1.12,11,false,true)
}

function dancheong(A){
 const {symbol,use}=A
 // Mirrored head ornaments separated by quiet central field. Each
 // color band follows the same shoulder and hooked end.
 const palette=['#172f36','#ffeab9','#1d7168','#8aceac','#205273','#538db6','#f8d587','#d54b36','#7f342d','#f7b956','#15393f','#287864']
 const band='M-6-62H105C134-63 147-50 158-43C164-40 183-47 191-35Q197-25 187-18Q216-19 231 0Q216 19 187 18Q197 25 191 35C183 47 164 40 158 43C147 50 134 63 105 62H-6Z'
 const stripes=palette.map((c,i)=>g(0,0,p(band,c),`${f(1-i*.027)} ${f(1-i*.034)}`)).join('')
 const scroll=p('M-10-55Q29-55 42-37Q50-23 36-13Q22-4 14-17C10-24 20-33 26-24Q21-24 25-20Q29-16 34-24Q37-46-10-41Z','#8ecb82',dark,2.1)+
  line('M-6-49Q36-51 38-28Q38-18 30-16',paper,2.7)+
  p('M49-44Q75-50 85-25C71-19 57-28 49-44Z','#f4a943',dark,2.4)+
  line('M57-41Q72-37 81-27','#ffdf89',2.2)
 const leaf=p('M38 0Q41-11 53-12Q75-11 85 0Q75 11 53 12Q41 11 38 0Z','#bfd986',ink,2)+
  line('M42 0H68','#187358',3.8)
 const half=p('M79 0C76-7 95-28 120-15Q114-34 130-35Q147-35 151-23Q147-30 138-27Q124-24 147-11Q164-9 169 0Z','#7ec58c',dark,2.4)+
  p('M121-4Q137-15 149-6L154-2H121Z','#18535e')+scroll+
  g(202,-27,p('M0-9Q2-4 10 0Q2 4 0 9Q-2 4-10 0Q-2-4 0-9Z',gold,ink,2))
 symbol('side',half)
 symbol('leaf',leaf)
 symbol('petal',p('M0-10C-6-13-21-27-11-38C-6-44-4-37 0-43C4-37 6-44 11-38C21-27 6-13 0-10Z','#e65540','#421f28',2.2)+
  p('M0-20Q-11-30-8-36Q-4-34 0-38Q4-34 8-36Q11-30 0-20Z','#ff9867')+
  line('M-9-35Q-3-34 0-38Q4-34 9-35',paper,2.8))
 const lotus=repeat(8,i=>use('petal',0,0,1,i*45))+
  dot(0,0,15,'#ffce52','#4e2b25',2.4)+dot(0,0,9,'#24846c',paper,2.5)+dot(0,0,3.6,paper)
 symbol('head',stripes+use('side')+use('side',0,0,'1 -1')+use('leaf')+
  g(91,0,lotus)+pearl(A,192,0,.68)+
  line('M-7 0H30','#e73933',8)+line('M-8 0H30',gold,3))
 return line('M17-65H623M17 65H623','#15353d',10)+
  line('M-10-65H657M-10 65H657',paper,3.5)+
  line('M176-47H462M176 47H462','#2d4a43',4)+
  line('M176-42H462M176 42H462','#bcdf9d',3)+
  line('M177-35H461M177 35H461','#0c4340',2.6)+
  use('head')+use('head',640,0,'-1 1')+
  repeat(2,i=>g(320,0,
   p('M-81 0Q-63-13-43 0Q-63 13-81 0Z','#afe0a5',ink,2)+
   line('M-65 0H-16',gold,2.5),i?'-1 1':1))+
  pearl(A,320,0,1.02)
}
function brush(A){
 const {gradient}=A
 const bamboo=gradient('bamboo',['#823923','#db7a2b','#ffe093','#bf5023','#632629'],'x')
 const hair=gradient('hair',['#704231','#f0bd81','#fff2ca','#9c503a'],'x')
 return line('M0 167Q-10 178 0 182Q10 178 0 167','#593930',4.2)+
  p('M-10 68H10L8 158Q8 173 0 173Q-8 173-8 158Z',bamboo,'#4b2824',3.2)+
  line('M-8 133H8M-7 162H7','#432830',5.6)+
  line('M-8 137H8M-6 158H6','#ffcf70',2.4)+
  p('M-15 74Q-31 50-7 21Q1 10 0 0Q29 40 15 74Z',hair,'#442a28',3.3)+
  line('M-10 65Q-20 46-3 24M-4 70Q-9 53 0 30M8 30Q15 52 8 67','#763f2d',1.9)+
  p('M-20 49Q-19 34-7 21Q1 10 0 0Q16 19 19 43Q12 30 11 44Q6 51 4 37Q2 25-5 38Q-8 45-10 39Q-13 31-20 49Z','#23a48c','#165453',2.5)+
  line('M3 14L1 24','#b3ffbc',3)+
  p('M-17 65Q0 72 17 65V78L12 84H-12L-17 78Z','#202f3c','#301f23',3)+
  line('M-15 72Q0 77 15 72',gold,4)+line('M-10 85H10',dark,4.3)
}
function paint(A){
 const {gradient,on,symbol,use,timed,show}=A
 const field=horizon(A,353,366)+
  post(A,79,285,1.53)+post(A,561,285,1.53)+
  bird(A,310,312,.93,-7)
 const grain=gradient('grain',['#a25730','#eaa960:.28','#f4bd75:.54','#cb7739:.97'])
 const pigment=gradient('paint',['#114843','#358a74:.34','#4b9775:.73','#215e52'])
 const trim=gradient('trim',['#0e313a','#266350','#348b6e'])
 symbol('beamend',p('M-24 2H24L30 38 20 52H-20L-30 38Z','#154d49','#122f38',3)+
  line('M-17 1V38M17 1V38','#69ba86',4)+line('M-24 39H24',gold,3)+pearl(A,0,36,.67))
 symbol('neck',p('M-79 0H79L65 14H48L42 32H-42L-48 14H-65Z','#b44432',ink,3.3)+
  line('M-64 8H64','#ffb959',5)+line('M-43 20H43','#d77e40',4))
 const background=box(-5,-2,655,94,trim)+
  repeat(9,i=>use('beamend',i*80,-4))+
  line('M-10 60H660',dark,24)+line('M-10 60H660','#46a178',16)+
  line('M-5 56H654',aqua,3.5)+line('M-5 66H645','#ded784',2.7)+
  line('M-6 77H646','#552c29',19)+line('M-6 79H646','#d35134',11)+
  use('neck',79,245)+use('neck',561,245)+
  line('M-10 257H660',dark,26)+line('M-10 257H660','#9c3c28',18)+line('M-10 254H660','#ff9a50',6)
 const timber=box(-4,90,650,155,grain)+
  repeat(10,i=>g(i%2*80-60,95+i*15,
    p('M-58 0Q40-7 125 2T311 3Q385-3 427-2T562-4Q651-8 708 2Q585-1 518 4T390 2Q294 10 195 7Q64-2-57 4Z',i%2?'#8a492345':'#ffe9a342'))) +
  repeat(3,i=>g([159,405,539][i],[184,130,218][i],
   p('M-111-4Q-53-5-21-10Q-4-16 23-9Q49-2 108 4Q29 6 14 12Q-2 16-22 8Q-39 1-111-4Z','#c07036')+
   oval(0,1,26,9,'#edac65')+oval(0,1,16,6,'#ae5b2f')+oval(-3,0,8,3,'#834428'),[1.1,.73,.64][i],i===2?-2:2))+
  line('M-3 102H650M-2 233H651','#844120',4)+line('M-3 107H650M-2 238H651','#ffd48a',3)+
  repeat(2,i=>g(i?640:0,168,
   line('M-5-51H103Q146-51 160-34Q193-33 210 0Q193 33 160 34Q146 51 103 51H-5','#ffe9acb0',3,'stroke-dasharray="3 8"')+
   dot(91,0,40,'none','#ffe9acb0',2.8),i?'-1 1':1))
 const handle=brush(A)
 if(!on)return field+background+timber+g(80,166,handle,1,-43)
 // Keep the first coat at the moving tip; the ornamental pass trails
 // the base pigment. The brush pivots to stay in-frame at the far end.
 const stroke=[[0,80,166,0],[20,215,132,0],[40,338,195,2],[60,458,133,3],
  [76,548,179,17],[86,608,143,39],[100,456,214,0]]
 const base=stroke.slice(0,-1).map(([t,x])=>
  t+'%{clip-path:inset(-8% '+f((646-x)/6.5)+'% -8% -3%)}'
 ).join('')+'91%,100%{clip-path:inset(-8% -5% -8% -3%)}'
 const ornament='0%{clip-path:inset(-10% 100% -10% -5%)}100%{clip-path:inset(-10% -5% -10% -5%)}'
 const paint=timed(box(-4,90,650,155,pigment),base,1.6,0,'linear')+
  timed(g(0,168,dancheong(A)),ornament,1.31,.23,'linear')
 const glide=stroke.map(([t,x,y,r])=>t+'%{transform:translate('+(x-456)+'px,'+(y-214)+'px) rotate('+r+'deg)}').join('')
 const tool=g(456,214,timed(g(0,0,handle,1,-43),glide,1.6,0,'linear'))
 return field+background+timber+paint+tool+
  show(star(A,124,132,1.32)+star(A,141,128,.58)+star(A,525,205,.93)+star(A,511,205,.47),1.5)
}

const plates={eaves,am,su,end,rafter,paint}
export function roof(id,on=false,uid='roof'){
 if(typeof id!=='string'||!Object.prototype.hasOwnProperty.call(plates,id))id='eaves'
 const A=art(id,Boolean(on),uid)
 return A.picture(plates[id](A))
}
