import * as T from '../lib/three.module.js'
import {slip,clamp} from './clay.js'
import {surface,repaint,stroke} from './pattern.js'
export function grain(){
 // Tileable high frequency slip grain, sparse iron flecks and throwing grooves.
 const w=512,a=new Uint8Array(w*w*4)
 let seed=8809
 const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 const layers=[8,16,32,64,128].map(n=>[n,Array.from({length:n*n},random)])
 function sample([n,d],u,v){
  const x=u*n,y=v*n,i=Math.floor(x),j=Math.floor(y),i0=i%n,i1=(i+1)%n,j0=(j%n)*n,j1=((j+1)%n)*n
  const a=x-i,b=y-j,s=a*a*(3-2*a),t=b*b*(3-2*b)
  return ((1-s)*d[j0+i0]+s*d[j0+i1])*(1-t)+((1-s)*d[j1+i0]+s*d[j1+i1])*t
 }
 const smooth=Array.from({length:w},random)
 for(let y=0;y<w;y++)for(let x=0;x<w;x++){
  const u=x/w,v=y/w,t=(x+y*w)*4
  const s=.32*sample(layers[0],u,v)+.28*sample(layers[1],u,v)+.2*sample(layers[2],u,v)+.13*sample(layers[3],u,v)+.07*sample(layers[4],u,v)
  a[t]=s*255
  a[t+1]=random()*255
  a[t+2]=random()<.006?random()*125:255
  a[t+3]=(smooth[y]*.35+smooth[(y+1)%w]*.2+sample(layers[3],u*.0,v)*.45)*255
 }
 const tex=new T.DataTexture(a,w,w,T.RGBAFormat)
 tex.wrapS=tex.wrapT=T.RepeatWrapping
 tex.magFilter=T.LinearFilter
 tex.minFilter=T.LinearMipmapLinearFilter
 tex.generateMipmaps=true;tex.needsUpdate=true
 return tex
}
// press: x height on the wall, y angle around the pot, z depth (+ in), w width.
// wobble: x amount, y phase. Both only move the outer wall while drawing,
// so the shape data and its partial buffer updates stay as they were.
const vertex=`
 attribute vec2 tone;
 uniform vec4 press;
 uniform vec2 wobble;
 varying vec2 surfaceUV,ts;
 varying vec3 nn,pt;
 void main(){
  surfaceUV=uv;ts=tone;
  vec3 p=position;
  float wall=step(.5,tone.y);
  float len=max(length(p.xz),.0001);
  float ang=atan(p.x,p.z);
  float da=mod(ang-press.y+3.14159265,6.2831853)-3.14159265;
  float dv=(uv.y-press.x)/max(press.w,.01);
  float dent=press.z*exp(-dv*dv*2.)*exp(-da*da*7.);
  float wob=wobble.x*sin(2.*ang+wobble.y)*smoothstep(0.,.45,uv.y);
  p.xz-=p.xz/len*(dent-wob)*wall;
  nn=normalize(normalMatrix*normal);
  pt=p;
  gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
 }`
const fragment=`
 precision highp float;
 varying vec2 surfaceUV,ts;
 varying vec3 nn,pt;
 uniform vec3 base,colEye;
 uniform sampler2D pigment,stone;
 uniform float fired,painted,heat,guide,height,coated,boundary,burn,see;
 float sat(float x){return clamp(x,0.,1.);}
 float win(vec3 a,vec3 b,float p){return pow(sat(dot(a,normalize(b))),p);}
 void main(){
  vec2 v=surfaceUV;
  vec4 grain=texture2D(stone,vec2(v.x*2.,v.y));
  float side=smoothstep(.1,.93,ts.y);
  float detail=grain.r-.5;
  float fleck=(1.-grain.b)*side;
  float trace=sin(pt.y*110.+.97*detail+1.8*sin(v.x*6.283+pt.y*3.));
  float warp=cos(pt.y*44.+.46*sin(v.x*12.566+pt.y*8.));
  float lines=trace*.42+warp*.28+(grain.a-.5)*1.85;
  vec3 clay=vec3(.748,.389,.216);
  vec3 dry=mix(clay,base,painted);
  vec4 brush=texture2D(pigment,v);
  vec3 albedo=mix(dry,brush.rgb,smoothstep(0.,.97,brush.a)*side*painted);
  float porous=1.-.65*fired;
  albedo*=1.+(detail*.18+lines*.040+(grain.g-.5)*.053)*porous;
  albedo*=1.-fleck*(.42-.19*fired);
  vec3 N=normalize(nn+vec3((grain.g-.5)*.015,(lines*.041+detail*.028)*(.96-.63*fired),0.)*side);
  vec3 V=normalize(colEye);
  vec3 L=normalize(vec3(-.86,.68,.52));vec3 H=normalize(L+V);
  float key=sat(.31+.74*dot(N,L));
  float soft=sat(.43+.6*dot(N,normalize(vec3(-.37,.80,.94))));
  float shadow=1.-.38*exp(-pt.y*12.);
  vec3 tint=mix(vec3(.386,.327,.31),vec3(1.24,1.185,1.09),key);
  tint+=vec3(.13,.145,.17)*soft;
  tint+=vec3(.22,.136,.068)*sat(-N.y)*sat(1.-pt.y*.56);
  float cavity=mix(ts.x,.6+.4*ts.x,fired*.34);
  vec3 c=albedo*tint*shadow*cavity;
  vec3 r=reflect(-V,N);
  float rim=pow(1.-sat(dot(V,N)),2.8);
  float sheen=win(N,H,23.)*(.114-.054*painted)+win(N,H,88.)*.09;
  vec2 w=vec2((r.x+.89)-r.y*.07,r.y-.19);
  float farEdge=win(r,vec3(.9,.06,-.49),6.);
  float wide=win(r,vec3(-.96,.21,-.05),7.);
  float pane=win(r,vec3(-.97,.19,-.06),26.);
  float mullion=.37+.63*smoothstep(.06,.13,abs(sin(20.*r.z+1.2)))*smoothstep(.04,.13,abs(sin(17.*(r.y+.08))));
  vec3 ref=vec3(1.,.898,.714)*(wide*.107+pane*.27*mullion+win(r,vec3(-.66,.62,.45),52.)*.27);
  ref+=vec3(.67,.79,.78)*(.18*farEdge+.31*win(r,vec3(.72,.32,-.45),62.));
  ref+=vec3(1.,.85,.62)*win(r,vec3(-.25,.87,-.39),39.)*.43;
  c+=(ref*(.12+fired*.69)+vec3(1.,.78,.55)*sheen*(.88+grain.g*.22))*cavity;
  c+=rim*vec3(.73,.59,.36)*(.23+.32*fired)*sat(1.-N.x*.56)*cavity;
  float edge=boundary+.005*sin(v.x*31.416)+.003*cos(v.x*56.55);
  float glass=smoothstep(edge-.009,edge+.009,v.y);
  if(coated>0.||fired>0.){
   vec3 raw=albedo*tint*shadow*cavity;
   c=mix(raw*.92+sheen*.34,c,glass);
   c=mix(c,c*vec3(.74,.93,1.)+vec3(.014,.055,.06),glass*coated*(1.-fired));
   c+=vec3(.59,.96,.92)*exp(-abs(edge-v.y)*240.)*coated*(1.-fired)*side;
   c=mix(c,c*vec3(.968,1.02,1.)+vec3(.01,.026,.018)+.11*ref,glass*fired);
   // The child's fire: a gentle fire leaves a soft satin, a strong fire a deep pooled glaze.
   float gentle=clamp(1.-burn,0.,1.)*fired,strong=clamp(burn-1.,0.,1.)*fired;
   // gentle: the glaze never fully melted, so no gloss and no window light, a warm earthy tone
   // showing through, and a thin pale line left where the coat stopped
   c=mix(c,raw*vec3(1.07,.97,.86)+sheen*.05+vec3(.025,.012,0.),glass*gentle);
   c+=vec3(.5,.42,.3)*exp(-abs(edge-v.y)*260.)*gentle*side*.5;
   c=mix(c,c*vec3(.8,.88,.9)+.16*ref+vec3(0.,.022,.03),glass*strong);
   c*=1.-strong*.14*smoothstep(.0,.35,boundary-v.y+.3)*(1.-glass);
  }
  float high=max(c.r,max(c.g,c.b));
  if(high>.84)c*=(.84+.16*(1.-exp(-6.25*(high-.84))))/high;
  c=mix(c,c*vec3(1.12,.57,.26)+vec3(.47,.105,.018)+rim*vec3(.55,.325,.073),heat);
  if(guide>0.&&side>.1){
   float band=abs(v.y-height);
   c+=vec3(.36,.32,.15)*guide*(.51*exp(-band*34.)+.62*(1.-smoothstep(.003,.008,band)));
  }
  // see: the pot turns see-through while a customer's water is poured in (orders only)
  gl_FragColor=vec4(c,1.-.6*see);
 }`
export function glaze(stone){
 const ctx=surface()
 const skin=new T.CanvasTexture(ctx.canvas)
 skin.wrapS=T.RepeatWrapping;skin.minFilter=skin.magFilter=T.LinearFilter;skin.generateMipmaps=false
 const u={
  pigment:{value:skin},stone:{value:stone},colEye:{value:new T.Vector3(0,0,1)},
  fired:{value:0},coated:{value:0},burn:{value:1},press:{value:new T.Vector4(0,0,0,.08)},wobble:{value:new T.Vector2(0,0)},boundary:{value:.18},painted:{value:0},base:{value:new T.Color()},heat:{value:0},guide:{value:0},height:{value:0},see:{value:0}
 }
 const material=new T.ShaderMaterial({vertexShader:vertex,fragmentShader:fragment,uniforms:u})
 function tint(p){
  u.base.value.set(slip[p.slip][1]).convertLinearToSRGB()
 }
 return {u,material,skin,tint,
  redraw(p){tint(p);repaint(ctx,p);skin.needsUpdate=true},
  draw(p,m,idx){stroke(ctx,p,m,idx);skin.needsUpdate=true}
 }
}
