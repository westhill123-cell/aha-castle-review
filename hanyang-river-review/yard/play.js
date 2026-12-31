import {playHeight as innerHeight} from '../dawn/viewport.js'
// 1434 장터. All movement, including wing and neck joints, is evaluated in metres.
export function makeYard({scene,THREE:T,ui,notify,save}){
 const {sin,cos,PI,hypot,abs,max,min,exp}=Math,tau=PI*2
 const clamp=(v,lo=0,hi=1)=>max(lo,min(hi,v)),ease=x=>{x=clamp(x);return x*x*(3-2*x)}
 const angle=(x,y)=>Math.atan2(sin(y-x),cos(y-x)),X=-1.24,Z=15.48
 const rig=new T.Group(),world=new T.Group(),flock=[],patches=[],sparks=[]
 world.name='한양 장터 · 닭 가족';scene.add(world)
 let age=0,feedAge=100,cam,active=false,drag=false,small=false,calm=false,foraging=false,compact=false
 let aimX=X,aimZ=Z,gesture,serial=0,trailSaved=false,afterMeal=false,callAt=-1,lastSpark=-10
 const mix=(a,b,u)=>a+(b-a)*u,approach=(a,b,rate,dt)=>mix(a,b,1-exp(-rate*dt))
 let seed=33547
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 function joint(p,x=0,y=0,z=0){
  const o=new T.Object3D();p.add(o);o.position.set(x,y,z)
  return o
 }
 // The plumage and the down share the scene's real sunlight and shadows. Warm
 // the low side gently. The upper end of a feather curls away from the shaft.
 const material=new T.MeshStandardMaterial({roughness:.83,vertexColors:true})
 material.onBeforeCompile=s=>{
  s.vertexShader='varying vec4 downUV;\n'+s.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   downUV=vec4(uv,position.z,smoothstep(.066,.085,length(instanceMatrix[0].xyz)));
  `)
  s.fragmentShader='varying vec4 downUV;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
   // Shallow scallops follow the plumage, staying quiet on the face. Fade
   // them below a few pixels instead of shimmering during the street walk.
   vec2 q=downUV.xy*vec2(27.,12.);
   float soft=downUV.w*(1.-smoothstep(.24,.87,downUV.z))*(1.-smoothstep(.11,.47,fwidth(q.y)));
   float row=floor(q.y),f=fract(q.x+row*.5)-.5;
   float edge=fract(q.y)-.255-1.23*f*f;
   float barbs=smoothstep(.31,.77,cos(q.x*20.+sin(q.y*1.83)));
   float crest=(1.-smoothstep(.015,.126,abs(edge)))*(.68+.32*barbs);
   float fuzz=1.-smoothstep(.04,.54,abs(dot(normal,normalize(vViewPosition))));
   outgoingLight+=diffuseColor.rgb*vec3(.083,.052,.04);
   outgoingLight*=1.+soft*(.035*barbs-.119*crest);
   outgoingLight+=downUV.w*.184*fuzz*vec3(1.,.64,.32);
   #include <opaque_fragment>
  `)
 }
 material.customProgramCacheKey=()=> 'yard-feathers-five'
 const parts=[[],[],[],[]]
 function oval(p,c,x,y,z,w,h,d,rz=0,rx=0,ry=0,set=max(w,h,d)>.143?0:1){
  const o=joint(p,x,y,z)
  o.scale.set(w,h,d);o.rotation.set(rx,ry,rz)
  parts[set].push([o,c])
  return o
 }
 // A feather grows towards +Z. Tilt the shaft first and then fan the tips out.
 function plume(p,c,x,y,z,w,h,d,rx=0,ry=0,rz=0){
  const o=oval(p,c,x,y,z,w,h,d,rz,rx,ry,3)
  o.rotation.order='YXZ'
  return o
 }
 function shade(p,w,d,y=.0038){
  const o=joint(p,0,y,0);o.scale.set(w,1,d);parts[2].push([o,0xffffff])
  return o
 }
 const colors=[
  [0xffefcb,0xfff9dc,0xb84723,0x883121,0xda2227],
  [0xffbb28,0xffefa4,0xf78418,0xffd35a,0xf8931c],
  [0xffdc62,0xfff6c8,0xf3a12a,0xffe87d,0xf4ab22],
  [0xb87343,0xffdfa2,0x773a26,0xec9645,0x743526],
  [0xffa120,0xffe88e,0xd8671b,0xffc13d,0xe96d16],
  [0xffe080,0xfff9da,0xe6a33a,0xffebaa,0xefaa32]
 ]
 // Separate head, jaw, eyelids, feathers, feet and tail. +Z points towards the bill.
 function bird(i,x,z,yaw){
  const hen=i===0
  const [body,belly,wing,tip,crest]=colors[i]
  const size=[1,.495,.45,.49,.466,.438][i],base=joint(rig,x,0,z)
  base.scale.setScalar(size)
  shade(base,.455,.509)
  const hip=joint(base,0,.304),tail=joint(hip,0,.096,-.213)
  oval(hip,body,0,.003,-.038,.239,.219,.303,.01,.035)
  oval(hip,belly,0,-.038,.078,.21,.169,.211)
  for(let j=-2;j<=2;j++){
   const q=hen?.968:.556
   const plumage=hen?[0x49303e,0x813626,0x4d2936,0x813626,0x49303e][j+2]:j?tip:wing
   plume(tail,plumage,j*.055*q,(.095-.019*abs(j))*q,-(.119+.025*abs(j))*q,
     .073*q,.052*q,(.205-.011*abs(j))*q,-.86+.101*abs(j),PI-.165*j,.114*j)
   if(hen)plume(tail,j?0xc96032:0xc24a22,j*.047,.113-.014*abs(j),-.044-.024*abs(j),
    .052,.041,.12,-1.01+.128*abs(j),PI-.183*j)
  }
  // The head has its own shoulder-space pivot. A chick keeps its gaze on the
  // grain while the body bobs, and the beak can close exactly around a kernel.
  const neck=joint(base,0,.509,.152),face=joint(neck),jaw=joint(face,0,-.052,.195)
  neck.rotation.order='YXZ'
  const h=hen?1:1.105
  face.scale.setScalar(h)
  oval(face,body,0,0,0,.219,.206,.205)
  oval(face,belly,0,-.073,.096,.185,.128,.124)
  // A scalloped ruff, cheek down and distinct crown markings read from behind too.
  for(let j=-2;j<=2;j++){
   const a=j*.38
   plume(hip,j%2?belly:body,.191*sin(a),.078,.205*cos(a),
    .066,.042,.134,1.16,a,.06*j)
  }
  if(hen){
   for(let j=-1;j<=1;j++)oval(face,crest,.012*j,.229-abs(j)*.031,j*.072-.022,.048,j?.082:.103,.058,-.09,-.24*j)
   for(let j of [-1,1])oval(face,0xd02d26,.024*j,-.134,.184,.032,.066,.031,-.156*j)
   for(let j=-3;j<=3;j++){
    const a=j*.38
    plume(hip,j%2?0xecaf5a:0xffcf82,.21*sin(a),.101,.221*cos(a),.029,.018,.069,1.17,a)
   }
  }else{
   const n=i===4?1:i===2?2:3
   for(let j=0;j<n;j++){
    const a=j-(n-1)/2
    plume(face,j===0?crest:tip,a*.039,.199-.009*abs(a),-.021,.039,.032,
     .055+(i===4?.011:0),-.859+.142*abs(a),PI-.692*a)
   }
   if(i===3||i===5){
    for(let j=-1;j<=1;j++)oval(face,i===3?0x773723:0xffba49,j*.054,.182-abs(j)*.007,-.054,.023,.017,.082,0,-.31,.22*j)
    oval(hip,i===3?0x793d25:0xf4b550,0,.193,-.119,.051,.021,.123,0,-.32)
   }
  }
  plume(face,0xf78613,0,-.032,.234,.069,.035,.077,.145)
  plume(face,0xffb52a,0,-.023,.239,.058,.029,.068,.179)
  plume(jaw,0x9c381b,0,-.003,.046,.053,.01,.051)
  plume(jaw,0xf27310,0,-.014,.042,.054,.021,.051,-.05)
  const eyes=[],wings=[],feet=[]
  for(let s of [-1,1]){
   const eye=joint(face,.102*s,.015,.171);eye.rotation.y=.45*s;eyes.push(eye)
   oval(eye,0x572416,0,0,0,.044,.055,.021)
   const pupil=joint(eye)
   oval(pupil,0x25151b,0,.006,.005,.039,.047,.021)
   oval(pupil,0xc57435,0,-.026,.016,.02,.01,.007)
   oval(pupil,0xfffffa,-.012,.021,.024,.013,.014,.007)
   oval(pupil,0xffedbb,.013,.001,.025,.005,.005,.003)
   eye.pupil=pupil
   const lid=joint(face,.103*s,.015,.172)
   lid.rotation.y=.46*s;eye.lid=lid
   for(let k=-1;k<=1;k++)oval(lid,0x562516,k*.017,.009-.007*abs(k),.011,.019,.007,.008,-k*.58)
   oval(face,hen?0xf1834b:0xff8960,.139*s,-.05,.167,.036,.016,.009,-.099*s,0,.745*s)
   if(hen)oval(face,0x8f4827,.114*s,.085,.142,.032,.007,.01,-.11*s,0,.585*s)
   else for(let j=0;j<2;j++)plume(face,j?belly:body,.174*s,-.074+j*.036,.039,
    .035,.033,.072,-.136+j*.243,PI-s*.61)
   const w=joint(hip,s*.212,.059,-.018)
   wings.push(w)
   oval(w,wing,s*.017,-.047,-.017,.072,.143,.2,0,-.887)
   const flight=[]
   for(let j=0;j<4;j++){
    const c=hen?[0xfda953,0xee8839,0xd5612b,0xa73d23][j]:j<2?tip:wing
    const feather=plume(w,c,s*(.057-.002*j),-.115+j*.024,.069-.064*j,
     .047,.065,.117-.004*j,.98-.173*j,PI-s*.115,-.027*s)
    flight.push(feather)
    if(j<3)plume(w,hen?0xffc575:tip,s*(.081-.008*j),-.049+.017*j,.054-.053*j,
     .024,.034,.059,.96-.146*j,PI-.107*s)
   }
   w.flight=flight
   const foot=joint(base,s*.099,0,0)
   const leg=oval(base,0xe87213,s*.099,.09,0,.023,.106,.024)
   for(let j=-1;j<=1;j++)oval(foot,0xf88d16,j*.031,.018,.047,.018,.018,.074,0,0,j*.59)
   oval(foot,0xe47016,0,.021,-.016,.021,.017,.042)
   const contact=shade(base,.101,.119)
   feet.push({foot,leg,contact,s})
  }
  const b={base,hip,tail,neck,jaw,eyes,wings,feet,size,i,x,z,yaw,v:0,phase:i*1.4,
   goalX:x,goalZ:z,homeX:x,homeZ:z,look:yaw,roam:1.66+i*.47,delight:10,h,
   reach:(.327+.205*h)*size,shadow:shade(base,.16,.18),
   ready:0,next:i%2,swing:null,meal:null,peck:0,dip:0,glance:0,turn:0,stride:0,
   speed:[.9,1.24,1.075,1.37,1.17,1.029][i],tempo:[.476,.362,.42,.345,.39,.438][i]}
  flock.push(b)
 }
 bird(0,X-.483,Z-.323,.65)
 bird(1,X-.87,Z+.295,.83)
 bird(2,X-.19,Z+.537,.45)
 bird(3,X+.818,Z+.249,-.85)
 bird(4,X+.31,Z+.16,-.37)
 bird(5,X+.55,Z-.443,-1.1)
 // Fixed-size pool. Dots survive a drag and unrelated pecks can happen in parallel.
 for(let j=0;j<14;j++){
  const grains=[]
  for(let k=0;k<3;k++){
   const o=joint(rig,0,-3,0),r=.022+rand()*.007
   oval(o,[0xffc233,0xfff0af,0xf49018][k],0,0,0,r,.69*r,r*1.39,rand()*.63,0,rand()*4)
   grains.push({o,r})
  }
  patches.push({grains,born:-100,owner:null,idea:null,shadow:shade(rig,.146,.126)})
 }
 for(let j=0;j<2;j++){
  const o=joint(rig,0,-3,0)
  for(let s of [-1,1])oval(o,0xec3453,s*.015,0,0,.027,.047,.018,-s*.59)
  sparks.push({o,life:5})
 }
 // Real footfalls leave a few soft prints on the dirt and fade as the family
 // moves on. Reuse the contact-shadow pass, including its depth test.
 const prints=Array.from({length:24},()=>({o:shade(rig,.1,.1,-3),born:-20}))
 let imprint=0
 function footprint(b,f){
  if(!active||calm||b.v<.264||hypot(f.x-b.lastStepX,f.z-b.lastStepZ)<.251*b.size)return
  const p=prints[imprint++%prints.length],r=b.size
  b.lastStepX=f.x;b.lastStepZ=f.z
  p.born=age;p.o.rotation.y=f.yaw
  p.o.position.set(f.x+.034*r*sin(f.yaw),.0028,f.z+.034*r*cos(f.yaw))
  p.o.scale.set(.114*r,2.9,.114*r)
 }
 const patch=new T.ShaderMaterial({
  transparent:true,depthWrite:false,
  // For a horizontal patch Y scale is free to carry per-instance opacity.
  vertexShader:'varying vec2 st;varying float shade;void main(){st=uv*2.-1.;shade=instanceMatrix[1][1];gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}',
  fragmentShader:`
   varying vec2 st;
   varying float shade;
   void main(){
    float t=1.-smoothstep(.0,1.,length(st));
    float alpha=.518*shade*t*t;
    if(shade>=2.){
     vec2 p=vec2(abs(st.x),-st.y);
     float centre=length(vec2(p.x*7.,(p.y-.149)*1.52));
     vec2 a=mat2(.78,.63,-.63,.78)*p-vec2(.213,.126);
     float side=length(a*vec2(7.84,1.72));
     float heel=length((p+vec2(0.,.378))*vec2(5.9,3.67));
     alpha=(shade-2.)*.323*(1.-smoothstep(.49,1.12,min(centre,min(side,heel))));
    }
    gl_FragColor=vec4(.278,.114,.047,alpha);
   }
  `
 })
 function shell(j){
  if(j===2)return new T.PlaneGeometry(2,2).rotateX(-PI/2)
  const g=j===0?new T.SphereGeometry(1,20,14):j===1?new T.SphereGeometry(1,10,7):new T.SphereGeometry(1,11,8)
  const p=g.attributes.position,cs=[]
  for(let n=0;n<p.count;n++){
   const x=p.getX(n),y=p.getY(n),z=p.getZ(n)
   if(j===3){
    const k=.993-.149*z
    p.setXYZ(n,x*k,y*k+.128*z*z,z)
   }
   const shade=j===3?.136*(1-abs(y))+.08*(z+1):.189*max(0,-y)
   cs.push(1-shade*.58,1-shade*.91,1-shade)
  }
  if(j===3)g.computeVertexNormals()
  g.setAttribute('color',new T.Float32BufferAttribute(cs,3))
  return g
 }
 const sets=parts.map((items,j)=>{
  const g=shell(j)
  const mesh=new T.InstancedMesh(g,j===2?patch:material,items.length)
  mesh.castShadow=mesh.receiveShadow=j!==2
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
  if(j!==2)items.forEach(([o,c],i)=>mesh.setColorAt(i,new T.Color(c)))
  world.add(mesh)
  return mesh
 })
 function sync(){
  rig.updateMatrixWorld(true)
  for(let j=0;j<sets.length;j++){
   const mesh=sets[j],items=parts[j]
   for(let k=0;k<items.length;k++)mesh.setMatrixAt(k,items[k][0].matrixWorld)
   mesh.instanceMatrix.needsUpdate=true
   // The flock can separate, feed, jump, and cross between the light and the
   // camera. Refresh the bounds from all instances after the latest animation.
   mesh.computeBoundingSphere()
  }
 }
 const ripple=new T.Mesh(new T.RingGeometry(.932,1,64),new T.MeshBasicMaterial({
  color:0xfff8be,transparent:true,depthWrite:false,side:T.DoubleSide
 }))
 ripple.rotation.x=-PI/2;ripple.visible=false;world.add(ripple)
 const launch=new T.Vector3()
 let lastX=X,lastZ=Z,groundFront=.73
 const bend=x=>max(0,1-abs(x))
 const yLimit=()=>min(.795,groundFront+.015)
 // Leave room for a raised wing or tail, even at the near edge of a portrait shot.
 const side=(b,z)=>small?1.363-.39*(z-Z)-.722*b.size:1.594-.372*(z-Z)-.373*b.size
 function inside(b,x,z){
  return abs(x-X)<side(b,z)&&z>Z-(b.i?1.037:.914)&&z<Z+yLimit()-(b.i?.04:.115)
 }
 function release(b){
  if(b.meal)b.meal.owner=null
  b.meal=null;b.peck=0;b.bites=0;b.down=false
 }
 function vanish(p){
  if(p.owner)release(p.owner)
  p.born=-100;p.idea=null;p.shadow.position.y=-3
  for(const g of p.grains)g.o.position.y=-3
 }
 // Three kernels, not three destinations. The neck finds each kernel in turn.
 function drop(x,z,u,v,along,delay){
  let p=null
  for(const q of patches){
   if(q.owner)continue
   if(hypot(q.x-x,q.z-z)<.103&&age-q.born<4.6){p=q;break}
   if(!p||q.born<p.born)p=q
  }
  if(!p)return
  p.x=x;p.z=z;p.born=age-delay;p.idea=gesture;p.index=0;p.along=along
  p.u=u;p.v=v;p.lx=launch.x;p.ly=launch.y;p.lz=launch.z
  const theta=rand()*tau
  for(let k=0;k<3;k++){
   const g=p.grains[k],a=theta+2.094*k
   g.x=x+.051*sin(a);g.z=z+.042*cos(a)
   g.lag=.026*k;g.lift=.069+rand()*.069;g.eaten=-100
   g.o.position.set(x,.068,z);g.o.scale.setScalar(.58)
  }
 }
 function scatter(x,z,swipe){
  // Resample by distance, not by the number or frame rate of pointer events.
  const d=hypot(x-lastX,z-lastZ)
  if(swipe&&d<.158)return false
  if(!swipe){
   gesture={id:++serial,hits:[],line:false,start:age}
   const hen=flock[0],spot=x-X
   const sign=abs(spot)<.394?(hen.x>X?1:-1):spot<0?1:-1
   const farEdge=abs(spot)>.691&&z<Z-.461
   hen.watchX=farEdge?X+sign*.117:X+clamp(spot+sign*.953,-.826,.826)
   hen.watchZ=farEdge?Z-.316:Z+clamp(z-Z-.747,-.803,-.285)
   drop(x,z,x,z,false,0)
   const flip=serial%2?1:-1
   for(const k of [-1,1]){
    const dx=.354*k,dz=.093*flip*k
    let sx=x+dx,sz=z+dz
    if(abs(sx-X)>(small?.929:1.214)){
     sx=x-dx*.207;sz=z+(z>Z?-.342:.342)
    }
    if(sz>Z+groundFront-.06||sz<Z-.785)sz=z-dz
    drop(sx,sz,x,z,false,0)
   }
   // A quick second tap can split the family, even while the first group eats.
   for(const b of flock)if(!b.meal){
    const howFar=hypot(b.x-x,b.z-z)
    const guide=serial%3===2&&howFar<.963&&z>Z-.65
    b.ready=age+(b.i?[0,.045,.124,.019,.066,.128][b.i]+howFar*.083:guide?.009:.27)
    b.listen=age+.084*b.i
   }
  }else{
   gesture.line=true
   // A long stroke grows while the chicks are travelling. Let a distant runner
   // notice the seeds that just fell beside it. Never interrupt an actual bite.
   for(const b of flock)if(b.meal&&!b.peck&&b.meal.idea===gesture){
    const toGo=hypot(b.goalX-b.x,b.goalZ-b.z)
    if(toGo>.513&&hypot(x-b.x,z-b.z)+.097<toGo){release(b);b.ready=age+.031}
   }
   const n=max(1,Math.round(d/.196))
   for(let k=1;k<=n;k++){
    const px=mix(lastX,x,k/n),pz=mix(lastZ,z,k/n)
    drop(px+(rand()-.5)*.053,pz+(rand()-.5)*.053,px,pz,true,0)
   }
  }
  lastX=x;lastZ=z;aimX=x;aimZ=z;feedAge=0;callAt=-1;foraging=true
  ripple.position.set(x,.012,z)
 }
 function finishBite(b,p){
  const g=p.grains[p.index]
  g.eaten=age;b.down=true;b.lift=g
  // One continuous stroke and two different chicks at separated touch locations.
  // The initial handful alone and two separate taps never make a trail.
  const idea=p.idea
  if(!trailSaved&&b.i&&idea){
   const hits=idea.hits
   // A handful fans out. Check the actual grains as well as the stroke so
   // adjacent pecks on its edge cannot count as two separate feeding places.
   if(idea.line&&hits.some(h=>h.i!==b.i&&(p.along||h.along)&&
      hypot(h.u-p.u,h.v-p.v)>.375&&hypot(h.x-g.x,h.z-g.z)>.32)){
    trailSaved=true;save?.({chickTrail:1})
   }else if(!hits.some(h=>h.i===b.i&&hypot(h.x-g.x,h.z-g.z)<.04)){
    if(hits.length===48)hits.shift()
    hits.push({i:b.i,u:p.u,v:p.v,x:g.x,z:g.z,along:p.along})
   }
  }
 }
 function pleased(b){
  b.delight=0
  if(calm||age-lastSpark<1.18||!b.i)return
  const s=sparks.find(p=>p.life>1)
  if(!s)return
  // Prefer responses on open ground so the flock's faces stay visible.
  for(const a of flock)if(a!==b&&a.z<b.z&&a.z>b.z-1.32&&abs(a.x-b.x)<.32*a.size+.067)return
  lastSpark=age;s.life=0;s.x=b.x;s.z=b.z;s.y=.957*b.size
 }
 function particles(dt){
  ripple.visible=feedAge<.493&&!calm&&!gesture?.line
  if(ripple.visible){
   ripple.scale.setScalar(.052+.319*ease(feedAge/.493))
   ripple.material.opacity=.811*(1-ease((feedAge-.089)/.403))
  }
  for(const p of patches){
   if(!p.idea)continue
   const elapsed=age-p.born
   if(!p.owner&&elapsed>5.65){vanish(p);continue}
   const fade=p.owner?1:1-ease((elapsed-5.09)/.56)
   p.shadow.position.set(p.x,.003,p.z)
   const t=fade*(calm?1:ease(elapsed/.236))
   p.shadow.scale.set(.166,.36*t,.143)
   for(const g of p.grains){
    const a=elapsed-g.lag
    if(g.eaten>0){
     const u=clamp((age-g.eaten)/.16)
     // The beak lifts the kernel, then closes. Never shrink food before contact.
     if(u>=1){g.o.position.y=-3;continue}
     g.o.scale.setScalar(1-ease(u));continue
    }
    const u=calm?1:ease(a/.259),v=calm?1:clamp(a/.238)
    const hop=calm?0:g.lift*(sin(PI*v)+.29*sin(PI*clamp((a-.238)/.111)))
    g.o.position.set(mix(p.lx,g.x,u),g.r*.648+p.ly*(1-u)+hop,mix(p.lz,g.z,u))
    g.o.scale.setScalar(fade*(calm?1:.52+.48*ease(a/.111)))
   }
  }
  for(const p of prints){
   if(calm||!active||age-p.born>1.927){p.o.position.y=-3;continue}
   p.o.scale.y=2+.913*(1-ease((age-p.born-.448)/1.449))
  }
  for(const p of sparks){
   const u=p.life+=dt
   if(u<1){
    const hen=flock[0]
    if(hen.z<p.z+.261&&abs(hen.x+hen.hx-p.x)<.312)p.life=1
   }
   if(calm||p.life>=1){p.o.position.y=-3;continue}
   p.o.position.set(p.x,p.y+.036+.248*u,p.z)
   p.o.rotation.set(-.437,0,.136*sin(u*7))
   p.o.scale.setScalar(.031+ease(u/.147)*(1-ease((u-.5)/.46)))
  }
 }
 // Reserve a standing place as well as a meal. Prefer a short route with an
 // open view of the face, keeping other lowered heads and shoulders clear.
 const dirs=Array.from({length:16},(_,k)=>[sin(k*PI/8),cos(k*PI/8)])
 function reserve(b){
  let win=Infinity,best=null,bx=0,bz=0
  for(const p of patches){
   if(!p.idea||p.owner||age-p.born>4.862)continue
   const distance=hypot(b.x-p.x,b.z-p.z)
   if(drag&&age-gesture.start<.322&&distance>.86||distance>1.427&&age-p.born<.668)continue
   const centre=!b.i&&!p.idea.line&&abs(p.u-p.x)<.2
   const baseCost=.16*(age-p.born)+(p.idea===gesture?0:.125)+(centre?.362:0)
   for(const [sx,sz] of dirs){
    const gx=p.x-sx*b.reach,gz=p.z-sz*b.reach
    if(!inside(b,gx,gz))continue
    const dist=hypot(gx-b.x,gz-b.z)
    let cost=baseCost+.936*dist+(b.i?.321:.499)*(1-sz)
    if(!b.i&&(sz<-.3||p.z<Z-.612))continue
    if(cost>win||!b.i&&gz>Z-.241)continue
    const hx=gx+.331*sx*b.size,hz=gz+.331*sz*b.size
    for(const a of flock){
     if(a===b)continue
     if(!a.meal){
      if(!a.i&&a.watchX!==undefined){
       const near=hypot(a.watchX-gx,a.watchZ-gz)
       cost+=2.277*max(0,.619-near)
      }
      cost+=.107*max(0,1-hypot(a.x-gx,a.z-gz)/(.386*(a.size+b.size)))
      continue
     }
     const ax=a.goalX,az=a.goalZ,ox=ax+.331*sin(a.look)*a.size,oz=az+.331*cos(a.look)*a.size
     const sum=a.size+b.size,r=hypot(ax-gx,az-gz)
     if(r<.371*sum||hypot(hx-ox,hz-oz)<.311*sum||
       hypot(ax-hx,az-hz)<.315*a.size+.226*b.size||hypot(ox-gx,oz-gz)<.315*b.size+.226*a.size){
      cost=Infinity;break
     }
     // Weight screen-space separation, especially with the hen in front.
     cost+=1.48*max(0,.376*sum-hypot(ax-gx,.51*(az-gz)-.366*(a.size-b.size)))
    }
    if(cost<win){win=cost;best=p;bx=gx;bz=gz}
   }
  }
  if(!best)return false
  b.meal=best;best.owner=b;b.assigned=age;b.goalX=bx;b.goalZ=bz;b.follow=false
  b.look=Math.atan2(best.x-bx,best.z-bz);b.bites=0;b.peck=0;b.down=false
  return true
 }
 function forage(b,dt){
  const p=b.meal
  if(!p){
   if(feedAge<4.92&&age>=b.ready){
    if(!reserve(b))b.ready=age+.126
   }
   return
  }
  if(!b.peck){
   const dist=hypot(b.x-b.goalX,b.z-b.goalZ)
   if(dist<.022&&abs(angle(b.yaw,b.look))<.101&&age-p.born>.337){
    b.peck=.00001;b.v=0
   }else if(age-b.assigned>2.98){
    release(b);b.ready=age+.207
   }
   return
  }
  b.peck+=dt/b.tempo
  if(!b.down&&b.peck>=.436)finishBite(b,p)
  if(b.peck>=1){
   p.index++;b.bites++;b.down=false
   if(p.index===3){
    vanish(p);pleased(b)
    b.ready=age+.288+.034*b.i
   }else b.peck-=.9999
  }
 }
 // The youngest copies a sibling. Other chicks approach the rim and keep
 // watching until another portion lands. A hen calls the family back together.
 const family=[[0,-.272],[-.643,.039],[-.319,.537],[.683,.17],[.183,.493],[.537,-.448]]
 function gather(){
  callAt=age;foraging=false;afterMeal=true
  const sign=aimX<X?-1:1,shift=clamp((aimX-X)*.259,-.168,.168)
  for(const b of flock)b.slot=-1
  // Give the close sibling the shelter of the wing. Sorting the other perches
  // by proximity avoids the whole group trading sides on every second feed.
  for(const k of [0,5,1,3,2,4]){
   const x=X+shift+sign*family[k][0],z=Z+family[k][1]
   let who,dist=Infinity
   for(const b of flock){
    if(b.slot!==-1||Boolean(k)!==Boolean(b.i))continue
    const d=hypot(x-b.x,z-b.z)
    if(d<dist){who=b;dist=d}
   }
   who.slot=k;who.nestX=x;who.nestZ=z
  }
 }
 function choose(b){
  if(b.meal)return
  const {i}=b
  const hen=flock[0]
  if(!active&&compact){
   b.goalX=b.streetX;b.goalZ=b.streetZ
   b.look=clamp((X-b.x)*.663,-.492,.711)
   return
  }
  if(foraging){
   const next=i===5?flock[3]:i===2?flock[1]:hen
   const follow=i>0&&!!next.meal&&i%3===2&&b.delight>.286
   const tx=follow?next.x:aimX,tz=follow?next.z:aimZ
   if(age<b.listen||b.delight<.219){
    b.goalX=b.x;b.goalZ=b.z
   }else if(!i){
    // Watch from behind the feeding patch, in view of the chicks.
    b.goalX=gesture?.line?X+clamp((b.watchX-X)*.796,-.745,.745):b.watchX
    b.goalZ=gesture.line?Z-.892:b.watchZ
   }else{
    const dx=tx-b.homeX,dz=tz-b.homeZ,r=hypot(dx,dz)||1
    const stay=follow?.511:.818
    const go=clamp((r-stay)/r,0,follow?.696:.326)
    b.goalX=b.homeX+dx*go;b.goalZ=b.homeZ+dz*go
    if(!hen.meal&&b.goalZ<hen.goalZ+.164&&abs(b.goalX-hen.goalX)<.54){
     b.goalX=clamp(hen.goalX+(b.homeX>hen.goalX?.593:-.593),X-.938,X+.938)
    }
   }
   const facing=Math.atan2(tx-b.x,tz-b.z)
   b.look=b.delight<.26?clamp((X-b.x)*.67,-.74,.74):i?facing:clamp(facing,-1.099,1.099)
   b.follow=follow
   return
  }
  b.follow=false
  if(callAt>=0&&age-callAt<4.53){
   const elapsed=age-callAt
   if(elapsed<.087*i){
    b.goalX=b.x;b.goalZ=b.z;b.look=Math.atan2(hen.x-b.x,hen.z-b.z)
   }else{
    b.goalX=b.nestX;b.goalZ=b.nestZ
    b.look=i?clamp((hen.nestX-b.goalX)*.669,-.67,.67):.083*(aimX<X?-1:1)
   }
   b.roam=age+.19+i*.118
  }else if(age>=b.roam){
   const wandering=calm?0:1
   b.roam=age+2.357+rand()*2.173
   b.goalX=b.homeX+wandering*(rand()-.5)*.174
   b.goalZ=b.homeZ+wandering*(rand()-.5)*.206
   b.look=clamp((X-b.x)*.671+(rand()-.5)*.81*wandering,-.83,.83)
  }
 }
 function walk(b,dt){
  if(b.peck)return
  let dx=b.goalX-b.x,dz=b.goalZ-b.z
  const r=hypot(dx,dz),feeding=!!b.meal
  let yaw=r>.031?Math.atan2(dx,dz):b.look
  // Steer around a neighbour instead of pushing through it. Claimants already
  // pecking remain planted, so later arrivals take the outside of the bend.
  if(r>.118){
   const ux=dx/r,uz=dz/r
   let turn=0
   for(const a of flock){
    if(a===b)continue
    const ax=a.x-b.x,az=a.z-b.z
    const front=ax*ux+az*uz,lateral=ax*uz-az*ux
    const clearance=(b.size+a.size)*.334
    if(front<.001||front>min(r-.01,clearance+.185)||abs(lateral)>=clearance)continue
    const weigh=clamp(1-abs(lateral)/clearance)*clamp((clearance+.19-front)/.153)
    turn+=(lateral>0?-1:1)*weigh*1.27
   }
   if(turn){
    yaw+=clamp(turn,-1.216,1.216)
    dx=r*sin(yaw);dz=r*cos(yaw)
   }
  }
  if(!feeding&&b.stall>.275)yaw=b.look
  const error=angle(b.yaw,yaw)
  const maxTurn=dt*(calm?4.72:feeding?(b.i?8.34:6.34):5.72)
  b.turn=clamp(error,-maxTurn,maxTurn)
  b.yaw+=b.turn
  const urgency=callAt>=0&&age-callAt<2.898||!b.i&&feedAge<1.3||!active&&compact
  const vmax=b.speed*(feeding?1:b.follow?.811:urgency?.784:active?.514:.376)*(calm?.774:1)
  const want=abs(error)>1.066||r<.009||(!feeding&&b.stall>.275)?0:min(vmax,r*8.71)
  b.v=approach(b.v,want,15,dt)
  const step=min(b.v*dt,r)
  if(r>.004){b.x+=dx*step/r;b.z+=dz*step/r}
 }
 // A round torso alone lets two lowered heads pass through one another.
 // Reserve their actual height too, so the hen can still look over a chick.
 function displace(a,b,dx,dz,dy,clear,ratio){
  const d2=dx*dx+dz*dz,target=clear*clear-dy*dy
  if(d2>target||d2<1e-10)return
  const amt=min(.014,Math.sqrt(target)-Math.sqrt(d2))/Math.sqrt(d2)
  b.x+=dx*amt*(1-ratio);b.z+=dz*amt*(1-ratio)
  a.x-=dx*amt*ratio;a.z-=dz*amt*ratio
 }
 function separate(dt){
  const maxStep=dt*1.846
  for(const b of flock){
   const n=b.neck.position,s=b.size,c=cos(b.yaw),u=sin(b.yaw)
   b.hx=(n.x*c+n.z*u)*s;b.hz=(n.z*c-n.x*u)*s
   b.hy=n.y*s;b.head=.236*b.h*s;b.crowd=0
   b.claim=b.meal?clamp((.287-hypot(b.goalX-b.x,b.goalZ-b.z))/.234):0
   if(b.claim){
    b.beakX=.391*s*sin(b.look);b.beakZ=.391*s*cos(b.look)
   }
  }
  for(let pass=0;pass<5;pass++){
   for(let i=0;i<flock.length;i++){
    const b=flock[i]
    for(let j=0;j<i;j++){
     const a=flock[j],dx=b.x-a.x,dz=b.z-a.z
     if(abs(dx)+abs(dz)>(a.size+b.size)*.943||a.peck&&b.peck)continue
     if(!pass){
      const tx=dx+b.hx-a.hx,tz=dz+b.hz-a.hz,ty=b.hy-a.hy,dist=hypot(tx,ty,tz)
      const strain=clamp((a.head+b.head+.064-dist)/.074)
      if(strain>0&&dist>.0001){
       a.crowd=max(a.crowd,strain*clamp((tx*a.hx+tz*a.hz)/(.109*a.size*dist)))
       b.crowd=max(b.crowd,strain*clamp((-tx*b.hx-tz*b.hz)/(.109*b.size*dist)))
      }
     }
     let ratio=a.peck?0:b.peck?1:a.meal&&!b.meal?.115:b.meal&&!a.meal?.885:b.size/(a.size+b.size)
     // A bird at the boundary cannot yield. The approaching bird goes around.
     if(!a.peck&&!b.peck){
      if(dz<-.04&&b.z<Z-1.004||dz>.04&&b.z>Z+yLimit()-.043)ratio=1
      else if(dz>.04&&a.z<Z-1.004||dz<-.04&&a.z>Z+yLimit()-.043)ratio=0
     }
     displace(a,b,dx,dz,0,(a.size+b.size)*.337,ratio)
     if(pass>=3)continue
     displace(a,b,b.x-a.x+b.hx-a.hx,b.z-a.z+b.hz-a.hz,b.hy-a.hy,a.head+b.head,ratio)
     if(a.claim)displace(a,b,b.x-a.x+b.hx-a.beakX,b.z-a.z+b.hz-a.beakZ,b.hy-.292*a.size,
      (.304*a.size+b.head)*a.claim,ratio)
     if(b.claim)displace(a,b,b.x-a.x+b.beakX-a.hx,b.z-a.z+b.beakZ-a.hz,a.hy-.292*b.size,
      (.304*b.size+a.head)*b.claim,ratio)
     displace(a,b,b.x-a.x+b.hx,b.z-a.z+b.hz,b.hy-.282*a.size,.271*a.size+b.head,ratio)
     displace(a,b,b.x-a.x-a.hx,b.z-a.z-a.hz,a.hy-.282*b.size,.271*b.size+a.head,ratio)
    }
   }
   for(const b of flock){
    b.z=clamp(b.z,Z-1.047,Z+yLimit())
    const width=side(b,b.z)
    b.x=clamp(b.x,X-width,X+width)
    const dx=b.x-b.startX,dz=b.z-b.startZ,d=hypot(dx,dz)
    if(d>maxStep){b.x=b.startX+dx*maxStep/d;b.z=b.startZ+dz*maxStep/d}
   }
  }
 }
 const axisY=new T.Vector3(0,1,0),shin=new T.Vector3()
 // Track both feet in yard coordinates. A planted foot keeps its world-space
 // point as the hips turn. Move only the free leg to the next foothold.
 function strides(b,dt){
  const {size:s,feet,x,z,yaw}=b,S=sin(yaw),C=cos(yaw)
  const speed=dt?hypot(x-b.startX,z-b.startZ)/dt:0
  if(speed<.062&&b.v>.13||b.stall>.275)b.stall=(b.stall||0)+dt
  else b.stall=0
  if(b.stall>1.21||b.meal)b.stall=0
  let lag=.084,gofor=null
  for(const f of feet){
   const atX=x+C*s*.099*f.s,atZ=z-S*s*.099*f.s
   if(f.x===undefined){f.x=atX;f.z=atZ;f.yaw=yaw;f.lift=0}
   const drift=hypot(atX-f.x,atZ-f.z)/s
   const strain=drift+.073*abs(angle(f.yaw,yaw))+.014*(feet[b.next]===f)
   if(!b.swing&&strain>lag){lag=strain;gofor=f}
  }
  if(gofor){
   const f=b.swing=gofor
   f.u=0;f.fromX=f.x;f.fromZ=f.z;f.fromYaw=f.yaw
   f.duration=.146
   b.next=f.s===1?0:1
  }
  const f=b.swing
  if(f){
   f.duration=min(f.duration,clamp(.199*s/max(.371*s,speed),.063,.146))
   const reach=min(.162*s,speed*f.duration*.679)
   f.u=min(1,f.u+dt/f.duration)
   const q=ease(f.u)
   f.x=mix(f.fromX,x+C*s*.099*f.s+reach*S,q)
   f.z=mix(f.fromZ,z-S*s*.099*f.s+reach*C,q)
   f.yaw=f.fromYaw+angle(f.fromYaw,yaw)*q
   f.lift=(calm?.037:.069)*sin(PI*f.u)
   if(f.u===1){footprint(b,f);b.swing=null}
  }
  const sway=f?sin(PI*f.u):0
  b.stride=sway;b.lean=f?-sway*f.s:0
  for(const k of feet){
   const lx=((k.x-x)*C-(k.z-z)*S)/s,lz=((k.x-x)*S+(k.z-z)*C)/s
   k.foot.position.set(lx,k.lift,lz)
   k.foot.rotation.set(.294*k.lift*7,k.yaw-yaw,0,'YXZ')
   k.contact.position.set(lx,.004,lz+.026)
   const near=1-k.lift*7
   k.contact.scale.set(.111*near,.68*near,.145*near)
   const top=.17-.043*b.dip+.011*b.stride
   const foot=.022+k.lift
   k.leg.position.set((lx+.099*k.s)*.5,(top+foot)*.5,lz*.5)
   shin.set(.099*k.s-lx,top-foot,-lz)
   k.leg.scale.y=.5*shin.length()+.018
   k.leg.quaternion.setFromUnitVectors(axisY,shin.normalize())
  }
 }
 const bill=new T.Vector3()
 function animate(b,dt){
  const {i,size:s,base,hip,tail,neck,jaw,eyes,wings,x,z,h}=b
  const activePeck=b.meal&&b.peck>0,moving=clamp(b.v/(b.speed*.648))
  const beat=age*(i?4.38:3.186)+i*2.511
  const quiet=calm?.21:1
  const call=callAt<0?-1:age-callAt
  const welcome=!i&&call>0?ease((call-.64)/.417)*(1-ease((call-2.43)/.641)):0
  const chirp=!i&&call>0?max(0,cos((call-.714)*13.08))**3*bend((call-1.138)/.85):0
  const joy=calm?0:bend((b.delight-.283)/.272)
  b.delight+=dt
  const rest=!calm&&!b.meal&&feedAge>5.37&&call<0
  const watch=rest&&i&&i!==3?max(0,cos(age*.761+i*1.299))**7:0
  const preen=rest&&i===3?max(0,cos(.695*age))**14:0
  const scratch=rest?max(0,cos(beat*.319+i))**58*(1-moving)*(1-watch)*(1-preen)*.954:0
  const u=b.peck
  const press=activePeck?ease(u/.39)*(1-ease((u-.469)/.387)):scratch
  b.dip=activePeck?press:approach(b.dip,press,25,dt)
  const dip=b.dip,up=1-dip
  strides(b,dt)
  const gaze=b.meal?angle(b.yaw,b.look):angle(b.yaw,b.look)+.124*sin(beat*.437)*quiet
  const mother=flock[0]
  const look=watch?mix(gaze,angle(b.yaw,Math.atan2(mother.x-x,mother.z-z)),watch):gaze
  b.glance=approach(b.glance,clamp(look,-.581,.581)+preen*1.36*quiet,13,dt)
  const rustle=quiet*up
  base.position.set(x,0,z);base.rotation.y=b.yaw
  hip.position.x=.019*b.lean*quiet
  hip.position.y=.304-.045*dip+quiet*(.006*sin(beat)+.024*b.stride)+.027*joy
  hip.position.z=.038*dip
  hip.rotation.set(.543*dip+.079*moving-.117*joy,.036*sin(beat*.868)*rustle,.058*b.lean*rustle)
  tail.rotation.set(-.386*dip+.064*sin(beat*1.23)*quiet+.086*moving,
   (.094*sin(beat*.92)+.177*joy*sin(age*21))*quiet,0)
  const g=activePeck?b.meal.grains[b.meal.index]:null
  const gx=g?g.x-x:0,gz=g?g.z-z:0
  const desired=g?angle(b.yaw,Math.atan2(gx,gz)):0
  const sideTilt=quiet*(.082*cos(beat*.559)+.17*watch+.172*joy-.177*preen)
  const tilt=-.131+quiet*.048*sin(beat+.48)-.127*joy-.092*chirp+.297*preen*quiet
  neck.rotation.set(mix(tilt,.682,dip),mix(b.glance,desired,dip),sideTilt*up,'YXZ')
  bill.set(0,-.043*h,.308*h).applyQuaternion(neck.quaternion)
  // Pull the neck in slightly when passing another bird face-to-face.
  b.tuck=approach(b.tuck||0,b.crowd,b.crowd>(b.tuck||0)?19:9,dt)
  const reach=.16+.045*moving+.028*b.stride-.096*preen*quiet-.106*b.tuck
  const downX=g?(gx*cos(b.yaw)-gz*sin(b.yaw))/s-bill.x:0
  const downZ=g?(gx*sin(b.yaw)+gz*cos(b.yaw))/s-bill.z:.338
  const downY=(g?g.r*.648/s:.036)-bill.y
  neck.position.set(mix(.011*b.lean+.054*sin(b.glance),downX,dip),
   mix(.509+.027*b.tuck+.031*joy+.014*b.stride+.005*sin(beat)*quiet,downY,dip),mix(reach,downZ,dip))
  if(b.lift&&age-b.lift.eaten<.16){
   bill.add(neck.position)
   b.lift.o.position.set(x+(bill.x*cos(b.yaw)+bill.z*sin(b.yaw))*s,
    max(.008,bill.y*s),z+(bill.z*cos(b.yaw)-bill.x*sin(b.yaw))*s)
  }else b.lift=null
  jaw.rotation.x=activePeck?.25*bend((u-.285)/.157):.326*max(chirp,joy*.681,watch*.319)
  const blink=(age+i*1.198)%(3.71+i*.217)-.87
  const blinkRate=exp(-blink*blink/.005)
  const shut=max(blinkRate,joy**2,.71*preen*quiet)
  b.shadow.position.set(neck.position.x,.004,neck.position.z+.083)
  b.shadow.scale.set(.307,.768*dip,.319)
  for(let k=0;k<2;k++){
   const sign=k?1:-1,eye=eyes[k],w=wings[k]
   eye.scale.y=max(.002,1-shut)
   eye.pupil.position.x=clamp(.011*b.glance,-.009,.009)
   eye.pupil.position.y=-.005*dip+.006*watch
   eye.lid.scale.setScalar(shut>.836?1:.001)
   const flutter=quiet*(.183*moving*(.823+.381*sin(beat*4.294))+.088*watch)
   const fan=quiet*(joy*(.659+.226*sin(age*26+i))+welcome*.999)
   w.rotation.set(-dip*.364-.107*fan,sign*.127*fan,sign*(.037+flutter+fan))
   for(let j=0;j<w.flight.length;j++)w.flight[j].rotation.x=.98-.173*j+fan*(.202-j*.119)
  }
 }
 function step(dt,reduced){
  calm=!!reduced
  dt=min(.083,max(0,dt||0))
  const n=max(1,Math.ceil(dt/.017))
  for(let j=0;j<n;j++){
   const delta=dt/n
   age+=delta;feedAge+=delta
   if(callAt>=0&&age-callAt>=4.53)callAt=-1
   if(active&&foraging){
    // Offer each untaken patch in the order the birds notice it.
    for(const b of flock)forage(b,delta)
    if(feedAge>.649&&!flock.some(b=>b.meal)&&
      (feedAge>4.923||!patches.some(p=>p.idea&&age-p.born<4.862)))gather()
   }
   for(const b of flock){b.startX=b.x;b.startZ=b.z;choose(b);walk(b,delta)}
   separate(delta)
   for(const b of flock)animate(b,delta)
   particles(delta)
  }
  sync()
 }
 const ray=new T.Raycaster(),ndc=new T.Vector2()
 function aim(u,v,swipe=false){
  if(!active||!cam||!Number.isFinite(u)||!Number.isFinite(v))return false
  ndc.set(2*u-1,1-2*v)
  ray.setFromCamera(ndc,cam)
  const {origin,direction}=ray.ray
  const k=origin.y/max(.075,-direction.y)
  const z=clamp(origin.z+k*direction.z,Z-(small?.714:.742),Z+groundFront-.098)
  const width=small?.899-.364*max(0,z-Z):1.154-.231*max(0,z-Z)
  const x=clamp(origin.x+k*direction.x,X-width,X+width)
  if(swipe||calm)launch.set(x,calm?0:.072,z)
  else{
   launch.copy(origin).addScaledVector(direction,min(3.79,(origin.y-.055)/max(.05,-direction.y)))
   launch.y=clamp(launch.y,.055,.837)
  }
  if(scatter(x,z,swipe)===false)return false
  if(!swipe)save?.({feedings:1})
  return true
 }
 const prompt='땅을 톡 누르거나 쭉 밀어 모이를 줘요.'
 function enter(){
  active=true;drag=false;cam=null;afterMeal=false;feedAge=100;callAt=-1;gesture=null;compact=foraging=false
  for(const b of flock){
   b.goalX=b.homeX;b.goalZ=b.homeZ;b.roam=age+2+b.i*.352
   b.look=clamp((X-b.x)*.69,-.74,.74)
  }
  ui.innerHTML=`<style>
  #yardUI{pointer-events:none}\n  #yardUI .feedLine{pointer-events:none;user-select:none;box-sizing:border-box;width:max-content;max-width:100%;margin:0 auto;display:flex;align-items:center;justify-content:center;gap:8px;border:2px solid #ffe59c;background:linear-gradient(180deg,#6a3929,#462320);color:#fff6db;font-size:clamp(14px,3.69vw,19px);font-weight:760;padding:6px 18px 6px 9px;line-height:1.28;border-radius:38px;box-shadow:0 3px 0 #46221966,0 5px 17px #451b0038}
  #yardUI .feedLine svg{flex:none;width:2em;height:2em}
  @media(max-height:430px){
   #yardUI .feedLine{font-size:14px;padding:3px 12px 3px 6px}
   #yardUI .feedLine svg{width:1.65em;height:1.65em}
  }
  </style><div class="feedLine"><svg viewBox="0 0 44 44" aria-hidden="true">
   <circle cx="22" cy="22" r="21" fill="#fff3c2"/>
   <path d="M6 22Q8 14 22 14T38 22Z" fill="#d68a2a"/>
   <g fill="#ffce37" stroke="#df8625" stroke-width=".75" transform="rotate(-10 22 19)">
    <ellipse cx="13" cy="18" rx="4" ry="2.7"/><ellipse cx="19" cy="15" rx="3.5" ry="3"/><ellipse cx="25" cy="15" rx="3.3" ry="3"/>
    <ellipse cx="29" cy="18" rx="4" ry="3"/><ellipse cx="21" cy="19" rx="4" ry="3"/><ellipse cx="12" cy="8" rx="2.6" ry="2"/><ellipse cx="28" cy="7" rx="2.6" ry="2"/>
   </g><path d="M7 21h30q-3 16-15 16T7 21" fill="#167372"/><path d="M7 24q15 3 30 0M15 36h14" fill="none" stroke="#64ccc2" stroke-width="2.5" stroke-linecap="round"/>
   <path d="m22 27 3 3-3 3-3-3" fill="#ffe593"/>
  </svg><span>${prompt}</span></div>`
 }
 // The close portrait street view is both narrower and oblique. At the cut
 // back from a visit, keep all six actors inside that view, at their real size.
 const closePosts=[[-.376,-.439],[-.716,.011],[-.319,.329],[.344,.038],[.053,.361],[.184,-.593]]
 function lineUp(){
  for(const b of flock)b.streetX=null
  for(const i of [0,5,1,3,2,4]){
   const [sx,sz]=closePosts[i]
   let who,shortest=Infinity
   for(const b of flock){
    if(b.streetX!==null||Boolean(i)!==Boolean(b.i))continue
    const distance=hypot(b.x-X-sx,b.z-Z-sz)
    if(distance<shortest){who=b;shortest=distance}
   }
   const b=who
   b.x=b.streetX=X+sx;b.z=b.streetZ=Z+sz
   b.yaw=clamp(-sx*.71,-.434,.635)
   b.swing=null;b.glance=b.stall=b.dip=0
   for(const f of b.feet)f.x=undefined
  }
 }
 function exit(){
  compact=cam?.aspect<.72
  active=foraging=false;drag=false;cam=null;ui.replaceChildren()
  for(const p of prints)p.born=-20
  feedAge=100;callAt=-1;gesture=null
  for(const p of patches)vanish(p)
  for(const p of sparks)p.life=2
  if(compact)lineUp()
  for(const b of flock){
   b.lift=null;b.delight=10;b.roam=age+.631+b.i*.11;b.goalX=b.homeX;b.goalZ=b.homeZ
   b.look=clamp((X-b.x)*.813,-.72,.72);b.v=0
  }
  step(0,calm)
 }
 function tick(dt,t,camera,reduced){
  if(!active)return
  cam=camera
  const aspect=cam.aspect||1
  small=aspect<1.38
  const shallow=aspect>1.95||(!small&&innerHeight<=430)
  groundFront=shallow?.494:small?.717:.686
  cam.position.set(X,small?1.81:1.54,Z+(small?2.42:2.58))
  cam.up.set(0,1,0)
  cam.lookAt(X,small?.153:.294,Z)
  cam.fov=2*Math.atan(max(.397,(small?.481:.64)/aspect))*180/PI
  cam.updateProjectionMatrix()
  cam.updateMatrixWorld()
  step(dt,reduced)
 }
 step(0,false)
 return {enter,exit,tick,
  ambient(dt,t,reduced){if(!active)step(dt,reduced)},
  get reading(){return foraging?'find':afterMeal?'family':'yard'},
  tap(u,v){drag=aim(u,v);return drag},
  move(u,v){if(drag)return aim(u,v,true)},
  up(){drag=false},
  hint(){
   if(!trailSaved)return '땅을 톡 누르면 모이가 떨어져요. 손가락을 길게 끌어 모이로 길을 내 보세요.'
   return '양쪽에 모이를 뿌려 보세요. 다 먹고 나면 병아리들이 누구에게 갈까요?'
  }
 }
}

