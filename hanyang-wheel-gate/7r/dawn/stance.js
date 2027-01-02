// A walker can finish a half-step before answering a child. Keep elapsed
// time for the head, clothes and prop. Only travel uses the stance clock.
// Time at both feet down is [0,.06] modulo half a stride. Aim for .03.
// Integrate the cubic velocity analytically so a change in frame rate
// never shifts a planted shoe. No teleport or catch-up after the break.
export function strideClock(start,rate){
 let delay=0,previous=0,stop=null
 const resume=.242
 function tick(t,answering){
  if(t<previous){previous=0;stop=null;delay=0}
  if(answering&&!stop){
   const from=previous-delay,phase=start+from*rate
   const mark=Math.ceil((phase-.03)*2)*.5+.03
   const to=(mark-phase)/rate
   const brake=Math.min(.226,2*to)
   stop={rest:from+to,land:previous+to+.5*brake,brake,release:Infinity}
  }
  if(stop){
   if(answering&&previous<=stop.release)stop.release=Infinity
   if(!answering)stop.release=Math.min(stop.release,Math.max(stop.land,previous))
  }
  previous=t
  if(!stop){tick.speed=1;return t-delay}
  const {rest,land,brake,release}=stop
  if(t<land-brake){tick.speed=1;return t-delay}
  if(t<land){
   const u=Math.min(1,(land-t)/brake)
   tick.speed=u*u*(3-2*u)
   return rest-brake*u*u*u*(1-.5*u)
  }
  if(t<=release){tick.speed=0;return rest}
  if(t<release+resume){
   const u=(t-release)/resume
   tick.speed=u*u*(3-2*u)
   return rest+resume*u*u*u*(1-.5*u)
  }
  delay=release+.5*resume-rest
  stop=null
  tick.speed=1
  return t-delay
 }
 tick.speed=1
 return tick
}
