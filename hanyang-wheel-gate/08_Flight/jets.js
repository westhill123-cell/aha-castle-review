// Aha · two cold ion exhausts. Position follows body group 0 even when the camera cuts.
// Renderer has no timer. A seek, pause or repeat at the same scene time gives the same plume.
const {abs, min, max, exp, sin, cos, atan2, PI} = Math
const S=x=>{x=max(0,min(1,x));return x*x*(3-2*x)}
const ramp=(t,a,b)=>S((t-a)/(b-a))
const burn=(t,a,b,c,d)=>ramp(t,a,b)*(1-ramp(t,c,d))
function power(scene,t){
 if(scene==='title')return burn(t,.025,.21,.29,.58)+.54*burn(t,.58,.73,.78,1.11)
 if(scene==='hello')return .91*burn(t,.03,.24,.31,.54)+.59*burn(t,.54,.70,.73,.96)
 if(scene!=='launch')return 0
 if(t<2.5)return burn(t,.254,.48,.73,1.008)+.88*burn(t,.976,1.12,1.27,1.62)+.44*burn(t,1.76,1.91,1.98,2.31)
 return .89*burn(t,8.48,8.85,8.96,9.46)+.6*burn(t,10.01,10.23,10.29,10.68)
   +.65*burn(t,11.58,11.85,11.90,12.30)+.42*burn(t,12.43,12.62,12.68,13.06)
}
// A radial column-density profile with a narrow ice-white core, a sleeve of
// mint light and a much fainter expanding halo. Built once in local coordinates.
function ionProfile(){
 const sprite=document.createElement('canvas')
 const w=sprite.width=320,h=sprite.height=192
 const g=sprite.getContext('2d'),image=g.createImageData(w,h)
 for(let i=0;i<w;i++)for(let j=0;j<h;j++){
  const x=(i+.5)/w*1.28-.22,y=(j+.5)/h*2-1,u=max(0,x)
  const edge=ramp(x,-.15,.008)*(1-ramp(x,.53,1))
  const root=exp(-(x*x*78+y*y*4.3))
  const shell=exp(-y*y/(.072+.23*u)) * edge*exp(-u*2.20)
  const throat=.249-.197*u+.042*cos(18*u-1.68)*exp(-u*1.65)
  const body=exp(-((y/throat)**2)*1.54)*edge*(1-ramp(u,.07,.91))
  const ray=exp(-((y/(throat*.46))**2))*edge*exp(-u*3.3)
  const fringe=exp(-(((abs(y)-throat*1.16)/.068)**2))*edge*exp(-u*2.4)
  const k=(j*w+i)*4,hot=min(1,ray*1.58+body*.77+root*.12)
  image.data[k]=28+211*hot
  image.data[k+1]=172+83*min(1,body+.91*shell+root)
  image.data[k+2]=253-42*shell+11*hot
  image.data[k+3]=255*min(1,.35*root+.48*shell+body*.74+.60*ray+.22*fringe)*(1-ramp(abs(y),.72,.99))
 }
 g.putImageData(image,0,0)
 return sprite
}
function nozzle(host,side){
 const c=document.createElement('canvas')
 c.width=512;c.height=256
 c.setAttribute('aria-hidden','true');c.dataset.nozzle=side<0?'port':'starboard'
 // The oversized, independently rotated plane sits under the opaque body.
 // It may extend outside the square actor canvas, even for horizontal burns.
 c.style.cssText='display:none;position:absolute;pointer-events:none;z-index:-1;width:61%;height:30.5%;transform-origin:17% 50%;left:0;top:0;'
 host.append(c)
 const g=c.getContext('2d')
 g.translate(87.04,128)
 return {c,g,side}
}
function pulse(j,b,sprite,scene,clock,force,vector){
 const {c,g,side}=j
 const x=side*.477,y=-.708,z=-.42
 const a=b[0]*x+b[4]*y+b[8]*z+b[12]
 const h=b[1]*x+b[5]*y+b[9]*z+b[13]
 const p=b[2]*x+b[6]*y+b[10]*z+b[14]
 const focal=1/(1-.068*p)
 const launch=scene==='launch',exit=launch&&clock<2.5
 const flutter=sin(clock*21.1+side*.77)*.041+sin(clock*31.4+side)*.026
 const mag=force*(.962+flutter)
 const cant=atan2(b[4],b[5])
 // Material leaves the nozzle straight down while hovering. During a
 // lateral manoeuvre the jets vector backwards, away from travel.
 // The inboard nozzle supports vertical lift while the far one handles
 // lateral travel. A shallow bias keeps the plume behind the rising shoe.
 const steer=ramp(clock,.39,.81)
 // During a directed manoeuvre the outboard nozzle supplies the lateral
 // impulse. The near nozzle lifts the body while the boots change stance.
 const directed=Number.isFinite(vector)
 const lateral=directed?max(-1,min(1,vector)):0
 const bank=side*lateral<0?1.04:.37
 const theta=directed?PI*.5-side*.445+lateral*bank-cant*.42+.021*sin(clock*5.41):
  exit?(side>0?.18-.12*steer:1.42-.04*steer)+.029*sin(clock*6.3)+cant*.15:
  launch?(side<0?1.78:.58)+.093*sin(clock*3.13)+cant*.56:
  PI*.5-side*.452-cant*.45
 c.style.left=(50+a*focal*50/1.639-10.37)+'%'
 c.style.top=(50-h*focal*50/1.639-15.25)+'%'
 c.style.transform='rotate('+theta+'rad)'
 c.style.display='block'
 const length=focal*(directed?.89+.29*abs(lateral)*bank:exit?(side>0?1.32:1.04):launch?.97:.88)*(65+177*mag)
 const width=focal*(73+24*mag)
 g.clearRect(-88,-128,513,256)
 g.globalCompositeOperation='lighter'
 g.globalAlpha=min(1,Math.sqrt(force)*1.06)
 g.drawImage(sprite,-.22*length,-width,1.28*length,2*width)
 // Hot core catches the metal rim for a moment before the plume decays.
 const r=44*focal
 const ring=g.createRadialGradient(0,0,2,0,0,r)
 ring.addColorStop(0,'#eeffff');ring.addColorStop(.30,'#afffffd2')
 ring.addColorStop(.62,'#45ffdb51');ring.addColorStop(1,'#208bff00')
 g.fillStyle=ring;g.globalAlpha=min(.72,force*1.12)
 g.fillRect(-r,-r,2*r,2*r)
 // A few faint, advected ion streaks on the cooling edge of a pulse.
 g.lineCap='round'
 for(let k=0;k<9;k++){
  const u=(clock*(1.57+.31*k%1.02)+k*.618+side*.17+1)%1
  const hw=.6+.48*cos(k*1.83),v=(k%2?1:-1)*hw*(16+u*35)
  const d=length*(.09+.88*u)
  g.globalAlpha=.48*mag*sin(u*PI)**2
  g.strokeStyle=k%3===1?'#d3fff7':'#6bfff8'
  g.lineWidth=1.08+hw*1.19
  g.beginPath();g.moveTo(d,v);g.lineTo(d+3+hw*8,v*1.031);g.stroke()
 }
 g.globalAlpha=1
}
export function createJets(host){
 const jets=[nozzle(host,-1),nozzle(host,1)],sprite=ionProfile()
 let active=true,lit=false
 const hide=()=>{if(lit){for(const j of jets)j.c.style.display='none';lit=false}}
 function set(state={},pose){
  if(!active)return
  const scene=state.scene,t=state.clock??state.t??0
  const amount=Number.isFinite(state.throttle)?max(0,min(1,state.throttle)):Number.isFinite(t)?power(scene,t):0
  const b=pose?.bones
  if(!b||b.length<16||host.dataset.actor==='poster'||amount<.005){hide();return}
  lit=true
  for(const j of jets)pulse(j,b,sprite,scene,t,amount,state.vector)
 }
 function destroy(){
  if(!active)return
  active=false
  for(const j of jets)j.c.remove()
  jets.length=0
 }
 return {set,destroy}
}
