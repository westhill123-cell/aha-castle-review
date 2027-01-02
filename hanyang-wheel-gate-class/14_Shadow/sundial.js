// A flat level surface and a vertical stick, unit height by default.
// March equinox model: declination 0, local apparent solar hours. No terrain,
// refraction, time zones or solar disc width. ENU axes in mathematical space.
const R=Math.PI/180
const wrap=h=>((h%24)+24)%24
const near0=x=>Math.abs(x)<1e-10?0:x
export function observation(lat,solarHour,height=1){
 if(!Number.isFinite(lat)||Math.abs(lat)>=90||!Number.isFinite(solarHour)||!Number.isFinite(height)||height<=0)throw new RangeError('관측 위치와 시간을 확인해 주세요.')
 const hour=wrap(solarHour)
 const H=(hour-12)*15*R,L=lat*R
 const east=near0(-Math.sin(H)),north=near0(-Math.sin(L)*Math.cos(H)),up=near0(Math.cos(L)*Math.cos(H))
 const altitude=Math.asin(Math.max(-1,Math.min(1,up)))/R
 const state=up>0?'day':up<0?'night':hour<12?'sunrise':'sunset'
 const sun={east,north,up,altitude}
 if(state!=='day')return {hour,state,sun,shadow:null}
 const x=near0(-height*east/up),y=near0(-height*north/up),length=Math.hypot(x,y)
 const bearing=length<1e-10?null:(Math.atan2(x,y)/R+360)%360
 return {hour,state,sun,shadow:{east:x,north:y,length,bearing}}
}
// Render on a fixed scale throughout one investigation. The arrow at the edge
// is not the shadow tip and cannot be used to make a mark.
export function onDial(shadow,radius=2.55){
 if(!shadow)return null
 if(!Number.isFinite(radius)||radius<=0)throw new RangeError('받침 크기를 확인해 주세요.')
 const clipped=shadow.length>radius
 const divisor=clipped?shadow.length:radius
 return {x:shadow.east/divisor,y:-shadow.north/divisor,clipped}
}
export function atSite(sites,i,elapsed){
 if(!sites[i]||!Number.isFinite(elapsed))throw new RangeError('관측소를 확인해 주세요.')
 return observation(sites[i].lat,12+(sites[i].lon-sites[0].lon)/15+elapsed)
}
export function sinceFirstPhoto(sites,i,hour){
 return wrap(hour-12-(sites[i].lon-sites[0].lon)/15)
}
// Mark only one tip per local solar time. Preserve the order chosen by the child.
export function recordTip(book,site,hour){
 const obs=observation(site.lat,hour)
 if(!book.raised)return 'raise'
 if(!obs.shadow)return obs.state
 if(onDial(obs.shadow).clipped)return 'beyond'
 if(book.hours.includes(obs.hour))return 'repeat'
 book.hours.push(obs.hour)
 return 'marked'
}
