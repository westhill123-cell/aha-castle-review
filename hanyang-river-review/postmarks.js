// Painted keepsakes for a single canvas. Sizes are in paper units.
// The vessel and sail come from the child's actual saved marks.
import {fabricPreview,dyes} from './cloth.js'
import {heightOf,radiusAt,flower} from './wheel.js'
const {sin,cos,PI,max}=Math,tau=2*PI
function pen(c){
 c.lineCap=c.lineJoin='round'
 function draw(p,fill,line,w=2){
  if(fill){c.fillStyle=fill;c.fill(p)}
  if(line){c.lineWidth=w;c.strokeStyle=line;c.stroke(p)}
 }
 function oval(x,y,r,d,paint,line,w,angle=0){
  const p=new Path2D();p.ellipse(x,y,r,d,angle,0,tau);draw(p,paint,line,w)
 }
 const path=(data,...opts)=>draw(new Path2D(data),...opts)
 function group(x,y,k,fn,rot=0){
  c.save();c.translate(x,y);c.rotate(rot);c.scale(k,k);fn();c.restore()
 }
 function shades(x,y,u,v,...colors){
  const g=c.createLinearGradient(x,y,u,v)
  colors.forEach((color,j)=>g.addColorStop(j/(colors.length-1),color));return g
 }
 return {oval,path,draw,group,shades}
}
export function sketch(c,id,record={},fabric=null,detail=''){
 c.save()
 const {oval:E,path:P,draw,group:G,shades:S}=pen(c)
 const cream='#fff4ce',toast='#8d512c',coal='#3c251d',blue='#1b5760'
 const honey=S(-40,-30,43,49,'#ffe37d','#ffbd37','#e77724')
 function eyes(x,y,scale=1){
  for(const f of [-1,1]){
   E(f*x,y,5.8*scale,7.8*scale,coal)
   E(f*x-1.6*scale,y-3*scale,2.3*scale,2.9*scale,'white')
   E(f*x+.8*scale,y+3.8*scale,1.1*scale,1.1*scale,'#ffc584')
  }
 }
 function beak(x,y){
  G(x,y,1,()=>{
   P('M-7 0 Q0 17 7 0Z','#ce5116','#8f3713',1.3)
   P('M-11 0 Q-2 -11 8 -3L11 0Q2 6 -11 0Z','#ff9125','#a4460a',1.5)
   E(-3,-2.5,3,1.4,'#ffd475')
  })
 }
 function chick(){
  P('M19 4 Q43 -12 48 -6 Q50 9 34 18L12 22','#eda933',toast,2)
  P('M-12 20V34M-20 36L-12 32L-7 35M12 20V34M5 36L11 32L16 36',null,'#bc5a16',4)
  E(0,6,34,24,honey,toast)
  E(-3,12,22,16,cream)
  E(24,6,14,10,'#ffbd38','#cf7222',1.5,.42)
  P('M-32 -10Q-38 -38 -8 -40L-14 -48Q-9 -50 -3 -44L0 -52Q4 -52 4 -44L9 -48Q13 -45 9 -41Q36 -38 31 -10Q27 9 0 8Q-32 8 -32 -10',S(-12,-27,30,6,'#fff194','#ffd14e','#f89528'),toast)
  G(-4,-16,.81,()=>{eyes(15,0);beak(0,7)})
  for(const x of [-23,18])E(x,-7,5.7,2.9,'#f48146')
 }
 function persimmon(dry=false){
  P('M-27 -34C-53 -43 -64 -7 -55 20Q-44 49 0 49Q49 48 56 19C66 -16 45 -45 21 -36Q0 -43 -27 -34Z',S(-25,-32,34,39,dry?'#e99343':'#ffba32',dry?'#c55820':'#fb6e19',dry?'#913512':'#d34711'),'#8e411d',2.6)
  if(dry){
   for(const f of [-1,1])for(const x of [0,14,27,39]){
    c.save();c.scale(f,1);c.translate(x,0)
    P('M-3 -27Q6 -13 2 -6T5 15Q10 23 -4 37',null,'#7d290e6b',2);c.restore()
   }
  }
  E(-34,-11,8,14,'#ffd581b9',null,0,.45)
  P('M-9 -36Q-19 -51 -40 -39L-22 -30Q-37 -24 -32 -15Q-20 -16 -5 -25L1 -11Q14 -13 18 -24L36 -22Q41 -28 26 -34L42 -40Q21 -50 9 -38L12 -57H2L-1 -40Z',dry?'#907439':'#699444','#605126',2.5)
 }
 function tiger(){
  const orange=S(-64,-32,30,84,'#ffb340','#f57d1d','#d25718')
  for(const s of [-1,1]){
   E(40*s,-41,20,19,orange,coal,3)
   E(40*s,-40,11,11,'#713b29')
   E(40*s,-39,7,7,'#ed8861')
  }
  E(0,0,60,51,orange,'#552d17',3)
  P('M-13 -49Q0 -30 13 -49M-22 -45Q-14 -14 0 -19Q17 -16 22 -45Q10 -25 5 -30L0 -41L-6 -29Q-16 -31 -22 -45',coal)
  E(-25,9,28,24,cream);E(25,9,28,24,cream)
  E(0,29,36,22,cream)
  for(const s of [-1,1]){
   c.save();c.scale(s,1)
   P('M51 -23Q55 -19 56 -13L36 -12M59 -6L60 3L39 1M58 11L53 22L35 15',coal)
   E(17,1,10,12,'#fffbdf','#753415',1.7)
   E(13,-3,5.9,7,coal);E(12,-6,2,2,'white')
   P('M6 -12Q11 -22 31 -20',null,coal,4)
   P('M25 22L52 21M26 27L50 34M25 33L45 44',null,coal,1.8)
   c.restore()
  }
  E(0,32,8.5,10.8,'#63241d');E(0,38,5,3.5,'#ff8a74')
  E(-9,19,15,10,'#fff6d8');E(9,19,15,10,'#fff6d8')
  P('M-10 11Q-10 5 0 5T10 11L0 19Z','#532b20',coal,1.6)
 }
 function pottery(p){
  if(!p)return
  const h=heightOf(p),top=radiusAt(p.r,1),factor=120/max(h,2*max(...p.r)/1000)
  const body=new Path2D()
  const side=i=>radiusAt(p.r,i/72)*factor
  const H=h*factor
  for(let i=72;i>=0;i--)body[i===72?'moveTo':'lineTo'](side(i),H*(.5-i/72))
  body.quadraticCurveTo(0,H*.5+8,-side(0),H*.5)
  for(let i=0;i<=72;i++)body.lineTo(-side(i),H*(.5-i/72))
  body.closePath()
  const wash=S(-61,-20,55,21,'#326566','#68a294','#94c1a8','#679a8b','#2d6063','#153c46')
  draw(body,wash,'#20585b',3)
  c.save();c.clip(body)
  const front=p.marks.at(-1)[0]/1024
  for(const [x,y,k] of p.marks){
   const a=(x/1024-front)*tau
   if(cos(a)<.07)continue
   const v=1-y/512
   c.save();c.translate(sin(a)*radiusAt(p.r,v)*factor,H*(.5-v));c.scale(cos(a),1)
   c.scale(factor*(k===2?.083:.125)/64,factor*(k===2?.083:.125)/64)
   flower(c,k,'#fff9de','#295860');c.restore()
  }
  for(const f of [-1,1])for(const h0 of [.406,.448]){
   E(0,f*H*h0,58,1.12,'#ecf1ca')
  }
  c.restore()
  E(0,-H*.5,top*factor,top*factor*.15,'#44756e','#e8f3d9',2)
 }
 function ship(){
  P('M-64 6Q-47 59 25 45Q64 39 86 0Q23 20 -64 6Z',S(-65,9,53,22,...[['#4f922d','#aacf45','#dbec73'],['#cb3719','#ff8a23','#ffb531'],['#e18a14','#ffd32e','#fff473'],['#6f3c17','#9b5a26','#e8b66c']][record.leaf??1]),'#964b16',2.7)
  P('M-58 12Q-1 45 81 5M-7 30L-33 18M18 29L-1 43M40 25L34 35',null,record.leaf===0?'#629434':record.leaf===3?'#5a2f0e':'#d34d20',2.3)
  P('M-6 10L-10 -67',null,'#663a1a',4)
  const sail=new Path2D('M-7 -61Q30 -51 60 -4Q29 9 -6 1Z')
  draw(sail,cream,'#a45a27',2)
  c.save();c.clip(sail)
  if(record.sail||fabric&&record.sailMade)c.drawImage(record.sail?fabricPreview(record.sail):fabric,-19,-64,82,78)
  else P('M-10 -50L42 7H23L-11 -32Z','#e75c2f')
  c.restore()
  P('M-10 -66L-37 -63L-27 -56L-33 -49L-9 -52Z','#df542a',toast,1.6)
  E(-36,-2,15,16,'#b76736','#703816',2)
  E(-36,-12,19,7,'#704524');E(-36,-20,2.5,6,'#714420',null,0,.39)
  E(-40,-3,2.1,3,coal);E(-30,-3,2.1,3,coal)
  P('M-38 3Q-34 8 -31 3',null,coal,1.5)
 }
 function child(girl=false){
  E(0,57,43,12,'#8b432a26')
  P('M-21 6Q-35 15 -41 55Q-3 68 41 56Q37 21 22 4Z',girl?'#c64443':'#277c84','#57352d')
  P('M-26 8Q-39 6 -48 27L-31 38Q-21 24 -15 34L26 30L28 11Q12 4 -26 8Z',girl?'#efb832':'#82b37a','#98612d')
  P('M-20 2L6 28L21 5',null,'#fff6d6',6)
  E(0,-19,46,41,'#3b2624')
  E(0,-12,40,34,'#ffd095','#512e23')
  P('M-41 -13Q-54 -47 -16 -57Q17 -68 35 -46L43 -16Q29 -21 12 -40Q-15 -19 -41 -13','#402527')
  eyes(15,-12,.68)
  E(-28,-3,7,4,'#f58c6e');E(28,-3,7,4,'#f58c6e')
  P('M-8 1Q0 11 8 1',null,coal,2)
  if(girl)G(35,-38,.41,()=>flower(c,0,'#f44846','#fff3b5'))
  else{E(0,-56,14,12,coal);E(0,-44,16,2.6,'#35806a')}
  G(-28,40,.28,()=>persimmon())
  E(-40,42,6.8,6.8,'#ffbc82')
 }
 function duck(large){
  const down=large?'#faf4d2':'#ffe17b',gold=large?'#d9b076':'#f5911f'
  E(0,40,59,15,'#2359544a','#d4fff2',2.4)
  P('M-22 18 Q-68-17 -48 28Q-44 39-19 37M22 18Q68-17 48 28Q44 39 19 37',down,toast,2)
  E(0,26,36,23,down,toast,2)
  E(0,31,23,15,'#fff7dc')
  E(-3,-16,38,37,S(-14,-43,22,19,down,down,gold),toast,2)
  P('M-7-50 Q-16-68-2-56Q10-71 6-51',down,toast,2)
  G(-4,-16,1,()=>eyes(17,-1,.87))
  for(const j of [-1,1])E(-4+26*j,-7,6,3,'#f2986d')
  P('M-21 -6 Q-4 -17 12 -6 Q11 7 -6 5Q-22 5 -21 -6','#f38429','#9e4524',2)
  E(-5,-6,18,6,'#ffb836','#a94d23',2);E(-11,-8,6,1.5,'#ffe09b')
 }
 function shoal(){
  for(const [x,y,r,z] of [[-64,-5,.91,.12],[27,-20,.83,-.2],[-7,34,1.13,.09],[78,16,.69,-.37]]){
   G(x,y,r,()=>{
    P('M-19 0L-39-14Q-32-1-39 14Z M-9-6L-9-18L12-8Z','#e97a2f',toast)
    E(1,0,27,13,S(-2,-13,0,12,'#ffba4d','#fff4a1'),toast,2)
    P('M12-10Q3 0 12 10M-4 1L-14 6',null,'#d87124',2)
    E(19,0,3.6,4.2,coal);E(18,-1.5,1.45,1.45,cream)
    E(33,-6,3,3,'#ffffff2b','#fbfbe2',1.7)
   },z)
  }
 }
 function traces(){
  E(0,5,82,59,S(-40,-41,0,59,'#ffe8ac','#df8644'),toast,3)
  E(0,5,75,53,null,'#be6a35',1.6)
  P('M-58 -19L0 19L60-19M0 19L0-18',null,'#613d43',6)
  for(const [x,col] of [[-58,'#933413'],[0,'#28634f'],[60,'#753a7d']]){
   E(x,-19,9,9,col,cream,1.7)
   G(x,-19,1,()=>P('M0-6L1.6-2L6 0L1.5 2L0 6L-2 2L-6 0L-1.7-2Z',cream))
  }
  // From above, keep the shortest shadow visible behind the top of the peg.
  P('M-5 19V9H5V19Q0 24 -5 19',S(-5,0,5,0,'#ffe5a7','#e39c46','#8a4322'),toast,1.4)
  E(0,9,5,3.5,'#ffe7a2',toast,1.5)
 }
 function sun(){
  const glow=S(-40,-18,46,6,'#407a70','#174846','#316e65','#163f44')
  for(const f of [-1,1]){
   P('M'+(f*45)+' 2L'+(f*58)+' 51M'+(f*53)+' 49L'+(f*63)+' 49',null,blue,8)
   P('M'+(f*45)+' 2L'+(f*58)+' 51',null,'#ffd264',2.5)
  }
  P('M-69 -11Q-56 39 -3 43Q55 42 69 -11Z',glow,blue,3)
  for(const z of [-3,-2,-1,0,1,2,3])G(z*11,34-z*z*1.68,1,()=>P('M0 7Q9 -2 0 -12Q-10 -3 0 7',null,'#d3ad57',1.4),z*.2)
  E(0,-10,69,31,'#21484d','#ce8d31',5)
  E(0,-10,59,27,'#4b8680','#ffffcf',2)
  c.save()
  const a=new Path2D();a.ellipse(0,-10,57,26,0,0,tau);c.clip(a)
  for(let j=-4;j<5;j++)P('M0 19L'+j*25+' -44',null,'#f8ecba',1.25)
  for(let j=-2;j<3;j++)E(0,-20+j*11,68,25,null,'#edeac2',1.2)
  c.restore()
  P('M0 12L23 -24',null,'#153237',4)
  P('M-4 14L1 -23L4 14Z','#ffe587','#9d6225',1.25)
  E(23,-24,4.8,5,'#e56222','#ffdf62',2)
 }
 function weave(){
  P('M-74 -56Q-1 -53 74 -56',null,toast,5)
  c.save();c.rotate(-.045)
  c.shadowOffsetY=4;c.shadowColor='#5f2c284a';c.shadowBlur=4
  if(fabric)c.drawImage(fabric,-57,-55,114,114)
  else{c.fillStyle='#ca4c37';c.fillRect(-57,-55,114,114)}
  c.restore()
  for(const x of [-39,36])G(x,-54,.88,()=>P('M-4 -9H4V10Q1 13 -4 9Z','#d08b38',toast,1.3),x<0?.07:-.13)
 }
 if(id==='chime'){
  G(-3,-7,.896,()=>{
   P('M0 -98L0 -61M0 -16V52',null,toast,3.7)
   E(0,-47,8,13,null,toast,4)
   P('M-4 -51C-39 -44 -24 -12 -41 -3L-39 3H37L41 -3C25 -15 36 -48 -4 -51',S(0,-56,0,0,'#6fb290','#115654','#2b7670'),toast,3)
   P('M-28 -31Q0 -37 28 -31L30 -25Q0 -29 -30 -25Z',honey,toast,1.62)
   P('M-36 -9Q1 -13 36 -9L40 -4H-40Z',honey,toast,1.8)
   for(let x of [-19,0,19])E(x,-18,5.89,5.89,'#f6bf5a','#fff8c9',1.47)
   E(0,0,42,5.61,'#965323',toast,2)
   E(0,3,6.5,6,'#f2b648',toast,2)
   P('M-42 56Q-15 29 22 51L49 39L42 55L49 74L22 62Q-18 84 -42 56',S(-20,43,0,69,'#e44a18','#ffa040'),toast,3)
   P('M-13 44Q-2 55 -16 70M24 50L27 63M-33 58Q-30 61 -26 59',null,toast,2)
   E(-23,53,6.5,6.5,cream,toast,1.7);E(-24,53,3.7,3.7,coal)
   P('M-5 51Q6 55 -5 60M7 51Q18 55 7 60',null,'#fce09a',2.28)
   for(const f of [1,-1])G(f*64,-10,1,()=>{
    c.scale(f,1)
    P('M-11 -13Q0 2 -11 13M-1 -21Q18 2 -1 21',null,cream,4)
   })
  },-.102)
 }else if(id==='yard'||id==='hello'){
  for(const [x,y,r,k] of [[-59,21,.7,.16],[61,19,.75,-.12],[-3,6,1.16,.02]])G(x,y,r,chick,k)
  for(let j=0;j<10;j++)E(-53+j*11,49+6*sin(j*12.2),3.4,2.3,'#bc6830',null,0,j)
 }else if(id==='salgu'){
  const coat=S(-24,-58,27,23,'#ffab45','#e95617'),dark='#462c2a'
  G(-5,-6,.91,()=>{
   P('M-48 20L-71 -57Q-72 -72 -58 -66L-18 -45H28L57 -67Q69 -75 67 -54L49 23Z','#fff3df',toast,3)
   P('M-64 -59L-36 -45L-56 -27Z M58 -59L38 -44L57 -27Z','#db857d')
   E(-2,2,65,53,'#fff9e6',toast,2.5)
   P('M-67 5Q-67 -47 3 -53L-3 -34L-24 -20L-31 -3Z',coat)
   P('M15 -52Q64 -43 63 5L30 -5L27 -19Z',dark)
   P('M-42 -34L-31 -26M-31 -41L-19 -33',null,'#b93b16',4.8)
   eyes(27,3,1.46)
   E(-1,16,5,3.9,'#ab4c32')
   P('M-12 22Q-5 29 -1 20Q5 28 13 22',null,coal,2.6)
   for(const s of [-1,1])G(51*s,15,1,()=>{
    E(-12*s,1,10,5,'#ffad7a')
    P(s===1?'M0 0L25 -3M1 7L24 14':'M0 0L-25 -3M-1 7L-24 14',null,toast,2)
   })
  },-.13)
  const yarn=dyes[record.pattern?.marks.at(-1)?.[3]]||'#db3f28'
  P('M24 50Q6 69 -10 50T-51 58',null,yarn,5)
  E(36,40,25,25,yarn,toast,1.8)
  P('M18 52Q28 30 53 26 M24 58Q35 38 58 33 M32 62Q39 48 59 41 M16 42Q26 27 45 18',null,'#fffff676',3)
 }else if(id==='river'){
  if(detail==='ducks'){
   G(0,-7,.94,()=>duck(true))
   G(-75,19,.67,()=>duck(false),.09)
   G(75,19,.67,()=>duck(false),-.09)
  }else if(detail==='minnows')shoal()
  else{
   ship()
   if(detail==='wind')P('M-141 -33 Q-83 -35-29-33 Q-13-33-24-42 Q-29-45-33-40 M-113-23H-42 M-95-13H-67',null,'#fffdde',4)
  }
 }
 else if(id==='cloth')weave()
 else if(id==='jar')pottery(record.pot)
 else if(id==='sun')detail==='shadows'?traces():sun()
 else if(id==='gam'){
  if(record.tiger){
   G(14,8,.95,tiger,.14)
   G(-43,-33,.43,()=>persimmon(true),-.13)
   P('M-56 -31l-13 -1M-59 -40l-9 -11M-62 -24l-12 5',null,'#a54616',3)
  }else{
   P('M-48 -33Q-3 7 51 -34',null,'#8b441e',3)
   G(-32,8,.58,()=>persimmon())
   G(36,9,.48,()=>persimmon(true))
  }
 }else if(id==='tale')child(true)
 else if(id==='people'){
  G(34,2,.69,()=>child(false),.09);G(-23,3,.78,()=>child(true),-.078)
 }
 c.restore()
}
import {fromBed} from './dawn/crop-book.js'
import {souvenir} from './dawn/phoenix.js'
import {wingStamp} from './dawn/kite-book.js'
import {proofStamp} from './dawn/proof.js'
export function paintPage(canvas,id,record,fabric,detail){
 if(id==='gate'){souvenir(canvas);return}
 const c=canvas.getContext('2d'),{oval:E,path:P,shades:S,group:G}=pen(c)
 const river=id==='river',pot=id==='jar',indoor=['jar','cloth'].includes(id)
 c.save();c.scale(canvas.width/372,canvas.height/166)
 c.fillStyle=S(0,0,0,165,river?'#99d3cb':indoor?'#edca91':'#ade1d8','#ffefc3','#f8d394');c.fillRect(0,0,372,166)
 if(indoor){
  for(let q=0;q<6;q++){
   const x=7+q*72
   c.fillStyle='#f9ddaa';c.fillRect(x,4,64,120)
   for(let j=0;j<5;j++)c.fillRect(x+3+j*12,8,2,105)
   for(let j=1;j<7;j++)P('M'+x+' '+j*17+'h64',null,'#d4954b88',1)
   P('M'+x+' 0v130',null,'#9e502c99',7)
  }
  P('M0 105H372V166H0Z','#c18147')
  for(const y of [112,122,138,157])P('M0 '+y+'H372',null,'#985736',2)
 }else{
  if(detail==='animals'){
   c.fillStyle=S(0,0,263,21,'#204568','#467294','#edc88500');c.fillRect(0,0,372,108)
   E(62,28,15,15,'#fff9d5');E(69,22,15,15,'#30577b')
   for(let j=0;j<17;j++)E(9+j*79%144,7+j*17%37,1+j%2*.35,1+j%2*.35,'#fff2ba')
  }
  E(296,43,26,26,'#ffe698','#fff9d5',4)
  for(let i=0;i<5;i++){
   const x=5+75*i,y=37+16*cos(21.9*i)
   E(x,y,24,4,'#ffffe9ce');E(x+14,y-4,11,7,'#ffffe9ce');E(x+22,y,17,3,'#ffffe9ce')
  }
  P('M0 63Q27 20 77 63Q114 19 161 74Q227 18 267 73Q324 11 372 54V127H0Z','#678f76')
  P('M0 75Q49 35 102 89Q137 52 184 94Q227 42 293 82Q334 53 373 73V141H0Z','#386f65')
  for(let x=-14;x<400;x+=17){
   const y=85+9*sin(x*.321)
   P('M'+x+' 119V'+y,null,'#954122',5)
   E(x,y,17,20,['#ca4833','#f5a627','#d37923','#eec34a'][Math.abs(x)%4])
   E(x-6,y-6,13,10,'#ffce5155')
  }
  if(!river){
   P('M0 113Q77 99 172 115T372 112V168H0Z','#edba6b')
   P('M78 166L149 109L222 109L319 166','#ffe0a2')
   for(let j=0;j<57;j++)E((j*65.1)%372,116+(j*11.7)%49,1.5+j%4,.9+j%2,['#a03c27','#e2741e','#cc841e','#eeae39'][j%4],null,0,j*.7)
  }else{
   P('M0 97Q32 90 138 94T373 95V168H0Z',S(0,94,0,166,'#497c7b','#30aba7','#62c6bc'))
   for(let j=0;j<47;j++)E((j*79)%371,94+j*7.1%74,14.5-j%10,1.4,j%2?'#affeeb87':'#0a71735c')
   for(const s of [-1,1])G(s<0?54:311,s<0?120:137,.79,()=>{
    c.scale(-s,1);E(0,0,18,7,'#f8d26f')
    P('M-16 -1L-28 -9L-26 0L-29 6Z','#df822b')
    E(10,-1,2,2,'#473728')
   },s*.31)
  }
 }
 if(pot){
  E(185,145,73,13,'#76421d88')
  E(185,138,66,13,'#83492b');E(185,133,66,14,'#e6a34a','#804827',2)
 }
 if(!river&&!pot)E(186,138,68,11,'#743e1c34')
 G(186,83,1.04,()=>id==='kites'?wingStamp(c,record.kiteTag):id==='woodcut'?proofStamp(c,record.pressProof):id==='garden'?fromBed(c,record,detail):sketch(c,id,record,fabric,detail))
 for(const s of [-1,1]){
  for(let j=0;j<3;j++){
   G(186+s*(78+j*26),21+(j*27+s*9)%56,1-j*.19,()=>P('M0 -10L3 -3L8 0L3 3L0 10L-2 3L-8 0L-2 -3Z','#fffdd5',null))
  }
 }
 c.restore()
}
