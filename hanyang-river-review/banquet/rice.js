import {T,PI,TAU,sin,cos,abs,min,max,sqrt,smooth,clamp,lerp,castShape,group,lathe,ring,ball,mesh,slab,box,gather,seed,cyl} from './craft.js'

// Each half is a closed solid. Both halves sample the same relief field,
// so a split flower or wheel can still be fitted to its partner.
function stamp(k,r,t){
 const c=cos(t),s=sin(t)
 const boss=1-smooth((r-.137)*35)
 let mark
 if(k===2){
  const rim=1-smooth((abs(r-.55)-.019)*36)
  const spoke=1-smooth((abs(sin(t*8))*r-.12)*12)
  mark=max(rim,spoke*(1-smooth((r-.49)*38)))
 }else{
  const a=Math.round(t*7/TAU)*TAU/7
  const dx=c*r-.383*cos(a),dz=s*r-.383*sin(a)
  const u=(dx*cos(a)+dz*sin(a))/.286,v=(dx*sin(a)-dz*cos(a))/.157
  mark=1-smooth((sqrt(u*u+v*v)-.89)*6)
 }
 const edge=1-smooth((abs(r-.774)-.002)*32)
 return [boss,mark,edge]
}
function rise(k,r,t){
 const [heart,paint,edge]=stamp(k,r,t)
 return .24+.251*sqrt(max(0,1-r**4))+.053*heart+.022*paint-.011*edge
}
const lower=[[0,.007],[.63,.007],[.776,.014],[.857,.042],[.944,.087],[.984,.149],[1,.24]]
function skin(side,k,base,tint,bright){
 const p=[],u=[],color=[],idx=[],n=112,steps=43
 const temp=new T.Color()
 const start=side===0?-PI/2:PI/2
 for(let j=0;j<=steps;j++){
  const r=1-(j/steps)**1.06
  for(let i=0;i<=n;i++){
   const t=start+i/n*PI,x=r*sin(t),z=r*cos(t)
   const [heart,paint,edge]=stamp(k,r,t)
   p.push(x,rise(k,r,t),z)
   u.push(.5+x*.492,.5-z*.492)
   temp.copy(base).lerp(tint,paint*.94).lerp(bright,heart*.97).multiplyScalar(1-edge*.26)
   color.push(...temp.toArray())
   if(i&&j){
    const a=j*(n+1)+i
    idx.push(a-n-2,a-n-1,a,a-n-2,a,a-1)
   }
  }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(p,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(color,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(u,2))
 geo.setIndex(idx);geo.computeVertexNormals()
 const norm=geo.attributes.normal
 for(let i=0;i<=n;i++)norm.setXYZ(steps*(n+1)+i,0,1,0)
 return geo
}
const pale=[0xffe9bc,0xb2c970,0xfab79e]
export function half(p,a,k,side,flavor,size=1){
 const shape=castShape(p,a,'rice-'+k+'-'+side+'-'+flavor,g=>{
 const bottom=lathe(g,a.starch[flavor],lower,0,0,0,64,side?PI/2:-PI/2,PI)
 // Rice speckles remain visible in the coloured dough and on the cut face.
 const shade=a.starch[flavor].clone()
 shade.vertexColors=true
 const tint=new T.Color(k===2?0x934411:0xe34826)
 const light=new T.Color(0xffbd47)
 const tone=new T.Color(pale[flavor])
 // Compensate for the albedo map underneath the stamp.
 tint.r/=tone.r;tint.g/=tone.g;tint.b/=tone.b
 light.r/=tone.r;light.g/=tone.g;light.b/=tone.b
 mesh(g,skin(side,k,new T.Color(1,1,1),tint,light),shade)
 const shape=new T.Shape()
 shape.moveTo(0,.007)
 for(const q of lower)shape.lineTo(q[0],q[1])
 for(let i=0;i<=112;i++){
  const x=cos(i*PI/112)
  shape.lineTo(x,rise(k,abs(x),x<0?-PI/2:PI/2))
 }
 for(const q of lower.slice().reverse())shape.lineTo(-q[0],q[1])
 shape.closePath()
 const wall=mesh(g,new T.ShapeGeometry(shape),a.starch[flavor])
 if(!side)wall.rotation.y=PI
 const rim=group(g)
 const random=seed(119+flavor)
 for(let i=0;i<12;i++){
  const x=(random()-.5)*1.7,z=side?.001:-.001
  ball(rim,a.cream,x,.086+random()*.25,z,.022,.012,.008,8)
 }
 gather(rim)
 })
 shape.name=['흰','쑥빛','분홍'][flavor]+' 절편 · '+(side?'먼 쪽':'가까운 쪽')
 shape.scale.setScalar(size)
 return shape
}
export function marker(p,a,k){
 const g=group(p,0,0,0,k===2?'수레바퀴 떡살':'꽃 떡살')
 cyl(g,a.walnut,0,.1,0,.91,.178,.974,60)
 ring(g,a.rim,0,.077,0,.957,.026)
 lathe(g,a.oak,[[.904,.174],[.82,.26],[.427,.313],[.328,.399],[.298,.591],[.321,.638],[.492,.718],[.495,.852],[.384,.95],[.052,.962],[0,.962]])
 ring(g,a.brass,0,.655,0,.35,.027)
 ring(g,a.dark,0,.318,0,.416,.026)
 if(k===2){
  ring(g,a.maple,0,.012,0,.55,.036)
  for(let i=0;i<8;i++)box(g,a.maple,0,-.002,0,.04,.036,1.05).rotation.y=i*PI/8
 }else for(let i=0;i<7;i++){
  const t=TAU*i/7
  ball(g,a.maple,.375*sin(t),.008,.375*cos(t),.151,.04,.277,14).rotation.y=t
 }
 cyl(g,a.saffron,0,0,0,.13,.052)
 return gather(g)
}
export function cutter(p,a){
 const g=group(p,0,0,0,'모서리가 둥근 나무 떡칼')
 slab(g,a.maple,0,.05,0,.218,.104,1.79,.10,.029)
 slab(g,a.cream,0,.024,-.11,.221,.02,1.55,.086,.008)
 slab(g,a.walnut,0,.125,.69,.304,.19,.841,.123,.045)
 for(let i=0;i<3;i++)slab(g,a.brass,0,.133,.385+.053*i,.357,.239,.038,.018,.009)
 cyl(g,a.brass,0,.257,.942,.053,.014)
 cyl(g,a.dark,0,.27,.942,.03,.014)
 return gather(g)
}