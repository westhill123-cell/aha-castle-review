// One optional local work at the pottery stall. No second renderer or scene.
import * as T from '../lib/three.module.js'
import {lathe} from './form.js'
import {surface,poster} from './pattern.js'
import {slip,fireOf} from './clay.js'
import {current as shown} from './records.js'
export function exhibit(scene){
 const choice=shown()
 if(!choice)return null
 const {piece,angle,no}=choice
 const ink=surface(256)
 poster(ink,piece)
 const atlas=surface(256)
 atlas.fillStyle=slip[piece.slip][1];atlas.fillRect(0,0,256,128)
 atlas.drawImage(ink.canvas,0,10,256,92)
 atlas.fillStyle='#ffffff';atlas.fillRect(0,115,256,13)
 const image=new T.CanvasTexture(atlas.canvas)
 image.colorSpace=T.SRGBColorSpace
 image.wrapS=T.RepeatWrapping
 const {geometry}=lathe(piece,true)
 const fire=fireOf(piece)
 // two colours like the finished pot: the glazed part above the glaze line in the fire's colour, the bare
 // clay below it in the clay's own warm colour
 {const uv=geometry.attributes.uv,tint=geometry.attributes.color,line=piece.line??.18
  // the colours are set, not multiplied with the lathe's warm clay tone, so the glazed part reads cream like the finished pot
  const glaze=new T.Color([0xf6dcc0,0xffffff,0xe2f5ec][fire]),clay=new T.Color(0xf2e0cb),c=new T.Color()
  if(uv&&tint)for(let i=0;i<tint.count;i++){
   // the low-detail pot keeps its height as .2+.72*h on the outside; .96 is the rim and inside, .15 the foot
   const u=uv.getY(i)
   // the wooden bat under the pot (.048) keeps its own wood colour
   if(u<.1)continue
   const h=u>.94?1:u<.19?0:(u-.2)/.72,k=Math.min(1,Math.max(0,(h-line+.012)/.024))
   c.copy(clay).lerp(glaze,k);tint.setXYZ(i,c.r,c.g,c.b)
  }
  if(tint)tint.needsUpdate=true}
 const mat=new T.MeshStandardMaterial({map:image,vertexColors:true,roughness:[.92,.3,.18][fire],metalness:0,color:0xffffff})
 const pot=new T.Mesh(geometry,mat)
 pot.name='그릇집 · 내 도자기 '+no+'호'
 // a little smaller than before so a tall pot stays below the potter's chin, and a soft glow of its own
 // colours so it looks as bright on the street as on the finished-pot screen
 pot.scale.setScalar(Math.min(.172,.2/Math.max(...piece.r)))
 // the street is lit more dimly than the pottery: lift this pot's own light so it shows as bright as on the finished-pot screen
 // the street light is warm and the clay texture under the glaze is reddish, which turned the glazed top
 // pink beige: pull the colour part way back to the glaze colour itself (cream white), brighter too.
 // Only on the light ground: the child's painted marks are darker and keep their own colour.
 mat.onBeforeCompile=sh=>{sh.fragmentShader=sh.fragmentShader.replace('#include <opaque_fragment>','outgoingLight*=1.42;\n#ifdef USE_COLOR\n outgoingLight=mix(outgoingLight,vColor.rgb*vec3(.97,.95,.9),.38*smoothstep(.42,.78,dot(diffuseColor.rgb,vec3(.299,.587,.114))));\n#endif\n#include <opaque_fragment>')}
 pot.position.set(4.47,.748+.21*pot.scale.y,11.62)
 pot.rotation.y=angle+Math.atan2(1.91-pot.position.x,12.46-pot.position.z)
 pot.receiveShadow=true
 scene.add(pot)
 return {pot,no,dispose(){
  pot.removeFromParent()
  geometry.dispose();mat.dispose();image.dispose()
  atlas.canvas.width=1;atlas.canvas.height=1
 }}
}
