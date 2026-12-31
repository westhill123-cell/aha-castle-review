import {clamp,slip,inks,radius,readShelf,maximum} from './clay.js'
import {glyph} from './glyphs.js'
export const el=id=>document.getElementById(id)
export const all=k=>[...document.querySelectorAll(k)]
export const hide=(id,when)=>el(id).hidden=!!when
const toggle=(e,a)=>e.setAttribute('aria-pressed',String(a))
const on=(k,icon,text)=>{
 const b=el(k)
 b.innerHTML=glyph(icon)+text
 b.setAttribute('aria-label',text);b.title=text
}
export function interfaceFor(A){
 const m=A.bench
 let messageTimer,kind=''
 const compact=matchMedia('(max-aspect-ratio:12/11)')
 const fitSmall=matchMedia('(max-height:760px)')
 function size(){
  const r=A.canvas.getBoundingClientRect(),w=r.width,h=r.height
  if(!Number.isFinite(w)||w<1||h<1)return
  const portrait=compact.matches,draw=A.stage==='paint',done=A.stage==='ready',firing=A.stage==='kiln'
  const top=firing?Math.max(105,h*.18):portrait?done?156:120:done?Math.max(101,h*.17):Math.max(62,h*.13)
  const bottom=firing?h*.175:portrait? (fitSmall.matches?draw?241:173:draw?291:214) : Math.max(57,h*.102)
  const bodyH=Math.max(100,h-top-bottom)
  const freeX=draw&&!portrait?Math.max(210,w-(h<436?262:296)):portrait?w-14:w-202
  const norm=clamp(Math.min(bodyH/3.42,freeX/3.52),37,h*.246)
  const scale=firing?Math.min(bodyH/3.04,w/3.64):norm
  const below=firing?.26:.65
  const cy=h-bottom-scale*below
  const cx=w/2+(draw&&!portrait?-Math.min(32,w*.038):0)
  m.size(r,cx,cy,scale)
  guides();A.dirty()
 }
 function guides(){
  const p=A.piece,offset=45,un=m.unit
  const place=(id,x,y)=>{
   const a=el(id)
   a.style.left=Math.round(clamp(x,40,innerWidth-40))+'px'
   a.style.top=Math.round(y)+'px'
  }
  place('high',m.cx-radius(p.r,1)*un-offset,m.y(1,p)+3)
  place('wide',m.cx+radius(p.r,.51)*un+offset,m.y(.51,p))
 }
 function toast(text,time=2100){
  clearTimeout(messageTimer)
  el('toast').textContent=text;el('toast').hidden=false
  messageTimer=setTimeout(()=>hide('toast',true),time)
 }
 function spinUI(){
  const spinning=A.spin
  on('spin',spinning?'pause':'rotate',spinning?'물레 멈춤':'물레 돌리기')
  toggle(el('spin'),spinning)
  el('flip').setAttribute('aria-label','반 바퀴 돌리기')
  el('flip').title='반 바퀴 돌리기'
 }
 function counts(s=readShelf()){
  el('count').textContent=s.items.length
  if(A.stage==='ready'&&A.active){
   const item=s.items.find(x=>x.id===A.active)
   if(item){
    el('topnote').textContent=A.library.label(item)+(s.chosen===A.active?' · 장터 전시 중':' · 선반에 저장됨')
    const text=s.chosen===A.active?'장터에서 보기':'장터에 놓기'
    el('next').firstElementChild.textContent=text
    el('next').setAttribute('aria-label',text)
   }else if(!s.unavailable){
    A.active=''
    el('topnote').textContent='아직 선반에 없는 작품이에요.'
    el('next').firstElementChild.textContent='선반에 저장'
    el('next').setAttribute('aria-label','선반에 저장')
   }
  }
 }
 function undoUI(){
  el('undo').disabled=!A.past.length
  el('redo').disabled=!A.future.length
 }
 function tools(){
  const base=A.pen==='base'
  for(const b of all('[data-tool]'))toggle(b,b.dataset.tool===A.hand)
  for(const b of all('[data-pen]'))toggle(b,b.dataset.pen===A.pen)
  for(const b of all('[data-tip]'))toggle(b,Number(b.dataset.tip)===A.tip)
  if(A.stage!=='paint')return
  const colors=base?slip:inks
  const chipHost=el('chips')
  if(kind!==colors){
   kind=colors;chipHost.replaceChildren()
   colors.forEach(([name,color],i)=>{
    const b=document.createElement('button')
    b.title=name;b.setAttribute('aria-label',name);b.dataset.chip=i
    b.style.setProperty('--color',color)
    b.onclick=()=>{
     if(A.hands.active)return
     if(A.pen==='base'){
      if(A.piece.slip===i)return
      const old=A.snapshot()
      A.piece.slip=i
      m.paint.tint(A.piece)
      A.keep(old);A.save();A.dirty()
     }else{
      if(A.pen==='rub')A.pen='brush'
      A.ink=i
     }
     A.sound.hit('tap');tools()
    }
    chipHost.append(b)
   })
  }
  const index=base?A.piece.slip:A.ink
  for(const b of chipHost.children){
   const active=Number(b.dataset.chip)===index&&A.pen!=='rub'
   toggle(b,active)
   b.innerHTML=active?glyph('check'):''
   b.style.color=(base?index<5:[1,5].includes(index))?'#352816':'#fffbea'
  }
  hide('widths',base)
  el('hue').textContent=A.pen==='rub'?'지우개':colors[index][0]
  el('hint').textContent=({
   brush:'그릇 위에 쓱쓱 그려요.',
   petal:'꽃을 피울 자리에 콕 찍어요.',
   ring:'한 곳에 닿으면 띠가 둘러져요.',
   rub:'그렸던 무늬를 문질러 지워요.',
   base:'그릇 전체에 입힐 색을 골라요.'
  })[A.pen]
 }
 function ui(){
  const stage=A.stage,shape=stage==='shape',draw=stage==='paint',done=stage==='ready',kiln=stage==='kiln'
  el('room').dataset.stage=stage
  hide('safe',kiln);hide('firing',!kiln)
  hide('sculpt',!shape);hide('guide',!shape)
  hide('paint',!draw);hide('colors',!draw)
  hide('history',done);hide('doneTools',!done)
  hide('topnote',!done);hide('resume',!A.viewer)
  for(const btn of all('[data-go]')){
   const active=btn.dataset.go===stage||(done&&btn.dataset.go==='kiln')
   if(active)btn.setAttribute('aria-current','step')
   else btn.removeAttribute('aria-current')
   btn.disabled=active||done
   btn.setAttribute('aria-label',btn.textContent)
  }
  el('next').firstElementChild.textContent=shape?'꾸미기':draw?'가마에 굽기':A.active?'장터에 놓기':'선반에 저장'
  el('next').setAttribute('aria-label',el('next').firstElementChild.textContent)
  if(done){
   el('topnote').textContent='완성! 아직 저장되지 않았어요.'
   el('hint').textContent=A.active?'돌려 보거나 본떠서 또 빚어요.':'내 선반에 저장해요.'
  }else if(shape){
   el('hint').innerHTML='흙을 <b>옆으로</b> 밀어 보세요.'
  }
  el('bench').setAttribute('aria-label',shape?'흙을 밀어 둘레를 바꾸고 그릇 입구를 당겨서 키를 키워요.':draw?'그릇에 그림을 그리거나 물레판을 옆으로 밀어 돌려요.':'완성품을 옆으로 밀어 돌려 보세요.')
  spinUI();tools();counts();undoUI();size()
 }
 return {size,guides,toast,spinUI,counts,undoUI,tools,ui}
}
