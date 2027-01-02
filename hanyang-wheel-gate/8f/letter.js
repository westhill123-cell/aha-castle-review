import {chapters} from './journal.js'
import {sketch} from './postmarks.js'

// The only image source is this game's WebGL view. Keep it in memory only.
// This panel does not open the device camera, read files, or contact a server.
const cap=(v,a,b)=>Math.max(a,Math.min(v,b))
const stickerNames={maple:'단풍잎',salgu:'고양이 살구',yard:'병아리',river:'잎배',sun:'해시계',tale:'다솜이',cloth:'보자기',gam:'감 가게',people:'장터 이웃',jar:'그릇'}
function paintSticker(canvas,id,journal,pattern){
 const c=canvas.getContext('2d')
 const W=canvas.width
 c.save()
 c.translate(W/2,W/2);c.scale(W/206,W/206)
 c.lineWidth=2;c.fillStyle='#fff9e2';c.strokeStyle='#89521c'
 c.beginPath();c.arc(0,0,92,0,2*Math.PI);c.fill();c.stroke()
 c.beginPath();c.arc(0,0,84,0,2*Math.PI);c.strokeStyle='#cd903e';c.setLineDash([5,7]);c.stroke();c.setLineDash([])
 if(id==='maple'){
  c.rotate(-.42)
  const tree=new Path2D('M2 37L-14 47L-12 31L-51 35L-37 16L-72 -5L-42 -7L-52 -41L-13 -19L0 -69L13 -19L52 -41L42 -7L72 -5L37 16L51 35L12 31L14 47Z')
  const wash=c.createLinearGradient(-40,-59,40,58)
  wash.addColorStop(0,'#ffcd23');wash.addColorStop(.46,'#ed641a');wash.addColorStop(1,'#a62216')
  c.fillStyle=wash;c.fill(tree);c.lineWidth=3;c.strokeStyle='#ba3813';c.stroke(tree)
  c.stroke(new Path2D('M0 30Q3 56 -12 69'))
  c.strokeStyle='#ffe0a2'
  c.stroke(new Path2D('M0 26V-43M0 12L36 -25M0 22L45 1M0 12L-36 -25M0 22L-45 1'))
 }else{
  c.scale(id==='yard'?.86:1,id==='yard'?.86:1)
  sketch(c,id,journal.record,pattern)
 }
 c.restore()
}
export function postcard(journal){
 const box=document.createElement('dialog')
 box.id='letter';box.setAttribute('aria-labelledby','letterTitle')
 box.innerHTML='<div class="envelope"><div class="letterSheet"><canvas id="keepsake" aria-label="직접 고른 한양 풍경. 그림 위를 누르면 도장이 찍혀요."></canvas></div>'+
  '<section class="stationery"><header><h2 id="letterTitle">나의 한양 엽서</h2><button aria-label="엽서 닫기" id="closeLetter">×</button></header>'+
  '<div id="stampCase" aria-label="엽서 도장"></div><p id="stampNote" role="status"></p>'+
  '<div class="letterActions"><button id="retake">다시 찍기</button><button id="takeBack">되돌리기</button><button id="saveLetter">그림 저장</button></div></section></div>'
 document.body.append(box)
 const $=id=>box.querySelector('#'+id)
 const canvas=$('keepsake'),c=canvas.getContext('2d'),tools=$('stampCase'),note=$('stampNote')
 let base=null,icons=[],chosen='maple',list=[],history=[],drag,busy=false
 function paint(){
  if(!base)return
  c.drawImage(base,0,0)
  for(const item of list){
   const image=icons.find(m=>m.id===item.id)?.image
   if(!image)continue
   c.save();c.translate(item.x,item.y);c.rotate(item.angle)
   c.shadowOffsetY=6;c.shadowBlur=8;c.shadowColor='#54260953'
   c.drawImage(image,-item.s/2,-item.s/2,item.s,item.s)
   c.restore()
  }
  $('takeBack').disabled=history.length===0
 }
 function choose(id){
  chosen=id
  for(const btn of tools.children)btn.setAttribute('aria-pressed',String(id===btn.dataset.sticker))
  note.textContent=stickerNames[id]+' 도장을 찍을 곳을 눌러요.'
 }
 function snapshot(photo,type,pattern){
  const W=photo.width,H=photo.height,pad=Math.round(W*.039),foot=Math.round(W*.138)
  canvas.width=W+2*pad;canvas.height=H+foot+pad
  base=document.createElement('canvas');base.width=canvas.width;base.height=canvas.height
  const a=base.getContext('2d')
  const wash=a.createLinearGradient(0,0,base.width,base.height)
  wash.addColorStop(0,'#fff9e6');wash.addColorStop(.6,'#fff4d5');wash.addColorStop(1,'#f6daa6')
  a.fillStyle=wash;a.fillRect(0,0,base.width,base.height)
  a.drawImage(photo,pad,pad,W,H)
  a.strokeStyle='#8f6137';a.lineWidth=W*.0016;a.strokeRect(pad,pad,W,H)
  a.save()
  a.translate(pad,pad+H);a.scale(W/1000,W/1000)
  a.strokeStyle='#ce9a4e';a.lineWidth=2.4
  a.beginPath();a.moveTo(270,66);a.lineTo(490,66);a.moveTo(710,66);a.lineTo(915,66);a.stroke()
  a.textBaseline='middle';a.fillStyle='#1a4744'
  a.font='850 55px Pilot, "Malgun Gothic", sans-serif';a.fillText('한양 산책',0,68)
  a.font='710 38px Pilot, "Malgun Gothic", sans-serif';a.textAlign='center'
  a.fillStyle='#814829';a.fillText(type==='picnic'?'소풍상':'장터 풍경',600,66)
  a.translate(964,67);a.rotate(.09);a.fillStyle='#ad321f';a.fillRect(-31,-42,62,84)
  a.strokeStyle='#ffdf9f';a.strokeRect(-26,-37,52,74);a.font='850 32px Pilot, "Malgun Gothic", sans-serif';a.fillStyle='#fff4d5'
  a.fillText('한',0,-16);a.fillText('양',0,16);a.restore()
  icons=[];list=[];history=[];drag=null
  tools.replaceChildren()
  const pool=[...new Set(['maple',...(journal.record.salgu?['salgu']:[]),...chapters(journal.record),'yard','river','sun'])]
  for(const id of pool){
   const image=document.createElement('canvas')
   image.width=image.height=320
   paintSticker(image,id,journal,pattern)
   icons.push({image,id})
   const b=document.createElement('button')
   b.dataset.sticker=id;b.setAttribute('aria-label',stickerNames[id]+' 도장')
   b.append(image);b.onclick=()=>choose(id);tools.append(b)
  }
  choose('maple');paint()
  box.dataset.shape=W/H>1.21?'wide':'tall'
  box.showModal()
 }
 function pos(e){
  const b=canvas.getBoundingClientRect()
  return [(e.clientX-b.left)*canvas.width/b.width,(e.clientY-b.top)*canvas.height/b.height]
 }
 function update(e){
  if(!drag||drag.pid!==e.pointerId)return
  const [x,y]=pos(e),o=drag.item,r=o.s*.463
  o.x=cap(x-drag.dx,r,canvas.width-r)
  o.y=cap(y-drag.dy,r,canvas.height-canvas.width*.115-r)
  paint()
 }
 function settle(e){
  if(!drag||e.pointerId!==drag.pid)return
  drag=null;note.textContent='찍은 도장은 손가락으로 옮길 수 있어요.'
 }
 canvas.onpointerdown=e=>{
  if(e.button!==0||drag)return
  const [x,y]=pos(e),s=Math.min(canvas.width,canvas.height)*.229
  const near=list.findLast(item=>Math.hypot(item.x-x,item.y-y)<item.s*.465)
  if(!near&&list.length>=12){note.textContent='도장이 가득해요. 되돌리기를 눌러 보세요.';return}
  canvas.setPointerCapture(e.pointerId)
  history.push(list.map(v=>({...v})))
  if(history.length>48)history.shift()
  const item=near||{id:chosen,x,y,angle:.148*Math.sin(list.length*2.68-.7),s}
  if(near)list.splice(list.indexOf(near),1)
  list.push(item);drag={item,pid:e.pointerId,dx:x-item.x,dy:y-item.y}
  update(e)
 }
 canvas.onpointermove=update
 canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=settle
 $('takeBack').onclick=()=>{
  if(!history.length)return
  drag=null;list=history.pop();paint();note.textContent='한 번 되돌렸어요.'
 }
 $('closeLetter').onclick=$('retake').onclick=()=>box.close()
 $('saveLetter').onclick=()=>{
  if(busy)return
  busy=true
  canvas.toBlob(blob=>{
   busy=false
   if(!blob){note.textContent='저장할 수 없어요. 한 번 더 눌러 보세요.';return}
   const url=URL.createObjectURL(blob)
   const a=document.createElement('a')
   a.href=url;a.download='한양_산책_엽서.png'
   box.append(a);a.click();a.remove()
   note.textContent='다운로드한 그림에서 엽서를 찾아보세요.'
   setTimeout(()=>URL.revokeObjectURL(url),12000)
  },'image/png')
 }
 box.addEventListener('close',()=>{
  drag=null;base=null;list=[];history=[];icons=[];tools.replaceChildren()
  canvas.width=canvas.height=1
 })
 return {snapshot,get open(){return box.open}}
}
