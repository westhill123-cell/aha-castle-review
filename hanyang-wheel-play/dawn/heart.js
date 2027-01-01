// Painted examples of a seed-bearing variety. The number and relative
// size of the seeds is illustrative. UV follows the outline from cleave.js.
import * as T from '../lib/three.module.js'
import {TAU,rng} from './atelier.js'
const {sin,cos,PI,pow,abs}=Math
function inkLayer(c,r){
 c.lineCap='round';c.lineJoin='round'
 const ellipse=(x,y,w,h,a,f,stroke,pen=1)=>{
  c.beginPath();c.ellipse(x,y,w,h,a,0,TAU)
  if(f){c.fillStyle=f;c.fill()}
  if(stroke){c.strokeStyle=stroke;c.lineWidth=pen;c.stroke()}
 }
 const mark=(d,f,s,w=2)=>{
  const path=new Path2D(d)
  if(f){c.fillStyle=f;c.fill(path)}
  if(s){c.strokeStyle=s;c.lineWidth=w;c.stroke(path)}
 }
 function dye(x,y,X,Y,...palette){
  const p=c.createLinearGradient(x,y,X,Y)
  palette.forEach((t,i)=>p.addColorStop(i/(palette.length-1),t))
  return p
 }
 const strip=(v,ink,w)=>{
  c.fillStyle=ink
  c.fillRect(v,0,w,1024);c.fillRect(512-v-w,0,w,1024)
 }
 function mirror(side,fn){
  c.save();c.translate(256,0);c.scale(side,1);fn();c.restore()
 }
 return {c,r,ellipse,mark,dye,strip,mirror}
}

function radish({c,r,ellipse,mark,dye,strip,mirror}){
 c.fillStyle=dye(0,0,0,1024,'#b7dc63','#edf0c7','#fff9df','#fffadc','#f8eab7')
 c.fillRect(0,0,512,1024)
 for(const s of [-1,1])mirror(s,()=>{
  for(let j=0;j<21;j++){
   const x=5+10.91*j+.4*r()
   const off=7*(r()-.5)
   const path='M'+x+' -12 Q'+(x+26)+' 139 '+(x+off)+' 467 T'+(x+8)+' 1025'
   mark(path,null,j%2?'#fffff23c':'#afab5519',1+r()*3.6)
  }
  for(let i=0;i<51;i++){
   const v=194+826*r()
   mark('M'+(43+r()*112)+' '+v+'Q151 '+(v-44)+' 251 '+(v-58-r()*47),null,
     i%6===0?'#d4bb8753':'#d2c58c47',r()*2+.51)
  }
  const accent=dye(0,0,0,581,'#7eaf33','#dde7a7','#fffceb','#e1cf8d')
  mark('M202 -8Q156 111 176 233T191 663Q173 822 203 1030',null,accent,4)
  mark('M220 -8Q169 111 192 233T203 663Q191 822 216 1030',null,'#feffe1cc',9)
 })
 strip(0,dye(0,0,0,684,'#639d37','#84bc3a','#d2e174','#f4e9bc','#e3c792'),14)
 strip(17,'#d3cb7e96',3)
 for(let j=0;j<215;j++){
  const x=24+r()*464,y=1024*r()
  ellipse(x,y,.89+2*r(),2+3*r(),r()-.5,r()>.65?'#b7b07740':'#fffff6')
 }
}

function eggplant({c,r,ellipse,mark,dye,strip,mirror}){
 c.fillStyle=dye(0,0,0,1024,'#cbce73','#eee8bc','#fff3d3','#fff7cc','#f3e2a4')
 c.fillRect(0,0,512,1024)
 for(let s of [-1,1])mirror(s,()=>{
  const core='M5 223C21 324 182 401 182 614Q183 845 117 904Q18 932 11 812C11 751 104 716 61 504Q27 386 5 223Z'
  mark(core,dye(0,299,0,906,'#fff1bd','#e5cf7b','#dfb97e','#edd791'),'#fff5c9',14)
  mark('M13 -11Q13 268 86 371T182 642Q169 773 106 851Q189 617 57 370Q-9 234 13 -11Z','#efd28594')
  for(let j=0;j<4;j++){
   mark('M'+(46+j*38)+' 2Q60 161 189 349Q239 466 216 787Q212 911 182 1032',null,j%2?'#fffac5a6':'#bea7533b',3)
  }
  for(let i=0;i<31;i++){
   const a=i*2.3999
   const x=99+sin(a)*(.692+.308*r())*(34+26*sin(i*.32))
   const y=416+i*14.44+sin(a*.61)*20
   const height=8+r()*7,turn=.38*r()+sin(a)*.4
   ellipse(x,y+4,height*.739,height*1.074,turn,'#74462255')
   ellipse(x,y,6+height*.19,height,turn,'#b5833a','#fff1b5',2.31)
   ellipse(x-1.7,y-2.7,3.99,height*.668,turn,'#e3c075')
   ellipse(x-1.8,y-3.9,1.8,height*.341,turn,'#fff1c0')
  }
 })
 strip(0,'#47214a',14)
 strip(14,'#a3ac52',7)
 strip(21,'#e1dc8f',9)
}

function cucumber({c,r,ellipse,mark,dye,strip,mirror}){
 c.fillStyle=dye(0,0,512,0,'#4e9b39','#a4cc55','#d8e681','#f4f698','#cfe881','#b2d36b','#468833')
 c.fillRect(0,0,512,1024)
 strip(0,'#195c24',23)
 strip(23,'#6aa237',13)
 for(const s of [-1,1])mirror(s,()=>{
  for(let j=0;j<12;j++){
   const x=87+j*11
   const color=j%4===0?'#d5e785a1':j%2?'#ecf9a37c':'#80b34d6b'
   mark('M'+x+' -9Q'+(x-11)+' 112 '+(x+6)+' 413 T'+(x-6)+' 1036',null,color,4+r()*5)
   for(let i=0;i<73;i++)ellipse(x+r()*17,1024*r(),1+1.4*r(),2+2.6*r(),0,color)
  }
  mark('M0 46 C125 94 144 284 152 478S126 895 0 965Z',
    dye(0,0,143,0,'#d6dc61','#c7d867','#bbd064','#cee45e'),'#eef193',5)
  for(let i=0;i<16;i++){
   const y=131+i*49+17*r()
   const phase=i/15*PI
   const x=27+42*sin(phase)+r()*33
   const a=.27+.537*r()
   const size=16+4.92*r()
   c.save();c.translate(x,y);c.rotate(-a)
   c.scale(size/18,.52+size/40)
   const shape='M0 -25 Q31 -9 13 17Q2 31 -13 17Q-28 0 0 -25Z'
   mark(shape,'#fff6bc','#a2ab42',3.3)
   mark('M0 -18 Q14 -3 7 11Q-1 21 -8 9 Q-11 -1 0 -18Z','#e1de83','#fffedb',1.9)
   mark('M-10 -5L-6 -11',null,'#fffde0',4)
   c.restore()
  }
 })
 mark('M253 26C252 148 244 224 257 446S249 827 259 995',null,'#f9f8a7',13)
}

function cabbage({c,r,dye,mark,ellipse,mirror,strip}){
 // Leaves unfold from the short stem. Wide white ribs form the base;
 // the green tips turn inward, curling over the yellow central leaves.
 c.fillStyle=dye(0,0,0,1032,'#5d972b','#92ac30','#a5ba44','#dfe197','#fbf9da','#e6d6a7')
 c.fillRect(0,0,512,1024)
 const sides=[-1,1]
 for(let j=0;j<=9;j++){
  const f=j/9
  if(j%2===0)sides.reverse()
  for(let s of sides)mirror(s,()=>{
   const shift=r()-.5
   const birth=992-20*j+shift*49
   const width=238-20.81*j+shift*24
   const basal=110-9.45*j+r()*10
   const apex=9+pow(f,1.125)*584+r()*(52+29*f)
   const slant=24+r()*74
   const middle=apex+(birth-apex)*(.197+.18*r())
   const phase=r()*TAU
   const dis=1.-.54*f
   const stalk=new Path2D()
   stalk.moveTo(0,birth+110)
   stalk.bezierCurveTo(width*.78,birth+20,width-.69*slant,birth-83,width-.24*slant,middle+34)
   for(let k=0;k<=105;k++){
    const t=k/105
    const x0=(width-.24*slant)*cos(t*1.88)
    const y0=middle+34-(middle+34-apex)*sin(t*1.42)
    const wobble=(.8+.47*sin(t*21+phase))*dis
    const x=x0+wobble*(8*sin(55*t+phase)+7*sin(112*t)+3*sin(t*156))+sin(t*PI)*14
    const y=y0+wobble*(14*cos(t*49+phase)+10*sin(t*77)+8*sin(115*t+phase)+r()*7)
    stalk.lineTo(x,y)
   }
   stalk.bezierCurveTo(-26,middle-35,9,middle+103,0,birth+110)
   const tip=j<2?'#5c8827':j<4?'#8da21a':j<7?'#d6af15':'#de9422'
   const mid=j<2?'#b8d12f':j<4?'#e8de20':'#ffd334'
   c.fillStyle=dye(0,apex,0,birth,tip,mid,'#ffed82','#fff7bb','#fffce2','#f5eed7')
   c.fill(stalk)
   c.lineJoin='round';c.lineWidth=7.1-f;c.strokeStyle=j<4?'#758426':'#b68b22';c.stroke(stalk)
   c.save()
   c.clip(stalk)
   c.lineWidth=12-3*f;c.strokeStyle='#fffeca';c.stroke(stalk)
   // A pale rib with a few side branches.
   const tipY=apex+.276*(birth-apex)
   const midX=width*.59+4*r()
   const rib=new Path2D()
   rib.moveTo(basal,birth+104)
   rib.quadraticCurveTo(width*.87,birth-34,width-.61*slant,tipY+36)
   rib.quadraticCurveTo(width*.44,middle+88,basal-51,birth+89)
   c.fillStyle=dye(0,tipY+26,0,birth,'#fffed875','#fffddd','#fffef3');c.fill(rib)
   c.lineWidth=2.84;c.strokeStyle='#fffdf2';c.stroke(rib)
   for(let k=0;k<7;k++){
    const y=tipY+(birth-tipY)*(k*.127+.052)
    const x=midX+cos(phase+3*k)*.141*width
    mark('M'+x+' '+y+' Q'+midX+' '+(y-28)+' '+(width+r()*54)+' '+(y-95-r()*82),
     null,j<6?'#f9ffbf92':'#ffffdf7c',2+r()*6.9)
   }
   c.restore()
  })
 }
 mark('M142 1067Q213 927 222 882Q229 818 251 749Q276 755 289 822Q304 933 373 1051Z',
   dye(148,763,200,977,'#ffe781','#fffbd2','#f2e9be'),'#fffacf',7)
 for(let j=0;j<16;j++){
  const x=176+j*11
  mark('M'+x+' 1028 Q'+(x+(256-x)*.54)+' 932 '+(242+2*j)+' '+(796+63*r()),null,'#d7c57688',2.7)
 }
 strip(0,dye(0,0,0,1024,'#597820','#b3c934','#f6eeaa','#ded3a0'),4)
}

const produce={mu:radish,eggplant,cucumber,baechu:cabbage}
function* sectionArt(id){
 const tile=document.createElement('canvas')
 tile.width=512;tile.height=1024
 const r=rng(927861+id.length*137)
 const c=tile.getContext('2d',{alpha:false,willReadFrequently:true})
 produce[id](inkLayer(c,r))
 yield
 // Broken highlights and grain keep the drawings legible under a lens.
 const rgba=c.getImageData(0,0,512,1024)
 for(let i=0;i<rgba.data.length;i+=4){
  if(i%131072===0)yield
  const m=(r()+r()+r()-1.5)*9
  rgba.data[i]+=m;rgba.data[i+1]+=m;rgba.data[i+2]+=m*.84
 }
 c.putImageData(rgba,0,0)
 return tile
}
export function* sampleMap(id){
 const tile=yield* sectionArt(id)
 const t=new T.CanvasTexture(tile)
 t.colorSpace=T.SRGBColorSpace;t.anisotropy=4
 t.name='채소의 속살 '+id
 return t
}
