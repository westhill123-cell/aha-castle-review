// A single fruit at every point on the time slider. A spiral strip really
// leaves the surface. Skin, pale pulp, stem and four sepals stay separate.
const {sin,cos,abs,max,min,PI,exp}=Math,tau=PI*2
const unit=t=>min(1,max(0,t))
const ease=t=>unit(t)**2*(3-2*unit(t))
export function fruitPoint(u,v,dry=0,offset=0){
 const a=tau*u,b=unit(v)*PI,c=cos(b),s=max(0,sin(b)),flutes=cos(a*4+.25)
 const fold=sin(a*24+sin(b*5+a*3)*1.3)+.6*sin(a*45+cos(b*5-a*5))
 const dents=sin(b*36+cos(a*4)*1.84+sin(a*11))*cos(a*8-b*2)
 const curl=dry*(.010*fold+.0055*dents+.009*cos(a*7-b*5))
 const shape=.266*(1+.083*c+flutes*.038)*(1-dry*(.341+.04*c))
 const r=s**(.768+dry*.125)*(shape+offset+curl)
 const y=.209*(1-.244*dry)*c+.209*.244*dry-(.039-.017*dry)*exp(-59*v*v)
  +.017*exp(-111*(1-v)**2)+s*(.004*flutes+dry*(.005*dents+.003*fold))+offset*c
 return [r*sin(a),y,r*cos(a)]
}
export function lattice(T,M,N,paint=false){
 const mesh=new T.BufferGeometry(),index=[]
 const pos=new T.BufferAttribute(new Float32Array((M+1)*(N+1)*3),3)
 const col=paint?new T.BufferAttribute(new Float32Array((M+1)*(N+1)*3),3):null
 const uv=new T.BufferAttribute(new Float32Array((M+1)*(N+1)*2),2)
 for(let j=0;j<=N;j++)for(let i=0;i<=M;i++){
  const k=j*(M+1)+i
  uv.setXY(k,i/M,j/N)
  if(i<M&&j<N)index.push(k,k+M+1,k+1,k+1,k+M+1,k+M+2)
 }
 mesh.setAttribute('position',pos);mesh.setAttribute('uv',uv)
 if(col)mesh.setAttribute('color',col)
 mesh.setIndex(index)
 function refit(loop=false){
  pos.needsUpdate=true;if(col)col.needsUpdate=true
  mesh.computeVertexNormals()
  const normals=mesh.attributes.normal,v=new T.Vector3(),q=new T.Vector3()
  if(loop)for(let j=0;j<=N;j++){
   const a=j*(M+1),b=a+M
   v.fromBufferAttribute(normals,a).add(q.fromBufferAttribute(normals,b)).normalize()
   normals.setXYZ(a,v.x,v.y,v.z);normals.setXYZ(b,v.x,v.y,v.z)
  }
  normals.needsUpdate=true;mesh.computeBoundingSphere()
 }
 return {pos,mesh,col,refit}
}
export function fruit(T,mini=false){
 const group=new T.Group(),crown=new T.Group();group.add(crown)
 const clay=(g,m)=>{
  const k=new T.Mesh(g,m);k.castShadow=k.receiveShadow=true;return k
 }
 const M=mini?24:116,N=mini?14:64
 const pulp=lattice(T,M,N,true)
 const flesh=clay(pulp.mesh,new T.MeshStandardMaterial({vertexColors:true,roughness:.46,side:T.DoubleSide}))
 group.add(flesh)
 const light=new T.Color(0xffcf50),middle=new T.Color(0xff932c),dark=new T.Color(0xc26416),sun=new T.Color(0xff9c33)
 const raw=new T.Color(),dried=new T.Color(),rim=new T.Color(0xf76516),root=new T.Color(0xcd3f09)
 const sugar=new T.Color(0xffd9a6),red=new T.Color(0x96311b),amber=new T.Color(0xd55816)
 let dryVal=-1
 function dry(t){
  t=unit(t)
  if(t===dryVal)return
  dryVal=t
  for(let j=0;j<=N;j++)for(let i=0;i<=M;i++){
   const id=j*(M+1)+i,u=i/M,v=j/N
   const p=fruitPoint(u,v,t)
   pulp.pos.setXYZ(id,...p)
   const a=u*tau,g=.5+.22*sin(a*18+.23*cos(v*24))+.26*cos(a*37-v*4)+.12*cos(i+1.98*j)
   raw.copy(light).lerp(middle,unit(.2+.64*v-.141*g+.065*cos(39*v)))
   const ridge=.5+.34*sin(a*24+sin(v*PI*5+a*3)*1.3)+.15*sin(a*15+v*6)
   dried.copy(red).lerp(amber,unit(ridge*.83+.2*cos(v*21)))
   dried.lerp(sugar,unit((g-.79)*.55)*(.7+.24*cos(v*18)))
   raw.lerp(dried,t).multiplyScalar(.72+.24*g+.11*cos(v*3))
   pulp.col.setXYZ(id,raw.r,raw.g,raw.b)
  }
  flesh.material.roughness=.43+.31*t
  pulp.refit(true)
  crown.position.y=.184+.015*t
  crown.scale.setScalar(1-.23*t)
 }
 const green=clay(new T.CylinderGeometry(.022,.029,.089,12),new T.MeshStandardMaterial({color:0x61512a}))
 green.position.set(.005,.045,-.002);green.rotation.z=-.14;crown.add(green)
 const bud=clay(new T.SphereGeometry(1,16,10),new T.MeshStandardMaterial({color:0x73802c}))
 bud.scale.set(.078,.027,.072);crown.add(bud)
 const leaf=lattice(T,8,13,true)
 const greenA=new T.Color(0x6b7825),greenB=new T.Color(0xb6b138)
 for(let j=0;j<=13;j++)for(let i=0;i<=8;i++){
  const id=j*9+i,k=i/4-1,s=j/13,flap=sin(s*PI)**.6
  const w=k*(.02*(1-s)+.064*flap)
  leaf.pos.setXYZ(id,w,.014+.019*sin(4*s)+.016*s*s*s+.016*abs(k)*flap-.012*s,.018+s*.137)
  raw.copy(greenA).lerp(greenB,.21+.5*s+.24*(i===4))
  leaf.col.setXYZ(id,raw.r,raw.g,raw.b)
 }
 leaf.refit()
 const m=new T.MeshStandardMaterial({vertexColors:true,roughness:.85,side:T.DoubleSide})
 for(let j=0;j<4;j++){
  const tip=clay(leaf.mesh,m);crown.add(tip);tip.rotation.y=PI*j/2+.33
 }
 if(mini){dry(1);return {group,flesh,dry}}
 const turns=5,L=468,C=7,band=lattice(T,C,L,true)
 const skin=clay(band.mesh,new T.MeshPhysicalMaterial({vertexColors:true,roughness:.36,clearcoat:.36,clearcoatRoughness:.37,side:T.DoubleSide}))
 group.add(skin)
 for(let j=0;j<=L;j++)for(let i=0;i<=C;i++){
  const k=(turns+1)*j/L-.9999,s=i/C,v=unit((k+s)/turns),id=j*(C+1)+i
  band.pos.setXYZ(id,...fruitPoint(k,v,0,.0068))
  raw.copy(sun).lerp(rim,ease(v*1.33+.083*sin(k*9))).lerp(root,ease((v-.51)*1.5))
  raw.multiplyScalar(1+.032*sin(k*13+s*16)+.021*cos(k*44)+.016*cos(k*127+s*9))
  band.col.setXYZ(id,raw.r,raw.g,raw.b)
 }
 band.refit()
 const loose=lattice(T,6,56,true)
 const ribbon=clay(loose.mesh,new T.MeshStandardMaterial({vertexColors:true,roughness:.46,side:T.DoubleSide}))
 group.add(ribbon)
 let last=-1
 function peel(ratio){
  const cut=min(L,Math.floor(unit(ratio)*L))
  if(cut===last)return
  last=cut
  skin.visible=cut<L;band.mesh.setDrawRange(cut*C*6,(L-cut)*C*6)
  const turn=cut/L*(turns+1)-.9999
  const angle=-turn*tau-.78
  ribbon.visible=cut>0&&cut<L
  group.rotation.y=angle
  if(!ribbon.visible)return
  const length=.46*ease(cut/63)*ease((L-cut)/56)
  for(let j=0;j<=56;j++)for(let i=0;i<=6;i++){
   const k=j/56,w=i/6,s=turn-.246*k,idx=j*7+i
   const [x,y,z]=fruitPoint(turn,(turn+w)/turns,0,.007)
   const g=k*8.31,twist=.058*k*(w-.5)*sin(2*g)
   const A=-length*(.69*sin(k*PI*.66)+.127*sin(g)),B=length*(.261*sin(k*9.3)+.28*k)
   const fx=A*cos(angle)-B*sin(angle),fz=A*sin(angle)+B*cos(angle)
   loose.pos.setXYZ(idx,x+fx-twist*cos(s*tau),y-length*(.28*k+.71*k*k)+.07*k*(w-.5),z+fz+twist*sin(s*tau))
   raw.copy(rim).lerp(light,.14+.12*cos(w*9)+.52*ease(k*2))
   loose.col.setXYZ(idx,raw.r,raw.g,raw.b)
  }
  loose.refit()
 }
 dry(0);peel(0)
 return {group,flesh,skin,ribbon,dry,peel}
}
