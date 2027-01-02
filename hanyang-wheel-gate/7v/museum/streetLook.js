import {Vector3,MathUtils} from '../lib/three.module.js'
import {prepareRigs} from '../compat.js'
import {lanes} from './markets.js'
import {stops,aim} from './marketStops.js'
import {putLabel} from './pin.js'
import {ico} from './icons.js'
import {visibleMark,intersects} from './anchors.js'
import {threadLayout} from './lines.js'
import {openBook,inBook} from './book.js'
import {storedAge} from '../journey/lessons.js'

const {clamp}=MathUtils
const size=el=>{const b=el.getBoundingClientRect();return {x:b.x,y:b.y,w:b.width,h:b.height}}
const order=Object.keys(lanes)
const center=()=>({yaw:0,tilt:0,scale:1})
const $=s=>document.getElementById(s)
const occupied='#street button,#heading,#pad,#tip,#foley,#compose,#where,#robot,#message,#toast,#hello,.oldMap,#replyLauncher'
export const stopFor=query=>Object.hasOwn(stops,query.get('glass'))?query.get('glass'):''
export function streetLook({walk,query,renderer,activities,play,before,after,sign,allowed,age,setAge}){
 const deep=stopFor(query)
 const view=walk.cam.clone(),vec=new Vector3()
 view.userData.looking=true
 let active='',suggest='yard',dirty=true,last=0,aiming=center(),hand,boat,choice,away
 const root=document.createElement('div');root.id='hanScout'
 root.innerHTML='<button id="hsSee" hidden aria-label="한양거리 돋보기">'+ico('lens',21)+'<span>돋보기</span></button>'+
  '<div id="hsPan" hidden></div><div id="hsMarks"></div><div id="hsTools" hidden>'+
  '<div id="hsTop"><button id="hsExit">'+ico('prev',19)+'<span>'+(deep?'그림도감':'돌아가기')+'</span></button><div id="hsStops">'+
  '<button id="lmPrev" aria-label="앞 장소">'+ico('prev',20)+'</button><select id="hsLocations" aria-label="장터 장소 고르기"></select><button id="lmNext" aria-label="다음 장소">'+ico('next',20)+'</button></div>'+
  '<button id="hsBook" aria-label="그림도감 펼치기">'+ico('book',22)+'<span>도감 펼치기</span></button></div>'+
  '<div id="hsBottom"><button id="hsEnter"></button><div id="hsHint"><strong>돋보기를 눌러 보세요</strong><span>화면을 끌어 둘러봐요</span></div>'+
  '<div id="hsZoom"><button id="hsOut" aria-label="작게 보기">'+ico('minus')+'</button><button id="hsReset" aria-label="처음 시선으로">'+ico('aim')+'</button><button id="hsIn" aria-label="크게 보기">'+ico('plus')+'</button></div></div></div>'
 document.body.append(root)
 const see=$('hsSee'),back=$('hsExit'),select=$('hsLocations'),enter=$('hsEnter'),pan=$('hsPan'),marks=$('hsMarks'),tools=$('hsTools')
 for(const k of order)select.add(new Option(lanes[k][0],k))
 back.setAttribute('aria-label',deep?'그림도감으로':'걷던 곳으로')
 function tell(id){
  if(inBook())return
  openBook({id,age:age()??storedAge()??1,onAge:setAge,field:!!deep,exitLabel:'풍경으로',onExit(){dirty=true}})
 }
 function show(key,spot){
  if(!stops[key]||inBook())return
  if(!active){
   if(!allowed())return
   before();away=document.activeElement
   root.classList.add('hsFull')
   see.hidden=true;pan.hidden=tools.hidden=false
  }
  active=key;choice=spot;dirty=true;hand=null;aiming=center()
  document.body.dataset.bazaar=key
  select.value=key
  const i=order.indexOf(key)
  enter.innerHTML='<span>'+lanes[key][1]+'</span>'+ico('next',18)
  for(const [id,s] of [['lmPrev',-1],['lmNext',1]]){
   const k=order[(i+s+order.length)%order.length],el=$(id)
   el.dataset.where=k;el.setAttribute('aria-label',lanes[k][0]+'로')
  }
  if(!tools.contains(document.activeElement))back.focus({preventScroll:true,focusVisible:false})
 }
 function release(){
  active='';hand=null;last=0;choice=null
  if(boat)boat.visible=false
  root.classList.remove('hsFull');delete document.body.dataset.bazaar
  pan.hidden=tools.hidden=true;marks.replaceChildren();after()
 }
 function leave(){
  if(deep){location.replace('/journey/index.html?book=1&shelf=street#age-'+(age()??1));return}
  release()
  requestAnimationFrame(()=>{if(away?.isConnected)away.focus?.({preventScroll:true})})
 }
 function reset(){aiming=center();dirty=true}
 function zoom(step){aiming.scale=clamp(aiming.scale*step,.77,2.8);dirty=true}
 function turn(yaw,tilt){aiming.yaw=clamp(yaw,-.71,.71);aiming.tilt=clamp(tilt,-.58,.61);dirty=true}
 select.onchange=()=>show(select.value)
 for(const b of [$('lmPrev'),$('lmNext')])b.onclick=()=>show(b.dataset.where)
 see.onclick=()=>show(suggest)
 back.onclick=leave
 enter.onclick=()=>{const id=active;release();play(id)}
 $('hsBook').onclick=()=>tell(null)
 $('hsIn').onclick=()=>zoom(1.34)
 $('hsOut').onclick=()=>zoom(1/1.34)
 $('hsReset').onclick=reset
 pan.onpointerdown=e=>{
  if(e.button||hand||inBook())return
  pan.setPointerCapture(e.pointerId)
  hand={id:e.pointerId,x:e.clientX,y:e.clientY,a:aiming.yaw,h:aiming.tilt}
 }
 pan.onpointermove=e=>{
  if(hand?.id!==e.pointerId)return
  const k=sign()*(view.fov*Math.PI/180)/(Math.max(300,innerHeight)*aiming.scale)
  turn(hand.a+(e.clientX-hand.x)*k,hand.h-(e.clientY-hand.y)*k)
 }
 pan.onlostpointercapture=pan.onpointerup=pan.onpointercancel=e=>{if(e.pointerId===hand?.id)hand=null}
 root.addEventListener('wheel',e=>{
  if(!active||inBook()||e.ctrlKey)return
  e.preventDefault();zoom(Math.exp(-clamp(e.deltaY,-130,130)*.00165))
 },{passive:false})
 window.addEventListener('blur',()=>{hand=null})
 window.addEventListener('resize',()=>{dirty=true;hand=null;last=0})
 window.addEventListener('pageshow',()=>{dirty=true;last=0})
 function key(e){
  if(!active)return false
  if(inBook()||e.altKey||e.ctrlKey||e.metaKey||e.target?.tagName==='SELECT')return true
  const k=e.key,v=.079/aiming.scale
  if(k==='Escape')leave()
  else if(k==='Home'||k==='0')reset()
  else if(k==='+'||k==='=')zoom(1.23)
  else if(k==='-')zoom(.81)
  else if(k==='ArrowLeft'||k==='ArrowRight')turn(aiming.yaw+(k==='ArrowLeft'?-v:v),aiming.tilt)
  else if(k==='ArrowUp'||k==='ArrowDown')turn(aiming.yaw,aiming.tilt+(k==='ArrowUp'?v:-v))
  else return true
  e.preventDefault()
  return true
 }
 function paint(){
  const prior=marks.contains(document.activeElement)?document.activeElement.dataset.topic:null
  const prev=prior||choice
  const taken=[...tools.querySelectorAll('#hsExit,#hsBook,#hsStops,#hsZoom,#hsHint,#hsEnter')].filter(o=>o.offsetWidth).map(size)
  const items=[]
  for(const item of stops[active].pins){
   const pt=visibleMark({point:vec.set(item.x,item.y,item.z)},view)
   if(!pt)continue
   items.push({item,pt,w:Math.ceil(item.label.replaceAll(' ','').length*(innerWidth<545?14:16))+54,h:44})
  }
  const boxes=threadLayout(items,taken)
  marks.replaceChildren()
  for(const [i,{item,pt}] of items.entries()){
   if(!boxes[i])continue
   const b=putLabel(marks,item,pt,boxes[i],false,item.label,tell)
   if(item.id===choice)b.classList.add('lmChosen')
   if(prev===item.id&&prior)b.focus({preventScroll:true})
  }
  $('hsHint').querySelector('strong').textContent=marks.childElementCount?'돋보기를 눌러 보세요':'가운데 조준점을 눌러요'
  $('hsIn').disabled=aiming.scale>=2.8;$('hsOut').disabled=aiming.scale<=.77
 }
 function draw(t,force){
  if(!dirty&&!force)return
  dirty=false
  aim(view,active,aiming)
  if(active==='river'){
   boat??=activities.river.displayBoat()
   boat.position.set(6.04,-1.201,5.96)
   boat.rotation.set(.014,.18,-.01);boat.visible=true
  }else if(boat)boat.visible=false
  walk.sceneTick(t,true,view);activities.yard.ambient(0,t,true)
  walk.prepareStreet(view);prepareRigs(renderer,walk.scene)
  renderer.render(walk.scene,view)
  paint()
 }
 function invite(t){
  if(active)return
  if(!allowed()){see.hidden=true;last=0;return}
  if(last&&t-last<245)return
  last=t
  const taken=[...document.querySelectorAll(occupied)].filter(e=>e.offsetWidth&&e.offsetHeight&&getComputedStyle(e).visibility!=='hidden').map(size)
  const compact=innerWidth<715||innerHeight<451
  const w=compact?46:110,h=46,gap=innerWidth<620?9:18
  const left=gap,right=innerWidth-w-gap
  const slots=[[left,76],[right,76],[left,134],[right,134],[Math.floor((innerWidth-w)/2),innerHeight-66]]
  const spot=slots.find(([x,y])=>y+h<innerHeight-6&&!taken.some(other=>intersects({x,y,w,h},other)))
  if(!spot){see.hidden=true;return}
  let min=Infinity,best='yard'
  for(const id of order){
   const pt=stops[id].view
   const d=vec.set(pt[3],pt[4],pt[5]).distanceTo(walk.cam.position)
   vec.project(walk.cam)
   const cost=d+(Math.abs(vec.x)+Math.abs(vec.y))*.54+(vec.z>1||vec.z<0||Math.abs(vec.x)>1||Math.abs(vec.y)>1?9:0)
   if(cost<min){best=id;min=cost}
  }
  suggest=best
  see.setAttribute('aria-label',lanes[best][0]+'부터 돋보기로 살펴보기')
  see.classList.toggle('hsCompact',compact)
  see.style.cssText='left:'+spot[0]+'px;top:'+spot[1]+'px;width:'+w+'px'
  see.hidden=false
 }
 if(deep)show(deep,query.get('spot'))
 return {get active(){return !!active},draw,invite,key}
}
