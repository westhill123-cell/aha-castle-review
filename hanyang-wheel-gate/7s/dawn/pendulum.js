// The bell stays suspended from a chain. Angles about the vertical are
// measured in the plane through the lip. The tongue collides at either
// inside wall. All sound and drawings come from those same impacts.
const {sin,cos,min,max,abs,exp,asin}=Math
const clamp=(v,a,b)=>min(b,max(a,v))
export const dimensions={arm:.222,hammer:.039,inside:.116,fin:.518}
const {arm,hammer,inside}=dimensions
export const wall=asin((inside-hammer)/arm)
export function pendulum(){
 const state={handle:0,rate:0,shell:0,shellRate:0,hand:null,wind:0,clock:0,
  tip:0,tailRate:0,count:0,timbre:0,side:0,peak:0,rang:-2}
 const p=state
 const step=1/240
 let carry=0,force=0,gust=0,dir=1,latest=-.5
 function impact(side,speed){
  // Rebound and transfer energy to the heavy outside casting.
  p.shellRate+=side*.087*speed
  p.handle=side*wall
  p.rate=-side*.457*speed
  if(speed<.312||p.clock-latest<.164)return
  latest=p.rang=p.clock;p.count++
  p.timbre=clamp(.196+speed*.211,.219,1.)
  p.peak=p.timbre;p.side=side
 }
 function next(dt){
  p.clock+=dt
  force=max(0,force-dt)
  const v=force>0?min(1,force/.583)*(.907+.162*sin((gust-force)*12.71)):0
  p.wind=dir*v
  const delta=p.handle+p.shell
  const acc=-27.74*sin(delta)-1.219*p.rate
  // Pressing a fish through the wall does not allow the ball to cross
  // it. Remove the continuing push while held against the casting.
  const spring=p.hand==null?0:145.23*(p.hand-p.handle)-17*p.rate
  const blow=42.93*p.wind
  let torque=blow+spring+acc
  if(abs(p.handle)>=wall-.000151&&p.handle*torque>0&&abs(p.rate)<.08)torque=0
  p.rate=clamp(p.rate+dt*torque,-6.426,6.426)
  p.handle+=p.rate*dt
  if(abs(p.handle)>wall)impact(p.handle>0?1:-1,abs(p.rate))
  const wobble=.081*blow-.074*spring-28.7*sin(p.shell)-3.51*p.shellRate
  p.shellRate+=dt*wobble
  p.shell+=p.shellRate*dt
  // Fine movement of the loose eyelet below the clapper, with the
  // inertia of the metal plate pulling the other way on a reversal.
  p.tailRate+=dt*(-64.*sin(p.tip+delta*.49)-6.1*p.tailRate-3.72*p.rate+p.wind*9.41)
  p.tip=clamp(p.tip+dt*p.tailRate,-.61,.61)
  p.timbre=p.peak*exp(-3.65*(p.clock-p.rang))
 }
 function advance(dt){
  carry+=clamp(dt,0,.167)
  while(carry>=step-1e-10){next(step);carry-=step}
  return p
 }
 function breathe(side=dir*-1){
  p.hand=null;dir=side<0?-1:1;force=gust=.862
 }
 function swing(strength=1){
  p.hand=null;force=0
  dir=p.handle>.072?-1:p.handle<-.072?1:-dir
  p.rate=dir*clamp(strength*3.76,2.79,4.92)
 }
 function grasp(goal){
  p.hand=clamp(goal,-.62,.62)
  force=0
 }
 function letgo(){p.hand=null}
 function hush(){
  p.hand=null;p.handle=p.rate=p.shell=p.shellRate=p.tip=p.tailRate=p.timbre=p.peak=p.wind=0
  p.rang=-2;force=0;latest=p.clock-.7
 }
 return {state,advance,grasp,letgo,swing,breathe,hush}
}