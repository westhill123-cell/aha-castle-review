// Puppet theatre modelling tools. Keep the movable joints independent but
// merge the painted surfaces under each joint into one small vertex-colour mesh.
export function carved(T){
 const g=(parent,x=0,y=0,z=0)=>{
  const k=new T.Group();parent?.add(k);k.position.set(x,y,z);return k
 }
 const hide=new T.MeshStandardMaterial({vertexColors:true,roughness:.665,metalness:0,side:T.DoubleSide})
 const glossy=new T.MeshPhysicalMaterial({vertexColors:true,roughness:.26,clearcoat:.3})
 const ink=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
 function part(group,geo,col,x,y,z,mat=hide){
  const k=new T.Mesh(geo,mat)
  k.position.set(x,y,z);k.userData.paint=new T.Color(col);group.add(k);return k
 }
 function orb(parent,col,x,y,z,w,h=w,d=w,mat=hide,L=20){
  const b=part(parent,new T.SphereGeometry(1,L,Math.max(7,Math.round(L*.66))),col,x,y,z,mat)
  b.scale.set(w,h,d);return b
 }
 function box(parent,col,x,y,z,w,h,d,mat=hide){
  return part(parent,new T.BoxGeometry(w,h,d),col,x,y,z,mat)
 }
 function rod(parent,col,x,y,z,a,b,h,mat=hide,L=20){
  return part(parent,new T.CylinderGeometry(a,b,h,L),col,x,y,z,mat)
 }
 function ribbon(parent,col,pts,r=.01,mat=hide){
  const curve=new T.CatmullRomCurve3(pts.map(v=>new T.Vector3(...v)))
  return part(parent,new T.TubeGeometry(curve,Math.max(10,pts.length*4),r,7),col,0,0,0,mat)
 }
 function ring(parent,col,x,y,z,r,w,mat=hide){
  return part(parent,new T.TorusGeometry(r,w,8,28),col,x,y,z,mat)
 }
 function merge(root){
  for(const k of [...root.children])if(k.isGroup)merge(k)
  for(const mat of [hide,glossy,ink]){
   const tiles=root.children.filter(k=>k.material===mat&&k.userData.paint)
   if(!tiles.length)continue
   const all=new T.BufferGeometry(),indices=[],points=[],normals=[],colors=[]
   for(const obj of tiles){
    obj.updateMatrix()
    const geo=obj.geometry.applyMatrix4(obj.matrix),pos=geo.attributes.position,i=points.length/3
    const tint=obj.userData.paint
    points.push(...pos.array);normals.push(...geo.attributes.normal.array)
    for(let j=0;j<pos.count;j++)colors.push(tint.r,tint.g,tint.b)
    if(geo.index){for(const j of geo.index.array)indices.push(i+j)}
    else for(let j=0;j<pos.count;j++)indices.push(i+j)
    root.remove(obj);geo.dispose()
   }
   for(const [name,array] of [['position',points],['normal',normals],['color',colors]])all.setAttribute(name,new T.Float32BufferAttribute(array,3))
   all.setIndex(indices)
   const mural=new T.Mesh(all,mat);mural.castShadow=mat!==ink;mural.receiveShadow=mat!==ink
   root.add(mural)
  }
  return root
 }
 return {g,part,orb,box,rod,ribbon,ring,merge,glossy,ink,hide}
}
