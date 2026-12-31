// Prepare on a chosen route or when looking into a nearby workshop.
// Merely walking past one or interrupting a route never starts
// an activity, writes a journal entry or leaves an animation timer running.
// Rendering warm-up schedules shader links only. Do not poll pending GPU
// resources or block a new context if the device lost the previous one.
import * as T from '../lib/three.module.js'
import {useFocus,prepareFocus,dropFocus} from './focus.js'

export function prepareInParts(steps){
 let progress=null,done=false,value
 function step(){
  if(!done){
   progress??=steps()
   const part=progress.next()
   if(part.done){value=part.value;progress=null;done=true}
  }
  return done
 }
 return {step,finish(){while(!step()){}return value}}
}

export function alongPath(renderer,walk,activities,places){
 const stops=places.filter(p=>activities[p.id]?.prepare)
 let facing=null,since=0
 function nearby(){
  // A visitor can walk right up to a counter and tap without using
  // the map. Skip speculative work on reduced graphics tiers.
  if(!useFocus(renderer)||walk.moving)return null
  const {x,z,yaw}=walk.pos
  const sx=Math.sin(yaw),sz=-Math.cos(yaw)
  for(const p of stops){
   const dx=p.x-x,dz=p.z-z,r=dx*dx+dz*dz
   if(r<16.81&&dx*sx+dz*sz>.73*Math.sqrt(r))return p
  }
  return null
 }
 function wanted(){
  const goal=walk.destination
  if(goal){facing=null;return goal}
  const p=nearby()
  if(p!==facing){facing=p;since=performance.now()}
  return p&&performance.now()-since>=140?p:null
 }
 const camera=new T.PerspectiveCamera()
 let dest=null,jobs=null,sample=null
 const groups=new Map()
 function* link(scene,id,light){
  if(!renderer.extensions.has('KHR_parallel_shader_compile'))return
  const focus=id!=='woodcut'&&useFocus(renderer)
  const key=(scene===walk.scene?'street':id)+(focus?' depth':' normal')
  if(!groups.has(key))groups.set(key,new WeakSet())
  const done=groups.get(key),list=[]
  const collect=o=>{
   if(!o.isMesh||!o.material||done.has(o.material))return
   if(list.every(row=>row.material!==o.material))list.push(o)
  }
  // A bell that was only a distant silhouette gains a new material as
  // the walker reaches it. The lit and focused views both use that metal.
  if(light){
   light.traverse(collect)
   if(focus)renderer.compile(light,camera,scene)
  }
  if(scene===walk.scene)walk.ward.world.traverse(collect)
  scene.traverse(collect)
  // Program compilation uses actual objects without reparenting, drawing
  // another scene, pausing the gesture, or ticking another activity.
  const part=new T.Group()
  while(list.length){
   part.children=list.splice(0,scene===walk.scene?2:5)
   const prior=renderer.getRenderTarget()
   const target=focus?(sample??=new T.WebGLRenderTarget(2,2,{colorSpace:T.SRGBColorSpace})):null
   try{
    if(target)renderer.setRenderTarget(target)
    renderer.compile(part,camera,scene)
    for(const o of part.children)done.add(o.material)
   }finally{
    if(target)renderer.setRenderTarget(prior)
   }
   yield 1
  }
 }
 function* approach(d,activity){
  if(d.id!=='woodcut'&&useFocus(renderer)&&renderer.extensions.has('KHR_parallel_shader_compile')){
   prepareFocus(renderer)
   yield
  }
  let scene
  while(!(scene=activity.prepare(d)))yield
  yield
  const light=d.id==='chime'?walk.ward.pendant.set:null
  yield* link(scene,d.id,light)
 }
 function spend(){
  const d=wanted()
  if(dest!==d){
   dest=d
   const activity=d&&activities[d.id]
   jobs=activity?.prepare?approach(d,activity):null
  }
  if(!jobs)return
  const until=performance.now()+3.8
  do{
   const work=jobs.next()
   if(work.done){jobs=null;return}
   if(work.value===1)return
  }while(performance.now()<until)
 }
 return {spend,reset(){dest=jobs=facing=null;groups.clear();sample?.dispose();sample=null;dropFocus(renderer)}}
}
