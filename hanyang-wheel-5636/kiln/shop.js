import {makePot as traditional} from '../pottery.js'
export function makePot(options){
 const old=traditional(options)
 let current=null,editor=null,promise,open=false
 const {ui,notify}=options
 let display=null,seen=false,epoch=0
 function drop(){
  display?.dispose();display=null;seen=false;epoch++
 }
 function near(cam,street){
  if(!street){if(display)display.pot.visible=false;return}
  const d=(cam.position.x-4.47)**2+(cam.position.z-11.62)**2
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
  return promise??=import('./turn.js').then(({build})=>{
   editor=build(options,classic,drop)
   return editor
  }).catch(e=>{promise=null;throw e})
 }
 function enter(){
  open=true;ui.hidden=true
  const activate=unit=>{if(open&&!current){current=unit;unit.enter()}}
  if(editor)activate(editor)
  else load().then(activate).catch(e=>{
   if(!open)return
   console.error(e);notify('새 물레를 준비하지 못해 도장 물레를 열었어요.');classic()
  })
 }
 return {enter,near,get number(){return display?.no},exit(){open=false;current?.exit();current=null},
  tick(...args){current?.tick(...args)},tap(...args){current?.tap(...args)},
  move(...args){current?.move(...args)},up(...args){current?.up(...args)},
  pick(ray){return display?.pot.visible&&ray.intersectObject(display.pot,false)[0]?.distance||old.pick(ray)},tableware:old.tableware,hint:()=>current?.hint()||'물레를 준비하고 있어요.'}
}
