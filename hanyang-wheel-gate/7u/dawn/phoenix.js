// Original brushwork for this imaginary gate. The subject was inspired by
// the story of the phoenix on the rebuilt Hyehwamun, not a traced mural.
import * as T from '../lib/three.module.js'
import {Kit,TAU,rng} from './atelier.js'
const {PI,sin,cos}=Math
const ink='#361e27',gold='#ffd882',white='#fff1be',green='#12615b'
const fire=['#963332','#f45932','#ffba36','#f8ed97','#793941','#00a989']
const rain=['#1d365d','#2b9dad','#69e0bd','#faeaa5','#215561','#b94434']

export {brushes,lotus,cloud,phoenix,fire,rain}
function brushes(g){
 g.lineJoin='round';g.lineCap='round'
 const pen=(d,fill=null,line=ink,w=4)=>{
  const p=typeof d==='string'?new Path2D(d):d
  if(fill){g.fillStyle=fill;g.fill(p)}
  if(line){g.strokeStyle=line;g.lineWidth=w;g.stroke(p)}
  return p
 }
 const arc=(x,y,w,h,fill,line=ink,r=2,a=0)=>{
  const p=new Path2D()
  p.ellipse(x,y,w,h,a,0,TAU)
  return pen(p,fill,line,r)
 }
 const dot=(x,y,r,c,line=null,s)=>arc(x,y,r,r,c,line,s)
 const line=(d,c=ink,w=4)=>pen(d,null,c,w)
 const shift=(x,y,turn,size,draw)=>{
  g.save();g.translate(x,y);g.rotate(turn);g.scale(size,size);draw();g.restore()
 }
 const shade=(a,b,c,d,...colors)=>{
  const grad=g.createLinearGradient(a,b,c,d)
  colors.forEach((c,i)=>grad.addColorStop(i/(colors.length-1),c))
  return grad
 }
 return {g,pen,arc,dot,line,shift,shade}
}
function lotus(b,x,y,r,turn=0,P=fire){
 const {pen,dot,shift}=b
 shift(x,y,turn,r/44,()=>{
  for(let i=0;i<8;i++)shift(0,0,i*TAU/8,1,()=>{
   pen('M0 1 Q-21 -22 -12 -31 Q-8 -37 0 -43 Q8 -37 12 -31 Q21 -22 0 1Z',P[1],P[3],1.95)
   pen('M0 -4 Q-12 -21 0 -34 Q12 -21 0 -4Z',P[2],P[0],1.4)
  })
  dot(0,0,17.5,P[4],gold,2.3)
  for(let i=0;i<8;i++)dot(11*cos(i*PI/4),11*sin(i*PI/4),2.3,P[3])
  dot(0,0,6.6,P[2],P[0],1.9)
 })
}
function cloud(b,x,y,r,a,flip,P=rain){
 const {pen,line,shift}=b
 shift(x,y,a,r,()=>{
  const d='M-70 16C-26 14 -65 -12 -26 -11 Q-7 -58 21 -24C47 -39 63 -15 46 -2Q30 10 17 -2C18 19 -2 24 -21 17Q-42 25 -70 16Z'
  pen(d,P[0],P[2],4.6)
  pen('M-56 14 Q-36 11 -37 7C-37 -9 -18 -8 -9 4Q-14 -16 2 -18Q11 -19 13 -14Q27 -29 40 -22Q52 -14 39 -5Q26 1 21 -8Q13 -11 10 3Q3 17 -15 12Z',P[1],gold,2.3)
  line('M-34 8Q-17 -6 -17 8Q-5 18 2 9Q9 0 1 -2M30 -12Q40 -20 40 -11',P[3],3.1)
  line(flip?'M-49 21C-119 45 -131 -6 -94 -16Q-82 -23 -79 -12':'M-48 23C-155 54 -119 9 -105 18',P[2],3.6)
 })
}
// A curved quill with its own highlight, dark edge and curved eye.
function plume(b,x,y,theta,length,width,bow,P,gem){
 const {g,pen,line,shift,arc}=b
 shift(x,y,theta,1,()=>{
  const u=length,d=bow,h=width
  const silhouette='M0 0 C'+(u*.31)+' '+(-h+d*.51)+' '+(u*.81)+' '+(d-h)+' '+u+' '+(d*.846)+
   ' C'+(u*.74)+' '+(d+h)+' '+(u*.25)+' '+(h+d*.46)+' 0 0Z'
  pen(silhouette,P[0],ink,4.3)
  const shape=pen(silhouette,null,gold,1.81)
  g.save();g.clip(shape)
  const shaft='M8 0 Q'+(u*.41)+' '+(d*.78)+' '+(u*.94)+' '+(.886*d)
  line(shaft,P[1],Math.max(4,.788*h))
  line(shaft,P[2],3.16)
  if(gem){
   const t=(d*.41)/length
   arc(.773*u,d*.84,h*.94,h*.479,P[1],gold,2,t)
   arc(.755*u,d*.84,h*.67,h*.3,P[4],ink,1.7,t)
   arc(.8*u,d*.85,h*.281,h*.191,P[3],null,0,t)
  }
  g.restore()
  pen(silhouette,null,gold,2.07)
 })
}
// The birds face one another. Their wings, colour order, footfalls and
// tail scrolls differ while the weight and rhythm remain balanced.
function phoenix(b,P,high=false){
 const {g,pen,dot,arc,line,shade,shift}=b
 const A=high?rain:fire,B=high?fire:rain
 // Five long feathers curl down and back up towards the sun.
 for(const [i,d] of [
  'M251 492C53 486 60 821 257 777S411 583 303 628S284 739 318 681',
  'M229 453C48 527 106 717 199 709C261 699 236 636 213 653',
  'M229 519C112 596 242 916 458 815C521 779 457 686 406 752',
  'M234 527C299 568 292 804 111 815',
  'M237 491C248 570 399 481 401 607S231 700 274 799C293 861 369 862 417 832'
 ].entries()){
  const Q=i%2?A:B
  line(d,ink,41-i*3.1);line(d,gold,34-i*3.1)
  line(d,Q[0],28-i*3.1);line(d,Q[1],19-i*2.5);line(d,Q[2],5)
 }
 for(const [x,y,a,r] of [[322,664,-.98,1],[119,812,2.71,1.2],[416,743,-.23,.93],[417,832,-.49,.9],[203,658,1.72,.88]]){
  plume(b,x,y,a,67*r,27*r,9,P,true)
 }
 // Legs bend in two directions with an unfurled foot at the end.
 for(const [x,y,a] of [[291,485,.9],[270,491,1.26]])shift(x,y,a,.83,()=>{
  const support='M0 0L69 -28 123 -5'
  line(support,ink,15);line(support,'#e39439',9);line(support,'#fff0a8',2.4)
  dot(69,-28,7,'#edb850',ink,2)
  for(let i=-1;i<=1;i++)shift(122,-6,i*.591,1,()=>{
   line('M0 0Q32 -13 43 8',ink,10);line('M0 0Q32 -13 43 8',gold,5.1)
  })
 })
 // Far wing. Stagger the flight feathers, then cover their roots.
 for(let i=8;i>=0;i--){
  const a=-2.17+.161*i
  plume(b,244+i*3.5,403+i*3.08,a,212+i*4,32,-26,i%2?B:P,false)
 }
 // Soft chest and S-shaped neck.
 const torso='M144 537C277 517 246 305 358 327Q386 332 375 372Q363 415 395 457C428 512 346 537 298 518Q216 511 144 537Z'
 pen(torso,shade(282,374,355,516,P[0],P[1],P[2]),ink,10)
 pen(torso,null,gold,4)
 pen('M356 361C370 381 341 406 372 448Q399 492 354 501Q312 516 277 479Q323 428 324 400Q333 358 356 361Z',shade(356,391,350,511,white,P[3],P[2]),P[0],4)
 // Curved overlapping feathers follow the chest.
 g.save();g.clip(new Path2D(torso))
 for(let j=0;j<4;j++)for(let i=0;i<3;i++){
  const x=321+19*i+(j%2)*8,y=418+j*19
  line('M'+x+' '+y+'q10 12 19 -2',P[1],3.6)
 }
 g.restore()
 // Front wing. Split feather tips and narrow highlights.
 for(let i=0;i<10;i++){
  const a=-2.188-.113*i
  const Q=[P,B,P,B,P,P,B,P,B,P][i]
  plume(b,282-.461*i,421+5.34*i,a,287-14*i,32+(.4*i),19-.6*i,Q,i<4)
 }
 pen('M149 339C237 367 303 348 332 408C368 483 231 520 146 467Q236 446 149 339Z',shade(228,355,287,468,P[1],P[2],P[0]),ink,8)
 pen('M149 339C237 367 303 348 332 408C368 483 231 520 146 467Q236 446 149 339Z',null,gold,3)
 for(let j=0;j<3;j++)for(let i=0;i<4-j;i++){
  const x=200+j*15+i*26,y=386+j*31+i*1.3
  shift(x,y,.156*i-.267*j,.79,()=>{
   pen('M0 0C-7 15 20 42 32 9Q25 -8 0 0Z',j===1?B[0]:P[0],gold,3)
   line('M8 7Q18 22 24 5',j===1?B[2]:P[2],4)
  })
 }
 // Crest and silk streamers behind the head.
 const mane='M354 356C280 329 346 289 307 256Q278 231 253 255Q231 279 252 291'
 line(mane,ink,11);line(mane,gold,6)
 for(const [x,y,a,r] of [[342,319,-1.982,79],[358,314,-1.47,109],[377,309,-1.112,79]]){
  plume(b,x,y,a,r,19,11,B,true)
 }
 // Beak and cheek.
 pen('M399 304Q462 281 466 323Q448 316 428 331L402 339Z','#f9bb43',ink,6)
 pen('M398 339Q416 328 451 322Q432 349 411 349Z','#e58031',ink,5)
 line('M426 311Q440 306 451 311',white,3.51)
 pen('M421 328Q425 288 386 283C329 280 339 318 322 333Q298 346 281 327Q301 374 348 357C367 374 413 353 421 328Z',
  shade(364,286,378,360,P[3],P[2],P[1]),ink,6)
 line('M355 308Q389 279 407 303',P[0],6)
 arc(391,319,18.7,14.6,white,P[0],3.9,-.42)
 dot(397,316,9.36,ink);dot(400,312,3.53,'#fff')
 arc(371,339,13.8,6.6,P[1],null,0,-.27)
 line('M346 336Q360 320 366 310',white,3.6)
 dot(438,314,3.4,ink)
 for(let i=0;i<4;i++)arc(336-i*9.8,370+i*10,5.4,10.9,P[2],P[0],2.1,.726)
}
function heavens(g,b){
 const {line,pen,arc,dot,shade,shift}=b
 const radial=g.createRadialGradient(514,419,19,514,426,686)
 radial.addColorStop(0,'#277b89');radial.addColorStop(.65,'#134f64');radial.addColorStop(1,'#102c42')
 g.fillStyle=radial;g.fillRect(0,0,1024,1024)
 // Embroidered border.
 for(const [inset,w,tone] of [[19,38,'#9a2b23'],[3,6,ink],[16,7,gold],[34,6,ink],[43,9,'#e4bc64'],[60,23,green],[75,5,white],[84,8,'#90322e']]){
  g.lineWidth=w;g.strokeStyle=tone;g.strokeRect(inset,inset,1024-2*inset,1024-2*inset)
 }
 for(let side=0;side<4;side++)shift(512,512,side*PI/2,1,()=>{
  for(let j=-8;j<=8;j++){
   const x=j*49
   shift(x,-451,.0,1,()=>{
    pen('M-18 0L0 -9L18 0 0 9Z',j%2===0?'#ed7a3e':'#5bc39f',gold,1.7)
    dot(0,0,4,white)
   })
  }
  lotus(b,-433,-433,51,.09,side%2?rain:fire)
 })
 for(let j=0;j<2;j++)for(let i=0;i<8;i++){
  const x=133+i*105
  shift(x,j?916:110,0,.77,()=>line('M-68 0 Q-25 -35 0 0 Q29 33 68 0 M-68 0 Q-25 35 0 0 Q29 -33 68 0','#f3b34b',2.8))
 }
 const rand=rng(72)
 for(let i=0;i<234;i++){
  const x=97+rand()*830,y=148+rand()*722
  dot(x,y,rand()*1.92+.891,rand()>.36?'#ffec96':'#72decf')
 }
 // A shared warm orb, concentric rays and curls of morning mist.
 for(let i=0;i<21;i++)shift(512,343,TAU*i/21,1,()=>{
  line('M0 76 Q9 106 0 142 M12 95L28 171','#c6984b78',3.7)
 })
 for(const [x,y,size,a,j] of [[193,169,1,.03,1],[813,184,1.13,-.14,1],[508,164,1.11,-.01,1],[502,546,.932,-.13,1],[470,666,1.1,.238,0],[593,867,.882,-.116,1],[373,868,.94,.21,1]]){
  cloud(b,x,y,size,a,j)
 }
 const flare=g.createRadialGradient(499,311,1,510,336,53)
 flare.addColorStop(0,'#ffffce');flare.addColorStop(.73,'#ffd576');flare.addColorStop(1,'#ed763e')
 dot(512,339,57,fire[0],gold,4.3)
 dot(512,339,48,flare,white,3.7)
 arc(493,322,14,6,'#fffbe5',null,1,-.7)
 for(const s of [-1,1]){
  const red=s<0
  shift(512,512,0,1,()=>{
   // Turn the right-side silhouette inward, slightly higher in flight.
   g.scale(red?1:-1,1);g.translate(-492,red?-492:-518)
   g.scale(.956,1)
   phoenix(b,red?fire:rain,!red)
  })
 }
 for(const [x,y,r,a] of [[183,351,22,.87],[827,324,21,-.98],[133,628,19,.35],[875,611,23,.66],[512,245,19,0],[507,442,21,-.89]]){
  shift(x,y,a,r/21,()=>pen('M0 -22Q3 -3 18 0Q3 3 0 22Q-3 3 -18 0Q-3 -3 0 -22Z',white,'#ebb446',2))
 }
}
export function paintVault(){
 const c=document.createElement('canvas')
 c.width=c.height=1024
 const g=c.getContext('2d')
 heavens(g,brushes(g))
 // Slight fibre and fine wear. The function is deterministic and runs once.
 const random=rng(4511)
 for(let j=0;j<21;j++){
  const y=25.6+51.2*j
  g.fillStyle='#281c1927';g.fillRect(18,y,988,1.8)
  g.fillStyle='#ffefa21b';g.fillRect(18,y+1.8,988,1.3)
 }
 for(let i=0;i<4405;i++){
  g.fillStyle=i%5?'#2c130d17':'#ffd78526'
  g.fillRect(random()*1024,random()*1024,1+random()*19,.4+random()*1.2)
 }
 const tex=new T.CanvasTexture(c)
 tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
 return tex
}
export function souvenir(canvas){
 const ctx=canvas.getContext('2d')
 const tex=paintVault()
 ctx.drawImage(tex.image,0,114,1024,457,0,0,canvas.width,canvas.height)
 tex.dispose()
}
export function ceiling(scene,wallZ){
 const r=1.772,fov=1.041,span=3.69
 const texture=paintVault()
 const material=new T.MeshBasicMaterial({map:texture,side:T.DoubleSide,color:0xe2e2d4})
 const geometry=new T.PlaneGeometry(1,1,52,1),v=geometry.attributes.position
 for(let j=0;j<v.count;j++){
  const a=v.getX(j)*2*fov
  v.setXYZ(j,r*sin(a),1.41+r*cos(a),span*v.getY(j))
 }
 geometry.computeVertexNormals()
 const arch=new T.Mesh(geometry,material)
 arch.name='홍예 안 · 한 쌍의 봉황'
 arch.position.z=wallZ
 scene.add(arch)
 const g=new Kit(1)
 for(const s of [-1,1]){
  for(let i=0;i<3;i++){
   const h=r-i*.016+.042
   g.patch(46,2,7,(u,v)=>{
    const a=(u-.5)*2*(fov+.011)
    return [h*sin(a),1.41+h*cos(a),s*(span*.5-.018-i*.021+v*.084),0x8e3d20]
   })
  }
  for(const off of [-.011,.013]){
   g.strand(Array.from({length:23},(_,n)=>{
    const a=fov*(2*n/22-1)
    return [(r-.008)*sin(a),1.41+(r-.008)*cos(a),s*(span/2+off)]
   }),.022,off<0?0xf6b963:0x872026,6,40,8)
  }
  const x=r*sin(fov)*s,y=1.41+r*cos(fov)
  g.strand([[x,y,-1.881],[x,y,0],[x,y,1.881]],.038,0xbc321f,8,4,7)
  g.strand([[x*.985,y-.015,-1.873],[x*.985,y-.015,0],[x*.985,y-.015,1.873]],.016,0xf3bf6a,6,4,8)
 }
 const frame=g.mesh(new T.MeshStandardMaterial({vertexColors:true,roughness:.571,side:T.DoubleSide}),'단청의 둘레',false)
 frame.position.z=wallZ
 scene.add(frame)
 const gleam={value:0},aura={value:new T.Vector2(-1,-1)},spark={value:0}
 material.onBeforeCompile=shader=>{
  shader.uniforms.visit=gleam;shader.uniforms.wing=aura;shader.uniforms.reward=spark
  shader.fragmentShader='uniform float visit,reward;uniform vec2 wing;\n'+shader.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
   vec2 brushUV=vMapUv-.5;
   float angle=length(brushUV);
   float crown=1.-smoothstep(.151,.719,angle);
   float row=.99+.017*sin(brushUV.y*130.23);
   float bead=length(brushUV-vec2(0.,.168945));
   float glint=1.-smoothstep(.0,.157,bead);
   float side=step(.5,vMapUv.x);
   float wingT=mix(wing.x,wing.y,side);
   float secret=floor(reward+.5);
   float selected=mix(mod(secret,2.),step(1.5,secret),side);
   vec2 peak=vec2(mix(.378,.625,side),mix(.665,.698,side));
   float lengthwise=length(peak-vMapUv);
   float halo=1.-smoothstep(.04,.195,abs(lengthwise-wingT*.679));
   float ring=exp(-126.9*lengthwise*lengthwise);
   vec3 wake=mix(vec3(1.,.652,.113),vec3(.278,.891,.995),side);
   diffuseColor.rgb+=wake*ring*selected*.136;
   diffuseColor.rgb+=wake*(.054+diffuseColor.r*.639)*halo*visit;
   diffuseColor.rgb*=vec3(.917,.864,.881)*(.954+.216*crown)*row;
   diffuseColor.rgb+=vec3(.061,.037,.021)*crown*(.34+glint*.731);
   diffuseColor.rgb+=vec3(1.,.699,.34)*visit*(glint*(.619+.671*glint)+.42*diffuseColor.r);
  `)
 }
 material.customProgramCacheKey=()=>'sun-over-vault'
 const center=new T.Vector3(0,1.41+r,wallZ)
 return {
  mesh:arch,texture,gleam,aura,spark,
  pick(ray){
   if(ray.ray.origin.distanceToSquared(center)>249)return 0
   return ray.intersectObject(arch,false)[0]?.distance||0
  }
 }
}
