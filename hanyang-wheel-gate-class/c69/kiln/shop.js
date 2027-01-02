import {makePot as traditional} from '../pottery.js'
// The way in, so nobody walks past the pottery without knowing: near the stall a bubble over the potter
// ("도자기 빚어 볼래?") and a big '그릇집 들어가기' button. Both are plain buttons with data-place="jar", so
// the street's own click handler opens the workshop exactly as tapping the potter does.
function makeGate(){
 const css=document.createElement('style')
 css.textContent='.jarGate{position:fixed;left:50%;bottom:16px;transform:translateX(-50%);z-index:6;display:flex;flex-direction:column;align-items:center;min-height:56px;padding:8px 24px;border-radius:30px;border:2px solid #ffd59a;background:#a43b1a;color:#fff7e6;font:inherit;font-weight:800;font-size:18px;box-shadow:0 4px 0 #6b2410,0 8px 16px #0005;cursor:pointer}.jarGate small{font-size:12.5px;font-weight:700;opacity:.9}.jarBubble{position:fixed;z-index:6;transform:translate(-50%,-100%);padding:6px 12px;border-radius:16px;background:#fff8e8;color:#5a2c12;border:2px solid #e9b26e;font-weight:800;font-size:15px;white-space:nowrap;box-shadow:0 4px 10px #0004;cursor:pointer;animation:jarGlow 1.6s ease-in-out infinite}.jarBubble:after{content:"";position:absolute;left:calc(50% - 7px);top:100%;border:7px solid transparent;border-top-color:#fff8e8}.jarBubble i{font-style:normal;color:#e0a020;margin-right:4px}@keyframes jarGlow{0%,100%{box-shadow:0 4px 10px #0004,0 0 0 0 #ffd36a00}50%{box-shadow:0 4px 10px #0004,0 0 0 6px #ffd36a88}}@media(prefers-reduced-motion:reduce){.jarBubble{animation:none}}@media(max-height:430px){.jarGate{bottom:10px;min-height:48px;font-size:16px;padding:6px 20px}}'
 document.head.append(css)
 const gate=document.createElement('button');gate.className='jarGate';gate.dataset.place='jar';gate.hidden=true
 gate.textContent='그릇집 들어가기'
 const bubble=document.createElement('button');bubble.className='jarBubble';bubble.dataset.place='jar';bubble.hidden=true
 bubble.innerHTML='<i>✦</i>도자기 빚어 볼래?'
 document.body.append(gate,bubble)
 return {gate,bubble}
}
export function makePot(options){
 const old=traditional(options)
 let current=null,editor=null,promise,open=false
 const {ui,notify}=options
 let display=null,seen=false,epoch=0,gate=null
 const head={x:4.28,y:1.78,z:11.62,p:null}
 function drop(){
  display?.dispose();display=null;seen=false;epoch++
 }
 function showGate(cam,d){
  // show the way in only on the street, near the stall, while nothing else is open over it
  const tale=document.getElementById('tale'),busy=tale&&!tale.hidden
  const on=!!cam&&d<30&&!busy
  if(!on&&!gate)return
  gate??=makeGate()
  gate.gate.hidden=!on
  if(!on){gate.bubble.hidden=true;return}
  head.p??=new cam.position.constructor()
  const v=head.p.set(head.x,head.y,head.z).project(cam)
  const box=(document.querySelector('canvas')||document.body).getBoundingClientRect()
  let x=box.left+box.width*(1+v.x)/2,y=box.top+box.height*(1-v.y)/2
  // when the street shows its own '그릇집' name tag, the bubble sits just above it instead of over it
  const tag=document.querySelector('#sights .target[data-place="jar"]'),r=tag?.getBoundingClientRect()
  const tagged=r&&r.width>0&&getComputedStyle(tag).display!=='none'&&getComputedStyle(tag).visibility!=='hidden'
  const inView=v.z>0&&v.z<1
  gate.bubble.hidden=!inView
  // beside the tag, level with it, so the tag stays readable even when the bubble is pushed below the top buttons
  if(tagged){const half=(gate.bubble.offsetWidth||170)/2;x=r.right+half+10;if(x+half>box.right-8)x=r.left-half-10;y=r.bottom+2}
  // close to the stall the potter's head is above the screen: keep the bubble inside, below the top buttons
  if(inView){const half=(gate.bubble.offsetWidth||170)/2;x=Math.min(box.right-half-8,Math.max(box.left+half+8,x));y=Math.max(box.top+(box.height<=430?112:118),Math.min(box.bottom-150,y))
   gate.bubble.style.left=x.toFixed(0)+'px';gate.bubble.style.top=y.toFixed(0)+'px'}
 }
 function near(cam,street){
  if(!street){if(display)display.pot.visible=false;if(gate){gate.gate.hidden=true;gate.bubble.hidden=true};return}
  const d=(cam.position.x-4.47)**2+(cam.position.z-11.62)**2
  showGate(cam,d)
  if(d>144){if(seen)drop();return}
  if(display){display.pot.visible=d<49;return}
  if(seen||d>=49)return
  seen=true
  try{if(!localStorage.getItem('han.wheel.market.v1.onStand'))return}catch{return}
  const id=epoch
  import('./stall.js').then(({exhibit})=>{
   if(id!==epoch)return
   display=exhibit(options.scene)
   if(display)display.pot.visible=!open
  }).catch(()=>{if(id===epoch)notify('작품은 그릇집에서 다시 열어 봐.')})
 }
 window.addEventListener('storage',e=>{if(!e.key||e.key.startsWith('han.wheel.market.v1.'))drop()})
 window.addEventListener('pageshow',e=>{if(e.persisted)drop()})
 function classic(){
  if(editor)editor.exit()
  current=old;ui.hidden=false;old.enter()
 }
 function load(){
  // a phone on a weak connection can miss the new wheel's file once: try again twice before the old stamp wheel,
  // and keep the reason so the review can tell a network miss from a code error (2027-01-03)
  const attempt=n=>import(n?'./turn.js?retry='+n:'./turn.js').then(({build})=>{
   editor=build(options,classic,drop)
   return editor
  }).catch(e=>{
   try{localStorage.setItem('han.wheel.lastError',JSON.stringify({at:Date.now(),n,msg:String(e&&e.message||e).slice(0,160)}))}catch{}
   if(n<2)return new Promise(r=>setTimeout(r,1200*(n+1))).then(()=>attempt(n+1))
   throw e
  })
  return promise??=attempt(0).catch(e=>{promise=null;throw e})
 }
 function enter(){
  open=true;ui.hidden=true
  const activate=unit=>{if(open&&!current){current=unit;unit.enter()}}
  if(editor)activate(editor)
  else load().then(activate).catch(e=>{
   if(!open)return
   console.error(e);notify('새 물레를 불러오지 못해 예전 도장 물레를 열었어요. 새로고침하면 다시 불러와요.');classic()
  })
 }
 return {enter,near,get number(){return display?.no},exit(){open=false;current?.exit();current=null},
  tick(...args){current?.tick(...args)},tap(...args){current?.tap(...args)},
  move(...args){current?.move(...args)},up(...args){current?.up(...args)},
  pick(ray){return display?.pot.visible&&ray.intersectObject(display.pot,false)[0]?.distance||old.pick(ray)},tableware:old.tableware,hint:()=>current?.hint()||'물레를 준비하고 있어요.'}
}
