import {playWidth as innerWidth,playHeight as innerHeight} from './dawn/viewport.js'
import {impressions,foldInfo,caption} from './weave.js'
import {galleryLimit} from './journal.js'
import * as T from './lib/three.module.js'
const {sin,cos,PI,min,max}=Math
const tau=2*PI
const types=['매화','나비','토끼','잎','오리']
export const dyes=['#d3384e','#fead20','#108a86','#4358ab','#884996','#fff3cf']
const tint=['다홍','노랑','청록','쪽빛','보라','하양']
const grounds=['#ffe8b9','#204676','#b43a52','#13695f']
const title=['미색','쪽빛','다홍','초록']
const base=()=>({ground:0,marks:[]})
function mark(c,id,col){
 const ink=dyes[col],inner=col===5||col===1?'#ab453a':'#fff2b4'
 const ellipse=(x,y,rx,ry,rot,color)=>{
  c.fillStyle=color;c.beginPath();c.ellipse(x,y,rx,ry,rot,0,tau);c.fill()
 }
 c.save()
 if(id===0){
  for(let k=0;k<5;k++){
   c.rotate(tau/5);ellipse(0,-20,15,19,0,ink)
   ellipse(0,-12,6,10,0,inner)
  }
  ellipse(0,0,9,9,0,'#faad24')
  for(let k=0;k<5;k++)ellipse(5*sin(k*tau/5),5*cos(k*tau/5),1.6,1.6,0,'#924334')
 }else if(id===1){
  for(const side of [-1,1]){
   c.save();c.scale(side,1)
   ellipse(20,-14,14,25,.79,ink)
   ellipse(16,13,14,18,-.67,ink)
   ellipse(20,-15,6,13,.87,inner)
   ellipse(17,14,6,6,0,inner)
   c.strokeStyle='#663535';c.lineWidth=2.5;c.beginPath();c.moveTo(0,-11);c.quadraticCurveTo(0,-30,12,-31);c.stroke()
   ellipse(12,-31,3,3,0,'#663535');c.restore()
  }
  ellipse(0,0,5,19,0,'#5c3141')
  ellipse(0,-12,4,4,0,'#ffc744')
 }else if(id===2){
  const fur=col===5?'#b95950':'#fff5d5'
  for(let i of [-1,1]){
   ellipse(i*11,-16,8,23,i*.24,ink)
   ellipse(i*11,-16,3.6,14,i*.24,inner)
  }
  ellipse(0,10,30,23,0,ink);ellipse(0,12,22,16,0,fur)
  for(let i of [-1,1]){
   ellipse(i*10,10,2.8,3.5,0,'#4c2924')
   ellipse(i*15,16,4,2.5,0,'#ff8476')
  }
  ellipse(0,16,3,2,0,'#56242a')
 }else if(id===3){
  for(let k=0;k<4;k++){
   c.rotate(PI/2);c.beginPath();c.moveTo(0,0)
   c.quadraticCurveTo(-24,-18,0,-40);c.quadraticCurveTo(24,-18,0,0);c.fillStyle=ink;c.fill()
   c.fillStyle=inner;c.beginPath();c.moveTo(-2,0);c.lineTo(0,-32);c.lineTo(2,0);c.fill()
  }
  ellipse(0,0,6,6,0,'#ffbc44')
 }else{
  // A profile makes the reflection visible, even without reading a word.
  const gold=col===1?'#dc5b23':'#ff922e'
  ellipse(0,12,32,21,-.04,ink)
  ellipse(-21,8,21,9,.55,ink)
  ellipse(13,-9,20,20,.2,ink)
  ellipse(9,-25,5,11,-.74,ink)
  ellipse(3,-24,4,9,-.88,ink)
  ellipse(-9,12,17,10,-.12,inner)
  ellipse(-15,10,11,3,.22,ink)
  ellipse(13,-5,4,2.7,.1,'#ff977c')
  ellipse(30,-6,10,4,-.1,gold)
  ellipse(20,-13,3.6,4,0,'#44252c')
  ellipse(21,-14,1.4,1.4,0,'#fffbee')
 }
 c.restore()
}
function tile(c,m){
 for(const {x,y,sx,sy,shape,dye} of impressions(m)){
  c.save();c.translate(x,y);c.scale(sx,sy)
  c.shadowColor='#67222547';c.shadowBlur=2;c.shadowOffsetY=1
  mark(c,shape,dye)
  c.restore()
 }
}
function canvas(size){
 const im=document.createElement('canvas');im.width=im.height=size;return im
}
export function fabricPreview(state){
 const swatch=canvas(512);design(swatch,state);return swatch
}
function design(cv,state,lines=false){
 const c=cv.getContext('2d')
 c.save();c.fillStyle=grounds[state.ground];c.fillRect(0,0,512,512)
 for(let i=0;i<4;i++){
  c.save();c.translate(256,256);c.rotate(i*PI/2);c.translate(-256,-256)
  for(let j=0;j<12;j++){
   c.fillStyle=['#c64148','#ffa634','#177874','#343f75','#eb805d','#8f3864'][j%6]
   c.fillRect(j*43,0,44,23)
   c.fillStyle='#ffdaa2';c.beginPath();c.moveTo(j*43+22,3);c.lineTo(j*43+29,11);c.lineTo(j*43+22,19);c.lineTo(j*43+15,11);c.fill()
  }
  c.restore()
 }
 c.strokeStyle=state.ground?'#edb962':'#ac6238'
 c.lineWidth=2;c.strokeRect(27,27,458,458)
 c.setLineDash([5,4]);c.lineWidth=1.5;c.strokeRect(33,33,446,446)
 c.setLineDash([]);c.globalAlpha=.1
 for(let y=53;y<474;y+=40)for(let x=55;x<478;x+=40){
  c.beginPath();c.arc(x,y,15,0,tau);c.arc(x+12,y,6,0,tau);c.stroke()
 }
 c.globalAlpha=1
 // The basting threads and centre crossing are only on the worktable.
 if(lines){
  c.save();c.lineWidth=3;c.strokeStyle=state.ground?'#fff2ad9b':'#8f441c76';c.setLineDash([6,6])
  c.beginPath();c.moveTo(256,35);c.lineTo(256,477)
  if(lines===4){c.moveTo(35,256);c.lineTo(477,256)}
  c.stroke()
  c.restore()
 }
 for(const m of state.marks)tile(c,m)
 for(let i=0;i<512;i+=2){
  c.fillStyle=i%4?'#fff6da16':'#54261d10';c.fillRect(i,0,1,512);c.fillRect(0,i,512,1)
 }
 c.restore()
}
function flag(scene,cv,size){
 const g=new T.Group(),s=size,tex=new T.CanvasTexture(cv)
 tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
 const geo=new T.PlaneGeometry(s,s,38,38)
 const material=new T.MeshStandardMaterial({map:tex,roughness:.85,side:T.DoubleSide,emissive:0x210d04,emissiveIntensity:.22})
 const silk=new T.Mesh(geo,material);g.add(silk)
 silk.castShadow=true
 const stick=(x,y,r,len,hue,horiz=false)=>{
  const o=new T.Mesh(new T.CylinderGeometry(r*s,r*s,len*s,24),new T.MeshStandardMaterial({color:hue,metalness:hue===0xfed87b?.35:0,roughness:.48}))
  if(horiz)o.rotation.z=PI*.5
  o.position.set(x*s,y*s,.006*s);g.add(o);o.castShadow=true;return o
 }
 const pegs=[]
 for(const k of [-1,1]){
  pegs.push(stick(.448*k,.513,.019,.079,0xd64132))
  stick(.57*k,.555,.036,.059,0xfed87b,true)
  const span=size<1?.386:.124
  stick(.45*k,.551+span/2,.005,span,0xb08c51)
  const mount=new T.Mesh(new T.CylinderGeometry(.008,.009,size<1?.53:.96,9),new T.MeshStandardMaterial({color:0x704021}))
  mount.rotation.x=PI/2;mount.position.set(.45*k*s,(.551+span)*s,-(size<1?.26:.47));g.add(mount)
  stick(.45*k,.6,.016,.056,0xf7b442)
 }
 stick(0,.555,.021,1.126,0x652512,true)
 const pos=geo.attributes.position,rest=pos.array.slice()
 const creasePin=stick(.022,.513,.019,.079,0xd64132)
 silk.frustumCulled=false
 scene.add(g);g.visible=false
 function wave(t,ripple=0,mx=0,my=0,fold=0,cross=0){
  const phi=cross*PI,lift2=sin(phi)
  const theta=fold*PI,centre=-.125*(1-cos(theta)),lift=.0048*(1-cos(theta))
  const flex=sin(theta)
  // One pin holds the centre seam, the other travels along the wooden bar.
  pegs[0].visible=fold<.035
  pegs[1].position.x=s*(centre+.448)
  creasePin.position.x=s*(centre+.032)
  creasePin.visible=fold>=.035
  for(let i=0;i<pos.count;i++){
   const x=rest[i*3]/s,y=.5-rest[i*3+1]/s
   const d=Math.hypot(x-mx,.5-y-my)
   const z=.008*sin(x*17)+y*.019*sin(t*2.5+x*9+y*4)+y*.008*cos(x*23+t*1.93)-ripple*.034*Math.exp(-d*5)*cos(d*22)
   // Fold around the vertical thread. The free top and bottom corners lag
   // slightly. Both printed faces keep their original UV and edge lengths.
   const angle=theta+flex*(.165*(.5-y)-.085*cos((x+.5)*PI*1.7))
   const X=x<0?x*cos(angle):x
   const Z=x<0?-x*sin(angle)+lift*T.MathUtils.smoothstep(-x,0,.044):0
   // On the second fold the bottom edge swings towards the child, keeping
   // both layers separate at the seam. No scaling of a printed face.
   const h=.5-y
   const vertical=h<0?phi+lift2*.053*sin(x*PI*2):0
   const pz=Z+z*(1-fold)+.006*flex*cos(PI*x)*sin(PI*y)
   const y2=h*cos(vertical)+pz*sin(vertical)
   const z2=-h*sin(vertical)+pz*cos(vertical)+(h<0?.027*cross*T.MathUtils.smoothstep(-h,0,.042):0)
   const slack=(1-fold)*(.009+.014*y)*cos(PI*x)*(.44+.56*(1-y))
   pos.setXYZ(i,s*(X+centre),s*(y2-slack),s*z2)

  }
  pos.needsUpdate=true;geo.computeVertexNormals()
  geo.boundingSphere=null
 }
 return {g,silk,tex,wave}
}
// A local gallery. Picking an earlier piece never edits its stored marks in place.
function openTrunk(journal,use,mode){
 const list=journal.record.works||[]
 if(!list.length)return
 const box=document.createElement('dialog')
 box.className='clothChest'
 box.setAttribute('aria-labelledby','boxTitle')
 const carry=mode==='river'
 box.innerHTML='<form method="dialog"><button class="round" aria-label="보자기함 닫기">×</button></form><h2 id="boxTitle">내 보자기함</h2>'+
  '<p>'+(carry?'잎배에 달고 싶은 돛을 골라요.':'다시 꾸미고 싶은 보자기를 골라요.')+'</p><div class="pieces"></div><small></small>'
 document.body.append(box)
 box.dataset.few=String(Math.min(3,list.length))
 const selected=JSON.stringify(journal.record.pattern)
 box.querySelector('small').textContent=journal.local?'최근에 쓴 보자기 '+galleryLimit+'장까지 여기에 남아요.':'이 창을 열어 둔 동안만 기억해요.'
 for(let j=0;j<list.length;j++){
  const p=list[j],cv=canvas(512),b=document.createElement('button')
  b.type='button';b.dataset.art=j;b.className='savedArt'
  const active=selected===JSON.stringify(p)
  const last=types[p.marks.at(-1)[2]]
  const name=title[p.ground]+' 천 · '+last+' 무늬'
  b.setAttribute('aria-label',(j+1)+'번째 '+name+(active?' · 지금 쓰는 보자기':''))
  const flag=document.createElement('span')
  flag.textContent=active?'지금 쓰는 천':last+' 무늬'
  if(active)b.setAttribute('aria-current','true')
  design(cv,p);b.append(cv,flag)
  b.onclick=()=>{
   box.close();use(structuredClone(p))
  }
  box.querySelector('.pieces').append(b)
 }
 box.addEventListener('close',()=>box.remove(),{once:true})
 box.showModal()
}
export function makeCloth({scene,ui,notify,save,cue,journal,print,record,back,river}){
 const main=canvas(512),small=canvas(512),work=flag(scene,main,1.48),shop=flag(scene,small,.82)
 work.g.position.set(3.64,1.31,16);work.g.rotation.y=-PI/2
 shop.g.position.set(4.08,1.45,15.64);shop.g.rotation.y=-PI/2+.21
 const ray=new T.Raycaster()
 let prior=record?.marks?.length?structuredClone(record):null
 let state=journal.draft??(prior?structuredClone(prior):base())
 let kind=4,dye=0,symmetric=true,shake=0,ux=0,uy=0,last=null,camRef,drawing=false,finished=false
 let fold=0,foldTarget=0,stampGroup=false,past=[],future=[],explain=foldInfo([])
 const $=s=>ui.querySelector(s)
 function lastBrush(){
  const lastMade=state.marks.at(-1)
  if(lastMade){kind=lastMade[2];dye=lastMade[3];symmetric=lastMade[4]}
 }
 lastBrush()
 const thread=s=>{const e=$('.threadTip');if(e&&e.textContent!==s)e.textContent=s}
 const idle=()=>state.marks.length?'다른 무늬도 골라 찍어 보세요.':'도장을 골라 천에 콕 찍어요.'
 const remember=()=>{
  past.push(structuredClone(state))
  if(past.length>88)past.shift()
  future=[]
 }
 function keepDrawing(){
  const different=JSON.stringify(state)!==JSON.stringify(prior||base())
  journal.pencil(different?state:null)
 }
 function controls(){
  if(!$('#undoMark'))return
  $('#undoMark').disabled=!past.length&&!state.marks.length
  $('#redoMark').disabled=!future.length
  $('#fresh').disabled=!state.marks.length&&!state.ground
  $('#finishPiece').disabled=!state.marks.length
  $('#openFabrics').disabled=!journal.record.works?.length
 }
 function paint(){
  design(main,state,finished?false:symmetric);work.tex.needsUpdate=true
  controls()
 }
 function undo(redo=false){
  drawing=false
  if(redo){
   if(!future.length)return
   past.push(structuredClone(state));state=future.pop()
  }else{
   if(!past.length&&!state.marks.length)return
   future.push(structuredClone(state))
   if(past.length)state=past.pop()
   else state.marks.pop()
  }
  keepDrawing();paint();palette()
  thread(redo?'다시 놓았어요.':state.marks.length?'방금 한 일을 되돌렸어요.':idle())
 }
 function exhibit(){
  if(!prior)return
  design(small,prior);shop.tex.needsUpdate=true;shop.g.visible=!work.g.visible
 }
 function fabrics(mode,apply){
  openTrunk(journal,p=>{
   if(mode==='river'){
    if(!journal.draft){state=structuredClone(p);lastBrush();past=[];future=[]}
    prior=p;save({pattern:p});exhibit();apply(small)
   }else{
    remember();state=p;lastBrush();keepDrawing();paint();palette()
    thread('더 꾸민 뒤 완성하면 새로 간직해요.')
   }
  },mode)
 }
 exhibit()
 const buttons=types.map((label,j)=>'<button data-shape="'+j+'" aria-label="'+label+'"><canvas width="80" height="80"></canvas><span>'+label+'</span></button>').join('')
 const modes=[false,true,4]
 const placements=['한 곳','양쪽','네 곳']
 const groups=placements.map((label,i)=>{
  const dots=i===0?[[10,10]]:i===1?[[5,10],[15,10]]:[[5,5],[15,5],[5,15],[15,15]]
  const pic='<svg viewBox="0 0 20 20" aria-hidden="true">'+dots.map(([x,y])=>'<circle cx="'+x+'" cy="'+y+'" r="3.7" fill="currentColor"/>').join('')+'</svg>'
  return '<button data-copies="'+i+'"'+(i===1?' id="mirror"':'')+'>'+pic+label+'</button>'
 }).join('')
 const undoSymbol='<svg viewBox="0 0 24 24" width="23" height="23" fill="none" aria-hidden="true"><path d="M8 4L3 9l5 5M4 9h10c8 0 8 11 1 11h-5" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.35"/></svg>'
 function palette(){
  for(const [k,num] of [['dye',dye],['shape',kind],['copies',modes.indexOf(symmetric)]])for(const e of ui.querySelectorAll('[data-'+k+']'))e.setAttribute('aria-pressed',Number(e.dataset[k])===num)
  $('#ground').style.setProperty('--cloth',grounds[state.ground])
  $('#ground').setAttribute('aria-label','천 색 바꾸기. 지금은 '+title[state.ground]+' 천')
  ui.querySelectorAll('[data-shape] canvas').forEach((cv,i)=>{
   const c=cv.getContext('2d');c.clearRect(0,0,80,80);c.save();c.translate(40,40);mark(c,i,dye);c.restore()
  })
 }
 function menu(){
  finished=false;fold=foldTarget=0;drawing=false
  ui.innerHTML='<p class="threadTip" role="status"></p><div class="loom"><div class="fabricRow">'+buttons+'<button id="ground">천 색</button></div>'+
  '<div class="dyeRow">'+dyes.map((d,i)=>'<button aria-label="'+tint[i]+' 무늬" data-dye="'+i+'" style="--dye:'+d+'"></button>').join('')+'</div>'+
  '<div class="copyRow" role="group" aria-label="찍는 자리">'+groups+'</div>'+
  '<div class="lastRow"><button id="undoMark" aria-label="되돌리기" title="되돌리기">'+undoSymbol+'</button><button id="redoMark" aria-label="다시 놓기" title="다시 놓기">'+undoSymbol+'</button><button id="fresh">새 천</button><button id="openFabrics">보자기함</button><button class="primary" id="finishPiece">완성</button></div></div>'
  thread(idle());palette();paint()
 }
 function finish(){
  if(!state.marks.length)return
  prior=structuredClone(state)
  save({pattern:prior});journal.pencil(null);exhibit();shop.g.visible=false
  finished=true;drawing=false;explain=foldInfo(state.marks)
  ui.innerHTML='<p class="threadTip" role="status"></p><div class="loom lastRow sewn"><button id="reprint">더 꾸미기</button><button id="foldIt" aria-pressed="false">반으로 접기</button><button id="hang">가게에 걸기</button><button id="clothBoat" class="primary">잎배에 달기</button></div>'
  if(new URLSearchParams(location.search).get('next')==='road')$('#hang').textContent='큰길에 걸기'
  paint();thread(explain.double?'두 번 접으면 무늬가 어떻게 보일까요?':'내 보자기예요! 반으로 접어 볼까요?')
 }
 function crease(){
  if(!finished)return
  const step=(explain.double?2:1)
  foldTarget=foldTarget<step?foldTarget+1:0
  $('#foldIt').setAttribute('aria-pressed',!!foldTarget)
  $('#foldIt').textContent=foldTarget===step?'펼치기':foldTarget?'한 번 더 접기':'반으로 접기'
  thread(foldTarget===2?'아래쪽을 위로 접어요.':foldTarget?'왼쪽을 오른쪽으로 접어요.':'다시 활짝 펼쳐 봐요.')
 }
 function afterFold(){
  if(fold===1){
   if(explain.paired)save({foldPair:1})
   thread(explain.allPaired?'양쪽 무늬가 딱 포개졌어요!':'반으로 접으니 두 겹이 됐어요.')
  }else if(fold===2){
   if(explain.quads)save({foldFour:1})
   thread(explain.allQuads?'네 곳의 무늬가 하나로 포개졌어요!':'두 번 접으니 네 겹이 됐어요.')
  }else thread('보자기를 펴니 무늬가 다시 보여요.')
 }
 ui.onclick=e=>{
  const b=e.target.closest('button');if(!b||b.disabled)return
  if(b.id==='reprint'){menu();return}
  if(b.id==='foldIt'){crease();cue?.('flap');return}
  if(b.id==='hang'){back('cloth');return}
  if(b.id==='clothBoat'){river();return}
  if(b.id==='finishPiece'){finish();return}
  if(b.id==='openFabrics'){fabrics('cloth');return}
  if('shape'in b.dataset){kind=+b.dataset.shape;thread(types[kind]+' 도장을 천에 콕 찍어요.')}
  if('dye'in b.dataset){dye=+b.dataset.dye;thread(tint[dye]+' 물감으로 찍어요.')}
  if('copies'in b.dataset){
   symmetric=modes[Number(b.dataset.copies)]
   thread(symmetric===4?'점선을 피해 찍고 두 번 접어 봐요.':symmetric?'한쪽에 찍으면 반대쪽에도 찍혀요.':'손가락으로 누른 곳에만 찍어요.')
   paint()
  }
  if(b.id==='ground'){
   remember();state.ground=(state.ground+1)%grounds.length;keepDrawing();paint()
   thread(title[state.ground]+' 천이에요.')
  }
  if(b.id==='fresh'){
   remember();state=base();keepDrawing();paint()
   thread('새 천이에요. 되돌리면 아까 천이 나와요.')
  }
  if(b.id==='undoMark'||b.id==='redoMark'){undo(b.id==='redoMark');return}
  palette()
 }
 function stamp(u,v,start){
  if(finished||!camRef)return
  ray.setFromCamera({x:u*2-1,y:1-v*2},camRef)
  const hit=ray.intersectObject(work.silk,false)[0]
  if(!hit){if(start)notify('가운데 천을 눌러 보세요.');last=null;return}
  const x=Math.round(max(73,min(439,hit.uv.x*512))),y=Math.round(max(73,min(439,(1-hit.uv.y)*512)))
  const dist=last?Math.hypot(x-last[0],y-last[1]):0
  if(!start&&last&&dist<78)return
  if(state.marks.length>=80){if(start)notify('무늬가 가득해요. 새 천도 꺼내 볼까요?');return}
  if(!stampGroup){remember();stampGroup=true}
  const from=last,n=start||!from?1:max(1,Math.floor(dist/78))
  for(let i=1;i<=n&&state.marks.length<80;i++){
   const at=j=>Math.round(from[j]+((j===0?x:y)-from[j])*i/n)
   last=[n===1?x:at(0),n===1?y:at(1),kind,dye,symmetric];state.marks.push(last)
  }
  print?.();cue?.('ink',u)
  ux=x/512-.5;uy=.5-y/512;shake=1
  paint();keepDrawing()
  thread(caption(last))
 }
 function enter(){menu();shop.g.visible=false;work.g.visible=true;shake=0;work.silk.geometry.boundingSphere=null}
 function exit(){work.g.visible=false;shop.g.visible=!!prior;drawing=false;camRef?.clearViewOffset();camRef=null;ui.innerHTML=''}
 function tick(dt,t,cam,reduced){
  camRef=cam
  const bounds=ui.getBoundingClientRect()
  const across=innerHeight<=570&&innerWidth/innerHeight>=1.3
  const xCenter=across?bounds.left/2:innerWidth/2
  const yTop=68,limit=across?innerHeight-9:bounds.top-10
  const h=Math.max(93,limit-yTop)
  const desired=min(h*.89,across?xCenter*1.56:innerWidth*.786)
  if(foldTarget!==fold){
   fold=reduced?foldTarget:fold+max(-dt/1.11,min(dt/1.11,foldTarget-fold))
   if(Math.abs(fold-foldTarget)<.00001)fold=foldTarget
   if(fold===foldTarget)afterFold()
  }
  const smooth=x=>x*x*(3-2*x)
  const curve=smooth(min(1,fold)),cross=smooth(max(0,fold-1))
  const d=1.48*innerHeight/(2*Math.tan(44*PI/360)*desired)+.8*sin(PI*curve)+.765*sin(PI*cross)
  const halfField=innerWidth*.5*1.48/desired
  cam.userData.loom={space:!across&&halfField>1.88,offset:min(1.72,halfField-.48)}
  cam.position.set(3.64-d,1.31,16)
  cam.fov=44;cam.lookAt(3.64,1.31,16)
  cam.setViewOffset(innerWidth,innerHeight,innerWidth/2-xCenter,innerHeight/2-(yTop+h/2+desired*.035),innerWidth,innerHeight)
  cam.updateProjectionMatrix();cam.updateMatrixWorld()
  shake*=Math.exp(-dt*6)
  work.wave(reduced?0:t,reduced?0:shake,ux,uy,curve,cross)
 }
 return {enter,exit,tick,fabrics,tap(u,v){
   if(finished&&camRef){
    ray.setFromCamera({x:u*2-1,y:1-v*2},camRef)
    work.silk.geometry.computeBoundingSphere()
    if(ray.intersectObject(work.silk,false).length)crease()
    return
   }
   last=null;stampGroup=false;drawing=true;stamp(u,v,true)
  },move(u,v){if(drawing)stamp(u,v,false)},up(){drawing=false},
  pick(cast){
   if(!shop.g.visible)return 0
   shop.silk.geometry.computeBoundingSphere()
   return cast.intersectObject(shop.silk,false)[0]?.distance||0
  },
  ambient(t){if(shop.g.visible)shop.wave(t)},pattern(){return prior?small:null},
  get reading(){return finished?'fold':symmetric===4?'four':symmetric?'mirror':'one'},
  hint:()=>{
   if(finished)return fold===2?'네 겹을 다시 펴 봐요. 한 번 찍은 자리가 어디 어디에 보이나요?':'보자기는 물건을 싸는 천이에요. 여기서는 잎배의 돛으로 쓸 수도 있어요.'
   if(symmetric===4)return '네 곳을 고르면 위아래, 양옆에 같은 무늬가 찍혀요. 점선에서 떨어진 곳에 콕 찍어 봐요.'
   if(symmetric&&kind===4)return '왼쪽에 오리를 찍어 볼까요? 이번에는 오른쪽에 찍어 봐요. 두 오리가 어디를 보나요?'
   return symmetric?'점선 옆을 한 번 눌러요. 반으로 접으면 두 무늬가 만나게 돼요.':'한 곳을 고르면 손이 닿는 곳에만 무늬가 찍혀요. 옆으로 쓱 밀어 보세요.'
  }}
}
