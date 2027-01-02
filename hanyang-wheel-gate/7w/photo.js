import {picnic} from './picnic.js'
import {postcard} from './letter.js'

const cap=(n,l,h)=>Math.max(l,Math.min(h,n))
const {sin,cos,tan,PI}=Math
const shutter='<svg aria-hidden="true" viewBox="0 0 36 36"><circle cx="18" cy="18" r="16" fill="none" stroke="currentColor" stroke-width="2.1"/><circle cx="18" cy="18" r="12" fill="currentColor"/></svg>'
export function makePhoto(api){
 const {walk,THREE:T,ui,journal,scene,notify,save}=api
 const rect=document.getElementById('photoFrame')
 ui.innerHTML='<div class="cue" id="finderNote"></div><div id="shoot">'+
  '<button data-lens-card="street">풍경</button><button data-lens-card="picnic">소풍상</button><button id="shotZoom" aria-label="가까이 보기">1×</button>'+
  '<button id="shutter">'+shutter+'찍기</button></div>'
 const $=s=>ui.querySelector(s)
 let camRef,sceneKind,pattern,display,table,frame,hand,queued=false,zoom=1,dirty=true
 let a,p,elev,turn=0,target=new T.Vector3()
 const state=()=>journal.record
 function layout(){
  ui.dataset.look=sceneKind
  for(const b of ui.querySelectorAll('[data-lens-card]'))b.setAttribute('aria-pressed',String(b.dataset.lensCard===sceneKind))
  const zoomButton=$('#shotZoom')
  zoomButton.textContent=zoom>1?'1.5×':'1×'
  zoomButton.setAttribute('aria-label',zoom===1?'가까이 보기':'원래 크기')
  const any=pattern||state().pot||state().dried
  $('#finderNote').textContent=sceneKind==='street'?'화면을 밀어 풍경을 골라요':
   state().dried?'그릇과 감을 하나씩 눌러 보세요.':any?'화면을 밀어 상을 둘러봐요. 그릇을 누르면 돌아요.':'장터에서 만든 물건도 이 상에 놓여요.'
  dirty=true
 }
 function lens(id){
  hand=null;sceneKind=id;zoom=1
  if(id==='picnic'){
   table??=picnic(api)
   table.show(pattern);turn=-.105;elev=.306
  }else{
   if(table)table.stage.visible=false
   a=walk.pos.yaw;p=walk.pos.pitch
  }
  layout()
 }
 ui.onclick=e=>{
  const b=e.target.closest('button')
  if(!b||queued)return
  if(b.dataset.lensCard)lens(b.dataset.lensCard)
  if(b.id==='shotZoom'){zoom=zoom>1?1:1.5;layout()}
  if(b.id==='shutter'){hand=null;queued=true}
 }
 function enter(opts){
  pattern=opts.pattern;queued=false;rect.hidden=false
  lens('street')
 }
 function exit(){
  if(table)table.stage.visible=false
  hand=camRef=null;queued=false;rect.hidden=true
 }
 function tap(x,y){hand={x,y,area:0}}
 function move(x,y){
  if(!hand)return
  const u=(x-hand.x)*innerWidth,v=(y-hand.y)*innerHeight
  hand.x=x;hand.y=y;hand.area+=Math.hypot(u,v)
  if(hand.area<3)return
  if(sceneKind==='street'){
   a-=u*.0046/zoom;p=cap(p+v*.0035/zoom,-1.12,.75)
  }else{
   turn=cap(turn-u*.0052,-1.16,1.16);elev=cap(elev+v*.004,.16,.992)
  }
  dirty=true
 }
 function up(cancelled){
  if(!cancelled&&hand?.area<8&&camRef){
   if(sceneKind==='picnic')table.click(hand.x,hand.y,camRef)
   else if(walk.greet(hand.x,hand.y,7.6,camRef)&&!state().met?.includes(walk.greeted))save({meet:walk.greeted})
  }
  hand=null
 }
 function resize(cam){
  const w=innerWidth,h=innerHeight
  const panel=ui.getBoundingClientRect(),narrow=h<=520&&w/h>1.26
  const header=document.getElementById('exit').getBoundingClientRect()
  const top=Math.max(header.bottom+8,narrow?59:86),end=narrow?h-9:panel.top-11
  const availW=(narrow?panel.left:w)-Math.min(39,w*.07),availH=Math.max(136,end-top)
  const ratio=cap(availW/availH,.84,1.57)
  const width=Math.floor(Math.min(availW,availH*ratio))
  const height=Math.floor(width/ratio)
  const cx=(narrow?panel.left:w)/2,cy=(top+end)*.5,x=cx-width*.5,y=cy-height*.5
  frame={x,y,width,height,cx,cy,w,h}
  Object.assign(rect.style,{left:x+'px',top:y+'px',width:width+'px',height:height+'px'})
  cam.userData.looking=sceneKind==='street'
  cam.userData.picnic=sceneKind==='picnic'
  let focal
  if(sceneKind==='street'){
   cam.position.copy(walk.cam.position);cam.rotation.set(p,-a,0,'YXZ')
   focal=Math.max(width/1.66,height/1.27)
  }else{
   const d=1.74
   const base=table.center
   target.set(base.x,base.y+.207,base.z)
   cam.position.set(target.x+d*sin(turn)*cos(elev),target.y+d*sin(elev),target.z+d*cos(turn)*cos(elev))
   cam.lookAt(target)
   focal=d*Math.min(width/1.55,height/1.25)
  }
  cam.fov=Math.atan(h/(2*focal*zoom))*360/PI
  cam.setViewOffset(w,h,w/2-cx,h/2-cy,w,h)
  cam.updateProjectionMatrix();cam.updateMatrixWorld()
  dirty=false
 }
 function tick(dt,t,cam,reduced){
  camRef=cam
  if(dirty||frame?.w!==innerWidth||frame?.h!==innerHeight)resize(cam)
  if(sceneKind==='picnic')table.update(dt,t,reduced)
 }
 // Re-render exactly the framed projection. The offscreen target has its own
 // pixel density so the card stays sharp on a small screen, even at 1x DPR.
 function take(renderer,cam){
  const {width,height,w,h,x,y}=frame
  const img=document.createElement('canvas'),f=1312/Math.max(width,height)
  const iw=img.width=Math.round(width*f),ih=img.height=Math.round(height*f)
  const c=img.getContext('2d',{alpha:false})
  let rt=null
  const old=renderer.getRenderTarget()
  try{
   const eye=cam.clone()
   eye.setViewOffset(w,h,(w-width)/2,(h-height)/2,width,height)
   rt=new T.WebGLRenderTarget(iw,ih,{depthBuffer:true,samples:Math.min(4,renderer.capabilities.maxSamples)})
   rt.texture.colorSpace=T.SRGBColorSpace
   renderer.setRenderTarget(rt)
   renderer.render(scene,eye)
   const pixels=new Uint8Array(iw*ih*4)
   renderer.readRenderTargetPixels(rt,0,0,iw,ih,pixels)
   if(!pixels[3])throw new Error('No rendered pixels')
   const photo=c.createImageData(iw,ih)
   for(let j=0;j<ih;j++)photo.data.set(pixels.subarray(j*iw*4,(j+1)*iw*4),(ih-1-j)*iw*4)
   c.putImageData(photo,0,0)
  }catch{
   const el=renderer.domElement
   c.drawImage(el,el.width*x/w,el.height*y/h,el.width*width/w,el.height*height/h,0,0,iw,ih)
  }finally{
   renderer.setRenderTarget(old);rt?.dispose()
  }
  return img
 }
 function after(renderer,cam){
  if(!queued)return
  queued=false
  try{
   const pic=take(renderer,cam)
   display??=postcard(journal)
   display.snapshot(pic,sceneKind,pattern)
  }catch(err){
   console.error(err)
   notify('풍경을 담지 못했어요. 다시 찍어 보세요.')
  }
 }
 function hint(){
  if(sceneKind==='street')return '한양에서 보고 싶은 쪽으로 화면을 돌려 보세요. 사람을 누르면 인사해요. 찍기를 누르고 엽서에 도장을 찍어 봐요.'
  const items=[]
  if(pattern)items.push('보자기')
  if(state().pot)items.push('그릇')
  if(state().dried)items.push('곶감')
  if(!items.length)return '여기는 소풍상이에요. 지금은 빌려 온 물건을 놓았어요. 옷감집이나 그릇집에서 직접 만들어 올까요?'
  return '내가 만든 ' +items.join(', ')+'! 상에서 찾아볼까요? '+(state().dried?'접시를 누르면 생감과 곶감을 번갈아 볼 수 있어요.':'위아래로 쓸어 보세요. 상을 다른 쪽에서 볼 수 있어요.')
 }
 return {enter,exit,tick,tap,move,up,hint,after,get capturing(){return queued},get paused(){return !!display?.open}}
}
