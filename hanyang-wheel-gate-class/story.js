import * as T from './lib/three.module.js'
import {makeGirl} from './friend/girl.js'
import {shop} from './present.js'
import {observation} from './14_Shadow/sundial.js'

const clamp=T.MathUtils.clamp,wrap=y=>Math.atan2(Math.sin(y),Math.cos(y))
export function journey(scene,cam,market,key,sky,sun,fill){
 const girl=makeGirl(),g=girl.group,display=shop(scene)
 scene.add(g)
 const hand=new T.Vector3(),receive=new T.Vector3()
 const shadow=new T.Mesh(new T.PlaneGeometry(.92,.7).rotateX(-Math.PI/2),new T.ShaderMaterial({
  transparent:true,depthWrite:false,
  vertexShader:'varying vec2 st; void main(){st=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'varying vec2 st; void main(){float v=1.-smoothstep(.0,1.,length(st));gl_FragColor=vec4(.13,.037,.02,.55*v*v);}'
 }))
 scene.add(shadow)
 const edge=new T.DirectionalLight(0xffd4a8,.8);edge.position.set(-2,3,-4);scene.add(edge)
 const particles=new Float32Array(96*3)
 for(let i=0;i<particles.length;i+=3){
  particles[i]=Math.sin(i*1.731)*7
  particles[i+1]=.35+((i*.734)%3.9)
  particles[i+2]=4+Math.sin(i*.237)*13
 }
 const dustGeo=new T.BufferGeometry()
 dustGeo.setAttribute('position',new T.BufferAttribute(particles,3))
 const dust=new T.Points(dustGeo,new T.PointsMaterial({color:0xfff6bd,size:.026,transparent:true,opacity:.62,depthWrite:false}))
 scene.add(dust)
 const start=new T.Vector3(-2.908,0,12.721),end=new T.Vector3(-1.32,0,.655)
 const prior=new T.Vector3(),target=new T.Vector3(),eye=new T.Vector3(),at=new T.Vector3()
 const a=new T.Color(0xffe0ae),b=new T.Color(0xfff0cf)
 let quietDelivery=false
 let stage='hello',beat=0,first=true,swing=0,walk=0,hour=9,heading=.52,wait=0,hello=0,gesture=0,chat=0
 g.position.copy(start)
 const story={stage,selected:-1,gift:-1,day:9,complete:false,
  get received(){return stage==='give'&&(quietDelivery||beat>=1.19)},
  set(v){stage=story.stage=v;beat=0;first=true;market.meet(story.complete||v==='greet'||v==='give')},
  wave(){hello=1.8},
  pick(x,y){return display.pick(cam,x,y)},update}
 function update(t,dt,reduce,x,z,freeFov){
  quietDelivery=reduce;beat+=dt;hello-=dt
  const show=stage!=='walk',together=stage==='greet'||stage==='give'
  const short=cam.aspect<.76,low=innerHeight<=610&&innerWidth>innerHeight
  const tick=reduce?0:t
  hour=T.MathUtils.lerp(hour,story.day,reduce?1:1-Math.exp(-dt*3.8))
  if(Math.abs(hour-story.day)<.006)hour=story.day
  const sunData=observation(37.57,hour).sun
  key.position.set(0,0,6).addScaledVector(eye.set(sunData.east,sunData.up,-sunData.north),27)
  key.target.position.set(0,0,6)
  const noon=1-Math.abs(hour-12)/3
  key.color.copy(a).lerp(b,noon)
  key.intensity=2.24+.34*noon
  fill.intensity=1.98+.13*noon
  sky.material.uniforms.source.value.copy(eye)
  sky.material.uniforms.warmth.value=1-noon
  if(sun.hour!==hour){sun.update(hour,0);sun.hour=hour}
  dust.position.set(.24*Math.sin(tick*.21),.29*Math.sin(tick*.41),.34*Math.sin(tick*.29));dust.visible=stage!=='select'

  prior.copy(g.position)
  if(show){
   cam.fov=stage==='select'?(short?59:49):short?58:49
   if(together){
    eye.set(-1.58,1.245,short?Math.max(3.96,.65+1.72/cam.aspect):2.93);at.set(-1.84,.91,.66)
   }else if(stage==='select'){
    const d=Math.max(low?1.139:.81,.693/(Math.tan(cam.fov*Math.PI/360)*2*cam.aspect)*2)
    eye.set(-4.305+.70*d,.88+.714*d,12.334);at.set(-4.29,low?.774:.83,12.334)
   }else{
    const d=stage==='promise'?(short?1.82:1.66):(short?Math.max(2.48,1.133/cam.aspect):2.148)
    eye.set(start.x+d*(short?.455:.423),1.20,start.z+d*(short?.891:.906))
    at.set(start.x-(short?.078:.197),stage==='promise'?.923:.865,start.z)
   }
   eye.x+=reduce?0:Math.sin(beat*.57)*.031
   cam.position.copy(eye);cam.lookAt(at);cam.updateProjectionMatrix();cam.updateMatrixWorld()
  }else if(cam.fov!==freeFov){cam.fov=freeFov;cam.updateProjectionMatrix()}
  if(together||story.complete)target.copy(end)
  else if(show||story.gift<0)target.copy(start)
  else{
   const c=clamp(z-2.64,1.89,12.721)
   const m=T.MathUtils.smoothstep(c,8.35,12.721)
   const lane=short?-.08:-.52
   target.set(lane-m*(short?.24:.34),0,c)
   // Step beside the dial on the last approach. Stay out of the child's
   // close-up and meet the mother from the same side as in the next shot.
   const byGate=1-T.MathUtils.smoothstep(z,3.97,6.55)
   target.lerp(end,byGate)
   if(Math.abs(target.x-x)<.61&&Math.abs(z-target.z)<.68)target.x-=.7
  }
  const gap=g.position.distanceTo(target)
  if(first||gap>5||reduce)g.position.copy(target)
  else if(gap>.01)g.position.lerp(target,Math.min(1,dt*5.5,dt*2.21/gap))
  first=false
  const dx=g.position.x-prior.x,dz=g.position.z-prior.z,dist=Math.hypot(dx,dz)
  const run=dist>dt*.52&&dist<.45&&!show&&!reduce
  if(run)swing+=dist*Math.PI*2/.47
  wait=run?.36:Math.max(0,wait-dt)
  walk+=(clamp(dist/Math.max(.001,dt)/1.5,0,1)*Number(!show&&!reduce)-walk)*(1-Math.exp(-dt*11))
  const gx=cam.position.x-g.position.x,gz=cam.position.z-g.position.z
  const face=Math.atan2(gx,gz)
  const toward=run?Math.atan2(dx,dz):wait>0?heading:(together?-.825:show?.49:face)
  heading+=wrap(toward-heading)*(reduce?1:1-Math.exp(-dt*7))
  if(show&&!together)heading=.49
  if(together)heading=-.825
  g.rotation.y=heading
  g.visible=stage!=='select'&&Math.hypot(gx,gz)>.52
  shadow.position.set(g.position.x,.014,g.position.z);shadow.visible=g.visible
  const wave=stage==='hello'&&beat%6<2.38||hello>0||stage==='greet'&&beat<1.33
  const hold=story.gift<0||stage==='hello'||story.complete&&stage!=='give'?0:stage==='give'?1-T.MathUtils.smoothstep(beat,.38,.91):1
  gesture+=((!hold&&wave&&!reduce?1:0)-gesture)*(1-Math.exp(-dt*9))
  chat+=((!reduce&&show&&stage!=='give'&&beat<2.94?1:0)-chat)*(1-Math.exp(-dt*11))
  girl.update(tick,{hold,walk:reduce?0:walk,wave:gesture,happy:stage==='promise'?.24:.98,talk:chat,lookX:clamp(wrap(face-heading)*1.8,-1,1)*(together?-.22:1),lookY:together?.49:clamp((cam.position.y-1.17)*1.4,-.7,.7),phase:swing})
  girl.fruitPoint(hand)
  market.hands(receive)
  display.run(stage,story.selected,story.gift,beat,dt,t,reduce,hand,receive,story.complete,g.visible&&stage!=='hello')
  sky.position.copy(cam.position)
 }
 return story
}

// Single small lens pass for the close shots. Walk and exhibit views stay full resolution.
export function portraitLens(renderer){
 const v=new T.Vector2()
 let buffer
 const uniforms={picture:{value:null},distanceMap:{value:null},focal:{value:1},ratio:{value:new T.Vector2()},range:{value:2}}
 const plane=new T.Scene(),projection=new T.OrthographicCamera(-1,1,1,-1,0,1)
 const filter=new T.ShaderMaterial({uniforms,depthTest:false,depthWrite:false,
 vertexShader:'varying vec2 st;void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}',
 fragmentShader:`varying vec2 st;
 uniform sampler2D picture,distanceMap;
 uniform float focal,range;
 uniform vec2 ratio;
 void main(){
  float depth=texture2D(distanceMap,st).x;
  float z=(.055*160.)/(160.-depth*(160.-.055));
  float r=smoothstep(.14,1.,(z-focal)/z)*range;
  vec3 c=texture2D(picture,st).rgb;
  if(r>.36){
   vec2 dir=vec2(.62,.7846);
   for(int i=1;i<16;i++){
    dir=mat2(-.7374,.67549,-.67549,-.7374)*dir;
    c+=texture2D(picture,st+dir*ratio*r*sqrt(float(i)/15.)).rgb;
   }
   c*=.0625;
  }
  c=clamp(c*1.048-vec3(.006,.003,.003),.0,1.);
  gl_FragColor=vec4(c,1.);
  #include <colorspace_fragment>
 }`})
 plane.add(new T.Mesh(new T.PlaneGeometry(2,2),filter))
 return (world,camera,shot)=>{
  if(!renderer.capabilities.isWebGL2||shot==='walk'){renderer.render(world,camera);return}
  renderer.getDrawingBufferSize(v)
  if(!buffer){
   buffer=new T.WebGLRenderTarget(v.x,v.y,{samples:Math.min(4,renderer.capabilities.maxSamples),depthTexture:new T.DepthTexture(v.x,v.y,T.UnsignedIntType)})
   uniforms.picture.value=buffer.texture
   uniforms.distanceMap.value=buffer.depthTexture
  }
  if(v.x!==buffer.width||v.y!==buffer.height)buffer.setSize(v.x,v.y)
  const short=camera.aspect<.76
  uniforms.ratio.value.set(1/v.x,1/v.y)
  uniforms.focal.value=shot==='hello'?(short?2.3:2.07):shot==='promise'?(short?1.71:1.56):shot==='select'?Math.max(innerHeight<=610&&innerWidth>innerHeight?1.139:.81,.693/(Math.tan(camera.fov*Math.PI/360)*camera.aspect)):short?Math.max(3.36,1.72/camera.aspect):2.45
  uniforms.range.value=Math.min(v.x,v.y)*.0088
  renderer.setRenderTarget(buffer)
  renderer.clear();renderer.render(world,camera)
  renderer.setRenderTarget(null)
  renderer.render(plane,projection)
 }
}

