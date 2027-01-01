// One activity at a time. The 3D scene keeps ownership of the parcel and route.
import {explain} from './places.js'
const names=['공조','호조','예조','광화문','이조','병조','형조','근정전','사정전','사옹방']
const bands=['6~7세','초1~2','초3~4','초5~6']
const titles=['바퀴 공방','곡식 창고','잔칫상 준비','문 앞에서','일손 찾기','신호 보내기','흔적 찾기','의례 준비','두 소식','궁중 부엌']
const colors=['#a53c22','#16605b','#974637','#284d55','#764235','#225257','#814538','#684033','#155756','#8a432a']
const modules=['gong','ho','ye','gate','staff','signal','clue','throne','office','meal']
const key='hanyang.journey.book.v1'
let backup=null,volatile=false
export function record(){
 let s=backup
 try{if(!volatile)s=JSON.parse(localStorage.getItem(key))}catch{}
 if(!s||!Number.isInteger(s.age)||!bands[s.age])return null
 return {age:s.age,gateMark:Number.isInteger(s.gateMark)&&bands[s.gateMark]?s.gateMark:null,counts:names.map((_,i)=>Number.isInteger(s.counts?.[i])?Math.max(0,Math.min(3,s.counts[i])):0)}
}
function write(x){
 backup=x
 try{localStorage.setItem(key,JSON.stringify(x))}catch{volatile=true}
}
export function begin(age){write({age,counts:names.map(()=>0)})}
export function chooseAge(age){
 if(!Number.isInteger(age)||!bands[age])return
 const prev=record()
 if(prev?.age===age)return
 if(!prev)begin(age)
 else write({...prev,age})
}
export function resetBook(){if(record())begin(record().age)}
export function storedAge(){return record()?.age??null}
export {names,bands,titles}
export function count(i){return record()?.counts[i]||0}
export function archNote(){
 const s=record()
 return s?.counts[3]?['밖에서 세어 본 둥근 돌문 셋','밖에서 높이를 견준 가운데 문','밖에서 짝을 맞춘 두 옆문','밖에서 반으로 접어 본 세 문'][s.gateMark]||'밖에서 본 둥근 돌문 셋':''
}
export const active=()=>!!document.querySelector('dialog#jy[open],dialog#jyGuide[open],dialog#hanBook[open],dialog#ofSource[open],dialog#grainDesk[open],dialog#royalBook[open]')
let skin=null
function shell(kind){
 if(!skin&&!document.getElementById('jySkin')){
  skin=document.createElement('link');skin.rel='stylesheet';skin.href=new URL('lessons.css',import.meta.url).href
  document.head.append(skin)
 }
 const d=document.createElement('dialog');d.id='jy';d.className=kind;d.lang='ko'
 document.body.append(d)
 return d
}
export function agePicker(done,cancel=()=>{}){
 if(active())return
 const d=shell('jyAge'),old=record()
 d.innerHTML='<div class="jyHead"><b>한양 · 꽃수레 길</b><button class="jyExit">돌아가기</button></div><div class="jyPick"><h2>누가 함께 걸을까요?</h2><p>나이에 맞게 손으로 해 볼 일이 달라져요.</p><div class="jyBands"></div><p class="jySmall">이름 없이 이 브라우저에만 여정을 기억해요.</p></div>'
 const back=()=>{d.close();d.remove();cancel()}
 d.querySelector('.jyExit').onclick=back;d.oncancel=e=>{e.preventDefault();back()}
 for(let i=0;i<4;i++){
  const b=document.createElement('button');b.textContent=bands[i];b.dataset.age=i;b.setAttribute('aria-pressed',String(i===old?.age))
  b.onclick=()=>{chooseAge(i);d.close();d.remove();done(i)}
  d.querySelector('.jyBands').append(b)
 }
 d.setAttribute('aria-label','함께할 나이 선택');d.showModal()
}
export function withAge(fn){
 const s=record()
 if(s)fn(s.age)
 else agePicker(fn)
}
export function play(i,{age=storedAge()??1,step=0,context={},practice=false,done=()=>{},close=()=>{},next='거리로',only=false}={}){
 if(active())return
 if(i>=3)only=true
 const d=shell('jyPlay')
 d.dataset.place=i;d.style.setProperty('--ink',colors[i])
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
 let dispose,token=0
 d.innerHTML='<div class="jyHead"><b></b><div class="jyDots" aria-hidden="true"></div><button class="jyLearn">뜻 보기</button><button class="jyExit"></button></div><div class="jyBody"><div class="jyPicture"></div><div class="jyText"><div class="jyTools"><span></span><button class="jyHint">도움</button><button class="jyRepeat" aria-label="이 활동 다시 하기">다시</button></div><h2 id="jyTitle"></h2><p class="jyAsk"></p><p class="jyNote" role="status"></p><div class="jyAct"></div></div></div>'
 d.setAttribute('aria-labelledby','jyTitle')
 const el=q=>d.querySelector(q),heading=el('h2'),label=el('.jyTools span'),tell=el('.jyNote'),ask=el('.jyAsk'),exit=el('.jyExit'),hint=el('.jyHint'),repeat=el('.jyRepeat')
 exit.textContent=practice?'닫기':'나가기'
 el('.jyLearn').textContent=names[i]+' 소개'
 el('.jyLearn').onclick=()=>explain(i,age,{next:'놀이로 돌아가기'})
 el('.jyHead b').innerHTML=names[i]+'<span class="jySubtitle"> · '+titles[i]+'</span>'
 const progress=()=>i<3?'　'+(step+1)+' / 3':''
 if(i>=3)el('.jyDots').hidden=true
 let solved=false
 function end(ok){
  token++
  dispose?.();d.close();d.remove()
  if(ok)done();else close()
 }
 exit.onclick=()=>end(false)
 d.oncancel=e=>{e.preventDefault();end(false)}
 async function draw(){
  const number=++token
  dispose?.();dispose=null;solved=false
  let first=null,firstNote=''
  const alive=()=>number===token&&d.isConnected
  d.dataset.step=step;d.classList.remove('jyGood')
  el('.jyDots').innerHTML=[0,1,2].map(k=>'<i class="'+(k===step?'now':k<step?'passed':'')+'"></i>').join('')
  label.textContent=i<3?'해 보기'+progress():bands[age]+' · 해 보기'
  d.scrollTop=0
  tell.textContent='';heading.textContent='준비하고 있어요';ask.textContent=''
  hint.hidden=true;repeat.hidden=false;repeat.onclick=draw;repeat.textContent='다시'
  for(const b of d.querySelectorAll('.jyCompare'))b.remove()
  label.hidden=false;el('.jyPicture').onclick=null
  d.removeAttribute('data-view')
  const canvas=document.createElement('canvas')
  canvas.width=1200;canvas.height=640;canvas.setAttribute('role','img')
  el('.jyPicture').replaceChildren(canvas)
  const controls=document.createElement('div');controls.className='jyChoices'
  el('.jyAct').replaceChildren(controls)
  function feedback(t){if(alive()&&!solved)tell.textContent=t}
  function prompt(title,instruction,clue){
   if(!alive()||solved)return
   heading.textContent=title;ask.textContent=instruction
   canvas.setAttribute('aria-label',title+' · '+instruction)
   hint.hidden=!age||!clue
   hint.onclick=()=>feedback(clue)
  }
  // Snapshot before the first guided motion. A child can always replay by choice.
  function fail(m){
   if(!alive()||solved)return
   if(!first){
    first=document.createElement('canvas');first.width=canvas.width;first.height=canvas.height
    first.getContext('2d').drawImage(canvas,0,0)
    first.className='jyFirst';first.setAttribute('role','img')
    firstNote=String((Array.isArray(m)?m[age]:m)||'').replace(' 다시 놓아요.','').replace(/다시 /g,'')
    first.setAttribute('aria-label','처음 해 본 모습 · '+firstNote)
    feedback('내 그림을 남겼어요. 움직임을 함께 볼까요?')
   }
  }
  function success(why,aha){
   if(!alive()||solved)return
   solved=true
   d.classList.add('jyGood')
   canvas.style.pointerEvents='none'
   if(!practice){
    const save=record()
    if(save?.age===age){if(i===3)save.gateMark=age;save.counts[i]=Math.max(save.counts[i],step+1);write(save)}
   }
   label.textContent='발견했어요'+progress()
   hint.hidden=true;repeat.hidden=false;repeat.textContent='또 해 보기'
   heading.textContent='그렇구나!'
   ask.textContent=why;tell.textContent='아하! '+aha
   canvas.setAttribute('aria-label','함께 본 모습 · '+why+' '+aha)
   if(first){
    const picture=el('.jyPicture')
    const choose=(name,caption)=>{
     const b=document.createElement('button')
     b.className='jyCompare '+name;b.textContent=caption
     repeat.before(b);return b
    }
    const before=choose('jyMine','내 그림'),after=choose('jyAlong','함께 본 그림')
    function compare(mine){
     d.dataset.view=mine?'mine':'together'
     picture.replaceChildren(mine?first:canvas)
     before.setAttribute('aria-pressed',String(mine));after.setAttribute('aria-pressed',String(!mine))
     heading.textContent=mine?'내가 해 본 모습':'이렇게 달라져요'
     ask.textContent=mine&&firstNote?firstNote:why
     tell.textContent=mine?'‘함께 본 그림’을 눌러 달라진 곳을 찾아봐요.':'아하! '+aha
    }
    label.hidden=true;label.textContent='';before.onclick=()=>compare(true);after.onclick=()=>compare(false)
    picture.onclick=()=>compare(d.dataset.view!=='mine')
    compare(false)
   }
   if(volatile&&!practice)label.textContent+=' · 이번에만 저장'
   const forward=document.createElement('button')
   forward.className='jyNext primary'
   forward.textContent=step===2||only?next:'다음 활동  ›'
   forward.onclick=()=>{
    if(!alive())return
    if(step===2||only)end(true)
    else {step++;draw()}
   }
   el('.jyAct').replaceChildren(forward)
   if(document.activeElement===document.body)forward.focus({preventScroll:true})
  }
  try{
   const mod=await import('./'+modules[i]+'.js')
   if(!alive())return
   dispose=mod.create({age,step,context,canvas,controls,prompt,feedback,fail,success,reduced})
  }catch(e){
   if(alive()){heading.textContent='잠시 멈췄어요';ask.textContent='다시 누르거나 나갔다 돌아올 수 있어요.';console.error(e)}
  }
 }
 d.showModal();draw()
}
