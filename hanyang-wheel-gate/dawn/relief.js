import * as T from '../lib/three.module.js'
import {rng,TAU,sat,ease} from './atelier.js'
import {grid,padFor} from './traces.js'
import {cutFace,coverageOf} from './proof.js'

const {sin,cos,sqrt,hypot,floor,max,min,pow}=Math
export const edge=.647,paper=edge*1.072
const inkSize=512
function* surface(face){
 const n=face.width
 const base=face.getContext('2d').getImageData(0,0,n,n).data
 const rnd=rng(41369)
 const values=new Uint8ClampedArray(n*n*4)
 const normal=new Uint8ClampedArray(n*n*4)
 const shades=new Float32Array(n)
 for(let i=0;i<n;i++)shades[i]=rnd()-.5
 let p=0
 // The two surfaces share the ink mask, but the board has brown growth
 // rings and shallow tool marks. Hanji shows a much finer fibre instead.
 for(let j=0;j<n;j++){
  if(!(j%24))yield
  const row=shades[j]
  for(let i=0;i<n;i++,p+=4){
   const band=j+sin(i*.022+sin(.017*j))*1.9+sin(j*.041-i*.007)*3.85
   const knot=hypot((i-n*.746)*.57,(j-n*.113)*1.7)
   const along=band-12*pow(sat(1-knot/72),3)+3*sin((i+j)*.018)
   const streak=shades[floor(along+2*n)%n]
   const grain=.18*sin(.576*along)+.29*sin(.221*along)+.19*sin(2.316*along)+.55*streak
   const ring=pow(sat(1-knot/35),2)*cos(knot*1.05)
   const cut=sin(.189*i+2.16*sin(j*.067+i*.027))*.54+.42*row
   const h=255-base[p]
   values[p]=h
   values[p+1]=135+62*grain+33*ring+25*cut+28*(rnd()-.5)
   values[p+2]=142+60*row+103*(rnd()-.5)+33*shades[i]
   values[p+3]=255
  }
 }
 function at(i,j){
  const k=4*(n*max(0,min(n-1,j))+max(0,min(n-1,i)))
  return (values[k]+values[k+1]*.224)/255
 }
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){
  if(!i&&!(j%64))yield
  const a=at(i-1,j)-at(i+1,j)+.27*(at(i-2,j)-at(i+2,j))
  const b=at(i,j+1)-at(i,j-1)+.27*(at(i,j+2)-at(i,j-2))
  const c=.822,s=127.5/hypot(a,b,c)
  const k=4*(n*j+i)
  normal[k]=127.5+a*s;normal[k+1]=127.5+b*s;normal[k+2]=127.5+c*s;normal[k+3]=255
 }
 function tex(d){
  const t=new T.DataTexture(new Uint8Array(d.buffer),n,n)
  t.flipY=true;t.generateMipmaps=true;t.anisotropy=4
  t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.needsUpdate=true
  return t
 }
 return {map:tex(values),normal:tex(normal),at}
}
const paint=`
 vec2 pos=vMapUv;
 vec4 dab=texture2D(workGrid,vec2(pos.x,1.-pos.y));
 vec3 relief=texture2D(map,pos).rgb;
 float total=dot(dab.rgb,vec3(1.));
 vec3 dye=(vec3(.016,.008,.021)*dab.r+vec3(.008,.073,.182)*dab.g+vec3(.579,.028,.016)*dab.b)/max(.0001,total);
 float weight=clamp(total,0.,1.);
 float kappa=weight*relief.r;
`
const jade=`
 vec3 highWood=vec3(.841,.436,.158)*(.68+.57*relief.g);
 vec3 well=vec3(.382,.112,.029)*(.49+.894*relief.g);
 vec3 stain=mix(well,highWood,relief.r);
 diffuseColor.rgb=mix(stain,dye*mix(.76,1.38,relief.g),kappa);
`
const hanji=`
 vec3 fibre=vec3(.978,.836,.62)*(.877+.202*relief.b);
 // Front of this mesh is the dry back of the sheet. At first the dark
 // plate shows through it faintly. A rubbed patch slowly darkens.
 float show=gl_FrontFacing?mix(.115,.621,dab.a):dab.a;
 vec3 printing=gl_FrontFacing?mix(dye,vec3(.151,.077,.07),.12):dye;
 float contact=gl_FrontFacing?(.044+.146*dab.a):0.;
 float rim=smoothstep(.39,.53,max(abs(pos.x-.5),abs(pos.y-.5)));
 diffuseColor.rgb=mix(fibre*(.99+.063*rim+contact),printing*(.897+.176*relief.b),show*kappa);
`
function finish(plate,block){
 const surface=new T.MeshStandardMaterial({
  map:plate.map,normalMap:block?plate.normal:null,side:block?T.FrontSide:T.DoubleSide,roughness:block?.848:.946
 })
 surface.name=block?'도드라진 판면':'스며드는 한지'
 surface.customProgramCacheKey=()=>block?'print.relief.3':'print.page.3'
 surface.onBeforeCompile=s=>{
  s.uniforms.workGrid=plate.grid
  s.fragmentShader='uniform sampler2D workGrid;\n'+s.fragmentShader
   .replace('#include <map_fragment>',paint+(block?jade:hanji))
  if(block)s.fragmentShader=s.fragmentShader
   .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.394,kappa);')
 }
 return surface
}
function relief(map,n){
 const d=map.at
 const out=new T.PlaneGeometry(.691,.691,n,n)
 const p=out.attributes.position,uv=out.attributes.uv
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i)
  const u=x/edge+.5,v=.5-y/edge
  const h=d(floor(u*inkSize),floor(v*inkSize))
  p.setXYZ(i,x,.0007+.00247*h,-y)
  uv.setXY(i,u,1-v)
 }
 out.computeVertexNormals()
 out.computeBoundingSphere()
 return out
}
export function* carving(scene,kind,lod=1){
 const face=cutFace(kind,inkSize)
 const pad=padFor(coverageOf(face)),plate=yield* surface(face)
 yield
 const t=new T.DataTexture(pad.data,grid,grid)
 t.minFilter=T.LinearFilter;t.magFilter=T.LinearFilter;t.needsUpdate=true
 plate.grid={value:t}
 const base=new T.Mesh(relief(plate,lod?196:114),finish(plate,true))
 base.receiveShadow=true;base.name='反 · 글씨와 그림을 거꾸로 새긴 목판'
 const print=new T.Mesh(turningLeaf(),finish(plate,false))
 print.name='正 · 찍은 한지';print.castShadow=true;print.receiveShadow=true
 print.frustumCulled=false
 print.visible=false
 scene.add(base,print)
 let old=''
 function turn(cover,rotate,flutter,corner){
  const current=[cover,rotate,flutter,corner].join(',')
  if(old===current)return
  old=current
  print.visible=cover>0
  // Flip the receiver normal only once. A settled sheet must not shadow itself.
  print.castShadow=cover<.998||rotate>.001&&rotate<.999||corner>.01
  if(print.visible)lay(print.geometry,cover,rotate,flutter,corner)
 }
 function update(){t.needsUpdate=true}
 function free(){
  scene.remove(base,print)
  base.geometry.dispose();base.material.dispose()
  print.geometry.dispose();print.material.dispose()
  plate.map.dispose();plate.normal.dispose();t.dispose()
 }
 return {kind,pad,base,print,turn,update,free,discardSurface(){t.dispose()}}
}
const strips=74,rows=30
function turningLeaf(){
 const g=new T.PlaneGeometry(paper,paper,strips,rows)
 const uv=g.attributes.uv,range=paper/edge
 for(let i=0;i<uv.count;i++)uv.setXY(i,.5+(uv.getX(i)-.5)*range,.5+(uv.getY(i)-.5)*range)
 return g
}
// Roll from one side, integrating unit tangents. The horizontal strips
// retain their arc length while lifting and flipping, unlike scaling a
// flat page through a width of zero. The last movement settles the curl.
const X=new Float64Array(strips+1),Y=new Float64Array(strips+1)
export function lay(g,cover,rotate,flutter,corner){
 const p=g.attributes.position
 const r=rotate,c=1-cover,ds=paper/strips
 const slip=ease(.17,1,c),pop=sin(r*Math.PI)
 for(let j=0;j<=rows;j++){
  const v=j/rows,t=v-.5
  let x=0,y=0,low=0
  X[0]=0;Y[0]=0
  for(let i=1;i<=strips;i++){
   const u=(i-.5)/strips
   const theta=Math.PI*ease(.0,1,r+(u-.5)*pow(pop,.65)*1.992+pop*t*.107)
    +(1-slip)*ease(.22,1,c*1.48+.53*(1-u))*c*.617
    +corner*ease(.77,1,u)*ease(.27,.975,v)*1.143
    +(.71-u)*.24*flutter+.052*pow(2*u-1,7)*(1.-pop)
   x+=ds*cos(theta);y+=ds*sin(theta)
   X[i]=x;Y[i]=y;low=min(low,y)
  }
  const left=-.5*x+.06*pop+.788*slip
  const offset=.0065-low+.089*slip+.014*flutter+.008*pop
  for(let i=0;i<=strips;i++){
   const u=i/strips
   const lift=.0035*pow(t*2,10)
   const ripple=sin(6*v+12*u)*.002*flutter
   p.setXYZ(j*(strips+1)+i,left+X[i],offset+Y[i]+lift+ripple,t*paper-.022*slip+.027*pop+.027*flutter)
  }
 }
 p.needsUpdate=true
 g.computeVertexNormals()
}
