// A toy equal-arm balance. End point loads use SI units except for
// the public integer gram labels. Positive roll means a lower left end.
export const weightG=Object.freeze({mu:300,eggplant:100,cucumber:200,baechu:600})
export const capacity=3
export const spindle=1.184,radius=.657,suspension=.602,limit=.266
const g=9.80665,k=7.452,baseI=.2337
const {sin,cos,abs,max,min,hypot,sqrt,atan2,exp}=Math
const clamp=(v,m)=>min(m,max(-m,v))
export function grams(ids){
 let n=0
 for(const id of ids){
  if(!Object.hasOwn(weightG,id))throw new RangeError('처음 보는 채소예요.')
  n+=weightG[id]
 }
 return n
}
export function equilibrium(gramsLeft,gramsRight){
 return clamp(atan2(g*radius*(gramsLeft-gramsRight)/1000,k),limit)
}
export function beamToy(){
 let left=0,right=0,angle=0,speed=0,target=0,inertia=baseI,damping=1
 const hung=[{angle:0,speed:0},{angle:0,speed:0}]
 const valid=v=>Number.isInteger(v)&&v>=0&&v<=1800
 function load(a,b,fall=0){
  if(!(valid(a)&&valid(b)))throw new RangeError('접시에 올린 무게를 확인해요.')
  const da=max(0,a-left)*.001,db=max(0,b-right)*.001
  left=a;right=b
  inertia=baseI+radius**2*(a+b)*.001
  damping=1.262*sqrt(k*inertia)
  target=equilibrium(a,b)
  // A falling object adds a short angular impulse. The two empty
  // identical dishes, arm and counterweight are included in baseI.
  speed=clamp(speed+(da-db)*radius*cos(angle)*clamp(fall,1.26)/inertia,1.68)
  hung[0].speed+=fall*da*.17
  hung[1].speed-=fall*db*.17
 }
 function stop(){
  angle=target;speed=0
  for(const h of hung){h.speed=0;h.angle=0}
 }
 function free(dt){
  const torque=g*radius*(left-right)*.001*cos(angle)-k*sin(angle)
  const a=(torque-damping*speed)/inertia
  const w=speed
  speed+=a*dt
  angle+=speed*dt
  if(abs(angle)>limit){
   // Soft pads at the ends limit travel; no boost on rebound.
   angle=clamp(angle,limit)
   if(speed*angle>0)speed=abs(speed)<.106?0:-.143*speed
  }
  const dv=clamp((speed-w)/dt,22.)
  const s=sin(angle),c=cos(angle)
  for(let i=0;i<2;i++){
   const side=i===0?-radius:radius
   // Tangential and centripetal acceleration of the moving hook.
   const ax=side*(-s*dv-c*speed*speed)
   const ay=side*(c*dv-s*speed*speed)
   const h=hung[i]
   const accel=(-(g+ay)*sin(h.angle)-ax*cos(h.angle))/suspension-4.11*h.speed
   h.speed+=accel*dt
   h.angle+=h.speed*dt
   if(abs(h.angle)>.091){h.angle=clamp(h.angle,.091);h.speed=-.159*h.speed}
  }
 }
 function tick(dt,still=false){
  if(still){stop();return}
  if(!(dt>0)||!Number.isFinite(dt))return
  const time=min(.112,dt)*1.51
  const n=Math.ceil(time*216)
  for(let i=0;i<n;i++)free(time/n)
  if(abs(speed)<.00048&&abs(angle-target)<.00012){angle=target;speed=0}
  for(const h of hung)if(abs(h.angle)<.00014&&abs(h.speed)<.00052){h.angle=0;h.speed=0}
 }
 function hook(i){
  const s=i===0?-radius:radius
  return {x:s*cos(angle),y:spindle+s*sin(angle)}
 }
 function pan(i){
  const p=hook(i),h=hung[i]
  return {x:p.x+suspension*sin(h.angle),y:p.y-suspension*cos(h.angle),roll:h.angle}
 }
 function reset(){load(0,0);stop()}
 reset()
 return {tick,load,reset,hook,pan,hung,get angle(){return angle},get speed(){return speed},get target(){return target},
   get settled(){return abs(angle-target)<.009&&abs(speed)<.079},
   get equal(){return left>0&&left===right},
   get masses(){return [left,right]}}
}
