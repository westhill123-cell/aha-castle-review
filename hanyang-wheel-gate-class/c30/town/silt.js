// Small, periodic surface samples. Channels are stone value, micro relief and
// mineral flecks. These are material coordinates on the road, not screen space.
import * as T from '../lib/three.module.js'
import {contactField} from '../dawn/verge.js'
const {floor,sin,cos,PI,abs,max,min,pow,sqrt}=Math
const tau=PI*2
function randomStream(k){return ()=>((k=Math.imul(1664525,k)+1013904223>>>0)/4294967296)}
function surface(n){
 const canvas=document.createElement('canvas')
 canvas.width=canvas.height=n
 return canvas
}
function repeatingNoise(size,period,rand){
 const noise=new Float32Array(period*period)
 const out=new Float32Array(size*size)
 for(let i=0;i<noise.length;i++)noise[i]=rand()-.5
 const px=period/size,mask=period-1
 for(let y=0;y<size;y++){
  const v=y*px,j=floor(v),j1=(j+1)&mask
  const row=j*period,nrow=j1*period
  const b=v-j,fy=b*b*(3.-2.*b)
  for(let x=0;x<size;x++){
   const u=x*px,i=floor(u),i1=(i+1)&mask,f=u-i,fx=f*f*(3.-2.*f)
   const low=noise[row+i]+fx*(noise[row+i1]-noise[row+i])
   const high=noise[nrow+i]+fx*(noise[nrow+i1]-noise[nrow+i])
   out[y*size+x]=low+fy*(high-low)
  }
 }
 return out
}
export function loam(){
 const n=512,m=n-1,rand=randomStream(736103)
 const a=repeatingNoise(n,16,rand),b=repeatingNoise(n,32,rand),c=repeatingNoise(n,64,rand)
 const d=repeatingNoise(n,128,rand),silk=repeatingNoise(n,n,rand)
 const height=new Float32Array(n*n),pigment=new Float32Array(n*n),mica=new Float32Array(n*n)
 for(let i=0;i<n*n;i++){
  const g=.29*c[i]+.48*d[i]+.51*silk[i]
  const f=a[i]*.32+b[i]*.48+c[i]*.44
  const basin=min(1,abs(f+g*.16)*5)
  const pit=1-basin
  height[i]=.64*a[i]+.56*b[i]+.39*c[i]+.31*d[i]+.135*silk[i]-.065*pit*pit
  pigment[i]=.85*f+.63*g-.162*pit*pit
  mica[i]=.54*silk[i]+.37*d[i]
 }
 // A chipped stone is lighter on one side. The smallest grains contribute
 // only to the filtered surface so they don't twinkle at a distance.
 for(let j=0;j<2180;j++){
  const x=rand()*n,y=rand()*n,w=.63+pow(rand(),5)*2.66,d=w*(.42+rand()*.55)
  const cut=rand()*.68+.17,az=rand()*tau,lx=cos(az),ly=sin(az),r=Math.ceil(w)+2
  for(let iy=-r;iy<=r;iy++)for(let ix=-r;ix<=r;ix++){
   const i=(floor(x+ix)&m)+(floor(y+iy)&m)*n
   const u=floor(x+ix)+.5-x,v=floor(y+iy)+.5-y
   const q=(u*lx+v*ly)/w,f=(v*lx-u*ly)/d,k=q*q+f*f
   if(k>2)continue
   const t=max(0,1-k)
   height[i]+=sqrt(t)*.654
   pigment[i]+=(cut*2.21-.56)*sqrt(t)-.268*max(0,1-abs(1.-k))
   mica[i]+=cut*sqrt(t)*1.12
  }
 }
 const rgba=new Uint8ClampedArray(n*n*4)
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const i=x+y*n
  const du=height[((x-1)&m)+y*n]-height[((x+1)&m)+y*n]
  const dv=height[x+((y-1)&m)*n]-height[x+((y+1)&m)*n]
  rgba[i*4]=129+pigment[i]*146
  rgba[i*4+1]=128+(du*.91+dv*.69)*185
  rgba[i*4+2]=128+mica[i]*182
  rgba[i*4+3]=255
 }
 const tex=new T.DataTexture(new Uint8Array(rgba.buffer),n,n,T.RGBAFormat)
 tex.wrapS=tex.wrapT=T.RepeatWrapping
 tex.minFilter=T.LinearMipmapLinearFilter;tex.magFilter=T.LinearFilter;tex.generateMipmaps=true
 tex.anisotropy=3;tex.needsUpdate=true
 return tex
}
// Projected foliage. Opaque stems, small fans and the open spaces between them
// break up a broad overhead canopy. A second scale gives it a softer penumbra.
export function shadePattern(){
 const n=1536,S=n/12,rand=randomStream(381102)
 const out=surface(n),g=out.getContext('2d'),raw=surface(n),b=raw.getContext('2d')
 b.setTransform(S,0,0,S,n/2,-9*S);b.lineCap='round';b.lineJoin='round'
 b.strokeStyle='#ff0000';b.fillStyle='#ff0000'
 function spoke(x,z,d,a,w,count){
  const l=d*(.95+.15*rand()),x2=x+l*cos(a),z2=z+l*sin(a)
  b.lineWidth=w*.57;b.beginPath();b.moveTo(x,z)
  b.quadraticCurveTo((x+x2)*.5+w*1.6,(z+z2)*.5+w*1.3,x2,z2);b.stroke()
  if(count>0){
   for(let j=0;j<3;j++){
    const off=.77+.23*rand(),rot=(j-1)*(.4+.54*rand())+.25*(rand()-.5)
    spoke(x+(x2-x)*off,z+(z2-z)*off,d*(.41+.31*rand()),a+rot,w*(.45+.19*rand()),count-1)
   }
  }else{
   for(let i=0;i<9;i++){
    const phi=tau*rand(),x3=x2+cos(phi)*rand()*.333,z3=z2+sin(phi)*rand()*.28
    const size=.086+.117*rand()
    b.save();b.translate(x3,z3);b.rotate(phi+rand()*.58)
    b.beginPath()
    for(let t=0;t<11;t++){
     const r=size*(t%2?.76:.35),q=2*PI*t/11
     b.lineTo(r*cos(q),r*sin(q))
    }
    b.closePath();b.fill();b.restore()
   }
  }
 }
 for(const [x,z,a,r,k] of [[4.1,14,.96*PI,1.28,4],[-3.97,16.49,.41,.86,3],[-3.672,17.8,.16,.79,4],[3.16,16.12,3.08,1.15,4],[2.5,17.97,-2.4,.82,4],[4.91,16.36,-2.32,1.55,4],[2.9,18.35,3.,.54,3],
   [-4.88,14.2,-.35,1.29,4],[-4.22,15.21,.21,.93,4],[-4.25,10.89,.52,1.63,4],[4.3,10.35,2.38,1.13,4],[-4.2,19,-.72,.72,4]]){
   spoke(x,z,r,a,.079+r*.031,k)
 }
 function blur(rad,alpha){
  g.globalAlpha=alpha;g.filter='blur('+rad+'px)';g.drawImage(raw,0,0)
 }
 g.fillStyle='black';g.fillRect(0,0,n,n);blur(23,.27);blur(6,.31);blur(2.3,.965);g.filter='none';g.globalAlpha=1
 detailSpots(g,n)
 const tex=new T.CanvasTexture(out)
 tex.anisotropy=2
 return tex
}

// Hardly any new objects on the road. Fold the existing foreground leaves
// along their ribs and keep the cart's path undisturbed. All triangles share
// one batch and their weight is blended by the same camera-region uniform.
const litter=[
 [-1.507,17.621,.073,1,-.59],[1.63,17.269,.076,0,1.43],
 [1.78,16.423,.075,2,-.66],[-2.397,15.894,.081,0,.57],
 [-3.013,15.83,.079,1,-.71],[-3.13,15.565,.062,0,2.31],
 [3.815,14.784,.089,2,.36],[.775,15.824,.064,1,-.18],
 [.118,15.227,.054,1,1.17],[3.013,11.924,.079,0,-1.34],
 [-4.044,15.824,.068,0,-1.66],[-4.484,11.686,.067,1,.49],
 [3.194,15.557,.071,2,2.1],[-1.997,12.63,.061,0,-2.42],
 [2.483,17.285,.074,2,-.617],[4.07,14.04,.089,1,.26],
 [-3.097,16.736,.057,2,-.28],[-2.309,17.772,.044,2,2.29],
 [1.36,12.845,.069,0,1.48],[2.718,16.3,.061,0,1.29],
 [-3.661,17.026,.073,1,.74],[-4.388,17.42,.074,0,-.33],
 [3.54,17.12,.079,1,.99],[3.877,13.821,.077,0,2.15]
]
const chips=[
 [-3.461,15.081,.071],[-3.27,15.034,.027],[3.67,14.25,.059],
 [-2.18,16.89,.024],[-2.16,16.928,.014],[-4.19,14.2,.038],
 [2.213,15.379,.039],[2.102,15.4,.016],[2.012,15.333,.012],
 [-3.52,16.44,.036],[-3.92,16.4,.021],[3.81,16.83,.054],
 [-2.11,17.437,.014],[.41,17.07,.009],[2.28,16.91,.027],
 [-2.98,15.413,.023],[3.278,15.14,.021],[2.676,12.061,.026]
]
function detailSpots(ctx,n){
 const s=n/12,rng=randomStream(423561)
 ctx.save();ctx.setTransform(s,0,0,s,n/2,-9*s)
 ctx.globalAlpha=1;ctx.globalCompositeOperation='lighter'
 function spot(x,z,a,b,theta,strength,colour){
  ctx.save();ctx.translate(x,z);ctx.rotate(theta);ctx.scale(a,b)
  const g=ctx.createRadialGradient(0,0,0,0,0,1)
  g.addColorStop(0,'rgba('+colour+','+strength+')')
  g.addColorStop(.43,'rgba('+colour+','+strength*.855+')')
  g.addColorStop(1,'rgba('+colour+',0)')
  ctx.fillStyle=g;ctx.fillRect(-1,-1,2,2);ctx.restore()
 }
 for(const [cx,cz,w,d,k] of [
   [1.745,16.72,.96,.77,133],[1.26,15.74,1.36,.82,130],[1.949,17.87,.94,.83,132],
   [3.64,15.17,1.93,1.67,108],[.59,13.57,.82,1.21,72],
   [-3.63,16.48,1.56,1.11,158],[-3.561,14.49,1.81,1.47,100],
   [-2.9,12.51,1.73,1.68,143],[-2.11,17.462,.81,.657,64]
  ]){
  for(let i=0;i<k;i++){
   const x=cx+w*(2*rng()-1),z=cz+d*(2*rng()-1)
   const r=.039+rng()**2*.128
   spot(x,z,r,r*(.43+rng()*.57),rng()*tau,.31+.67*rng(),'0,255,0')
  }
 }
 for(const [x,z,r] of litter)spot(x-.008,z-.003,r*1.4,r*1.32,0,.487,'0,0,255')
 for(const [x,z,r] of chips)spot(x-.12*r,z-.03*r,r*1.8,r*1.54,0,.65,'0,0,255')
 // The existing flat, embedded stones near the entrance need a low contact ring.
 for(const [x,z,r] of [[-2.925,17.04,.105],[-2.17,16.665,.068],[.192,16.46,.062]]){
  spot(x,z,r,r*.71,0,.44,'0,0,255')
 }
 ctx.restore()
}
export function smallDetails(ground,{paint,power,at}){
 const rng=randomStream(37996),flat=[],colour=[],roots=[]
 const P=(x,y,z)=>new T.Vector3(x,y,z)
 let centre
 function face(a,b,c,ca,cb=ca,cc=ca){
  for(const p of [a,b,c]){flat.push(...p.toArray());roots.push(centre.x,centre.z)}
  for(const col of [ca,cb,cc])colour.push(col.r,col.g,col.b)
 }
 const tint=(c,s)=>c.clone().multiplyScalar(s)
 for(const [x,z,r,sort,a] of litter){
  const pigment=new T.Color([0xe44118,0xffbb1c,0xf36219][sort])
  const spark=new T.Color([0xffad40,0xffed76,0xffc034][sort])
  centre=P(x,.017,z)
  const unit=(p,w,h,j)=>P(x+(p*cos(j)-w*sin(j))*r,.017+r*h,z+(p*sin(j)+w*cos(j))*r)
  const turn=a+PI
  const stem=unit(.84,.06,-.14,turn)
  face(unit(.17,-.04,0,turn),unit(.12,.04,.07,turn),stem,tint(pigment,.78))
  for(const i of [-3,3,-2,2,-1,1,0]){
   const t=a+i*.718+rng()*.18-.09
   const f=[1.19,1.073,.873,.688][abs(i)]*(.88+.27*rng())
   const lift=rng()*.32-.11+(i===0?.245:.02)
   const tip=unit(f,0,lift,t),rib=unit(f*.61,0,.18+lift*.23,t)
   for(const side of [-1,1]){
    const p=unit(f*.35,.226*f*side,.026,t),q=unit(f*.615,.21*f*side,.04+lift*.26,t)
    const w=tint(pigment,.55+rng()*.49+(side<0?.39:0))
    face(centre,rib,p,tint(w,.67),tint(w,1.25),w)
    face(rib,q,p,tint(w,1.04),w,tint(w,.94))
    face(rib,tip,q,w,w.clone().lerp(spark,.49),w)
   }
   face(centre,unit(f*.387,.028,.159+lift*.148,t),tip,spark,spark,tint(spark,.78))
  }
 }
 for(const [x,z,r] of chips){
  centre=P(x,0,z)
  const pigment=new T.Color([0xa59883,0x968677,0xc7afa0,0x807568,0xa6978d][floor(rng()*5)])
  const h=.33+rng()*.39,upper=[],bottom=[]
  const cap=P(x-.108*r,r*h,z+.14*r)
  for(let k=0;k<7;k++){
   const a=k*tau/7,d=r*(.81+rng()*.22),s=.36+.41*rng()
   bottom.push(P(x+d*cos(a),-.003,z+d*sin(a)*.731))
   upper.push(P(x+d*s*cos(a),r*h*(.53+rng()*.36),z+d*s*sin(a)*.71))
  }
  for(let k=0;k<7;k++){
   const j=(k+1)%7,side=tint(pigment,.81+rng()*.18),edge=tint(pigment,.245+rng()*.08)
   face(bottom[k],bottom[j],upper[k],edge,edge,side)
   face(upper[k],bottom[j],upper[j],side,edge,side)
   face(upper[k],upper[j],cap,side,side,tint(pigment,1.29))
  }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(flat,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(colour,3))
 geo.setAttribute('spot',new T.Float32BufferAttribute(roots,2))
 geo.computeVertexNormals();geo.computeBoundingSphere()
 const mat=new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true})
 paint(mat,'foldedLeaf',s=>{
  s.uniforms.market=power
  s.vertexShader='attribute vec2 spot;uniform float market;\n'+s.vertexShader
  at(s,'vertexShader','#include <begin_vertex>', 'transformed=mix(vec3(spot.x,-.003,spot.y),transformed,market);')
 })
 const mesh=new T.Mesh(geo,mat)
 mesh.receiveShadow=true;mesh.name='길가의 접힌 단풍잎과 조약돌'
 ground.parent.add(mesh)
 return mesh
}

export function groundPass(mat,{power,paint,block}){
 const grit={value:loam()},boughs={value:shadePattern()},underfoot={value:contactField()}
 paint(mat,'clay',s=>{
  Object.assign(s.uniforms,{market:power,grit,boughs,underfoot})
  s.fragmentShader='uniform float market; uniform sampler2D grit,boughs,underfoot;\n'+s.fragmentShader
  block(s,'lights_lambert_fragment',`
   vec2 pSoil=lane.xz+vec2(.77,.91);
   vec3 grains=texture2D(grit,pSoil*.521).rgb-.5;
   vec3 softClay=texture2D(grit,(mat2(.82,.572,-.572,.82)*pSoil)*.179).rgb-.5;
   vec3 crackle=texture2D(grit,(mat2(.647,-.762,.762,.647)*lane.xz)*1.479).rgb-.5;
   float region=market*smoothstep(8.68,10.06,lane.z);
   float groundBand=clamp(1.-abs(lane.x)*.27,0.,1.);
   float weather=max(.1,min(1.,.69+1.32*pockets.g-.54*dust.r));
   float polish=channel*.47+groundBand*.15;
   float gritValue=dot(grains,vec3(.25,.39,.21))+dot(softClay,vec3(.344,.178,.12))+dot(crackle,vec3(.166,.27,.117));
   float gritMask=(1.-.44*polish);
   vec3 mud=vec3(1.131,1.047,1.102)*mix(vec3(1.),vec3(.90,.818,.717),smoothstep(1.56,4.52,ax));
   mud*=1.+gritMask*gritValue+grains.r*weather*.136+.18*dust.x;
   mud+=vec3(.032,.09,.143)*softClay.b;
   // Give each cart rut a low lit lip and a dusty bottom.
   float edgeRim=exp(-780.*pow(abs(axel+.082),2.))-exp(-1200.*pow(abs(axel-.035),2.));
   float worn= .23*weather*edgeRim+tracks*.103;
   mud*=1.+worn;
   float snug=1.-smoothstep(.12,.34,length((lane.xz-vec2(1.63,15.08))*vec2(1.,1.05)));
   float basket=1.-smoothstep(.236,.55,length((lane.xz-vec2(-4.375,14.859))*vec2(.98,1.)));
   float under=1.-smoothstep(.24,.64,length((lane.xz-vec2(-4.375,10.859))*vec2(.97,1.)));
   float dz=abs(abs(lane.z-14.)-2.);
   float localShade=1.-smoothstep(1.71,2.027,dz);
   float post=length(vec2(ax-4.545,abs(dz)-1.45));
   float feet=length(vec2(ax-4.58,dz-1.28));
   float canopyBase=smoothstep(3.611,4.671,ax)*(1.-smoothstep(1.18,1.64,dz));
   float stall=max(.5*(1.-smoothstep(.021,.191,min(post,feet))),.489*canopyBase);
   float pot1=1.-smoothstep(.173,.441,length(lane.xz-vec2(4.29,10.89)));
   float pot2=1.-smoothstep(.081,.302,length(lane.xz-vec2(4.31,11.405)));
   float pressure=clamp(snug*.572+basket*.61+under*.52+stall*localShade+.43*(pot1+pot2),0.,.918);
   vec2 ov=vec2(.5+lane.x/12.,1.-(lane.z-9.)/12.);
   vec3 inked=texture2D(boughs,ov).rgb;
   vec2 flutter=(softClay.rg*.0038+grains.br*.0013+vec2(pockets.r,dust.g)*.0122);
   inked.rg=mix(inked.rg,texture2D(boughs,ov+flutter).rg,.745);
   inked.g*=clamp(.91+softClay.x*.51,.48,1.);
   float lace=inked.r*(1.-.871*inked.g);
   pressure=max(pressure,inked.b);
   float corridor=1.-smoothstep(1.36,3.25,length((lane.xz-vec2(-1.,16.2))*vec2(1.49,.84)));
   float shadeEdges=smoothstep(.2,1.0,ax)*smoothstep(0.,.05,min(ov.y,1.-ov.y));
   float leafShade=lace*(1.-.73*corridor)*shadeEdges;
   diffuseColor.rgb*=mix(vec3(1.),max(mud,vec3(.25))*(1.-pressure),region);
   float innerRoad=market*smoothstep(12.15,16.04,-lane.z);
   vec3 clay=vec3(1.062,1.05,1.038)*(.998+gritValue*.768+.077*softClay.r);
   clay*=1.+.159*dust.g+.076*edgeRim*(1.-smoothstep(28.,32.,-lane.z));
   float verge=smoothstep(3.01,5.49,ax-.62*pockets.g-1.432*smoothstep(27.15,31.,-lane.z));
   diffuseColor.rgb*=mix(vec3(1.),max(clay*mix(vec3(1.),vec3(.825,.902,.747),verge),vec3(.28)),innerRoad);
   vec2 sector=vec2(.5+lane.x/19.2,1.-(lane.z+44.)/32.);
   float within=smoothstep(.0,.057,min(min(sector.x,sector.y),min(1.-sector.x,1.-sector.y)));
   vec3 grown=texture2D(underfoot,sector+softClay.gr*.0031+grains.gb*.0017).rgb*within;
   float moss=smoothstep(.0,.87,grown.g*(1.19+.763*grains.r+.881*softClay.g));
   diffuseColor.rgb*=mix(vec3(1.),vec3(.415,.653,.147),moss);
   diffuseColor.rgb*=mix(vec3(1.),vec3(.185,.153,.179),grown.r);
   diffuseColor.rgb*=1.-innerRoad*.47*grown.b;
  `,true)
  block(s,'opaque_fragment',`
    float sunlit=smoothstep(.47,1.245,outgoingLight.r/max(.02,diffuseColor.r));
    vec3 mottled=outgoingLight*mix(vec3(1.),vec3(.321,.332,.441),leafShade*(.38+.62*sunlit));
    mottled+=vec3(.28,.158,.093)*(1.-lace)*shadeEdges*(1.-sunlit)*smoothstep(.06,.16,outgoingLight.r);
    mottled+=vec3(.352,.193,.077)*inked.g*(.21+.79*max(inked.r,1.-sunlit))*(1.-pressure)*shadeEdges;
    mottled+=vec3(.088,.076,.049)*max(.0,pockets.r+softClay.g*.46)*sunlit;
    outgoingLight=mix(outgoingLight,mottled,region);
  `,true)
 })
}
