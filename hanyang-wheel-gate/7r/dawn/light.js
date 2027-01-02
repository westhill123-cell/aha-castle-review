import * as T from '../lib/three.module.js'
import {rng} from './atelier.js'

// Follow a walking camera with a texel-snapped shadow square. Only translate
// along the light's image plane, never rotate it. Restore the original square
// for the sundial, portraits and workshops. The gnomon and disc keep the
// scientific model's direction and the 2048 texture does not grow.
export function followShadow({sky,key,cam}){
 const aim=sky.material.uniforms.source.value
 const xx=new T.Vector3(),yy=new T.Vector3(),p=new T.Vector3(),up=new T.Vector3(0,1,0)
 const span=key.shadow.camera.right-key.shadow.camera.left
 const quantum=span/key.shadow.mapSize.x
 const round=x=>quantum*Math.round(x/quantum)
 let zLast=Infinity,dLast=NaN
 return function frame(camera){
  const z=camera===cam||camera.userData.looking?Math.max(-40,Math.min(9,camera.position.z+.35)):9
  if(z===zLast&&dLast===aim.x)return
  xx.crossVectors(up,aim).normalize()
  yy.crossVectors(aim,xx).normalize()
  zLast=z;dLast=aim.x
  p.set(0,0,9).addScaledVector(xx,round(xx.z*(z-9))).addScaledVector(yy,round(yy.z*(z-9)))
  // A matching move along the sun's axis keeps both near and far bounds
  // centred above the walk even after an entire crossing of the city.
  p.addScaledVector(aim,aim.z*(z-9))
  key.target.position.copy(p)
  key.position.copy(p).addScaledVector(aim,27)
 }
}

const shaftVS=`
attribute vec3 origin;
attribute vec4 veil;
uniform vec3 sunlight;
uniform mat4 sunMatrix;
uniform float seconds;
varying vec3 stroke;
varying vec4 cloudSpace;
varying vec3 lighting;
void main(){
 vec3 path=normalize(sunlight);
 float len=origin.y/max(path.y,.375);
 float t=position.y;
 vec3 anchor=origin+vec3(0.,sin(veil.w+seconds*.67)*.019,0.);
 vec3 base=anchor-(1.-t)*path*len;
 vec3 facing=normalize(cameraPosition-base);
 vec3 axis=cross(path,facing);
 float spread=length(axis);
 axis/=max(.002,spread);
 float w=veil.x*(1.-.43*t);
 float sway=.044*cos(seconds*.73+veil.z*41.)+.056*sin(seconds*.862+veil.z*12.);
 vec3 samplePos=base+axis*w*(position.x+sway);
 cloudSpace=sunMatrix*vec4(samplePos,1.);
 float phase=dot(facing,path);
 stroke=vec3(position.xy,veil.z);
 float dist=length(cameraPosition-samplePos);
 float damp=smoothstep(.42,1.83,dist)*(1.-smoothstep(17.,36.,dist));
 float fresnel=.56+.44*max(0.,-phase);
 lighting=vec3(veil.y*fresnel*damp*smoothstep(.0,.242,spread),w,phase);
 gl_Position=projectionMatrix*viewMatrix*vec4(samplePos,1.);
}
`
const shaftFS=`
#include <packing>
uniform sampler2D softShadow;
uniform float seconds;
uniform float show;
varying vec3 stroke;
varying vec4 cloudSpace;
varying vec3 lighting;
float light(vec3 p){
 return step(p.z-.00033,unpackRGBAToDepth(texture2D(softShadow,p.xy)));
}
void main(){
 if(show<.01||lighting.x<.003)discard;
 vec3 uv=cloudSpace.xyz/cloudSpace.w;
 if(any(lessThan(uv,vec3(.0)))||any(greaterThan(uv,vec3(1.))))discard;
 float x=stroke.x,t=stroke.y,s=stroke.z;
 float width=1.-smoothstep(.12,.97,abs(x));
 float height=smoothstep(.013,.361,t)*(1.-smoothstep(.707,1.,t));
 float streaks=.629+.187*sin(17.*x+s*34.)+.154*sin(43.*x+14.3*s);
 float rays=mix(.49,streaks,1.-smoothstep(.017,.094,fwidth(x)));
 float strength=height*width*lighting.x*rays;
 if(strength<.002)discard;
 vec2 d=vec2(.000559,.000841);
 float pass=.36*light(uv)+.16*(light(uv+vec3(d,0.))+light(uv-vec3(d,0.))
  +light(uv+vec3(d.y,-d.x,0.))+light(uv+vec3(-d.y,d.x,0.)));
 float pulse=.946+.054*sin(seconds*.813+s*146.71);
 float v=show*strength*pass*pulse;
 gl_FragColor=vec4(1.,.789,.421,v);
}
`
function sunDust({scene,sky,key}){
 const light=sky.material.uniforms.source
 const uniforms={sunlight:light,sunMatrix:{value:key.shadow.matrix},softShadow:{value:null},seconds:{value:0},show:{value:0}}
 const geometry=new T.BufferGeometry(),pos=[],src=[],uv=[],indices=[],random=rng(77120)
 const bundles=[
  [-4.36,4.92,18.02], [4.73,4.68,18.46], [4.35,5.04,20.03],
  [-4.14,4.34,9.61], [4.57,4.91,9.23],[-3.52,4.08,2.48],[3.89,4.77,2.05],
  [-3.88,5.25,-4.86], [4.23,5.81,-5.97],[-4.91,5.86,-16.33],[4.83,5.29,-17.64],
   [-4.52,5.18,-18.41],[4.41,4.82,-26.04],[-5.11,6.95,-32.66],[4.98,5.31,-36.58],[-2.92,4.96,-39.82]
 ]
 for(const [x,y,z] of bundles){
  for(let i=0;i<3;i++){
   const w=(i===0?1.09:.136+random()*.367),strength=i===0?.103:.236
   const X=x+(i?random()-.5:0),Y=y+random()*.436,Z=z+random()*1.431
   const k=random(),o=pos.length/3,N=5
   for(let j=0;j<=N;j++){
    for(const side of [-1,1]){
     pos.push(side,j/N,0)
     src.push(X,Y,Z)
     uv.push(w,strength,k,k*7)
    }
    const q=o+2*j
    if(j<N)indices.push(q,q+1,q+2,q+1,q+3,q+2)
   }
  }
 }
 geometry.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 geometry.setAttribute('origin',new T.Float32BufferAttribute(src,3))
 geometry.setAttribute('veil',new T.Float32BufferAttribute(uv,4))
 geometry.setIndex(indices)
 const mat=new T.ShaderMaterial({uniforms,vertexShader:shaftVS,fragmentShader:shaftFS,transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending})
 mat.forceSinglePass=true
 const shafts=new T.Mesh(geometry,mat)
 shafts.name='잎 사이 볕줄기';shafts.frustumCulled=false;shafts.renderOrder=7
 shafts.onBeforeRender=()=>{
  const map=key.shadow.map?.texture
  uniforms.softShadow.value=map||null
  uniforms.show.value=map?1:0
 }
 scene.add(shafts)
 return (t,strolling)=>{
  shafts.visible=strolling
  uniforms.seconds.value=t
 }
}

// A tiny puff of backlit pollen. Each seed moves independently; there are
// no extra textures, dynamic buffers or draw calls for the street particles.
function driftingPollen(env){
 const {scene,sky}=env,r=rng(119009)
 const motes=[],seed=[]
 for(let i=0;i<642;i++){
  motes.push((r()-.5)*11.6,.092+r()*4.98,(i>=507?-30.9-r()*10.33:23.-r()*54.))
  seed.push(r(),r(),r())
 }
 const dust=new T.BufferGeometry()
 dust.setAttribute('position',new T.Float32BufferAttribute(motes,3))
 dust.setAttribute('seed',new T.Float32BufferAttribute(seed,3))
 const uniforms={t:{value:0},sunlight:sky.material.uniforms.source,screen:{value:780}}
 const dustMat=new T.ShaderMaterial({
  transparent:true,depthWrite:false,uniforms,
  vertexShader:`
   attribute vec3 seed;
   uniform vec3 sunlight;
   uniform float screen,t;
   varying vec2 stamp;
   void main(){
    float w=t*(.54+seed.y*.631)+24.2*seed.x;
    vec3 p=position+vec3(.349*cos(w)+.19*sin(.41*w),.181*sin(1.2*w),.271*cos(w*.76+seed.z*17.));
    vec4 eye=viewMatrix*vec4(p,1.);
    float z=-eye.z;
    float f=clamp(dot(normalize(sunlight),normalize(p-cameraPosition))+.81,.31,1.23);
    float far=1.-smoothstep(6.5,16.,z);
    float faint=smoothstep(.116,.993,z);
    float blink=.34+.59*pow(max(0.,cos(w+seed.y*69.)),4.);
    stamp=vec2(.7*far*f*blink*faint,seed.z);
    gl_PointSize=clamp(screen*(.019+.016*seed.x)/max(.7,z),1.9,8.5);
    gl_Position=projectionMatrix*eye;
   }
  `,
  fragmentShader:`
   varying vec2 stamp;
   void main(){
    vec2 U=gl_PointCoord-.5;
    float r=length(U);
    float alpha=.67*(1.-smoothstep(.01,.231,r))+.33*(1.-smoothstep(.01,.5,r));
    gl_FragColor=vec4(mix(vec3(1.,.806,.352),vec3(1.,1.,.911),stamp.y),stamp.x*alpha);
   }
  `
 })
 const pollen=new T.Points(dust,dustMat)
 pollen.name='둥실둥실 씨앗';pollen.renderOrder=8
 pollen.onBeforeRender=renderer=>{uniforms.screen.value=renderer.domElement.height}
 scene.add(pollen)
 return (t,strolling)=>{
  pollen.visible=strolling
  uniforms.t.value=t
 }
}
export function streetWeather(env){
 const angle=followShadow(env),shafts=sunDust(env),pollen=driftingPollen(env)
 return (t,strolling,cam)=>{
  angle(cam)
  shafts(t,strolling)
  pollen(t,strolling)
 }
}
