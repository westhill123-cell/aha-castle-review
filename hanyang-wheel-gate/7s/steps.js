// A fading drawing in this tab, in coordinates of the painted map.
// Only recent steps are kept. It never enters the saves or the network.
import {projectMap,icon} from './symbols.js'
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x))
export function traceWalk(){
 const interval=10.2,limit=28
 let head,carry=0,sign=1
 const steps=[]
 function reset(pos){
  head=projectMap(pos);carry=0;steps.length=0
 }
 function update(pos){
  const point=projectMap(pos)
  if(!head){reset(pos);return}
  const [x,z]=head,dx=point[0]-x,dz=point[1]-z
  const d=Math.hypot(dx,dz)
  if(d<1e-4)return
  if(d>26){reset(pos);return}
  const nx=dx/d,nz=dz/d
  for(let u=interval-carry;u<=d;u+=interval){
   const a=x+nx*u+nz*sign*3.21,b=z+nz*u-nx*sign*3.21
   for(let j=steps.length-1;j>=0;j--)if(Math.hypot(steps[j].x-a,steps[j].y-b)<5.9)steps.splice(j,1)
   steps.push({x:a,y:b,sign,angle:Math.atan2(nx,-nz)*180/Math.PI+sign*8})
   sign*=-1
   if(steps.length>limit)steps.shift()
  }
  carry=(carry+d)%interval
  head=point
 }
 function impressions(pos){
  const [x,y]=projectMap(pos)
  return steps.filter(dot=>Math.hypot(dot.x-x,dot.y-y)>16)
 }
 return {update,reset,impressions}
}
export function wayfinder(){
 const log=traceWalk(),control=document.getElementById('pausePath'),footprints=document.getElementById('mapSteps')
 const note=document.querySelector('.atlasHeader p'),first=note.textContent
 const tag=document.createElement('span'),label=document.createElement('b')
 label.textContent='멈추기'
 const stripe=document.createElement('i')
 stripe.setAttribute('aria-hidden','true')
 control.replaceChildren(tag,label,stripe)
 let last=undefined,total=0,progress=-1,opened=false
 function tick(walk){
  log.update(walk.pos)
  control.hidden=!walk.moving
  const place=walk.destination
  if(place!==last){
   tag.hidden=!place
   label.textContent=place?'멈추기':'잠깐 멈추기'
   const text=place?place.name+'까지 걷는 중. 멈추기':'잠깐 멈추기'
   control.setAttribute('aria-label',text)
   control.classList.toggle('trip',!!place)
   if(place){
    tag.innerHTML=icon(place.id==='avenue'?'gate':place.id)
    tag.append(place.name)
    progress=-1;total=Math.max(.01,walk.remaining)
   }else tag.replaceChildren()
   last=place
  }
  if(place){
   const current=clamp(1-walk.remaining/total,0,1)
   if(current-progress>.01||current===1&&progress<1){
    progress=current;stripe.style.transform='scaleX('+progress.toFixed(3)+')'
   }
  }
 }
 function draw(pos){
  const visible=log.impressions(pos)
  note.textContent=opened&&visible.length?'걸어온 길에 발자국이 생겼어요. 어디로 갈까요?':first
  opened=true
  footprints.innerHTML=visible.map(({x,y,sign,angle},i)=>
   '<g transform="translate('+x.toFixed(2)+' '+y.toFixed(2)+') rotate('+angle.toFixed(1)+') scale('+sign+' 1)" opacity="'+(.44+.56*(i+1)/visible.length).toFixed(2)+'">'+
   '<path d="M-2.5 1C-4-2-3-5 0-5Q3.9-5 2.7-1L1.7 1Z M-2.4 2H1.8Q2 5-.3 5Q-2.7 5-2.4 2Z" stroke="#fff3c6" stroke-width=".95" fill="#76381c"/></g>').join('')
 }
 return {tick,draw,reset:log.reset}
}
