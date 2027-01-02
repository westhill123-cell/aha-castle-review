import {playHeight as innerHeight} from './viewport.js'
// A narrow second frustum gives real detail under the little brass lens.
// Never copy pixels from WebGL to the CPU. Keep the scene shadow maps
// generated for the first view, and draw only on the lens footprint.
import * as T from '../lib/three.module.js'
const clamp=T.MathUtils.clamp
const vertex=`varying vec2 st;
 void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}`
const fragment=`
 uniform sampler2D paper;
 varying vec2 st;
 void main(){
  vec2 xy=st-.5;
  float d=length(xy)*2.;
  if(d>1.)discard;
  vec2 t=.5+xy*(.867+.133*d*d*d*d);
  vec3 dye=texture2D(paper,t).rgb;
  float y=dot(dye,vec3(.233,.65,.117));
  dye=mix(vec3(y),dye,1.127);
  dye*=1.056-.062*y;
  dye*=1.-.138*smoothstep(.77,1.,d);
  float pos=dot(xy,normalize(vec2(-.37,.77)));
  float shine=.164*smoothstep(.243,.491,pos)+.329*smoothstep(.41,.48,pos);
  shine+=.208*(1.-smoothstep(.008,.032,abs(d-.887)))*smoothstep(.19,.45,pos);
  shine+=.105*smoothstep(.39,.49,-pos);
  dye=mix(dye,vec3(.832,.923,.978),shine);
  gl_FragColor=vec4(dye,1.);
  #include <colorspace_fragment>
 }`

// The glass itself is rendered from a second camera each frame. Keep its
// rim on a separate small sprite. Reuse the same pixels while dragging.
function turnHandle(el){
 const paper=el.querySelector('canvas')
 let last=''
 return (size,mirror)=>{
  const zoom=clamp(devicePixelRatio||1,1,2),d=size*1.94
  const key=[size,mirror,zoom].join('/')
  if(last===key)return
  last=key
  const w=paper.width=paper.height=Math.ceil(d*zoom)
  const c=paper.getContext('2d',{willReadFrequently:true})
  c.translate(w*.5,w*.5)
  c.scale(w/d,w/d)
  const r=size*.5
  const grain=(a,b,x,y,colors)=>{
   const g=c.createLinearGradient(a,b,x,y)
   for(const [t,color] of colors)g.addColorStop(t,color)
   return g
  }
  const bronze=grain(-r,-r,r,r*.68,[[0,'#aa6025'],[.19,'#ffe683'],[.23,'#fff5ce'],[.32,'#a55613'],[.47,'#f7b549'],[.68,'#894517'],[.8,'#ffde7c'],[1,'#965616']])
  const shade=()=>{c.shadowColor='#431b0c66';c.shadowBlur=7*zoom;c.shadowOffsetY=3*zoom}
  c.save()
  c.rotate((mirror?133:47)*Math.PI/180)
  const h=clamp(size*.043,7.5,11.5),len=size*.309,x=r+4.5
  const wood=grain(0,-h,0,h,[[0,'#874020'],[.27,'#df8c4c'],[.47,'#984423'],[.8,'#632916'],[1,'#ba632f']])
  c.beginPath()
  c.moveTo(x,-h*.88)
  c.bezierCurveTo(x+len*.5,-h*.78,x+len,-h*1.35,x+len,0)
  c.bezierCurveTo(x+len,h*1.35,x+len*.5,h*.78,x,h*.88)
  c.closePath()
  c.save();shade();c.fillStyle=wood;c.fill();c.restore()
  c.lineWidth=1.6;c.strokeStyle='#5d2618';c.stroke()
  const band=grain(0,-h,0,h,[[0,'#bc7c38'],[.25,'#fff5c4'],[.47,'#ffd479'],[.8,'#a96022'],[1,'#e7a452']])
  c.strokeStyle='#663619';c.lineWidth=1.15;c.fillStyle=band
  for(const [u,a,b] of [[0,.14,.956],[.779,.066,.804]]){
   const left=x+len*u,wide=Math.max(2.5,a*len)
   c.fillRect(left,-h*b,wide,h*b*2)
   c.strokeRect(left,-h*b,wide,h*b*2)
  }
  c.restore()
  const edge=(radius,width,paint)=>{
   c.beginPath();c.arc(0,0,radius,0,2*Math.PI)
   c.lineWidth=width;c.strokeStyle=paint;c.stroke()
  }
  c.save();shade();edge(r+3.17,9.5,'#754019');c.restore()
  edge(r+3.3,7.,bronze)
  edge(r+5.82,.98,'#ffe8a5')
  edge(r+.71,1.1,'#59321b')
  edge(r+1.63,.7,'#fff3c9')
 }
}
export function brassLens(el){
 const rim=turnHandle(el)
 let active=false,x,y,size,viewport=new T.Vector4(),optic=null
 const zoom=new T.PerspectiveCamera(),post=new T.Scene(),eye=new T.Camera()
 let target,material
 function allocate(renderer,pixels){
  target=new T.WebGLRenderTarget(pixels,pixels,{depthBuffer:true,stencilBuffer:false,
   minFilter:T.LinearFilter,magFilter:T.LinearFilter,colorSpace:T.SRGBColorSpace})
  target.samples=Math.min(4,renderer.capabilities.maxSamples||0)
  target.texture.name='돋보기 안'
  material=new T.ShaderMaterial({uniforms:{paper:{value:target.texture}},toneMapped:false,
   vertexShader:vertex,fragmentShader:fragment,depthWrite:false,depthTest:false})
  optic=new T.Mesh(new T.PlaneGeometry(2,2),material)
  optic.frustumCulled=false
  post.add(optic)
 }
 function show(yes){
  active=yes
  el.hidden=!yes
 }
 function update(u,v,bounds){
  const {w,h,x:l,y:t}=bounds
  size=Math.round(clamp(Math.min(h,w)*.405,100,304))
  const dx=size*.5,dy=dx
  x=Math.round(clamp(u,l+dx+4,l+w-dx-4))
  y=Math.round(clamp(v,t+dy-17,t+h-dy+8))
  rim(size,x>l+w*.65)
  el.style.cssText='left:'+x+'px;top:'+y+'px;--diam:'+size+'px'
 }
 function draw(renderer,scene,cam){
  if(!active||!size||!cam.view?.enabled)return
  const pixels=clamp(Math.round(size*renderer.getPixelRatio()*1.17),142,522)
  if(!target)allocate(renderer,pixels)
  else if(target.width!==pixels)target.setSize(pixels,pixels)
  const aperture=size/2.244,half=aperture*.5
  const view=cam.view
  zoom.copy(cam)
  zoom.setViewOffset(view.fullWidth,view.fullHeight,view.offsetX+x-half,view.offsetY+y-half,aperture,aperture)
  zoom.updateMatrixWorld()
  const prev=renderer.getRenderTarget(),auto=renderer.info.autoReset
  const clear=renderer.autoClear,shadow=renderer.shadowMap.autoUpdate
  renderer.getViewport(viewport)
  renderer.info.autoReset=false
  renderer.shadowMap.autoUpdate=false
  try{
   renderer.setRenderTarget(target)
   renderer.render(scene,zoom)
   renderer.setRenderTarget(prev)
   renderer.autoClear=false
   renderer.setViewport(x-size*.5,innerHeight-y-size*.5,size,size)
   renderer.render(post,eye)
  }finally{
   renderer.setRenderTarget(prev)
   renderer.setViewport(viewport)
   renderer.autoClear=clear
   renderer.shadowMap.autoUpdate=shadow
   renderer.info.autoReset=auto
  }
 }
 function release(){show(false);dropSurface()}
 function dropSurface(){
  if(target){
   target.dispose();material.dispose()
   post.remove(optic);optic.geometry.dispose()
   target=null;material=null;optic=null
  }
 }
 return {update,draw,show,release,dropSurface,get active(){return active},get spot(){return {x,y,size}}}
}
