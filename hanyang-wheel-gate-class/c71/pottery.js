import {playWidth as innerWidth,playHeight as innerHeight} from './dawn/viewport.js'
import {pieceOf,preset,forms,makeBody,ceramic,heightOf,radiusAt,sealNames,flower,widen,bound,wrap} from './wheel.js'
import {kiln} from './kiln.js'
import {workView,simpleStand} from './shops.js'
const {PI,sin,cos,min,max,abs}=Math,tau=2*PI
const shapes=[
 'M11 4H25Q21 9 27 12C40 22 29 31 24 32H12C6 30-4 22 9 12Q15 9 11 4Z',
 'M13 2H23C18 10 29 13 29 23Q29 31 22 34H14Q7 31 7 23C7 13 18 10 13 2Z',
 'M1 9H35Q34 26 24 29H12Q3 26 1 9Z'
]
const silhouettes=shapes.map(d=>'<svg viewBox="0 0 36 36" aria-hidden="true"><path fill="#ac522d" d="'+d+'"/><path fill="#df9356" d="M9 15Q4 20 10 25L13 22Q10 19 13 14Z"/><path d="M6 18H30M6 21H30" stroke="#fff0ab" stroke-width="1.6"/></svg>')
const action=s=>'<div class="action">'+s+'</div>'
const button=(key,msg,css='',extras='')=>'<button type="button" class="'+css+'" data-pot="'+key+'" '+extras+'>'+msg+'</button>'
const press=(a,b)=>'aria-pressed="'+(a===b)+'"'
const stages=['shape','stamp','wipe','kiln','ready']
const hints=[
 '흙을 올려 돌리는 판을 물레라고 해요. 그릇의 배를 안쪽으로 밀면 홀쭉해져요.',
 '기울어진 그릇에도 무늬가 꼭 붙어요. 돌려 본 뒤 뒷면에도 도장을 꾹 찍어 볼까요?',
 '묽은 흰 흙으로 덮었어요. 손으로 문지르면 튀어나온 곳은 닦이고, 도장이 눌린 곳엔 흰 흙이 남아요.',
 '가마는 그릇을 굽는 곳이에요. 그릇을 말리고 구운 뒤, 유약을 입혀 한 번 더 구워요.',
 '조선 시대에도 도장으로 국화와 나비 무늬를 찍은 그릇을 만들었어요. 이렇게 흰 흙으로 꾸민 그릇을 분청사기라고 해요.'
]
export function makePot({scene,THREE:T,ui,save,cue,journal,back,notify}){
 const x=4.023,z=11.64,base=.79
 let work=pieceOf(journal.record.pot)||preset(0),mode=journal.record.pot?4:0,kind=0
 let camRef,stand,paint,body,table,display,view
 let grab,ink=false,spin=0,angle=0,stampAge=3,seal,phase=0,time=0,settle=0,study=false
 let dirty=false,rubbed=false,reduced=false,open=false,printSeen=false,ringCaption='',chamber
 const ray=new T.Raycaster()
 function setup(){
  if(table)return
  table=simpleStand(T,scene,x,z);stand=table.stand
  chamber=kiln(T,stand)
  paint=ceramic(T);body=makeBody(T,paint.glaze,paint.inner)
  // Limit the kiln shot to its own stage. Large parts of the horizon otherwise
  // pass between the pot and the arched hearth on narrow screens.
  stand.traverse(m=>m.layers.enable(4));body.group.traverse(m=>m.layers.enable(4))
  scene.traverse(m=>{if(m.isLight)m.layers.enable(4)})
  body.group.name='손으로 빚은 분청사기'
  // A short stamp comes forward and retracts along the surface normal.
  seal=new T.Group();body.group.add(seal);seal.visible=false
  for(const [a,b,h,y,col] of [[.041,.048,.086,.044,0x8c3c24],[.05,.05,.015,.093,0xf1a338],[.036,.027,.078,.131,0xa0522c],[.042,.043,.028,.179,0x77321f]]){
   const k=new T.Mesh(new T.CylinderGeometry(a,b,h,32),new T.MeshStandardMaterial({color:col}));seal.add(k);k.position.y=y
  }
  display=new T.Group();display.position.set(4.409,.794,12.239);scene.add(display)
  for(const [w,h,d,dy,col] of [[.584,.053,.58,-.03,0x98502b],[.596,.012,.588,-.002,0xfbc170],[.575,.011,.565,.008,0x205e60]]){
   const plank=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshStandardMaterial({color:col}))
   plank.position.y=dy;plank.castShadow=plank.receiveShadow=true;display.add(plank)
  }
 }
 function select(p,where){
  body.reshape(p)
  paint.draw(p,where)
 }
 function setShop(){
  const old=pieceOf(journal.record.pot)
  if(!table&&!old)return
  setup();stand.visible=false;display.visible=!!old
  chamber(null);paint.warm.value=paint.coating.value=0
  seal.visible=false;paint.glaze.emissive.setHex(0)
  if(!old)return
  select(old,'glaze');display.add(body.group)
  body.group.position.set(0,.015,0);body.group.scale.setScalar(.83);body.group.rotation.y=-1.57
 }
 setShop()
 function shape(){
  body.reshape(work)
  table.shadow.scale.setScalar((work.r[0]*.001+.011)/.29)
 }
 function layout(){
  ui.dataset.step=stages[mode]
  if(mode===3&&study)ui.dataset.observe=['dry','hot','glaze','again'][phase]
  else delete ui.dataset.observe
  const undo=button('undo','하나 빼기','',ink?'':'disabled')
  let cue='',tools=''
  if(mode===0){
   cue='흙을 <b>옆으로</b> 밀어 모양을 바꿔요.'
   tools=action(forms.map(({name},i)=>button('form'+i,silhouettes[i]+name,'',press(work.form,i))).join(''))+
    action(button('stamp','도장 찍으러 가기','next'))
  }else if(mode===1){
   cue=ringCaption|| (ink?'다 찍었으면 <b>흰 흙</b>으로 무늬를 채워요.':'도장을 고르고 <b>그릇에 콕!</b> 찍어 봐요.')
   tools=action(sealNames.map((name,i)=>button('seal'+i,'<canvas width="72" height="72" aria-hidden="true"></canvas>'+name,'',press(kind,i))).join(''))+
    action(button('turn','돌리기')+button('circle','한 줄 빙 둘러 찍기','edit')+undo)+
    action(button('redo','다시 빚기')+button('coat','흰 흙 바르기','next',ink?'':'disabled'))
  }else if(mode===2){
   cue=printSeen?'<b>쏙 들어간 곳</b>에 흰 흙이 남았어요!':rubbed?'도장 찍은 곳을 찾아 <b>쓱쓱</b> 닦아 봐요.':'무늬가 사라졌어요! <b>손으로 쓱쓱</b> 닦아 봐요.'
   tools=action(button('turn','돌리기')+button('clear',rubbed?'마저 닦기':'한 번에 닦기','edit'))
  }else if(mode===3){
   cue=['그늘에서 그릇을 말려요.','<b>가마</b>에서 그릇을 구워요.','꺼낸 그릇에 <b>유약</b>을 입혀요.','가마에 넣고 <b>한 번 더</b> 구워요.'][phase]+'<span>'+(study?'궁금한 단계를 눌러 보세요.':'시간을 빨리 돌려 보고 있어요.')+'</span>'
   tools='<div class="process" aria-label="굽는 과정">'+['말려요','구워요','유약을 발라요','다시 구워요'].map((s,i)=>button('step'+i,s,phase===i?'now':'','aria-pressed="'+(phase===i)+'"')).join('')+'</div>'+action(button('slow',study?'이어서 굽기':'멈춰서 살펴보기','next'))
   if(ui.querySelector('[data-pot=slow]')&&ui.dataset.paused===String(study)){
    ui.querySelector('.cue').innerHTML=cue
    ui.querySelectorAll('.process button').forEach((b,i)=>{
     b.classList.toggle('now',phase===i)
     b.setAttribute('aria-pressed',String(phase===i))
    })
    return
   }
   ui.dataset.paused=String(study)
  }else{
   cue='내가 빚은 <b>분청사기</b>예요.<span>옆으로 밀어 다른 쪽도 살펴봐요.</span>'
   tools=action(button('turn','돌리기')+button('again','새로 빚기')+button('show','가게에 놓기','next'))
  }
  ui.innerHTML='<div class="cue" role="status">'+cue+'</div><div class="bench">'+tools+'</div>'
  if(mode===1){
   ui.querySelectorAll('canvas').forEach((cv,i)=>{
    const c=cv.getContext('2d');c.translate(36,36)
    flower(c,i,'#b25030','#693725')
   })
  }
 }
 function shown(){
  ui.dataset.step='reveal'
  ui.innerHTML='<div class="cue" role="status">도장 자리에 <b>흰 무늬</b>가 남았어요.</div><div class="bench">'+
   action(button('turn','돌리기')+button('againCoat','다시 닦아 보기')+button('fire','가마에 보내기','next'))+'</div>'
 }
 function pressed(m,last){
  if(!m)return
  const a=(m[0]/1024-.5)*tau,v=1-m[1]/512,r=radiusAt(work.r,v)
  const y=v*heightOf(work),slope=(radiusAt(work.r,v+.01)-radiusAt(work.r,v-.01))/(heightOf(work)*.02)
  seal.position.set(sin(a)*r,y,cos(a)*r)
  const normal=new T.Vector3(sin(a),-slope,cos(a)).normalize()
  seal.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),normal)
  stampAge=0;seal.visible=!reduced;cue?.('ink')
  if(last)seal.translateY(.004)
 }
 function markPoint(u,v,k){
  const m=[Math.round(wrap(u)*1024)%1024,Math.round(bound((1-v)*512,60,453)),k]
  if(work.marks.length>=64){notify('도장을 더 찍으려면 하나 빼기를 눌러요.');return}
  work.marks.push(m)
  return m
 }
 function pressedRow(){
  spin=0;settle=angle
  const a=.5-angle/tau,h=.51,ring=bound(Math.round(radiusAt(work.r,h)*tau/.163),5,12)
  if(work.marks.length+ring>64){notify('한 줄 더 찍을 자리가 없어요.');return}
  let m
  for(let j=0;j<ring;j++)m=markPoint(a+(j+1)/ring,h,kind)
  ringCaption='<b>'+sealNames[kind]+' 무늬를 '+ring+'번</b> 찍어 한 바퀴를 채웠어요.'
  pressed(m,true);ink=true;dirty=true;layout()
 }
 function coat(){
  mode=2;spin=0;rubbed=printSeen=cleaned=false;seal.visible=false;paint.coat()
  angle=settle=face();dirty=true;layout()
 }
 function face(){
  const mark=work.marks.at(-1)
  return mark?-(mark[0]/1024-.5)*tau:0
 }
 function finish(){
  mode=4;seal.visible=false;angle=settle=face();spin=reduced?0:.36
  paint.glaze.emissive.setHex(0)
  paint.draw(work,'glaze')
  save({pot:work});layout()
 }
 function reset(i=0){
  mode=0;work=preset(i);ink=false;angle=0;spin=0;seal.visible=false;ringCaption='';cleaned=false
  shape();dirty=true;layout()
 }
 function trigger(e){
  const el=e.target.closest('button')
  if(!el||el.disabled||!open)return
  if(mode===3){
   const key=el.dataset.pot
   if(/^step[0-3]$/.test(key)){study=true;phase=Number(key.slice(-1));time=phase*1.5+.75}
   else if(key==='slow'){study=!study;if(study)time=phase*1.5+.75}
   layout();return
  }
  const key=el.dataset.pot;grab=null;ringCaption=''
  if(key==='turn'){spin=0;settle=angle+PI*.44;if(reduced)angle=settle;return}
  if(key.startsWith('form')){reset(Number(key.at(-1)));return}
  if(key.startsWith('seal')){kind=Number(key.at(-1));layout();return}
  if(key==='stamp'){mode=1;spin=settle=angle=0;layout();return}
  if(key==='circle'){pressedRow();return}
  if(key==='undo'){work.marks.pop();ink=!!work.marks.length;seal.visible=false;dirty=true;layout();return}
  if(key==='redo'){cleaned=false;mode=0;work.marks.length=0;ink=false;seal.visible=false;dirty=true;layout();return}
  if(key==='coat'||key==='againCoat'){coat();return}
  if(key==='clear'){paint.clear();rubbed=true;dirty=true;cleaned=true;shown();return}
  if(key==='fire'){study=false;mode=3;phase=0;time=0;spin=0;layout();return}
  if(key==='again'){reset();return}
  if(key==='show'){back('jar');notify('그릇집 앞에 내 분청사기를 놓았어요.')}
 }
 ui.addEventListener('click',trigger)
 function find(x,y){
  if(!camRef)return
  body.surface.updateWorldMatrix(true,false)
  ray.setFromCamera({x:x*2-1,y:1-y*2},camRef)
  return ray.intersectObject(body.surface,false)[0]?.uv
 }
 function erase(uv){
  if(!uv||ui.dataset.step==='reveal')return
  const x=uv.x*1024,y=(1-uv.y)*512
  const changed=!rubbed
  rubbed=true
  if(!printSeen&&work.marks.some(([a,b])=>Math.hypot(min(abs(x-a),1024-abs(x-a)),(y-b)*.53)<45)){
   printSeen=true;layout()
  }else if(changed)layout()
  if(grab?.prev){
   const [a,b]=grab.prev,dx=x-a,dy=y-b
   const count=Math.ceil(Math.hypot(dx,dy)/24)
   if(count<11)for(let i=1;i<count;i++)paint.rub(a+dx*i/count,b+dy*i/count)
  }
  paint.rub(x,y);cue?.('rub');dirty=true;if(grab)grab.prev=[x,y]
 }
 function tap(u,v){
  if(mode===3||!view)return
  const uv=find(u,v)
  settle=angle;spin=0
  const y=(view.mid-v*innerHeight)/(view.pixels*heightOf(work))+.55
  const side=u*innerWidth>=view.cx?1:-1
  grab={x:u,y:v,start:work.r.slice(),angle,vv:uv?uv.y:bound(y,.05,.96),side,uv,dist:0}
  if(mode===2)erase(uv)
 }
 function move(u,v){
  if(!grab||mode===3)return
  const delta=(u-grab.x)*innerWidth
  grab.dist=max(grab.dist,Math.hypot(delta,(v-grab.y)*innerHeight))
  if(mode===0){
   if(grab.dist>3){work.r=widen(grab.start,grab.vv,delta*grab.side*940/view.pixels);shape()}
  }else if(mode===2&&ui.dataset.step!=='reveal')erase(find(u,v))
  else if(grab.dist>8){
   seal.visible=false
   angle=grab.angle+delta/max(89,view.pixels*.255)
   settle=angle
  }
 }
 function up(){
  if(!grab)return
  if(grab.dist<10){
   if(mode===1){
    if(grab.uv){
     const m=markPoint(grab.uv.x,grab.uv.y,kind)
     if(m){pressed(m);dirty=true;if(!ink||ringCaption){ink=true;ringCaption='';layout()}}
    }else notify('흙으로 빚은 그릇에 찍어 봐요.')
   }else if(mode===0&&grab.uv){
    const r=radiusAt(work.r,grab.vv)
    work.r=widen(grab.start,grab.vv,r>.248?-28:28);shape()
   }else if(mode===4)settle=angle+.93
  }
  grab=null
 }
 function enter(){
  setup();open=true;display.visible=false;stand.visible=true
  stand.position.x=x;chamber(null)
  stand.add(body.group);body.group.position.set(0,base,0);body.group.scale.setScalar(1)
  body.group.rotation.y=0;seal.visible=false
  spin=settle=angle=0;grab=null;view=null
  if(mode===4)angle=settle=face()
  ink=!!work.marks.length
  shape();layout()
  if(mode===2&&cleaned)shown()
  dirty=true
 }
 let cleaned=false
 function exit(){
  cleaned=ui.dataset.step==='reveal'
  if(mode===3){mode=2;study=false;cleaned=true;delete ui.dataset.observe}
  open=false;ui.innerHTML='';grab=null;camRef=null;view=null
  setShop()
 }
 function tick(dt,t,cam,calm){
  camRef=cam;reduced=calm
  const h=heightOf(work)
  if(mode===3){
   if(!study)time+=dt
   const next=min(3,Math.floor(time/1.5));if(next!==phase){phase=next;layout()}
   const ratio=(time%1.5)/1.5
   const glow=phase===1||phase===3?.47+.53*sin(PI*ratio):0
   if(glow>0)chamber(glow,time,calm)
   paint.warm.value=glow;paint.coating.value=phase===2?min(1,ratio*1.46):phase===3?1-ratio:0
   paint.glaze.emissive.setRGB(glow*.28,glow*.037,glow*.002)
   if(!calm&&!study)angle+=dt*1.39
   if(time>=6){finish();dirty=false}
  }else if(mode===0){
   if(!calm&&!grab){angle+=dt*2.2;table.disc.rotation.y=angle}
  }else if(!grab){
   if(abs(settle-angle)>.001){angle=calm?settle:angle+(settle-angle)*(1-Math.exp(-dt*11))}
   else if(!calm){angle+=dt*spin;settle=angle;spin*=Math.exp(-dt*.86)}
  }
  const heating=mode===3&&(phase===1||phase===3)
  if(!heating){chamber(null);paint.warm.value=0;if(mode!==3)paint.coating.value=0}
  cam.userData.kilnLight=heating?paint.warm.value*(calm?.26:1):0
  cam.layers.set(heating?4:0)
  stand.position.x=x
  table.disc.visible=!heating
  view=workView(cam,ui,'jar',stand.position.x,base+h*.47,z,max(.8,h+.304),.844,-1,heating?.135:.344)
  // Object coordinates start with the seam at the back. Local +Z faces the child.
  body.group.rotation.y=angle-PI/2
  if(seal.visible){
   stampAge+=dt
   if(stampAge>.29||calm)seal.visible=false
   else if(stampAge>.14)seal.translateY(dt*.71)
  }
  if(dirty){paint.draw(work,mode===4?'glaze':mode===2?'cream':'earth');dirty=false}
 }
 function pick(cast){
  return display?.visible?cast.intersectObject(body.group,true).find(h=>h.object.visible&&h.object.parent.visible)?.distance||0:0
 }
 function tableware(){
  if(!display?.visible)return null
  const sample=new T.Group()
  // Share only the baked surface and the inner lip, without moving the shop model.
  for(const m of body.group.children)if(m.isMesh)sample.add(m.clone())
  return sample
 }
 return {enter,exit,tick,tap,move,up,pick,tableware,hint:()=>hints[mode]}
}
