import {answers,pull} from './replyBook.js'
import {slot,medal} from './ledger.js'
const $=id=>document.getElementById(id)
const icon='<svg viewBox="0 0 54 46" aria-hidden="true"><g fill="#ffedb9" stroke="#ad6629" stroke-width="1.5"><path d="M4 15L26 3l23 12v26H4z"/><path d="M11 21V9h31v13L27 32z" fill="#fffef4"/><path d="M4 16l23 14 22-14v25H4z"/><path d="M4 41l23-16 22 16z"/></g><circle cx="27" cy="27" r="7" fill="#bd4626"/><path d="M27 22v10m-4-5h8m-7-3 6 6m-6 0 6-6" stroke="#ffe893" stroke-width="1.6"/></svg>'
const inside='<div id="letterSheet"><div id="replyHead"><small>경회루에서 온 답장 · 창작</small><h2 id="replyTitle"></h2><button id="foldExit" type="button">장터로</button></div>'+
 '<button type="button" id="pairNotes" aria-label="두 손님의 떡 그림 맞대기"><span id="openingReply">답장을 펴고 있어요…</span><b id="leftReply" hidden></b><b id="rightReply" hidden></b><i id="joinMark" aria-hidden="true" hidden>› ‹</i></button>'+
 '<div id="replyWords"><div aria-live="polite"><strong id="replyShort"></strong><span id="replyGuide"></span></div><div id="replyActions"><button id="showPair" type="button">맞대기</button><button id="toSun" type="button" hidden></button></div></div></div>'

export function letters({render,reduced,before,after,toSun,notify}){
 const answer=answers(window)
 if(!answer)return null
 const dock=document.createElement('button'),popup=document.createElement('dialog')
 dock.id='replyOpen';dock.type='button';dock.innerHTML=icon+'<span>손님 답장</span>'
 dock.setAttribute('aria-haspopup','dialog');dock.setAttribute('aria-label','경회루에서 온 두 손님의 답장 열기')
 popup.id='marketReply';popup.setAttribute('aria-labelledby','replyTitle')
 popup.innerHTML=inside
 $('street').append(dock);document.body.append(popup)
 const dragSpace=$('pairNotes'),fold=$('showPair'),extra=$('toSun')
 const labels=[$('leftReply'),$('rightReply')],mark=$('joinMark')
 const set=(k,t)=>{if($(k).textContent!==t)$(k).textContent=t}
 let version=JSON.stringify(answer),model,job,stale=false,view
 let dragging=null,tween=null,amt=0,joined=false,broken=false
 const same=()=>JSON.stringify(answers(window))===version
 const live=()=>popup.open&&!stale
 function layout(){
  if(!live())return
  const r=dragSpace.getBoundingClientRect()
  view={cx:r.left+r.width/2,cy:r.top+r.height/2,w:innerWidth,h:innerHeight,width:r.width,height:r.height}
  mark.style.top=(r.height*.5)+'px'
 }
 const geometry=typeof ResizeObserver==='undefined'?null:new ResizeObserver(()=>{if(live())layout()})
 geometry?.observe(dragSpace)
 function copy(fitted){
  joined=fitted
  const q=answer
  const message=q.thanks
  let together=false
  try{
   const v=JSON.parse(localStorage.getItem('aha.yukjo.flowers.ox1'))
   together=q.goods.cart&&v?.voyage?.given&&v.made===q.goods.imprint&&v.cargo?.[0]===q.goods.front
  }catch{}
  const first=q.level?'반쪽끼리 만나면 어떤 무늬일까요?':'두 그림을 가운데로 밀어요'
  set('replyTitle',fitted?'세 가지를 반씩 나눴어요':first)
  set('replyShort',fitted?message:
   '“'+q.cake+'을 그려 봤어요!”')
  popup.querySelector('#replyHead small').textContent=(together?'다솜이와 읽는 답장 · 창작':'경회루에서 온 답장 · 창작')+(q.goods.scoops?' · 쌀 '+q.goods.scoops+'바가지':'')
  set('replyGuide',fitted?q.note:together?'다솜이 “우리가 보낸 떡이야! 반쪽을 붙여 볼까?”':q.level?'무늬가 이어지게 두 쪽을 모아요.':'쌀표가 보이나요? 손님들의 반쪽 떡을 붙여 봐요.')
  dragSpace.setAttribute('aria-label',fitted?q.compare+' 두 손님의 떡 그림 다시 벌리기':'두 손님의 떡 그림 맞대기')
  set('showPair',fitted?'다시 벌리기':'맞대기')
  set('toSun',q.ready?'해시계로 걷기':'빛과 물 이어서')
  extra.hidden=!fitted||!q.ready&&!q.later
  popup.dataset.fit=fitted?'yes':'no'
  mark.hidden=fitted||broken||!model
  fold.hidden=broken
  for(const [i,b] of labels.entries()){
   const g=q.guests[i]
   b.textContent=g.name
   b.hidden=broken||!model
  }
  layout()
 }
 function fallback(){
  broken=true
  if(!live())return
  copy(true)
  set('openingReply',answer.compare)
  $('openingReply').hidden=false
  dragSpace.disabled=true
  popup.classList.add('plainReply')
 }
 function putDown(){
  dragging=null;tween=null
 }
 function finish(flag,hint){
  dragging=null;tween=null;amt=flag?1:0;copy(flag)
  if(hint)set('replyGuide',hint)
 }
 function slide(flag=!joined,hint){
  if(!live()||broken||!model)return
  dragging=null
  if(reduced||Math.abs(amt-Number(flag))<.01){finish(flag,hint);return}
  mark.hidden=true
  tween={start:amt,to:flag,hint,time:0,dur:.28+.39*Math.abs(amt-Number(flag))}
 }
 function cancel(){
  if(!dragging)return
  dragging=null
  slide(joined)
 }
 function close(){
  if(popup.open)popup.close()
  putDown()
 }
 function check(){
  if(stale||same())return
  stale=true;dock.hidden=true
  const busy=popup.open
  close()
  geometry?.disconnect()
  model?.release();model=null
  if(busy)notify('다른 창에서 여정이 바뀌었어요.')
 }
 function warm(){
  if(!job)job=import('./replyDish.js').then(mod=>mod.tabletop(answer)).then(v=>{
   if(stale){v.release();return}
   model=v
   if(live()){
    $('openingReply').hidden=true
    fold.disabled=dragSpace.disabled=false
    copy(false)
   }
  }).catch(fallback)
 }
 dock.onclick=()=>{
  check()
  if(stale||popup.open||!before())return
  popup.showModal()
  if(broken){fallback();return}
  $('openingReply').hidden=!!model
  fold.disabled=dragSpace.disabled=!model
  finish(false)
  warm()
 }
 popup.addEventListener('close',()=>{putDown();after()})
 $('foldExit').onclick=close
 fold.onclick=()=>slide()
 extra.onclick=()=>{
  check()
  if(!live()||!joined)return
  close()
  if(answer.ready)toSun()
  else if(answer.later)location.assign('/road/?feast=1&at=arch')
 }
 // The whole paper is the handle, even for a small thumb or a keyboard.
 dragSpace.onpointerdown=e=>{
  if(dragging||tween||e.button!==0||!model||broken)return
  dragSpace.setPointerCapture(e.pointerId)
  dragging={id:e.pointerId,x:e.clientX,y:e.clientY,fromLeft:e.clientX<view.cx,start:amt}
 }
 function pullTo(e){
  if(e.pointerId!==dragging?.id)return
  const dx=e.clientX-dragging.x
  amt=pull(dragging.start,dragging.fromLeft,Math.min(view.width,view.height*1.49),dx)
  if(Math.abs(dx)>7)mark.hidden=true
 }
 dragSpace.onpointermove=pullTo
 dragSpace.onpointerup=e=>{
  if(e.pointerId!==dragging?.id)return
  const small=Math.hypot(e.clientX-dragging.x,e.clientY-dragging.y)<8
  pullTo(e)
  const correct=joined?amt<.58:amt>.42
  const nudge=joined?'가운데에서 바깥쪽으로 더 밀어요.':'가운데로 조금 더 밀어요. ‘맞대기’를 눌러도 돼요.'
  slide(small||correct?!joined:joined,small||correct?'':nudge)
 }
 dragSpace.onpointercancel=dragSpace.onlostpointercapture=e=>{if(e.pointerId===dragging?.id)cancel()}
 dragSpace.onclick=e=>{if(e.detail===0)slide()}
 window.addEventListener('resize',()=>{cancel();layout()})
 window.addEventListener('blur',cancel)
 document.addEventListener('visibilitychange',()=>{if(document.hidden)cancel();else check()})
 window.addEventListener('storage',e=>{if(!e.key||[slot,medal].includes(e.key))check()})
 window.addEventListener('pagehide',close)
 window.addEventListener('pageshow',check)
 render.domElement.addEventListener('webglcontextlost',close)
 return {
  get active(){return live()},
  draw(dt){
   if(!live()||!model||broken)return
   if(tween){
    const u=Math.min(1,(tween.time+=dt)/tween.dur)
    const v=u*u*(3-2*u)
    amt=tween.start+(Number(tween.to)-tween.start)*v
    if(u===1)finish(tween.to,tween.hint)
   }
   if(!view||view.w!==innerWidth||view.h!==innerHeight)layout()
   try{
    const pos=model.draw(render,view,amt,reduced,dt)
    if(!pos)return
    const x=view.cx-view.width*.5,y=view.cy-view.height*.5
    for(let j=0;j<2;j++){
     const {scale,x:X,y:Y}=pos[j],style=labels[j].style
     style.left=(X-x)+'px';style.top=(Y-y)+'px'
     style.fontSize=Math.max(11.4,Math.min(23,scale*.303))+'px'
    }
   }catch{fallback()}
  }
 }
}