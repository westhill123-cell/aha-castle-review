import {readShelf,saveShelf,maximum,copy} from './clay.js'
import {glyph} from './glyphs.js'
const el=id=>document.getElementById(id)
const peak=o=>Math.max(...o.piece.r)
function title(p){
 const hi=Math.max(...p.r),mouth=p.r.at(-1)
 if(p.height<1.2&&mouth>hi*.78)return '너른 사발'
 if(p.height>hi*2.9)return '키 큰 병'
 if(mouth<hi*.5)return '작은 입 병'
 if(mouth>hi*.94)return '활짝 핀 그릇'
 if(hi>1.18)return '통통한 항아리'
 return '둥근 단지'
}
const label=r=>r.no+'호 · '+title(r.piece)
function card(m){
 const btn=document.createElement('button'),im=document.createElement('img'),caption=document.createElement('span')
 btn.className='tile'
 im.src=m.image;im.alt=''
 caption.textContent=label(m)
 btn.append(im,caption)
 return btn
}
export function library({freeze,unfreeze,show,removed,update}){
 const panel=el('panel'),inside=el('inside')
 const close=()=>{if(panel.open)panel.close()}
 panel.addEventListener('close',()=>{if(!panel.open){inside.replaceChildren();unfreeze()}})
 el('dismiss').onclick=close
 function begin(name,kind){
  if(!panel.open)freeze()
  el('panelTitle').textContent=name
  inside.replaceChildren()
  panel.dataset.kind=kind;panel.scrollTop=0
  if(!panel.open){panel.showModal();el('dismiss').focus({preventScroll:true})}
 }
 function action(host,cap,icon,f,css='normal'){
  const btn=document.createElement('button')
  btn.className=css
  if(icon)btn.innerHTML=glyph(icon)
  btn.append(document.createTextNode(cap))
  btn.onclick=f
  host.append(btn)
  return btn
 }
 function paragraph(copy,theme=''){
  const p=document.createElement('p');p.textContent=copy;p.className=theme;inside.append(p)
 }
 function box(c){
  const a=document.createElement('div');a.className=c;inside.append(a);return a
 }
 function confirm(title,text,yes,fn,back=close){
  begin(title,'confirm')
  paragraph(text)
  const host=box('actions')
  action(host,'취소','',back)
  action(host,yes,'check',()=>{close();fn()},'strong')
 }
 function tips(){
  begin('내 손으로 도자기 빚기','tips')
  const items=box('tips')
  for(const [ic,a,b] of [
   ['finger','손이 닿은 높이를 보세요','흙 옆을 밀고 당겨 보세요. 물레가 돌면 손이 닿은 높이에서 한 바퀴가 고르게 바뀌어요. 입구를 위로 당기면 키가 커져요.'],
   ['brush','한 바퀴 돌아 이어지는 그림','바탕색을 입히고 붓으로 그려요. 나무 물레판을 옆으로 밀면 뒷면도 보여요. 물레를 돌리며 붓을 대면 어떻게 될까요?'],
   ['fire','가마를 지나면','여기서는 말리고 굽는 긴 과정을 짧게 볼 수 있어요. 완성한 그릇은 이 브라우저의 내 선반에 남아요.'],
   ['shelf','한 점은 장터에, 나머지는 선반에','선반에서 하나를 골라 장터에 놓아요. 본뜨기로 원래 작품을 남겨 두고 다르게 꾸밀 수 있어요.']]){
   const s=document.createElement('section')
   s.innerHTML=glyph(ic)+'<div><b>'+a+'</b><p>'+b+'</p></div>'
   items.append(s)
  }
  inside.insertAdjacentHTML('beforeend','<p style="margin-top:14px"><small>흰 흙과 먹빛은 분청사기에서 영감을 받았어요. 밝은 자유 색은 놀이로 더했어요. 같은 기기와 브라우저를 쓰는 친구도 작품을 볼 수 있어요.</small></p>')
  action(box('actions'),'해 볼게요','check',close,'strong')
 }
 function shelf(compare=false){
  const data=readShelf()
  update(data)
  begin(compare?'두 작품 견주기':'내 선반  ·  '+data.items.length+' / '+maximum,'shelf')
  if(data.unavailable){
   paragraph('이 브라우저의 저장 공간을 읽을 수 없어요. 기존 작품은 건드리지 않았어요.')
   action(box('actions'),'돌아가기','back',close,'strong')
   return
  }
  if(!data.items.length){
   paragraph('첫 작품을 기다리고 있어요. 가마에서 구운 그릇이 이곳에 놓여요.')
   paragraph('내가 만든 그릇 하나를 장터 그릇집에 놓을 수도 있어요.')
   action(box('actions'),'물레로 가기','shape',close,'strong')
   return
  }
  const head=box('shelfNote')
  const desc=document.createElement('small')
  desc.textContent=compare?'견주고 싶은 그릇을 두 점 골라요.':'이 브라우저에 저장돼요. 하나를 골라 돌려 보세요.'
  head.append(desc)
  if(data.items.length>=2)action(head,compare?'선반으로':'두 점 견주기',compare?'back':'compare',()=>shelf(!compare))
  const rack=box('rack')
  const picked=[]
  for(const m of data.items){
   const btn=card(m)
   if(m.id===data.chosen)btn.insertAdjacentHTML('beforeend','<span class="goldTag">장터 전시</span>')
   if(compare)btn.setAttribute('aria-pressed','false')
   btn.onclick=()=>{
    if(!compare){close();show(m);return}
    const i=picked.indexOf(m)
    if(i>=0)picked.splice(i,1)
    else picked.push(m)
    btn.setAttribute('aria-pressed',String(i<0))
    if(picked.length===2)both(...picked)
    else desc.textContent=picked.length?'나란히 놓을 작품을 하나 더 골라요.':'견주고 싶은 그릇을 두 점 골라요.'
   }
   rack.append(btn)
  }
  if(!compare){
   const line=box('actions')
   action(line,'작업대로','back',close,'strong')
   action(line,'작품 관리','trash',manage,'subtle')
  }
 }
 function both(a,b){
  begin('같은 물레, 다른 모양','compare')
  const side=box('sideBy')
  for(const o of [a,b]){
   const part=document.createElement('div'),im=document.createElement('img'),t=document.createElement('strong')
   im.src=o.image;im.alt=''
   const size=Math.max(peak(o)*2,o.piece.height+.26)
   im.style.setProperty('--size',size.toFixed(4))
   im.style.setProperty('--air',Math.max(0,size*.5-(o.piece.height*.50+.18)/1.125).toFixed(4))
   t.textContent=label(o);part.append(im,t);side.append(part)
  }
  const say=(f,word)=>{
   const diff=f(a)-f(b)
   return Math.abs(diff)<.045?'두 작품의 '+word[0]+' 비슷해요.':(diff>0?a:b).no+'호가 '+word[1]+'요.'
  }
  paragraph(say(o=>o.piece.height,['높이가','더 높아'])+' '+say(o=>o.piece.r.at(-1),['입구가','입구가 더 넓어']),'compareResult')
  paragraph('다음에는 한쪽 입구를 더 오므려 볼까요?','compareResult')
  action(box('actions'),'선반으로','back',()=>shelf(),'strong')
 }
 function manage(){
  const s=readShelf()
  if(!s.items.length){shelf();return}
  begin('지울 작품 고르기','shelf')
  paragraph('지우기 전에 한 번 더 물어보아요.')
  const rack=box('rack')
  for(const m of s.items){
   const btn=card(m)
   btn.onclick=()=>confirm(label(m)+'를 지울까요?','선반에서 지운 작품은 돌려놓을 수 없어요.'+(s.chosen===m.id?' 장터에서도 내려요.':''),'이 작품 지우기',()=>{
    const a=readShelf()
    a.items=a.items.filter(x=>x.id!==m.id)
    if(a.chosen===m.id)a.chosen=''
    if(saveShelf(a)){removed(m.id);shelf()}
    else{begin('저장 공간 확인','confirm');paragraph('지우지 못했어요. 저장 공간을 확인해 주세요.')}
   },manage)
   rack.append(btn)
  }
  action(box('actions'),'선반으로','back',()=>shelf(),'strong')
 }
 return {confirm,shelf,tips,close,get open(){return panel.open},label}
}
