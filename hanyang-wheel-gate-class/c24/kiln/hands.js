import {clamp,copy,counts,wrap,angleWrap,radius,push,HMIN,HMAX} from './clay.js'
import {addPoint} from './pattern.js'
export function hands(A){
 const canvas=A.canvas,m=A.bench,dot=document.querySelector('#dot')
 const height=document.querySelector('#high'),width=document.querySelector('#wide')
 let touch=null
 function handle(e){
  if(!e.isPrimary||touch||A.stage==='kiln'||A.frozen||e.button>0)return
  e.preventDefault()
  const el=e.currentTarget
  el.setPointerCapture(e.pointerId)
  const x=e.clientX,y=e.clientY,dx=x-m.cx,ray=m.ray(x,y)
  const pot=A.piece
  const h=m.t(y,pot)
  const onClay=y>m.y(1,pot)-m.unit*.24&&y<m.cy-.038*m.unit&&Math.abs(dx)<m.unit*(radius(pot.r,h)+.17)
  let type='spin',t=ray?.v??h
  if(A.stage==='shape'){
   if(el===height){type='height';t=1}
   else if(el===width){type='radius';t=.51}
   else if(onClay||ray){
    if(t>.82||y<m.y(1,pot)+.10*m.unit)type='rim'
    else type='radius'
   }
  }else if(A.stage==='paint'&&ray&&A.pen!=='base')type='mark'
  const g=touch={id:e.pointerId,x,y,px:x,py:y,last:e.timeStamp,move:0,t,ray,side:dx<0?-1:1,el,type,spin:A.spin,angle:A.angle,old:copy(pot),before:A.snapshot()}
  A.velocity=0;A.target=null;A.sound.start()
  if(type==='mark'&& (pot.marks.length>=240||counts(pot)>=10000)){
   A.toast('붓자국이 가득해요. 되돌리거나 이대로 구워 보세요.')
   touch=null;el.releasePointerCapture(e.pointerId);return
  }
  if(type==='mark'){
   g.painting=true;g.count=counts(pot);g.single=A.pen==='petal'||A.pen==='ring'
   ink(g,ray)
   A.sound.hit('paint')
  }else A.spin=false
  document.querySelector('#room').classList.add('dragging')
  if(type==='radius'||type==='rim'||type==='height')guide(g.t)
  if(type!=='spin'){dot.hidden=false;dot.style.left=x+'px';dot.style.top=y+'px'}
  A.dirty()
 }
 function guide(t){
  m.paint.u.guide.value=1;m.paint.u.height.value=t
 }
 function ink(g,pt){
  if(!pt){if(!g.single)g.mark=null;return}
  if(g.single&&g.mark)return
  if(g.count>=10000)return
  if(!g.mark){
   if(A.piece.marks.length>=240)return
   g.mark={tool:A.pen,ink:A.ink,size:[.026,.057,.102][A.tip],xy:[]}
   A.piece.marks.push(g.mark)
  }
  const xy=g.mark.xy
  const n=xy.length
  if(addPoint(g.mark,pt.u,pt.v)){
   g.count++
   m.paint.draw(A.piece,g.mark,n);g.changed=true;A.dirty()
  }
 }
 function move(e){
  const g=touch;if(!g||g.id!==e.pointerId)return
  const x=e.clientX,y=e.clientY,dx=x-g.x,dy=y-g.y
  g.move=Math.max(g.move,Math.hypot(dx,dy))
  const p=A.piece
  if(g.type==='rim'&&g.move>=4)g.type=Math.abs(dy)>Math.abs(dx)*.72?'height':'radius'
  if(g.type==='height'&&g.move>=2){
   p.height=clamp(g.old.height-dy/m.unit,HMIN,HMAX)
   m.model(p);g.changed=true;A.dirty()
  }else if(g.type==='radius'&&g.move>=2){
   // Push right or left at the touched latitude. A palm spreads pressure farther.
   const by=dx/m.unit*g.side
   const yy=g.el===width?g.t:clamp(g.t-dy/(m.unit*p.height)*.48,0,1)
   p.r=push(g.old.r,yy,by,A.hand==='palm'?.435:.172)
   m.model(p);guide(yy);g.changed=true;A.dirty()
  }else if(g.type==='mark'){
   const dist=Math.hypot(x-g.px,y-g.py),n=Math.min(24,Math.max(1,Math.ceil(dist/6)))
   for(let i=1;i<=n;i++)ink(g,m.ray(g.px+(x-g.px)*i/n,g.py+(y-g.py)*i/n))
  }else if(g.type==='spin'&&g.move>2){
   A.angle=angleWrap(g.angle+dx/m.unit*1.36)
   A.velocity=clamp((x-g.px)/m.unit*1130/Math.max(10,e.timeStamp-g.last),-4,4)
   m.rot(A.angle);A.dirty()
  }
  if(!dot.hidden){dot.style.left=x+'px';dot.style.top=y+'px'}
  g.px=x;g.py=y;g.last=e.timeStamp
  if(g.move>7&&g.type!=='spin')A.sound.hit(g.type==='mark'?'paint':'clay')
 }
 function finish(e,cancel=false){
  const g=touch
  if(!g||e&&g.id!==e.pointerId)return
  touch=null;dot.hidden=true
  document.querySelector('#room').classList.remove('dragging')
  m.paint.u.guide.value=0
  if(g.el.hasPointerCapture(g.id))g.el.releasePointerCapture(g.id)
  if(cancel){
   A.spin=g.spin;A.angle=g.angle;A.velocity=0;A.piece=g.old
   m.model(A.piece);m.paint.redraw(A.piece)
  }else if(g.type==='spin'){
   A.spin=g.move<5?g.spin:false
   if(e&&e.timeStamp-g.last>90)A.velocity=0
   if(g.move<5&&A.stage!=='ready')A.toast(A.stage==='paint'?'그릇의 겉면에 그려요.':'흙을 끌거나 나무판을 옆으로 밀어 보세요.')
  }else{
   A.spin=g.spin
   if(g.changed){
    if(!g.painting&&A.piece.marks.length)m.paint.redraw(A.piece)
    A.keep(g.before)
   }else if(A.stage==='shape')A.toast(g.type==='height'?'위로 끌면 키가 커져요.':'옆으로 밀어 볼까요?')
  }
  A.guides();A.spinUI();A.dirty();A.save()
 }
 for(const el of [canvas,height,width]){
  el.addEventListener('pointerdown',handle)
  el.addEventListener('pointermove',move)
  el.addEventListener('pointerup',e=>finish(e))
  for(const type of ['pointercancel','lostpointercapture'])el.addEventListener(type,e=>finish(e,true))
 }
 const key=e=>{
  if(A.frozen||A.stage==='kiln')return
  if(!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key))return
  e.preventDefault()
  const old=A.snapshot(),x=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0
  if(A.stage!=='shape'){A.turn(x*Math.PI/7);return}
  if(x)A.piece.r=push(A.piece.r,.51,x*.05,A.hand==='palm'?.435:.172)
  else A.piece.height=clamp(A.piece.height+(e.key==='ArrowUp'?.065:-.065),HMIN,HMAX)
  m.model(A.piece);A.keep(old);A.guides();A.dirty();A.save()
 }
 for(const el of [canvas,height,width])el.addEventListener('keydown',key)
 return {cancel:()=>finish(null,true),get active(){return !!touch},
  stationary(){const g=touch;if(g?.painting&&A.spin&&!g.single)ink(g,m.ray(g.px,g.py))}
 }
}
