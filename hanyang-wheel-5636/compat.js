// WebGL 1 has neither textureSize nor texelFetch.
import * as T from './lib/three.module.js'
// A rig may be shared by several visible parts and the shadow pass.
const prepared=new WeakSet()
function adapt(mat,width){
 if(prepared.has(mat))return
 const source=mat.customProgramCacheKey(),onCompile=mat.onBeforeCompile
  mat.customProgramCacheKey=()=>`han-rig-gl1-${width}-${source}`
  mat.onBeforeCompile=function(shader,r){
   onCompile.call(this,shader,r)
   shader.vertexShader=shader.vertexShader.replace('#include <skinning_pars_vertex>',`
   #ifdef USE_SKINNING
    uniform mat4 bindMatrix;
    uniform mat4 bindMatrixInverse;
    uniform highp sampler2D boneTexture;
    mat4 getBoneMatrix(const in float i){
     const float side=${width}.0;
     float k=4.0*i;
     vec2 uv=(vec2(mod(k,side),floor(k/side))+.5)/side;
     vec2 stepX=vec2(1.0/side,0.);
     return mat4(texture2D(boneTexture,uv),texture2D(boneTexture,uv+stepX),
       texture2D(boneTexture,uv+stepX*2.),texture2D(boneTexture,uv+stepX*3.));
    }
   #endif
   `)
  }
  mat.needsUpdate=true
 prepared.add(mat)
}
const checked=new WeakSet()
export function prepareRigs(renderer,scene){
 if(renderer.capabilities.isWebGL2||checked.has(scene))return
 const gl=renderer.getContext()
 if(!gl.getExtension('OES_texture_float')||!gl.getParameter(gl.MAX_VERTEX_TEXTURE_IMAGE_UNITS)){
  throw new Error('Vertex textures unavailable')
 }
 if(!gl.getExtension('OES_standard_derivatives'))throw new Error('Standard derivatives unavailable')
 scene.traverse(mesh=>{
  // Surface details in the older market depend on fwidth for antialiasing.
  for(const mat of Array.isArray(mesh.material)?mesh.material:[mesh.material]){
   if(!mat||mat.extensions?.derivatives)continue
   mat.extensions={...mat.extensions,derivatives:true}
   mat.needsUpdate=true
  }
  if(!mesh.isSkinnedMesh||!mesh.skeleton)return
  const rig=mesh.skeleton
  if(!rig.boneTexture)rig.computeBoneTexture()
  const width=rig.boneTexture.image.width
  adapt(mesh.material,width)
  if(mesh.castShadow){
   mesh.customDepthMaterial??=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking})
   adapt(mesh.customDepthMaterial,width)
  }
 })
 checked.add(scene)
}
