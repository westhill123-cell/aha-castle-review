// A single origin for the scene, its ray coordinates and every HUD.
// CSS px from the upper left, also while a child reads alongside the scene.
export let playWidth=globalThis.innerWidth||1024,playHeight=globalThis.innerHeight||768
export function pane(w,h,open){
 if(!open)return {w,h,layout:''}
 if(w>=816&&h>=350&&w/h>=1.5&&h<590)return {w:w-Math.min(268,Math.max(214,Math.round(w*.26))),h,layout:'side'}
 if(w>=950&&h>=590&&w/h>=1.12){
  const side=Math.min(w-692,Math.max(265,Math.min(392,Math.round(w*.271))))
  return {w:w-side,h,layout:'side'}
 }
 if(h>=756&&h/w>=1.18){
  const strip=Math.min(h-Math.max(w,548),Math.min(334,Math.max(215,Math.round(.306*h))))
  if(strip>=212)return {w,h:h-strip,layout:'below'}
 }
 return {w,h,layout:'sheet'}
}
export function extent(show){
 const {w,h,layout}=pane(globalThis.innerWidth,globalThis.innerHeight,show)
 playWidth=w;playHeight=h
 const el=document.body
 if(layout){
  el.dataset.folio=layout
  el.style.setProperty('--playW',w+'px')
  el.style.setProperty('--playH',h+'px')
 }else if(el.dataset.folio){
  delete el.dataset.folio
  el.style.removeProperty('--playW');el.style.removeProperty('--playH')
 }
 return layout
}
