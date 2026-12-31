import {ico} from './icons.js'
import {pages,shelves} from './pages.js'
// Static thumbnails share a lightweight image. The actual page still mounts a
// fresh interactive SVG with unique IDs each time the child turns the picture.
const covers=new Map()
export function cover(id,art,lazy){
 if(!covers.has(id)){
  const picture=art(id)
  const blob=new Blob([picture],{type:'image/svg+xml;charset=utf-8'})
  covers.set(id,URL.createObjectURL(blob))
 }
 return '<span class="hbPlate" aria-hidden="true"><img src="'+covers.get(id)+'" alt="" draggable="false" decoding="async"'+(lazy?' loading="lazy"':'')+'></span>'
}
const locations=[
 ['육조거리',['offices','gong','hojo','yejo']],
 ['궁궐',['gate','bridge','throne','banquet']],
 ['실내',['seat','desk','sleep','upstairs']],
 ['한양거리',['mYard','mRiver','mJar','mKites']]
]
const groups=[
 ['관청',['offices','hojo','yejo']],
 ['꽃수레',['cart','hojo']],
 ['궁궐로 가는 길',['facade','doors','bridge','throne']],
 ['궁궐 건축',['gate','facade','doors','throne']],
 ['방 안의 물건',['seat','desk','sleep','upstairs']],
 ['떡과 잔치',['yejo','kitchen','banquet']],
 ['과학과 글자',['clock','letters','pond']],
 ['한양거리',Object.keys(shelves).filter(k=>shelves[k].street)]
]
export function library(){
 const q=new URLSearchParams(location.search)
 const street=q.get('shelf')==='street'||q.has('glass')
 return {part:street?3:q.get('shelf')==='inside'?2:0,index:street?groups.length:0,query:''}
}
export function indexView(canTravel,state){
 const go=canTravel?'<div class="hbHead hbArrange"><h1 id="hbTitle">풍경 속에서 찾기</h1><div class="hbPair" role="group" aria-label="풍경 고르기">'+locations.map(([title],i)=>'<button type="button" data-tour="'+i+'" aria-pressed="'+(state.part===i)+'">'+title+'</button>').join('')+'</div></div><div class="hbTrips"></div>':''
 const grade=canTravel?'h2':'h1 id="hbTitle"'
 const choose='<select aria-label="그림 분류" id="hbSection">'+['모든 그림',...groups.map(([name])=>name)].map((s,i)=>'<option value="'+i+'"'+(state.index===i?' selected':'')+'>'+s+'</option>').join('')+'</select>'
 const search='<label class="hbSearch">'+ico('lens',18)+'<input id="hbQuery" autocomplete="off" spellcheck="false" type="search" aria-label="그림 이름으로 찾기" maxlength="24" placeholder="이름 찾기"></label>'
 return '<section class="hbContents">'+go+'<div class="hbHead hbArrange hbBrowse"><'+grade+'>'+(canTravel?'그림으로 펼치기':'궁금한 그림')+'</'+grade.slice(0,2)+'><small id="hbTotal" role="status"></small><div class="hbFilters">'+choose+search+'</div></div><div class="hbGrid"></div><div id="hbEmpty" hidden>다른 이름으로 찾아볼까요? <button id="hbClear" type="button">모두 보기</button></div></section>'
}
const simplify=s=>s.replace(/\s/g,'').toLocaleLowerCase()
export function setupIndex(d,state,ids,thumb){
 const q=s=>d.querySelector(s),places=q('.hbTrips'),category=q('#hbSection'),search=q('#hbQuery')
 const grid=q('.hbGrid')
 function tours(){
  if(!places)return
  places.innerHTML=locations[state.part][1].map(key=>{
   const s=shelves[key]
   return '<button class="hbField" data-field="'+key+'"><img src="/museum/views/'+key+'.jpg" draggable="false" alt=""><span><b>'+s.name+'</b><small>'+s.line+'</small></span><i>'+ico('lens',24)+'</i></button>'
  }).join('')
  d.querySelectorAll('[data-tour]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.tour===state.part)))
 }
 function update(){
  const filter=groups[state.index-1]?.[1],needle=simplify(state.query)
  const cards=ids.filter(id=>{
   const p=pages[id],s=shelves[p.shelf]
   if(filter&&!filter.includes(p.shelf))return false
   if(!needle)return true
   return simplify([p.name,p.title,s.name,p.alias||''].join(' ')).includes(needle)
  })
  q('#hbTotal').textContent=cards.length+'장'
  grid.innerHTML=cards.map(k=>thumb(k,true)).join('')
  q('#hbEmpty').hidden=!!cards.length
 }
 search.value=state.query
 d.querySelectorAll('[data-tour]').forEach(b=>b.onclick=()=>{state.part=+b.dataset.tour;tours()})
 category.onchange=()=>{state.index=+category.value;update()}
 search.oninput=()=>{state.query=search.value;update()}
 search.onkeydown=e=>{
  if(e.key==='Enter'&&!e.isComposing){e.preventDefault();grid.querySelector('button')?.focus()}
  if(e.key==='Escape'&&search.value){e.preventDefault();e.stopPropagation();search.value=state.query='';update()}
 }
 q('#hbClear').onclick=()=>{state.index=category.selectedIndex=0;state.query=search.value='';update();search.focus()}
 tours();update()
}
