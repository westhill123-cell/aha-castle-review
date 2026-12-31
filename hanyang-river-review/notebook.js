import {farmBook,gardenStories} from './dawn/crop-book.js'
import {names} from './dawn/woodcuts.js'
import {wingStory} from './dawn/kite-book.js'
import {chapters} from './journal.js'
import {conversation} from './neighbors.js'
import {paintPage} from './postmarks.js'
import {sealNames} from './wheel.js'
import {animalFace} from './animals.js'

const $=id=>document.getElementById(id)
const paintings={
 garden:farmBook,
 kites:wingStory,
 chime:()=>['처마 아래 작은 물고기','이 작은 종의 이름은 풍경이에요. 물고기가 흔들릴 때 안쪽의 쇠알이 종을 치면 맑은 소리가 나요.','풍경 다시 울리기'],
 woodcut:r=>[names[r.pressProof.kind]+' 목판화','색을 입힌 목판에 한지를 덮고 문질렀어요. 종이를 뒤집으니 그림의 왼쪽과 오른쪽이 바뀌었어요.','다른 그림 찍기'],
 gate:r=>[r.vermilion&&r.turquoise?'나란히 나는 두 봉황':r.vermilion?'붉은 봉황':'푸른 봉황','성문 천장에 봉황이 그려져 있어요. 서울 혜화문에 가면 천장에 그린 봉황을 볼 수 있답니다.','봉황 다시 만나기'],
 hello:()=>['장터에 온 걸 환영해요','병아리 옆에 모이를 뿌려 볼까요? 여기에는 산책하며 만난 친구들과 내 작품이 남아요.','닭 가족 만나기','yard'],
 salgu:r=>['고양이 살구와 실뭉치',r.pattern?'옷감집에서 마지막으로 찍은 무늬와 살구의 실뭉치가 같은 색이에요. 다른 색도 골라 봐요.':'실이 풀리면서 살구가 옷감집으로 달려갔어요. 실뭉치를 다시 누르면 어떻게 될까요?','살구 만나기'],
 yard:r=>r.chickTrail?
  ['병아리들이 쫑쫑','손가락으로 모이 길을 만들었어요. 이번엔 길을 구불구불 그려 볼까요?','모이 길 그리기']:
  ['콕콕, 모이를 먹어요','모이 곁으로 다가온 병아리가 고개를 쏙 내밀어요. 부리를 자세히 봐요.','병아리 만나기'],
 cloth:r=>r.foldFour?
  ['네 겹으로 접은 보자기','반으로 접고 한 번 더 접었어요. 오리를 찍었다면 부리가 어느 쪽을 향하는지 봐요.','보자기 꾸미기']:
  r.foldPair?['꼭 맞는 두 무늬','반으로 접으니 양쪽 무늬가 꼭 만났어요. 개울에서 내 보자기를 돛으로 써 볼까요?','잎배 타기','river']:
  ['내가 꾸민 보자기','보자기는 물건을 싸는 천이에요. 개울에서는 내가 만든 보자기를 돛으로 달 수 있어요.','잎배 타기','river'],
 jar:r=>['내가 빚은 그릇',sealNames[r.pot.marks.at(-1)[2]]+' 도장을 꾹 눌렀어요. 움푹 들어간 자리에 흰 흙이 남아 무늬가 생겼어요.','다른 모양 빚기'],
 gam:r=>r.tiger?
  ['호랑이가 깜짝!','아기는 곶감이 반가워서 울음을 그쳤어요. 호랑이는 곶감이 자기보다 더 무서운 줄 알았대요.','인형극 다시 보기']:
  ['감이 쪼글쪼글','감을 줄에 매달아 말렸어요. 바람이 잘 통하는 곳에 오래 두면 맛있는 곶감이 돼요.','호랑이 만나기'],
 river:r=>r.windTrial?
  ['바람을 받은 돛','같은 물길에서 돛을 올렸다 내렸어요. 여기선 뒤에서 바람이 불어 돛을 펴면 잎배가 더 빨라져요.','다시 띄우기']:
  r.duckChorus?['오리 가족의 인사','오리 세 마리를 모두 만났어요. 이번엔 누가 먼저 날개를 펼치는지 살펴봐요.','오리 만나기']:
  r.fishReturn?['물고기가 다시 모였어요','물이 찰랑이자 물고기들이 흩어졌어요. 가만히 기다리니 다시 가까이 모였어요.','물고기 찾기']:
  r.sailMade?['내 보자기가 돛이 됐어요','내 손으로 무늬를 찍은 보자기를 돛으로 달았어요. 돛을 톡 누르면 어떻게 될까요?','잎배 띄우기']:
  r.sailTrial?['같은 잎, 다른 돛','잎은 그대로 두고 돛 크기만 바꿔 띄웠어요. 어느 돛을 달았을 때 잎배가 더 빨랐나요?','돛 바꿔 띄우기']:
  r.leafTrial?['잎마다 다른 잎배','다른 잎으로도 배를 띄웠어요. 어떤 잎이 많이 흔들리고, 어떤 잎이 얌전했나요?','다른 잎 띄우기']:
  ['도토리 선장의 잎배','개울에 잎배를 띄웠어요. 바람이 불 때 잎배 옆에 있는 단풍잎을 살펴보세요.','개울가로'],
 sun:r=>r.sunDay?['열두 동물과 한 바퀴','한밤중엔 쥐, 한낮엔 말! 동물 한 마리가 두 시간씩 맡아요. 밤에는 햇빛이 없어서 해시계로 시각을 알기 어려워요.','동물 시계 보기']:r.sunCompare?['세 번 만난 그림자','한낮에는 해가 높이 떠서 막대 그림자가 짧아요. 아침과 오후에는 길어지고 방향도 달라요.','그림자 움직이기']:
  ['해가 알려 주는 시각','옛날 한양 길가에도 해시계가 있었어요. 오목한 그릇 속 그림자를 보고 시각을 알았어요.','해시계 보기'],
 tale:()=>['한낮의 약속','다솜이와 고른 감을 어머니께 드렸어요. 해가 가장 높이 떴을 때 해시계 앞에서 만났지요.','다솜이 만나기'],
 people:(r,j)=>{
  const a=conversation(r.met[r.met.length-j-1],r,0)
  return [a.name,'“'+a.text+'”',a.button||'지도로',a.to||'atlas']
 }
}
// Keep each discovery that actually happened. The last trip's stamps and
// vessel are always read from the original picture data, never a new preset.
function glimpses(k,r){
 if(k==='garden')return gardenStories(r).map(crop=>[crop,{...r,crop},0])
 if(k==='people')return r.met.map((_,j)=>['people',r,j])
 const rows=[]
 function add(name,seen,focus){
  if(seen)rows.push([name,{...r,...focus},0])
 }
 if(k==='river'){
  add('wind',r.windTrial,{})
  add('ducks',r.duckChorus,{windTrial:false})
  add('minnows',r.fishReturn,{windTrial:false,duckChorus:false})
  add('sail',r.sailMade,{windTrial:false,duckChorus:false,fishReturn:false})
  add('sizes',r.sailTrial,{windTrial:false,duckChorus:false,fishReturn:false,sailMade:false})
  add('kinds',r.leafTrial,{windTrial:false,duckChorus:false,fishReturn:false,sailMade:false,sailTrial:false})
 }else if(k==='sun'){
  add('animals',r.sunDay,{})
  add('shadows',r.sunCompare,{sunDay:false})
  add('bowl',r.sunBowl||r.sunTrack||r.sunLane,{sunDay:false,sunCompare:false})
 }else if(k==='gam'){
  add('folk',r.tiger,{})
  add('fruit',r.dried,{tiger:false})
 }else if(k==='cloth'){
  add('four',r.foldFour,{})
  add('pair',r.foldPair,{foldFour:false})
 }
 return rows.length?rows:[[k,r,0]]
}
export function notebook({journal,cloth,plan}){
 const record=journal.record,art=$('sketch')
 let list=[],page=0,friend=0,swipe=null,count=1
 const faces=document.createElement('div')
 faces.id='bookFaces';faces.hidden=true
 faces.innerHTML=animalFace(0,'bookNight')+animalFace(6,'bookNoon')
 $('pictureFrame').append(faces)
 function tab(book){
  $('atlas').hidden=book;$('entries').hidden=!book
  plan.dataset.view=book?'book':'map'
  plan.setAttribute('aria-labelledby',book?'bookHead':'mapHead')
  plan.querySelector('.round').setAttribute('aria-label',book?'수첩 닫기':'지도 닫기')
  plan.scrollTop=0
 }
 function render(){
  const k=list[page]
  $('entries').dataset.spot=k
  const memories=glimpses(k,record)
  count=memories.length
  const [detail,view,reader]=memories[friend%count]
  $('entries').dataset.detail=detail
  faces.hidden=detail!=='animals'
  paintPage(art,k,view,cloth(),detail)
  const [title,body,verb,to]=paintings[k](view,reader)
  art.setAttribute('aria-label',title)
  $('tokenTitle').textContent=title
  $('tokenBody').textContent=body
  const visit=$('tokenGo')
  visit.textContent=detail==='fruit'&&record.tiger?'감 살펴보기':verb
  if(to==='atlas')delete visit.dataset.place
  else visit.dataset.place=to||k
  $('moreFriends').hidden=count<=1
  $('moreFriends').textContent=k==='people'?'다른 이웃':'더 보기 '+(friend+1)+'/'+count
  $('flip').hidden=list.length<=1
  $('leafNo').textContent=page+1+' / '+list.length
  plan.scrollTop=0
 }
 function shift(d){
  if(list.length<2)return
  page=(page+d+list.length)%list.length;friend=0;render()
 }
 function atlas(){
  tab(false);$('book').focus({preventScroll:true})
 }
 function book(){
  page=friend=0;list=chapters(record)
  if(!list.length)list.push('hello')
  tab(true);render();$('toMap').focus({preventScroll:true})
 }
 $('book').onclick=book
 $('toMap').onclick=atlas
 $('leafBack').onclick=()=>shift(-1)
 $('leafNext').onclick=()=>shift(1)
 $('moreFriends').onclick=()=>{friend=(friend+1)%count;render()}
 $('tokenGo').onclick=e=>{if(!e.currentTarget.dataset.place)atlas()}
 plan.addEventListener('keydown',e=>{
  if(!plan.open||$('entries').hidden)return
  if(['ArrowLeft','ArrowRight'].includes(e.code)){e.preventDefault();shift(e.code==='ArrowLeft'?-1:1)}
 })
 art.onpointerdown=e=>{
  if(e.button!==0||swipe)return
  swipe={id:e.pointerId,x:e.clientX};art.setPointerCapture(e.pointerId)
 }
 art.onpointerup=e=>{
  if(swipe?.id!==e.pointerId)return
  const dx=e.clientX-swipe.x
  swipe=null
  if(Math.abs(dx)>25)shift(dx>0?-1:1)
 }
 art.onlostpointercapture=()=>swipe=null
 function show(local){
  tab(false)
  const a=$('memories')
  a.replaceChildren()
  if(record.pattern&&cloth()){
   const sw=document.createElement('canvas');sw.width=sw.height=96
   sw.setAttribute('aria-label','내 보자기')
   sw.getContext('2d').drawImage(cloth(),0,0,96,96);a.append(sw)
  }
  const notes=[]
  if(record.feedings)notes.push('모이 '+record.feedings+'번')
  if(record.launches)notes.push('잎배 '+record.launches+'번')
  if(!notes.length){
   const first=chapters(record)[0]
   if(first)notes.push(paintings[first](record,0)[0])
   else notes.push('오늘의 발견은 산책 수첩에 남아요.')
  }
  const words=document.createElement('span')
  words.textContent=notes.join(' · ')
  if(!local){words.append(document.createElement('br'),'이 창에서만 기억해요.')}
  a.append(words)
 }
 return {show,book}
}
