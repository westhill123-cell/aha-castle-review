import {playHeight as innerHeight} from './viewport.js'
import {vignette,noun} from './leaf-print.js'
import {weightG} from './arms.js'
export const stock=['mu','baechu','eggplant','cucumber']
const $=id=>document.getElementById(id)
const dishIcon=`<svg viewBox="0 0 60 50" width="44" height="39" aria-hidden="true">
<g fill="none" stroke="#66301d" stroke-width="3.3" stroke-linejoin="round" stroke-linecap="round">
<path d="M20 43H40L30 38V9M10 12H50M3 29L10 12L18 29M41 29L50 12L57 29"/>
<circle cx="30" cy="12" r="5" fill="#ecad30"/><path d="M2 29H19Q16 43 3 34Z" fill="#42abc2"/><path d="M40 29H58Q54 42 42 34Z" fill="#f88443"/>
</g></svg>`
export function weighingButton(name){
 return '<button id="'+name+'" class="weighing" aria-label="양팔저울로 가기">'+dishIcon+'<span>저울</span></button>'
}
export function rail(){
 const remove=`<svg width="26" height="26" viewBox="0 0 26 26" aria-hidden="true"><path d="M5 13H21" stroke="currentColor" stroke-width="4.3" stroke-linecap="round"/></svg>`
 const add=`<svg width="25" height="25" viewBox="0 0 26 26" aria-hidden="true"><path d="M4 13H22M13 4V22" stroke="currentColor" stroke-width="4.2" stroke-linecap="round"/></svg>`
 return `<section id="weighRail" hidden>
  <div id="armButtons">
    <button id="showGrams" class="navy" aria-pressed="false"><span aria-hidden="true">g</span><span>무게 보기</span></button>
    <button id="emptyScale" class="navy">비우기</button>
  </div>`+['왼쪽','오른쪽'].map((name,i)=>
     '<div class="weightGroup" role="group" aria-label="'+name+' 접시" id="pan'+i+'">'+
     '<button id="minus'+i+'" class="removeWeight" data-pan="'+i+'" aria-label="'+name+'에서 하나 꺼내기">'+remove+'</button>'+
     '<button id="plus'+i+'" class="addWeight" data-pan="'+i+'" aria-label="'+name+'에 담기">'+add+'<span>'+name+'</span></button></div>'+
     '<output id="mass'+i+'" class="weightLabel" aria-label="'+name+' 무게" hidden></output>'
  ).join('')+'</section>'
}
export function bottomTray(replay){
 return '<div id="scaleShelf" class="budChoices" hidden><button id="leaveScales" class="navy">'+replay+'텃밭</button>'+
  '<div class="seedBox" role="group" id="gramBox" aria-label="접시에 올릴 채소">'+stock.map(key=>
    '<button class="seed loadCrop" aria-label="'+noun[key]+' 고르기" data-load="'+key+'" aria-pressed="false">'+vignette(key)+
    '<span>'+noun[key]+'</span><b hidden>'+weightG[key]+' g</b></button>'
  ).join('')+'</div></div>'
}
const asText=n=>n.toLocaleString('ko-KR')+' g'
function rectOf(element){
 const {x,y,width,height}=element.getBoundingClientRect()
 return {x,y,w:width,h:height}
}
export function controls(api){
 const rail=$('weighRail'),shelf=$('scaleShelf')
 const toggle=$('showGrams'),clear=$('emptyScale')
 const buttons=[...shelf.querySelectorAll('[data-load]')]
 const groups=[$('pan0'),$('pan1')]
 const weighing=[$('mass0'),$('mass1')]
 const hero=$('tussleBar')
 let values=false,wr=0,last='',metrics=null
 let down=null
 let shifting=null
 function transit(v){
  if(shifting===v)return
  shifting=v
  rail.dataset.moving=shelf.dataset.moving=v?'yes':'no'
  rail.inert=shelf.inert=v
 }
 function open(yes){
  rail.hidden=shelf.hidden=!yes
  down=null;last='';metrics=null
  if(!yes)transit(false)
  if(yes)refresh()
 }
 function refresh(){
  const {chosen,length,countInAir,carry,masses}=api.state
  const key=[chosen,...length,...masses,values,countInAir,carry].join(';')
  if(last===key)return
  last=key
  const noLoad=length[0]+length[1]===0
  clear.disabled=noLoad
  toggle.setAttribute('aria-pressed',String(values))
  toggle.lastElementChild.textContent=values?'무게 숨기기':'무게 보기'
  shelf.dataset.numbers=values?'yes':'no'
  for(const b of buttons){
   b.setAttribute('aria-pressed',String(b.dataset.load===chosen))
   b.lastElementChild.hidden=!values
   b.setAttribute('aria-label',noun[b.dataset.load]+(values?' '+weightG[b.dataset.load]+'그램':'')+' 고르기')
  }
  for(let i=0;i<2;i++){
   const mass=weighing[i]
   mass.hidden=!values
   mass.textContent=asText(masses[i])
   $('minus'+i).disabled=!length[i]||carry
   $('plus'+i).disabled=carry
   $('plus'+i).dataset.full=String(length[i]>=3)
   $('plus'+i).setAttribute('aria-label',(i?'오른쪽':'왼쪽')+'에 '+noun[chosen]+' 담기')
  }
  metrics=null
 }
 function layout(box,aside=0){
  const w=box.w,h=innerHeight
  const k=w+','+h+','+values+','+aside+','+hero.offsetHeight+','+hero.offsetTop
  if(metrics&&k===wr)return metrics
  wr=k
  const bottom=rectOf(hero)
  const low=h<=540&&w>h
  const arm=rectOf($('armButtons'))
  const y=low?box.y:Math.max(arm.y+arm.h+7,box.y)
  const panH=groups[0].offsetHeight
  const top=bottom.y-9-panH
  const opener=Math.max(107,(low?bottom.y-4:top)-y)
  const safe=Math.min(w*.491-3,Math.max(...groups.map(b=>b.offsetWidth))*.5+5)
  const offset=low?Math.max(.322*w,w*.5-safe-9):Math.min(w*.5-safe,Math.max(.192*w,safe+3))
  const mid=box.x+w/2
  const lane=[mid-offset,mid+offset]
  for(let j=0;j<2;j++){
   const x=lane[j]
   const height=low?y+.622*opener:top
   groups[j].style.cssText='left:'+Math.round(x)+'px;top:'+Math.round(height)+'px'
   weighing[j].style.left=Math.round(x)+'px'
   weighing[j].style.top=Math.round(low?height-Math.max(37,weighing[j].offsetHeight+6):y+8)+'px'
  }
  const reserved=low?Math.min(w*.25,safe*2+7):0
  metrics={x:box.x+reserved,y,w:w-reserved*2,h:opener}
  return metrics
 }
 for(const p of groups){
  const remove=p.querySelector('.removeWeight'),add=p.querySelector('.addWeight')
  remove.onclick=()=>api.undo(+remove.dataset.pan)
  add.onclick=()=>api.add(+add.dataset.pan)
 }
 toggle.onclick=()=>{
  values=!values;refresh();api.compare(values)
 }
 clear.onclick=()=>api.clear()
 $('leaveScales').onclick=()=>api.leave()
 for(const b of buttons){
  const key=b.dataset.load
  b.onclick=ev=>{if(ev.detail===0)api.choose(key)}
  b.onpointerdown=e=>{
   if(down||e.button!==0||!api.ready())return
   if(!api.choose(key))return
   b.setPointerCapture(e.pointerId)
   down={id:e.pointerId,x:e.clientX,y:e.clientY,carried:false}
   e.preventDefault()
  }
  b.onpointermove=e=>{
   if(!down||e.pointerId!==down.id)return
   const x=e.clientX,y=e.clientY
   if(!down.carried&&Math.hypot(x-down.x,y-down.y)>8){
    down.carried=api.lift(key,x,y)
   }
   if(down.carried)api.drag(x,y)
  }
  b.onpointerup=b.onpointercancel=b.onlostpointercapture=e=>{
   if(!down||e.pointerId!==down.id)return
   const moved=down.carried
   down=null
   if(moved)api.drop(e.type!=='pointerup',e.clientX,e.clientY)
  }
 }
 return {open,transit,refresh,layout,seed:id=>rectOf(buttons.find(b=>b.dataset.load===id)),
  get digits(){return values}}
}
