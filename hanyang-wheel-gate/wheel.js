// A profile is sampled up the pot, not around it. Each full turn joins at
// the back. This keeps a stamp attached to the clay as the turntable moves.
export const forms=[
 {name:'통통하게',height:55,r:[132,188,241,273,287,277,243,196,153,144,153]},
 {name:'길쭉하게',height:66,r:[114,158,192,205,202,178,135,96,86,88,105]},
 {name:'넓게',height:35,r:[138,186,235,267,287,303,313,318,319,316,320]}
]
const {PI,sin,cos,min,max}=Math
export const bound=(x,a,b)=>min(b,max(a,x)),wrap=x=>x-Math.floor(x)
export function pieceOf(p){
 const valid=(a,x,y)=>Number.isInteger(a)&&a>=x&&a<=y
 if(!p||!valid(p.form,0,2)||!Array.isArray(p.r)||p.r.length!==11||!p.r.every(n=>valid(n,81,322)))return
 if(!Array.isArray(p.marks)||!p.marks.length||p.marks.length>64)return
 if(!p.marks.every(m=>Array.isArray(m)&&m.length===3&&valid(m[0],0,1023)&&valid(m[1],60,453)&&valid(m[2],0,2)))return
 if(p.r.some((v,i)=>i>0&&Math.abs(p.r[i-1]-v)>87))return
 return {form:p.form,r:p.r.slice(),marks:p.marks.map(m=>m.slice())}
}
export function preset(i){return {form:i,r:forms[i].r.slice(),marks:[]}}
export function widen(start,v,delta){
 const at=bound(v,0,1)*10
 const r=start.map((x,i)=>Math.round(bound(x+delta*Math.exp(-.133*(at-i)**2)*(i===0?.36:1),81,322)))
 // A continuous shoulder also keeps the inside wall joined after a hard pull.
 for(let i=1;i<r.length;i++)r[i]=bound(r[i],r[i-1]-87,r[i-1]+87)
 return r
}
export function radiusAt(widths,v){
 const j=bound(v,0,1)*10,b=min(9,j|0),a=j-b
 const w=widths,i=w[max(0,b-1)],k=w[b],m=w[b+1],n=w[min(10,b+2)]
 return .001*bound(k+.5*a*((m-i)+a*((2*i-5*k+4*m-n)+a*(3*k-3*m+n-i))),80,324)
}
export const heightOf=p=>forms[p.form].height*.01
export function makeBody(T,material,inner){
 const sides=96,steps=64,group=new T.Group()
 function lathe(outer){
  const rings=outer?steps+1:steps+12,col=sides+1
  const geo=new T.BufferGeometry()
  const pts=new T.BufferAttribute(new Float32Array(rings*col*3),3)
  const uv=new T.BufferAttribute(new Float32Array(rings*col*2),2),indices=[]
  const colors=new T.BufferAttribute(new Float32Array(rings*col*3),3)
  if(!outer)geo.setAttribute('color',colors)
  const turns=Array.from({length:col},(_,j)=>{
   const a=2*PI*(j/sides-.5)
   return [sin(a),cos(a)]
  })
  for(let i=0;i<rings;i++)for(let j=0;j<col;j++){
   const k=i*col+j
   uv.setXY(k,j/sides,i/(rings-1))
   if(!outer){
    const shade=i<5?1.23:.065+.94*Math.exp(-(i-5)*.225)
    colors.setXYZ(k,shade,shade,shade)
   }
   if(i<rings-1&&j<sides)indices.push(k,k+1,k+col,k+col,k+1,k+col+1)
  }
  geo.setAttribute('position',pts);geo.setAttribute('uv',uv);geo.setIndex(indices)
  const mesh=new T.Mesh(geo,outer?material:inner);mesh.castShadow=mesh.receiveShadow=true
  group.add(mesh)
  function build(p){
   const h=heightOf(p),rim=radiusAt(p.r,1)
   for(let i=0;i<rings;i++){
    let r,y
    if(outer){
     const v=i/steps
     r=radiusAt(p.r,v);y=h*v
    }else if(i<=10){
     const a=PI*i/10
     r=rim-.014*(1-cos(a));y=h+.012*sin(a)
    }else if(i===rings-1){
     r=.0005;y=.035
    }else{
     const v=1-(i-10)/steps
     y=.035+v*(h-.035);r=radiusAt(p.r,y/h)-.028
    }
    for(let j=0;j<col;j++)pts.setXYZ(i*col+j,turns[j][0]*r,y,turns[j][1]*r)
   }
   pts.needsUpdate=true;geo.computeVertexNormals()
   const normals=geo.getAttribute('normal'),n=new T.Vector3(),b=new T.Vector3()
   for(let i=0;i<rings;i++){
    const a=i*col,z=a+sides
    n.fromBufferAttribute(normals,a).add(b.fromBufferAttribute(normals,z)).normalize()
    normals.setXYZ(a,n.x,n.y,n.z);normals.setXYZ(z,n.x,n.y,n.z)
   }
   normals.needsUpdate=true;geo.computeBoundingSphere()
  }
  return {mesh,build}
 }
 const out=lathe(true),inside=lathe(false)
 return {group,surface:out.mesh,reshape(p){out.build(p);inside.build(p)}}
}
// These simple raised seals are original drawings inspired by the shapes of
// impressed flowers and butterflies. The clay texture is generated locally.
export function flower(c,kind,color,outline){
 c.save();c.fillStyle=color;c.strokeStyle=outline;c.lineWidth=1.3
 function petal(x,y,a,b,z=0){
  c.beginPath();c.ellipse(x,y,a,b,z,0,PI*2);c.fill();c.stroke()
 }
 if(kind===0){
  for(let i=0;i<12;i++){petal(0,-21,4.55,10.5);c.rotate(PI/6)}
  for(let i=0;i<8;i++){petal(0,-9,2.6,4.6);c.rotate(PI/4)}
  petal(0,0,4.4,4.4)
 }else if(kind===1){
  for(let s=0;s<2;s++){
   c.scale(-1,1);petal(16,-10,17,10,-.66);petal(13,11,12,9,.85)
   c.beginPath();c.moveTo(0,-9);c.quadraticCurveTo(1,-22,12,-27);c.stroke()
   petal(12,-27,2.3,2.3)
   c.save();c.fillStyle=outline;petal(19,-12,6.5,3,-.66);petal(13,12,4,3,.85);c.restore()
  }
  petal(0,1,3.7,19);petal(0,-18,3.7,3.7)
 }else{
  for(let i=0;i<3;i++){petal(0,-11.5,8.5,8.5);c.rotate(2*PI/3)}
 }
 c.restore()
}
export const sealNames=['국화','나비','물방울']
function layer(){
 const cv=document.createElement('canvas');cv.width=1024;cv.height=512
 return cv.getContext('2d')
}
// A finished, non-editable exhibit can reuse the unmarked base baked by
// this very function. The potter's wheel below always uses the full recipe.
export function ceramic(T,glazedBase=null){
 const color=layer(),height=layer(),clay=layer(),fired=layer(),incised=layer(),slip=layer(),powder=layer()
 let seed=1407
 function random(){seed=(seed*1664525+1013904223)>>>0;return seed/4294967296}
 const map=c=>{
  const t=new T.CanvasTexture(c.canvas);t.wrapS=T.RepeatWrapping;t.anisotropy=4;return t
 }
 const paint=map(color),bump=map(height);paint.colorSpace=T.SRGBColorSpace
 const glaze=new T.MeshPhysicalMaterial({map:paint,bumpMap:bump,bumpScale:.003,roughness:.78})
 const inner=new T.MeshStandardMaterial({color:0xb87047,roughness:.83,vertexColors:true})
 const gloss={value:0},coating={value:0},warm={value:0}
 glaze.clearcoat=.14
 glaze.onBeforeCompile=shader=>{
  shader.uniforms.smoothGlaze=gloss;shader.uniforms.clayWhite=coating;shader.uniforms.hotGlow=warm
  shader.fragmentShader='uniform float smoothGlaze,clayWhite,hotGlow;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',` 
   // Soft studio exposure and a distorted hanok window in the glaze.
   vec3 d=normalize(vViewPosition);
   float border=pow(1.-max(0.,dot(normal,d)),2.8);
   float bounce=.66+.34*smoothstep(.0,.18,vMapUv.y);
   float key=clamp(.74-.36*normal.x+.19*normal.y,.28,1.18);
   vec3 rayWindow=reflect(-d,normal);
   vec2 glass=rayWindow.xy;
   float shape=1.-smoothstep(.37,.82,length((glass-vec2(-.57,.32))*vec2(2.4,1.22)));
   float sky=1.-smoothstep(.23,.66,length((glass-vec2(.83,.19))*vec2(3.5,1.34)));
   vec2 lattice=abs(fract(glass*vec2(9.7,5.6))-.5);
   float openSky=1.-.43*smoothstep(.27,.48,max(lattice.x,lattice.y));
   float shine=(shape*openSky*.22+.12*sky)*smoothstep(-.36,.15,rayWindow.z);
   outgoingLight*=key*bounce;
   outgoingLight+=vec3(.87,.96,1.)*(.023+.94*smoothGlaze)*(shine+.07*border);
   outgoingLight+=vec3(.94,.77,.54)*(.053*border+.038*shape);
   outgoingLight=mix(outgoingLight,outgoingLight*.51+vec3(.28,.365,.29),clayWhite);
   outgoingLight+=hotGlow*vec3(1.,.24,.02)*(.98*border+.27*pow(1.-vMapUv.y,4.));
   #include <opaque_fragment>`)
 }
 // Unbroken ridges from the potter's fingers. Very small variations in iron
 // colour survive the glaze. A low-frequency periodic wash breaks up the grain.
 if(glazedBase?.length===2&&glazedBase.every(img=>img?.naturalWidth===1024&&img.naturalHeight===512)){
  fired.drawImage(glazedBase[0],0,0)
  incised.drawImage(glazedBase[1],0,0)
 }else for(const [ctx,r,g,b] of [[clay,186,98,57],[fired,91,138,136],[powder,250,233,198],[incised,203,203,203]]){
  const buf=ctx.createImageData(1024,512),rgba=buf.data
  for(let y=0,k=0;y<512;y++){
   const a=sin(y*.17)+sin(y*.84),m=random()*4
   for(let x=0;x<1024;x++,k+=4){
    const v=(random()-.5)*14+m+2*a+cos(y*.13+sin(x*PI/256))*(ctx===incised?11:3)+
     (ctx===fired?sin(x*PI/128+y*.017)*4+cos(x*PI/64-y*.03)*3:0)-
     (random()<.003?random()*58:0)
    rgba[k]=r+v;rgba[k+1]=g+v;rgba[k+2]=b+v;rgba[k+3]=255
   }
  }
  ctx.putImageData(buf,0,0)
 }
 function dab(c,p,white,bm=false){
  c.save()
  const h=heightOf(p)
  if(p.marks.length){
   c.strokeStyle=bm?'#989898':white?'#f1e5c9':'#804125'
   c.lineWidth=3
   for(const y of [32,44,466,478]){
    c.beginPath();c.moveTo(0,y);c.lineTo(1024,y);c.stroke()
   }
  }
  for(const [x,y,k] of p.marks){
   const v=1-y/512,r=radiusAt(p.r,v)
   const w=bound((k===2?.083:.125)/(2*PI*r)*1024,57,158)
   const hh=bound((k===2?.083:.125)/h*512,65,118)
   for(const dx of [0,...(x<93?[1024]:x>931?[-1024]:[])]){
    c.save();c.translate(x+dx,y);c.scale(w/64,hh/64)
    if(bm)flower(c,k,white?'#9d9d9d':'#5b5b5b','#555')
    else if(white)flower(c,k,'#fff5d7','#515f55')
    else{flower(c,k,'#dfa076','#d69b68');c.translate(0,-2.3);flower(c,k,'#723b29','#61341e')}
    c.restore()
   }
  }
  c.restore()
 }
 function draw(p,mode){
  const white=mode!=='earth',done=mode==='glaze'
  color.drawImage((done?fired:clay).canvas,0,0)
  if(p.marks.length)dab(color,p,white)
  if(mode==='cream')color.drawImage(slip.canvas,0,0)
  height.drawImage(incised.canvas,0,0);dab(height,p,white,true)
  glaze.roughness=done?.28:.76;glaze.clearcoat=done?.46:.09;glaze.clearcoatRoughness=.32
  gloss.value=done?1:0
  glaze.bumpScale=done?.0013:.0028
  inner.color.setHex(done?0x78a7a0:0xb36b48);inner.roughness=done?.37:.78
  paint.needsUpdate=bump.needsUpdate=true
 }
 function coat(){
  slip.globalCompositeOperation='source-over';slip.drawImage(powder.canvas,0,0)
  for(let i=0;i<42;i++){
   slip.strokeStyle=i%2?'#ffffff36':'#d1aa8e26';slip.lineWidth=2+random()*14
   slip.beginPath();slip.moveTo(-18,i*13);slip.bezierCurveTo(322,i*13+51,611,i*13-42,1060,i*13);slip.stroke()
  }
 }
 function rub(x,y,r=1){
  slip.globalCompositeOperation='destination-out'
  for(const dx of [0,1024,-1024]){
   slip.save();slip.translate(x+dx,y);slip.scale(.58*r,1.18*r)
   const grad=slip.createRadialGradient(0,0,13,0,0,82)
   grad.addColorStop(0,'#000');grad.addColorStop(.78,'#000');grad.addColorStop(1,'#0000')
   slip.fillStyle=grad;slip.fillRect(-82,-82,164,164);slip.restore()
  }
 }
 function clear(){slip.clearRect(0,0,1024,512)}
 return {glaze,inner,draw,coat,rub,clear,coating,warm}
}
