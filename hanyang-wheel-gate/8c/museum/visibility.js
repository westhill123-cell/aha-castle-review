import * as T from '../lib/three.module.js'
import {fifth,sixth} from '../road/profile.js'
import {fixedParts} from '../road/clusters.js'

// A ray to a fixed detail is independent of camera yaw. Keep just the most
// recent origin per detail. A hall can swap between two meshes as we approach.
const slices=new WeakMap(), results=new WeakMap()
const inv=new T.Matrix4(),local=new T.Ray(),point=new T.Vector3()
function spans(g,first,limit){
 const p=g.attributes.position,ii=g.index
 const prepared=sixth&&fixedParts(g,first,limit)
 if(prepared)return prepared
 const previous=slices.get(g)
 if(previous&&previous.p===p.version&&previous.i===ii?.version&&previous.first===first&&previous.limit===limit)return previous.parts
 const parts=[],length=Math.min(ii?ii.count:p.count,first+limit)
 for(let start=first;start<length;start+=384){
  const box=new T.Box3(),end=Math.min(start+384,length)
  for(let i=start;i<end;i++)box.expandByPoint(point.fromBufferAttribute(p,ii?ii.getX(i):i))
  parts.push({start,count:end-start,box:box.expandByScalar(.0001)})
 }
 slices.set(g,{p:p.version,i:ii?.version,first,limit,parts})
 return parts
}
function obstructs(o,ray){
 if(!o.visible)return false
 if(o.isMesh&&o.material?.visible!==false&&o.layers.test(ray.layers)){
  const g=o.geometry,{start,count}=g.drawRange,hit=[]
  if(o.isInstancedMesh||o.isSkinnedMesh||o.morphTargetInfluences||Array.isArray(o.material)||
     (!fifth&&(start||isFinite(count)))||start%3||(isFinite(count)&&count%3)){
   o.raycast(ray,hit)
   if(hit.length)return true
  }else{
   // Reject whole runs of triangles in local space. For a possible hit use
   // Three's original sidedness, transforms and distance tests synchronously.
   local.copy(ray.ray).applyMatrix4(inv.copy(o.matrixWorld).invert())
   try{
    // The gate also sets a finite range when the full index is restored.
    // Its current range and index revision are part of the spatial cache.
    for(const part of spans(g,start,count)){
     if(!local.intersectsBox(part.box))continue
     g.setDrawRange(part.start,part.count)
     o.raycast(ray,hit)
     if(hit.length)return true
    }
   }finally{g.setDrawRange(start,count)}
  }
 }
 for(const child of o.children)if(obstructs(child,ray))return true
 return false
}
export function blocked(root,item,origin,direction,distance){
 let map=results.get(root)
 if(!map)results.set(root,map=new Map())
 const last=map.get(item.id)
 const shape=root.children.filter(child=>child.visible).map(child=>child.id).join(',')
 if(last&&last.shape===shape&&last.eye.equals(origin)&&last.target.equals(item.point)&&last.matrix.equals(root.matrixWorld))return last.block
 const block=obstructs(root,new T.Raycaster(origin,direction.normalize(),.1,distance-.46))
 map.set(item.id,{shape,eye:origin.clone(),target:item.point.clone(),matrix:root.matrixWorld.clone(),block})
 return block
}
