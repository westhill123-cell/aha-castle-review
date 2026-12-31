// An illustrated route map, with measured tap areas on both sides.
// Keep the old walk-log API in paper coordinates. The last few metres in
// the crowded market have more room here than the empty crossing.
const {abs,max,min,cos,sin,PI}=Math
const clamp=(v,l,h)=>max(l,min(v,h))
const $=id=>document.getElementById(id)
const points=[[-36.62,47],[-31,71],[-28.681,84],[-23.957,102],[-15.14,135],[-11.9,159],[-8.708,182],[-.04,212],[6.14,274],[8.31,294],[11,345],[12.74,409],[14.64,451],[16.15,489],[17.541,535],[19.64,565]]
function depth(z){
 if(z<=points[0][0])return points[0][1]
 for(let j=1;j<points.length;j++){
  if(z<=points[j][0]){
   const [a,b]=points[j-1],[u,v]=points[j]
   return b+(z-a)/(u-a)*(v-b)
  }
 }
 return points.at(-1)[1]
}
export function projectMap({x,z}){
 return [300+x*12,depth(z)]
}
const group=(x,y,s,content,angle=0)=>'<g transform="translate('+x+' '+y+') rotate('+angle+') scale('+s+')">'+content+'</g>'
const path=(d,ink,line,width=1)=>'<path d="'+d+'" fill="'+(ink||'none')+'"'+(line?' stroke="'+line+'" stroke-width="'+width+'"':'')+'/>'
const oval=(x,y,a,b,c)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+a+'" ry="'+b+'" fill="'+c+'"/>'
const dot=(x,y,r,c)=>oval(x,y,r,r,c)
const grad=(id,...colors)=>'<linearGradient id="'+id+'" x1=".16" x2=".39" y2="1">'+colors.map((c,i)=>'<stop offset="'+i/(colors.length-1)+'" stop-color="'+c+'"/>').join('')+'</linearGradient>'
const url=k=>'url(#'+k+')'
const definitions='<defs>'+grad('scrollSky','#65bccc','#d8e9d6','#fadd91')+grad('farHills','#478776','#9cae64')+
 grad('scrollWater','#217d83','#3eafaa','#8ed3c1')+grad('goldenPath','#f2c57c','#ffe1a2','#fae6b9')+
 grad('scrollField','#a5bc5b','#e8bc67','#deb765')+grad('vermilion','#db5125','#973825')+
 grad('eaveShade','#51817b','#294350')+'</defs>'
function gate(){
 let s=oval(2,42,73,12,'#6b431a4a')
 s+=path('M-57 12L-62 43H-16V33A16 16 0 0 1 16 33V43H62L57 12Z','#c59561','#785944',2)
 s+=path('M-55 13L-59 40H-20V32A20 20 0 0 1 20 32V40H59L55 13Z','#e4bc88')
 for(let j=0;j<4;j++){
  const y=19+6.4*j
  for(let sign of [-1,1]){
   for(let i=0;i<3;i++)s+=path('M'+(sign*(24+12*i+(j%2?5:1)))+' '+y+'v5h'+(sign*6),null,'#b99062',1.37)
  }
 }
 s+=path('M-49 12V-13H-34V-35H34V-13H49V12Z',url('vermilion'),'#722719',2.6)
 for(let i=0;i<11;i++){
  s+=path('M'+(-39+i*7.8)+' -6V7',null,i%2?'#ffdda1':'#206562',4.16)
  s+=path('M'+(-29+i*5.8)+' -27V-17',null,i%2?'#f5be67':'#105650',3.87)
 }
 s+=path('M-54 12H54M-39 -17H39',null,'#802f1b',4)
 s+=path('M-48 7H48',null,'#ffd656',3.6)
 return s+roof(0,-10,1.17)+roof(0,-34,.986)+path('M-13 -4H13V7H-13Z','#12404a','#f4ad50',2)+dot(0,2,2.64,'#efb950')
}
function gazebo(){
 let s=oval(0,28,54,7,'#62481d4b')+path('M-38 15H38V21H43V28H-43V21H-38Z','#ddbb85','#825432',1.83)
 s+=path('M-32 -7H32V3H-32Z','#166962','#762419',2)
 for(let x of [-29,-13,13,29])s+=path('M'+x+' -11V16',null,'#a7391e',5.5)
 s+=path('M-46 -10Q-9 -13 0 -42Q9 -13 46 -10L42 -3Q0 5 -42 -3Z',url('eaveShade'),'#243e45',2.42)
 for(let x of [-34,-16,0,16,34])s+=path('M0 -34Q'+(x*.5)+' -10 '+x+' -6',null,'#243f47',1.88)
 return s+path('M-47 -10Q0 4 47 -10',null,'#739591',2.6)+dot(0,-41,4.7,'#eea34b')
}
function bridge(){
 let s=path('M-27 -37H27V37H-27z','#9b6752')+path('M-24 -37H24V36H-24z','#dfb17d')
 s+=row(11,i=>path('M-22 '+(-33+i*6.6)+'h44',null,'#f0d59f',2.08))
 for(let x of [-25,25]){
  s+=path('M'+x+' -38V37',null,'#955336',4.6)
  s+=path('M'+(x-1)+' -38V37',null,'#ffda82',1.3)
  for(let y of [-35,-11,12,33])s+=dot(x,y,4.59,'#714124')+dot(x-.42,y-1.22,3.04,'#ffd691')
 }
 return s
}
const bird=path('M-18 0Q-7 -3 0 4Q5 -4 18 -2',null,'#435443',2.12)
const boat=path('M-18 1Q-8 17 13 9L23 0Q8 4 -18 1Z','#f18a2c','#a25024',1.91)+
 path('M-2 1V-21L16 -3H-2Z','#fff7d8','#844325',1.68)+path('M1 -17Q7 -12 11 -6H1Z','#facc43')
const kite=path('M0 12C-11 22 13 26 7 34Q5 39 -3 41M-10 -1Q-18 7 -12 14',null,'#a0451e',2.13)+
 path('M0 -17L15 -1L0 15L-15 -1Z','#c34321','#762718',2)+path('M0 -13L11 -1L0 11L-11 -1Z','#ffd765')+
 path('M0 -7L7 -1L0 6L-7 -1Z','#246765')+dot(0,-1,2.22,'#fff9c5')
const cloud=(x,y,r)=>group(x,y,r,oval(2,0,29,3.7,'#fff8d1')+oval(-11,-4,10,5,'#fff7d9')+oval(2,-5,13,8,'#fff7d9')+oval(15,-2,6.5,4,'#fff7d9'))
const ink='#62291a'
function rooster(){
 return path('M-9 3C-29 10 -28 -13 -21 -15Q-16 -17 -14 -11Q-23 -9 -13 -3Q-17 -15 -9 -12L-1 -3','#20534e',ink,1.43)+
 path('M-6 8L-7 13H-4M4 10V13H8',null,'#9e4821',2)+oval(-2,2,14,9.2,'#faeece')+oval(-6,2,7,4.9,'#efad49')+
 oval(9,-14,4,5,'#c12819')+dot(14,-13,3.6,'#cd321b')+dot(11,-6,8,'#ffefc5')+dot(13,-8,2,ink)+path('M18 -8L24 -5L18 -4Z','#ed791f')
}
function villageChild(skirt,vest){
 let s=oval(.5,16,13,3.22,'#7e321852')
 s+=oval(-4,15,4.1,2.77,'#543728')+oval(4,15,4.1,2.77,'#543728')
 s+=path('M-7 1Q-12 5 -12 13Q-1 17 12 13Q11 5 7 1Z',skirt,'#603425',1.41)
 s+=path('M-6 -6Q-13 -5 -14 4L-8 6L-7 2L-5 6H8L9 0L12 2L16 -2L7 -6Z',vest,'#603425',1.38)
 s+=path('M-4 -5L3 2L5 8M4 -4L0 0',null,'#fff3c8',2.11)
 s+=dot(-13,6,2.54,'#eba464')+dot(15,-1,2.57,'#ffc698')
 s+=oval(.1,-15,14.48,13.134,'#402a24')+oval(.2,-12,13,10.7,'#ffc183')
 s+=path('M-14 -11Q-17 -29 0 -29Q14 -28 14 -11Q3 -15 -4 -22Q-7 -16 -14 -11','#2d2930')
 for(let d of [-1,1]){
  s+=dot(5.16*d,-12.17,1.73,'#3a211c')+oval(8.535*d,-8.54,2.13,1.231,'#f58e65')
  s+=dot(12.542*d,-21.3,4.39,'#2d2930')+dot(12.453*d,-20.5,2.679,skirt)
 }
 return s+path('M-2 -8Q0 -6 2 -8',null,'#ba4933',1.22)
}
function fruitBox(){
 let s=oval(1,7,15,4,'#83482046')+path('M-16 -3L-12 7H14L16 -3Z','#b67935','#704622',1.1)
 for(let [x,y] of [[-5,-10],[4,-9],[10,-4],[-11,-4],[0,-3]])s+=dot(x,y,5.85,'#af3e11')+dot(x-.4,y-1,4.79,'#fa6c16')+dot(x-2,y-3,1.51,'#fff4af')
 return s+path('M-16 -2Q0 4 16 -2V2Q0 8 -16 2Z','#f4c567')
}
function basket(){
 const root=path('M-5 0Q-4 12 1 14Q5 6 4 0Z','#ffedd4','#88632b',1.02)+
 path('M-4 1Q-11 -5 -8 -10Q-3 -10 -1 -6Q0 -17 5 -14Q7 -9 5 -5Q12 -10 11 -3Q7 2 4 2Z','#4d952e','#3b5a1d',1.67)
 return group(-7,0,.812,root,-30)+group(7,-2,.886,root,23)+
 path('M-18 5L-12 18H14L18 5Z','#cb8838','#80511e',1.73)+path('M-16 8H15M-14 13H15',null,'#ffdf83',2.15)
}
const jar=path('M-10 -14H10L8 -8C21 0 16 11 9 16H-8C-18 12 -19 1 -8 -8Z','#fff4ce','#714228',1.89)+
 path('M-9 -11H9M-14 0Q0 -8 4 3T14 0M-9 13H9',null,'#186d87',2.6)+dot(-3,1,2.01,'#186d87')
const silk=path('M-17 -16L18 -11V16L-17 12Z','#147074','#783719',1.61)+path('M-11 -2L0 -9L11 1L0 9Z','#ffcb41')+dot(0,0,4,'#d8432a')
const fish=path('M-8 0Q-1 -7 5 -1L11 -4V4L5 1Q-1 7 -8 0','#ff9438','#ae5018',.99)+dot(-4,-.63,1,ink)
function sundial(){
 return oval(0,7,16,6,'#68422257')+path('M-10 9L-7 -7H8L11 9','#744629')+
 oval(0,7,11,4,'#465951')+oval(0,-6,16,9,'#b48147')+oval(0,-6,14,7,'#1c514a')+
 path('M-4 -4L1 -16L3 -7','#ffcf74')+path('M-7 -3L-1 -6',null,'#fff29d',2)
}
function sky(w,h,mini=false){
 let s=path('M0 0H'+w+'V'+h+'H0Z',mini?null:url('scrollSky'))
 s+=dot(w*.676,h*.299,h*.186,'#ffe7a2')+dot(w*.676,h*.299,h*.152,'#ffba48')
 const ridge=(y,a,c)=>path('M-5 '+(y*h)+row(8,i=>'q'+(w*.0625)+' '+(h*-(a+.085*sin(i*3.012)))+' '+(w*.127)+' 0')+'V'+(h+1)+'H-5z',c)
 s+=ridge(.622,.514,'#76a69a')+ridge(.774,.489,mini?'#80ac6c':url('farHills'))+ridge(.879,.237,'#41705c')
 s+=cloud(w*.837,h*.426,h*.009)+cloud(w*.292,h*.283,h*.006)+group(w*.391,h*.201,h*.00451,bird)
 return s
}
const row=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
const tree=(x,y,s,k)=>{
 const [dark,mid,top]=[['#8e4419','#dc612b','#fb9a3d'],['#884c1e','#efa626','#ffce50'],['#335a42','#61904f','#9fb755']][k]
 return `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="4" cy="0" rx="14" ry="4" fill="#766133" opacity=".35"/>
 <path d="M-3 0l2-20 3 0 1 20 M0-7l-6-9 6 5 6-6" fill="#774329"/>
 <path d="M-12-11q-12-4-5-14-1-10 7-9 4-11 14-7 10-1 12 12 7 0 3 12-7 9-31 6" fill="${dark}"/>
 <path d="M-15-16q-10-6-1-14 1-12 9-9 13-10 19 3 6 4 1 11 5 7-11 9-9 5-17 0" fill="${mid}"/>
 <path d="M-12-31q0-10 8-9 8-8 13 1 1 9-9 7-3 8-12 1" fill="${top}"/>
 <path d="M-11-21l3-4 3 3-3 2M7-26l2-4 3 2-2 3" fill="${top}"/></g>`
}
const roof=(x,y,s)=>`<g transform="translate(${x} ${y}) scale(${s})">
 <path d="M-54 0Q-40 2-30-18Q0-14 30-18Q40 2 54 0L46 9Q0 16-46 9Z" fill="#273f48"/>
 <path d="M-53 0Q-40 2-30-18Q0-14 30-18Q40 2 53 0Q0 13-53 0" fill="#406266"/>
 ${row(13,i=>'<path d="M'+(i-6)*5+' -15l'+(i-6)*1.83+' '+(20-Math.abs(i-6)*.6)+'" stroke="#28414a" stroke-width="1.5"/>')}
 <path d="M-53 1Q0 12 53 1" fill="none" stroke="#9db4a9" stroke-width="1.8"/><path d="M-31 -19Q0 -15 31 -19" fill="none" stroke="#2a4451" stroke-width="4" stroke-linecap="round"/></g>`
const stall=(x,y,col)=>`<g transform="translate(${x} ${y})">
 <ellipse cx="4" cy="44" rx="50" ry="8" fill="#7e5a2c" opacity=".36"/><rect x="-42" width="84" height="43" fill="#7b432a"/>
 <path d="M-36 5h72v26h-72" fill="#ffc376"/>
 ${row(6,i=>'<path d="M'+(-36+i*12)+' 0h12v16q-6 8-12 0Z" fill="'+col+'"/><circle cx="'+(-30+i*12)+'" cy="13" r="2" fill="#ffdd86"/>')}
 <path d="M-45 28h90v13h-90" fill="#aa5b2c"/><path d="M-43 30h86" stroke="#f2af60" stroke-width="3"/>
 ${roof(0,0,1)}</g>`
// A wide desktop adds a miniature panorama of the current stretch.
function neighbourhood(z){
 if(z<=-28.75)return ['바람마당','정자 처마에 작은 물고기가 달려 있어요.','bell']
 if(z< -15.03)return ['그림전 골목','내가 찍은 그림을 연에 붙여 날릴 수 있어요.','press']
 if(z< -6.2)return ['성문 앞길','성문 아래로 쏙 들어가서 천장을 올려다봐요.','gate']
 if(z<3.83)return ['해시계 앞길','해시계 안을 가만히 들여다보세요.','sun']
 if(z<10)return ['개울가','물에 잎배를 띄워 봐요. 내 보자기로 돛도 달 수 있어요.','bridge']
 return ['장터','고양이 살구를 찾아보세요. 실뭉치로 함께 놀아요.','yard']
}
function panorama(where){
 let s=sky(308,91,true)+path('M0 88H308V154H0Z','#e8bc67')
 s+=row(11,i=>tree(31*i,93+8*sin(i*41),.871+.271*cos(i*2.64),i%3))
 s+=path('M121 82H184L264 165H43Z','#ffe1a2')
 if(where==='bridge'){
  s+=path('M-1 89Q51 85 95 93T208 91Q266 87 312 90V160H-1Z','#329f9f','#fff1b7',3)
  s+=row(22,i=>path('M'+(i*113%306)+' '+(101+(i*7)%49)+'q4 3 8 0t9 0',null,'#c3f4d0',1.6))
  s+=group(173,126,1.082,bridge())+group(79,126,1.312,boat,8)+tree(15,109,2.31,1)
 }else if(where==='gate'){
  s+=path('M0 75H308V98H0z','#b69468')+path('M0 73H308',null,'#315459',6)
  s+=group(159,72,.943,gate())+tree(27,123,2.341,1)+tree(280,107,1.71,0)
 }else if(where==='bell'){
  s+=group(145,87,1.411,gazebo())+tree(258,109,1.867,1)+tree(37,113,2.104,0)
  s+=group(218,31,1.161,kite,19)
 }else if(where==='sun'){
  s+=group(157,118,1.812,sundial())+tree(37,126,2.471,1)+tree(255,108,1.62,2)
 }else{
  s+=stall(53,60,'#b93b1a')+stall(257,57,'#367476')+tree(291,119,1.862,0)+tree(16,111,1.58,1)
  if(where==='press')s+=group(153,36,1.337,kite,-23)+group(196,80,.745,kite,23)
 }
 if(where==='yard'){
  s+=group(123,117,1.088,rooster())
  for(let j=0;j<3;j++){
   const x=175+j*21,y=125+4*cos(j*2.81)
   s+=oval(x,y+7,9,3,'#8b51294a')+dot(x,y,8,'#ffa824')+dot(x-3,y-3,6.36,'#ffdb53')+dot(x-5,y-3,1.32,ink)
   s+=path('M'+(x-8)+' '+(y-2)+'l-5 2 4 2Z','#d7551e')
  }
 }
 for(const j of [0,1,2,3])s+=group(42+j*76,39+43*sin(.715+j*1.46),j%2===0?.581:.936,bird)
 return '<svg viewBox="0 0 308 153" aria-hidden="true" preserveAspectRatio="xMidYMid slice">'+s+'</svg>'
}
function road(w,h,dx,dy,room){
 const cx=w*.5,L=cx-dx*56,R=cx+dx*56
 const s=min(dx,dy)
 const g=(x,z,k,art,a)=>group(cx+dx*x,dy*z,s*k,art,a)
 const leaf=(x,y,n,k)=>tree(cx+dx*x,y*dy,n*s,k)
 const plinth=(x,y,scale,c)=>g(x,y,scale,stall(0,0,c))
 const px=(x,y)=>(cx+x*dx)+' '+y*dy
 const at=(x,y,col)=>dot(cx+x*dx,y*dy,2.8*s,col)
 const inkLight='#ffd894'
 let a=path('M0 0H'+w+'V'+h+'H0Z',url('scrollField'))
 a+=sky(w,66*dy)
 const last=w*.5/dx
 // Small terraces at the edges and an uninterrupted path in the middle.
 for(let side of [-1,1]){
  a+=path('M'+px(side*63,74)+'Q'+px(side*155,43)+' '+px(side*last,61)+'L'+px(side*last,489)+'L'+px(side*67,495)+'Z','#94a44f')
  for(let i=0;i<22;i++){
   const x=side*(58+Math.abs(sin(4.156*i+side))*81)
   a+=leaf(x,58+i*22.487,.681+.715*(.5+.5*cos(i*3)),i%3)
  }
 }
 a+=path('M'+px(-35,51)+'Q'+px(-47,221)+' '+px(-54,350)+'L'+px(-73,600)+'H'+(cx+73*dx)+'L'+px(54,350)+'Q'+px(47,221)+' '+px(35,51)+'Z',url('goldenPath'),'#cca660',2.5)
 for(let i=0;i<166;i++){
  const off=sin(i*3.8+5.11),x=(29+i%15)*Math.sign(off)+9*off
  a+=oval(cx+x*dx,dy*(57+1.62*((i*37)%334)),s*(.99+i%4),s*(1.336+i%3)*.5,i%4?'#bd682650':'#fff8d8aa')
 }
 // The upper pavilion, the two makers, their own kite, and the gate.
 a+=g(0,37,.769,gazebo())+leaf(58,68,1.322,1)+leaf(-55,69,1.377,0)+g(42,23,.779,kite,25)
 a+=plinth(-77,74,.726,'#b24424')+plinth(77,74,.726,'#20675f')+g(62,86,.437,kite,9)
 a+=leaf(-57,129,.879,1)+leaf(68,124,.752,0)
 const gy=dy*151
 a+=path('M0 '+(gy-9*s)+'H'+w+'V'+(gy+12*s)+'H0Z','#b08965')
 a+=path('M0 '+(gy-12*s)+'H'+w,null,'#334650',s*8.41)
 a+=path('M0 '+(gy-5*s)+'H'+w,null,'#e8b65a',s*3.32)
 a+=path('M'+px(-18,151)+'h'+(36*dx)+'v'+(29*dy)+'h'+(-36*dx)+'Z','#fed991')
 a+=g(0,146,.702,gate())
 a+=leaf(-64,188,1.244,0)+leaf(61,192,1.299,1)
 a+=g(15,207,1.198,sundial())+leaf(-66,234,1.211,2)+leaf(78,228,1.282,0)
 // A curved stream with tiny ripples. The center band is a bridge.
 const river='M0 '+dy*233+'C'+px(-126,224)+' '+px(-56,253)+' '+px(0,245)+'S'+px(113,225)+' '+px(last,241)+'V'+(303*dy)+'C'+px(101,310)+' '+px(48,292)+' '+px(-1,303)+'S'+px(-105,318)+' 0 '+(305*dy)+'Z'
 a+=path(river,url('scrollWater'),'#bb7430',7.3*s)+path(river,null,'#fff4c5',3.48*s)
 for(let i=0;i<38;i++){
  a+=path('M'+((i*52.12)%w)+' '+(253+(i*14.7)%43)*dy+'q'+7*s+' '+6*s+' '+13*s+' 0t'+11*s+' 0',null,'#d6f2c6',1.46*s)
 }
 a+=g(0,274,1.18,bridge())+g(62,277,.82,boat,7)+leaf(-80,329,.867,2)+g(-52,268,.798,fish,11)+g(-67,283,.614,fish,18)
 // Market street in foreground. Larger illustrations are tucked behind
 // separate name tags when there is less room on a narrow screen.
 a+=plinth(-73,323,.729,'#c4481e')+plinth(68,343,.727,'#886148')
 a+=leaf(-97,423,1.418,1)+leaf(66,428,1.091,0)
 a+=g(-42,354,.895,fruitBox())+g(-41,411,.86,villageChild('#e82932','#ffc149'))
 a+=g(44,389,.814,jar,-6)
 a+=g(51,557,.712,villageChild('#127465','#fff1cc'))
 a+=plinth(-87,455,.88,'#548b45')+plinth(86,455,.856,'#8d3840')
 for(let i=0;i<4;i++){
  a+=leaf((i<2?-1:1)*(87+(i%2)*31),572-(i%2)*49,1.183+i*.146,i%3)
 }
 a+=g(-52,480,.912,basket())+g(54,477,.852,silk,4)
 a+=g(-52,530,.737,rooster())
 a+=at(-34,531,'#e48816')+at(-29,535,'#e48816')
 return a
}
const homeGlass='<circle r="14.2" fill="#126597" stroke="#184564" stroke-width="2"/><circle r="12.7" fill="#1576b6" stroke="#fff8df" stroke-width="2.5"/><path d="M0-9L7.4 7.3L0 3.1L-7.4 7.3Z" fill="white"/>'
export const villageMap='<svg viewBox="0 0 600 600" aria-hidden="true" preserveAspectRatio="none">'+definitions+
 '<g id="scrollInk" stroke-linejoin="round" stroke-linecap="round"></g><g id="mapSteps"></g><g id="mapHere">'+homeGlass+'</g></svg>'
const west={woodcut:[.145,95,-52],gate:[.277,162,-29],gam:[.576,347,-61],tale:[.693,405,-61],garden:[.816,480,-66],yard:[.929,520,-53]}
const east={chime:[.074,42,33],kites:[.191,101,52],sun:[.329,212,34],river:[.476,271,44],jar:[.645,387,60],cloth:[.807,482,66]}
const simple={woodcut:'목판 그림 찍기',gate:'천장 올려다보기',gam:'곶감 만들기',tale:'이야기 듣기',garden:'채소 뽑고 씻기',yard:'모이 주기',
 chime:'풍경 울리기',kites:'연 만들고 날리기',sun:'그림자 관찰하기',river:'잎배 띄우기',jar:'그릇 빚고 굽기',cloth:'보자기 꾸미기'}
let last,latest=null,icons=null
function dimensions(){
 const el=$('paper'),w=el.clientWidth,h=el.clientHeight
 if(w<2||h<2)return null
 const key=w+','+h
 if(last?.key===key)return last
 const rim=clamp(w*.024,6,21)
 const big=w>=518&&h>=438
 const tw=big?clamp(w*.262,144,191):clamp(w*.273,81,143)
 const th=clamp(big?h*.105:h*.097,Math.min(44,(h-33)/6),big?69:55)
 // The location marker stays in the unlabelled lane, even at the outer
 // edge of the walkable area on a narrow phone.
 const room=w*.5-rim-tw
 const dx=clamp((room-17)/52,.339,min(1.52,w*.002369))
 const dy=h/600
 const k=clamp(dy,.795,1.153)
 const svg=el.firstElementChild
 svg.setAttribute('viewBox','0 0 '+w+' '+h)
 let art=road(w,h,dx,dy,room)
 el.dataset.style=big?'full':w<360?'mini':w<474?'plain':'soft'
 el.style.setProperty('--pw',tw+'px')
 el.style.setProperty('--ph',th+'px')
 el.style.setProperty('--dot',clamp(th-9,29,min(53,tw*.368))+'px')
 el.style.setProperty('--font',clamp(tw*.143,13,big?19:w<375?14:16.75)+'px')
 const arrange=(rows,sign)=>{
  const edge=th/2+clamp((h-th*6)*.135,5,23)
  const spacing=min((h-2*edge)/5,th+clamp(.013*h,5,16))
  let floor=edge
  let index=0
  for(let [id,[bias,sy,target]] of Object.entries(rows)){
   const y=clamp(bias*h,floor,h-edge-spacing*(5-index++))
   const x=w/2+sign*(w/2-rim-tw/2)
   const b=icons.get(id)
   floor=y+spacing
   b.style.left=x+'px'
   b.style.top=y+'px'
   if(room<85)continue
   const x0=x-sign*tw*.44,x1=w*.5+target*dx
   const y1=sy*dy
   const d='M'+x0+' '+y+'C'+(.382*x0+.618*x1)+' '+y+' '+(.58*x0+.42*x1)+' '+y1+' '+x1+' '+y1
   art+=path(d,null,'#85522f8c',3.6)+path(d,null,'#fff1ae',1.95)
   art+=dot(x1,y1,4.386*k,'#793914')+dot(x1,y1,2.787*k,'#ffdc65')
  }
 }
 arrange(west,-1)
 arrange(east,1)
 $('scrollInk').innerHTML=art
 $('mapSteps').setAttribute('transform','translate('+w/2+' 0) scale('+dx+' '+dy+') translate(-300 0)')
 last={key,w,h,dx,dy,k}
 return last
}
function point(){
 if(!latest||!icons)return
 const size=dimensions()
 if(!size)return
 const {w,dx,dy,k}=size
 const [u,v]=projectMap(latest)
 const cx=w/2+dx*(u-300)
 $('mapHere').setAttribute('transform','translate('+cx+' '+v*dy+') rotate('+(latest.yaw*180/PI)+') scale('+k+')')
}
export function hookMap(){
 const paper=$('paper')
 icons=new Map()
 for(let b of paper.querySelectorAll('button[data-place]')){
  const name=b.textContent,key=b.dataset.place
  const a=document.createElement('span'),title=document.createElement('b'),detail=document.createElement('small')
  title.textContent=name;detail.textContent=simple[key]
  b.lastChild.remove()
  a.append(title,detail);b.append(a)
  icons.set(key,b)
 }
 $('mapHead').textContent='한양 산책 지도'
 const note=document.createElement('aside')
 note.id='localeCard'
 note.innerHTML='<div id="whereArt"></div><div class="onTrack"><svg width="26" height="26" viewBox="-18 -18 36 36" aria-hidden="true">'+homeGlass+'</svg><span id="locationNow"></span></div><p id="locationTry"></p>'
 $('atlas').insertBefore(note,$('memories'))
 const reset=()=>{if($('plan').open&&!$('atlas').hidden)point()}
 new ResizeObserver(reset).observe(paper)
}
export function showPosition(pos){
 latest={...pos}
 const [name,hint,kind]=neighbourhood(pos.z)
 $('whereArt').innerHTML=panorama(kind)
 $('locationNow').textContent=name
 $('locationTry').textContent=hint
 point()
}
