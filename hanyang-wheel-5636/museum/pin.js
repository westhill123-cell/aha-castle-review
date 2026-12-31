import {ico} from './icons.js'
export function putLabel(marks,item,pt,box,tiny,name,tell){
  const el=document.createElement('button');el.type='button'
  el.className='hsTag'+(tiny?' hsDot':'')
  el.dataset.topic=item.id
  el.setAttribute('aria-label',name+' 그림 열기');el.title=name
  el.style.cssText='left:'+box.x+'px;top:'+box.y+'px;width:'+box.w+'px;height:'+box.h+'px'
  el.innerHTML='<i>'+ico('lens',tiny?17:18)+'</i>'+(tiny?'':'<span>'+name+'</span>')
  if(!tiny){
   const dx=pt[0]-box.x-box.w/2,dy=pt[1]-box.y-box.h/2
   const thread=document.createElement('div');thread.className='hsThread'
   thread.style.cssText='left:'+pt[0]+'px;top:'+pt[1]+'px;width:'+Math.hypot(dx,dy).toFixed(2)+'px;transform:rotate('+Math.atan2(-dy,-dx)+'rad)'
   marks.append(thread)
  }
  el.onclick=()=>tell(item.id);marks.append(el);return el
 }
