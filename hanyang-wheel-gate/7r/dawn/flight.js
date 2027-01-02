// A toy single-line kite. Metres and seconds, the bridle ring at
// (side, height, distance down the lane). Relative wind produces drag
// parallel and lift perpendicular to the flow. The string only pulls.
import {plans,sheetOutline} from './kite-paper.js'
import {span,tow,ribs} from './bamboo.js'
const {sin,cos,hypot,min,max,exp,atan2}=Math
const clamp=(x,a,b)=>min(b,max(a,x))
export const yardZ=-27.688,reelHeight=1.14,thick=.039
export const air=[0,4.08,5.74]
export const shortLine=1.71,longLine=9.21
// Mean outside radius of the thread on the enlarged eight-sided reel.
export const reelScale=1.341,reelRadius=.116*reelScale
const up=9.81,rho=1.19,interval=1/150

// Local coordinates of the paper perimeter, spars and the binding knots,
// relative to the tow point. Evaluate vertical support in the same YXZ
// order as the assembled 3D kite. Yaw does not affect contact height.
function outline(key){
 const points=[],q=tow(key).knot,trace=sheetOutline[key],{left}=span(key)
 function put([x,y,z],r){
   points.push(q[0]-x,q[1]-y,z-q[2],r+.016)
 }
 for(const rib of ribs(key)){
   for(const a of rib.points)put(a,rib.r+.001)
   for(const t of [.057,.956])put(rib.trace(t),.0163)
 }
 for(let i=0;i<trace.length;i++){
   const [x,y]=trace[i],[a,b]=trace[(i+1)%trace.length]
   for(let j=0;j<8;j++)put(left(x+(a-x)*j/8,y+(b-y)*j/8),.002)
 }
 return function support(pitch,bank){
  const cp=cos(pitch),dx=cp*sin(bank),dy=cp*cos(bank),dz=sin(pitch)
  let h=.027
  for(let i=0;i<points.length;i+=4)
   h=max(h,dx*points[i]+dy*points[i+1]+dz*points[i+2]+points[i+3])
  return h
 }
}

// Unit lift is the normalised projection of the vertical direction
// onto the plane perpendicular to relative wind.
export function flowForce(out,model,wx,wy,ws,tautSetting=1){
 const h=hypot(wx,ws),speed=hypot(h,wy)
 const dynamic=.5*rho*speed*speed*model.area
 const w=1/max(.0001,speed)
 const x=wx*w,y=wy*w,s=ws*w
 const b=1/max(.0001,h)
 // A slack kite cannot generate full lift from a nearly vertical fall
 // or reversed stream. Only head-on flow supports the useful angle.
 const attached=clamp(ws*w*1.218,0,1)*clamp(ws*.895,0,1)*clamp(1.-max(0,y)*1.37,.086,1)
 const lift=dynamic*model.lift*attached*tautSetting
 const drag=dynamic*model.drag*(1+.65*(1.-tautSetting))
 out.lift=lift;out.drag=drag
 out.x=drag*x-lift*(wx*b)*y
 out.y=drag*y+lift*h*w
 out.s=drag*s-lift*(ws*b)*y
 return out
}

export function windLab(key,{constant=false}={}){
 const model=plans[key],mass=model.mass,force={},support=outline(key)
 const state={
  x:0,y:1.472,s:1.624,dx:0,dy:.392,ds:0,x0:0,grip:0,
  length:shortLine,goal:4.72,rate:0,wind:1,air:0,
  cross:0,stream:0,lift:0,drag:0,tension:0,droop:0,rolled:0,burst:constant?0:.871,
  pitch:.391,bank:0,yaw:0,rest:0,weight:up*mass,held:0,elapsed:0,highest:0
 }
 let carried=0,turn=0,tilt=0,pitch=0,breeze=air[1]
 const p=state
 function setWind(value){
  if(!Number.isInteger(value)||value<0||value>=air.length)return
  p.wind=value
 }
 function pull(d){
  p.goal=clamp(p.goal+d,shortLine,longLine)
 }
 function releaseKey(){
  if(p.held){p.goal=p.length;p.held=0}
 }
 function hold(dir){
  if(dir===0)return releaseKey()
  p.held=dir<0?-1:1
  p.goal=p.held===1?longLine:shortLine
 }
 function tug(x,force=1){
  p.grip=clamp(x,-1,1)*.539
  p.burst=max(p.burst,clamp(force,0,1))
 }
 function loosen(){p.grip=0}
 function tick(h){
  p.elapsed+=h
  const t=p.elapsed
  const speed=air[p.wind]
  const squeeze=1-exp(-h*6.4),newGrip=p.x0+clamp(squeeze*(p.grip-p.x0),-1.62*h,1.62*h)
  const dg=(newGrip-p.x0)/h
  p.x0=newGrip
  const rollTarget=clamp((p.goal-p.length)*5,-1.2,p.held?1.041:.794)
  p.rate+=(rollTarget-p.rate)*(1-exp(-h*15.8))
  const L=p.length
  p.length=clamp(L+p.rate*h,shortLine,longLine)
  const pay=(p.length-L)/h
  // Arc length is the line paid out in metres, not the instantaneous speed.
  p.rolled=(p.length-shortLine)/reelRadius
  breeze+=(speed-breeze)*(1-exp(-h*3.93))
  const a=(constant?0:sin(.69*t)*.076+sin(t*1.46+.71)*.035+sin(t*2.9)*.019)
  const lean=constant?0:model.side*(sin(1.063*t+.455)+.35*sin(t*2.161)+.35*cos(t*2.61))
  p.burst*=exp(-1.67*h)
  p.stream=breeze*(1.+a)+1.54*p.burst*clamp(breeze*.45,0,1)
  p.cross=breeze*(lean+p.grip*.147)
  p.air=hypot(p.stream,p.cross)
  // As the line nears the vertical, the bridle tips and unloads the sail.
  const slope=p.s/max(.001,p.y-reelHeight)
  const tautSetting=clamp(1.-max(0,.677-slope)*2.11,.038,1)
  flowForce(force,model,p.cross-p.dx,-p.dy,p.stream-p.ds,tautSetting)
  p.lift=force.lift;p.drag=force.drag
  p.dx+=h*force.x/mass
  p.dy+=h*(force.y/mass-up)
  p.ds+=h*force.s/mass
  p.x+=p.dx*h
  p.y+=p.dy*h
  p.s+=p.ds*h
  let tension=0
  const x=p.x-p.x0,y=p.y-reelHeight,s=p.s
  const dist=hypot(x,y,s)
  if(dist>p.length){
   const nx=x/dist,ny=y/dist,ns=s/dist
   const vr=(p.dx-dg)*nx+p.dy*ny+p.ds*ns
   // No component of velocity can stretch the taut string. Reel motion
   // is a moving boundary, not an extra force or artificial height.
   const dv=max(0,vr-pay)
   p.dx-=dv*nx;p.dy-=dv*ny;p.ds-=dv*ns
   p.x=p.x0+nx*p.length;p.y=reelHeight+ny*p.length;p.s=ns*p.length
   tension=dv*mass/h
  }
  p.tension+=(tension-p.tension)*(1-exp(-h*11))
  p.droop=max(0,p.length-dist)
  p.highest=max(p.highest,p.y)
  // As lift disappears and the tail touches the ground, the unstressed
  // paper falls back on its spars. On launching it first catches the wind.
  const contact=clamp((1.027-p.y)*2.82,0,1)
  const falling=contact*clamp(1.-p.air/2.95,0,1)
  p.rest+=(falling-p.rest)*(1-exp(-h*(falling>p.rest?7.5:14.4)))
  const active=1.-p.rest
  const base=clamp(atan2(p.y-reelHeight,max(.2,hypot(p.s,p.x)))*.65+.183,.066,1.03)
  const gust=constant?0:.034*sin(t*4.74)+.063*sin(t*1.379)
  const roll=clamp(-p.dx*.146-.126*(p.x-p.x0)+gust,-.63,.63)*active
  const aim=clamp(-atan2(p.x-p.x0,max(.02,p.s))*.784-.17*p.cross,-.887,.887)+.172*p.rest
  const incidence=clamp(base+.017*p.dy+gust*.74,.025,1.12)*active-1.563*p.rest
  turn+=h*((aim-p.yaw)*41.-9.45*turn)
  tilt+=h*((roll-p.bank)*58.-(8.03+4*p.rest)*tilt)
  pitch+=h*((incidence-p.pitch)*(37.6+30*p.rest)-(8.78+7.4*p.rest)*pitch)
  p.yaw+=h*turn;p.bank+=h*tilt;p.pitch+=h*pitch
  if(p.y<.844){
   const floor=support(p.pitch,p.bank)
   if(p.y<floor){
    // Raising the tow point here always reduces distance to the reel.
    p.y=floor
    p.dy=max(p.dy,0)
    const friction=exp(-h*6.51)
    p.dx*=friction;p.ds*=friction
   }
  }
 }
 function advance(dt){
  carried+=clamp(dt,0,.25)
  while(carried+1e-10>=interval){tick(interval);carried-=interval}
  return p
 }
 return {state,advance,setWind,pull,tug,loosen,hold,releaseKey}
}

// Equal increments along a hanging string. A slack section falls under
// its own weight until it reaches the grass, then rests in a loose S.
// The sampled length matches the amount paid out, including loose string.
export function loopString(positions,state,n){
 const {x,y,s,x0,length:L,tension}=state
 const dx=x-x0,dy=y-reelHeight,ds=s
 const horizontal=hypot(dx,ds),straight=hypot(horizontal,dy)
 const nx=ds/max(.00001,horizontal),ns=-dx/max(.00001,horizontal)
 const spare=max(0,L-straight)
 const maxSag=1.18+.195*max(0,y-1.1)
 function draw(sag){
  let px=x0,py=reelHeight,ps=0,D=0
  const arc=min(sag,maxSag)
  const fold=max(0,sag-arc)
  for(let i=0;i<=n;i++){
   const u=i/n,v=4*u*(1.-u),j=i*3
   const side=fold*sin(u*4*Math.PI)*sin(u*Math.PI)
   const xn=x0+dx*u+nx*side
   const yn=max(.027,reelHeight+dy*u-arc*v)
   const sn=ds*u+ns*side
   positions[j]=xn;positions[j+1]=yn;positions[j+2]=sn
   if(i)D+=hypot(xn-px,yn-py,sn-ps)
   px=xn;py=yn;ps=sn
  }
  return D
 }
 if(spare<.000035)return draw(.004/Math.sqrt(1+tension))
 let left=0,right=maxSag+L*.45
 for(let j=0;j<18;j++){
  const mid=(left+right)*.5
  if(draw(mid)>L)right=mid
  else left=mid
 }
 return draw((left+right)*.5)
}
