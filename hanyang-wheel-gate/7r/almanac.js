import {animalFace} from './animals.js'
import {periods} from './contents.js'
const captions=periods.map(s=>s.split(' · '))
const tau=Math.PI*2
export const hourAnimal=min=>Math.floor(((Math.round(min)+60)%1440+1440)%1440/120)
const night=m=>m<360||m>1080
const words=['한밤중','새벽','새벽','아침','아침','오전','한낮','오후','오후','저녁','저녁','밤']
function clock(m){
 const h=Math.floor(m/60),mm=m%60
 const a=h===23?'밤':h===0&&mm?'새벽':h===13?'오후':h===12&&mm?'낮':words[Math.floor(h*.5)]
 return a+' '+(h%12||12)+'시'+(mm?' '+mm+'분':'')
}
function interval(k){
 const at=(h,l)=>l+' '+(h%12||12)+'시'
 const prefix=['밤','새벽','새벽','새벽','아침','오전','오전','오후','오후','오후','저녁','밤','밤']
 const h=(k*2+23)%24,f=(h+2)%24
 return at(h,prefix[k])+' ~ '+at(f,prefix[k+1])
}
export function timeStamp(m){
 const i=hourAnimal(m),[noun,animal]=captions[i]
 // A teaching window on the current diagram, not an hour read from the
 // direction labels on the rim of the later surviving brass model.
 return {i,animal,source:noun+'시',range:interval(i),clock:clock(m)}
}
function town(){
 const lanterns=[4,32,56,74,92,110,143,176].map((x,j)=>'<rect x="'+x+'" y="'+(j<2||j>5?135:117)+'" width="12" height="18" fill="var(--lamp)" stroke="#693d2c" stroke-width="2"/>').join('')
 const glints=Array.from({length:16},(_,j)=>{
  const x=19+((j*47+5)%164),y=11+((j*53+17)%74)
  return '<path transform="translate('+x+' '+y+')" d="M0 -3Q.8 -.4 2 0Q.8 .4 0 3Q-.8 .4 -2 0Q-.8 -.4 0 -3" fill="#fff2bb"/>'
 }).join('')
 return '<svg id="villageDay" viewBox="0 0 200 200" aria-hidden="true">'+
  '<defs><linearGradient id="clockSky" x2="0" y2="1"><stop stop-color="var(--sky)"/><stop offset=".66" stop-color="var(--land)"/></linearGradient></defs>'+
  '<path d="M0 0H200V200H0Z" fill="url(#clockSky)"/>'+
  '<g id="hoursStars">'+glints+'</g>'+
  '<g id="hoursSun"><circle r="26" fill="#ffe7a854"/><circle r="16" fill="#ffdc74" stroke="#fff2bd" stroke-width="3"/></g>'+
  '<path id="hoursMoon" d="M8 -16A18 18 0 1 0 17 12Q-8 16 8 -16" fill="#ffebae"/>'+
  '<g id="hoursClouds" fill="#fff9d0"><path d="M36 76Q33 69 42 69Q47 53 63 64Q75 63 76 69Q87 66 88 76Z"/><path d="M118 49Q119 44 124 43Q129 33 139 40Q147 37 151 42Q161 42 162 49Z"/></g>'+
  '<path d="M-12 86L20 63L55 94L80 79L104 98L142 66L174 83L217 51V180H0Z" fill="var(--hills)"/>'+
  '<g fill="var(--forest)"><path d="M0 88Q25 71 69 117L183 91L209 79V160H0Z"/><circle cx="38" cy="99" r="13"/><circle cx="29" cy="87" r="10"/><circle cx="171" cy="103" r="21"/></g>'+
  '<path fill="var(--cedar)" d="M-2 123H203V187H-2ZM53 94H136V130H53Z"/>'+
  '<rect x="60" y="88" width="74" height="27" fill="var(--trim)"/>'+
  '<path d="M57 90H141M59 96H138M50 111H150" stroke="var(--cedar)" stroke-width="4"/>'+
  '<path d="M75 62L121 62Q129 79 153 76L141 86H54L42 76Q64 79 75 62ZM57 96Q105 102 139 96Q153 109 168 103L152 115H41L27 103Q42 107 57 96ZM-6 111L32 114L46 129H-4ZM151 130Q167 121 174 114L204 107V129Z" fill="#193541" stroke="#152935" stroke-width="2" stroke-linejoin="round"/>'+
  '<path d="M44 78Q99 89 151 78M28 104Q91 117 168 104" stroke="var(--roof)" stroke-width="2.6" fill="none"/>'+
  lanterns+'<path d="M0 142H200V202H0" fill="var(--wall)"/><path fill="#142f39" d="M76 184V157Q96 128 118 157V184Z"/>'+
  '<path d="M0 184Q98 146 219 180V220H0Z" fill="var(--forest)"/></svg>'
}
export function animalHours(onTime,onObserve){
 let popup,wheel,turn,play=0,count=0,index=-1,chosen=0,grip=null,seen
 const get=id=>popup.querySelector('#'+id)
 const title=i=>captions[i][1]+' · '+captions[i][0]+'시'
 function setup(){
  popup=document.createElement('dialog');popup.id='animalDay'
  popup.setAttribute('aria-labelledby','clockTitle')
  const ring=captions.map(([word,animal],i)=>{
   const a=i*tau/12,x=50+41*Math.sin(a),y=50-41*Math.cos(a)
   return '<button data-zoo="'+i+'" type="button" aria-label="'+title(i)+'" style="--x:'+x+'%;--y:'+y+'%">'+animalFace(i,'dial')+'</button>'
  }).join('')
  popup.innerHTML='<div class="dialSheet"><div class="dialHead"><h2 id="clockTitle">열두 동물 시계</h2><button id="leaveDay" aria-label="동물 시계 닫기">×</button></div>'+
    '<div class="dialArea"><div id="ringArt" role="group" aria-label="하루의 열두 동물. 동물을 누르거나 손으로 빙글 돌려요.">'+
    '<div class="townClock">'+town()+'<span id="clockNow"></span></div><div id="goldPoint"></div>'+ring+'</div></div>'+
    '<div class="timeStory"><div class="timeTitle" aria-live="polite" aria-atomic="true"><div id="bigFace"></div><div><b id="animalName"></b><span id="timeRange"></span></div></div>'+
    '<p id="timeAction">동물을 따라 손가락을 돌려 보세요.</p>'+
    '<p id="timeFact"></p>'+
    '<div class="timeActions"><button id="spinDay">한 바퀴 보기</button><button id="readShadow"></button></div></div></div>'
  document.body.append(popup)
  wheel=get('ringArt');turn=get('spinDay')
  get('leaveDay').onclick=()=>popup.close()
  get('readShadow').onclick=()=>{
   const h=+get('readShadow').dataset.to
   popup.close();onTime(h)
  }
  popup.onclose=()=>{stop();grip=null}
  turn.onclick=()=>{
   if(play){stop();return}
   count=0;turn.setAttribute('aria-pressed','true')
   turn.textContent='잠깐 멈추기'
   play=setInterval(()=>{
    if(document.hidden||!popup.open){stop();return}
    choose(((index+1)%12)*120,true)
    if(++count===12)stop()
   },1540)
  }
  const snap=e=>{
   const r=wheel.getBoundingClientRect()
   const x=e.clientX-r.left-r.width*.5,y=e.clientY-r.top-r.height*.5
   if(Math.hypot(x,y)<r.width*.23)return
   return (Math.round(Math.atan2(x,-y)*12/tau)+12)%12
  }
  function move(e){
   const j=snap(e)
   if(j!==undefined&&(j!==index||chosen!==index*120))choose(j*120,true)
  }
  wheel.addEventListener('pointerdown',e=>{
   if(grip!==null||e.button!==0)return
   stop();grip=e.pointerId;wheel.setPointerCapture(grip);move(e)
  })
  wheel.addEventListener('pointermove',e=>{if(grip===e.pointerId)move(e)})
  wheel.addEventListener('lostpointercapture',e=>{if(grip===e.pointerId)grip=null})
  wheel.addEventListener('click',e=>{
   const b=e.target.closest('[data-zoo]')
   if(b&&e.detail===0){stop();choose(120*Number(b.dataset.zoo),true)}
  })
  wheel.addEventListener('keydown',e=>{
   const delta=({ArrowLeft:-1,ArrowUp:-1,ArrowDown:1,ArrowRight:1})[e.code]
   if(!delta)return
   e.preventDefault();stop();choose(((index+delta+12)%12)*120,true)
   wheel.querySelector('[aria-pressed="true"]').focus({preventScroll:true})
  })
 }
 function stop(){
  clearInterval(play);play=0;count=0
  turn.setAttribute('aria-pressed','false')
  turn.textContent='한 바퀴 보기'
 }
 function choose(m,touched=false){
  const view=timeStamp(m),i=view.i
  chosen=m;index=i
  if(touched&&!seen.has(i)){seen.add(i);if(seen.size===3)onObserve()}
  const isNight=night(m),dawn=m===360,dusk=m===1080
  const shade=isNight?'night':dawn||dusk?'rim':m>=540&&m<=900?'day':'gold'
  popup.dataset.sky=shade
  const path=m/720*Math.PI
  const x=100-59*Math.sin(path),y=71+43*Math.cos(path)
  const pin=get(isNight?'hoursMoon':'hoursSun')
  pin.setAttribute('transform','translate('+x.toFixed(1)+' '+(isNight?142-y:y).toFixed(1)+')')
  for(const b of wheel.querySelectorAll('[data-zoo]')){
   const selected=Number(b.dataset.zoo)===i
   b.setAttribute('aria-pressed',String(selected));b.tabIndex=selected?0:-1
  }
  get('goldPoint').style.transform='rotate('+i*30+'deg)'
  get('animalName').textContent=title(i)
  get('timeRange').textContent=view.range
  get('clockNow').textContent=view.clock
  popup.dataset.minute=String(m)
  get('bigFace').innerHTML=animalFace(i,'now')
  let note='동물을 따라 손가락을 돌려 보세요.'
  if(touched){
   note=isNight?'밤에는 햇빛이 없어 해시계도 쉬어요.':dawn?'동쪽 하늘에 해가 떠올라요.':dusk?'서쪽 하늘로 해가 져요.':m===720?'말이 맡은 오시에 한낮이 찾아와요.':m<720?'한낮이 다가오며 해가 높아져요.':'오후가 되면 해가 조금씩 낮아져요.'
  }
  get('timeAction').textContent=note
  get('timeFact').innerHTML=!touched?
   '세종 때에는 글을 몰라도 때를 알 수 있게 해시계에 동물 그림을 새겼어요.':
   '<span>한 칸은 두 시간이에요.</span>열두 칸을 돌면 하루가 돼요.'
  const jump=isNight?720:Math.min(900,Math.max(m,540)),button=get('readShadow')
  button.dataset.to=jump/60
  button.textContent=m===jump?'이때 그림자 보기':jump===720?'한낮 그림자 보기':jump===540?'아침 9시 보기':'오후 3시 보기'
 }
 return {
  open(hour){
   if(!popup)setup()
   stop();seen=new Set()
   choose(Math.round(hour*60))
   popup.showModal();wheel.querySelector('[aria-pressed="true"]').focus({preventScroll:true})
  },
  get openNow(){return !!popup?.open}
 }
}
