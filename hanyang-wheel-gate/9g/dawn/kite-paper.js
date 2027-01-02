// Original paper patterns. The cut-outs here are for previews; the
// actual geometry has the same outline and a genuinely open wind hole.
import {rng,TAU} from './atelier.js'
import {impression,names} from './woodcuts.js'
import {proofSheet} from './proof.js'
export const cuts=['shield','ray','art']
export const plans={
 shield:{w:.691,h:.832,hole:.136,area:.516,mass:.127,lift:.782,drag:.483,side:.12},
 ray:{w:.848,h:.887,hole:0,area:.376,mass:.101,lift:.84,drag:.442,side:.088},
 art:{w:.73,h:.798,hole:0,area:.544,mass:.129,lift:.864,drag:.562,side:.104}
}
export function titleOf(key,proof){
 return key==='shield'?'방패연':key==='ray'?'가오리연':proof?names[proof.kind]+' 그림연':'호랑이 그림연'
}
export const sheetOutline={
 shield:[[0,0],[1,0],[1,1],[0,1]],
 ray:[[.5,0],[1,.443],[.5,1],[0,.443]],
 art:[[.179,0],[.821,0],[1,.191],[1,.811],[.83,1],[.17,1],[0,.811],[0,.191]]
}
const {PI,cos,sin}=Math
const ochre='#fba336',honey='#ffdb6f',scarlet='#e5352a',lacquer='#7e1a25',tea='#873823',paper='#fff5cf',snow='#fff9e8',spice='#f97136'
const navy='#142942',dark='#11273d',sky='#2083ab',jade='#077565',light='#7bd9c5',blue='#2255a8',dusk='#1d4365',ink='#191d2a'
function brush(g){
 const p=(d,c,s=null,w=1)=>{
  const path=typeof d==='string'?new Path2D(d):d
  if(c){g.fillStyle=c;g.fill(path)}
  if(s){g.strokeStyle=s;g.lineWidth=w;g.stroke(path)}
 }
 function E(x,y,rx,ry,c,s=null,w=1,a=0){
  const circle=new Path2D()
  circle.ellipse(x,y,rx,ry,a,0,TAU)
  p(circle,c,s,w)
 }
 const L=(d,c,w=2)=>p(d,null,c,w)
 function at(x,y,scale,spin,fn){
  g.save()
  g.translate(x,y);g.scale(scale,Math.abs(scale));g.rotate(spin)
  fn();g.restore()
 }
 function flower(x,y,r,outer=scarlet,c=paper,phase=.143,n=7){
  at(x,y,r*.02,phase,()=>{
   for(let j=0;j<n;j++)at(0,0,1,TAU*j/n,()=>{
    E(0,-28,13,22,outer,c,1.7)
    E(-1,-23,5.6,15,c)
   })
   E(0,0,16,16,honey,c,1.6)
   E(0,0,9,9,outer)
  })
 }
 function breeze(x,y,w,flip=1){
  at(x,y,w/210*flip,0,()=>{
   p('M8 39Q47 38 55 26C62 12 83 14 88 18C103 -6 142 -6 147 17C181 7 203 44 173 48C158 54 140 42 156 37Q140 31 125 43Q109 49 78 44Z',snow,null)
   L('M31 39Q90 41 114 26Q146 14 143 30C134 46 109 47 106 39Q108 33 117 34M137 27Q126 4 102 22M148 26Q180 10 183 34Q182 44 170 44',ochre,3.5)
  })
 }
 return {p,L,E,at,flower,breeze}
}
function shield(g,b){
 const {p,L,E,at,flower,breeze}=b
 g.fillStyle=paper;g.fillRect(0,0,600,730)
 p('M0 0H600V151H0Z',scarlet)
 p('M0 14H600V34C434 43 144 44 0 29Z',lacquer)
 L('M0 47H600M0 139H600',honey,7)
 p('M0 152L119 258L0 335ZM600 152L481 258L600 335Z',jade)
 p('M0 203L69 255L0 292ZM600 203L531 255L600 292Z',light)
 p('M0 661H600V730H0Z',navy)
 p('M0 375L300 545L600 375V725H0Z',blue)
 // A broad band above and two smiling clouds below the real hole.
 E(300,139,89,89,navy,honey,7)
 E(300,139,75,75,ochre,paper,5)
 E(300,139,62,62,scarlet)
 for(const x of [42,119,481,558])flower(x,89,32,lacquer,honey)
 breeze(91,164,176);breeze(322,179,189)
 for(let s of [1,-1])at(s>0?0:600,0,s,0,()=>{
   p('M-1 377L161 488L136 532L277 600Q189 612 132 581Q99 553 76 585Q48 621 0 604Z',sky)
   L('M0 388Q73 445 166 486Q218 530 299 536',honey,8)
   p('M-4 468C147 504 117 593 216 589C245 592 275 566 290 527Q294 682 84 650L-4 716Z',jade,paper,5)
   p('M-6 537Q44 533 82 580Q119 635 191 624C91 712 23 582 -6 595Z',light,paper,5)
   p('M-4 610L139 727H-4Z',scarlet)
   p('M-4 663L72 727H-4Z',navy)
   flower(135,463,37,navy,honey)
   flower(51,410,19,scarlet,ochre,0,5)
   for(let j=0;j<4;j++)L('M'+(44+j*38)+' 692l18 -12 18 12 -18 13Z',honey,4)
  })
 for(const [r,c,w] of [[136,navy,27],[147,ochre,5],[131,scarlet,14],[121,honey,5]]){
  E(300,360,r,r/.996,null,c,w)
 }
 flower(300,612,59,ochre,scarlet,0,8)
 flower(300,612,36,scarlet,honey,0,6)
 L('M0 719H600M9 0V723M591 0V723',honey,5)
}
function ray(g,b){
 const {p,L,E,at,flower,breeze}=b
 g.fillStyle=honey;g.fillRect(0,0,600,720)
 p('M0 0H600V720H0Z',scarlet)
 p('M300 31L572 319L300 690L28 319Z',navy,paper,6)
 p('M300 56L535 320L300 657L65 320Z',sky,honey,5)
 p('M300 111L523 318L300 586L77 318Z',jade,light,7)
 // Swallow with outspread wings. A white crescent at its throat reads at a distance.
 E(301,217,103,106,honey,paper,8)
 E(301,212,87,87,spice)
 E(301,206,73,73,scarlet)
 for(const j of [1,-1])at(j>0?0:600,0,j,0,()=>{
  p('M305 456Q289 537 224 551Q269 499 259 404Z',dusk,paper,7)
  p('M288 327C230 355 157 346 68 279Q52 335 146 380Q138 402 212 424Q226 454 293 464Z',navy,paper,8)
  p('M272 367Q191 389 99 318Q170 405 272 401Z',blue,light,5)
  p('M253 413Q212 417 181 390L265 420Z',paper)
  E(178,309,9,9,honey)
  E(151,295,5,5,paper)
 })
 p('M225 316C224 237 308 203 363 261C396 295 365 331 380 374C391 449 331 496 272 471Q229 452 220 414C210 374 239 349 225 316Z',navy,paper,9)
 p('M229 348Q295 397 368 342C401 408 339 492 275 464Q210 437 229 348Z',snow,navy,4)
 p('M235 341Q287 389 365 335Q333 399 294 397Q253 384 235 341Z',scarlet)
 p('M233 283Q252 235 307 240Q349 239 369 285Q308 259 233 283Z',blue)
 for(let x of [259,336]){
  E(x,303,17,22,paper)
  E(x+3,303,13,19,dark)
  E(x+6,296,5.4,6,snow)
  E(x,334,17,8,spice)
 }
 p('M277 323L300 311L321 323L300 344Z',ochre,honey,5)
 L('M278 322L299 327L321 322',tea,3)
 flower(303,558,31,scarlet,paper)
 L('M301 589V625',honey,6)
}
function album(g,b,proof){
 const {p,L,E,at,flower}=b
 g.fillStyle=jade;g.fillRect(0,0,600,720)
 p('M108 0H492L600 137V582L499 720H101L0 583V138Z',navy)
 p('M120 12H480L588 153V570L487 708H113L12 570V153Z',scarlet,honey,7)
 p('M149 33H451L556 166V549L463 683H137L44 549V166Z',jade,honey,5)
 const page=proof?proofSheet(proof):impression('tiger',true)
 g.drawImage(page,63,103,474,514)
 L('M63 103H537V617H63Z',honey,7)
 for(let y of [69,653]){
  for(let j of [0,1,2,3,4])flower(168+j*66,y,j%2?19:28,j%2?navy:scarlet,j%2?paper:honey)
 }
 for(let x of [29,571])for(let j=0;j<6;j++){
  const y=192+69*j
  E(x,y,11,11,honey)
  E(x,y,6,6,j%2?navy:sky)
 }
}
const shelf=new Map()
export function paperArt(key,proof=null){
 const id=key==='art'&&proof?proof.kind+proof.press:key
 if(shelf.has(id))return shelf.get(id)
 const c=document.createElement('canvas'),g=c.getContext('2d')
 c.width=600;c.height=720;g.lineCap='round';g.lineJoin='round'
 const b=brush(g)
 if(key==='shield')shield(g,b)
 else if(key==='ray')ray(g,b)
 else album(g,b,proof)
 // Threads, tiny inclusions and strips under the paper.
 const rnd=rng(443)
 for(let i=0;i<720;i++){
  g.fillStyle=i%2===0?'rgba(255,237,169,.031)':'rgba(101,63,34,.032)'
  g.fillRect(0,i,600,rnd())
 }
 g.globalAlpha=.136
 for(let j=0;j<5700;j++){
  const x=rnd()*600,y=rnd()*720
  g.fillStyle=j%3===2?'#795739':'#fffceb'
  g.fillRect(x,y,.1+4.84*rnd(),.45+.643*rnd())
 }
 g.globalAlpha=1
 if(shelf.size>=6)shelf.delete(shelf.keys().next().value)
 shelf.set(id,c)
 return c
}
export function miniature(canvas,key,proof){
 const g=canvas.getContext('2d')
 g.clearRect(0,0,canvas.width,canvas.height)
 const {w,h,hole}=plans[key]
 const fit=Math.min(canvas.width/w,canvas.height/h)*.954
 g.save();g.translate((canvas.width-fit*w)*.5,(canvas.height-fit*h)*.5)
 g.scale(w*fit,h*fit)
 g.beginPath()
 for(const [u,v] of sheetOutline[key])g.lineTo(u,v)
 g.closePath()
 if(hole){
  g.moveTo(.5+hole/w,.5);g.ellipse(.5,.5,hole/w,hole/h,0,0,TAU)
 }
 g.clip('evenodd')
 g.drawImage(paperArt(key,proof),0,0,1,1)
 g.restore()
}
