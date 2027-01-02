// These scene units give the player room to turn. They are not a historical survey.
export const gateZ=-76
export function curb(z){
 const t=Math.max(0,Math.min(1,(46-z)/34))
 return 8.02+7.6*t*t*(3-2*t)
}
export function approach(box,pole){
 for(const s of [-1,1]){
  for(let i=0;i<34;i++){
   const z=45.5-i,a=curb(z+.5),b=curb(z-.5),x=(a+b)/2
   const len=Math.hypot(b-a,1),angle=Math.atan2(s*(a-b),1)
   const band=(offset,y,w,h,color)=>box(color,s*(x+offset),y,z,w,h,len+.028,0,angle)
   band(0,.024,.306,.075,[0xbcb19e,0xc7b499,0xd6c9ad][i%3])
   band(1.93,.22,.85,.47,0x94836f)
   band(1.93,1.12,.61,1.42,0xe1c195)
   band(1.93,1.89,.78,.18,0x99482d)
   band(1.93,2.09,1.04,.26,0x394358)
   band(1.93,2.3,.35,.18,0x505a66)
   if(i%4===0)band(1.59,1.12,.16,1.44,0x91442c)
   if([4,15,26].includes(i)){
    const u=s*(x+.91)
    pole(0x6c3825,u,1.24,z,.073,2.5)
    box(0xfbc875,u,2.22,z,.46,.6,.46)
    for(const y of [1.91,2.53])box(0x873923,u,y,z,.55,.095,.55)
    box(0x294658,u,2.64,z,.68,.14,.68)
   }
  }
  for(let i=0;i<12;i++){
   const x=s*17.55,z=11.5-i
   box(0xbdab93,x,1.12,z,.87,2.24,1.01)
   box(0x38485a,x,2.34,z,1.12,.23,1.01)
  }
 }
}