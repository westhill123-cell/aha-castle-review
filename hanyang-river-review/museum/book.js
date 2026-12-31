import {openWords} from '../words/portal.js'
import {pages,shelves,sources,readingBands,fieldLink,level,officeGuide,officeFor} from './pages.js'
import {alley} from './alley.js'
import {garden} from './garden.js'
import {woodwork} from './woodwork.js'
import {courtLife} from './courtLife.js'
import {cityToday} from './today.js'
import {nowText} from './nowText.js'
import {duties} from './duties.js'
import {errands} from './errands.js'
import {rooms} from './rooms.js'
import {portals} from './portals.js'
import {halls} from './halls.js'
import {treats} from './treats.js'
import {cover,library,indexView,setupIndex} from './shelf.js'
import {ico,crest} from './icons.js'
import {roof} from './roof.js'
import {human} from './human.js'
import {council} from './council.js'
import {fieldTrip,playChapters} from '../hands/routes.js'

let serial=0
export function art(id,on=false){
 const group=pages[id].shelf
 const draw=({alley,garden,woodwork,courtLife,duties,errands,room:rooms,portal:portals,hall:halls,treat:treats})[pages[id].art]||(group==='gate'?roof:['cart','offices'].includes(group)?council:human)
 return draw(id,on,'hy'+(++serial))
}
const img=(id,on=false)=>'<span class="hbPlate" aria-hidden="true">'+art(id,on)+'</span>'
const voiceButton=(k,name)=>'<button type="button" data-listen="'+k+'" aria-pressed="false" aria-label="'+name+'">'+ico('listen')+'<span>'+name+'</span></button>'
const allIds=['gong','hyeong','byeong','yejo','hojo','yi','ox','wheel','rice','ledger','guest','feast','siru','pound','flavor','mold','wrap','share','path','triple','arch','doors','knocker','stud','pavilion','railing','waterway','stream',...shelves.gate.ids,'bracket','pillars','dais','rank','seat','screen','book','ink','brush','bedding','meal','cushion','cup','dish']
for(const id of Object.keys(pages))if(!allIds.includes(id))allIds.push(id)
function external(key){
 const [name,href,org]=sources[key]
 return '<a target="_blank" rel="noopener noreferrer" href="'+href+'" class="'+(name.length>33?'hbRecord':'')+'" title="'+org+' · 새 탭">'+(name.length>33?'<span><b>'+org+' · 세종실록</b>'+name+'</span>':name)+ico('open',16)+'</a>'
}
export const inBook=()=>!!document.querySelector('#hanBook[open]')
export function openBook({id=null,age=1,venue=null,modern=false,field=false,home=false,exitLabel='',onAge=()=>{},onExit=()=>{},next='',nextPage=''}={}){
 if(inBook())return
 if(!Object.hasOwn(pages,id))id=null
 age=level(age)
 const d=document.createElement('dialog')
 d.id='hanBook';d.lang='ko';d.setAttribute('aria-labelledby','hbTitle')
 const q=s=>d.querySelector(s)
 const shelfState=library()
 const history=[],canTravel=home||field
 let player,voiceKey='',turned=false,expanded=false,lastIndex=0
 let present=!!(modern&&nowText[id]),modernOn=false
 const plate=()=>present?'<span class="hbPlate" aria-hidden="true">'+cityToday(id,modernOn,'hy'+(++serial))+'</span>':img(id,turned)
 const activeBefore=document.activeElement
 d.innerHTML='<div class="hbBar"><button type="button" id="hbIndex">'+crest+'<span>한양 그림도감</span></button><div class="hbSpacer"></div><label class="hbBand"><span>나이 선택</span><select id="hbAge" aria-label="설명을 들을 나이">'+readingBands.map((t,i)=>'<option value="'+i+'">'+t+'</option>').join('')+'</select></label><button id="hbClose" aria-label="'+(exitLabel||'그림도감 닫기')+'"><span>'+(exitLabel||'닫기')+'</span>'+ico('close')+'</button></div><div class="hbPaper"></div><p id="hbError" role="status" hidden></p>'
 const paper=q('.hbPaper'),exit=q('#hbClose'),index=q('#hbIndex'),choose=q('#hbAge')
 choose.value=age
 function setVoiceButton(b,listening){
  if(!b)return
  b.setAttribute('aria-pressed',String(listening))
  b.innerHTML=ico(listening?'stop':'listen')+'<span>'+(listening?'그만 듣기':b.dataset.caption)+'</span>'
  b.setAttribute('aria-label',listening?'읽기 멈추기':b.dataset.caption)
 }
 function stop(){
  if(!player)return
  player.onended=player.onerror=null;player.pause();player.removeAttribute('src');player.load()
  player=null;setVoiceButton(q('[data-listen="'+voiceKey+'"]'),false);voiceKey=''
 }
 function listen(k){
  const same=voiceKey===k;stop();q('#hbError').hidden=true
  if(same||!id)return
  const v=new Audio(k==='venue'&&isVenuePage()?venue.voice(age):'museum/say/'+id+'-'+k+'.mp3')
  v.volume=.87;player=v;voiceKey=k
  const b=q('[data-listen="'+k+'"]')
  setVoiceButton(b,true)
  v.onended=()=>{if(player===v)stop()}
  const problem=()=>{
   if(player!==v)return
   stop();const note=q('#hbError');note.hidden=false
   note.textContent='읽는 소리가 열리지 않았어요. 다시 눌러 보세요.'
  }
  v.onerror=problem;v.play().catch(problem)
 }
 function trip(key){
  if(!canTravel)return
  const params=new URLSearchParams(location.search)
  if(field&&(key===params.get('find')||shelves[key]?.street===document.body.dataset.bazaar&&document.body.dataset.bazaar))return close()
  stop()
  location.assign(fieldLink(key,age,id))
 }
 function close(done=false){
  if(!d.open)return
  stop();document.removeEventListener('visibilitychange',blur)
  window.removeEventListener('pagehide',stop)
  d.close();d.remove()
  if(activeBefore?.isConnected)activeBefore.focus?.({preventScroll:true})
  onExit(age,done)
 }
 function blur(){if(document.hidden)stop()}
 function thumb(key,caption=false){
  const page=pages[key]
  return '<button class="hbCard" data-page="'+key+'">'+cover(key,art,caption)+'<span class="hbName">'+page.name+(caption?ico('next',17):'')+'</span></button>'
 }
 function table(){return indexView(canTravel,shelfState)}
 // Entering a room can lead with its purpose. A pin, a shelf selection,
 // and each of the hundred ordinary illustrations keep their own text and audio.
 const isVenuePage=()=>venue&&id===venue.id&&!history.length
 function leaf(){
  const leaf=pages[id],start=isVenuePage()
  const p=start?{...leaf,name:venue.name,title:venue.title,text:venue.text}:leaf
  const g=shelves[p.shelf],h=history.length
  const section=g.street?(id==='tale'?'기록과 상상':'관찰과 상상'):id==='hangul'?'역사와 시간 여행':p.shelf==='clock'?'기록과 실험':['hall','portal','room','woodwork','courtLife'].includes(p.art)?'옛 기록과 오늘의 궁궐':['treat','duties','errands'].includes(p.art)?'기록과 상상':p.shelf==='gate'?'지붕의 원리':id==='feast'||id==='guest'?'기록과 상상':'옛 생활과 놀이'
  const object=start?'<p><b>'+leaf.title+'</b> '+leaf.text[age]+'</p>'+voiceButton(String(age),leaf.name+' 듣기'):''
  const more=object+'<p>'+p.more+'</p><aside class="hbFact"><b>'+section+'</b>'+p.note+'</aside><div class="hbRefs" aria-label="참고 자료 · 새 탭">'+p.refs.map(external).join('')+'</div>'
  const left='<div class="hbFigure"><button id="hbFlip" aria-label="'+p.action+'" aria-pressed="false">'+plate()+'</button><div class="hbAct"><button id="hbAction"></button><div id="hbFound" aria-live="polite"></div>'+voiceButton('aha','발견 듣기')+'</div></div>'
  // These are captioned examples, separate from the original recorded passage.
  const key=!start&&officeFor(id),guide=officeGuide[key]
  const topic=guide&&key!==id
  const heading=guide?(topic?pages[key].name+' · ':'')+guide.role:(present?'오늘의 비슷한 일':g.theme)
  const why=topic?'<div class="hjWhy"><span>'+guide.cards[id][0]+'</span><strong>'+guide.cards[id][1]+'</strong></div>':''
  const pair=guide&&!topic?(present?guide.why+' '+guide.task:guide.like+' '+guide.why):null
  const compare=nowText[id]?'<button id="hbNow" aria-pressed="'+present+'" class="hbToday"><b>'+(present?'옛 그림':'오늘 그림')+ico('next',17)+'</b><span>'+(pair||(present?p.text[age]:p.today))+'</span></button>':p.today?'<p class="hbToday"><b>닮은 일</b>'+p.today+'</p>':''
  const intro='<div class="hbCopy"><div class="hbKicker"><b>'+p.name+'</b><span>'+heading+'</span></div><h1 id="hbTitle">'+(present?nowText[id].name:p.title)+'</h1>'+why+'<p class="hbText">'+(present?nowText[id].detail:p.text[age])+'</p>'+compare+
   '<div class="hbTools">'+voiceButton(present?'today':start?'venue':String(age),present?'오늘 듣기':'읽어 줘요')+'<button id="hbMore" aria-expanded="'+expanded+'" aria-controls="hbDetail">'+ico('plus',18)+'더 궁금해요</button></div>'+
   '<div id="hbDetail" hidden>'+more+voiceButton('more','더 듣기')+'</div></div>'
  const back=h?'<button id="hbPrev" aria-label="이전 그림으로">'+ico('prev',19)+pages[history[h-1].id].name+'</button>':''
  const toMeal=canTravel&&({feast:['serve','두 상 대접하기'],cup:['serve','손님상 보기'],dish:['dish','접시에 담기'],share:['share','떡 나누기'],wrap:['wrap','보자기 풀기'],tray:['tray','쟁반에 싣기'],meal:['meal','궁중 부엌 놀이']})[id]
  const now=canTravel&&(p.bureau?[p.bureau,pages[p.bureau].name+' 만나기']:p.shelf==='kitchen'?['cake','떡 빚기']:playChapters[id]||(p.shelf==='offices'?[id,p.name+' 만나기']:null))
  const showHere=canTravel&&p.shelf!=='letters'
  const footer='<div class="hbFoot">'+back+'<button id="hbList">'+ico('list',19)+'목차</button><div class="hbRel"><small>이어 보기</small>'+p.links.map(k=>thumb(k)).join('')+'</div>'+
   (next&&(!nextPage||id===nextPage)?'<button id="hbDone" class="plDone">'+next+ico('next',19)+'</button>':
    id==='hangul'?'<button id="hbToField" data-words="1" aria-haspopup="dialog">'+ico('touch',19)+'<span>그림 끝말잇기</span></button>':
    showHere&&['clock','pond'].includes(p.shelf)?'<button id="hbToField" data-field="'+p.shelf+'">'+ico('touch',19)+(p.shelf==='pond'?'연못 놀이':['sunClock','shadow'].includes(id)?'햇빛 실험':'물시계 실험')+'</button>':
    toMeal?'<button id="hbToField" data-banquet="'+toMeal[0]+'">'+ico('touch',19)+toMeal[1]+'</button>':
    now?'<button id="hbToField" data-now="'+now[0]+'">'+ico('touch',19)+'<span>'+now[1]+'</span></button>':
    showHere?'<button id="hbToField" data-field="'+p.shelf+'">'+ico('lens',20)+'<span>'+g.name+'<em>에서 보기</em></span></button>':'<button id="hbReturn">돌아가기</button>')+'</div>'
  return '<section class="hbLeaf"><div class="hbSpread">'+left+intro+'</div>'+footer+'</section>'
 }
 function flip(){
  if(voiceKey==='aha'||voiceKey==='today')stop()
  if(present)modernOn=!modernOn
  else turned=!turned
  q('#hbFlip').innerHTML=plate()
  showAction()
 }
 function showAction(){
  const p=present?nowText[id]:pages[id],on=present?modernOn:turned,label=on?p.reset:p.action
  q('#hbAction').innerHTML=ico(on?'again':'touch')+label
  q('#hbFlip').setAttribute('aria-label',label);q('#hbFlip').setAttribute('aria-pressed',String(on))
  q('#hbFound').innerHTML=on?'<b>아하!</b> '+p.after:''
  q('[data-listen="aha"]').hidden=present||!on
  q('.hbAct').classList.toggle('revealed',on)
 }
 function showMore(move=false){
  const btn=q('#hbMore')
  btn.setAttribute('aria-expanded',String(expanded))
  btn.innerHTML=ico(expanded?'minus':'plus',18)+(expanded?'접기':'더 궁금해요')
  q('#hbDetail').hidden=!expanded
  if(move){
   if(expanded)q('#hbDetail').scrollIntoView({block:'nearest'})
   else {paper.scrollTop=0;q('.hbCopy').scrollTop=0}
  }
 }
 function change(n,prev=false){
  if(!prev&&n){
   if(!id)lastIndex=paper.scrollTop
   else{
    history.push({id,turned,expanded,present,modernOn})
    if(history.length>20)history.shift()
   }
  }
  if(!n){history.length=0;venue=null}
  present=!!prev?.present;modernOn=!!prev?.modernOn
  id=n;turned=!!prev?.turned;expanded=!!prev?.expanded
  render()
 }
 function render(){
  stop();q('#hbError').hidden=true
  d.dataset.kind=id?'leaf':'index';d.dataset.age=age
  index.disabled=!id;index.setAttribute('aria-label',id?'그림도감 목차':'한양 그림도감')
  index.innerHTML=crest+'<span>한양 그림도감</span>'+(id?ico('list',17):'')
  paper.innerHTML=id?leaf():table()
  if(!id)setupIndex(d,shelfState,allIds,thumb)
  for(const b of d.querySelectorAll('[data-listen]'))b.dataset.caption=b.getAttribute('aria-label')
  if(id){
   q('#hbAction').onclick=q('#hbFlip').onclick=flip
   q('#hbMore').onclick=()=>{if(voiceKey==='more'||isVenuePage()&&voiceKey===String(age))stop();expanded=!expanded;showMore(true)}
   if(q('#hbNow'))q('#hbNow').onclick=()=>{present=!present;expanded=false;render();q('#hbFlip').focus({preventScroll:true})}
   q('#hbList').onclick=()=>change(null)
   if(q('#hbDone'))q('#hbDone').onclick=()=>close(true)
   if(q('#hbReturn'))q('#hbReturn').onclick=()=>close()
   if(q('#hbPrev'))q('#hbPrev').onclick=()=>{const s=history.pop();change(s.id,s)}
   showAction();showMore()
  }
  paper.scrollTop=id?0:lastIndex
  const title=q('#hbTitle');title.tabIndex=-1
  if(d.open&&document.activeElement!==choose)title.focus({preventScroll:true})
 }
 paper.addEventListener('click',e=>{
  const b=e.target.closest('button')
  if(!b)return
  if(b.dataset.page)change(b.dataset.page)
  else if(b.dataset.words&&id==='hangul'){stop();openWords(age)}
  else if(b.dataset.field)trip(b.dataset.field)
  else if(canTravel&&b.dataset.now){stop();location.assign(fieldTrip(b.dataset.now,age))}
  else if(canTravel&&b.dataset.banquet){
   stop()
   const key=b.dataset.banquet
   location.assign(key==='meal'?'journey/index.html?practice=meal#age-'+age:'road/?feast=1&at=arch&practice=banquet&first='+key+'&level='+age)
  }
  else if(b.dataset.listen)listen(b.dataset.listen)
 })
 index.onclick=()=>change(null)
 exit.onclick=()=>close()
 choose.onchange=()=>{age=level(+choose.value);onAge(age);if(id)render();else d.dataset.age=age}
 d.oncancel=e=>{e.preventDefault();close()}
 d.addEventListener('keydown',e=>e.stopPropagation())
 d.addEventListener('pointerdown',e=>e.stopPropagation())
 window.addEventListener('pagehide',stop);document.addEventListener('visibilitychange',blur)
 document.body.append(d);render();d.showModal()
 q('#hbTitle').focus({preventScroll:true})
 return d
}
