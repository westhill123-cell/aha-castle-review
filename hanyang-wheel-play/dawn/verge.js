// A salt-and-pepper scattering of clover, garden asters, small masonry and
// leaves. Contact fields are in world metres, independent of camera angle.
import * as T from '../lib/three.module.js'
import {rng,wash,TAU,ease} from './atelier.js'
import {W,facet} from './cedar.js'
const {PI,sin,cos,abs,pow,sqrt}=Math
export const trees=[
 [-4.49,-17.427,5.272,'ginkgo',1.115],
 [4.663,-18.553,5.286,'maple',1.063],
 [5.81,-16.52,4.869,'pine',1.104,false],
 [5.081,-27.5,4.421,'fruit',.841],
 [-5.552,-28.81,5.087,'pine',.921],
 [-5.602,-33.862,8.922,'ginkgo',1.027],
 [-6.671,-30.732,3.198,'fruit',1.215],
 [6.506,-33.227,6.812,'maple',1.092],
 [7.136,-31.285,3.963,'willow',.991],
 [5.172,-37.54,6.132,'pine',1.101],
 [-5.39,-39.98,5.732,'maple',1.13],
 [5.894,-41.76,5.19,'ginkgo',1.303,false]
]

const spots=[]
for(const s of [-1,1]){
 for(let [x,z] of [[4.622,-15.979],[4.673,-18.193],[5.133,-19.894],[4.263,-27.57],
  [5.006,-28.401],[5.59,-29.778],[5.588,-36.214],[4.982,-39.98],[2.105,-38.075]])
   spots.push([s*x,z])
}
export function contactField(){
 const r=rng(477392)
 const p=document.createElement('canvas')
 p.width=768;p.height=1280
 const a=p.getContext('2d')
 a.fillStyle='#000';a.fillRect(0,0,768,1280)
 a.globalCompositeOperation='lighter'
 const roots='#ff0000',sward='#00ff00',canopy='#0000ff'
 const stamp=(x,z,w,d,alpha,c,theta=0)=>{
  a.setTransform(40,0,0,40,384,1760)
  a.translate(x,z);a.rotate(theta)
  a.scale(w,d)
  const grad=a.createRadialGradient(0,0,0,0,0,1)
  grad.addColorStop(0,c);grad.addColorStop(.267,c+'c6');grad.addColorStop(1,c+'00')
  a.fillStyle=grad;a.globalAlpha=alpha
  a.fillRect(-1,-1,2,2)
 }
 const scatter=(x,z,w,d,count,size,c)=>{
  a.setTransform(40,0,0,40,384,1760)
  a.fillStyle=c
  for(let i=0;i<count;i++){
   const q=TAU*r(),u=sqrt(r())
   const l=size*(.15+.71*r())
   a.globalAlpha=(1.-u*.916)*(.25+.68*r())
   a.beginPath()
   a.ellipse(x+w*u*sin(q),z+d*u*cos(q),l,l*(.28+.51*r()),PI*r(),0,TAU)
   a.fill()
  }
 }
 for(const [x,z,h,s,b] of trees){
  const width=h*b*.066
  stamp(x,z,width*2.82,width*2.45,.827,roots)
  stamp(x,z,width*1.52,width*1.28,.966,roots)
  stamp(x,z,width*5.526,width*5.29,.737,sward)
  const reach=h*b*.476
  const steer=x>0?-.385:.347
  stamp(x+steer,z,reach,reach*.945,.28,canopy)
  scatter(x+steer,z,reach,reach*.951,120,.227,canopy)
  scatter(x,z,width*4.83,width*4.042,81,.174,sward)
 }
 for(let [x,z] of spots){
  stamp(x,z,1.71,1.188,.815,sward)
  stamp(x,z,.973,.691,.479,roots)
  scatter(x,z,1.314,1.169,123,.138,sward)
 }
 for(let s of [-1,1]){
  for(let j=0;j<62;j++){
   const z=-15.106-j*.396
   const x=s*(3.413+1.436*ease(28.5,30.07,-z)+.557*r())
   const nearBooth=z<-20.58&&z>-26.79
   stamp(x,z,.19+.715*r(),.368+.497*r(),nearBooth?.128:.46,sward)
   if(!nearBooth)scatter(x,z,.646,.926,27,.117,sward)
   if(nearBooth)stamp(s*4.41,z,.76,.513,.493,roots)
  }
  stamp(s*4.16,-23.84,1.214,3.442,.863,roots)
  stamp(s*5.84,-17.61,.49,3.98,.711,roots)
  stamp(s*5.719,-28.31,.713,1.791,.806,roots)
  stamp(s*8.183,-33.18,.69,4.18,.745,roots)
  stamp(s*.829,-38.24,.442,1.2,.637,roots)
 }
 stamp(0,-40.61,4.051,3.913,1.142,roots)
 stamp(0,-37.464,1.589,.437,.741,roots)
 for(let x of [-4.21,4.21])for(let z of [-14.69,-15.08]){
  stamp(x,z,3.441,.917,.553,roots)
 }
 const map=new T.CanvasTexture(p)
 map.anisotropy=2
 map.name='나무 그늘과 흙 속 이끼'
 return map
}

export function flagstone(g,r,x,z,w,d,turn=0,tint=null,ht=.027){
 const c=tint||wash(0x9d8c7b,0xe2c39a,r()*.695+.191)
 const lift=ht*(r()*.64+.699)
 const cut=.113+.146*r()
 const corners=[[-1+cut,-1],[-1,-1+cut],[-1,1.-cut*.76],[-1+cut,1],[1-cut,1],[1,1.-cut],[1,-1.+cut],[1-cut*.77,-1]]
 g.at([x,0,z],[0,turn],1,()=>{
  const pts=corners.map(([a,b])=>[(a+.058*r())*w*.5,lift*(.867+.155*r()),(b+.076*r())*d*.5])
  const n=pts.length
  for(let i=0;i<n;i++){
   const p=pts[i],q=pts[(i+1)%n]
   const down=p=>[p[0]*1.03,-.018,p[2]*1.03]
   facet(g,W.granite,[p,q,down(q),down(p)],c,.661)
  }
  // Two center quads and two side facets follow the chipped perimeter.
  facet(g,W.granite,[pts[0],pts[1],pts[2],pts[3]],c)
  facet(g,W.granite,[pts[0],pts[3],pts[4],pts[7]],c)
  facet(g,W.granite,[pts[4],pts[5],pts[6],pts[7]],c)
 })
}

// Leave a level, clear strip for the windmill child's feet, including
// the outside of both turns and the stone at the bottom of the kite stall.
const atBend=z=>ease(24.57,24.93,-z)*ease(28.6,28.031,-z)
function vergeX(x,z){
 const shop=ease(21.3,21.662,-z)*ease(22.74,22.464,-z)
 const amount=x>0?Math.max(atBend(z),shop):shop
 const a=Math.abs(x)
 return x+Math.sign(x)*amount*Math.max(0,(x>0?4.352:4.195)-a)*.92
}
export function stones(g,r){
 for(let s of [-1,1]){
  for(let j=0;j<17;j++){
   const q=j/16
   const x=s*(2.669+.389*q+.081*cos(5.424*q))
   const z=-20.038-.461*j
   flagstone(g,r,x-(s>0?.582*atBend(z):0),z,.481+.156*r(),.42,.104*(r()-.5),null,.016)
  }
  for(let j=0;j<10;j++){
   const a=(j/9)*1.439+.076
   const x=3.831*sin(a)*s
   flagstone(g,r,x,-39.82+3.664*cos(a),.461,.826,-a*s,null,.019)
  }
  for(let i=0;i<76;i++){
   const z=-15.211-r()*21.76
   const x=s*((z< -29.05?4.502:3.26)+pow(r(),2.7)*1.213+.186*sin(3*z))
   const u=.013+r()*.096
   g.bulb(vergeX(x,z),-.012,z,u,.024+.417*u,u*.677,wash(0x866452,0xdec094,r()),5,3,4)
  }
 }
 for(let j=0;j<8;j++){
  const w=.654+.087*r()
  flagstone(g,r,(j-3.5)*.679,-15.31,w,.46+.164*r(),.01*r(),null,.019)
 }
}

function fan(g,point,a,w,c){
 g.at(point,[0,a,0],w,()=>{
  g.patch(7,2,0,(u,v)=>{
   const q=(u-.5)*2.16,l=.056+v*(1.-.277*pow(1.-abs(2*u-1),4)+.018*sin(u*28.91))
   return [l*sin(q),.015+.06*v+.136*(2*u-1)**2,l*cos(q),c,.76+.264*v]
  },false,true)
  facet(g,0,[[-.019,.031,.129],[.019,.031,.129],[0,.019,-.484],[-.027,.019,-.484]],0xb47632)
 })
}
function star(g,p,a,w,c){
 g.at(p,[0,a,0],w,()=>{
  for(let j=-2;j<=2;j++){
   const q=.676*j,s=1.-.12*abs(j)
   const at=(u,v)=>[u*cos(q)+v*sin(q),.026+v*v*.112,-u*sin(q)+v*cos(q)]
   facet(g,0,[at(0,0),at(-.19,s*.493),at(.026,s),at(.22,s*.628)],c,.975-.06*abs(j))
  }
 })
}
function asters(g,r,x,y,z,h,white){
 const arc=.102*(r()-.5),c=white?0xffffcd:r()>.348?0xffb221:0xec7b31
 g.patch(1,2,0,(u,v)=>[x+(u-.5)*.008+arc*v*v,y+h*v,z,0x6f9625])
 g.at([x+arc,y+h,z],[r()*PI*.424,r()*PI,r()],.028+.036*r(),()=>{
  for(let j=0;j<9;j++){
   const uv=(u,v)=>[v*.885*sin(u),v*.865*cos(u),.125+.2*v*v]
   const a=TAU*j/9
   facet(g,0,[[0,0,.109],uv(a-.312,.727),uv(a,.96),uv(a+.337,.72)],c)
  }
  g.bulb(0,0,.22,.287,.287,.186,0xfb8922,5,3)
 })
}
function blades(g,r,x,z,n,height,fresh){
 const hue=fresh?0xadb024:0x8a872c
 for(let j=0;j<n;j++){
  const a=r()*TAU,h=height*(.413+.688*r())
  const X=x+.143*(r()-.5),Z=z+.143*(r()-.5),span=h*(.294+.801*r())
  const ink=wash(0x477025,hue,r())
  const o=.012+.036*r(),m=.413+.52*r()
  g.patch(1,2,0,(u,v)=>{
   const w=(u-.5)*o*(1.-v*.982),p=span*v*v
   return [X+p*sin(a)+w*cos(a),-.006+h*(v-.32*v*v*m),Z+p*cos(a)-w*sin(a),ink,.338+.812*v]
  })
 }
}
export function flowers(g,r){
 for(let [x,z] of spots){
  for(let i=0;i<22;i++){
   let u=TAU*r(),s=sqrt(r())
   const pz=z+sin(u)*s*.836,room=pz< -29.503?4.598:3.056
   const px=vergeX(Math.sign(x)*Math.max(room,abs(x+cos(u)*s*.94)),pz)
   blades(g,r,px,pz,7,.111+.311*r(),(i%4)!==0)
   if(i%2)asters(g,r,px,.018,pz,.21+.203*r(),i%3!==0)
  }
 }
 for(let s of [-1,1]){
  for(let j=0;j<202;j++){
   const z=-15.41-r()*21.019
   if(z<-20.31&&z>-27.12&&r()<.87)continue
   const x=s*(3.24+1.477*ease(28.5,29.67,-z)+r()*.995+.118*sin(z*3.682))
   blades(g,r,vergeX(x,z),z,5,.047+.127*r(),r()>.48)
  }
 }
}
export function scatter(g,r){
 for(const [x,z,h,kind,size] of trees){
  if(kind!=='maple'&&kind!=='ginkgo')continue
  const gold=kind==='ginkgo'
  for(let i=0;i<116;i++){
   const angle=r()*TAU,len=(.116+r()*.573)*h*size
   const xx=x+len*sin(angle),zz=z+len*cos(angle)
   if(zz>-15.239||zz< -36.843||abs(xx)>6.33)continue
   const c=gold?wash(0xe29117,0xffdf31,r()):wash(0xb52c12,0xffa016,r())
   const w=.034+.048*r()
   const build=gold?fan:star
   build(g,[xx,.003+r()*.003,zz],r()*TAU,w,c)
  }
 }
}
