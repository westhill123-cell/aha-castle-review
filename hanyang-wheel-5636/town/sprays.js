// A small botanical atlas drawn once, reused on the original swaying boughs.
// All colour is evaluated in the leaf's local frame, with the same cutout in
// the light's depth pass. No new shadow caster or per-frame texture upload.
import * as T from '../lib/three.module.js'
const {PI,sin,cos,min,max,round}=Math
const TAU=2*PI
function tone(t,r=1,g=1,b=1){
 return 'rgb('+[r,g,b].map(k=>round(min(255,max(0,t*k)))).join(',')+')'
}
export function paintSprays(seeded){
 const rng=seeded(328047),between=(l,h)=>l+(h-l)*rng()
 const cell=768,sheet=document.createElement('canvas')
 sheet.width=sheet.height=cell*2
 const c=sheet.getContext('2d')
 const path=(xy,colour,w)=>{
  c.beginPath();c.moveTo(...xy[0])
  for(let j=1;j<xy.length;j++){
   const p=xy[j]
   if(p.length===2)c.lineTo(...p)
   else if(p.length===4)c.quadraticCurveTo(...p)
   else c.bezierCurveTo(...p)
  }
  if(w){c.lineWidth=w;c.strokeStyle=colour;c.stroke()}
  else{c.closePath();c.fillStyle=colour;c.fill()}
 }
 function arc(x,y,xx,yy,d,w,base){
  path([[x,y],[(xx+x)*.5+d,(yy+y)*.5,xx,yy]],base,w)
 }
 function shade(x,y,xx,yy,a,b,d){
  const grad=c.createLinearGradient(x,y,xx,yy)
  grad.addColorStop(0,a);grad.addColorStop(.48,b);grad.addColorStop(1,d)
  return grad
 }
 function maple(x,y,angle,size,v){
  c.save();c.translate(x,y);c.rotate(angle);c.scale(size/36,size/36*between(.67,1.14))
  // Each of the seven lobes folds along its own vein.
  const snap=between(-.14,.14)
  for(const j of [-3,3,-2,2,-1,1,0]){
   c.save();c.rotate(j*.676+snap*Math.abs(j))
   const len=[1.26,1.08,.86,.52][Math.abs(j)]*between(.91,1.09)
   c.scale(Math.min(1,len),len)
   const a=v*between(.83,1.23),b=a*(1-.085*Math.abs(j))
   const sp=shade(0,-1,2,-36,tone(b*.37,1,.56,.49),tone(b*.94,1,.82,.66),tone(b*1.43,.99,1.13,.98))
   path([[0,2],[-6.1,-9],[-6,-7],[-8.3,-17],[-9,-15],[-5.1,-25],[-6,-24],[0,-37],[5,-23],[4,-24],[8.5,-13],[7,-15],[6,-6],[4.6,-9],[0,2]],sp)
   path([[0,1],[1,-18],[0,-36],[-6,-24],[-5,-23],[-9,-15],[-7,-16],[-5,-8]],'rgba(255,223,142,.17)')
   path([[0,1],[1.5,-18],[0,-32]],'rgba(255,245,177,.69)',1.06)
   path([[.32,-12],[6.3,-18]],'rgba(251,225,158,.47)',.74)
   path([[.3,-17],[-5,-23]],'rgba(252,206,97,.44)',.76)
   c.restore()
  }
  c.restore()
 }
 function blade(x,y,dx,dy,wx,wy,w,v){
  const h=shade(x,y,x+dx,y+dy,tone(v*.51,1,.87,.73),tone(v*1.22,1.07,1,.74),tone(v*.71,.91,1,.89))
  const ax=x+dx,ay=y+dy,bx=x+wx,by=y+wy
  path([[x,y],[bx-w,by-.35*w,ax,ay],[bx+w,by+.35*w,x,y]],h)
  path([[x,y],[bx-w,by-.35*w,ax,ay],[bx+.16*w,by,x,y]],'rgba(255,255,187,.22)')
  path([[x,y],[bx+.16*w,by,ax,ay]],'rgba(255,252,175,.4)',w*.096)
 }
 function hang(x,y,len,bow,width,value,n){
  const phase=between(0,TAU)
  const pos=t=>[x+bow*Math.sin(t*1.78)+width*.62*Math.sin(4.89*t+phase),y+len*t]
  let last=pos(0)
  const leaves=[]
  for(let j=1;j<n;j++){
   const t=j/n,[cx,cy]=pos(t)
   arc(...last,cx,cy,.95,4*(1-.66*t),'#675431')
   last=[cx,cy]
   const side=j%2?1:-1
   const l=between(.137,.235)*len*(1-.32*t)
   const w=width*between(.37,.69)*(1-.3*t)
   const spread=side*width*(between(.53,2.51)-.41*t)
   leaves.push([cx,cy,spread*.73,l,spread+bow*.16,l*.25,w*2,value*between(.71,1.4)*(1-.32*t)])
  }
  for(let i=leaves.length-1;i>=0;i--)blade(...leaves[i])
 }
 for(let type=0;type<4;type++){
  c.save();c.translate(type%2*cell,(type>>1)*cell);c.scale(cell/512,cell/512)
  c.beginPath();c.rect(6,6,500,500);c.clip()
  c.lineJoin='round';c.lineCap='round'
  if(type===2){
   hang(70,9,375,49,33,158,16)
   hang(236,8,400,37,35,145,18)
   hang(363,6,366,48,34,203,13)
   hang(201,4,464,-8,38,229,17)
  }else{
   const florets=[]
   const count=type===0?19:type===1?11:13
   for(let j=0;j<count;j++){
    const a=2.4*j+.21*between(-1,1),r=between(122,202),u=cos(a),v=sin(a)
    const x=256+u*r,y=232+v*r*.836
    const thick=type===0?5.21:5.56
    arc(247,283,x,y,19,thick,'#574133')
    arc(246,281,x-2,y-2,20,thick*.29,'#a87c4d')
    const l=type===1?5:type===0?7:3
    for(let k=0;k<l;k++){
     const ang=a+between(-1.01,1.01),t=(k+1)/l
     const ox=249+(x-249)*(.23+.72*t)+between(-24,24)
     const oy=275+(y-275)*(.23+.72*t)+between(-29,29)
     const val=between(113,170)+t*49+(198-oy)*.22
     florets.push({ox,oy,val,ang})
    }
   }
   for(const {ox,oy,val,ang} of florets.sort((a,b)=>b.oy-a.oy)){
    if(type===0){
     for(let j=0;j<19;j++){
      const d=ang+between(-.84,.84)
      const l=between(28,69)
      arc(ox,oy,ox+cos(d)*l,oy+sin(d)*l,3,between(2.35,5.25),tone(val*between(.5,1.51),1,1,.84))
     }
    }else if(type===1){
     maple(ox,oy,ang+1.46+between(-1.14,1.14),between(32,63),val)
    }else{
     // A willow crown arches outwards, its narrow leaf tips face down.
     const side=ox>244?1:-1,h=between(61,107)
     for(let j=-2;j<=2;j++){
      const a=side*25+j*22
      const dy=h*between(.61,1.31)
      blade(ox,oy,a,dy,a*1.08,-dy*between(.25,.66),between(16,31),val*between(.81,1.21))
     }
    }
   }
  }
  c.restore()
 }
 const t=new T.CanvasTexture(sheet)
 // Premultiply before mip generation, recover only the covered colour below.
 t.premultiplyAlpha=true;t.anisotropy=2
 return t
}
// Give the old distant core volumes a texture continuous across their faces.
// Each hue follows the original tree. Only the entrance camera sees it.
function bark(mat,atlas,{paint,power,block}){
 paint(mat,'distantFoliage',s=>{
  Object.assign(s.uniforms,{market:power,foliage:atlas})
  s.fragmentShader='uniform sampler2D foliage; uniform float market;\n'+s.fragmentShader
  block(s,'color_fragment',`
   float autumn=step(1.045*vColor.g,vColor.r);
   vec2 barkDir=vec2(board.x-board.z*.531,board.y+.08*board.z);
   vec3 ridges=texture2D(grain,barkDir*vec2(.357,.216)).rgb-.5;
   vec2 leafUV=vec2(board.x*.617-board.z*.416,board.y*.791+board.z*.271);
   leafUV+=.21*ridges.rg;
   float soft=-.19+.71*ridges.b+.382*ridges.r+.248*ridges.g;
   float groove=0.;
   if(craft<.5){
    vec2 back=.425*fract(leafUV)+vec2(.028+.5*autumn,.529);
    vec2 front=.397*fract(leafUV.yx+vec2(.583,.426))+vec2(.059+.5*autumn,.553);
    vec4 a=texture2D(foliage,back),b=texture2D(foliage,front);
    groove=a.r*.71+.503*b.r;
    float luster=clamp(.61+.774*groove+.753*soft,.271,1.83);
    vec3 burnt=vec3(1.49,1.139,.78);
    vec3 jade=vec3(.896,1.313,1.016);
    diffuseColor.rgb*=mix(vec3(1.),mix(jade,burnt,autumn)*luster,market);
   }else if(market>0.){
    float seam=barkDir.x+.037*ridges.r+.024*ridges.g+.014*sin(board.y*3.185);
    vec3 fibre=texture2D(grain,vec2(seam*1.14,barkDir.y*.157)).rgb-.5;
    float swell=smoothstep(.285,.76,.55+fibre.r+.221*ridges.g);
    float weather=.607+swell*.67+fibre.y*.416+ridges.g*.263;
    vec3 heart=diffuseColor.rgb*vec3(1.193,1.121,1.07)*(weather+.235*ridges.b);
    heart+=vec3(.023,.018,.008)*swell*smoothstep(1.,4.,board.y);
    diffuseColor.rgb=mix(diffuseColor.rgb,heart,market);
   }
  `)
  block(s,'opaque_fragment',`
   if(craft<.5){
    float tilt=.61+.37*normal.y;
    vec3 low=diffuseColor.rgb*(.517+.62*tilt);
    low+=mix(vec3(.019,.045,.014),vec3(.134,.016,.007),autumn)*groove;
    outgoingLight+=market*low;
   }else{
    float light=clamp(.63*normal.y-.16*normal.x+.67,.06,1.);
    outgoingLight+=market*light*(diffuseColor.rgb*.181+vec3(.019,.012,.012));
   }
  `,true)
 })
}
// Crossed cutouts around the sides of the existing leaf clumps above the
// shops. Use old mesh centres and the same atlas as the swaying branches.
function outerBranches(tree,atlas,{power,paint,at,block,seeded}){
 const {position,color,fabric}=tree.geometry.attributes
 const random=seeded(115234),sides=[],V=T.Vector3
 const streams=[-1,1].map(()=>({position:[],centre:[],color:[],uv:[],item:[]}))
 // Each core is an icosahedron with sixty non-indexed vertices.
 const middle=new V(),p=new V(),corner=new V(),h=new V()
 for(let i=0;i+59<position.count;){
  if(fabric.getX(i)!==0){i+=3;continue}
  const j=i;i+=60
  if(fabric.getX(i-1)!==0)throw Error('Foliage fan topology')
  middle.set(0,0,0)
  for(let k=j;k<i;k++)middle.add(p.fromBufferAttribute(position,k))
  middle.multiplyScalar(1/60)
  if(middle.z<6.9||middle.z>26.64||Math.abs(middle.x)>15.96||middle.y<3.14)continue
  const hue=new T.Color().fromBufferAttribute(color,j)
  const red=hue.r>hue.g*1.04
  const s=streams[middle.x<0?0:1]
  let radius=0,high=0
  for(let k=j;k<i;k++){
   p.fromBufferAttribute(position,k).sub(middle)
   radius=max(radius,Math.hypot(p.x,p.z));high=max(high,Math.abs(p.y))
  }
  if(radius<.118)continue
  const n=radius>.44?8:5
  for(let k=0;k<n;k++){
   const alpha=k*2.399+j*.037
   const theta=alpha+.85+random()*1.43
   const q=(k+.5)/n,dx=cos(theta),dz=sin(theta),up=sin(PI*q)
   const w=radius*(red?1.65:2.21)*(.8+.41*random())
   const l=max(high*(red?2.3:2.98),radius*(red?1.19:1.056))
   h.set(radius*.817*cos(alpha)*up,high*.91*(2*q-1),radius*.855*sin(alpha)*up).add(middle)
   const v=.82+q*.51+random()*.4,tilt=.813*random()-.398,roll=(random()-.5)*.427
   const idx=s.position.length/3
   for(let [u,t] of [[0,0],[0,1],[1,1],[1,0]]){
    const x=(u-.5)*w,y=(t-.5)*l,z=y*tilt
    corner.copy(h);corner.x+=dx*x-dz*z;corner.z+=dz*x+dx*z;corner.y+=y+x*roll
    s.position.push(...corner.toArray());s.centre.push(...middle.toArray())
    const gain=v*(.783+.465*t)
    s.color.push(hue.r*gain*(red?1.87:1.),hue.g*gain*(red?1.023:1.614),hue.b*gain*(red?.74:1.036))
    s.uv.push((red?.504:.004)+.492*u,.504+.492*t)
   }
   s.item.push(idx,idx+1,idx+2,idx,idx+2,idx+3)
  }
 }
 const mat=new T.MeshBasicMaterial({map:atlas.value,side:T.DoubleSide,alphaTest:.357,vertexColors:true})
 paint(mat,'bloom',s=>{
  s.uniforms.market=power
  s.vertexShader='attribute vec3 centre;uniform float market;\n'+s.vertexShader
  at(s,'vertexShader','#include <begin_vertex>','transformed=mix(centre,position,market);')
  block(s,'map_fragment','diffuseColor.rgb/=max(.031,diffuseColor.a);')
 })
 for(let [i,k] of streams.entries()){
  if(!k.position.length)continue
  const g=new T.BufferGeometry()
  for(const attr of ['position','color','uv','centre'])g.setAttribute(attr,new T.Float32BufferAttribute(k[attr],attr==='uv'?2:3))
  g.setIndex(k.item);g.computeBoundingSphere()
  const mesh=new T.Mesh(g,mat)
  mesh.name='처마 너머 잎 무리 '+(i?'동':'서')
  tree.parent.add(mesh);sides.push(mesh)
 }
 return sides
}
export function canopy(tree,brush){
 const {paint,block,power,seeded,at}=brush
 const atlas={value:paintSprays(seeded)}
 // Vary the hand-off in the leaf's original reference frame, not in screen
 // coordinates. A linear fade between two cutouts crosses the alpha test at
 // the same instant for thousands of fully covered texels on separate leaves.
 const {position}=tree.geometry.attributes,phase=seeded(56113)
 const sprig=new Float32Array(position.count)
 for(let i=0;i<position.count;i+=4){
  const bias=1.283*(phase()-.5)
  for(let k=i;k<i+4;k++)sprig[k]=bias+.245*(phase()-.5)
 }
 tree.geometry.setAttribute('sprig',new T.BufferAttribute(sprig,1))
 for(const m of [tree.material,tree.customDepthMaterial]){
  const depth=m===tree.customDepthMaterial
  paint(m,depth?'arborDepth':'arbor',s=>{
   Object.assign(s.uniforms,{market:power,branches:atlas})
   const reference='varying vec3 graft;varying float season;\n'
   s.vertexShader=reference+'attribute float sprig;\n'+s.vertexShader
   s.fragmentShader=reference+'uniform float market;uniform sampler2D branches;\n'+s.fragmentShader
   at(s,'vertexShader','#include <begin_vertex>','graft=position; season=sprig;')
   block(s,'map_fragment',`
    vec4 texel=texture2D(branches,vMapUv);
    texel.rgb/=max(.017,texel.a);
    float tilt=sin(dot(graft,vec3(13.9,17.8,11.6)))*.12;
    float weight=market+market*(1.-market)*(season+tilt);
    diffuseColor=mix(diffuseColor,texel,weight);
   `)
   if(depth)return
   block(s,'color_fragment',`
    float twig=step(.5,vMapUv.x)+2.*(1.-step(.5,vMapUv.y));
    vec3 leafPigment=diffuseColor.rgb;
    float lightWell=smoothstep(2.1,5.83,graft.y);
    float exposure=.62+.47*lightWell+.163*sin(graft.z*3.+graft.x*2.+graft.y*4.2);
    float petal=texel.r;
    float tip=smoothstep(.71,1.,petal);
    float value=dot(vColor.rgb,vec3(.21,.72,.07));
    if(twig<.5){
     leafPigment*=vec3(.96,1.12,.94)*1.27;
     leafPigment+=vec3(.066,.066,.018)*tip;
    }else if(twig<1.5){
     float gold=smoothstep(.21,.338,vColor.g);
     vec3 ember=vec3(1.281,.498,.743)+vec3(.11,.81,.254)*gold;
     leafPigment*=ember;
     leafPigment+=tip*mix(vec3(.063,.019,.004),vec3(.19,.126,.022),gold);
     leafPigment+=vec3(.04,.002,.006);
    }else{
     vec3 base=vec3(.923,.97,.472)*.89;
     leafPigment=leafPigment*base;
     leafPigment+=vec3(.135,.145,.012)*tip*(.17+.83*lightWell);
     leafPigment*=1.+.12*(twig<2.5?1.:.03);
    }
    diffuseColor.rgb=mix(diffuseColor.rgb,leafPigment*exposure,weight);
   `)
  })
 }
 const trunks=tree.parent.getObjectByName('소나무와 단풍, 버드나무')
 bark(trunks.material,atlas,brush)
 return outerBranches(trunks,atlas,brush)
}

// The closest long sprays get a ridge down every real curved blade. These
// use the original wind phase, so the root of each frond stays on its bough.
export function weep(tree,{seeded,power,paint,at}){
 const q=tree.geometry.attributes,uv=q.uv,p=q.position
 const twigs=[],rand=seeded(865),range=(a,b)=>a+(b-a)*rand()
 const V=T.Vector3,black=new T.Color(0x2b4317),gold=new T.Color(0xffec88)
 for(const side of [-1,1]){
  const coords=[],rgb=[],indices=[],yielding=[],join=[]
  let root
  function vertex(r,col,lit,w){
   const i=coords.length/3
   coords.push(...r.toArray())
   join.push(...root.toArray())
   yielding.push(w)
   rgb.push(col.r*lit,col.g*lit,col.b*lit)
   return i
  }
  // Only the two bridge-side willows. Actual anchors come from the existing
  // tree mesh rather than a camera projection.
  for(let j=0;j<p.count;j+=4){
   if(uv.getX(j)>=.5||uv.getY(j)>.5)continue
   root=new V().fromBufferAttribute(p,j).lerp(new V().fromBufferAttribute(p,j+3),.5)
   if(Math.sign(root.x)!==side||Math.abs(root.x)>9.25||root.z<-.31||root.z>12)continue
   const height=Math.abs(p.getY(j)-p.getY(j+1))
   const w=Math.hypot(p.getX(j+3)-p.getX(j),p.getZ(j+3)-p.getZ(j))
   const branches=w>.733?2:1
   for(let n=0;n<branches;n++){
    const theta=n?range(-1.1,1.4):range(-1.3,2.9)
    const dim=range(.735,.956)*height
    const out=new V(-side*cos(theta),0,sin(theta))
    const lat=new V(out.z,0,-out.x)
    const a=range(.17,.66)
    const phase=rand()*4,arch=range(.036,.19)
    const g0=new T.Color().setRGB(q.color.getX(j),q.color.getY(j),q.color.getZ(j)).lerp(black,.21)
    const yLight=range(.58,1.42)
    const taper=range(.03,.081)
    const count=round(dim*2.91+2)
    function point(t){
     const x=root.clone().addScaledVector(out,sin(t*1.67)*a*w+.16*w*t)
     x.addScaledVector(lat,cos(phase+t*3.41)*.118*w*t)
     x.y+=arch*sin(PI*t)-t*dim
     return x
    }
    let previous
    for(let i=0;i<=count;i++){
     const t=i/count,pos=point(t)
     const index=vertex(pos.clone().addScaledVector(lat,-.006),g0,.69,t)
     vertex(pos.clone().addScaledVector(lat,.006),g0,.25,t)
     if(i)indices.push(previous,previous+1,index,index,previous+1,index+1)
     previous=index
     for(let f of [-1,1]){
      if(i===count&&f===1)continue
      const start=Math.max(0,t+(f===1?.32/count:0))
      const anchor=point(start)
      const col=g0.clone().multiplyScalar(.86-.34*start).lerp(gold,range(.012,.104)*yLight)
      const spread=(1.06-t*.4)*range(.064,.163),crest=out.clone().multiplyScalar(range(-.12,.25)).addScaledVector(lat,spread*f)
      const curl=range(.7,1.19)
      const away=range(-.13,.08)
      const width=range(.022,.041),length=(.194+dim*range(.121,.217))*(1.14-.51*t)
      const light=range(.72,1.67)*yLight
      const h=yielding.length
      vertex(anchor,col,.23,t*1.48)
      for(let m=0;m<3;m++){
       const d=[.27,.58,.84][m],bend=anchor.clone().addScaledVector(crest,Math.sin(2.35*d)*curl)
       bend.y+=taper*sin(d*3.02)-length*d*(.38+.62*d)
       const rw=width*[.73,1,.54][m]
       bend.addScaledVector(out,d*away)
       const ref=light*[.92,1.23,.81][m]
       vertex(bend.clone().addScaledVector(out,rw),col,ref*1.06,d*.21+t*1.48)
       vertex(bend.clone().addScaledVector(lat,rw*.32*f).add(new V(0,rw*.76,0)),col,ref*1.4,d*.21+t*1.48)
       vertex(bend.clone().addScaledVector(out,-rw),col,ref*.48,d*.21+t*1.48)
      }
      const end=anchor.clone().addScaledVector(crest,.52*curl).addScaledVector(out,away)
      end.y-=length
      vertex(end,col,light*.6,.21+t*1.48)
      indices.push(h,h+1,h+2,h,h+2,h+3,h+7,h+8,h+10,h+8,h+9,h+10)
      for(let m of [1,2,4,5]){
       const i=h+m
       indices.push(i,i+1,i+3,i+3,i+1,i+4)
      }
     }
    }
   }
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(coords,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  geo.setAttribute('yielding',new T.Float32BufferAttribute(yielding,1))
  geo.setAttribute('shoot',new T.Float32BufferAttribute(join,3))
  geo.setIndex(indices);geo.computeBoundingSphere()
  geo.boundingSphere.radius+=.29
  const mat=new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true})
  const wind=tree.parent.getObjectByName('혜정교 물결').material.uniforms.clock
  paint(mat,'filaments',s=>{
   Object.assign(s.uniforms,{windTime:wind,market:power})
   s.vertexShader='attribute vec3 shoot;attribute float yielding;uniform float windTime,market;\n'+s.vertexShader
   at(s,'vertexShader','#include <begin_vertex>',`
    float f=dot(position.xz,vec2(1.32,.64))+position.y*.49;
    float gust=sin(windTime*1.23+f)+.36*sin(3.2*windTime+f*1.74);
    transformed.xz+=vec2(gust*.088,.059*cos(f+windTime*1.37))*yielding;
    transformed.y+=.016*yielding*cos(windTime*2.458+f);
    transformed=mix(shoot,transformed,market);
   `)
  })
  const willow=new T.Mesh(geo,mat)
  willow.name='다리 곁의 버들가지 '+(side>0?'동':'서')
  tree.parent.add(willow);twigs.push(willow)
 }
 return twigs
}

