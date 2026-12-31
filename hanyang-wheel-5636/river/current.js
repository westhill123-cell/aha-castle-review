// Close-up water for the voyage. The walk and the sundial keep their own surface.
// The little mirror uses shared local geometry, never the town/shadows a second time.
export function makeCurrent(T,scene,water,touches){
 const bed=scene.getObjectByName('혜정교 물결')
 if(!bed?.material.uniforms.grain)throw new Error('개울의 수면을 찾지 못했어요.')
 const old=bed.material
 const buffer=new T.WebGLRenderTarget(16,16,{generateMipmaps:false,depthBuffer:true,stencilBuffer:false})
 buffer.texture.name='잎배와 오리의 물그림자'
 const mirror=new T.Scene(),deep=new T.Scene(),actors=[]
 const below=new T.WebGLRenderTarget(16,16,{generateMipmaps:false,depthBuffer:true,stencilBuffer:false})
 below.texture.name='잔물결 너머 피라미 떼'
 const invert=new T.Matrix4().makeScale(1,-1,1).setPosition(0,2*water,0)
 const ink=new T.Color(),size=new T.Vector2()
 const waves=touches.map(()=>new T.Vector3(0,0,10))
 const u={grain:old.uniforms.grain,glow:{value:buffer.texture},submerged:{value:below.texture},imageSize:{value:size},
  waves:{value:waves},clock:{value:0},boat:{value:new T.Vector3()}}
 const glass=new T.ShaderMaterial({
  uniforms:u,
  vertexShader:`varying vec2 pos; void main(){
   vec4 place=modelMatrix*vec4(position,1.);
   pos=place.xz;
   gl_Position=projectionMatrix*viewMatrix*place;
  }`,
  fragmentShader:`
   uniform sampler2D grain,glow,submerged;
   uniform vec2 imageSize;
   uniform vec3 waves[6],boat;
   uniform float clock;
   varying vec2 pos;
   float square(float x){return x*x;}
   float sat(float x){return clamp(x,0.,1.);}
   void main(){
    vec2 p=pos-vec2(0.,6.);
    float t=clock;
    float dist=length(cameraPosition-vec3(pos.x,-1.2,pos.y));
    float view=sat((cameraPosition.y+1.2)/dist);
    float reach=1.-smoothstep(4.,9.,dist);
    float bank=abs(p.y);
    float lee=smoothstep(2.4,3.47,abs(p.x));
    // Signals follow the ripples' world-space centres even when the camera is in motion.
    vec2 rings=vec2(0.);
    float rim=0.;
    for(int i=0;i<6;++i){
     float age=waves[i].z;
     if(age<1.36){
      vec2 delta=pos-waves[i].xy;
      float d=length(delta);
      float phase=d-.071-.61*age;
      float front=1.-smoothstep(.0,.103,abs(phase));
      float echo=1.-smoothstep(.01,.064,abs(phase+.101));
      float life=(1.-smoothstep(.17,1.33,age))*smoothstep(.005,.052,d);
      rings+=life*(front-echo*.63)*(delta/max(.018,d));
      rim+=life*(front*.12+echo*.06);
     }
    }
    // Each band has a distinct scale and advection rate. Distortion is weakest at the lip of the skiff.
    vec2 a0=vec2(p.x-.32*t,p.y);
    vec3 longwave=texture2D(grain,a0*vec2(.093,.157)).rgb-.5;
    vec3 chop=texture2D(grain,vec2(p.x*.357-t*.081,p.y*.14+t*.021)+.081*longwave.xy).rgb-.5;
    vec3 flow=texture2D(grain,vec2(p.x*.781-t*.229,p.y*.27)+.12*chop.yx).rgb-.5;
    float crest=sin(16.1*p.x+5.1*p.y-3.8*t+8.*longwave.x+3.1*chop.y);
    vec2 delta=vec2(.64*chop.x+.56*longwave.y+.38*flow.x,.61*flow.y+chop.y+.20*chop.x+.096*crest)+.85*rings.yx;
    vec2 warped=p+.22*delta;
    float d=abs(warped.y);
    float edge=smoothstep(.72,2.51,d+.38*longwave.x);
    float banks=smoothstep(1.52,2.39,d);
    // Deeper, cooler shadow between the stones. Pearly turquoise where light passes the rail.
    float vertical=.40+.35*longwave.x+.22*chop.x+.16*crest;
    float stripe=1.-smoothstep(.14,1.32,abs(warped.y+.05+.23*longwave.r));
    vec3 col=mix(vec3(.016,.30,.317),vec3(.123,.555,.53),vertical);
    col=mix(col,vec3(.28,.665,.68),stripe*(.16+.45*(1.-view)));
    col=mix(col,vec3(.024,.133,.152),edge*.73);
    col+=vec3(.106,.095,.018)*banks*smoothstep(-.26,.37,longwave.x+chop.y+.1);
    // A faint sandy bed with sunlit threads and pebbles in the shallows.
    vec2 bed=p+.049*delta;
    vec2 cells=texture2D(grain,bed*vec2(.298,.367)+.02*chop.rr).xy-.5;
    float dots=smoothstep(.065,.18,cells.x+.45*cells.y);
    col+=dots*vec3(.114,.078,.027)*(.43+edge)*view;
    float f=sin(10.1*bed.x+2.3*sin(6.9*bed.y-.72*t)+1.36*longwave.x+.97*t);
    float g=cos(9.6*bed.y+1.58*cos(5.3*bed.x+.9*t)+1.17*chop.x-.65*t);
    float lace=square(1.-smoothstep(.05,.47,abs(f-.62*g-.24)));
    col+=vec3(.162,.196,.122)*lace*reach*(.36+.56*longwave.y)*(.23+view);
    col+=vec3(.014,.041,.071)*(1.-view);
    // Reflections of tall, broken foliage. Wind catches the same side on both banks.
    float leaves=smoothstep(.02,.26,longwave.r+chop.y*.44);
    vec3 bankLight=mix(vec3(.024,.127,.125),vec3(.401,.325,.091),leaves);
    col=mix(col,bankLight,(.19+.45*edge)*edge);
    float column=1.-smoothstep(.10,.63,abs(abs(warped.y)-.735));
    float post=column*(1.-smoothstep(.21,.97,abs(abs(warped.x)-2.47)));
    float farbridge=1.-smoothstep(.6,2.72,abs(abs(warped.x)-18.5));
    col*=mix(vec3(.38,.55,.67),vec3(1.),lee)*(1.-.41*post-.33*farbridge);
    vec2 fromKeel=pos-boat.xy;
    float shelter=1.-smoothstep(.13,.54,length(fromKeel*vec2(.84,1.45)));
    // Screen coordinates in the same camera. Rendered as an RGBA cutout → glints stay above reflections.
    vec2 rc=gl_FragCoord.xy/imageSize;
    vec2 wiggle=(delta*vec2(.031,.066)+.015*rings.yx)*(1.-.72*shelter)*mix(.43,.99,reach);
    wiggle.x*=imageSize.y/imageSize.x;
    vec4 shine=texture2D(glow,clamp(rc+wiggle,.001,.999));
    float fresnel=.41+.31*(1.-view);
    col=mix(col,shine.rgb*vec3(.83,.95,.96),fresnel*shine.a);
    // The fish are refracted less than distant foliage. A separate, small
    // colour buffer avoids false dark silhouettes along reflected leaf edges.
    vec4 shoal=texture2D(submerged,clamp(rc+wiggle*.07,.001,.999));
    float clarity=.81+.085*view;
    col=col*(1.-clarity*shoal.a)+shoal.rgb*clarity;
    float blink=smoothstep(.921,.991,crest)*smoothstep(.055,.302,chop.y+flow.x+.12*longwave.y);
    float mote=smoothstep(.28,.48,chop.x+.74*flow.y+.22*longwave.x);
    float sun=(blink*.52+.84*mote)*(1.-shelter);
    col+=vec3(.77,.852,.702)*sun*(.28+.72*lee);
    col+=vec3(.532,.956,.854)*rim;
    col+=vec3(.08,.14,.13)*smoothstep(2.38,2.46,d);
    gl_FragColor=vec4(col,1.);
    #include <colorspace_fragment>
   }`
 })
 const profiles=new Map()
 function reflect(group,strength=1){
  group.traverse(mesh=>{
   if(!mesh.isMesh||mesh.material.transparent||mesh.userData?.noMirror)return
   const ref=mesh.material
   let flat=profiles.get(ref)
   if(!flat){
    flat=new T.MeshBasicMaterial({map:ref.map,color:ref.color?.clone()||0xffffff,side:T.DoubleSide,
      vertexColors:!!ref.vertexColors,toneMapped:false})
    flat.color.multiplyScalar(strength);profiles.set(ref,flat)
   }
   const copy=new T.Mesh(mesh.geometry,flat)
   copy.matrixAutoUpdate=false;copy.castShadow=false
   mirror.add(copy);actors.push({mesh,copy})
  })
 }
 let active=false
 function enter(){active=true;bed.material=glass}
 function exit(){active=false;bed.material=old}
 function render(renderer,cam,x,z,speed,time,still){
  if(!active)return
  renderer.getDrawingBufferSize(size)
  const scale=Math.min(.54,624/Math.max(size.x,size.y))
  const width=Math.max(2,Math.round(scale*size.x)),height=Math.max(2,Math.round(scale*size.y))
  if(buffer.width!==width||buffer.height!==height){
   buffer.setSize(width,height)
   const fishScale=Math.min(1,1110/Math.max(size.x,size.y))
   below.setSize(Math.max(2,Math.round(size.x*fishScale)),Math.max(2,Math.round(size.y*fishScale)))
  }
  u.clock.value=still?0:time
  u.boat.value.set(x,z,speed)
  for(let i=0;i<waves.length;i++){
   const r=touches[i]
   waves[i].set(r.m.position.x,r.m.position.z,time-r.born)
  }
  for(const {mesh,copy} of actors){
   copy.visible=mesh.visible
   if(!copy.visible)continue
   if(mesh.material.map!==copy.material.map){
    if(!!mesh.material.map!==!!copy.material.map)copy.material.needsUpdate=true
    copy.material.map=mesh.material.map
   }
   copy.matrix.multiplyMatrices(invert,mesh.matrixWorld);copy.matrixWorldNeedsUpdate=true
  }
  const target=renderer.getRenderTarget(),alpha=renderer.getClearAlpha()
  renderer.getClearColor(ink)
  try{
   renderer.setRenderTarget(buffer)
   renderer.setClearColor(0x001112,0)
   renderer.render(mirror,cam)
   renderer.setRenderTarget(below)
   renderer.setClearColor(0x000000,0)
   renderer.render(deep,cam)
  }finally{
   renderer.setRenderTarget(target)
   renderer.setClearColor(ink,alpha)
  }
 }
 return {enter,exit,render,reflect,submerged(mesh){deep.add(mesh)},
  discardSurfaces(clear,release){clear(mirror);clear(deep);release(buffer);release(below)}}
}
