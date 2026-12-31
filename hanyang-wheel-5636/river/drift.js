// Small drifting maple leaves are a visible reference for the current.
// They have no propulsion. The skiff can take advantage of a following wind.
export const streamSpeed=.718
export function driftingLeaves(T,root,water,start,mid,clamp,smooth,touches){
 const {sin,cos,abs,PI,hypot}=Math
 const positions=[],colors=[]
 function tri(a,b,c,s=1,t=.82,u=.6){
  positions.push(...a,...b,...c)
  colors.push(s,s,s,t,t,t,u,u,u)
 }
 const core=[0,.012,0]
 for(let i=0;i<5;i++){
  const a=(i-2)*1.07,len=[.063,.093,.122,.093,.063][i]
  const p=(r,b,h)=>[r*cos(a+b),h,r*sin(a+b)]
  const tip=p(len,0,.005),main=p(len*.47,0,.016)
  for(const side of [-1,1]){
   const cleft=p(.037,.535*side,.005),spur=p(len*.749,.317*side,.008),crease=p(len*.64,.205*side,.005)
   tri(core,cleft,main,.63,.92,.76)
   tri(main,cleft,spur,.75,.87,1)
   tri(main,spur,crease,.72,1,.94)
   tri(main,crease,tip,.66,.82,1)
   tri([0,.013,0],p(len*.908,0,.008),p(len*.47,.052*side,.017),1.27,1.29,1.61)
  }
 }
 tri([-.108,.008,0],[.003,.013,.006],[.003,.013,-.006],.42,.81,.73)
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(positions,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 const num=23,lap=num*1.43
 const field=new T.InstancedMesh(geo,new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true}),num)
 field.name='물살을 따라가는 단풍잎';root.add(field);field.frustumCulled=false
 const local=new T.Object3D()
 const paint=[0xff8c19,0xffca34,0xeb531b,0xe68518,0xffcd25,0xb5cc45]
 const leaves=Array.from({length:num},(_,i)=>{
  field.setColorAt(i,new T.Color(paint[i%paint.length]))
  return {x:0,z:0,scale:.79+sin(i*2.03)*.19,home:start+.77+i*1.43,sign:i%2?-1:1,kickX:0,kickZ:0,twist:0}
 })
 let drift=0
 function startOver(){
  drift=0
  for(const a of leaves)a.kickX=a.kickZ=a.twist=0
 }
 function tick(dt,time,bx,bz,stationary,calm){
  const clock=calm?0:time
  if(!calm||!stationary)drift=(drift+dt*streamSpeed)%lap
  for(let i=0;i<num;i++){
   const a=leaves[i]
   const x=(a.home+drift+14)%lap-14
   const split=smooth(2.97,4.29,abs(x))
   const main=i%4!==3
   const away=main?.254:1.223
   let z=mid+a.sign*(away+(.58+.33*sin(i*43.32+.32*clock)-away)*split)
   const nearBoat=1-smooth(.067,.69,abs(bx-x))
   const bump=nearBoat*(1-smooth(.143,.484,abs(z-bz)))
   const dir=z-bz>=0?1:-1
   z+=dir*bump*.338
   let xx=0,zz=0
   for(const t of touches){
    const age=time-t.born
    if(age<0||age>1.36)continue
    const ux=x-t.m.position.x,uz=z-t.m.position.z
    const distance=hypot(ux,uz)
    const push=(1-smooth(.046,.194,abs(distance-.071-.61*age)))*(1-age/1.36)/Math.max(.023,distance)
    xx+=ux*push;zz+=uz*push
   }
   const response=1-Math.exp(-dt*7)
   a.kickX+=(xx*.181-a.kickX)*response
   a.kickZ+=(zz*.172-a.kickZ)*response
   a.twist+=(xx+zz-a.twist)*response
   a.x=x+a.kickX
   const max=main?.342+split*.948:1.31
   a.z=mid+clamp(z-mid+a.kickZ,-max,max)
   const amplitude=calm?0:sin(i+clock*3.63)
   local.position.set(a.x,water+.008+.0026*amplitude,a.z)
   local.rotation.set(.05*amplitude,i*2.53+.33*clock+.52*a.twist+a.sign*.46*bump,.06*amplitude)
   local.scale.setScalar(a.scale);local.updateMatrix()
   field.setMatrixAt(i,local.matrix)
  }
  field.instanceMatrix.needsUpdate=true
 }
 return {startOver,tick}
}
