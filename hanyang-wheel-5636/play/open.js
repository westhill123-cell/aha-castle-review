export function workshop(k,extra='',onMade=()=>{}){
 if(document.querySelector('#handsOn'))return
 const dialog=document.createElement('dialog')
 dialog.id='handsOn'
 dialog.style.cssText='position:fixed;inset:0;width:100vw;max-width:none;height:100dvh;max-height:none;border:0;padding:0;overflow:hidden;background:#133936;touch-action:auto;margin:0'
 const f=document.createElement('iframe')
 f.style.cssText='display:block;border:0;width:100%;height:100%;pointer-events:auto';f.title='손끝 공방'
 f.src='/play/work.html?do='+encodeURIComponent(k)+extra
 function receive(e){
  if(e.origin!==location.origin||e.source!==f.contentWindow)return
  if(e.data?.workshop==='back')dialog.close()
  if(e.data?.workshop==='made'&&e.data.k===k)onMade(e.data.v)
 }
 window.addEventListener('message',receive)
 dialog.onclose=()=>{window.removeEventListener('message',receive);dialog.remove()}
 dialog.append(f);document.body.append(dialog);dialog.showModal()
}