import * as T from '../lib/three.module.js'

// Educational enlargement of an angbu-ilgu. Origin at ground level,
// east = +x, north = -z. Hours are local apparent solar hours.
const V=(x,y,z)=>new T.Vector3(x,y,z),PI=Math.PI,RAD=PI/180,TAU=PI*2
const {cos,sin,acos,asin,tan,hypot,min,max,sqrt,abs}=Math
const LAT=37.57*RAD,OB=23.44*RAD,S=sin(LAT),C=cos(LAT),R=.56,Y=.85
const root=V(0,-S,C)
function sun(h,d){
 const H=(h-12)*15*RAD,a=cos(d),b=sin(d)
 return V(-a*sin(H),S*b+C*a*cos(H),S*a*cos(H)-C*b)
}
function polar(h,d){
 const v=sun(h,d),f=acos(max(-1,min(1,v.y)))/(PI*.5*hypot(v.x,v.z))
 return [-v.x*f,-v.z*f]
}
function plate(type){
 const side=1536,canvas=document.createElement('canvas')
 canvas.width=canvas.height=side
 const c=canvas.getContext('2d'),m=side*.5
 c.translate(m,m);c.scale(m,m)
 const ink=type==='sky'
 const field=c.createRadialGradient(-.16,-.18,0,0,0,1)
 field.addColorStop(0,ink?'#38535a':'#233f43')
 field.addColorStop(.59,ink?'#294143':'#1a2928')
 field.addColorStop(1,ink?'#19292c':'#132326')
 c.fillStyle=field;c.fillRect(-1,-1,2,2)
 let seed=49373
 const rand=()=>((seed=seed*16807%2147483647)/2147483647)
 for(let j=0;j<22000;j++){
  const x=rand()*2-1,y=rand()*2-1
  c.fillStyle=j%3?'#00030924':'#b3e4c825'
  c.fillRect(x,y,.001+.0035*rand(),.001+.0017*rand())
 }
 function arc(r,width,color){
  c.beginPath();c.arc(0,0,r,0,TAU);c.lineWidth=width;c.strokeStyle=color;c.stroke()
 }
 function text(s,x,y,size,color='#f2d695',angle=0){
  c.save();c.translate(x,y);c.rotate(angle);c.scale(size/88,size/88)
  c.font='bold 88px Batang, MingLiU, "Malgun Gothic", serif'
  c.fillStyle=color;c.textAlign='center';c.textBaseline='middle';c.fillText(s,0,2);c.restore()
 }
 const curve=(fn,n,width,color)=>{
  c.beginPath()
  for(let j=0;j<=n;j++){
   const [x,y]=fn(j/n)
   if(j)c.lineTo(x,y);else c.moveTo(x,y)
  }
  c.strokeStyle=color;c.lineWidth=width;c.stroke()
 }
 const silver='#e0e6d9',gold='#ffd386'
 if(ink){
  // Declination pairs for the 24 solar terms give 13 tracks.
  for(let j=-6;j<=6;j++){
   const d=asin(sin(OB)*sin(j*15*RAD)),span=acos(-tan(LAT)*tan(d))/(15*RAD)
   curve(t=>polar(12+span*(2*t-1),d),180,j===0?.0058:abs(j)===6?.0045:.0028,j===0?gold:abs(j)===6?'#efd097':'#b6cec6')
  }
  // Principal double hours, with educational half-hour subdivisions.
  for(let j=9;j<=39;j++){
   const h=j/2,D=atanFloor(h)
   if(D>=OB)continue
   curve(t=>polar(h,D+(OB-D)*t),32,j%4===0?.005:j%2===0?.0033:.0019,j%4===0?gold:j%2===0?silver:'#a4beba')
  }
  for(let j=0;j<7;j++){
   const h=6+2*j,[x,y]=polar(h,OB+.057)
   if(hypot(x,y)<.987)text('卯辰巳午未申酉'[j],x,y,.049,'#ffe6a6')
  }
  for(let j=0;j<16;j++){
   const a=j*TAU/16,x=sin(a),y=cos(a)
   curve(t=>[x*(.972+.024*t),y*(.972+.024*t)],1,.0036,gold)
  }
  for(const z of [-1,1]){
   for(let i=0;i<3;i++){
    const d=(i-1)*OB
    const [u,v]=polar(12+z*(3.6+i*.35),d)
    c.beginPath();c.arc(u,v,.008,0,TAU);c.fillStyle=gold;c.fill()
   }
  }
  arc(.997,.006,'#f0cb80')
 }else{
  for(const r of [.837,.848,.875,.965,.991])arc(r,.0027,r===.875?silver:gold)
  for(let j=0;j<120;j++){
   const a=j*TAU/120
   c.save();c.rotate(a)
   c.fillStyle=j%5===0?gold:silver
   c.fillRect(-.0019,-.874,j%5===0?.006:.0028,j%5===0?.025:.012)
   c.restore()
  }
  const directions='子癸丑艮寅甲卯乙辰巽巳丙午丁未坤申庚酉辛戌乾亥壬'
  for(let j=0;j<24;j++){
   const a=j*TAU/24
   c.save();c.rotate(a)
   if(j%6===0){
    c.fillStyle='#824128';c.beginPath();c.arc(0,-.918,.040,0,TAU);c.fill()
    c.strokeStyle=gold;c.lineWidth=.003;c.stroke()
   }
   text(directions[j],0,-.918,j%6===0?.061:.053,j%6===0?'#ffedb5':silver)
   c.rotate(PI/24);c.fillStyle=gold
   c.beginPath();c.moveTo(0,-.949);c.lineTo(.008,-.922);c.lineTo(0,-.894);c.lineTo(-.008,-.922);c.closePath();c.fill()
   c.restore()
  }
 }
 const texture=new T.CanvasTexture(canvas)
 texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=8
 return texture
}
function atanFloor(h){
 return max(-OB,Math.atan(-cos((h-12)*15*RAD)/tan(LAT)))
}
function inside(){
 const a=[],uv=[],idx=[],A=144,B=52
 for(let y=0;y<=B;y++){
  const q=y/B,e=q*PI*.5
  for(let j=0;j<=A;j++){
   const t=j*TAU/A,sx=sin(t),cz=cos(t)
   a.push(R*sin(e)*sx,-R*cos(e),-R*sin(e)*cz)
   uv.push(.5+.5*q*sx,.5+.5*q*cz)
   if(j<A&&y<B){const v=y*(A+1)+j;idx.push(v,v+A+1,v+1,v+1,v+A+1,v+A+2)}
  }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(a,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(idx)
 return geo
}
function bowlMaterial(){
 return new T.ShaderMaterial({
  side:T.DoubleSide,
  uniforms:{ink:{value:plate('sky')},sol:{value:V(0,1,0)}},
  vertexShader:`varying vec2 st;varying vec3 point;
   void main(){st=uv;point=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}`,
  fragmentShader:`uniform sampler2D ink;uniform vec3 sol;varying vec2 st;varying vec3 point;
   void main(){
    vec3 paint=texture2D(ink,st).rgb;
    vec3 normal=-normalize(point);
    vec3 hit=point-point.y*sol/max(sol.y,0.0001);
    float opened=(1.0-smoothstep(.549,.564,length(hit.xz)))*smoothstep(0.0,.085,sol.y);
    float direct=max(0.0,dot(sol,normal))*opened;
    vec3 col=paint*(vec3(.52,.60,.71)+direct*vec3(1.19,1.02,.78));
    col+=vec3(.019,.034,.032)*smoothstep(.20,.94,normal.y);
    col+=vec3(.080,.060,.027)*opened*pow(max(0.0,dot(normal,normalize(sol+vec3(0.,1.15,.34)))),12.);
    gl_FragColor=vec4(col,1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`
 })
}
// Weld the numerous ornamental elements into a single draw per alloy.
function cast(group){
 const sets=new Map()
 const alloy=(name,color,metalness=.46,roughness=.38)=>{
  const material=new T.MeshStandardMaterial({color,metalness,roughness})
  material.name=name
  return material
 }
 const bronze=alloy('charcoal bronze',0x263537),jade=alloy('verdigris',0x357271,.38),gold=alloy('gilt brass',0xe6ac53,.52,.26)
 const bright=alloy('worn edge',0xffdb89,.38,.31),silver=alloy('silver wire',0xc0dad8,.47,.31),copper=alloy('copper',0x8d5735)
 function add(geo,mat){
  if(!sets.has(mat))sets.set(mat,{a:[],n:[],f:[]})
  const {a,n,f}=sets.get(mat),j=a.length/3
  const p=geo.attributes.position,b=geo.attributes.normal
  for(let i=0;i<p.count;i++){a.push(p.getX(i),p.getY(i),p.getZ(i));n.push(b.getX(i),b.getY(i),b.getZ(i))}
  for(let i=0;i<(geo.index?geo.index.count:p.count);i++)f.push(j+(geo.index?geo.index.getX(i):i))
  geo.dispose()
 }
 function hoop(y,r,t,mat){add(new T.TorusGeometry(r,t,8,112).rotateX(PI*.5).translate(0,y,0),mat)}
 function lathe(profile,m,x=0,z=0,n=80){
  add(new T.LatheGeometry(profile.map(([r,y])=>new T.Vector2(r,y)),n).translate(x,0,z),m)
 }
 function ball(x,y,z,r,mat,q=1){add(new T.SphereGeometry(r,12,8).scale(1,q,1).translate(x,y,z),mat)}
 function rod(p,q,r,mat,r2=r){
  const v=q.clone().sub(p),center=p.clone().lerp(q,.5)
  const g=new T.CylinderGeometry(r2,r,v.length(),14)
  g.applyQuaternion(new T.Quaternion().setFromUnitVectors(V(0,1,0),v.normalize()))
  add(g.translate(center.x,center.y,center.z),mat)
 }
 function pipe(points,r,mat,steps=14){
  add(new T.TubeGeometry(new T.CatmullRomCurve3(points),steps,r,7,false),mat)
 }
 const body=[]
 for(let j=0;j<=38;j++){
  const a=Math.PI*j/76
  body.push([.582*sin(a),Y-.582*cos(a)])
 }
 lathe(body,bronze,0,0,128)
 lathe([[.554,.793],[.59,.796],[.598,.803],[.616,.808],[.63,.815],[.659,.819],[.672,.832],[.674,.848],[.561,.849]],bronze,0,0,128)
 hoop(.847,.663,.008,gold);hoop(.848,.566,.006,bright)
 hoop(.826,.668,.005,bright);hoop(.811,.613,.005,copper)
 hoop(.786,.582,.005,gold)
 hoop(.776,.58,.009,jade);hoop(.758,.578,.0045,bright)
 hoop(.73,.572,.003,silver);hoop(.668,.553,.006,copper)
 hoop(.489,.457,.005,gold);hoop(.469,.443,.005,copper)
 // Alternating lotus petals at the lower shell.
 for(let j=0;j<24;j++){
  const a=j*TAU/24
  const point=(da,v)=>V(.587*sin(v)*sin(a+da),Y-.587*cos(v),.587*sin(v)*cos(a+da))
  pipe([point(0,.23),point(-.072,.53),point(-.079,.68),point(0,.873),point(.079,.68),point(.072,.53),point(0,.23)],.0039,j%2?copper:gold)
  const p=point(0,.725)
  ball(p.x,p.y,p.z,.009,bright)
 }
 for(let j=0;j<4;j++){
  const a=(j+.5)*PI*.5
  const at=(r,y,side=0)=>V(r*sin(a)+side*cos(a),y,r*cos(a)-side*sin(a))
  const foot=at(.539,0)
  lathe([[0,.001],[.079,.001],[.085,.013],[.08,.024],[.062,.034],[.058,.051],[.037,.064],[0,.066]],bronze,foot.x,foot.z,32)
  for(const [y,r] of [[.019,.081],[.051,.051]])add(new T.TorusGeometry(r,.005,6,32).rotateX(PI*.5).translate(foot.x,y,foot.z),gold)
  const form=[[.539,.042],[.54,.105],[.503,.17],[.494,.27],[.505,.40],[.55,.55],[.592,.676],[.615,.763],[.591,.81]]
  pipe(form.map(p=>at(...p)),.033,bronze,30)
  for(const side of [-1,1]){
   pipe(form.map(([r,y])=>at(r+.021,y,side*.022)),.0054,gold,30)
   pipe([at(.575,.621),at(.593,.664,side*.067),at(.638,.722,side*.074),at(.638,.739,side*.044),at(.636,.721,side*.037)],.011,jade)
   const pearl=at(.636,.721,side*.037)
   ball(pearl.x,pearl.y,pearl.z,.012,bright)
   pipe([at(.512,.178),at(.463,.208,side*.055),at(.476,.26,side*.077),at(.5,.258,side*.057)],.008,copper)
  }
  for(const [r,y,m] of [[.537,.109,gold],[.501,.302,jade],[.574,.624,gold],[.606,.751,gold]]){
   const p=at(r,y)
   ball(p.x,p.y,p.z,.046,m,.48)
  }
  const pin=at(.642,.769)
  ball(pin.x,pin.y,pin.z,.032,copper,1.19)
  ball(pin.x*1.04,pin.y,pin.z*1.04,.018,bright)
  const tie=at(.535,.103);rod(tie,V(0,.103,0),.021,bronze)
  rod(at(.529,.12),V(0,.12,0),.0045,gold)
 }
 lathe([[0,.067],[.082,.071],[.099,.089],[.099,.114],[.075,.13],[.036,.146],[.026,.192],[.035,.218],[.108,.261],[.142,.289],[0,.29]],bronze)
 for(const [h,r] of [[.099,.099],[.131,.07],[.202,.031],[.279,.131]])hoop(h,r,.005,gold)
 // The conical gnomon rises from the southern wall towards the pole.
 const needle=t=>root.clone().multiplyScalar(t).add(V(0,Y,0))
 rod(needle(R+.003),needle(.464),.047,bronze,.037)
 rod(needle(.534),needle(.514),.046,gold,.045)
 rod(needle(.477),needle(.454),.04,gold,.035)
 rod(needle(.458),needle(0),.0274,bright,.0014)
 rod(needle(.411),needle(.401),.026,bronze,.025)
 rod(needle(.391),needle(.385),.025,copper,.024)
 for(const [material,{a,n,f}] of sets){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(a,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setIndex(f)
  const mesh=new T.Mesh(g,material)
  mesh.name=material.name;mesh.castShadow=false;mesh.receiveShadow=false;group.add(mesh)
 }
}
function project(group){
 // A finite segment of the needle projects onto the concave wall. The
 // circular opening of the bowl clips grazing rays before they reach it.
 const N=48,geo=new T.BufferGeometry(),xyz=new Float32Array((N+1)*12)
 const col=[],idx=[]
 for(let j=0;j<=N;j++){
  for(let a=0;a<4;a++){
   col.push(.0005,.0009,.002,a===0||a===3?0:.94*min(1,(N-j)/6))
   const k=4*j+a
   if(j<N&&a<3)idx.push(k,k+1,k+4,k+1,k+5,k+4)
  }
 }
 const pos=new T.BufferAttribute(xyz,3).setUsage(T.DynamicDrawUsage)
 geo.setAttribute('position',pos);geo.setAttribute('color',new T.Float32BufferAttribute(col,4));geo.setIndex(idx)
 const shadow=new T.Mesh(geo,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,transparent:true,depthWrite:false}))
 shadow.frustumCulled=false;shadow.name='gnomon shadow';shadow.renderOrder=3
 const halo=new T.Mesh(new T.TorusGeometry(.028,.0047,8,44),new T.MeshBasicMaterial({color:0xffee91}))
 const dot=new T.Mesh(new T.SphereGeometry(.016,18,10),new T.MeshBasicMaterial({color:0xff6416}))
 halo.name='reading ring';dot.name='reading point'
 group.add(shadow,halo,dot)
 const widths=[-1.36,-.74,.74,1.36]
 const p=V(),up=V(0,0,1),q=V()
 return function(s){
  shadow.visible=halo.visible=dot.visible=s.y>1e-8
  if(!shadow.visible)return null
  const D=s.clone().negate(),k=root.dot(D),normal=root.clone().cross(D).normalize()
  const extent=R/max(1,root.clone().addScaledVector(s,S/s.y).length())
  for(let j=0;j<=N;j++){
   const v=j*extent/N,t=-v*k+sqrt(max(0,R*R-v*v*(1-k*k)))
   p.copy(root).multiplyScalar(v).addScaledVector(D,t)
   const width=.007+v*.047
   for(let a=0;a<4;a++){
    q.copy(p).addScaledVector(normal,width*widths[a]).setLength(R-.0038)
    pos.setXYZ(j*4+a,q.x,q.y+Y,q.z)
   }
  }
  pos.needsUpdate=true
  const tip=D.clone().multiplyScalar(R);tip.y+=Y
  halo.position.copy(tip).addScaledVector(s,.005)
  halo.quaternion.setFromUnitVectors(up,s)
  dot.position.copy(halo.position)
  return tip
 }
}
export function makeClock(){
 const group=new T.Group(),mat=bowlMaterial()
 group.name='Angbu-ilgu'
 const bowl=new T.Mesh(inside(),mat)
 bowl.position.y=Y;bowl.name='hour and solar-term inlay';group.add(bowl)
 const rim=new T.Mesh(new T.RingGeometry(.56,.671,144),new T.MeshStandardMaterial({map:plate('rim'),metalness:.17,roughness:.54}))
 rim.rotation.x=-PI*.5;rim.position.y=Y;rim.name='24 bearings';group.add(rim)
 cast(group)
 let tip=null
 const draw=project(group)
 function update(hour=12,season=0){
  const s=sun(hour,max(-1,min(1,season))*OB)
  mat.uniforms.sol.value.copy(s);tip=draw(s)
 }
 update(12,0)
 return {group,update,get tip(){return tip}}
}
