// Hanyang, early autumn. Metres. North is -Z, east is +X. The footpath
// and the bridge are coplanar, including the joints at both abutments.
import * as T from '../lib/three.module.js'

export function buildTown(scene,panorama=false){
 const town=new T.Group()
 town.name='혜정교 거리'
 scene.add(town)
 let seed=143419,positions=[],colors=[]
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const rnd=(a,b)=>a+(b-a)*random(),pick=a=>a[Math.floor(random()*a.length)]
 const {sin,cos,PI,abs,min,max,sqrt}=Math,TAU=2*PI
 // The material field is stored once. RGB bands have/cohere at different
 // length scales, so a single lookup yields grain, fibre and mineral mottling.
 const clock={value:0}
 let privateSeed=38743
 const roll=()=>((privateSeed=Math.imul(privateSeed,1664525)+1013904223>>>0)/4294967296)
 const grain=(()=>{
  const n=256,b=new Uint8Array(n*n*4),grid=new Float32Array(n*n)
  for(let j=0;j<n*n;j++)grid[j]=roll()
  function noise(x,y,s){
   const i=x/s|0,j=y/s|0,m=n/s-1
   const p=(i,j)=>grid[(i&m)+((j&m)<<8)]
   const f=x/s-i,g=y/s-j,u=f*f*(3-2*f),v=g*g*(3-2*g)
   return (p(i,j)*(1-u)+p(i+1,j)*u)*(1-v)+(p(i,j+1)*(1-u)+p(i+1,j+1)*u)*v
  }
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
   const i=4*(y*n+x)
   b[i]=255*(.68*noise(x,y,32)+.22*noise(x,y,16)+.1*noise(x,y,8))
   b[i+1]=255*(.54*noise(x,y,8)+.3*noise(x,y,4)+.16*noise(x,y,2))
   b[i+2]=255*(.44*noise(x,y,2)+.56*grid[y*n+x])
   b[i+3]=255
  }
  const tex=new T.DataTexture(b,n,n,T.RGBAFormat)
  tex.wrapS=tex.wrapT=T.RepeatWrapping
  tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipmapLinearFilter
  tex.generateMipmaps=true;tex.needsUpdate=true
  return {value:tex}
 })()
 const castUnder=[]
 const footprint=(x,z,rx,rz,value)=>castUnder.push([x,z,rx,rz,value])
 let fabric=0,kind=[],rounded=[]
 function finishMaterial(mat){
  mat.customProgramCacheKey=()=>'hanyang-craft'
  mat.onBeforeCompile=s=>{
   s.uniforms.grain=grain
   s.vertexShader='attribute float fabric; varying float craft; varying vec3 board;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n board=position;craft=fabric;')
   s.fragmentShader='uniform sampler2D grain; varying float craft; varying vec3 board;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
    vec2 ch=vec2(board.x+board.z,board.y);
    vec3 ink=diffuseColor.rgb;
    if(craft>.5&&craft<2.5){
     // Follow the long axis of a board. The whorl curves round knots instead
     // of repeating a set of mechanically parallel dark lines.
     vec2 f=craft<1.5?ch:ch.yx;
     vec3 knot=texture2D(grain,f*vec2(.34,.22)).rgb-.5;
     float r=f.x+.048*knot.x+.013*knot.y;
     vec3 flax=texture2D(grain,vec2(r*1.36,f.y*.127)).rgb-.5;
     float streak=sin(266.*r+3.*flax.g+14.*flax.r);
     float detail=1.-smoothstep(.003,.016,fwidth(r));
     float annual=pow(.5+.5*streak,3.)*detail;
     ink*=vec3(1.18,1.13,1.101)*(1.+flax.r*.51+flax.g*.44+flax.b*.27+knot.y*.22-.23*annual);
     ink+=vec3(.016,.007,.004)*max(0.,streak)*detail;
    }else if(craft>2.5){
     vec2 uv=ch+board.xz*vec2(.12,.13);
     vec3 mottling=texture2D(grain,uv*.46).rgb-.5;
     if(craft<3.5){
      float filaments=texture2D(grain,uv*vec2(1.65,.49)).b-.5;
      float glow=1.-smoothstep(.04,.95,abs(board.y-1.82));
      ink*=vec3(1.20,1.13,1.)*(.91+glow*.33+dot(mottling,vec3(.10,.07,.084))+.12*filaments);
     }else if(craft<4.5){
      ink*=.945+.19*mottling.x+.091*mottling.y+.116*mottling.z;
     }else if(craft<5.5){
      vec3 quarry=texture2D(grain,board.xz*.49).rgb-.5;
      ink*=.97+dot(quarry+mottling,vec3(.095,.068,.136));
     }else{
      ink*=.955+.12*mottling.x+.065*mottling.y+.107*mottling.z;
     }
    }
    ink*=.70+.30*smoothstep(-.15,.57,board.y);
    diffuseColor.rgb=ink;`)
  }
 }
 const pal=new Map()
 function ink(c){
  if(typeof c!=='number')return c
  if(!pal.has(c))pal.set(c,new T.Color(c))
  return pal.get(c)
 }
 const tint=(c,k)=>ink(c).clone().multiplyScalar(k)
 let ox=0,oz=0,ca=1,sa=0
 function local(x=0,z=0,r=0){ox=x;oz=z;ca=cos(r);sa=sin(r)}
 function vertex(v,c){
  positions.push(ox+ca*v[0]+sa*v[2],v[1],oz-sa*v[0]+ca*v[2])
  colors.push(c.r,c.g,c.b);kind.push(fabric)
 }
 function tri(a,b,c,m){const k=ink(m);vertex(a,k);vertex(b,k);vertex(c,k)}
 function quad(a,b,c,d,m){tri(a,b,c,m);tri(a,c,d,m)}
 const add=(a,b,f=1)=>[a[0]+b[0]*f,a[1]+b[1]*f,a[2]+b[2]*f]
 const mix=(a,b,f)=>add(a,add(b,a,-1),f)
 function flush(name,casts=true,receive=true){
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  geo.computeVertexNormals();geo.computeBoundingSphere()
  const normal=geo.attributes.normal
  for(let i=0;i<rounded.length;i+=4)normal.setXYZ(rounded[i],rounded[i+1],rounded[i+2],rounded[i+3])
  const mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
  if(kind.some(x=>x)){
   geo.setAttribute('fabric',new T.Uint8BufferAttribute(kind,1))
   finishMaterial(mat)
  }
  kind=[];rounded=[]
  const m=new T.Mesh(geo,mat)
  m.name=name;m.castShadow=casts;m.receiveShadow=receive
  town.add(m);positions=[];colors=[]
  return m
 }
 function block(x,y,z,w,h,d,c,open=false,material=0){
  const save=fabric
  fabric=material||(c===paper?3:c===wood||c===oak||c===dark||c===ruby||c===green?h>=max(w,d)?1:2:granite.includes(c)||chalk.includes(c)?5:fabric)
  const a=x-w/2,b=x+w/2,l=y-h/2,u=y+h/2,k=z-d/2,f=z+d/2
  const A=[a,l,k],B=[b,l,k],C=[b,l,f],D=[a,l,f],E=[a,u,k],F=[b,u,k],G=[b,u,f],H=[a,u,f]
  quad(E,H,G,F,c);quad(A,E,F,B,c);quad(B,F,G,C,c);quad(C,G,H,D,c);quad(D,H,E,A,c)
  if(!open)quad(A,D,C,B,tint(c,.78))
  fabric=save
 }
 function beam(a,b,r,c,n=5,r2=r,caps=true){
  const dir=new T.Vector3().fromArray(add(b,a,-1)).normalize()
  const u=new T.Vector3().crossVectors(dir,abs(dir.y)>.98?new T.Vector3(1,0,0):new T.Vector3(0,1,0)).normalize()
  const v=new T.Vector3().crossVectors(dir,u).toArray(),axis=u.toArray()
  let A,B
  for(let j=0;j<=n;j++){
   const d=(j+(n===4?.5:0))*TAU/n
   const vec=axis.map((x,k)=>x*cos(d)+v[k]*sin(d))
   const U=add(a,vec,r),V=add(b,vec,r2)
   if(j){quad(A,U,V,B,c);if(caps){tri(a,U,A,c);tri(b,B,V,c)}}
   A=U;B=V
  }
 }
 const gem=new T.IcosahedronGeometry(1,0).attributes.position
 let soft=false
 function cluster(x,y,z,w,h,d,c,r=0){
  const cr=cos(r),sr=sin(r),base=ink(c)
  for(let k=0;k<gem.count;k++){
   const i=gem.getX(k)*w,j=gem.getY(k),q=gem.getZ(k)*d
   if(soft){
    const nx=i*cr+q*sr,ny=j*max(w,d)*1.19,nz=q*cr-i*sr
    const len=Math.hypot(nx,ny,nz)
    rounded.push(positions.length/3,nx/len,ny/len,nz/len)
   }
   vertex([x+i*cr+q*sr,y+j*h,z+q*cr-i*sr],tint(base,.88+j*.27))
  }
 }
 const paper=0xffecc4,wood=0x753222,dark=0x452520,oak=0x9e5330
 const ruby=0xb5372b,green=0x247060,jade=0x57aa82,ochre=0xf0b354,cream=0xffebb8,indigo=0x27324b
 const tiles=[0x38405a,0x303853,0x384761,0x424965,0x43516b]
 const granite=[0xaba59a,0xb8b1a5,0xc6bbaa,0xa7a4a1,0xc3bfb3,0xb9ab99]
 const chalk=[0xd7c8af,0xd9cfb8,0xc9bda9,0xe7d7bd,0xd5cabb,0xc1b5a7]

 // Hip roofs are ruled surfaces with two independent curves: the concave
 // sweep up to the ridge and the lifted tips of the four corner rafters.
 function roof(x,y,z,W,D,H,rich=false,small=false){
  const a=W/2,b=D/2,spine=max(W*.16,a-.73*b)
  const corner=small?.13:rich?.55:.51
  const finish=rich?green:dark
  const ridge=rich?0x273246:0x293245
  const corners=[[-a,b],[a,b],[a,-b],[-a,-b]]
  const dressed=!rich&&W>4.35&&abs(oz-5)<14
  const eave=(s,t)=>[x+s*a,y+corner,z+t*b]
  const sections=small?3:dressed?8:5
  for(let edge=0;edge<4;edge++){
   const [L,M]=corners[edge],[U,V]=corners[(edge+1)%4]
   const count=Math.ceil((L===U?D:W)/(small?.34:rich?.251:dressed?.252:.303))
   function curve(u,v){
    const dx=L+(U-L)*u,dz=M+(V-M)*u
    const e=corner*Math.pow(abs(2*u-1),2.65)
    return [x+dx*(1-v)+spine*dx/a*v,y+H*(.125*v+.875*v*v)+e*(1-v)**2+.14*corner*v,z+dz*(1-v)]
   }
   for(let j=0;j<count;j++){
    const u=j/count,u2=(j+1)/count,darkTile=pick(tiles)
    let p=curve(u,0),q=curve(u2,0)
    const e=p,f=q
    const full=dressed&&(edge===0||oz===14.23&&edge===3)
    if(full){
     // Each concave course turns up under the next half-round cover tile.
     // Nested rings at the gutter close the cylinders, including their sides.
     const cover=pick(tiles),shade=tint(cover,.66)
     function profile(v,tile){
      const q=(1-v*.59)
      return [[0,.015],[.106,.072],[.237,.092],[.371,.073],[.458,.008],[.73,-.009],[1,.015]].map(([x,h])=>{
       const p=curve((j+x)/count,v)
       p[1]+=q*h+tile
       return p
      })
     }
     let low=profile(0,0)
     fabric=6
     for(let k=0;k<sections;k++){
      const high=profile((k+1)/sections,.008)
      for(let l=0;l<6;l++){
       const c=l===0||l===3?shade:l<3?tint(cover,1.18):darkTile
       quad(low[l],low[l+1],high[l+1],high[l],c)
      }
      if(k>0&&k%2===0){
       const seam=profile(k/sections-.005,.013)
       for(let l=0;l<6;l++)quad(seam[l],seam[l+1],low[l+1],low[l],shade)
      }
      low=high
     }
     const outward=[(M-V)/count,0,(U-L)/count]
     let pin=curve((j+.228)/count,0)
     pin[1]+=.024
     const radial=[U-L,0,V-M],mag=Math.hypot(...radial)
     const ring=(r,offset,c,n)=>{
      const mid=add(pin,outward,offset)
      let old
      for(let k=0;k<=n;k++){
       const v=TAU*k/n,p=add(mid,radial,cos(v)*r/mag)
       p[1]+=sin(v)*r
       if(k)tri(mid,old,p,c)
       old=p
      }
     }
     ring(.074,.046,0x202837,10);ring(.057,.064,0x535a65,9);ring(.021,.072,0x8e9290,6)
     fabric=0
    }else{
     fabric=6
     for(let k=1;k<=sections;k++){
      const A=curve(u,k/sections),B=curve(u2,k/sections)
      if(k<sections||L!==U)quad(p,q,B,A,darkTile)
      else tri(p,q,A,darkTile)
      if(!small&&(edge!==2||rich)){
       const uo=curve((j+.19)/count,(k-1)/sections),un=curve((j+.19)/count,k/sections)
       const in0=curve((j+.38)/count,(k-1)/sections),in1=curve((j+.38)/count,k/sections)
       uo[1]+=.062;un[1]+=.062
       quad(p,uo,un,A,0x566276);quad(uo,in0,in1,un,0x394158)
      }
      p=A;q=B
     }
     fabric=0
    }
    const down=[0,-(small?.09:.19),0],u0=add(e,down),u1=add(f,down)
    fabric=2;quad(e,f,u1,u0,finish);fabric=0
    if(full){
     const edgeVector=[(M-V)/count,0,(U-L)/count]
     const outer=add(add(e,edgeVector,.022),[0,-.026,0])
     const far=add(add(f,edgeVector,.022),[0,-.026,0])
     quad(outer,far,add(far,[0,-.047,0]),add(outer,[0,-.047,0]),0x272938)
    }
    if(!small&&(edge!==2||rich)){
     const side=[(M-V)/count*.43,0,(U-L)/count*.43]
     const end=mix(e,f,.5);end[1]-=.126
     const toe=add(end,side,.15)
     beam(add(end,side,-.6),toe,.062,rich?ruby:oak,6)
     if(rich||full)beam(toe,add(toe,side,.047),full?.043:.04,rich?cream:0xbb9162,7)
    }
    const under=[x+(u0[0]-x)*.68,y-.31,z+(u0[2]-z)*.68]
    const under2=[x+(u1[0]-x)*.68,y-.31,z+(u1[2]-z)*.68]
    quad(u0,u1,under2,under,rich?0x286453:0x532726)
    if(full){
     const A=mix(u0,u1,.5),B=mix(under,under2,.5)
     beam(A,B,.059,0x945238,6,.064,false)
    }
   }
   let prior=eave(Math.sign(L),Math.sign(M))
   for(let k=1;k<=sections;k++){
    const current=curve(0,k/sections)
    beam(prior,current,small?.055:.105,ridge,5,small?.055:.105,false);prior=current
   }
   if(rich){
    const cap=eave(Math.sign(L),Math.sign(M))
    beam(cap,add(cap,[Math.sign(L)*.13,.29,Math.sign(M)*.13]),.125,ridge,7,.055)
    cluster(cap[0],cap[1]+.11,cap[2],.067,.078,.067,ochre)
   }
  }
  block(x,y-.26,z,W*.714,.18,D*.714,finish)
  const crown=y+H+corner*.14
  block(x,crown+.08,z,2*spine+.24,small?.102:.182,.25,ridge)
  if(dressed){
   block(x,crown+.017,z,2*spine+.52,.052,.376,0x414657)
   beam([x-spine-.22,crown+.17,z],[x+spine+.22,crown+.17,z],.088,0x374457,9)
  }
  for(const s of [-1,1]){
   const u=[x+s*spine,crown,z]
   beam(u,add(u,[s*.21,rich?.52:.31,0]),.168,ridge,6,.105)
   if(rich)cluster(u[0]+s*.22,crown+.535,z,.108,.147,.11,ochre)
  }
 }

 function lattice(x,y,z,w,h,rich=false){
  const frame=rich?green:wood
  const inset=z+.054
  block(x,y,z,w,h,.094,frame)
  block(x,y,inset,w-.107,h-.12,.018,rich?0xffd48c:paper)
  const trim=rich?green:0x874029
  const detail=!rich&&abs(oz-5)<14
  // Paper is inset behind a rebated wooden grid. The central opening is
  // intentionally larger, to preserve its silken glow over the shop counter.
  for(let j=-2;j<=2;j++)block(x+j*w/6,y,z+.086,.024,h-.118,.043,frame)
  for(const u of [-.324,-.252,.062,.249,.324])block(x,y+u*h,z+.089,w-.092,.024,.041,frame)
  if(!detail)return
  for(const side of [-1,1]){
   block(x+side*(w*.5-.043),y,z+.112,.024,h-.058,.017,trim,false,1)
   block(x,y+side*(h*.5-.051),z+.111,w-.057,.024,.016,trim,false,2)
   block(x,y+side*(h*.5+.008),z+.07,w+.012,.047,.18,wood)
   for(const region of [-1,1]){
    block(x+side*w*.261,y+h*region*.288,z+.091,.022,h*.077,.035,wood)
   }
  }
  block(x,y-h*.42,z+.083,w-.119,.035,.06,dark)
 }
 function latch(x,y,z){
  block(x,y,z,.122,.154,.027,0x513628)
  beam([x,y,z],[x,y,z+.051],.042,0xc68737,9,.029)
  let prev
  for(let k=0;k<=12;k++){
   const a=TAU*k/12
   const p=[x+.061*sin(a),y-.054+.061*cos(a),z+.053]
   if(k)beam(prev,p,.0125,0xefbd62,5,.0125,false)
   prev=p
  }
 }
 function house(x,z,angle,w,plaster,i){
  local(x,z,angle)
  block(0,.22,0,w,.45,4.73,0x817977)
  block(0,.42,.06,w+.14,.16,4.71,pick(granite))
  block(0,1.75,0,w-.09,2.49,4.07,plaster,false,4)
  const close=abs(z-5)<14
  const n=Math.round(w/1.98),pitch=w/n
  for(let j=0;j<=n;j++){
   const c=-w*.5+pitch*j
   block(c,1.73,2.065,.165,2.63,.198,wood)
   block(c,.59,2.065,.21,.23,.23,0x937f73)
   block(c,2.72,2.16,.27,.135,.26,oak)
   if(close){
    for(const side of [-1,1])block(c+.066*side,1.739,2.17,.018,1.98,.02,oak)
    block(c,2.81,2.18,.42,.064,.32,wood)
    block(c,2.889,2.174,.482,.087,.285,oak)
    block(c,.71,2.086,.205,.067,.265,0x443135)
    beam([c,2.71,2.163],[c,3.021,2.639],.073,0x8a482c,5,.072)
   }
   if(j===n)continue
   if(j===Math.floor(n*.5)){
    for(let k=0;k<8;k++)block(c+pitch*(k+.5)/8,1.49,2.061,pitch*.123,1.96,.082,tint(wood,rnd(.9,1.22)),false,1)
    block(c+pitch*.5,1.51,2.117,.069,1.979,.051,dark)
    if(close){
     for(const s of [-1,1]){
      block(c+pitch*.5+s*.071,1.505,2.141,.018,1.94,.009,oak)
      for(const yo of [.915,2.261]){
       block(c+pitch*.5+s*pitch*.329,yo,2.176,.354,.069,.014,0x46282a)
       for(const d of [-1,1])cluster(c+pitch*.5+s*pitch*.329+.122*d,yo,2.191,.017,.018,.012,0xc89047)
      }
     }
    }
    for(const yo of [.91,2.26])block(c+pitch*.5,yo,2.13,pitch-.19,.094,.078,dark)
    for(const s of [-1,1])latch(c+pitch*.5+s*.168,1.41,2.123)
    block(c+pitch*.5,.11,2.62,pitch+.09,.22,.55,pick(granite))
    block(c+pitch*.5,.30,2.46,pitch,.18,.36,pick(granite))
   }else for(const s of [.255,.745])lattice(c+pitch*s,1.75,2.072,pitch*.463,1.49)
  }
  for(const [y,h] of [[.72,.117],[2.57,.135],[2.94,.27]])block(0,y,2.064,w+.18,h,.202,wood)
  for(const s of [-1,1]){
   block(s*w/2,1.73,0,.148,2.7,.184,wood)
   for(const yy of [.88,2.66])block(s*w/2,yy,0,.097,.107,4.22,wood)
  }
  if(close){
   block(0,2.47,2.139,w,.058,.147,oak)
   block(0,2.865,2.128,w+.31,.04,.206,oak)
   block(0,.546,2.24,w+.097,.098,.238,dark)
   for(const side of [-1,1]){
    for(const off of [-1.74,1.74])block(side*w/2,1.751,off,.175,2.72,.169,wood)
    block(side*w/2,2.71,0,.158,.055,4.225,oak)
    block(side*w/2,.746,0,.159,.102,4.2,dark)
   }
  }
  roof(0,3.25,0,w+.945,5.82,1.448+.042*(i%3))
  local()
 }
 for(const s of [-1,1]){
  const a=-s*PI/2
  for(const [j,[z,w]] of [[-4.2,6.6],[1.03,2.79],[14.23,8.02],[21.8,5.84],[28.36,5.38]].entries()){
   const first=positions.length
   house(s*(9.34+(j%2)*.4),z,a,w,pick([0xffdfb9,0xf9e3c8,0xedceaa]),j)
   // Move the intact west shop to the end of the new sightline. Keep the
   // original random sequence for the market, bridge and roof details.
   if(panorama&&s===-1&&j===0){
    for(let n=first;n<positions.length;n+=3){positions[n]-=23;positions[n+2]+=1.67}
   }
  }
 }
 if(panorama){
  const origin=seed
  for(const i of [-1,1])for(const x of [-11.77,-19.83,-27.87]){
   house(x,-2.46+i*5.05,i===1?PI:0,7.81,i===1?0xf4ce96:0xfde2be,1)
  }
  seed=origin
 }
 house(-3,28,PI,7.7,0xf1deb8,0)
 flush('한옥과 창살')
 function wall(x,z,w,h){
  const rows=Math.ceil(h/.323)
  block(x,h/2,z,w,h,.73,0x756e64)
  for(let j=0;j<rows;j++){
   let a=x-w/2
   while(a<x+w/2-.03){
    const d=min(x+w/2-a,rnd(.56,1.24))
    block(a+d*.5,(j+.5)*h/rows,z,d-.018,h/rows-.019,.77+random()*.044,pick(granite),true)
    a+=d
   }
  }
  block(x,h+.068,z,w+.103,.144,.882,0x414357)
  for(const s of [-1,1])block(x,h+.161,z+s*.184,w+.11,.112,.443,pick(tiles))
 }
 function hall(y,w,d,upper){
  // Post and bracket pavilion with alternating vermilion and jade purlins.
  const h=upper?1.95:2.26,n=upper?4:6
  block(0,y,0,w+.74,.25,d+.72,green)
  block(0,y+.13,0,w+.69,.105,d+.68,ruby)
  const pitch=w/n
  for(const s of [-1,1]){
   for(let j=0;j<=n;j++){
    const x=j*pitch-w/2,z=s*d/2
    beam([x,y,z],[x,y+h,z],.167,ruby,10,.134)
    block(x,y+.255,z,.382,.2,.38,pick(chalk))
    for(let k=0;k<3;k++){
     block(x,y+h-.48+.155*k,z+s*.062*k,.35+.17*k,.134,.38+.16*k,k===1?ruby:green)
     block(x,y+h-.45+.155*k,z+s*(.205+.141*k),.24+k*.12,.064,.07,k===1?ochre:jade)
    }
    if(j<n&&upper&&s===1)lattice(x+pitch*.5,y+.86,z-.18,pitch-.16,1.31,true)
    if(j<n&&!upper){
     for(let k=1;k<=3;k++)block(x+pitch*.25*k,y+.52,z+.18,.059,.74,.073,ruby)
    }
   }
   if(!upper){
    block(0,y+.88,s*(d/2+.174),w+.18,.109,.141,wood)
    block(0,y+.434,s*(d/2+.174),w+.18,.075,.112,ruby)
   }
   for(let j=0;j<5;j++)block(0,y+h-.192+.081*j,s*d/2,w+.548,.082,.435,[jade,0x173942,ochre,ruby,green][j])
   for(let j=0;j<2*n;j++){
    const x=-w/2+pitch*(j+.5)/2
    block(x,y+h-.098,s*(d/2+.226),pitch*.418,.151,.08,j%2?green:0x40887a)
    cluster(x,y+h-.083,s*(d/2+.292),.095,.065,.062,ochre)
   }
  }
  if(upper)block(0,y+.85,-.14,w-.1,1.63,d-.5,0x6e201b)
  roof(0,y+h+.371,0,w+2.36,d+2.26,upper?1.63:1.16,true)
 }
 local(0,-11.9)
 const base=3.97,outer=5.68,opening=1.885,spring=1.41
 for(const s of [-1,1]){
  block(s*(outer+opening)/2,base/2,0,outer-opening,base,5.04,0x8a837c)
  for(let j=0;j<9;j++){
   let x=opening
   while(x<outer-.03){
    const w=min(outer-x,rnd(.73,1.42))
    block(s*(x+w/2),(j+.5)*base/9,0,w-.02,base/9-.018,5.11+random()*.05,pick(granite),true)
    x+=w
   }
  }
  if(!panorama)for(let j=0;j<4;j++)block(s*(opening+.181),(j+.5)*spring/4,2.631,.365,.34,.27,pick(chalk))
  wall(s*14.3,.65,17.24,2.16)
 }
 const arch=(a,r,z)=>[cos(a)*r,spring+sin(a)*r,z]
 for(let j=0;j<20;j++){
  const a=j*PI/20,b=(j+1)*PI/20
  const m=arch(a,opening,2.58),n=arch(b,opening,2.58)
  quad(m,n,[n[0],base,2.58],[m[0],base,2.58],pick(granite))
  quad(m,n,arch(b,opening,-2.52),arch(a,opening,-2.52),0x66544b)
  const A=a+.004,B=b-.004
  if(!panorama)quad(arch(A,opening,2.732),arch(B,opening,2.732),arch(B,opening+.377,2.732),arch(A,opening+.377,2.732),pick(chalk))
  if(!panorama)quad(m,n,arch(B,opening,2.732),arch(A,opening,2.732),0x988874)
 }
 block(0,base,0,11.61,.19,5.77,0xd8c6aa)
 hall(base+.16,9.73,4.85,false)
 hall(base+3.44,7.65,3.86,true)
 local()
 // The promenade has its own iron straps and a walkable vault.
 if(!panorama)for(const side of [-1,1]){
  local(0,-11.9)
  const a=opening*side
  block(a*.947,spring*.928,1.43,.12,2.61,2.159,0x762012)
  for(const yy of [.36,1.26,2.27]){
   block(a*.916,yy,1.43,.085,.112,2.162,0x472525)
   for(let k=0;k<4;k++)cluster(a*.882,yy,.55+.54*k,.048,.057,.051,0xbc923f)
  }
  local()
 }
 house(.78,panorama?-49.26:-25,0,10.9,0xf3d7ac,1)
 for(const side of [-1,1]){
  local((panorama?9.24:4.5)*side,panorama?-39.67:-20,-side*PI*.5)
  wall(0,0,9,1.35)
  local()
 }
 // Hanging silk lanterns with brass collars and short knotted tassels.
 function lantern(x,y,z,size){
  const p=(dy)=>[x,y+dy*size,z]
  beam(p(.19),p(.66),.014,dark,4)
  const rings=[[-.232,.094],[-.185,.138],[-.108,.185],[0,.204],[.128,.172],[.219,.096]]
  for(let i=1;i<rings.length;i++){
   const [j,d]=rings[i-1],[k,h]=rings[i]
   beam(p(j),p(k),d*size,i===1?0xb42b18:0xf14827,10,h*size,false)
  }
  for(let j=0;j<8;j++){
   const a=j*PI/4
   let old
   for(const [dy,r] of rings){
    const next=[x+cos(a)*r*size,y+dy*size,z+sin(a)*r*size]
    if(old)beam(old,next,.008*size,0xffb734,3,.008*size,false)
    old=next
   }
  }
  for(const d of [-.245,.219]){
   beam(p(d-.026),p(d+.022),size*.105,dark,8)
   beam(p(d-.011),p(d+.006),size*.109,0xf2ba49,8)
  }
  beam(p(-.27),p(-.373),.021,ochre)
  beam(p(-.35),p(-.493),.025,ruby,6,.068)
 }
 for(const side of [-1,1]){
  if(panorama&&side<0){
   for(const s of [-1,1]){
    const z=-2.46+2.381*s
    for(const x of [-8.64,-13.48,-17.86,-21.6]){
     beam([x,3.094,z],[x,3.094,z+s*.92],.039,oak,6)
     lantern(x,2.49,z,.921)
    }
   }
  }else lantern(side*6.88,2.512,-3.031,.921)
  if(!panorama||side>0)lantern(side*6.88,2.512,-5.38,.921)
  lantern(side*6.88,2.512,19.981,.921)
  lantern(side*3.89,5.53,-9.117,1.15)
  local(0,-11.9)
  // Underside of the painted eave. Bracket ends and banding follow each rafter.
  for(const [floor,y,d,width] of [[0,6.791,3.549,5.95],[1,9.732,3.052,4.897]]){
   for(let k=0;k<=18;k++){
    const x=(k+.5)/19*width
    const lift=.55*(x/width)**2.65
    const p=[side*x,y+lift-.145,d-.132]
    const q=[side*x*.763,y-.463,d*.661]
    beam(q,p,.075,k%2===0?0x267165:0x388966,4,.085,false)
    const c=mix(q,p,.472)
    beam(c,mix(q,p,.566),.096,0xb84128,4,.096,false)
    beam(mix(q,p,.566),mix(q,p,.603),.092,0xeeac56,4,.092,false)
   }
  }
  local()
  // Small arched crossing downstream. Stonework frames the river's vanishing point.
  local(side*18.5,6,-side*PI*.5)
  block(0,.174,0,7.43,.37,2.47,0xc2b498)
  for(let j=0;j<11;j++){
   const c=.58*j-2.9
   block(c,.673,1.095,.152,.76,.18,0xd9cdb7)
   if(!(j%5))cluster(c,1.09,1.095,.141,.164,.141,0xd8cab3)
  }
  block(0,.913,1.1,6.91,.159,.175,0xe2d5ba)
  for(const s of [-1,1]){
   block(s*1.953,-.57,0,1.19,1.69,2.37,0x938670)
   beam([s*.78,.103,1.11],[s*1.478,-.812,1.11],.225,0xae9c82,5)
  }
  local()
 }
 flush('단청과 아치 누각')

 // A baked contact field preserves the diffuse darkening under the stalls,
 // roots and pebbles even at the lowest shadow-map resolution.
 const groundContact={value:null}
 function paintContacts(){
  const buffer=document.createElement('canvas')
  buffer.width=1024;buffer.height=2048
  const g=buffer.getContext('2d')
  g.fillStyle='#fff';g.fillRect(0,0,1024,2048)
  for(const [x,z,rx,rz,power] of castUnder){
   if(abs(x)>9+rx||z>26+rz||z< -10-rz)continue
   const k=1024/18
   g.setTransform(k*rx,0,0,k*rz,(x+9)*k,(z+10)*k)
   const ramp=g.createRadialGradient(0,0,0,0,0,1)
   ramp.addColorStop(0,'rgba(0,0,0,'+power+')')
   ramp.addColorStop(.43,'rgba(0,0,0,'+power*.59+')')
   ramp.addColorStop(1,'#00000000')
   g.fillStyle=ramp;g.fillRect(-1,-1,2,2)
  }
  const map=new T.CanvasTexture(buffer)
  map.anisotropy=2;groundContact.value=map
 }
 function road(){
  const tex=document.createElement('canvas')
  tex.width=tex.height=768
  const g=tex.getContext('2d')
  g.fillStyle='#cda573';g.fillRect(0,0,768,768)
  for(let k=0;k<21900;k++){
   const x=random()*768,y=random()*768
   const r=k<260?rnd(3,21):rnd(.27,1.68)
   g.fillStyle=pick(['#79543a','#b77d48','#dc9660','#fff4de','#ffdea2'])
   g.globalAlpha=k<260?.053:rnd(.082,.351)
   g.beginPath();g.ellipse(x,y,r,r*.67,rnd(-1,1),0,TAU);g.fill()
  }
  const map=new T.CanvasTexture(tex)
  map.colorSpace=T.SRGBColorSpace;map.wrapS=map.wrapT=T.RepeatWrapping;map.anisotropy=4
  const mat=new T.MeshLambertMaterial({map})
  mat.customProgramCacheKey=()=>'hanyang-earth'
  mat.onBeforeCompile=shader=>{
   shader.uniforms.roadField=grain;shader.uniforms.roots=groundContact
   shader.vertexShader='varying vec3 lane;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n lane=(modelMatrix*vec4(position,1.)).xyz;')
   shader.fragmentShader='uniform sampler2D roadField, roots;varying vec3 lane;\n'+shader.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
    float ax=abs(lane.x),u=lane.z;
    vec3 pockets=texture2D(roadField,lane.xz*.075).rgb-.5;
    vec3 dust=texture2D(roadField,lane.xz*.263).rgb-.5;
    float grooves=texture2D(roadField,lane.xz*vec2(.511,.058)).g-.5;
    float wash=dot(pockets,vec3(.31,.22,.14))+dot(dust,vec3(.13,.165,.104));
    // Paired, softly pressed handcart ruts cross the bridge in the worn strip.
    float a=abs(lane.x+.148*sin(u*.51)+.056*cos(u*1.02)+.031*pockets.y);
    float axel=a-.904+.047*grooves+.025*dust.y;
    float channel=1.-smoothstep(.021,.112+.035*pockets.y,abs(axel));
    float track=1.-smoothstep(.018,.056,abs(axel+.038));
    float wear=clamp(.64+pockets.y*.88+dust.x*.57,.15,1.);
    float tracks=(.21*channel+.145*track-.095*exp(-1350.*pow(abs(axel-.092),2.)))*wear;
    float edge=smoothstep(2.96,6.72,ax+.72*pockets.x);
    float bank=1.-smoothstep(2.58,3.29,abs(u-6.));
    float ao=smoothstep(7.2,10.1,abs(u))*step(.0,-u);
    ${panorama?`
    float courtyard=smoothstep(27.96,32.16,-u);
    ao*=1.-smoothstep(13.43,15.87,-u);
    tracks*=1.-.934*courtyard;
    edge*=1.-.634*courtyard;
    float shop=smoothstep(18.62,20.46,-u)*(1.-smoothstep(26.64,29.46,-u));
    float apron=smoothstep(3.61,4.89,ax)*shop;
    ao=max(ao,.728*apron);
    `:''}
    vec2 pos=vec2(lane.x/18.+.5,1.-(u+10.)/36.);
    float shade=texture2D(roots,clamp(pos,.0,1.)).r;
    shade=mix(1.,shade,smoothstep(.0,.036,min(min(pos.x,pos.y),min(1.-pos.x,1.-pos.y))));
    diffuseColor.rgb*=vec3(1.06,1.04,1.01)*max(.39,1.035+wash-tracks);
    diffuseColor.rgb*=mix(vec3(1.),vec3(.678,.645,.522),edge);
    diffuseColor.rgb*=1.-max(.23*bank,.34*ao);
    diffuseColor.rgb*=mix(vec3(.191,.142,.16),vec3(1.),shade);`)
  }
  for(const [z1,z2] of [[-53,3.5],[8.5,59]]){
   const geo=new T.PlaneGeometry(112,z2-z1),uv=geo.attributes.uv
   for(let j=0;j<4;j++)uv.setXY(j,uv.getX(j)*20,uv.getY(j)*(z2-z1)/5.6)
   const sand=new T.Mesh(geo,mat)
   sand.name='다진 흙길';sand.rotation.x=-PI/2;sand.position.z=(z1+z2)/2
   sand.receiveShadow=true;town.add(sand)
  }
  for(const side of [-1,1]){
   for(const z of [12,16]){
    footprint(side*5.35,z,1.99,2.28,.413)
    footprint(side*5.04,z,1.149,1.871,.66)
   }
   for(const z of [-4.2,1.03,14.23,21.8])footprint(side*7.14,z,1.03,3.97,.49)
   for(const end of [3.38,8.66])footprint(side*2.65,end,.39,.64,.74)
  }
  footprint(0,0,1.41,1.39,.89)
 }
 road()
 // Split paving joints, river-facing parapets, flower-shaped terminal posts.
 for(const s of [-1,1]){
  const side=6+s*2.7
  block(0,-1.09,side,94,2.16,.401,0x847b70)
  for(let j=0;j<5;j++){
   let x=-22
   while(x<22){
    const w=rnd(.7,1.53)
    block(x+w*.5,-.171-j*.347,side,w-.018,.334,.44+random()*.072,pick(granite),true)
    x+=w
   }
  }
  for(const q of [-1,1])for(let j=0;j<10;j++){
   block(q*(3.2+.81*j),.043,side,.802,.15,.529,pick(chalk))
  }
 }
 fabric=5
 function slab(x,z,w,d,y,c,bevel){
  const dx=w*.5,dz=d*.5,b=min(dx*.4,bevel)
  const v=[[-dx+b,-dz],[dx-b,-dz],[dx,-dz+b],[dx,dz-b],[dx-b,dz],[-dx+b,dz],[-dx,dz-b],[-dx,-dz+b]]
  const point=(i,k,h)=>[x+v[i%8][0]*k,h,z+v[i%8][1]*k]
  for(let i=0;i<8;i++){
   const a=point(i,.969,y),b=point(i+1,.969,y)
   tri([x,y,z],b,a,c)
   quad(b,a,point(i,1,y-.033),point(i+1,1,y-.033),tint(c,.89))
  }
 }
 block(0,-.227,6,5.6,.396,5.045,0x857e73)
 for(let row=0;row<7;row++){
  let x=-2.8
  while(x<2.79){
   let w=min(2.8-x,rnd(.842,1.474))
   if(2.8-x-w<.42)w=2.8-x
   slab(x+w/2,3.5+(row+.5)*5/7,w-.005,5/7-.006,0,pick(chalk),rnd(.02,.058))
   x+=w
  }
 }
 for(const s of [-1,1]){
  const x=2.658*s
  block(x,.094,6,.296,.22,5.637,0xb4a794)
  block(x,.226,6,.336,.071,5.666,0xe3d8c5)
  block(x,.695,6,.219,.168,5.478,0xc1b3a0)
  block(x,.786,6,.247,.05,5.496,0xe8d8c1)
  for(let j=0;j<=10;j++){
   const z=3.35+j*.53
   if(j%5===0){
    block(x,.521,z,.341,.941,.365,0xc6b9a4)
    block(x,.903,z,.396,.138,.402,0xd7cbb6)
    beam([x,.965,z],[x,1.092,z],.218,0xf1dfbf,8,.111)
    cluster(x,1.164,z,.133,.16,.133,0xd4c5af)
    block(x-s*.172,.47,z,.032,.32,.21,0xaa9d88)
   }else{
    beam([x,.261,z],[x,.382,z],.135,0xdacbb7,8,.085)
    beam([x,.381,z],[x,.639,z],.088,0xc6b9a4,8,.107)
   }
  }
  for(let j=0;j<4;j++)block(s*2.418,-.751,3.755+1.48*j,.53,1.04,.41,pick(granite))
  for(let k=0;k<440;k++){
   const xp=s*rnd(.07,7.45),z=rnd(-9,25)
   if(z>3.44&&z<8.56)continue
   const r=rnd(.012,.057)*(Math.abs(xp)>4.32?2:1)
   const c=pick([0xc58449,0x985f3e,0xeed198,0xe4bb7e,0xb99773])
   const a=rnd(0,TAU)
   quad([xp+.14*r,.004,z-r],[xp-r,.005,z],[xp-.12*r,.004,z+.62*r],[xp+r*.78,.006,z],c)
   if(k%6===0){
    cluster(xp,.006,z,r,.44*r,r*.79,pick(granite),a)
    footprint(xp,z,r*2.2,r*2.01,.79)
   }
  }
 }
 fabric=0
 flush('혜정교의 돌난간과 길')
 const water=new T.Mesh(new T.PlaneGeometry(94,5.04),new T.ShaderMaterial({
  uniforms:{clock,grain},
  vertexShader:'varying vec2 pos; void main(){pos=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec2 pos;
   uniform float clock;
   uniform sampler2D grain;
   void main(){
    vec2 p=pos;
    float d=abs(p.y);
    // Compressed wavelets in the current. The reflection of the banks breaks
    // up at a different speed than eddies along the stonework.
    vec3 a=texture2D(grain,vec2(p.x*.211+clock*.052,p.y*.053-clock*.009)).rgb-.5;
    vec3 b=texture2D(grain,vec2(p.x*.49-clock*.064+a.y*.056,p.y*.124+a.x*.045)).rgb-.5;
    vec3 c=texture2D(grain,vec2(p.x*.286+clock*.071+a.y*.039,p.y*.047)).rgb-.5;
    vec2 warp=p+vec2(.28*(a.x+b.x),.42*(c.x+b.y));
    float border=smoothstep(.32,2.16,abs(warp.y));
    float tree=smoothstep(-.04,.29,sin(warp.x*1.73+warp.y*.54)+a.y*1.2);
    float streak=pow(max(.0,1.-1.91*abs(warp.y-.17)),4.);
    vec3 sky=mix(vec3(.039,.255,.30),vec3(.32,.623,.672),.59+.22*b.x+.54*a.y+.29*a.x);
    vec3 reflection=mix(vec3(.023,.129,.142),vec3(.165,.241,.157),tree);
    vec3 col=mix(sky,reflection,border*.78);
    col+=vec3(.094,.124,.11)*streak*(.86+b.y);
    col*=.98+.34*(c.x+b.y)+.21*a.z;
    col*=.59+.41*smoothstep(.2,2.21,abs(abs(warp.x)-18.5));
    float wind=sin(p.x*22.+clock*3.8+9.*c.g+12.*a.r+sin(p.y*9.));
    float flecks=smoothstep(.963,1.,wind)*smoothstep(.076,.341,b.g+c.r+.12*a.g);
    col+=vec3(.38,.41,.33)*flecks;
    col*=mix(.53,1.,smoothstep(2.57,3.69,abs(warp.x)));
    col+=vec3(.83,.73,.45)*smoothstep(.31,.56,c.y*.67+b.x*.78+a.y*.25);
    col+=vec3(.20,.27,.25)*smoothstep(2.38,2.51,d+.07*a.y);
    gl_FragColor=vec4(col,1.);
    #include <colorspace_fragment>
   }`
 }))
 water.position.set(0,-1.2,6);water.rotation.x=-PI*.5;water.name='혜정교 물결';town.add(water)

 // Wind-pruned pines, maple crowns and willows at the water's edge.
 // Four hand-shaped clusters share one coverage atlas. Each crown has a
 // solid, shadow-casting core and layered leaf sprays in several planes.
 function foliageSheet(){
  const tile=384,sheet=document.createElement('canvas')
  sheet.width=sheet.height=tile*2
  const g=sheet.getContext('2d')
  function stroke(x,y,xx,yy,width,c){
   g.lineWidth=width;g.strokeStyle=c;g.beginPath();g.moveTo(x,y);g.lineTo(xx,yy);g.stroke()
  }
  function leaf(x,y,l,w,a,type,value){
   g.save();g.translate(x,y);g.rotate(a)
   const bright=Math.round(Math.min(255,Math.max(0,value)))
   g.fillStyle='rgb('+bright+','+bright+','+bright+')'
   g.beginPath()
   if(type===1){
    for(const [i,j] of [[0,.45],[-.87,.34],[-.49,.08],[-1,-.52],[-.28,-.28],[0,-1.28],[.26,-.28],[.96,-.46],[.53,.09],[.76,.39],[.05,.39]])g.lineTo(w*i,l*j)
   }else{
    g.moveTo(0,l*.93);g.bezierCurveTo(-w,-l*.11,-w,-l*.39,0,-l)
    g.bezierCurveTo(w*.81,-l*.28,w*.61,l*.26,0,l*.93)
   }
   g.closePath();g.fill()
   if(l>16)stroke(0,l*.97,0,-l*.38,1.23,'#fffbdb62')
   g.restore()
  }
  for(let type=0;type<4;type++){
   g.save();g.translate(type%2*tile,Math.floor(type/2)*tile)
   g.beginPath();g.rect(4,4,376,376);g.clip()
   if(type===2){
    // Pendant sprays. The blade curves downward from the stem.
    for(let j=0;j<7;j++){
     const x=33+j*49,phase=roll()*5,h=273+roll()*88
     let a=x,b=6
     for(let k=0;k<23;k++){
      const t=(k+1)/23,y=h*t+6,X=x+10*sin(phase+t*4)+17*t
      stroke(a,b,X,y,3.32-2*t,'#b0ab76')
      const side=k%2?1:-1
      leaf(X+side*7,y+9,17+roll()*16,5+roll()*6,side*(-.12-roll()*.4),3,161+roll()*96)
      a=X;b=y
     }
    }
   }else{
    // Sprays share real stems. Keep large airy openings at the outside.
    for(let j=0;j<26;j++){
     const a=j*2.397,r=72+roll()*94,dx=cos(a)*r,dy=sin(a)*r*.90
     const vx=192+dx,vy=196+dy
     stroke(192,221,vx,vy,3+roll()*3,'#836c5d')
     for(let k=0;k<15;k++){
      const t=.18+.8*roll(),x=192+dx*t+roll()*38-19,y=221+(vy-221)*t+roll()*39-19
      const c=112+97*roll()+(198-y)*.24+21*t
      if(type===0){
       for(let n=0;n<7;n++){
        const m=a+1.3*(roll()-.5),len=10+roll()*33
        stroke(x,y,x+cos(m)*len,y+sin(m)*len,2.45+roll()*1.7,'rgb('+c+','+c+','+c+')')
       }
      }else{
       leaf(x,y,11+roll()*15,12+roll()*16,a+roll()*.85,type,c)
       if(k%2)leaf(x+10,y-8,8+roll()*6,9+roll()*8,a+1.18,type,c+35)
      }
     }
    }
   }
   g.restore()
  }
  const map=new T.CanvasTexture(sheet)
  map.wrapS=map.wrapT=T.ClampToEdgeWrapping;map.anisotropy=2
  return map
 }
 const leaves={points:[],uv:[],shade:[],bend:[],index:[]}
 function spray(x,y,z,w,h,a,tilt,type,col,force){
  const s=leaves,offset=s.points.length/3
  const xx=cos(a),zz=sin(a),vx=-zz*sin(tilt),vz=xx*sin(tilt),vy=cos(tilt)
  for(const [u,v] of [[0,0],[0,1],[1,1],[1,0]]){
   const r=(u-.5)*w,t=(.5-v)*h
   s.points.push(x+xx*r+vx*t,y+vy*t,z+zz*r+vz*t)
   const lum=type===2?.97-.24*v:1.22-.46*v
   s.shade.push(col.r*lum,col.g*lum,col.b*lum)
   s.uv.push((type%2+.007+.986*u)/2,1-(Math.floor(type/2)+.007+.986*v)/2)
   s.bend.push(force*(type===2?v:v?.29:1))
  }
  s.index.push(offset,offset+1,offset+2,offset,offset+2,offset+3)
 }
 function leafCanopy(){
  const s=leaves,geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(s.points,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(s.shade,3))
  geo.setAttribute('uv',new T.Float32BufferAttribute(s.uv,2))
  geo.setAttribute('yielding',new T.Float32BufferAttribute(s.bend,1))
  geo.setIndex(s.index);geo.computeBoundingSphere()
  const mat=new T.MeshBasicMaterial({map:foliageSheet(),vertexColors:true,side:T.DoubleSide,alphaTest:.34})
  mat.onBeforeCompile=s=>{
   s.uniforms.windTime=clock
   s.vertexShader='attribute float yielding;uniform float windTime;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
    float f=dot(position.xz,vec2(1.32,.64))+position.y*.49;
    float gust=sin(windTime*1.23+f)+.36*sin(3.2*windTime+f*1.74);
    transformed.xz+=vec2(gust*.088,.059*cos(f+windTime*1.37))*yielding;
    transformed.y+=.016*yielding*cos(windTime*2.458+f);`)
  }
  const tree=new T.Mesh(geo,mat)
  const shadow=new T.MeshDepthMaterial({map:mat.map,alphaTest:.425,side:T.DoubleSide,depthPacking:T.RGBADepthPacking})
  shadow.onBeforeCompile=mat.onBeforeCompile
  tree.customDepthMaterial=shadow;tree.castShadow=true
  tree.name='가을 가지의 잎과 바람';town.add(tree)
 }
 const pine=[0x32544a,0x315c44,0x4b7649,0x71894d,0x366c53]
 const maple=[0xcf4421,0xf26e20,0xc33717,0xf48225,0xe8a428]
 const leaf=[0x98ad42,0xbabf58,0x7d9e39,0x729c49,0x8c9845]
 function tree(x,z,h,type){
  const bark=type===2?0x513a2c:0x512f24
  const lean=rnd(-.151,.151)*h
  const shoulder=[x+lean,h*.4,z+.12],pivot=[x+lean*.45,h*.6,z-.045]
  const near=abs(x)<9.32&&abs(z-6)<14
  footprint(x,z,h*.199,h*.195,.58);footprint(x,z,h*.094,h*.10,.81)
  fabric=1
  beam([x,-.05,z],shoulder,h*.048,bark,11,h*.034)
  beam(shoulder,pivot,h*.035,bark,9,h*.031)
  if(near)for(let j=0;j<5;j++){
   const a=j*TAU/5+.1,r=h*(.068+roll()*.052)
   beam([x+r*cos(a),-.037,z+r*sin(a)],[x+lean*.156,h*.08,z+.02],h*.021,bark,7,h*.027)
  }
  const count=type===0?9:7
  for(let j=0;j<count;j++){
   const a=j*2.39,l=h*(j===count-1?.032:type===0?.32-j*.021:rnd(.115,.296))
   const start=j%3?pivot:shoulder
   const tip=[pivot[0]+l*cos(a),h*(.59+.387*j/(count-1)),z+l*sin(a)]
   const elbow=[mix(start,tip,.69)[0],tip[1]-h*.117,mix(start,tip,.66)[2]]
   beam(start,elbow,h*.021,bark,6,h*.014)
   beam(elbow,tip,h*.015,bark,5,h*.006)
   const colors=type===0?pine:type===1?maple:leaf
   for(let k=0;k<9;k++){
    const size=h*rnd(.037,.081)
    const r=k===0?0:h*rnd(.042,.152),b=k*2.387+a
    const fx=tip[0]+r*cos(b),fz=tip[2]+r*sin(b),fy=tip[1]+h*rnd(-.025,.038)
    const w=k===0?h*.163:size*1.51
    const depth=w*rnd(.69,1.11),hue=pick(colors)
    const exposed=.81+.16*Math.cos(b+1.8)+.26*j/count+.1*roll()
    const tone=tint(hue,exposed)
    fabric=0
    if(k<=4&&(!near||!type)){
     soft=true;cluster(fx,fy,fz,w*(near?.41:.69),w*(type===0?.171:near?.274:.462),depth*(near?.37:.619),tint(tone,.67),b);soft=false
    }
    fabric=1
    if(k%2&&near)beam(elbow,[fx,fy,fz],.055,bark,5,.008,false)
    if(near||k<4){
     const lift=type===0?.98:1.87,texture=type===2?3:type
     const broad=r?2.19:2.06
     spray(fx,fy,fz,w*broad,w*lift,b,roll()*.51-.31,texture,tone,.56)
     if(near){
      spray(fx,fy+.113*w,fz,w*2.16,w*lift,b+1.58,.57-roll()*.48,texture,tint(tone,1.17),.67)
      if(k<4){
       spray(fx-Math.sign(x)*w*.348,fy-.068*w,fz+(z>8?.39:.26)*w,w*1.812,w*lift,b+.89,-.28,texture,tint(tone,1.061),.51)
       if(type)spray(fx,fy-w*.224,fz,w*1.686,w*1.77,b+.325,1.12,texture,tint(tone,.82),.52)
      }
     }
    }
    if(type===2&&k){
     const length=h*rnd(.113,.423),offset=rnd(.11,.25)
     for(let j=0;j<4;j++)pick(leaf)
     if(near||k%3===0){
      const reach=length+.071
      spray(fx+offset*cos(b),fy-.46*reach,fz+offset*sin(b),w*(.9+roll()*.61),reach,b+.57,roll()*.14-.069,2,tint(tone,1.19),1.57)
     }
    }
   }
  }
  fabric=0
 }
 tree(-5.97,2.55,5.95,1)
 tree(6.08,2.71,5.81,2)
 tree(-6.77,9.53,5.66,2)
 tree(6.78,9.62,5.55,1)
 tree(-5.63,-5.31,6.38,0)
 tree(6.12,-5.86,6.88,1)
 for(const s of [-1,1]){
  tree(6.62*s,19.18,6.14,s<0?1:0)
  tree(5.25*s,23.87,6.64,s>0?1:2)
  for(let i=0;i<4;i++)tree(s*(10.8+i*3.1),i%2?9.68:2.61,rnd(5.9,8.1),i%3)
  for(let i=0;i<3;i++)tree(s*(6.88+i*4),-13.5,rnd(6.4,8.8),i%2)
 }
 flush('소나무와 단풍, 버드나무')
 leafCanopy()
 function grass(x,z,w,flower){
  const y=0,a=random()*TAU
  footprint(x,z,w*1.45,w*1.26,.646)
  const c=pick([0x618537,0xa6af34,0x7b9d39,0xbdc451,0x578841])
  for(let j=0;j<8;j++){
   const b=a+j*2.4,s=rnd(.64,1.42)*w
   const X=x+s*cos(b)*.74,Z=z+s*sin(b)*.74
   const c0=tint(c,rnd(.70,1.32))
   const left=[x-s*sin(b)*.11,y,z+s*cos(b)*.11],right=[x+s*sin(b)*.11,y,z-s*cos(b)*.11]
   const center=[x+s*.25*cos(b),s*.74,z+s*.25*sin(b)]
   const q=[center[0]+s*sin(b)*.09,s*.59,center[2]-s*cos(b)*.09]
   tri(left,center,right,tint(c0,.75));tri(right,center,q,c0);tri(q,center,[X,s*.83,Z],tint(c0,1.18))
  }
  if(flower){
   const h=w*1.48,col=pick([0xffeba9,0xf75736,0xffb620,0xfffaf1,0xd66c9d])
   beam([x,0,z],[x,h,z],.009,0x39723b,3,.006,false)
   for(let j=0;j<5;j++){
    const b=j*TAU/5
    cluster(x+.036*cos(b),h+.019,z+.036*sin(b),.036,.025,.033,col,b)
   }
   cluster(x,h+.039,z,.022,.021,.025,0xf19114)
  }
 }
 for(const s of [-1,1]){
  for(let k=0;k<250;k++){
   let z=rnd(-8,21)
   if(panorama&&s<0&&z> -3.97&&z< -1.06)z+=z< -2.46?-1.63:1.63
   if(z>3.2&&z<8.84||z>10&&z<17.8)continue
   const x=s*rnd(4.78,7.1)
   grass(x,z,rnd(.06,.243),k%5===0)
   if(k%4===2){
    const w=.186+.091*cos(k*1.47)
    soft=true;cluster(x,.031,z,w,.76*w,.883*w,pick(granite),k);soft=false
    footprint(x,z,w*1.95,w*1.67,.93)
   }
  }
  for(let k=0;k<89;k++){
   const x=s*rnd(3.48,17.51),z=k%2?rnd(3.71,4.19):rnd(7.97,8.47)
   cluster(x,-1.176,z,rnd(.13,.51),rnd(.08,.34),rnd(.15,.49),tint(pick(granite),.52),k)
  }
  for(let k=0;k<160;k++){
   const x=s*rnd(4.01,16.7),z=k%2?rnd(2.8,3.24):rnd(8.81,9.32)
   grass(x,z,rnd(.13,.417),k%7===0)
  }
 }
 for(let k=0;k<590;k++){
  const z=rnd(-8,24)
  if(z>3.49&&z<8.51)continue
  const x=rnd(-6.84,6.84),w=rnd(.018,.067),a=rnd(-PI,PI)
  const c=pick([0xcf5f2d,0xe38922,0xeeb132,0xb94118,0xb48b34,0xffb735])
  const p=[x,.009,z],q=add(p,[cos(a)*w,.004,sin(a)*w],1.96)
  const r=[sin(a)*w*.72,0,-cos(a)*w*.72]
  if(abs(x)<3.77&&k%3!==0)continue
  const mid=mix(p,q,.517)
  const point=(s,h)=>add(mix(p,q,s),r,h)
  let prev=point(0,0)
  for(const [s,h] of [[.21,.74],[.44,.33],[.71,.82],[.66,.257],[1.04,0],[.66,-.257],[.71,-.78],[.4,-.325],[.21,-.621],[0,0]]){
   const v=point(s,h);tri(mid,prev,v,h>0?c:tint(c,.802));prev=v
  }
  footprint(mid[0],mid[2],w*1.4,w*1.34,.448)
 }
 for(const side of [-1,1]){
  for(let k=0;k<53;k++){
   const x=side*(3.68+roll()*.92),z=9.14+roll()*9.86
   const w=.011+roll()**2*.046
   if(k%7===4)grass(x,z,.053+roll()*.073,false)
   else{
    soft=true;cluster(x,.006,z,w,w*.41,w*.73,pick(granite),k);soft=false
    footprint(x,z,w*1.77,w*1.6,.72)
   }
  }
 }
 paintContacts()
 flush('꽃길과 강돌',false)
 // Silhouetted granite escarpments, carved into uneven horizontal ledges.
 if(panorama){
  // A continuous ridgeline with rounded granite shoulders, receding through
  // three bands of mist. Warm flanks and pine silhouettes face the street.
  const crest=(a,band)=>{
   let d=sin(a*6+.72*band)+.68*sin(11*a-.8*band)+.39*sin(23*a+.87*band)+.24*cos(39*a-.51*band)
   const h=[8.4,11.3,15.6][band]+max(0,cos(a))*[3.2,5.4,8.7][band]
   return h+d*[1.24,1.59,1.86][band]+.16*sin(111*a)+.076*cos(170*a)
  }
  for(let band=0;band<3;band++){
   const N=438,r=[38,52,69][band],base=[0x476554,0x48686a,0x758590][band]
   const strat=[0x64806b,0x718985,0xb3afa6][band]
   let prev
   for(let j=0;j<=N;j++){
    const a=TAU*j/N,spine=crest(a,band)
    const row=[]
    for(const u of [0,.32,.59,.79,.94,1]){
     const b=a+(1-u)*(.031*sin(23*a)+.024*sin(a*16+band))
     const f=r-(1-u*u)*(6.8+band*2.7)+1.13*sin(29*b+.8*band)+2.3*sin(15*b)+.44*sin(93*b)
     // Continue the outer ranges behind the inner ward. The side hills
     // still close off the view across the stream and over the stalls.
     const north=T.MathUtils.smoothstep(cos(b),.197,.924)
     const push=(27.85+1.5*band)*north
     const west=12*T.MathUtils.smoothstep(-sin(b),.873,.969)
     row.push([sin(b)*(f+push*.206+west),-1.1+(spine+1.1)*u,5-cos(b)*f-push])
    }
    if(prev){
     for(let k=0;k<row.length-1;k++){
      const hue=ink(base).clone().lerp(ink(strat),Math.min(.92,.055*k+Math.max(0,spine-16)*.063))
      quad(prev[k],row[k],row[k+1],prev[k+1],tint(hue,.98+.08*sin(a*51)+.03*cos(a*132)))
     }
    }
    if(!band){
     const tip=row.at(-1),color=tint(0x355749,1+.18*sin(a*99))
     for(let b=0;b<3;b++){
      const l=b*.19-.19,d=.13+.071*sin(j*26+b),ht=.3+.27*cos(72*a+b)+.23*sin(j*3.7)
      const p=(x,y)=>add(tip,[cos(a)*x,y,sin(a)*x])
      tri(p(l-d,-.41),p(l,.26+ht),p(l+d,-.41),color)
     }
    }
    prev=row
   }
  }
 }else for(let layer=0;layer<2;layer++){
  const N=layer?41:33
  for(let k=0;k<N;k++){
   const a=TAU*k/N,r=rnd(39,52)+layer*20
   const x=r*sin(a),z=5-r*cos(a)
   const h=(layer?rnd(11,19):rnd(5,11))+max(0,cos(a))*(11.5+4.05*cos(a*7.4))
   const w=rnd(6.81,13.48),q=rnd(-.52,.52)
   const base=layer?0x718195:pick([0x425d5b,0x496e64,0x456e56])
   let prev
   for(const [row,u] of [0,.52,.768,.93,1].entries()){
    const ring=[]
    for(let j=0;j<11;j++){
     const d=j*TAU/11,radius=w*[1,.73,.43,.21,.081][row]*rnd(.71,1.19)
     const loc=[x+w*q*u+radius*cos(d),-1.34+h*(u+rnd(-.04,.04)),z+radius*sin(d)]
     ring.push(loc)
    }
    if(prev)for(let j=0;j<11;j++){
     const l=(j+1)%11
     const shade=layer&&row>2?pick([0x859798,0x7c9299,0x8d999e]):base
     quad(prev[j],prev[l],ring[l],ring[j],tint(shade,rnd(.79,1.16)))
    }
    if(row===4)for(let j=1;j<10;j++)tri(ring[0],ring[j],ring[j+1],base)
    prev=ring
   }
  }
 }
 for(let j=0;j<142;j++){
  const a=TAU*j/142,r=rnd(25.7,35),x=r*sin(a),z=6-r*cos(a)
  const y=rnd(.21,1.29),h=rnd(1.21,2.7),color=pick(pine)
  if(abs(x)<6.2&&z<0||abs(z-6)<3.5)continue
  cluster(panorama&&x< -20&&z> -7&&z<2?-40:panorama&&z< -13.35?Math.sign(x)*Math.max(12.67,abs(x)):x,y,z,2.47,h,2.85,tint(color,1.13),a)
 }
 flush('산과 숲',false,false)
 return {update(t){clock.value=t}}
}
