import * as T from '../lib/three.module.js'
import {sixth} from './profile.js'

// Only the original ordered indices of fixed, opaque geometry are eligible.
// The colour pass may shorten its draw. Shadows, hit tests and other views
// see the complete active model. No change to the vertex or material streams.
const cache=new WeakMap()
const view=new T.Frustum(),clip=new T.Matrix4()
const stride=384,groupSize=16
// Worker and immediate construction share exactly the same ordered spans.
// Position values are Float32. Transfer their extremes unchanged and add
// the visibility margin only after they return, in double precision.
export function clusterLimits(positions,indices){
 const limits=new Float32Array(6*Math.ceil(indices.length/stride))
 let j=0
 for(let start=0;start<indices.length;start+=stride){
  const stop=Math.min(indices.length,start+stride)
  let x0=Infinity,y0=Infinity,z0=Infinity,x1=-Infinity,y1=-Infinity,z1=-Infinity
  for(let i=start;i<stop;i++){
   const p=3*indices[i],x=positions[p],y=positions[p+1],z=positions[p+2]
   if(x<x0)x0=x;if(x>x1)x1=x
   if(y<y0)y0=y;if(y>y1)y1=y
   if(z<z0)z0=z;if(z>z1)z1=z
  }
  limits[j++]=x0;limits[j++]=y0;limits[j++]=z0
  limits[j++]=x1;limits[j++]=y1;limits[j++]=z1
 }
 return limits
}
function bounds(g,limits){
 const indices=g.index.array
 if(!(limits instanceof Float32Array)||limits.length!==6*Math.ceil(indices.length/stride))
  limits=clusterLimits(g.attributes.position.array,indices)
 const parts=[],groups=[]
 let outer
 for(let start=0,j=0;start<indices.length;start+=stride,j+=6){
  const stop=Math.min(indices.length,start+stride),box=new T.Box3()
  box.min.fromArray(limits,j);box.max.fromArray(limits,j+3)
  box.expandByScalar(.012)
  if(parts.length%groupSize===0){outer=new T.Box3();groups.push(outer)}
  outer.union(box)
  parts.push({start,count:stop-start,box})
 }
 return {parts,groups}
}
function intact(s,g){
 return g.index===s.index&&s.index.version===s.revision&&g.attributes.position===s.position&&s.position.version===s.vertices
}
export function fixedParts(g,start,count){
 if(start||count<g.index?.count)return null
 const s=cache.get(g)
 return s&&intact(s,g)?s.parts:null
}
function edge(s,step){
 // Empty outer blocks cost one box test, however many triangles they contain.
 const {parts,groups}=s
 for(let i=step>0?0:groups.length-1;i>=0&&i<groups.length;i+=step){
  if(!view.intersectsBox(groups[i]))continue
  const begin=i*groupSize,end=Math.min(parts.length,begin+groupSize)
  for(let j=step>0?begin:end-1;j>=begin&&j<end;j+=step){
   if(view.intersectsBox(parts[j].box))return j
  }
 }
 return -1
}
export function clusterDraw(mesh,limits){
 if(!sixth||!mesh?.isMesh||mesh.isSkinnedMesh||mesh.isInstancedMesh||mesh.morphTargetInfluences||
    !mesh.material?.isMeshLambertMaterial||mesh.material.transparent||mesh.material.displacementMap||
    mesh.onBeforeRender!==T.Mesh.prototype.onBeforeRender||mesh.onAfterRender!==T.Mesh.prototype.onAfterRender)return
 const g=mesh.geometry,index=g.index,position=g.attributes.position
 if(!index||index.version||index.count<30000||index.count%3||!position||position.itemSize!==3||
    position.isInterleavedBufferAttribute||position.normalized||g.groups.length||cache.has(g))return
 const s={...bounds(g,limits),index,position,revision:index.version,vertices:position.version}
 cache.set(g,s)
 let previous=null
 mesh.onBeforeRender=function(renderer,scene,camera,geometry,material,group){
  if(geometry!==g||!camera.isPerspectiveCamera||group||scene.overrideMaterial||material!==mesh.material||
     g.drawRange.start||g.drawRange.count<index.count||!intact(s,g))return
  narrow(camera)
 }
 function narrow(camera){
  view.setFromProjectionMatrix(clip.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse).multiply(mesh.matrixWorld))
  const first=edge(s,1),last=first<0?-1:edge(s,-1)
  if(first===0&&last===s.parts.length-1)return
  previous=g.drawRange.count
  const start=first<0?0:first*stride,end=last<0?0:Math.min((last+1)*stride,index.count)
  g.setDrawRange(start,end-start)
 }
 mesh.onAfterRender=function(){
  if(previous!==null){g.setDrawRange(0,previous);previous=null}
 }
 // Three r160 supplies a separate light camera and render callback for
 // the depth pass. A cast shadow stays eligible even outside the main view.
 if(mesh.onBeforeShadow===T.Mesh.prototype.onBeforeShadow&&mesh.onAfterShadow===T.Mesh.prototype.onAfterShadow){
  mesh.onBeforeShadow=function(renderer,object,camera,sun,geometry,depth,group){
   if(geometry!==g||!sun.isOrthographicCamera||group||g.drawRange.start||g.drawRange.count<index.count||!intact(s,g))return
   narrow(sun)
  }
  mesh.onAfterShadow=mesh.onAfterRender
 }
 // gateFilter calls this only after copying back its original full index.
 return ()=>{s.revision=index.version}
}
