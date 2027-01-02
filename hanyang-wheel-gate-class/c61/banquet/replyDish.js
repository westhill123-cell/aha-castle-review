import {T,V,PI,sin,cos,min,max,group,slab,box,ball,cyl,ring,border,gather,material,plain,texture,svgCanvas,discard} from './craft.js'
import {surfaces,primeFinishes} from './surfaces.js'
import {half} from './rice.js'
import {drinkingCup} from './porcelain.js'
import {glass} from './ledger.js'
import {pendant} from './tokens.js'

// A miniature in the guests' letter. The actual cut surface faces inward.
// Rotating both rows by the same amount recovers the original stamp.
const handed=i=>i?1:-1
function matForPaper(img,i){
 const cv=svgCanvas(540,870,(c,w,h)=>{
  c.fillStyle='#fff2d2';c.fillRect(0,0,w,h)
  if(img)c.drawImage(img,56,0,1040,828,0,0,w,h)
  const t=i?'#94401e':'#1b5b50'
  c.strokeStyle=t;c.lineWidth=3
  for(const d of [16,24]){
   c.beginPath()
   c.moveTo(d+24,d);c.lineTo(w-d-24,d);c.arc(w-d,d,24,PI,PI/2,true)
   c.lineTo(w-d,h-d-24);c.arc(w-d,h-d,24,PI*1.5,PI,true)
   c.lineTo(d+24,h-d);c.arc(d,h-d,24,0,-PI/2,true)
   c.lineTo(d,d+24);c.arc(d,d,24,PI/2,0,true);c.closePath();c.stroke()
  }
  const u=i?w*.62:w*.38
  c.globalAlpha=.18;c.fillStyle=t
  for(const q of [157,164,172]){
    c.beginPath();c.arc(u,h*.5,q,0,PI*2)
    if(q===157)c.fill()
    else c.stroke()
  }
 })
 return material(texture(cv),.84)
}
function mounting(g,a,face,side){
 const flat=group(g)
 const halfWidth=1.825
 const body=halfWidth*side
 // Each slip has a central cut edge and a lacquered outside rail.
 slab(flat,a.walnut,body,-.11,0,3.65,.139,5.98,.099,.012)
 slab(flat,a.lacquer,body,-.041,0,3.646,.076,5.91,.086,.012)
 slab(flat,face,body,.013,0,3.606,.043,5.827,.076,.004)
 for(let k of [-1,1]){
  const y=.041
  box(flat,a.brass,side*1.82,y,k*2.897,3.53,.021,.034)
  for(let j of [0,1])ball(flat,a.rim,side*(j?3.47:.168),y,k*2.748,.049,.022,.049,10)
 }
 const wood=cyl(flat,a.lacquer,3.689*side,.065,0,.093,6.25,.093,20)
 wood.rotation.x=PI/2
 for(const sign of [1,-1]){
  for(const v of [2.74,2.83,2.96])cyl(flat,a.brass,3.689*side,.065,sign*v,.11,v===2.96?.15:.046,.11,20).rotation.x=PI/2
  ball(flat,a.walnut,3.689*side,.065,sign*3.134,.128,.128,.111,14)
 }
 gather(flat)
}
function waterGauge(node,a,side,fraction){
 const x=1.725*side,z=2.497,height=1.227
 const g=group(node)
 slab(g,a.ink,x,.062,z-height/2,.389,.055,height+.056,.111,.01)
 const body=material(0x51ced5,.47)
 slab(g,body,x,.104,z-height*fraction*.5,.271,.042,height*fraction,.07,.007)
 for(const t of glass){
  for(const k of [-1,1])box(g,a.navy,x+k*.31,.077,z-height*t,.165,.074,.053)
 }
 box(g,a.sparkle,x,.133,z-height*fraction,.261,.022,.035)
 gather(g)
}
function arrival(g,a,r,i,img){
 const guest=r.guests[i],s=handed(i)
 const frame=group(g,0,0,0,guest.name+'의 그림')
 const panel=matForPaper(img,i)
 mounting(frame,a,panel,s)
 // Each row has precisely the guest's three half-discs.
 for(let j=0;j<3;j++){
  const z=(j-1)*1.838
  a.shadow(frame,s*.377,.049,z+.036,1.721,2.31,.576)
  const o=half(frame,a,r.mark,guest.side,j,.86)
  o.rotation.y=(guest.side?-s:s)*PI*.5
  o.position.set(s*.009,.055,z)
 }
 const x=2.28*s
 const cup=drinkingCup(frame,a,x,.055,0,1.008,'free')
 a.shadow(frame,x+.048,.048,.115,2.72,2.02,.661)
 cup.set(guest.fill)
 if(guest.fill>0)waterGauge(frame,a,s,guest.fill)
 const tile=pendant(frame,a,Number(guest.high))
 tile.position.set(s*2.802,.136,1.881)
 tile.rotation.y=s*.065
 tile.scale.setScalar(.949)
 a.shadow(frame,s*2.8,.055,1.932,1.601,1.736,.661)
 return {frame,cup}
}
async function paper(){
 const i=new Image()
 i.src=new URL('patterns/folded.jpg',import.meta.url).href
 try{await i.decode();return i}catch{return null}
}
export async function tabletop(reply){
 const [img]=await Promise.all([paper(),primeFinishes()])
 const a=surfaces(reply.goods)
 const scene=new T.Scene(),desk=group(scene,0,0,0,'답장에 그려 온 잔칫상')
 const cam=new T.OrthographicCamera(-6,6,4,-4,.1,80)
 const key=new T.DirectionalLight(0xffead0,2.25)
 key.position.set(-3,7,4)
 const rim=new T.DirectionalLight(0xfff5df,.86);rim.position.set(4,4,-6)
 scene.add(key,rim,new T.HemisphereLight(0xfffbf0,0xfddcae,1.74))
 const dark=new T.Scene(),veil=new T.Mesh(new T.PlaneGeometry(100,100),plain(0x0b221e,{transparent:true,opacity:.69,depthWrite:false}))
 veil.frustumCulled=false;dark.add(veil)
 const mat=group(desk,0,-.359,0,'보따리에서 꺼낸 보자기')
 slab(mat,a.walnut,0,-.103,0,10.34,.207,6.854,.29,.037)
 slab(mat,a.linen,0,.038,0,10.19,.07,6.79,.26,.011)
 border(mat,a.thread,10,6.6,.19,.079,.022)
 border(mat,a.lacquer,10.124,6.72,.221,.08,.024)
 const papers=reply.guests.map((_,i)=>arrival(desk,a,reply,i,img))
 for(const part of papers)a.shadow(part.frame,(part===papers[0]?-1:1)*1.91,-.261,.12,6.4,9.93,.64)
 const dot=new V()
 let t=0
 function draw(render,view,amt,still,dt){
  const {w,h,cx,cy,width,height}=view
  const factor=min(width/10.68,height/7.17)
  if(factor<1)return
  const pitch=(57+17*amt)*PI/180
  cam.position.set(0,.21+24*sin(pitch),24*cos(pitch))
  cam.lookAt(0,.21,0)
  Object.assign(cam,{left:-cx/factor,right:(w-cx)/factor,top:cy/factor,bottom:(cy-h)/factor})
  cam.updateProjectionMatrix()
  cam.updateMatrixWorld()
  veil.position.copy(cam.position).multiplyScalar(-.21)
  veil.quaternion.copy(cam.quaternion)
  veil.scale.setScalar(max(1,w/factor*.04,h/factor*.04))
  if(!still)t+=dt
  for(let i=0;i<2;i++){
   const {frame,cup}=papers[i]
   frame.position.set(handed(i)*(.012+.936*(1-amt)),0,0)
   cup.set(reply.guests[i].fill,t)
  }
  const clear=render.autoClear
  try{
   render.autoClear=false;render.clearDepth()
   render.render(dark,cam);render.render(scene,cam)
  }finally{render.autoClear=clear}
  return papers.map(({frame},i)=>{
   dot.set(frame.position.x+handed(i)*2.245,.109,-1.958).project(cam)
   return {x:(dot.x+1)*.5*w,y:(1-dot.y)*.5*h,scale:factor}
  })
 }
 return {draw,release(){discard(scene);discard(dark)}}
}