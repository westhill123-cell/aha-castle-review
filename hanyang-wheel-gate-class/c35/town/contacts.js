// Additional small contact penumbrae use the existing pose after the world
// matrix update. No ray targets are added to the animal or shop hierarchies.
import * as T from '../lib/three.module.js'
export function footLight(scene,power){
 const cat=scene.getObjectByName('살구 · 삼색 고양이')
 const paws=cat.skeleton.bones.filter(b=>b.name==='살구 · 발')
 const body=cat.skeleton.bones.find(b=>b.name==='살구 · 몸')
 const ball=scene.getObjectByName('도르르 실뭉치')
 // Strolling actors already have two separate sole shadows in the release.
 // Add only the two pairs of stationary shoes in the front right of the lane.
 const residents=scene.getObjectByName('장터 주민')
 const {swatch,skinIndex}=residents.geometry.attributes
 const still=new Set()
 for(let i=0;i<swatch.count;i++){
  if(swatch.getW(i)!==31)continue
  const ankle=residents.skeleton.bones[skinIndex.getX(i)]
  if(ankle&&!ankle.name.startsWith('foot/'))still.add(ankle)
 }
 const material=new T.ShaderMaterial({
  uniforms:{market:power},transparent:true,depthTest:true,depthWrite:false,
  vertexShader:`
   varying float shade; varying vec2 dist;
   void main(){
    shade=instanceMatrix[1][1];
    dist=uv*2.-1.;
    gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);
   }`,
  fragmentShader:`
   varying float shade; varying vec2 dist; uniform float market;
   void main(){
    float radius=length(dist);
    float weight=(1.-smoothstep(.107,1.,radius))*(1.-.24*smoothstep(.0,.6,radius));
    gl_FragColor=vec4(.212,.093,.079,weight*shade*market);
   }`
 })
 const quilt=new T.InstancedMesh(new T.PlaneGeometry(2,2).rotateX(-Math.PI/2),material,7+still.size)
 quilt.instanceMatrix.setUsage(T.DynamicDrawUsage)
 quilt.boundingSphere=new T.Sphere(new T.Vector3(1.29,.01,16.92),3.79)
 quilt.name='살구의 발과 실뭉치가 닿는 그늘'
 scene.add(quilt)
 const m=new T.Matrix4(),p=new T.Vector3()
 const place=(i,x,z,w,d,gain,rot=0)=>{
  const c=Math.cos(rot),s=Math.sin(rot)
  m.set(c*w,0,s*d,x, 0,gain,0,.0061, -s*w,0,c*d,z, 0,0,0,1)
  quilt.setMatrixAt(i,m)
 }
 return function update(){
  quilt.visible=power.value>0&&cat.parent.visible
  if(!quilt.visible)return
  const yaw=cat.skeleton.bones[0].rotation.y
  for(let i=0;i<4;i++){
   p.set(0,0,.019).applyMatrix4(paws[i].matrixWorld)
   const spread=T.MathUtils.smoothstep(p.y,.034,.116)
   place(i,p.x-.002,p.z,.073+spread*.036,.091+spread*.028,.59-.542*spread,yaw)
  }
  p.copy(ball.position)
  const lift=T.MathUtils.smoothstep(p.y,.122,.17)
  place(4,p.x-.005,p.z,.124+.057*lift,.119+.057*lift,.735-.481*lift)
  place(5,p.x-.049,p.z+.017,.211+.038*lift,.159,.268-.14*lift,-.23)
  p.set(0,0,.051).applyMatrix4(body.matrixWorld)
  place(6,p.x-.063,p.z,.214,.315,.213,yaw)
  let count=7
  for(const ankle of still){
   const matrix=ankle.matrixWorld
   p.set(0,-.092,.037).applyMatrix4(matrix)
   if(p.z<16.2||p.z>19.87||p.x<2.26||p.x>4.08||Math.abs(p.y)>.061)continue
   const e=matrix.elements,size=matrix.getMaxScaleOnAxis()
   place(count++,p.x-.006,p.z+.009,.153*size,.246*size,.569,Math.atan2(e[8],e[10]))
  }
  quilt.count=count
  quilt.instanceMatrix.needsUpdate=true
 }
}
