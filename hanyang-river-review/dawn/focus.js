// A small depth-of-field pass for the workbench camera. Areas near the
// held object remain fully sharp. Behind it we gather a soft aperture disk.
// No part of the drawing or counter UI is sampled by this pass.
import * as T from '../lib/three.module.js'
import {pacing} from './pacing.js'
const fragment=`
uniform sampler2D image,viewDepth;
uniform vec2 texel,clipRange;
uniform float subject,strength,aperture;
varying vec2 st;
float distanceAt(vec2 screen){
 float q=texture2D(viewDepth,screen).x;
 float n=clipRange.x,f=clipRange.y;
 return n*f/(f+(n-f)*q);
}
vec3 grade(vec3 v){
 float lum=dot(v,vec3(.242,.668,.09));
 vec3 x=mix(vec3(lum),v,1.103);
 return clamp(x*(1.068-.072*lum)+vec3(-.006,-.003,.002),.0,1.);
}
void main(){
 vec3 original=texture2D(image,st).rgb;
 float d=distanceAt(st);
 float coc=smoothstep(1.158,1.991,d/subject);
 vec3 color=original;
 if(coc>.002){
  vec3 sum=original*.82;
  float weight=.82;
  float rad=aperture*coc;
  float golden=2.399963;
  for(int j=0;j<14;j++){
   float f=float(j)+.486;
   float angle=golden*f;
   float falloff=sqrt(f/14.);
   vec2 pos=st+vec2(cos(angle),sin(angle))*rad*falloff*texel;
   vec3 c=texture2D(image,pos).rgb;
   float front=smoothstep(subject*1.104,subject*1.396,distanceAt(pos));
   float w=front*(.963+dot(c,c)*.459);
   sum+=c*w;
   weight+=w;
  }
  color=mix(original,sum/weight,strength*min(1.,coc*3.));
  float light=smoothstep(.31,.964,dot(color,vec3(.25,.64,.11)));
  color=mix(color,vec3(.374,.365,.356),.074*coc*strength);
  color+=vec3(.041,.027,.005)*coc*light*strength;
 }
 float vignette=dot(st-.5,st-.5);
 vec3 v=grade(color);
 v*=vec3(1.019,1.,.995)*(1.027-vignette*.119);
 gl_FragColor=vec4(v,1.);
 #include <colorspace_fragment>
}
`
const vertex=`
 varying vec2 st;
 void main(){st=uv;gl_Position=vec4(position,1.);}
`
// One post pass per renderer. The full-size color/depth attachments still
// live only for the visit. No texture is kept by the shared material.
const passes=new WeakMap()
export function useFocus(renderer){
 return renderer.capabilities.isWebGL2&&(navigator.deviceMemory||8)>3&&pacing.tier!==2
}
function pass(renderer){
 let p=passes.get(renderer)
 if(!p){
  const post=new T.Scene(),eye=new T.Camera(),value=x=>({value:x})
  const uni={image:value(null),viewDepth:value(null),texel:value(new T.Vector2()),clipRange:value(new T.Vector2()),
   subject:value(2),aperture:value(4.7),strength:value(1)}
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3))
  geo.setAttribute('uv',new T.Float32BufferAttribute([0,0,2,0,0,2],2))
  const m=new T.ShaderMaterial({uniforms:uni,vertexShader:vertex,fragmentShader:fragment,depthTest:false,depthWrite:false,toneMapped:false})
  const quad=new T.Mesh(geo,m);quad.frustumCulled=false
  post.add(quad)
  p={post,eye,quad,uni,ready:false}
  passes.set(renderer,p)
 }
 return p
}
export function prepareFocus(renderer){
 const p=pass(renderer)
 if(!p.ready){
  renderer.compile(p.post,p.eye)
  p.ready=true
 }
}
export function dropFocus(renderer){
 const p=passes.get(renderer)
 if(!p)return
 p.quad.material.dispose();p.quad.geometry.dispose()
 passes.delete(renderer)
}
export function workFocus(){
 let surface=null
 const size=new T.Vector2()
 function setup(renderer){
  const depth=new T.DepthTexture(size.x,size.y,T.UnsignedIntType)
  surface=new T.WebGLRenderTarget(size.x,size.y,{
   minFilter:T.LinearFilter,magFilter:T.LinearFilter,stencilBuffer:false,
   depthBuffer:true,depthTexture:depth,colorSpace:T.SRGBColorSpace
  })
  surface.samples=Math.min(4,renderer.capabilities.maxSamples)
  surface.texture.name='뜰의 빛'
 }
 function release(){
  if(surface){
   surface.dispose()
   surface=null
  }
 }
 let low=false
 function render(renderer,scene,camera,d,sharpness=1){
  if(low||!useFocus(renderer)){
   if(surface)release()
   renderer.render(scene,camera)
   return
  }
  renderer.getDrawingBufferSize(size)
  if(!surface)setup(renderer)
  if(surface.width!==size.x||surface.height!==size.y)surface.setSize(size.x,size.y)
  const previous=renderer.getRenderTarget()
  const p=pass(renderer),{uni,post,eye}=p
  uni.image.value=surface.texture
  uni.viewDepth.value=surface.depthTexture
  uni.texel.value.set(1./size.x,1./size.y)
  uni.clipRange.value.set(camera.near,camera.far)
  uni.subject.value=d
  uni.strength.value=sharpness
  uni.aperture.value=Math.min(8.5,Math.max(2.67,Math.min(size.x,size.y)*.0068))
  const auto=renderer.info.autoReset
  if(auto)renderer.info.reset()
  renderer.info.autoReset=false
  try{
   renderer.setRenderTarget(surface)
   renderer.render(scene,camera)
   renderer.setRenderTarget(previous)
   renderer.render(post,eye);p.ready=true
  }finally{
   uni.image.value=uni.viewDepth.value=null
   renderer.setRenderTarget(previous)
   renderer.info.autoReset=auto
  }
 }
 function link(renderer,obj,cam,scene){
  const prev=renderer.getRenderTarget()
  try{
   if(surface)renderer.setRenderTarget(surface)
   renderer.compile(obj,cam,scene)
  }finally{
   if(surface)renderer.setRenderTarget(prev)
  }
 }
 return {link,render,release,setLow(v){if(v&&!low)release();low=!!v}}
}
