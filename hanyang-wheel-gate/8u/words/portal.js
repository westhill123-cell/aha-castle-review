// Play from one page without leaving the walk or replacing a saved route.
export function openWords(level=1,back=()=>{}){
 if(document.getElementById('wordFrame'))return false
 const age=/^[0-3]$/.test(String(level))?Number(level):1
 const previous=document.activeElement
 const dialog=document.createElement('dialog'),frame=document.createElement('iframe')
 dialog.id='wordFrame'
 dialog.setAttribute('aria-label','1446년으로 시간 여행 · 제비와 그림 끝말잇기')
 dialog.style.cssText='position:fixed;inset:0;width:100%;height:100%;height:100dvh;max-height:none;max-width:none;margin:0;border:0;padding:0;border-radius:0;touch-action:manipulation;overflow:hidden;overscroll-behavior:none;background:#124841;color:#fffcf0;box-sizing:border-box'
 const wait=document.createElement('div'),msg=document.createElement('p'),leave=document.createElement('button')
 wait.style.cssText='position:absolute;inset:0;display:grid;place-content:center;gap:14px;text-align:center;font:600 18px/1.46 Pilot,sans-serif'
 msg.style.cssText='margin:0;padding:6px 14px'
 msg.setAttribute('role','status');msg.textContent='제비가 그림책을 가져와요.'
 leave.style.cssText='justify-self:center;font:inherit;min-height:48px;padding:6px 19px;border-radius:18px;border:1px solid #f2bf6c;background:#ffe3a2;color:#3a2810;cursor:pointer'
 leave.type='button';leave.textContent='돌아가기'
 wait.append(msg,leave)
 frame.title='제비와 그림 끝말잇기'
 frame.style.cssText='position:absolute;inset:0;width:100%;height:100%;display:block;margin:0;padding:0;border:0;visibility:hidden;touch-action:manipulation;background:#124841'
 let done=false,shown=false
 function finish(){
  if(done)return
  done=true
  clearTimeout(limit)
  window.removeEventListener('message',receive)
  window.removeEventListener('keydown',isolate,true)
  window.removeEventListener('pagehide',finish)
  frame.onload=null
  if(dialog.open)dialog.close()
  dialog.remove()
  if(previous?.isConnected)previous.focus({preventScroll:true,focusVisible:false})
  back()
 }
 function isolate(e){
  if(done)return
  e.stopImmediatePropagation()
  if(e.key==='Escape'){e.preventDefault();finish()}
 }
 function receive(e){
  if(e.origin!==location.origin||e.source!==frame.contentWindow||done)return
  if(e.data?.type==='hanyang-close-words')finish()
 }
 function trouble(){
  if(!shown&&!done)msg.textContent='그림책을 열지 못했어요. 돌아가서 다시 눌러 보세요.'
 }
 const limit=setTimeout(trouble,15000)
 frame.onload=()=>{
  if(done)return
  const body=frame.contentDocument?.body
  if(body?.dataset.ready!=='yes'){trouble();return}
  shown=true;clearTimeout(limit);wait.remove()
  frame.style.visibility='visible';frame.contentWindow.focus()
 }
 dialog.addEventListener('cancel',e=>{e.preventDefault();finish()})
 dialog.addEventListener('close',finish)
 window.addEventListener('message',receive)
 window.addEventListener('keydown',isolate,true)
 window.addEventListener('pagehide',finish)
 leave.onclick=finish
 frame.src='/words/?inside=1&level='+age
 dialog.append(wait,frame)
 document.body.append(dialog)
 dialog.showModal()
 return true
}
