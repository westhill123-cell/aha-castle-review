import {playWidth as innerWidth,playHeight as innerHeight} from './viewport.js'
// A separate camera space beyond the back of the vegetable stall. Reuse
// the street's pigment, leaf atlas & sky but keep this scene lazy.
import * as T from '../lib/three.module.js'
import {Kit,TAU,blend,rng} from './atelier.js'
import {W,block,joinery} from './cedar.js'
import {wall,lodge,crock} from './hanok.js'
import {grove,hills} from './orchard.js'
import {earthworks} from './earth.js'
import {planting,flowerPatch} from './planting.js'
import {marketPaint} from './pigment.js'
import {tray} from './greengrocer.js'
const {PI,max,min,atan,hypot}=Math

export function* rearGarden(street){
 const scene=new T.Scene()
 scene.name='나물전 안쪽 작은 텃밭'
 scene.fog=new T.FogExp2(0xf6dcc3,.052)
 scene.background=new T.Color(0x8dcef0)
 const sky=street.children.find(o=>o.material?.uniforms?.source?.value?.isVector3)
 if(sky){
  const sky2=sky.clone()
  sky2.material=sky.material.clone()
  sky2.material.uniforms.source.value.set(-3,6,4).normalize()
  sky2.material.uniforms.warmth.value=.426
  scene.add(sky2)
 }
 hills(scene)
 yield
 const fill=new T.HemisphereLight(0xddf3ff,0xffcbad,1.136)
 scene.add(fill)
 const key=new T.DirectionalLight(0xfff2de,3.124)
 key.position.set(-3.4,6.8,4.785)
 key.target.position.set(.0,0,-.175)
 key.castShadow=true;key.shadow.mapSize.set(2048,2048)
 Object.assign(key.shadow.camera,{left:-4.57,right:4.57,top:4.57,bottom:-4.57,near:.4,far:15})
 key.shadow.bias=-.000162;key.shadow.normalBias=.0058;key.shadow.camera.updateProjectionMatrix()
 scene.add(key,key.target)
 const rim=new T.DirectionalLight(0xffebc4,1.712)
 rim.position.set(1.4,2.39,-4.4)
 scene.add(rim)
 const beams=joinery(street)
 yield
 const g=new Kit(1),far=new Kit(0),r=rng(56211)
 g.at([0,-.029,-2.91],[],1,()=>wall(g,r,9.7,1.228,true))
 for(let s of [-1,1])far.at([4.84*s,-.034,-.5],[0,-s*PI*.5],1,()=>wall(far,r,4.71,1.215))
 g.at([-3.31,-.022,-1.938],[0,.419],.75,()=>lodge(g,r,2.858,1.657,{bays:2,shop:true}))
 yield
 far.at([2.023,-.041,-4.51],[0,-.142],1,()=>lodge(far,r,5.73,2.62,{ornate:true}))
 yield
 far.at([-3.81,-.059,-6.49],[0,.171],1,()=>lodge(far,r,4.23,2.77,{high:2.89}))
 yield
 // A low platform of storage jars behind the plot.
 block(g,-.302,.027,-2.016,1.766,.125,.756,0xab9266,W.granite,.026)
 for(let j=0;j<5;j++)crock(g,-.915+.324*j,.084,-2.115+(j%2)*.294,[.509,.365,.519,.294,.373][j],j%2?0x794227:0x522d1f)
 const jars=new Kit(1)
 yield
 for(let j=0;j<3;j++)jars.at([1.31,j*.115-.01,-1.793],[.036,.58*j,.038*j],1,()=>tray(jars,634+j,j===2))
 scene.add(jars.mesh(marketPaint(),'빈 채반'))
 const garden=grove(street,scene,far)
 yield
 garden.tree(-1.815,-1.873,3.412,'fruit',1.063,true)
 yield
 garden.tree(1.142,-3.324,4.034,'maple',1.113,true)
 yield
 garden.tree(3.281,-1.81,2.877,'fruit',1.024,true)
 yield
 garden.tree(-3.978,-4.139,4.611,'pine',1.042)
 yield
 garden.tree(4.154,-5.111,5.948,'ginkgo',1.211)
 yield
 for(let i=0;i<14;i++)garden.tree(-10.6+i*1.651,-6.78-r()*2,3.8+r()*3.37,i%3===0?'ginkgo':i%3===1?'pine':'maple',1.32,false)
 const wind=garden.finish(),bloom=new Kit(0)
 yield
 for(let i=0;i<5;i++)flowerPatch(bloom,r,-2.413+i*1.17,-1.541+.23*r(),6)
 for(let i of [-1,1])flowerPatch(bloom,r,i*1.33,i<0?-1.216:.317,7)
 scene.add(bloom.mesh(marketPaint(),'들꽃과 풀잎'))
 yield
 scene.add(g.mesh(beams,'장독대와 담장'),far.mesh(beams,'지붕과 나무'))
 yield
 earthworks(street,scene)
 yield
 const gardenBed=yield* planting(scene,beams)
 return {scene,beams,gardenBed,wind,key,fill,rim}
}

// The width and height below describe a desired opening in metres, before
// allowing for the controls. Pan the optical center within the unclipped area.
export function frame(cam,pose,rect){
 const w=innerWidth,h=innerHeight,a=w/h
 const u=(rect.x+.5*rect.w)/w,v=(rect.y+.5*rect.h)/h
 const height=h*max(pose.width/rect.w,pose.height/rect.h)
 const dist=hypot(...pose.eye.map((x,i)=>x-pose.at[i]))
 cam.aspect=a
 cam.position.fromArray(pose.eye)
 cam.up.set(0,1,0)
 cam.lookAt(...pose.at)
 cam.fov=360*atan(height/(dist*2))/PI
 cam.setViewOffset(w,h,w*(.5-u),h*(.5-v),w,h)
 cam.updateMatrixWorld()
}
export const fieldView={eye:[.045,.991,2.121],at:[0,.596,0],width:1.307,
 get height(){
  // Above tablet proportions let the side props come into view without
  // reducing the size of the touchable leaves in short phone layouts.
  const {w,h}=cameraBox()
  return max(1.373,min(1.801,4.63*h/w,1.373+(w/innerHeight-1.48)*1.712))
 }
}
export function cameraBox(aside=0,foot=0){
 const w=innerWidth,h=innerHeight
 const head=min(83,max(61,h*.123))
 const sole=foot||min(136,max(77,h*.164))
 return {x:0,y:head,w:max(1,w-aside),h:max(57,h-head-sole)}
}
