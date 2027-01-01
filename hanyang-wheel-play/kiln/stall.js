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
 const mat=new T.MeshStandardMaterial({map:image,vertexColors:true,roughness:[.92,.3,.18][fire],metalness:0,color:[0xf3c9a0,0xfff7ea,0xbfe6d6][fire]})
 const pot=new T.Mesh(geometry,mat)
 pot.name='그릇집 · 내 도자기 '+no+'호'
 // a little smaller than before so a tall pot stays below the potter's chin, and a soft glow of its own
 // colours so it looks as bright on the street as on the finished-pot screen
 pot.scale.setScalar(Math.min(.172,.2/Math.max(...piece.r)))
 // the street is lit more dimly than the pottery: lift this pot's own light so it shows as bright as on the finished-pot screen
 mat.onBeforeCompile=sh=>{sh.fragmentShader=sh.fragmentShader.replace('#include <opaque_fragment>','outgoingLight*=1.27;\n#include <opaque_fragment>')}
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
