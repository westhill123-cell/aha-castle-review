// 《지구의 하루》 6차. 아이와 같은 곳을 보고 이동하고, 손과 표정으로 발견을 함께 나눈다.
import {createActor} from '../01_Art/actor.js'
import {spinup} from '../06_Acting/motion.js'
import {createJets} from '../08_Flight/jets.js'

const {min,max,sin,cos,sqrt}=Math
const cap=x=>min(1,max(0,x))
const seconds=x=>Number.isFinite(x)?max(0,x):0
const mix=(a,b,u)=>a+(b-a)*u
const step=(a,b,t)=>{const x=cap((t-a)/(b-a));return x*x*(3-2*x)}
const pulse=(a,b,c,d,t)=>step(a,b,t)*(1-step(c,d,t))
const duration={welcome:.36,fly:.37,point:.39,wonder:.345,watch:.45,praise:.395,photo:.38,bye:.365}
const hero={welcome:.49,fly:1.04,point:.92,wonder:.58,watch:0,praise:.71,photo:1.18,bye:.91}

// 짧은 점화, 활공, 반대 방향의 감속. 움직임의 크기는 화면 비율로 받는다.
// 활공 도중 손짓이나 대사가 바뀌어도 같은 시각에 재점화하지 않는다.
function drive(role,scene,e,side,move,reduced){
  if(reduced)return {jet:0,vector:0,bank:0,lift:0}
  const burst=(start,peak,end)=>pulse(start,peak,peak+.057,end,e)
  const accelerate=burst(.018,.204,.492),brake=burst(.45,.573,.805)
  const distance=cap(Math.hypot(move.x,move.y)*3.32)
  const horizontal=max(-1,min(1,move.x*5.47))
  const arrival=distance*(accelerate+.56*brake)
  let vector=horizontal*(1-1.81*step(.423,.535,e))
  let jet=arrival
  let bank=-.115*vector*distance*pulse(.046,.28,.47,.923,e)
  let lift=distance*(.021*burst(.18,.37,.78)-.016*burst(.61,.746,1.04))
  if(role==='fly'){
    const coast=scene==='launch'
    const first=burst(.093,.312,.706)
    const second=burst(.943,1.157,1.523)
    const last=burst(1.893,2.024,2.43)
    jet=max(jet,.93*first,.69*second,.506*last)
    if(coast)jet=max(jet,.604*burst(4.62,4.82,5.18),.552*burst(7.26,7.54,7.91))
    if(distance<.35||e>.789)vector=side*(coast&&e<3?-.87:.819)*(1-.69*step(1.75,2.28,e))
    else vector=horizontal*(1-.55*step(.42,.73,e))
    lift+=.021*first-.018*second
  }else if(role==='land'){
    const slow=burst(.39,.683,1.114),final=burst(1.798,2.103,2.528)
    jet=max(jet,.714*slow,.97*final,.475*burst(2.513,2.637,2.883))
    vector=e<.433?vector:side*(.43-.51*step(.65,1.37,e))*(1-step(1.73,2.21,e))
    lift+=.016*slow-.027*burst(1.826,2.001,2.227)
  }else if(role==='welcome'||role==='board'||role==='bye'){
    jet=max(jet,.77*accelerate,.411*burst(.606,.744,1.092))
    vector*=1-step(.68,.916,e)
  }
  return {jet,bank,lift,vector}
}

// 첫 번째 프레임이 바뀌어도 팔꿈치와 손이 분리되지 않도록 회전만 보간하고
// 각 관절 중심은 변환한 부모 뼈의 지점에 다시 놓는다. 순서는 몸통에서 말단까지.
const joints=[
 [0,-1,0,0,0],[1,0,0,.2,0],
 [2,0,-.355,-.218,.016],[10,2,-.613,-.218,.016],[3,10,-.877,-.218,.016],
 [4,0,.355,-.218,.016],[11,4,.613,-.218,.016],[5,11,.877,-.218,.016],
 [6,0,-.148,-.773,0],[12,6,-.199,-.928,0],[7,12,-.242,-1.07,0],
 [8,0,.148,-.773,0],[13,8,.199,-.928,0],[9,13,.242,-1.07,0]
]
function orientation(m,i){
  const a=m[i],d=m[i+5],f=m[i+10],trace=a+d+f
  if(trace>0){
    const s=2*sqrt(1+trace)
    return [(m[i+6]-m[i+9])/s,(m[i+8]-m[i+2])/s,(m[i+1]-m[i+4])/s,s/4]
  }
  const j=a>d&&a>f?0:d>f?1:2,k=(j+1)%3,l=(j+2)%3
  const q=[],s=2*sqrt(1+m[i+5*j]-m[i+5*k]-m[i+5*l])
  q[j]=s/4
  q[k]=(m[i+4*j+k]+m[i+4*k+j])/s
  q[l]=(m[i+4*j+l]+m[i+4*l+j])/s
  q[3]=(m[i+4*k+l]-m[i+4*l+k])/s
  return q
}
function bridge(oldFrame,frame,u){
  if(!oldFrame||u>=1)return
  const a=oldFrame.bones,m=frame.bones
  for(const [id,parent,px,py,pz] of joints){
    const i=id*16,p=parent*16,q=orientation(a,i),r=orientation(m,i)
    const weight=(q[0]*r[0]+q[1]*r[1]+q[2]*r[2]+q[3]*r[3]<0?-u:u)
    const x=q[0]*(1-u)+r[0]*weight,y=q[1]*(1-u)+r[1]*weight,z=q[2]*(1-u)+r[2]*weight,w=q[3]*(1-u)+r[3]*weight
    const s=2/(x*x+y*y+z*z+w*w)
    m[i]=1-s*(y*y+z*z);m[i+1]=s*(x*y+z*w);m[i+2]=s*(x*z-y*w)
    m[i+4]=s*(x*y-z*w);m[i+5]=1-s*(x*x+z*z);m[i+6]=s*(y*z+x*w)
    m[i+8]=s*(x*z+y*w);m[i+9]=s*(y*z-x*w);m[i+10]=1-s*(x*x+y*y)
    for(let k=0;k<3;k++){
      const j=i+k,h=p+k
      m[j+12]=parent<0?mix(a[j+12],m[j+12],u):
        m[h+12]+(m[h]-m[j])*px+(m[h+4]-m[j+4])*py+(m[h+8]-m[j+8])*pz
    }
  }
  for(const key of ['face','mood','lips','gloves','fingers','spread']){
    const channel=frame[key]
    for(let i=0;i<channel.length;i++)channel[i]=mix(oldFrame[key][i],channel[i],u)
  }
  frame.daylight=mix(oldFrame.daylight,frame.daylight,u)
}

// 입은 동작과 독립이다. 음성의 상대 시각으로 기존 발음표를 읽고,
// 음성 정보가 없을 때에는 주어진 음량에만 반응한다.
const tracked=new Set(['intro','open','wow','glow','turn','dawn','spin','photo'])
const phonemes=spinup()
function speech(frame,amp,t,line,at){
  const v=cap(amp)
  if(tracked.has(line)&&Number.isFinite(at)&&at>=0){
    const sample=phonemes({speaking:true,level:v,line,at})
    frame.face[3]=sample.face[3]
    frame.lips[0]=sample.lips[0]
    frame.lips[1]=sample.lips[1]
    frame.lips[3]=sample.lips[3]
    frame.mood[2]=1
    frame.mood[3]=sample.mood[3]
    return
  }
  frame.face[3]=v*.945
  frame.lips[0]=v*(.30+.23*sin(t*12.83))
  frame.lips[1]=v*(.39+.28*cos(t*17.3+.71))
  frame.lips[3]=0
  frame.mood[2]=v
  frame.mood[3]=.4+v*.39
}

export async function createPilot(host){
  const layer=document.createElement('div'),trail=document.createElement('div')
  layer.setAttribute('aria-hidden','true')
  layer.style.cssText='position:relative;isolation:isolate;pointer-events:none;width:100%;height:100%;overflow:hidden'
  trail.style.cssText='position:absolute;inset:0;isolation:isolate;z-index:-1;mask-image:radial-gradient(ellipse closest-side,#000 78%,transparent 100%)'
  layer.append(trail)
  host.append(layer)
  let actor,jets
  try{
    actor=await createActor(layer)
    jets=createJets(trail)
  }catch(error){
    actor?.destroy();layer.remove();throw error
  }
  let active=true,last=null,origin=null,mode='',prior=-1
  let previous=null,move={x:0,y:0}
  function draw({pose='watch',t=0,elapsed=0,amp=0,reduced=false,line='',at,
                 scene='',side=1,x,y}={}){
    if(!active)return
    if(!Object.hasOwn(duration,pose))pose='watch'
    t=seconds(t);elapsed=seconds(elapsed)
    side=side<0?-1:1
    const key=scene+'/'+pose+'/'+side
    const position=Number.isFinite(x)&&Number.isFinite(y)?{x,y}:null
    if(key!==mode||elapsed<prior-.08){
      origin=last
      mode=key
      move=position&&previous?{x:x-previous.x,y:y-previous.y}:{x:0,y:0}
    }
    previous=position
    prior=elapsed
    const alpha=reduced?1:step(0,duration[pose],elapsed)
    if(alpha>=1)origin=null
    const from=origin
    const role=pose==='fly'&&scene==='landing'?'land':
               pose==='welcome'&&scene==='launch'?'board':
               pose==='photo'&&scene==='return'?'remember':
               pose==='bye'&&scene==='return'?'part':pose
    const e=reduced?(role==='land'?2.181:role==='remember'?4.79:role==='part'?.45:hero[pose]):elapsed
    const pilot={role,scene,e,t:reduced?0:t,side,...drive(role,scene,e,side,move,reduced)}
    const sun=role==='fly'?.5:role==='land'?.57+.29*step(.58,2.33,e):.84
    const frame=actor.set({pilot,t:e,clock:e,sun,
      adjustFrame(f){
        bridge(from,f,alpha)
        speech(f,seconds(amp),reduced?0:t,line,at)
      }})
    last=frame
    jets.set({clock:e,throttle:pilot.jet,vector:pilot.vector},frame)
  }
  function destroy(){
    if(!active)return
    active=false
    jets.destroy();actor.destroy();layer.remove()
    origin=last=null
  }
  draw()
  return {draw,destroy}
}

