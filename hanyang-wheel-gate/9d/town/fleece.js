// A single unlit instanced silhouette pass at the local edge, with sparse
// tapered tips. The opaque eye and paw meshes and all hit tests stay separate.
import * as T from '../lib/three.module.js'
export function edges(scene,world,{paint,power,at,block,seeded}){
 const shaft=new T.BufferGeometry()
 const xyz=[],shade=[],tip=[],rng=seeded(32018)
 const V=T.Vector3,count=482
 for(let i=0;i<count;i++){
  const y=2*(i+.5)/count-1,angle=i*2.39996323+rng()*.082
  const scale=Math.sqrt(1-y*y)
  const n=new V(Math.cos(angle)*scale,y,Math.sin(angle)*scale)
  // A local swirl takes hair away from the brow, towards cheek and neck.
  const tangent=new V(n.x*.74,n.y+.269,-.77)
  tangent.addScaledVector(n,-n.dot(tangent)).normalize()
  const lateral=new V().crossVectors(tangent,n).normalize()
  const w=.007+.012*rng(),rise=.011+.026*rng()
  const z=n.clone().multiplyScalar(1.001)
  const t=z.clone().addScaledVector(tangent,.037+rng()*.091).addScaledVector(lateral,(rng()-.5)*.058).addScaledVector(n,rise)
  const value=.77+rng()*.49
  for(const point of [z.clone().addScaledVector(lateral,-w),z.clone().addScaledVector(lateral,w),t]){
   xyz.push(...point.toArray())
   shade.push(...n.toArray())
   tip.push(point===t?1:0,value)
  }
 }
 shaft.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
 shaft.setAttribute('normal',new T.Float32BufferAttribute(shade,3))
 shaft.setAttribute('burr',new T.Float32BufferAttribute(tip,2))
 const body=world.children.find(o=>o.isInstancedMesh&&!o.material.transparent)
 const cat=scene.getObjectByName('살구 · 삼색 고양이')
 const head=cat.skeleton.bones.find(o=>o.name==='살구 · 얼굴')
 const sheet=new T.MeshBasicMaterial({
  side:T.DoubleSide,transparent:true,opacity:1,depthWrite:false,forceSinglePass:true
 })
 // Head and body only, identified by the resting ellipsoid ratio. Skip
 // the cheeks and wings so the trim does not form a fringe across the face.
 const indices=[]
 for(let i=0;i<body.count;i++){
  const a=body.instanceMatrix.array,j=i*16
  const width=Math.hypot(a[j],a[j+1],a[j+2])
  const height=Math.hypot(a[j+4],a[j+5],a[j+6])
  if(width>height&&width<height*1.16)indices.push(i)
 }
 const m=new T.InstancedMesh(shaft,sheet,indices.length+1)
 m.instanceMatrix.setUsage(T.DynamicDrawUsage)
 m.boundingSphere=new T.Sphere(new V(0,.44,15.94),4.79)
 m.name='고양이의 잔털과 병아리 솜털'
 const tag=new Float32Array(m.count)
 tag[indices.length]=1
 shaft.setAttribute('kitten',new T.InstancedBufferAttribute(tag,1))
 const colour=new T.Color()
 for(let i=0;i<indices.length;i++){
  body.getColorAt(indices[i],colour);m.setColorAt(i,colour)
 }
 m.setColorAt(indices.length,colour.set(0xffffff))
 paint(sheet,'wisps',s=>{
  s.uniforms.market=power
  s.vertexShader='attribute float kitten;attribute vec2 burr;varying float coverage;\n'+s.vertexShader
  s.fragmentShader='varying float coverage;uniform float market;\n'+s.fragmentShader
  at(s,'vertexShader','#include <project_vertex>',`
   vec3 vN=normalize(mat3(modelViewMatrix)*mat3(instanceMatrix)*normal);
   vec3 pos=(modelViewMatrix*instanceMatrix*vec4(normal,1.)).xyz;
   vec3 ray=normalize(-pos);
   float grazing=1.-smoothstep(.109,.537,abs(dot(ray,vN)));
   float sun=smoothstep(-.7,1.,dot(vN,normalize(vec3(-.54,.62,.18))));
   float contrast=(.47+.71*sun)*burr.g;
   if(kitten>.5){
    float cutoff=abs(normal.x-.08)-(.048+(1.-normal.y)*.284);
    float clump=min(cutoff,normal.y+.323*abs(normal.x)-.19);
    clump=max(clump,min(normal.y+.121,abs(normal.x)-.853));
    clump=max(clump,min(normal.y-.12,.091-normal.z));
    vec3 calico=mix(vec3(.982,.163,.026),vec3(.091,.044,.034),step(.09,normal.x));
    vColor=mix(vec3(1.,.94,.822),calico,smoothstep(-.037,.067,clump));
    grazing*=.855;
   }
   vColor.rgb=vColor.rgb*contrast+vec3(.51,.305,.116)*(sun*.616+.127)*burr.r;
   coverage=grazing*(.625-.206*burr.r)*(1.-smoothstep(5.,8.,-pos.z));
  `)
  block(s,'color_fragment','diffuseColor.a*=coverage*market;')
 })
 scene.add(m)
 const mat=new T.Matrix4(),size=new V(.16,.138,.143)
 return ()=>{
  m.visible=power.value>0
  if(!m.visible)return
  for(let j=0;j<indices.length;j++){
   body.getMatrixAt(indices[j],mat);m.setMatrixAt(j,mat)
  }
  mat.copy(head.matrixWorld).scale(size)
  m.setMatrixAt(indices.length,mat)
  m.instanceMatrix.needsUpdate=true
 }
}
