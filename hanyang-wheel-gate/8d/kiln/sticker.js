// The child's hand as a see-through white sticker with a clear outline, not a 3D object. The 3D scene
// still does the work (the clay dents, the pot and the logs follow the finger); the sticker
// only shows which kind of touch it is. Same calls as the old 3D hand: show(kind, at, main,
// second, size) with at, main and second in stand space, then place(camera) once a frame.
import * as T from '../lib/three.module.js'
import {playWidth as W,playHeight as H} from '../dawn/viewport.js'
// where the action point sits in each picture (pixels of a N-pixel square picture) and how
// many picture pixels one hand unit covers; the pictures are white hand shapes, fingers up
// hand pictures: Microsoft Fluent Emoji High Contrast, drawn as white see-through stickers.
// Fluent Emoji © Microsoft, MIT (see stickers/LICENSE-fluent-emoji.txt)
const ART={"press": {"ax": 157.3, "ay": 175.9, "ppu": 85.3, "n": 320}, "point": {"ax": 203.8, "ay": 91.5, "ppu": 85.3, "n": 320}, "pinch": {"ax": 202.5, "ay": 138.2, "ppu": 85.3, "n": 320}, "brush": {"ax": 97.3, "ay": 237.6, "ppu": 85.3, "n": 320}, "grip": {"ax": 154.7, "ay": 122.8, "ppu": 85.3, "n": 320}}
const BASE=1
export function makeSticker(){
 const layer=document.createElement('div');layer.id='handSticker';layer.setAttribute('aria-hidden','true')
 layer.style.cssText='position:fixed;left:0;top:0;width:0;height:0;pointer-events:none;z-index:2'
 const pics={}
 for(const k in ART){
  const img=document.createElement('img');img.src='kiln/stickers/hand-'+k+'.png';img.alt='';img.draggable=false
  img.style.cssText='position:absolute;left:0;top:0;width:'+ART[k].n+'px;height:'+ART[k].n+'px;display:none;transform-origin:'+ART[k].ax+'px '+ART[k].ay+'px;will-change:transform;user-select:none'
  layer.append(img);pics[k]=img
 }
 document.body.append(layer)
 const S={kind:null,visible:false,at:new T.Vector3(),main:new T.Vector3(0,1,0),second:new T.Vector3(0,0,-1),size:.14,fade:1,shown:null,stand:null}
 const a=new T.Vector3(),b=new T.Vector3(),r=new T.Vector3()
 function screen(v,cam,out){v.project(cam);out.x=(v.x+1)/2*W;out.y=(1-v.y)/2*H;return out}
 const P={x:0,y:0},Q={x:0,y:0},R={x:0,y:0}
 return {
  // free=true keeps the direction as given, fingers down included (the hand that carries water)
  show(kind,at,main,second,size=.14,free=false){S.kind=kind;S.visible=true;S.at.copy(at);S.main.copy(main);S.second.copy(second);S.size=size;S.free=free===true},
  hide(){S.visible=false;if(S.shown){S.shown.style.display='none';S.shown=null}},
  ghost(o){S.fade=o},
  get kind(){return S.kind},get visible(){return S.visible},
  // project onto the screen: the action point goes where the finger is, the fingers point
  // the way the 3D hand pointed, and the picture is as big as the 3D hand was
  place(cam,stand){
   const img=S.kind&&pics[S.kind]
   if(S.shown&&S.shown!==img){S.shown.style.display='none';S.shown=null}
   if(!cam||!S.visible||!img){if(S.shown){S.shown.style.display='none';S.shown=null}return}
   const m=stand.matrixWorld,q=new T.Matrix3().setFromMatrix4(m)
   a.copy(S.at).applyMatrix4(m)
   if(a.clone().applyMatrix4(cam.matrixWorldInverse).z>-cam.near){img.style.display='none';S.shown=null;return}
   screen(a.clone(),cam,P)
   screen(b.copy(S.main).applyMatrix3(q).normalize().multiplyScalar(.1).add(a),cam,Q)
   screen(r.set(1,0,0).applyQuaternion(cam.quaternion).multiplyScalar(.1).add(a),cam,R)
   const px=Math.hypot(R.x-P.x,R.y-P.y)/.1,art=ART[S.kind]
   // the brush picture is drawn as a right hand writing: keep it upright, the brush tip on the spot
   const scale=px*S.size/art.ppu
   let angle=S.kind==='brush'?0:Math.atan2(Q.x-P.x,-(Q.y-P.y))
   // seen from the child's own eyes the hand comes from below: wrist toward the bottom of the
   // screen, fingers toward the far side. A direction that would point the fingers down is turned
   // round, and the tilt stays within about 45 degrees of upright
   if(!S.free){
    if(Math.abs(angle)>Math.PI/2)angle-=Math.sign(angle)*Math.PI
    angle=Math.max(-.8,Math.min(.8,angle))
   }
   screen(b.copy(S.second).applyMatrix3(q).normalize().multiplyScalar(.1).add(a),cam,Q)
   const sx=Q.x-P.x,sy=Q.y-P.y,flip=sx>.3*Math.hypot(sx,sy)?-1:1
   img.style.transform='translate('+(P.x-art.ax).toFixed(1)+'px,'+(P.y-art.ay).toFixed(1)+'px) rotate('+angle.toFixed(3)+'rad) scale('+(scale*flip).toFixed(3)+','+scale.toFixed(3)+')'
   img.style.opacity=(BASE*S.fade).toFixed(2)
   if(S.shown!==img){img.style.display='block';S.shown=img}
  },
  remove(){layer.remove()}
 }
}
