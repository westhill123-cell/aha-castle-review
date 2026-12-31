// 잎 고르기·돛 달기 확장. play.js의 extras 목록에 끼워 쓴다.
// 잎마다 크기·모양·접힘이 다르고, 돛은 작게·보통·크게 고른다.
// 같은 바람과 물살에서 빠르기와 흔들림이 달라진다. 점수나 시간은 남기지 않는다.
// 물살(streamSpeed)은 그대로라서 돛을 내리면 어느 잎이든 물살만큼 간다.
//
// 연결부 약속(짐 싣기 확장도 같은 이름을 쓴다):
//  colours(list)        잎 색 목록에 더하기          → 목록
//  build(ctx)           반사 등록 전에 물체 만들기
//  display(copy)        시장 전시용 배를 기본 모양으로 되돌리기
//  pick(n)              잎을 골랐을 때
//  enter()/reset()      처음 들어올 때 / 다시 시작할 때
//  controls(html,state) 띄우기 줄 위에 더할 단추 줄 → html
//  leafButtons(html)    잎 단추 바꾸기              → html
//  bind(ui,ctx)         단추에 손가락 연결
//  push(v)              돛 힘                        → 값
//  fast(v)              '돛 다 올림' 빠르기 기준      → 값
//  sway(v)              좌우 흔들림                  → 값
//  rock(v)              앞뒤·옆 기울어짐             → 값
//  launch(item)         띄울 때 저장할 것            → item
//  guidance(text,state,ctx) / hint(text,state)       → 글
//  rig(o)               자동 시험이 읽을 지금 고른 것 → 객체
import {streamSpeed} from './drift.js'
export const leafKinds=[
 // 0번은 원래 잎배와 똑같은 값이다. 원래 시험과 저장을 그대로 지키려고 기준으로 둔다.
 {id:'wide',name:'넓은 잎',colour:['초록','#46a535','#d6ed72'],length:1,width:1,scale:1,fold:0,drag:1,wobble:1,steady:1,
  ride:'넓은 잎이 물 위에 편안히 떠 가요.'},
 {id:'long',name:'긴 잎',colour:['주홍','#d74622','#ffa43e'],length:1.24,width:.68,scale:1,fold:0,drag:.8,wobble:1.6,steady:.85,
  ride:'긴 잎은 물을 가르며 쌩 나가요. 그런데 흔들흔들!'},
 {id:'small',name:'작은 잎',colour:['노랑','#eba119','#fff075'],length:1,width:1,scale:.78,fold:0,drag:.9,wobble:1.3,steady:.6,
  ride:'작은 잎은 가벼워서 잘 흔들려요. 돛 크기를 바꾸면 어떨까요?'},
 {id:'folded',name:'접은 잎',colour:['갈색','#9b5a26','#e8b66c'],length:1,width:.9,scale:1,fold:.85,drag:1.12,wobble:.5,steady:1.5,
  ride:'가장자리를 접은 잎은 흔들림이 적어요.'}
]
export const sailSizes=[
 {id:'small',name:'작은 돛',size:.65},
 {id:'mid',name:'보통 돛',size:1},
 {id:'big',name:'큰 돛',size:1.35}
]
// 잎과 돛 값으로 움직임 값을 만든다. 시험에서 따로 불러 확인할 수 있게 밖으로 낸다.
export function motion(kind,sail){
 const k=leafKinds[kind]||leafKinds[0],s=(sailSizes[sail]||sailSizes[1]).size
 return {push:s/k.drag,rock:k.wobble*(.5+.5*s/k.steady),sway:k.wobble*(.7+.3*s)}
}
export function leafSail(){
 const pivot=[0,.047,-.172] // 갈대 돛대 밑동. 돛과 돛대를 여기서부터 키운다.
 let kind=0,sail=1,hulls=[],slots=null,wood=null,cloth=null,m=motion(0,1)
 const tried=new Set(),sailsByKind=new Map()
 function dress(){
  m=motion(kind,sail)
  hulls.forEach((h,i)=>h.visible=i===kind)
  const s=sailSizes[sail].size
  for(const o of [wood,cloth]){
   if(!o)continue
   o.scale.setScalar(s);o.position.set(pivot[0]*(1-s),pivot[1]*(1-s),pivot[2]*(1-s))
  }
 }
 const icon=(k,dark,light)=>{
  // 잎 모양이 단추에서도 보이게 그린다.
  const p={wide:'M5 34Q-2 6 36 4Q36 37 5 34',long:'M3 37Q8 14 37 3Q31 27 3 37',
   small:'M10 30Q5 12 30 9Q30 31 10 30',folded:'M5 34Q-2 6 36 4Q36 37 5 34'}[k.id]
  const fold=k.id==='folded'?'<path d="M5 34Q3 12 30 5" stroke="#5a2f0e" stroke-width="2.4" fill="none"/><path d="M8 35Q30 33 35 9" stroke="#5a2f0e" stroke-width="2.4" fill="none"/>':''
  return `<svg viewBox="0 0 40 40" aria-hidden="true"><path d="${p}" fill="${dark}" stroke="#46260745"/><path d="M4 36L33 6" stroke="${light}" stroke-width="2.2" fill="none"/>${fold}</svg>`
 }
 const sailIcon=n=>{
  const h=[9,14,19][n]
  return `<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M5 25h20l-4 4H9Z" fill="#aa5b28"/><path d="M11 ${24-h-2}v26" stroke="#384235" stroke-width="2"/><path d="M13 ${24-h}q${h*.55} ${h*.2} ${h*.62} ${h}h-${h*.62}Z" fill="#167769"/></svg>`
 }
 const style=`<style>
 #riverUI .leaf-sails{padding:4px 7px}
 #riverUI .leaf-sails .leaf-cap{font-size:14px;color:#46502f;padding:0 4px 0 6px;white-space:nowrap}
 @media(max-width:546px){#riverUI .leaf-sails .leaf-cap{display:none}}
 @media(max-height:437px) and (min-aspect-ratio:13/10){#riverUI .leaf-sails .leaf-cap{display:none}}
 </style>`
 return {
  colours(list){
   // 앞의 세 잎은 원래 색 그대로 두고, 네 번째(접은 잎) 색만 더한다.
   for(const k of leafKinds.slice(list.length))list.push(k.colour)
   return list
  },
  build({T,skiff,hull,wood:w,cloth:c,surface}){
   wood=w;cloth=c
   hulls=leafKinds.map((k,i)=>{
    if(i===0)return hull
    // play.js의 선체 식에 길이·너비·크기·접힘만 곱한다.
    const g=surface(44,16,(u,v)=>{
     const kk=v*2-1,f=Math.pow(Math.max(.002,Math.sin(Math.PI*u)),.79),e=Math.abs(kk)
     const x=(u-.5)*1.046*k.length
     const y=.005+.143*kk*kk*f+(.091+.072*u)*Math.pow(Math.abs(u*2-1),3)+.024*kk*f*Math.sin(u*2*Math.PI)+k.fold*.11*Math.pow(e,2.6)*f
     const z=kk*.294*f*(1+.026*Math.sin(36*u))*k.width*(1-.28*k.fold*e*e)
     return [x*k.scale,y*k.scale,z*k.scale]
    })
    const mesh=new T.Mesh(g,hull.material) // 같은 재질 → 색 바꾸기와 물 반사가 함께 따라간다
    mesh.castShadow=true;mesh.visible=false;skiff.add(mesh)
    return mesh
   })
   slots={hulls:hulls.map(h=>skiff.children.indexOf(h)),wood:skiff.children.indexOf(wood),cloth:skiff.children.indexOf(cloth)}
   dress()
  },
  display(copy){
   if(!slots)return
   slots.hulls.forEach((n,i)=>{if(copy.children[n])copy.children[n].visible=i===0})
   for(const n of [slots.wood,slots.cloth]){const o=copy.children[n];if(o){o.scale.setScalar(1);o.position.set(0,0,0)}}
  },
  pick(n){kind=Number.isInteger(n)&&leafKinds[n]?n:0;dress()},
  enter(){sail=1;tried.clear();sailsByKind.clear();dress()},
  reset(){dress()},
  controls(html,state){
   if(state!=='ready')return html
   const b=sailSizes.map((s,n)=>`<button type="button" data-sailsize="${n}" aria-label="${s.name}" aria-pressed="${n===sail}">${sailIcon(n)}<span class="leaf-text">${s.name.replace(' 돛','')}</span></button>`).join('')
   return html+style+`<div class="leaf-row leaf-sails"><span class="leaf-cap">돛</span>${b}</div>`
  },
  leafButtons(){
   return leafKinds.map((k,n)=>`<button data-color="${n}" type="button" aria-label="${k.name}" aria-pressed="${n===kind}">${icon(k,k.colour[1],k.colour[2])}<span class="leaf-text">${k.name}</span></button>`).join('')
  },
  bind(ui,{ripple}){
   ui.querySelectorAll('[data-sailsize]').forEach(btn=>btn.onclick=()=>{
    sail=Number(btn.dataset.sailsize);dress()
    ui.querySelectorAll('[data-sailsize]').forEach(o=>o.setAttribute('aria-pressed',String(Number(o.dataset.sailsize)===sail)))
    ripple?.()
   })
  },
  push(v){return v*m.push},
  fast(v){return streamSpeed+(v-streamSpeed)*m.push},
  sway(v){return v*m.sway},
  rock(v){return v*m.rock},
  launch(item){
   tried.add(kind)
   const sails=sailsByKind.get(kind)||new Set();sails.add(sail);sailsByKind.set(kind,sails)
   const out={...item}
   if(tried.size>1)out.leafTrial=1 // 다른 잎으로 다시 띄워 봄
   if(sails.size>1)out.sailTrial=1  // 같은 잎에 다른 돛을 달아 봄
   return out
  },
  guidance(text,state,{x}){
   if(state==='ready'&&text==='잎을 고르고 ‘띄우기’를 눌러요.')return '잎과 돛을 고르고 ‘띄우기’를 눌러요.'
   if(state==='ride'&&text==='가고 싶은 쪽의 물을 눌러요.'&&x>-7.8&&x<-4.4)return leafKinds[kind].ride
   return text
  },
  hint(text,state){
   if(state==='ready')return '잎 모양과 돛 크기를 골라 띄워 봐요. 하나만 바꿔서 다시 띄우면 무엇이 달라지는지 잘 보여요.'
   if(state==='finish')return text+' 다음엔 돛은 그대로 두고 잎만 바꿔 띄워 볼까요?'
   return text
  },
  rig(o){return {...o,leaf:leafKinds[kind].id,sail:sailSizes[sail].id,push:+m.push.toFixed(3),rock:+m.rock.toFixed(3)}}
 }
}
