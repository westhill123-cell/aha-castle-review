// Surface ink uses angle (u) and wheel height (v), so a design follows later edits.
import {clamp,wrap,tau,radius,inks,slip} from './clay.js'
function drawFlower(c,w,h,color){
 c.save();c.scale(w,h)
 c.fillStyle=color
 for(let k=0;k<6;k++){
  c.rotate(tau/6)
  c.beginPath();c.ellipse(0,-.64,.245,.405,0,0,tau);c.fill()
 }
 c.fillStyle=color==='#f7b625'?'#733620':'#ffcc55'
 c.beginPath();c.arc(0,0,.255,0,tau);c.fill()
 c.restore()
}
export function addPoint(mark,u,v){
 const x=Math.round(wrap(u)*10000), y=Math.round(clamp(v,0,1)*10000)
 const q=mark.xy
 if(q.length&&Math.abs(x-q.at(-2))+Math.abs(y-q.at(-1))<6)return false
 if(['ring','petal','star','band','fish','lotus'].includes(mark.tool))q.length=0
 q.push(x,y)
 return true
}
export function stroke(c,p,m,from=0) {
 if(!m.xy.length)return
 // 상감: a dark groove first, then the inlaid clay inside it
 if(m.tool==='inlay'){stroke(c,p,{...m,tool:'brush',ink:9,size:m.size*1.35},from);stroke(c,p,{...m,tool:'brush',size:m.size*.7},from);return}
 const w=c.canvas.width,h=c.canvas.height,q=m.xy
 const hue=inks[m.ink][1]
 const rn=m.size*(m.tool==='rub'?1.32:1)
 const y=i=>h*(1-q[i+1]/10000)
 const rx=i=>rn*w/(tau*radius(p.r,q[i+1]/10000))
 const ry=rn*h/p.height
 c.save()
 c.fillStyle=hue;c.strokeStyle=hue
 if(m.tool==='rub')c.globalCompositeOperation='destination-out'
 if(m.tool==='fill'){
  c.fillRect(0,0,w,h)
 }else if(m.tool==='ring'){
  c.fillRect(0,y(0)-ry/1.7,w,ry*2/1.7)
  // 귀얄 자국: the stiff grass brush leaves fine streaks along the band
  c.globalAlpha=.18;c.fillStyle='#5a4030'
  for(let k=0;k<18;k++){const yy=y(0)-ry/1.7+((k*7)%11)/11*ry*2/1.7;c.fillRect(0,yy,w,Math.max(1,ry*.05))}
  c.globalAlpha=1
 }else if(m.tool==='fish'||m.tool==='lotus'){
  for(const d of [-w,0,w]){
   c.save();c.translate(q[0]*w/10000+d,y(0));c.scale(rx(0)*3,ry*3);c.beginPath()
   if(m.tool==='fish'){
    // a little fish facing left: an oval body and a forked tail
    c.ellipse(-.15,0,.62,.34,0,0,tau);c.moveTo(.4,0);c.lineTo(.95,-.38);c.lineTo(.85,0);c.lineTo(.95,.38);c.closePath()
   }else{
    // a lotus: five pointed petals fanning up from a low cup
    for(let k=-2;k<=2;k++){const a=-Math.PI/2+k*.42;c.moveTo(0,.35);c.quadraticCurveTo(.5*Math.cos(a-.25),.35+.9*Math.sin(a-.25),.95*Math.cos(a),.35+.95*Math.sin(a));c.quadraticCurveTo(.5*Math.cos(a+.25),.35+.9*Math.sin(a+.25),0,.35)}
    c.rect(-.45,.32,.9,.12)
   }
   c.fill();c.restore()
  }
 }else if(m.tool==='band'){
  // 인화: twelve small chrysanthemums evenly round the pot at one height
  for(let k=0;k<12;k++){
   const cx=((q[0]/10000+k/12)%1)*w
   for(const d of [-w,0,w]){c.save();c.translate(cx+d,y(0));drawFlower(c,rx(0)*1.5,ry*1.5,hue);c.restore()}
  }
 }else if(m.tool==='star'){
  for(const d of [-w,0,w]){
   c.save();c.translate(q[0]*w/10000+d,y(0));c.scale(rx(0)*3,ry*3);c.beginPath()
   for(let k=0;k<10;k++){const a=-Math.PI/2+k*Math.PI/5,r=k%2?.38:.95;c.lineTo(r*Math.cos(a),r*Math.sin(a))}
   c.closePath();c.fill();c.restore()
  }
 }else if(m.tool==='petal'){
  for(const d of [-w,0,w]){
   c.save();c.translate(q[0]*w/10000+d,y(0))
   drawFlower(c,rx(0)*3,ry*3,hue);c.restore()
  }
 }else{
  c.lineCap='round';c.lineJoin='round'
  for(let i=from;i<q.length;i+=2){
   const right=q[i]*w/10000,top=y(i)
   let left=i?q[i-2]*w/10000:right,bot=i?y(i-2):top
   if(right-left>w*.5)left+=w
   if(left-right>w*.5)left-=w
   const rw=rx(i)
   for(let k=-1;k<=1;k++){
    const off=w*k
    if(Math.max(left,right)+off+rw<0||Math.min(left,right)+off-rw>w)continue
    c.save();c.translate(right+off,top);c.scale(rw,ry)
    c.beginPath()
    if(i&&(Math.abs(left-right)+Math.abs(bot-top)>.001)){
     c.lineWidth=2;c.moveTo((left-right)/rw,(bot-top)/ry);c.lineTo(0,0);c.stroke()
    }else{c.arc(0,0,1,0,tau);c.fill()}
    c.restore()
   }
  }
 }
 c.restore()
}
export function surface(width=1024){
 const cv=document.createElement('canvas');cv.width=width;cv.height=width/2
 return cv.getContext('2d')
}
export function repaint(c,p){
 c.clearRect(0,0,c.canvas.width,c.canvas.height)
 for(const m of p.marks)stroke(c,p,m)
}
export function poster(c,p){
 repaint(c,p)
 c.save();c.globalCompositeOperation='destination-over';c.fillStyle=slip[p.slip][1]
 c.fillRect(0,0,c.canvas.width,c.canvas.height);c.restore()
}
