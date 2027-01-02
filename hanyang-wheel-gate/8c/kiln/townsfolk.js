// 그릇집 손님 (trial only): townspeople built exactly like the market's own residents, so a customer in
// the pottery looks like the people on the street. The building code below is copied from
// promenade/market.js (face, hair and hats, jacket and collar, chima or trousers, sleeves, cuffs, hands
// and shoes, with the same sizes, colours and shading), without touching the street itself. Each
// customer is one skinned mesh with its own bones, posed here by the pottery's own animation.
import * as T from '../lib/three.module.js'
const {PI,sin,cos,abs}=Math,tau=PI*2
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v))
const mix=(a,b,t)=>a+(b-a)*t
const ease=t=>t*t*(3-2*t)
const geometryCache=new Map(),colors=new Map()
export function makeFolk({female=false,dress=0x625044,coat=0xe7c68a,hat=0,size=1,seed=0,style='watch'}){
 const bones=[],shadows=[],palms=[],movingParts=[]
 const batch=()=>({p:[],n:[],c:[],ind:[],j:[],w:[]})
 const town=batch(),cast=batch()
 let local=null
 function place(parent,x=0,y=0,z=0,rx=0,ry=0,rz=0,size=1,animate=false){
  const o=animate?new T.Bone():new T.Object3D()
  o.position.set(x,y,z);o.rotation.set(rx,ry,rz);o.scale.setScalar(size)
  if(parent)parent.add(o)
  o.updateWorldMatrix(true,false)
  o.slot=animate?bones.push(o)-1:parent?.slot
  return o
 }
 const joint=(p,x=0,y=0,z=0,rx=0,ry=0,rz=0,s=1)=>place(p,x,y,z,rx,ry,rz,s,true)
 const rig=joint(null)
 function geom(id,make){
  if(!geometryCache.has(id))geometryCache.set(id,make())
  return geometryCache.get(id)
 }
 const m=new T.Matrix4(),nm=new T.Matrix3(),v=new T.Vector3(),normal=new T.Vector3()
 const euler=new T.Euler(),q=new T.Quaternion(),scale=new T.Vector3(),inv=new T.Quaternion(),fromWorld=new T.Matrix4()
 const rimCount=9
 function add(g,c,x,y,z,w,h,d,rx=0,ry=0,rz=0){
  const moving=local.slot!==undefined,b=moving?cast:town
  if(!colors.has(c))colors.set(c,new T.Color(c))
  const rgb=colors.get(c),first=b.p.length/3,start=b.ind.length,bounds=new T.Box3()
  m.compose(v.set(x,y,z),q.setFromEuler(euler.set(rx,ry,rz)),scale.set(w,h,d)).premultiply(local.matrixWorld)
  nm.getNormalMatrix(m)
  const a=g.attributes.position,N=g.attributes.normal
  for(let i=0;i<a.count;i++){
   v.fromBufferAttribute(a,i).applyMatrix4(m)
   bounds.expandByPoint(v)
   normal.fromBufferAttribute(N,i).applyMatrix3(nm).normalize()
   b.p.push(v.x,v.y,v.z);b.n.push(normal.x,normal.y,normal.z)
   const tone=clamp(.914+.112*normal.y+(moving?.03:.037*sin(v.x*16+v.y*132+v.z*24)*cos(v.y*3.1+v.z*19)),.74,1.11)
   const pigment=g.attributes.color
   if(pigment)b.c.push(pigment.getX(i)*tone*1.23,pigment.getY(i)*tone*1.23,pigment.getZ(i)*tone*1.23)
   else b.c.push(rgb.r*tone,rgb.g*tone,rgb.b*tone)
   if(moving){b.j.push(local.slot,0,0,0);b.w.push(1,0,0,0)}
  }
  const ii=g.index.array
  for(let k=0;k<ii.length;k++)b.ind.push(first+ii[k])
  const parts=moving?movingParts:shopParts
  parts.push({slot:local.slot,box:bounds.expandByScalar(.00001),first,end:first+a.count,start,stop:b.ind.length,flex:false})
 }
 const box=(c,x,y,z,w,h,d,a=0,b=0,r=0)=>add(geom('box',()=>new T.BoxGeometry()),c,x,y,z,w,h,d,a,b,r)
 function orb(c,x,y,z,w,h=w,d=w,a=0,b=0,r=0,n=10){
  if(local.slot!==undefined&&Math.max(w,h,d)<.024)n=Math.min(n,Math.max(w,h,d)<.013?5:6)
  else if(n===10&&Math.max(w,h,d)<.083)n=7
  else if(local.slot!==undefined&&n>=12&&Math.max(w,h,d)<.083)n=Math.max(9,Math.round(n*.77))
  add(geom('ball'+n,()=>new T.SphereGeometry(1,n,Math.max(4,Math.floor(n*.63)))),c,x,y,z,w,h,d,a,b,r)
 }
 const rod=(c,x,y,z,top,bot,h,a=0,b=0,r=0,n=12)=>add(geom('cy'+[n,top/bot],()=>new T.CylinderGeometry(top/bot,1,1,n)),c,x,y,z,bot,h,bot,a,b,r)
 const ring=(c,x,y,z,w,d,rad,a=0,b=0,r=0,n=14)=>add(geom('hoop'+[n,rad/w],()=>new T.TorusGeometry(1,rad/w,5,n)),c,x,y,z,w,d,w,a,b,r)
 function bowl(c,x,y,z,w,h,d,pts,n=14,ruffles=0){
  const g=geom('pot'+[n,pts,ruffles],()=>{
   const geo=new T.LatheGeometry(pts.map(([a,b])=>new T.Vector2(a,b)),n)
   if(ruffles){
    const p=geo.attributes.position
    for(let i=0;i<p.count;i++){
     const k=1+(Math.floor(i/pts.length)%2)*ruffles*(1-p.getY(i))
     p.setXYZ(i,p.getX(i)*k,p.getY(i),p.getZ(i)*k)
    }
    geo.computeVertexNormals()
   }
   return geo
  })
  add(g,c,x,y,z,w,h,d)
 }
 const wood=0x7e422a,dark=0x482422,bark=0xa55d32,honey=0xe19b4e,light=0xffd985,ivory=0xfff1d4
 const jade=0x13867b,red=0xbf3537,plum=0x82364f,navy=0x254562,hair=0x2d2129,leaf=0x587b31
 // Four scalloped textile awnings, with woven edging and contrasting ridge seams.
 function cord(c,pts,r,steps=10){
  const path=new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p)))
  const facets=r<.009?4:6
  const g=new T.TubeGeometry(path,steps,r,facets,false)
  const pos=g.attributes.position
  for(const index of [0,steps]){
   const point=path.getPoint(index/steps)
   for(let j=0;j<=facets;j++)pos.setXYZ(index*(facets+1)+j,point.x,point.y,point.z)
  }
  g.computeVertexNormals();add(g,c,0,0,0,1,1,1)
 }
 // Thin folded surfaces are built in pairs to shade either side of paper.
 // Keeping them in the cast's vertex-colour batch costs no extra draw calls.
 function fold(c,a,b,d){
  const p=[...a,...b,...d,...a,...d,...b]
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(p,3))
  g.setIndex([0,1,2,3,4,5]);g.computeVertexNormals()
  add(g,c,0,0,0,1,1,1)
 }
 function stick(c,a,b,r,tip=r,n=7){
  const p=new T.Vector3(...a),v=new T.Vector3(...b).sub(p)
  const h=v.length(),rot=new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),v.normalize()))
  p.addScaledVector(v,h*.5)
  rod(c,p.x,p.y,p.z,tip,r,h,rot.x,rot.y,rot.z,n)
 }

 function hand(wrist,skin,s){
  local=wrist
  orb(skin,0,-.047,.003,.052,.061,.034,0,0,0,12)
  const fingers=joint(wrist,0,-.078,.006)
  local=fingers
  for(let j=0;j<4;j++){
   const r=(j-1.5)/1.5,h=[.041,.047,.046,.037][j]
   orb(skin,s*r*.04,-.018,.002,.014,h,.016,-.08,0,s*r*.155,9)
  }
  local=wrist
  orb(skin,.047*s,-.049,.021,.02,.039,.02,-.49,0,.55*s,9)
  return {fingers}
 }
 const pack=()=>{}
 function face(head,skin,seed,female,young){
  const g=geom('cheeks',()=>new T.SphereGeometry(1,32,24)),first=cast.c.length
  {
   add(g,skin,0,.009,0,.237,.231,.219)
   const p=g.attributes.position
   for(let j=0;j<p.count;j++){
    const x=abs(p.getX(j)),y=p.getY(j),z=p.getZ(j)
    if(z<.25)continue
    const blush=Math.exp(-(((x-.585)/.196)**2+((y+.23)/.12)**2))*(female?.5:.34)
    const under=.13*Math.exp(-(((x-.39)/.19)**2+((y-.17)/.22)**2))
    cast.c[first+3*j]*=1+blush*.49-under
    cast.c[first+3*j+1]*=1-blush*.92-under
    cast.c[first+3*j+2]*=1-blush*.4-under
   }
  }
  const z=(x,y)=>.219*Math.sqrt(Math.max(.05,1-(x/.237)**2-((y-.009)/.231)**2))
  const lip=0x81342d,w=young?.045:seed===6?.04:.036
  const smileRig=joint(head,0,-.061,.208),brows=joint(head,0,.082,.206)
  local=place(smileRig,0,.061,-.208)
  const smile=Array.from({length:9},(_,i)=>{
   const k=i/4-1,x=w*k,y=-.069+.013*k*k
   return [x,y,z(x,y)+.0024]
  })
  cord(lip,smile,.0047,16)
  {
   const gape=young?.018:female?.014:.012
   const p=[],tri=[]
   // A smile with a single curved opening.
   for(let j=0;j<=12;j++){
    const u=j/6-1,x=w*u,y=-.067+.011*u*u,low=y-gape*(1-u*u)
    p.push(x,low,z(x,low)+.003,x,y,z(x,y)+.003)
    const k=2*j;if(j)tri.push(k-2,k,k-1,k,k+1,k-1)
   }
   const mesh=new T.BufferGeometry();mesh.setAttribute('position',new T.Float32BufferAttribute(p,3));mesh.setIndex(tri);mesh.computeVertexNormals()
   add(mesh,0x642435,0,0,0,1,1,1)
   orb(0xd95c54,0,-.067-.764*gape,z(0,-.067-.764*gape)+.004,.017,.003,.0018,.32,0,0,8)
  }
  local=head
  orb(skin,0,-.021,.216,.014,.010,.010,0,0,0,14)
  for(const side of [-1,1]){
   local=head
   orb(skin,side*.219,-.005,-.003,.041,.051,.04,0,0,0,13)
   orb(0xea916d,side*.238,-.006,.024,.014,.025,.01,0,side*.59,0,10)
   local=place(brows,0,-.082,-.206)
   const brow=Array.from({length:7},(_,j)=>{
    const x=side*(.055+.066*j/6),y=(young?.079:.086)+.009*sin(PI*j/6)-(seed===2?.008:.003)*j/6
    return [x,y,z(x,y)+.002]
   })
   cord(0x512b26,brow,female?.005:.007,9)
  }
  local=head
  return {smileRig,brows}
 }
 const tunic=[[0,0],[.96,0],[1,.075],[.86,.42],[.89,.66],[1,.87],[.8,.946],[.416,1],[0,1]]
 function figure(x,z,angle,size,female,dress,coat,hat,style,travel=0,seed=0,role=''){
  const firstPart=movingParts.length
  const held=({gam:1,jar:-1,root:1,silk:-1,inkkeeper:1,reel:-1,windboy:-1,breeze:-1,scroll:-1,maple:-1,fan:-1})[role]||0
  const kindScroll=role==='scroll',porter=role==='porter',bundle=role==='bundle',seller=style==='sell'||style==='vendor'
  const phase=seed*2.19,skin=[0xffc28b,0xffce9c,0xf2af7c][seed%3]
  const base=joint(rig,x,0,z,0,angle,0,size)
  const lower=joint(base,0,.633),body=joint(lower,0,.022),mom=style==='mother'
  shadows.push({p:base.position,w:.419*size,d:.387*size})
  const head=joint(body,0,.684,.012)
  local=head
  const young=size<.87,streetKid=young&&female,tailor=female&&style==='sell'
  const ties=[]
  const {smileRig,brows}=face(head,skin,seed,female,young)
  const top=hat===-1?skin:hair
  orb(top,0,hat?.059:.073,-.038,.242,hat?.212:.224,.214,0,0,0,17)
  for(const sign of [-1,1]){
   const split=streetKid?-.037:tailor?.027:0
   orb(top,sign*(hat?.099:.113)+split*.4,hat?.151:.185,hat?.059:.082,hat?.111:.134,.082,hat?.093:.105,0,0,-sign*.423,15)
  }
  if(streetKid){
   for(let j=-2;j<=2;j++)orb(hair,.052*j,.182+.005*j*j,.123-.005*j*j,.041,.076,.061,.35,0,-.19,16)
  }
  const eyes=joint(head,0,.014),pupils=joint(eyes,0,0,.205)
  function lens(c,y,z,width,height,depth){
   const shape=geom('iris',()=>new T.LatheGeometry([[1,0],[.74,.68],[0,1]].map(([r,h])=>new T.Vector2(r,h)),14).rotateX(PI/2))
   add(shape,c,0,y,z,width,height,depth)
  }
  for(const sign of [-1,1]){
   const eyeX=sign*(young?.087:.084),size=young?1.06:female?.998:.95
   local=place(eyes,eyeX,0,.205,0,sign*.35,0,size)
   lens(0xfff4e1,0,-.001,.038,.041,.008)
   cord(0x34222a,[[-sign*.034,.02,.003],[-sign*.017,.036,.007],[0,.039,.007],[sign*.017,.036,.007],[sign*.034,.021,.003]],female?.0046:.0033)
   if(female)cord(0x34222a,[[sign*.021,.032,.006],[sign*.034,.03,.005],[sign*.043,.037,.003]],.003,5)
   local=place(pupils,eyeX,0,0,0,sign*.35,0,size)
   lens(0x472129,0,.004,.031,.039,.009)
   lens(0xa45121,-.015,.009,.024,.022,.004)
   lens(0x211723,.006,.012,.024,.028,.005)
   orb(0xffdfab,.008,-.021,.015,.004,.004,.002,0,0,0,10)
   orb(0xfffafe,-.009,.012,.016,.009,.01,.0025,0,0,0,12)
  }
  local=head
  if(female){
   if(mom){
    for(let l=-1;l<=1;l+=2){
     orb(0x301d25,l*.158,.134,.092,.104,.14,.073,0,.36*l,-.41*l,22)
     orb(hair,l*.208,.034,.064,.039,.107,.057,0,0,.11*l,16)
    }
   }
   if(streetKid){
    for(const side of [-1,1]){
     local=head
     orb(hair,side*.197,.183,-.111,.077,.082,.083,0,0,0,12)
     orb(0xb2283a,side*.191,.152,-.115,.081,.024,.082,0,0,side*.46,12)
     const tail=joint(head,side*.228,.163,-.146)
     local=tail;ties.push({tail,side})
     for(const k of [-1,1]){
      const h=k<0?.116:.151,c=k<0?0xd6474d:0xef9539
      const a=side*(k<0?.19:.4)
      const r=place(tail,side*.012*k,-.5*h,-.018*k,0,-side*.372,a)
      local=r
      box(c,0,0,0,.036,h,.009)
      box(light,0,-.39*h,0,.037,.007,.011)
     }
     local=head
     orb(0xcf3346,.245*side,.143,-.143,.031,.026,.029,0,0,0,8)
    }
   }else{
    orb(hair,0,.018,-.244,.122,.126,.115,0,0,0,14)
    rod(light,0,.046,-.256,.009,.009,.36,0,0,PI/2)
    orb(0xcf3949,.156,.046,-.256,.033)
    orb(0xffd272,.173,.052,-.273,.013)
   }
   for(let side of [-1,1])orb(hair,side*.202,.098,.018,.049,.109,.102,0,0,.06)
   const bloom=(a,b,c,size)=>{
    for(let j=0;j<5;j++)orb(streetKid?0xffc545:tailor?0xfbe9b4:0xfd6576,a+size*.023*cos(tau*j/5),b+size*.023*sin(tau*j/5),c,.018*size,.019*size,.014*size,0,.42,tau*j/5,12)
    orb(tailor?0xc82741:light,a,b,c+.012*size,.013*size,.013*size,.012*size,0,0,0,12)
   }
   bloom(.187,.128,.164,1)
   if(tailor)bloom(.217,.085,.131,.62)
   if(!streetKid){
    for(const s of [-1,1]){
     cord(0x4e3032,[[s*.039,.225,.171],[s*.122,.194,.183],[s*.199,.148,.151],[s*.229,.073,.091]],.0038,6)
     cord(0x3d2832,[[s*.112,.223,.164],[s*.171,.184,.167],[s*.222,.098,.118]],.0042,5)
    }
   }
  }else{
   if(hat!==-1){orb(hair,0,.277,-.035,.071,.082,.074);rod(hair,0,.283,-.036,.082,.082,.055)}
   if(hat===-1){}
   else if(hat===1){
    // A narrower traveling hat clears the near edge of the walking lane.
    const brim=kindScroll?.341:.404
    rod(0x1d2028,0,.187,-.018,brim,brim+.002,.019,0,0,0,24)
    rod(0x242538,0,.157,-.011,.244,.232,.047,0,0,0,18)
    rod(0x262b38,0,.294,-.013,.165,.224,.219,0,0,0,20)
    ring(0x3e3843,0,.404,-.013,.164,.164,.006,PI/2,0,0,16)
    ring(0x44343b,0,.187,-.018,brim,brim,.005,PI/2,0,0,24)
    rod(0x384452,0,.22,-.014,.219,.227,.034,0,0,0,20)
    for(const side of [-1,1]){
     rod(0x442c2a,side*.186,-.034,.149,.005,.005,.485,-.238,0,-side*.349,6)
     rod(0x442c2a,side*.052,-.274,.196,.005,.005,.118,0,0,-side*1.11,6)
     orb(0x9f6335,side*.107,-.248,.201,.013)
    }
   }else if(hat===2){
    rod(0xdba653,0,.269,-.029,.087,.415,.214,0,0,0,21)
    ring(0x84502e,0,.166,-.029,.404,.404,.014,PI/2,0,0,22)
    ring(0xd48b37,0,.22,-.029,.32,.32,.01,PI/2,0,0,22)
    for(let i=0;i<14;i++){
     const a=tau*i/14
     stick(i%2?0xc87e30:0xf7c775,[.088*sin(a),.376,.088*cos(a)-.029],[.404*sin(a),.172,.404*cos(a)-.029],.003,.005,5)
    }
    ring(0xbd732f,0,.303,-.029,.199,.199,.008,PI/2,0,0,16)
    rod(0xa65e28,0,.377,-.029,.075,.093,.009,0,0,0,12)
   }else{
    rod(hat===3?ivory:navy,0,.161,-.012,.227,.244,.072,0,0,0,17)
    orb(hat===3?ivory:navy,.192,.168,-.156,.049,.061,.076)
    if(young){
     const band=joint(head,.174,.154,-.164)
     ties.push({tail:band,side:1})
     local=band
     for(const k of [0,1]){
      const f=place(band,.022+k*.015,-.062,-.044*k,.37+k*.31,-.61,.46-k*.19)
      local=f
      box(navy,0,0,0,.053,.178-.04*k,.011)
      box(0xf4b540,0,-.065+k*.021,0,.054,.009,.012)
     }
     local=head;orb(0xf4b540,.165,.152,.15,.013,.013,.012,0,0,0,7)
    }
   }
  }
  local=body
  rod(skin,0,.463,0,.101,.094,.142)
  const end=female?.028:-.099
  const jacketStart=cast.c.length
  bowl(coat,0,end,0,.199,.487-end,.156,tunic,24)
  for(let i=jacketStart;i<cast.c.length;i+=3){
   const h=tunic[(i-jacketStart)/3%tunic.length][1]
   const shade=.81+.23*h+.026*cos((i-jacketStart)*.52)
   cast.c[i]*=shade;cast.c[i+1]*=shade;cast.c[i+2]*=shade
  }
  const sash=streetKid?0x087777:tailor?plum:kindScroll?0x862941:0x992d40,underskirt=female?joint(lower,0,.078):null
  const drapeRim=bundle?Array.from({length:rimCount},(_,k)=>({
   bone:joint(underskirt),x:sin(tau*k/rimCount),z:cos(tau*k/rimCount)
  })):null
  // The crossed collar follows the jacket instead of intersecting it.
  function collar(xa,ya,xb,yb,width,margin){
   const pts=[],faces=[],n=12
   for(let j=0;j<=n;j++){
    const t=j/n,x=xa+(xb-xa)*t,y=ya+(yb-ya)*t
    const h=clamp((y-end)/(.487-end))
    const i=tunic.findIndex((v,i)=>i>0&&v[1]>=h)
    const [ra,ha]=tunic[i-1],[rb,hb]=tunic[i],r=ra+(rb-ra)*(h-ha)/(hb-ha)
    for(const side of [-1,0,1]){
     const X=x+side*width
     const z=.156*Math.sqrt(Math.max(.06,r*r-(X/.199)**2))+margin+.002*(1-abs(side))
     pts.push(X,y,z)
    }
    if(j<n)for(let k=0;k<2;k++){const b=3*j+k;faces.push(b,b+3,b+1,b+1,b+3,b+4)}
   }
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pts,3));g.setIndex(faces);g.computeVertexNormals()
   add(g,ivory,0,0,0,1,1,1)
  }
  collar(-.076,.477,-.004,.349,.020,.008)
  collar(.078,.477,-.068,.238,.023,.014)
  orb(sash,-.069,.245,.156,.028,.021,.016,0,0,0,14)
  cord(sash,[[-.069,.245,.156],[-.104,.191,.166],[-.136,.104,.137]],.014)
  if(female){
   box(streetKid?0x139686:0xc5414a,-.06,.156,.157,.028,.19,.014,0,0,-.118)
   box(light,-.067,.081,.166,.029,.009,.004,0,0,-.118)
   orb(honey,-.07,.246,.18,.017,.016,.011,0,0,0,8)
   orb(light,-.074,.25,.19,.006,.006,.003,0,0,0,6)
   for(let s of [-1,1])orb(sash,-.076+s*.045,.252,.163,.041,.023,.01,0,0,s*.3,15)
   const hemStart=cast.c.length
   local=underskirt
   const profile=[[0,0],[.9,0],[.989,.035],[1,.09],[1,.092],[1,.106],[1,.108],[.994,.151],[.994,.153],[.994,.161],[.994,.163],[.93,.41],[.78,.74],[.49,1],[0,1]]
   bowl(dress,0,-.598,0,.287,.632,.236,profile,36,.093)
   // Embroidered bands share the folds of the skirt, even as it sways.
   const gold=new T.Color(light),thread=new T.Color(ivory)
   for(let j=hemStart;j<cast.c.length;j+=3){
    const row=((j-hemStart)/3)%profile.length
    const c=row===4||row===5?gold:(mom||style==='vendor'||streetKid)&&(row===8||row===9)?thread:null
    if(!c){
     const column=Math.floor((j-hemStart)/3/profile.length),y=profile[row][1]
     const tint=.84+.23*y+(column%2?.069:-.047)
     cast.c[j]*=tint;cast.c[j+1]*=tint;cast.c[j+2]*=tint
     continue
    }
    const brightness=.94+.07*sin((j-hemStart)/3/profile.length*PI)
    cast.c[j]=brightness*c.r;cast.c[j+1]=brightness*c.g;cast.c[j+2]=brightness*c.b
   }
   // Pick points on the outer pleats. The small stitches follow the swaying hem.
   for(let k=1;k<36;k+=4){
    const a=tau*k/36,r=1.088
    local=place(underskirt,.287*r*sin(a),-.458,.236*r*cos(a),-.102,a)
    const d=streetKid?.017:.012
    for(const s of [-1,1])fold(s<0?light:ivory,[0,-d,.001],[s*d,0,.002],[0,d,0])
   }
   if(drapeRim){
    fromWorld.copy(underskirt.matrixWorld).invert()
    for(let j=hemStart;j<cast.p.length;j+=3){
     v.fromArray(cast.p,j).applyMatrix4(fromWorld)
     const index=4*j/3,weight=ease(clamp((-v.y-.073)/.337))
     const station=(Math.atan2(v.x/.287,v.z/.236)/tau+1)*rimCount
     const i=Math.floor(station),f=station-i
     cast.j[index+1]=drapeRim[i%rimCount].bone.slot
     cast.j[index+2]=drapeRim[(i+1)%rimCount].bone.slot
     cast.w[index]=1-weight
     cast.w[index+1]=weight*(1-f);cast.w[index+2]=weight*f
    }
   }
  }else{
   bowl(dress,0,.011,0,.188,.06,.153,[[.96,0],[1,.06],[1,.91],[.977,1]],24)
   box(0xbd864c,.048,.042,.149,.063,.033,.011,0,.235)
   box(wood,.049,.042,.155,.045,.021,.005,0,.235)
   box(light,.049,.042,.159,.009,.012,.004,0,.235,.785)
   if(young||kindScroll){
    const tag=place(body,-.114,.03,.139,.093,-.42)
    local=tag
    cord(0xf1b444,[[0,.031,-.001],[.009,-.011,.012],[.005,-.049,.022]],.005,5)
    orb(kindScroll?jade:0xbd3448,.004,-.079,.034,.046,.043,.021,0,0,0,9)
    rod(light,.004,-.046,.034,.023,.027,.012,0,0,0,8)
    box(light,.004,-.079,.055,.023,.023,.004,0,0,PI/4)
   }
  }
  if(bundle||porter)pack(body,porter)
  const arms=[],legs=[]
  for(const side of [-1,1]){
   const arm=joint(body,.174*side,.381),fore=joint(arm,0,-.221)
   local=arm
   // Single soft sleeve. Weight the elbow folds across both bones so the
   // colour stays continuous and the cuff remains rigid around the wrist.
   const first=cast.w.length
   const sleeve=[[.75,0],[.98,.07],[1,.19],[.936,.34],[.92,.46],[.933,.55],[.91,.68],[.953,.79],[.946,.852],[.834,.915],[.612,.957],[0,1]]
   bowl(coat,0,-.397,0,.105,.46,.111,sleeve,14)
   const rings=sleeve.length
   for(let j=first;j<cast.w.length;j+=4){
    const h=sleeve[((j-first)/4)%rings][1],f=ease(clamp((.525-h)/.29))
    cast.j[j+1]=fore.slot;cast.w[j]=1-f;cast.w[j+1]=f
   }
   local=fore
   if(mom)palms.push(fore)
   if(young){
    const first=cast.c.length
    const cuffs=[[.966,0],[1,.04],[1,.31],[1,.33],[.994,.657],[.994,.683],[.981,.962],[.951,1]]
    bowl(coat,0,-.159,0,.108,.071,.114,cuffs,14)
    const dye=(female?[0xb72c45,0xf8ce5f,0x1f827f]:[0x275384,0xf0b94a,0xc03b46]).map(c=>new T.Color(c))
    for(let j=first;j<cast.c.length;j+=3){
     const row=(j-first)/3%cuffs.length,c=dye[row<3?0:row<5?1:2]
     cast.c[j]=c.r;cast.c[j+1]=c.g;cast.c[j+2]=c.b
    }
   }
   // Turned-back cuff, hollow lining and visible wrist rather than a cap.
   const cuff=[[.34,.284],[.66,.14],[.875,.074],[.968,0],[1,.076],[1,.268],[1,.31],[1,.51],[1,.55],[1,1]]
   const trim=cast.c.length
   bowl(ivory,0,-.211,0,.105,.054,.107,cuff,14)
   const piping=new T.Color(female?dress:coat),lining=piping.clone().lerp(new T.Color(0x72412d),.66)
   for(let j=trim;j<cast.c.length;j+=3){
    const row=((j-trim)/3)%cuff.length,c=row<=1?lining:row===6||row===7?piping:null
    if(c){cast.c[j]=c.r;cast.c[j+1]=c.g;cast.c[j+2]=c.b}
   }
   rod(skin,0,-.212,0,.044,.036,.046,0,0,0,9)
   const wrist=joint(fore,0,-.217,0)
   const shelf=seller?(x<0?PI/2:-PI/2)-angle:null
   arms.push({side,shelf,arm,fore,wrist,...hand(wrist,skin,side,side===held?role:null)})
   const hip=joint(lower,.086*side,-.031),knee=joint(hip,0,-.238),ankle=joint(knee,0,-.268)
   local=hip
   if(!female){
    const from=cast.w.length
    // A single loose trouser leg, from the ankle ties up under the jacket.
    // The knee lies at h=.404. Keep the middle of the thigh free of the torso:
    // a rigid upper half here creates a second, backwards bend on every step.
    const cloth=[[.588,0],[.743,.046],[.839,.103],[.926,.171],[.972,.244],
     [.985,.299],[.998,.352],[1,.404],[.993,.456],[.976,.514],[.963,.585],
     [.966,.689],[.95,.793],[.912,.865],[.85,.929],[.785,.98],[0,1]]
    // Small folds at the ankle ties gradually open over the calf. The hem
    // and both knees remain a single continuous, pickable skinned surface.
    const legCloth=geom('trouser'+side,()=>{
     const g=new T.LatheGeometry(cloth.map(([r,h])=>new T.Vector2(r,h)),14)
     const p=g.attributes.position
     for(let i=0;i<p.count;i++){
      const h=p.getY(i),theta=side*tau*Math.floor(i/cloth.length)/14
      const fold=ease(clamp(h/.09))*ease(clamp((.39-h)/.29))
      const radius=1+fold*(.043*sin(4*theta+1.7*h)+.021*cos(3*theta-2.5*h))
      p.setXYZ(i,p.getX(i)*radius,h+.009*fold*cos(2*theta+1.2),p.getZ(i)*radius)
     }
     g.computeVertexNormals()
     const normals=g.attributes.normal
     for(let i=0;i<cloth.length;i++){
      const j=i+14*cloth.length
      normal.fromBufferAttribute(normals,i).add(v.fromBufferAttribute(normals,j)).normalize()
      for(const ix of [i,j])normals.setXYZ(ix,normal.x,normal.y,normal.z)
     }
     return g
    })
    add(legCloth,dress,0,-.426,0,.087,.465,.101)
    for(let j=from;j<cast.w.length;j+=4){
     const index=(j-from)/4,h=cloth[index%cloth.length][1]
     const f=ease(clamp((.664-h)/.52))
     const tone=.79+.25*ease(clamp(h/.136))-.30*ease(clamp((h-.48)/.335))
     const ci=j/4*3
     cast.c[ci]*=tone;cast.c[ci+1]*=tone;cast.c[ci+2]*=tone
     // The front of a raised thigh rolls under the jacket before its back.
     // A sloped transition prevents the front seam poking through the hem.
     const start=.49-.17*cos(tau*Math.floor(index/cloth.length)/14)
     const a=clamp((h-start)/(.91-start)),tucked=mix(a,ease(a),.38)
     cast.j[j+1]=knee.slot;cast.j[j+2]=body.slot
     cast.w[j]=(1-f)*(1-tucked);cast.w[j+1]=f*(1-tucked);cast.w[j+2]=tucked
    }
   }
   local=knee
   rod(ivory,0,-.217,0,.059,.048,.152)
   if(!female){
    bowl(dress,0,-.202,0,.072,.038,.073,[[.57,0],[.91,.025],[.96,.16],[1,.79],[.99,.94],[.75,1]],14)
    rod(0xa08769,0,-.195,0,.0705,.0698,.004,0,0,0,14)
   }
   local=ankle
   const contact={x:0,y:0,z:0}
   if(travel){
    ankle.name='foot/'+x+'/'+side
    shadows.push({p:contact,w:.132*size,d:.164*size,foot:true})
   }
   const sole=[[0,0],[.88,0],[1,.2],[1,.63],[.9,.96],[0,1]]
   bowl(0x3d2926,0,-.092,.037,.077,.031,.139,sole,12)
   bowl(female?0x5e3131:0x382937,0,-.072,.037,.075,.067,.14,[[.92,0],[1,.25],[.871,.67],[.67,.88],[.43,1],[0,1]],12)
   orb(female?0xc85b48:0x644638,0,-.036,.149,.049,.034,.045,-.39,0,0,12)
   legs.push({side,hip,knee,ankle,contact})
  }  return {base,lower,body,head,arms,legs}
 }
 const parts=figure(0,0,0,size,female,dress,coat,hat,style,0,seed,'')
 const g=new T.BufferGeometry()
 for(const [key,data] of [['position',cast.p],['normal',cast.n],['color',cast.c]])g.setAttribute(key,new T.Float32BufferAttribute(data,3))
 g.setIndex(cast.ind)
 g.setAttribute('skinIndex',new T.Uint16BufferAttribute(cast.j,4))
 g.setAttribute('skinWeight',new T.Float32BufferAttribute(cast.w,4))
 const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.86,metalness:0})
 const mesh=new T.SkinnedMesh(g,mat)
 mesh.add(rig);mesh.updateMatrixWorld(true)
 mesh.bind(new T.Skeleton(bones));mesh.frustumCulled=false
 mesh.castShadow=mesh.receiveShadow=true
 return {mesh,...parts}
}
