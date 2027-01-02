// Live explanatory diagrams only. The 3D piece in the adjoining scene is never replaced.
const bloom=(x,y,r,color)=>'<g transform="translate('+x+' '+y+') scale('+r+')" fill="'+color+'">'+Array.from({length:8},(_,i)=>'<ellipse rx="2.7" ry="5" cy="-7" transform="rotate('+(45*i)+')"/>').join('')+'<circle r="2.75"/></g>'
const flame=(x,y,s)=>'<g transform="translate('+x+' '+y+') scale('+s+')"><path fill="#f77a28" d="M-1 1C-32-1-14-23-17-30Q-12-30-10-24Q0-32-4-53Q15-37 11-23Q17-26 16-32C33-6 14 3-1 1Z"/><path fill="#ffde6b" d="M0-29Q-1-20-8-15Q-12-10-6-3Q12 5 11-11Q8-19 5-16Z"/></g>'
// Cross-section repeated at the same scale so children can follow the hollow.
function inset(k){
 const groove='M29 89H62Q67 89 73 100Q91 126 109 100Q115 89 120 89H147L156 108L166 89H190Q195 89 200 98Q219 130 238 98Q243 89 248 89H291'
 let action=''
 if(k==='mark')action='<path d="M142 16Q160 12 178 16V43H142Z" fill="#bf763c" stroke="#753921" stroke-width="3"/><rect x="46" y="40" rx="8" width="225" height="21" fill="#88462a"/><path d="M61 60Q75 78 91 78T121 60M146 60L156 74L167 60M192 60Q219 97 246 60" fill="#88462a"/><path d="M30 38V71M22 62L30 71L38 62M290 38V71M282 62L290 71L298 62" fill="none" stroke="#19776b" stroke-linecap="round" stroke-linejoin="round" stroke-width="4"/>'
 if(k==='white')action='<path d="M29 90V71C39 59 56 68 65 61Q97 48 126 60Q163 71 191 57Q213 47 242 62Q262 70 291 64V90" fill="#fffef6" stroke="#bfb395" stroke-width="2"/><path d="M187 14Q187 22 197 35C208 56 164 56 177 35Q187 22 187 14" fill="#fffef6" stroke="#bfb395" stroke-width="2"/>'
 if(k==='open')action='<g transform="translate(227 64) rotate(-9)"><rect x="-33" y="-18" rx="5" width="76" height="37" fill="#257466"/><rect x="-39" y="10" width="85" height="11" rx="4" fill="#76bca2"/></g><path d="M56 58H161M146 46L161 58L146 70" fill="none" stroke="#19776b" stroke-linecap="round" stroke-linejoin="round" stroke-width="5"/>'
 return '<svg viewBox="0 0 320 166" aria-hidden="true"><rect x="10" y="6" width="300" height="140" rx="22" fill="#c2deda"/><ellipse cx="160" cy="143" rx="126" ry="8" fill="#bd8a45" opacity=".2"/>'+
  (k==='mark'?'':'<path d="'+groove+'Z" fill="#fffef6"/>')+action+
  (k==='open'?'<path d="M62 89H120M147 89H166M190 89H248" stroke="#557974" stroke-width="2.8" stroke-linecap="round"/>':'')+
  '<path d="'+groove+'V130Q291 139 282 139H38Q29 139 29 130Z" stroke="#a25234" stroke-width="3" fill="#d98051" stroke-linejoin="round"/><path d="M42 118V126H73" stroke="#efb379" fill="none" stroke-linecap="round" stroke-width="4"/></svg>'
}
export function clayArt(k){
 if(['mark','white','open'].includes(k))return inset(k)
 const mark=k==='mark',white=k==='white',clear=k==='open',fire=k==='hot'||k==='again',cool=k==='cool',finished=k==='glaze'||k==='ready',paint=k==='glaze'
 const ink=mark?'#7b3930':'#fff5cf'
 const flower=Array.from({length:5},(_,i)=>bloom(160+(i-2)*22,94-(i-2)**2,i===2?1:.76,ink)).join('')
 const body=white?'#fff8de':finished?(paint?'#d5dbc8':'#76a99f'):'#d77f52',lip=white?'#cfb88a':finished?'#368680':'#96442f'
 const vessel='<g transform="'+(fire?'translate(62 45) scale(.61)':'translate(0 0)')+'">'+
 '<path d="M130 44Q142 54 124 64C91 80 96 108 130 122L132 132H188L190 122C224 108 229 80 196 64Q178 54 190 44Z" stroke="'+lip+'" stroke-width="3" fill="'+body+'"/>'+
 '<path d="M132 48Q158 57 180 50Q166 60 181 70C207 90 194 116 162 123L132 122C196 131 225 104 212 80C204 66 173 60 190 45Z" fill="#55271d" opacity=".14"/>'+
 '<ellipse cx="160" cy="44" rx="30" ry="6" stroke="'+lip+'" stroke-width="3" fill="'+(white?'#ded3af':finished?'#215a59':'#904435')+'"/>'+
 (['mark','open','dry','hot','glaze','again','ready'].includes(k)?flower:'')+
 '<path d="M116 76Q144 80 154 78" stroke="#fff7d4" stroke-width="5" opacity=".54" fill="none" stroke-linecap="round"/>'+
 (finished?'<path d="M119 108Q157 117 201 108M135 55Q159 59 185 55" stroke="#fff8dc" stroke-width="2" fill="none"/>':'')+'</g>'
 let scene='<ellipse cx="160" cy="143" rx="103" ry="8.5" fill="#b4884b" opacity=".21"/>'
 if(fire){
  scene+='<path d="M60 144C60-32 260-32 260 144Z" stroke="#944832" stroke-width="4" fill="#bf6940"/>'+
   '<path d="M81 143C81-2 239-2 239 143Z" stroke="#f8a950" stroke-width="6" fill="#692e29"/>'+
   '<path d="M62 101H80M73 67L91 76M99 34L110 51M133 19L137 39M185 19L180 39M220 34L209 51M247 67L229 76M258 101H240" fill="none" stroke="#904832" stroke-width="3"/>'+vessel+
   flame(113,140,.84)+flame(207,140,.92)+flame(138,145,.53)+flame(180,145,.48)
 }else{
  scene+='<path d="M78 130v8c0 14 164 14 164 0v-8" fill="#70432e"/><ellipse cx="160" cy="130" rx="82" ry="9.5" fill="#bf884e" stroke="#975735" stroke-width="2"/>'+vessel
  if(k==='shape'||k==='go')scene+='<path d="M88 87C38 105 80 123 147 119M230 92C271 104 251 111 227 115M88 87L72 81M88 87L79 102" fill="none" stroke="#177268" stroke-linecap="round" stroke-linejoin="round" stroke-width="5"/>'
  if(mark)scene+='<g transform="translate(221 55) rotate(48)"><rect x="-9" y="-38" width="18" height="43" rx="6" fill="#ab5329"/><rect x="-22" y="-10" width="44" height="23" rx="6" fill="#733b2f"/><rect x="-25" y="6" width="50" height="6" rx="3" fill="#e3a452"/></g>'+bloom(78,56,1.57,'#b55231')
  if(clear||white)scene+='<g transform="translate(234 54) rotate(24)"><rect x="-29" y="-15" width="58" height="36" rx="8" fill="#2b796f"/><path d="M-24 8H24M-16-9H23" fill="none" stroke="#97c7ae" stroke-width="3"/></g>'
  if(k==='dry'||cool)scene+='<path d="M71 101Q84 93 74 82T79 58M59 78Q50 69 57 55M241 87Q253 73 241 58T245 34" stroke="#448e89" stroke-linecap="round" stroke-width="4" fill="none" opacity=".8"/>'
  if(paint)scene+='<path d="M92 34Q92 45 104 61C124 89 63 90 82 61Q90 47 92 34M228 47Q228 58 238 70C254 88 206 88 219 70Z" fill="#4e9f97"/>'
  if(k==='ready')scene+='<path d="M88 43Q88 63 105 64Q88 64 88 84Q88 64 71 64Q88 63 88 43M230 23Q230 53 253 53Q230 53 230 83Q230 53 207 53Q230 53 230 23" fill="#e9a433"/>'
 }
 return '<svg viewBox="0 0 320 166" role="presentation" focusable="false" aria-hidden="true">'+scene+'</svg>'
}
