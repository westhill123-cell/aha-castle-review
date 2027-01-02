// A cutaway for the short time-lapse. The rotating pot is the child's own
// object throughout. This is an illustration, not a reconstruction of a site.
export function kiln(T,stand){
 const room=new T.Group();stand.add(room);room.position.set(0,.789,0);room.rotation.y=-Math.PI/2
 room.visible=false
 const arch=new T.Group();room.add(arch)
 const heat={value:0},t={value:0},amber=new T.Color(0xffb038),orange=new T.Color(0xfc580d)
 function material(color){
  return new T.MeshStandardMaterial({roughness:.88,color,emissive:orange,emissiveIntensity:0})
 }
 const clay=[0x894c3a,0x673229,0xac5e32,0xad6842,0x693625,0x73382e].map(material)
 const grout=material(0x2d1820)
 const fire=new T.ShaderMaterial({uniforms:{heat,clock:t},depthWrite:true,
 vertexShader:`varying vec2 v;void main(){
   v=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
 }`,
 fragmentShader:`uniform float clock;
 uniform float heat;varying vec2 v;
 float rnd(vec2 a){return fract(sin(dot(a,vec2(44.29,23.736)))*45758.311);}
 float noise(vec2 q){
  vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);
  return mix(mix(rnd(i),rnd(i+vec2(1,0)),f.x),mix(rnd(i+vec2(0,1)),rnd(i+1.),f.x),f.y);
 }
 void main(){
  float k=clock*1.87;
  vec2 q=vec2(v.x,v.y+.055);
  vec2 p=q*vec2(21.,6.)-vec2(0.,k*2.15);
  p.x+=sin(17.*q.y-k*1.35)*.61+sin(q.x*15.+k)*.44;
  float a=noise(p)*.65+noise(p*2.03+1.)*.25+noise(p*4.3+3.)*.1;
  float tail=clamp(1.-q.y*.87,0.,1.);
  float tongue=smoothstep(.34,.84,tail*(a+.135));
  vec3 red=vec3(.24,.028,.006)+vec3(.87,.18,.03)*tail;
  vec3 light=mix(red,vec3(1.46,.95,.28),tongue);
  float wall=smoothstep(.34,.61,length((q-vec2(0.,.37))*vec2(1.,.88)));
  float halo=1.-smoothstep(.43,.8,length((q-vec2(0.,.32))*vec2(1.,.94)));
  vec3 brick=mix(vec3(.105,.039,.018),vec3(.025,.008,.012),wall)+.015*noise(q*146.);
  vec3 col=mix(brick,light,halo*heat);
  gl_FragColor=vec4(col,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
 }`})
 function put(g,m,x,y,z){
  const k=new T.Mesh(g,m);arch.add(k);k.position.set(x,y,z);k.receiveShadow=true;return k
 }
 put(new T.PlaneGeometry(14,9),fire,0,0,-.54)
 // Same cutaway as the neighbourhood kiln. Reuse three batches of bricks.
 function batch(geometry,count,groutOnly=false){
  const mesh=new T.InstancedMesh(geometry,groutOnly?grout:material(0xffffff),count)
  arch.add(mesh)
  if(!groutOnly)clay.push(mesh.material)
  let n=0
  return (x,y,z,angle,color)=>{
   const part=new T.Object3D()
   part.position.set(x,y,z);part.rotation.z=angle;part.updateMatrix()
   mesh.setMatrixAt(n,part.matrix)
   if(color)mesh.setColorAt(n,color.color)
   n++
  }
 }
 const brick=batch(new T.BoxGeometry(.219,.132,.25),17)
 const inner=batch(new T.BoxGeometry(.041,.098,.266),17)
 const walls=batch(new T.BoxGeometry(.278,.099,.27),6)
 put(new T.CylinderGeometry(.774,.78,.265,48,1,true,0,Math.PI),grout,0,.174,-.317).rotation.x=-Math.PI/2
 for(let j=0;j<17;j++){
  const a=Math.PI*(j+.5)/17
  brick(.685*Math.cos(a),.174+.685*Math.sin(a),-.323,a,clay[(4*j+j%3)%6])
  inner(.547*Math.cos(a),.174+.547*Math.sin(a),-.32,a,clay[(4*j+j%3+1)%6])
 }
 for(const side of [1,-1])for(let j=0;j<3;j++)walls(side*.664,.114-j*.105,-.318,0,clay[j*2+1])
 put(new T.BoxGeometry(16,.16,3.8),grout,0,-.132,-.32)
 const plate=put(new T.CylinderGeometry(.405,.42,.054,64),clay[1],0,-.026,0)
 plate.receiveShadow=true
 const stones=new T.InstancedMesh(new T.IcosahedronGeometry(.046,0),material(0x4d2728),144)
 const helper=new T.Object3D();arch.add(stones)
 for(let i=0;i<stones.count;i++){
  const x=Math.sin(i*4.137)*.695,z=Math.cos(i*2.88)*.48
  const r=Math.max(.469,Math.hypot(x,z))
  helper.position.set(r*Math.cos(i*2.4),-.037,r*Math.sin(i*2.4))
  helper.rotation.set(i*2,i,i*.7);helper.scale.set(1.05,.6+Math.sin(i)*.31,1.4)
  helper.updateMatrix();stones.setMatrixAt(i,helper.matrix)
  stones.setColorAt(i,amber.clone().multiplyScalar(.38+.62*(i%7)/6))
 }
 const sparks=new T.BufferGeometry(),pts=new T.BufferAttribute(new Float32Array(3*24),3)
 sparks.setAttribute('position',pts)
 const gold=new T.Points(sparks,new T.PointsMaterial({color:0xffefa9,transparent:true,depthWrite:false,size:.009}))
 gold.frustumCulled=false;room.add(gold)
 return function show(level,time,calm){
  room.visible=level!==null
  if(!room.visible)return
  t.value=calm?1:time;heat.value=level
  for(const c of clay)c.emissiveIntensity=level*.29
  grout.emissiveIntensity=level*.22
  stones.material.emissiveIntensity=level*1.28;gold.visible=!calm
  gold.material.opacity=level
  for(let i=0;i<pts.count;i++){
   const f=(time*(.67+(i%4)*.06)+i*.577)%1
   pts.setXYZ(i,(i%2?1:-1)*(.29+.12*Math.sin(i*7.253)+.067*Math.cos(time*4+i)),f*.69,-.108+.086*Math.cos(i*1.615))
  }
  pts.needsUpdate=true
 }
}
