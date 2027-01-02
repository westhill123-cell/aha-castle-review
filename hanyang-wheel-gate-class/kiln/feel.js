// A few flying drops and small touch cues. The pool is built once and reused on every visit.
// The child's hand is a see-through sticker, in sticker.js.
import * as T from '../lib/three.module.js'

export function buzz(ms){try{navigator.vibrate?.(ms)}catch{}}

// A small pool of round drops: wet clay, water or sparks.
// The pool sits inside the stand, so spawn() takes positions in stand space.
export function makeDrops(count=56){
 const pos=new Float32Array(count*3),col=new Float32Array(count*3),vel=new Float32Array(count*3),life=new Float32Array(count)
 const g=new T.BufferGeometry()
 const pa=new T.BufferAttribute(pos,3),ca=new T.BufferAttribute(col,3)
 pa.setUsage(T.DynamicDrawUsage);ca.setUsage(T.DynamicDrawUsage)
 g.setAttribute('position',pa);g.setAttribute('color',ca)
 const dot=document.createElement('canvas');dot.width=dot.height=32
 const c=dot.getContext('2d'),grad=c.createRadialGradient(16,16,2,16,16,15)
 grad.addColorStop(0,'#fff');grad.addColorStop(.6,'#ffffffcc');grad.addColorStop(1,'#fff0')
 c.fillStyle=grad;c.fillRect(0,0,32,32)
 const tex=new T.CanvasTexture(dot)
 const mat=new T.PointsMaterial({size:.085,vertexColors:true,map:tex,transparent:true,depthWrite:false,sizeAttenuation:true})
 const points=new T.Points(g,mat);points.frustumCulled=false;points.renderOrder=3;points.name='그릇집 · 물방울'
 for(let i=0;i<count;i++)pos[i*3+1]=-50
 let next=0,alive=0,floor=0
 const tint=new T.Color()
 function spawn(p,v,color,spread=.25){
  const i=next;next=(next+1)%count
  pos.set([p.x,p.y,p.z],i*3)
  vel[i*3]=v.x+(Math.random()-.5)*spread;vel[i*3+1]=v.y+Math.random()*spread*.6;vel[i*3+2]=v.z+(Math.random()-.5)*spread
  tint.set(color);col.set([tint.r,tint.g,tint.b],i*3);life[i]=.7+Math.random()*.35;alive=count
  ca.needsUpdate=true
 }
 function tick(dt,gravity=3.2){
  if(!alive)return
  let any=0
  for(let i=0;i<count;i++){
   if(life[i]<=0)continue
   life[i]-=dt
   const k=i*3
   vel[k+1]-=gravity*dt
   pos[k]+=vel[k]*dt;pos[k+1]+=vel[k+1]*dt;pos[k+2]+=vel[k+2]*dt
   if(pos[k+1]<floor){pos[k+1]=floor;vel[k]*=.3;vel[k+1]=0;vel[k+2]*=.3}
   if(life[i]<=0)pos[k+1]=-50
   any++
  }
  pa.needsUpdate=true
  if(!any)alive=0
 }
 function clear(){life.fill(0);for(let i=0;i<count;i++)pos[i*3+1]=-50;pa.needsUpdate=true;alive=0}
 return {points,spawn,tick,clear,set floor(v){floor=v},get busy(){return alive>0}}
}
