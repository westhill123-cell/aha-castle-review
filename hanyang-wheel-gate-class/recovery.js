// Stand-alone fallback. It can still offer the recordings when the 3D
// modules or the graphics context could not be opened.
;(()=>{
 const panel=document.getElementById('load')
 const canvas=document.querySelector('#world,#view')
 const line=panel.lastElementChild,spin=panel.querySelector('.loader')
 const note=spin.nextElementSibling
 const original=[note.textContent,line.textContent]
 let started=false,lost=false,tools,failed=false
 function notice(top,body,wait=false){
  note.textContent=top;line.textContent=body
  spin.hidden=!wait
  panel.hidden=false;panel.dataset.recovery=''
  if(!tools){
   tools=document.createElement('div')
   tools.className='recoveryLinks'
   tools.innerHTML='<a href="http://127.0.0.1:55105/check/#scenes/first">사진으로 보기</a><button type="button">다시 열기</button>'
   const route=new URLSearchParams(location.search)
   if(route.has('feast')||route.get('meal')==='done')tools.querySelector('a').href='/banquet/index.html#proof'
   tools.querySelector('button').onclick=()=>location.reload()
   panel.append(tools)
  }
  tools.hidden=false
 }
 const watchdog=setTimeout(()=>{
  if(!started&&!lost&&!failed)notice(original[0],'거리를 준비하는 데 시간이 조금 더 걸려요.',true)
 },12800)
 function failure(){
  failed=true
  clearTimeout(watchdog)
  notice('잠깐만요','3D 화면을 열지 못했어요. 사진으로 먼저 둘러볼까요?')
 }
 function ready(){
  started=true;clearTimeout(watchdog)
  if(lost||failed)return
  if(tools)tools.hidden=true
  spin.hidden=false;note.textContent=original[0];line.textContent=original[1]
  delete panel.dataset.recovery;panel.hidden=true
 }
 function pause(){
  if(failed||!started)return
  lost=true
  document.documentElement.dataset.screenLost=''
  notice('풍경을 다시 불러와요','잠시 기다리면 하던 곳에서 이어져요. 오래 걸리면 사진을 볼 수 있어요.',true)
 }
 canvas.addEventListener('webglcontextlost',e=>{
  e.preventDefault();pause()
 })
 canvas.addEventListener('webglcontextrestored',()=>{
  if(!lost)return
  requestAnimationFrame(()=>{
   lost=false;delete document.documentElement.dataset.screenLost
   window.dispatchEvent(new Event('resize'))
   ready()
  })
 })
 // Failure of a module fetch need not reach the application catch block.
 window.addEventListener('error',e=>{
  if(!started&&e.target?.matches?.('script[type="module"]'))failure()
 },true)
 window.hanyangScreen=Object.freeze({ready,failure,get lost(){return lost}})
})()
