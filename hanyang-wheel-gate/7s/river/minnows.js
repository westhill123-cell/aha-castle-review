// Tapered bodies, independently steered tails, a handful of schools under the surface.
// A quiet child sees the same group regroup. No timer or instruction is needed to finish a ride.
export function makeMinnows(T,current,water,mid,clamp,smooth,save){
 const {sin,cos,PI,hypot,abs,atan2}=Math
 const tau=2*PI
 const vertices=[],light=[]
 function tri(p,q,r,a,b=a,c=a){vertices.push(...p,...q,...r);light.push(a,b,c)}
 const outline=[[.111,.003,.003],[.096,.021,.021],[.068,.032,.034],[.025,.033,.038],[-.028,.028,.036],[-.068,.021,.024],[-.111,.009,.008]]
 const loop=(i,k)=>{
  const [x,ry,rz]=outline[i],t=tau*k/10
  return [x,ry*cos(t),rz*sin(t)]
 }
 const illum=(i,k)=>.67+.33*cos(k*tau/10)+.17*sin(i*.93)+.09*sin(k*2)
 for(let i=0;i<outline.length-1;i++)for(let k=0;k<10;k++){
  const p=loop(i,k),q=loop(i,k+1),r=loop(i+1,k+1),t=loop(i+1,k)
  const a=illum(i,k),b=illum(i,k+1),c=illum(i+1,k+1),d=illum(i+1,k)
  tri(p,q,r,a,b,c);tri(r,t,p,c,d,a)
 }
 for(const s of [-1,1]){
  // Forked tail, dorsal stripe, narrow paired fins and two eyes.
  tri([-.094,0,0],[-.174,.019,s*.052],[-.144,-.004,0],.58,1.12,.69)
  tri([-.087,.012,0],[-.133,s*.044,s*.013],[-.174,.019,s*.052],.62,.78,1.06)
  tri([-.092,-.005,0],[-.136,s*.021,s*.018],[-.142,.003,0],.63,.99,.64)
  tri([.027,0,s*.023],[-.033,.006,s*.064],[-.019,.007,s*.027],.68,.42,.52)
  tri([.061,.029,s*.021],[-.083,.017,0],[.034,.04,s*.008],1.62,1.27,1.93)
  const ey=[.074,.02,s*.023]
  for(let j=0;j<7;j++){
   const eye=k=>[ey[0]+.008*cos(k*tau/7),ey[1]+.007*sin(k*tau/7),ey[2]-s*.006*sin(k*tau/7)]
   tri([ey[0],ey[1]+.006,ey[2]+s*.005],eye(j),eye(j+1),.012)
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
 g.setAttribute('ink',new T.Float32BufferAttribute(light,1))
 const homes=[[-8.7,.516],[-7.83,-.842],[-5.36,.89],[5.01,-.75],[7.74,.55],[10.8,-.68],[12.6,.83],[13.93,-.69]]
 const fish=[]
 homes.forEach(([x,z],k)=>{
  for(let i=0;i<3+(k%2);i++){
   fish.push({x,z:mid+z,hx:x,hz:z,school:k,i,seed:k*1.23+i*.32,x0:x,z0:mid+z,dir:0,
    vx:0,vz:0,pushX:0,pushZ:0,alert:-12,darted:false})
  }
 })
 const m=new T.ShaderMaterial({side:T.DoubleSide,uniforms:{clock:{value:0}},
  vertexShader:`
   attribute float ink;
   attribute vec3 tail;
   varying vec3 body;
   uniform float clock;
   void main(){
    float k=smoothstep(-.055,.149,-position.x);
    vec3 p=position;
    p.z+=k*.047*sin(13.6*clock+tail.x+15.*p.x+tail.y);
    vec4 world=modelMatrix*instanceMatrix*vec4(p,1.);
    gl_Position=projectionMatrix*viewMatrix*world;
    vec3 back=mix(vec3(.009,.08,.148),vec3(.94,.27,.032),tail.z);
    vec3 belly=mix(vec3(.065,.248,.336),vec3(1.,.55,.08),tail.z);
    body=mix(back,belly,smoothstep(-.038,.046,position.y))*(ink*ink);
    if(ink>1.32)body+=vec3(.34,.35,.25);
   }`,
  fragmentShader:`
   varying vec3 body;
   void main(){gl_FragColor=vec4(body,1.);}
  `
 })
 const tails=new T.InstancedBufferAttribute(new Float32Array(fish.length*3),3)
 g.setAttribute('tail',tails);tails.setUsage(T.DynamicDrawUsage)
 const school=new T.InstancedMesh(g,m,fish.length);school.frustumCulled=false
 school.name='개울 아래 작은 물고기 떼';current.submerged(school)
 const local=new T.Object3D()
 let marked=-1,observed=-12,quiet=-12,tracked=false,before=0,widest=0
 const groups=homes.map((_,k)=>fish.filter(a=>a.school===k))
 function width(k){
  const group=groups[k]
  let far=0
  for(let i=0;i<group.length;i++){
   for(let j=i+1;j<group.length;j++){
    const a=group[i],b=group[j]
    far=Math.max(far,hypot(a.x-b.x,a.z-b.z))
   }
  }
  return far
 }
 function reset(){
  marked=-1;observed=quiet=-12;tracked=false
  fish.forEach(a=>{a.alert=-12;a.vx=a.vz=a.pushX=a.pushZ=a.dir=0;a.darted=false})
 }
 function stir(x,z,t,still){
  const counts=new Array(homes.length).fill(0)
  for(const a of fish){
   const dx=a.x-x,dz=a.z-z,L=hypot(dx,dz)
   if(L>.78||t-a.alert<.14)continue
   const angle=atan2(dz,dx)+.3*sin(a.seed*5.11)
   const strength=.85-.61*L
   a.alert=t;a.pushX=cos(angle)*strength;a.pushZ=sin(angle)*strength
   a.darted=false
   a.vx+=a.pushX*2.94;a.vz+=a.pushZ*2.94
   counts[a.school]++
  }
  const n=counts.findIndex(v=>v>=2)
  if(still&&n>=0){
   observed=t;marked=n;quiet=-12;widest=before=width(n)
   return true
  }
  return false
 }
 function update(dt,t,boatX,boatZ,reduced,stationary){
  const breeze=reduced?0:t
  let returned=0,moved=0
  const valid=stationary&&marked>=0
  if(!stationary)marked=-1
  m.uniforms.clock.value=breeze
  for(let i=0;i<fish.length;i++){
   const a=fish[i],phase=a.seed
   const u=phase+breeze*.71
   const age=t-a.alert
   const sx=.34*cos(u),sz=.156*sin(u)
   // Members preserve an offset while matching their neighbours' direction.
   const hx=a.hx+.78*sx+.195*(a.i-1)
   const hz=mid+a.hz+sz*.71+.114*(a.i%2?1:-1)+.039*a.i
   const dx=hx-boatX,dz=hz-boatZ
   const shy=(1-smooth(.19,.61,hypot(dx,dz)))*(dz>=0?1:-1)
   const k=(1-smooth(.165,1.17,age))*(reduced?.58:1)
   const tx=hx+k*a.pushX,tz=clamp(hz+shy*.27+k*a.pushZ,mid-1.39,mid+1.39)
   if(t<.071){
    a.x=a.x0=tx;a.z=a.z0=tz;a.dir=u-.5*PI
   }
   const responsive=age<.82?13.7:8.3
   const prevX=a.x,prevZ=a.z
   const step=1-Math.exp(-dt*responsive)
   a.vx+=((tx-a.x)*responsive*.66-a.vx)*step
   a.vz+=((tz-a.z)*responsive*.66-a.vz)*step
   a.x+=a.vx*dt;a.z=clamp(a.z+a.vz*dt,mid-1.46,mid+1.46)
   const vx=a.x-prevX,vz=a.z-prevZ
   if(hypot(vx,vz)>.00012){
    const turn=atan2(-vz,vx)-a.dir
    a.dir+=atan2(sin(turn),cos(turn))*(1-Math.exp(-dt*16))
   }
   local.position.set(a.x,water-.083+.013*sin(i+breeze*2.63)-.068*k,a.z)
   local.rotation.set(.08*cos(breeze*3.88+phase),a.dir,.026*sin(u))
   const scale=1.033+.126*sin(i*4.14)
   local.scale.setScalar(scale);local.updateMatrix()
   school.setMatrixAt(i,local.matrix)
   tails.setXYZ(i,i*1.85,reduced?0:14*smooth(0,.79,age),a.i===0&&a.school%3!==2?1:0)
   if(valid&&a.school===marked&&a.alert===observed){
    const distance=hypot(a.x-hx,a.z-hz)
    a.darted||=distance>.18
    if(a.darted)moved++
    if(a.darted&&age>1.52&&distance<.132)returned++
   }
  }
  if(valid)widest=Math.max(widest,width(marked))
  if(valid&&moved>=2&&returned>=2&&widest>before+.062&&width(marked)<widest-.062){
   if(!tracked){tracked=true;save({fishReturn:1})}
   quiet=t;marked=-1
  }
  if(t-observed>3.1)marked=-1
  school.instanceMatrix.needsUpdate=tails.needsUpdate=true
 }
 function message(t){
  if(t-quiet<1.89)return '물고기들이 다시 모였어요!'
  if(marked>=0&&t-observed<1.48&&widest>before+.06)return '앗, 물고기가 흩어졌어요!'
  return ''
 }
 return {reset,update,stir,message}
}
