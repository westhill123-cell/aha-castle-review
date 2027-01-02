// Foliage clusters have a volume below each spray. Texture alpha comes
// from the town artist's leaf atlas, motion and silhouettes adapt to the tree.
import * as T from '../lib/three.module.js'
import {TAU,Kit,rng,wash,blend,ease} from './atelier.js'
import {W} from './cedar.js'

const {PI,sin,cos,max,min,pow,sqrt}=Math
const palette={
 maple:[0x9c2821,0xd64214,0xeb5821,0xff9134,0xffb52f,0xfdc049],
 pine:[0x134e46,0x1a4f39,0x225836,0x347447,0x54874b,0x618d4b],
 fruit:[0x39582d,0x396524,0x4f7e23,0x65923c,0x92a839,0xcac644],
 ginkgo:[0x71772b,0x9f9621,0xcb9917,0xe9bb22,0xf5d32a,0xffdd45],
 willow:[0x3c661a,0x4f7422,0x78922a,0x95b433,0xabbd44,0xc9de57]
}
export function grove(source,scene,g,seed=125134){
 const r=rng(seed)
 const ink=source.isTexture?source:source.getObjectByName('가을 가지의 잎과 바람').material.map
 const p=[],tint=[],uv=[],bend=[],tris=[]
 function bush(x,y,z,w,h,theta,tilt,type,color,sway){
  const ox=cos(theta),oz=sin(theta)
  const offset=p.length/3
  for(let [u,v] of [[0,0],[0,1],[1,1],[1,0]]){
   const a=(u-.5)*w,b=(.5-v)*h
   p.push(x+ox*a-oz*sin(tilt)*b,y+cos(tilt)*b,z+oz*a+ox*sin(tilt)*b)
   uv.push((type%2+.011+.978*u)/2,1-(Math.floor(type/2)+.011+.978*v)/2)
   const q=type===2?1.2-.57*v:1.3-.47*v
   tint.push(color.r*q,color.g*q,color.b*q)
   bend.push(sway*(type===2?v:1.-.651*v))
  }
  tris.push(offset,offset+1,offset+2,offset,offset+2,offset+3)
 }
 function tree(x,z,height,species='fruit',size=1,close=true){
  const pine=species==='pine',willow=species==='willow'
  const type=pine?0:species==='maple'?1:3
  const color=palette[species],w=height*size
  const wood=pine?0x592d21:0x5d3824
  const drift=.078*(r()-.37)*w,push=(r()-.5)*.087*w
  const trunk=v=>[x+v*v*drift-.028*w*sin(v*5.5),v*height,z+push*v+.024*w*sin(v*6.)]
  const base=trunk(0)
  g.strand(Array.from({length:7},(_,i)=>trunk(i*.1599)),t=>w*(.042-.034*t+.032*pow(1-t,11)),wood,close?9:6,10,W.cedar)
  if(close)for(let i=0;i<5;i++){
   const a=TAU*(i+r()*.41)/5
   g.strand([[base[0]+w*.029*cos(a),.085*height,base[2]+w*.029*sin(a)],
    [x+w*.049*cos(a),.026*height,z+w*.049*sin(a)],[x+w*.134*cos(a),-.043,z+w*.134*sin(a)]],
    v=>w*(.025-.017*v),wood,6,5,1)
  }
  const n=close?11:8
  for(let j=0;j<n;j++){
   const v=(j+.04)/n
   const a=j*2.403+r()*.4,b=sin(a),c=cos(a)
   const reach=w*(.302-.221*v*v)*(.84+.281*r())
   const from=trunk((pine?.231:.316)+v*.557)
   const h=height*(pine?.151:.219)*(.713+.276*r()-.4*v)
   const px=from[0]+reach*c,py=from[1]+h,pz=from[2]+reach*b
   g.strand([from,[from[0]+reach*.231*c,from[1]+h*.196,from[2]+reach*.213*b],
    [from[0]+reach*.536*c,from[1]+h*.816,from[2]+reach*.566*b],
    [px,py,pz]],t=>(.019-.015*t)*w*(1.-.45*v),wood,close?7:4,close?5:3,1)
   const weight=w*(.166-.026*v)*(.852+r()*.279)
   const bulge=pine?.44:willow?.57:.719
   const hue=()=>(1+Math.floor((1.46*v+2.6*r())*1.11))
   const base=color[max(0,hue()-2)]
   g.bulb(px,py+.072*weight,pz,weight*.408,weight*bulge*.408,weight*.398,base,close?7:5,4)
   for(let k=0;k<(close?7:4);k++){
    const angle=k*2.433+.4*cos(j*k)
    const radius=weight*(k===0?.166:.594+.187*r())
    const ly=(k===0?.478:r()*.737-.303)*bulge
    const u=px+radius*cos(angle),v=py+ly*weight,d=pz+radius*sin(angle)
    const t=color[min(5,hue())]
    const col=wash(t,t,0).multiplyScalar(1.+.173*r()+.512*ly)
    const w=weight*(1.47+r()*.59)
    bush(u,v,d,w,w*bulge*.917,angle+1.48,r()*.39+.36,type,col,.91)
    if(k<=3)bush(u,v,d,w*.991,w*bulge,angle-.33,-.44+r()*.21,type,col,.74)
    if(close&&k<5){
     const lower=wash(col,base,.27).multiplyScalar(1.067)
     bush(u,v-.204*weight,d,.886*w,w*.76,angle+.491,1.281,type,lower,.56)
     bush(u-.26*weight,v-.158*weight,d+.29*weight,.846*w,w*.76,angle-.704,-.251,type,lower,.74)
    }
    if(willow){
     const y=height*(.129+.245*r())
     bush(u+cos(angle)*.24*w,v-.474*y,d+sin(angle)*.24*w,.79*w,y,angle+.14,r()*.25-.14,2,col,1.54)
    }
    if(close&&species==='fruit'&&r()<.529&&k>0){
     const x=u+.03*r(),y=v-weight*(.36+.226*r())
     g.strand([[u,v,d],[x,y+.024,d+.022]],.006,wood,4,2,1)
     const size=.059+.021*r()
     g.bulb(x,y,d+.025,size,.844*size,size,r()>.39?0xff7922:0xee4b12,12,8,W.coral)
     g.bulb(x,y+size*.812,d+.023,size*.529,size*.186,size*.44,0x5b771b,7,4,0)
    }
   }
  }
 }
 function finish(){
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(p,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(tint,3))
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geo.setAttribute('bend',new T.Float32BufferAttribute(bend,1))
  geo.setIndex(tris)
  const breeze={value:0}
  const mat=new T.MeshBasicMaterial({map:ink,vertexColors:true,side:T.DoubleSide,alphaTest:.37})
  function wave(s){
   s.uniforms.breeze=breeze
   s.vertexShader='attribute float bend;uniform float breeze;\n'+s.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    float phase=dot(position.xyz,vec3(.627,.214,1.12));
    float sway=sin(breeze*1.042+phase)+.35*sin(2.1*breeze+phase*3.62);
    transformed+=vec3(.066,.018,.048)*vec3(sway,sin(phase+breeze*2.3),cos(phase+breeze))*bend;
   `)
  }
  mat.onBeforeCompile=wave
  const obj=new T.Mesh(geo,mat)
  const shade=new T.MeshDepthMaterial({map:ink,alphaTest:.45,side:T.DoubleSide,depthPacking:T.RGBADepthPacking})
  shade.onBeforeCompile=wave
  obj.castShadow=true;obj.customDepthMaterial=shade
  obj.name='단풍과 감이 물든 뜰'
  scene.add(obj)
  return t=>{breeze.value=t}
 }
 return {tree,finish}
}

export function hills(scene,seed=160){
 const g=new Kit(0),r=rng(seed)
 for(let j=0;j<3;j++){
  const h=[0x629576,0x70949a,0x819eaa][j]
  const depth=12+j*7
  const profile=Array.from({length:91},(_,i)=>{
   const a=TAU*i/90
   return 4.2+j*1.886+1.83*sin(a*4.+j)+.693*sin(a*8.+j*2.51)+r()*.882
  })
  profile[90]=profile[0]
  g.patch(90,3,0,(u,v,i)=>{
   const a=u*TAU
   return [sin(a)*depth,v*(profile[i]+2)-2,cos(a)*depth,wash(h,0xbcd9d7,v*v*.382),.683+.265*v+.108*sin(a*9.+v*.412)]
  },true)
 }
 const m=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
 const range=g.mesh(m,'한양을 감싼 산',false)
 scene.add(range)
}
