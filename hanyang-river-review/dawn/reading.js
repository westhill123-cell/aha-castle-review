// Optional illustrated book next to the actual scene. The drawing follows
// the child's actions until they turn a page or ask for a longer story.
import {laneTags} from '../museum/laneTags.js'
import {extent} from './viewport.js'
import {chapters} from './chapters.js'
const mark='<svg width="26" height="26" viewBox="0 0 32 32" fill="none" aria-hidden="true"><path d="M3 6q6-2 13 2 7-4 13-2v19q-6-2-13 2-7-4-13-2Z" fill="#fff5c9" stroke="currentColor" stroke-linejoin="round" stroke-width="2.5"/><path d="M16 8v18M6.5 11l6 1m-6 4 6 1m7-5 6-1m-6 6 6-1" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>'
const flip='<svg width="22" height="22" viewBox="0 0 22 22" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m8 4 7 7-7 7"/></svg>'
const close='<svg width="21" height="21" viewBox="0 0 22 22" fill="none" stroke="currentColor" stroke-width="2.7" stroke-linecap="round" aria-hidden="true"><path d="m5 5 12 12M5 17 17 5"/></svg>'
export function reading(resize,interrupt,getAge,setAge){
 const $=id=>document.getElementById(id)
 const art=new Map([
  [chapters.jar,{shape:['shape','물레 위에서 젖은 흙을 두 손으로 빚고 있어요.'],again:['kiln','꽃무늬 그릇이 주황빛 가마 안에서 반짝여요.']}],
  [chapters.garden,{mu:['mu','막 뽑은 무 끝에 가느다란 뿌리가 달려 있어요.'],wings:['moth','흰 날개 끝의 검은 무늬가 보이는 배추흰나비예요.']}],
  [chapters.yard,{yard:['chicks','어미 닭 곁에 병아리 세 마리가 모였어요.']}],
  [chapters.woodcut,{rub:['press','먹을 바른 나무판에서 종이를 떼자 무늬가 보여요.']}]
 ])
 const head=$('readHead')/* shop */,trigger=$('readOpen')
 trigger.innerHTML=mark+'<span>그림 설명</span>'
 document.body.insertAdjacentHTML('beforeend',
  '<dialog id="readSheet" aria-label="그림 설명"></dialog>'+
  '<aside id="folio" hidden aria-label="그림 설명">'+
   '<div class="readTop"><b id="readTitle"></b><button id="readClose" aria-label="그림 설명 접기">'+close+'<span>접기</span></button></div>'+
   '<div id="readFlow" tabindex="0">'+
    '<button id="readImage" type="button" aria-label="이 그림 크게 보기" aria-haspopup="dialog"></button>'+
    '<div class="readWords"><h2 id="readSubject" aria-live="polite"></h2><p id="readLead"></p><button id="readJump" hidden></button>'+
     '<button hidden id="hands" style="display:block;background:#963c20;padding:10px 13px;min-height:46px;color:white;border-radius:14px;margin:8px auto"></button><button id="readMore" aria-expanded="false" aria-controls="readReason">더 알아보기</button><p id="readReason" hidden></p></div>'+
   '</div>'+
   '<nav class="readNav" aria-label="설명 넘기기"><button id="readNow" aria-pressed="true"></button>'+
    '<button id="readPrev" aria-label="앞 그림">'+flip+'</button><b id="readPage"></b><button id="readNext" aria-label="다음 그림">'+flip+'</button></nav>'+
  '</aside>'+
  '<dialog id="readLarge" aria-labelledby="largeTitle"><header><b id="largeTitle"></b><button id="largeClose" type="button">'+close+'닫기</button></header>'+
   '<div class="largeStory" tabindex="0"><div id="largeArt"></div><div><p id="largeLead"></p><p id="largeDetail"></p></div></div></dialog>')
 const panel=$('folio'),modal=$('readSheet'),now=$('readNow'),more=$('readMore'),body=$('readFlow')
 const lens=$('readLarge'),picture=$('readImage'),big=$('largeArt')
 const prev=$('readPrev'),next=$('readNext'),extra=$('readReason'),jump=$('readJump')
 let selected,place,ui,page=-1,auto=true,visible=false,shown='',site=''
 const tags=laneTags(getAge,setAge,()=>{interrupt();follow(false)})
 function live(){
  const ref=selected.current(place,ui)
  return Math.max(0,selected.leaves.findIndex(it=>it[0]===ref))
 }
 function follow(flag){
  if(auto===flag&&now.textContent)return
  auto=flag
  now.setAttribute('aria-pressed',String(auto))
  now.textContent=auto?'멈춰 읽기':'지금 장면'
  now.title=auto?'여기서 멈춰 읽기':'놀이에 맞춰 설명도 넘기기'
 }
 function deeper(active){
  more.setAttribute('aria-expanded',String(active))
  more.textContent=active?'짧게 보기':'더 알아보기'
  extra.hidden=!active
 }
 function leaf(i){
  if(i===page)return
  const [key,title,lead,extraText,jumpTo]=selected.leaves[i]
  page=i;panel.dataset.leaf=key
  const pic=art.get(selected)?.[key]
  if(pic){
   const img=new Image(),chapter=selected
   img.alt=pic[1]
   img.onerror=()=>{if(picture.firstChild===img)picture.innerHTML=chapter.draw(key)}
   img.src='./history/art/'+pic[0]+'.webp'
   picture.replaceChildren(img)
  }else picture.innerHTML=selected.draw(key)
  $('readSubject').textContent=title
  $('readLead').textContent=lead
  extra.textContent=extraText
  tags(site,key)
  jump.hidden=!jumpTo
  if(jumpTo)jump.textContent=jumpTo[1]
  deeper(false)
  $('readPage').textContent=(i+1)+'/'+selected.leaves.length
  prev.disabled=i===0;next.disabled=i===selected.leaves.length-1
  body.scrollTop=0
 }
 function enlarge(){
  interrupt()
  follow(false)
  $('largeTitle').textContent=$('readSubject').textContent
  $('largeLead').textContent=$('readLead').textContent
  $('largeDetail').textContent=extra.textContent
  big.append(picture.firstElementChild)
  lens.showModal()
  lens.querySelector('.largeStory').scrollTop=0
  $('largeClose').focus({preventScroll:true})
 }
 function small(){
  if(!lens.open)return
  if(big.firstChild)picture.append(big.firstChild)
  lens.close()
  picture.focus({preventScroll:true})
 }
 function layout(){
  // The enlarged drawing remains on top even if rotating changed the
  // underlying book between a fixed sidebar and a modal sheet.
  const enlarged=lens.open
  if(enlarged)lens.close()
  shown=extent(visible)
  if(shown==='sheet'){
   if(!modal.open){modal.append(panel);modal.showModal()}
  }else if(modal.open){modal.close();document.body.append(panel)}
  if(enlarged)lens.showModal()
 }
 function toggle(show){
  if(!selected||show===visible)return
  interrupt()
  if(!show)small()
  visible=show
  panel.hidden=!show
  trigger.setAttribute('aria-expanded',String(show))
  if(show){
   page=-1;follow(true);leaf(live())
   $('readTitle').textContent=selected.title
  }
  resize()
  if(show&&modal.open)$('readClose').focus({preventScroll:true})
 }
 function dismiss(){toggle(false);trigger.focus({preventScroll:true})}
 function turn(step){follow(false);leaf(page+step)}
 prev.onclick=()=>turn(-1)
 next.onclick=()=>turn(1)
 jump.onclick=()=>{
  const item=selected.leaves[page][4]
  const i=selected.leaves.findIndex(a=>a[0]===item[0])
  if(i!==-1){follow(false);leaf(i);body.focus({preventScroll:true})}
 }
 more.onclick=()=>{
  follow(false)
  deeper(extra.hidden)
  // Keep the button and the start of the new paragraph in view even on a phone.
  const y=more.getBoundingClientRect().top-body.getBoundingClientRect().top
  if(!extra.hidden&&y>body.clientHeight*.46)body.scrollTop+=y-5
 }
 now.onclick=()=>{follow(!auto);if(auto)leaf(live())}
 picture.onclick=enlarge
 $('largeClose').onclick=small
 lens.oncancel=e=>{e.preventDefault();small()}
 lens.onclick=e=>{if(e.target===lens)small()}
 trigger.onclick=()=>toggle(true)
 $('readClose').onclick=dismiss
 modal.oncancel=e=>{e.preventDefault();dismiss()}
 modal.onclick=e=>{if(e.target===modal)dismiss()}
 body.onwheel=()=>{if(body.scrollHeight>body.clientHeight)follow(false)}
 body.addEventListener('touchmove',()=>{if(body.scrollHeight>body.clientHeight)follow(false)},{passive:true})
 return {
  enter(id,instance){
   const tasks={garden:['radish','채소 가게에서 옛 무김치 담그기'],kites:['top','오늘날로 이동 · 팽이 만들기'],jar:['cake','옆집에서 떡 만들기']}
   const task=tasks[id],a=$('hands')
   a.hidden=!task;a.style.display=task?'block':'none'
   if(task){a.textContent=task[1];a.onclick=()=>import('../play/open.js').then(m=>m.workshop(task[0]))}
   site=id;selected=chapters[id];place=instance;ui=$(id+'UI')
   head.classList.toggle('available',!!selected)
   trigger.hidden=!selected
   if(selected){
    trigger.setAttribute('aria-label',$('zone').textContent+' 그림 설명')
    toggle(true)
   }
  },
  exit(){toggle(false);place=null;ui=null;selected=null;head.classList.remove('available');trigger.hidden=true},
  update(){if(visible&&auto)leaf(live())},
  layout,dismiss,
  get open(){return visible},get paused(){return lens.open||shown==='sheet'}
 }
}
