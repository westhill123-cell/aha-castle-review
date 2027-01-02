// A restored GL context cannot own a buffer from the previous one. Detach
// the old renderer's disposal callbacks while *that* context is still lost.
// Three keeps the arrays, canvases, painted data, bones and scene graph in JS
// and uploads them again when next drawn. No application state is reset.
export function releaseSurfaces(street,activities){
 const done=new Set()
 function release(obj){
  if(!obj?.dispose||done.has(obj))return
  done.add(obj);obj.dispose()
 }
 function map(texture){
  if(texture?.isTexture&&!texture.isRenderTargetTexture)release(texture)
 }
 function paint(m){
  if(!m||done.has(m))return
  if(Array.isArray(m)){m.forEach(paint);return}
  Object.values(m).forEach(map)
  if(m.uniforms)for(const uniform of Object.values(m.uniforms))map(uniform?.value)
  release(m)
 }
 function clear(scene){
  if(!scene?.traverse||done.has(scene))return
  done.add(scene)
  scene.traverse(o=>{
   if(o.isInstancedMesh)release(o)
   if(o.shadow){release(o.shadow.map);release(o.shadow.mapPass)}
   release(o.geometry)
   map(o.skeleton?.boneTexture)
   paint(o.material);paint(o.customDepthMaterial)
  })
 }
 clear(street)
 for(const page of Object.values(activities)){
  clear(page.scene)
  page.discardSurfaces?.(clear,release)
 }
}