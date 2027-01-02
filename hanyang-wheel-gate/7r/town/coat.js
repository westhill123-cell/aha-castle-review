// The five-colour palette and the original rig stay in calico.js. Each patch
// is sampled before skinning, so the painted edges follow both ears and tail.
import * as T from '../lib/three.module.js'
export function field(name,col,w,count){
 if(name==='살구 · 얼굴'){
  if(typeof col==='function')return 1
  if(col===0xfffbeb)return w>.07?2:3
  if(col===0xffb992)return 15
  if(col===0x7b3823||col===0xf68e71)return 14
 }
 if(name==='살구 · 몸'||name==='살구 · 다리'||name==='살구 · 발목')return 4
 if(name==='살구 · 발')return 5
 if(name==='살구 · 꼬리뿌리')return 6
 if(name.startsWith('살구 · 귀 '))return typeof col==='function'?(count>180?7:8):9
 if(name.startsWith('살구 · 눈 ')){
  if(typeof col==='function')return 10
  return col===0x1e151b?11:col===0x532719?12:13
 }
 return name==='살구 · 방울'?16:0
}
// Periodic directional fibre data. Filtering individual filaments into
// locks at a distance keeps the calico blaze calm during a head turn.
export function fineFibres(seeded){
 const n=256,r=seeded(106418)
 const data=new Uint8ClampedArray(n*n*4)
 const band=(nx,ny)=>{
  const g=Float32Array.from({length:nx*ny},()=>r()-.5)
  return (x,y)=>{
   const u=x/n*nx,v=y/n*ny,X=Math.floor(u),Y=Math.floor(v),xx=(X+1)%nx,yy=(Y+1)%ny
   const a=u-X,b=v-Y,f=a*a*(3-2*a),h=b*b*(3-2*b)
   return ((1-f)*g[Y*nx+X]+f*g[Y*nx+xx])*(1-h)+((1-f)*g[yy*nx+X]+f*g[yy*nx+xx])*h
  }
 }
 const short=band(n,24),locks=band(49,12),tufts=band(117,19),tiny=band(171,37),wave=band(32,16)
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const u=(x+7*wave(x,y)+n)%n,z=(y*256+x)*4
  const f=short(u,y)*.88+tufts(u,y)*.74+tiny(u,y)*.46
  data[z]=127+196*f
  data[z+1]=128+229*locks(u,y)
  data[z+2]=127+222*(.51*tufts(u,y)+.31*short(u,y)+.4*tiny(u,y))
  data[z+3]=255
 }
 const map=new T.DataTexture(new Uint8Array(data.buffer),n,n,T.RGBAFormat)
 map.wrapS=map.wrapT=T.RepeatWrapping
 map.generateMipmaps=true;map.minFilter=T.LinearMipmapLinearFilter;map.magFilter=T.LinearFilter
 map.anisotropy=2;map.needsUpdate=true
 return {value:map}
}
export function coat(scene,brush,fibres){
 const {paint,at,power,block}=brush,cat=scene.getObjectByName('살구 · 삼색 고양이')
 paint(cat.material,'calico',s=>{
  Object.assign(s.uniforms,{market:power,fibres})
  s.vertexShader='attribute vec4 pelage;varying vec4 patchCoord;\n'+s.vertexShader
  s.fragmentShader='uniform float market; uniform sampler2D fibres; varying vec4 patchCoord;\n'+s.fragmentShader
  at(s,'vertexShader','#include <begin_vertex>','patchCoord=pelage;')
  block(s,'color_fragment',`
   float part=floor(patchCoord.w+.5);
   vec3 pt=patchCoord.xyz;
   bool furry=part>.5&&part<9.7;
   bool eye=part>9.9&&part<13.7;
   float glint=0.,skinGlow=0.;
   vec3 raw=diffuseColor.rgb;
   vec3 nap=vec3(0.);
   float flake=0.;
   if(market>.0&&furry){
    vec2 fibre=vec2(pt.x*.52+pt.z*.24,pt.y*.46);
    if(part<1.5){
     vec2 tuft=vec2(pt.x-.048,pt.y+.436);
     float flow=atan(tuft.x,tuft.y);
     fibre=vec2(flow*.41891,.71*length(tuft)+.13*pt.z);
    }else if(part<3.5){
     fibre=vec2(pt.y*.32+pt.z*.19+.093*pt.x*pt.x,pt.x*.38+.115*pt.y);
    }else if(part==4.){
     fibre=vec2(.603*pt.x+.29*pt.z-.15*pt.y*pt.x,pt.y*.42-.30*pt.z);
    }else if(part==6.){
     fibre=vec2(atan(pt.x,pt.z)*.15915494,pt.y*2.31);
    }else if(part==7.||part==8.){
     fibre=vec2((pt.x-pt.y*sign(pt.x)*.22)*5.4,pt.y*5.1);
    }
    nap=texture2D(fibres,fibre).rgb-.5;
    float hair=nap.x*.73+nap.y*.38+nap.z*.26;
    flake=clamp(hair,-.62,.68);
    if(part==1.){
     // Curved asymmetric crown. Small locks break up the colour transition.
     float mid=.057+.035*sin(pt.y*3.)-.013*cos(pt.y*10.);
     float x=pt.x-mid,ax=abs(x);
     float width=.053+max(0.,1.-pt.y)*.295;
     float side=ax-width;
     float sweep=pt.y+.327*ax-.277+.037*sin(x*6.3);
     float boundary=min(side,sweep);
     boundary=max(boundary,min(pt.y+.142,abs(pt.x)-.821));
     boundary=max(boundary,min(pt.y-.136,.136-pt.z));
     float contour=boundary-.095*flake+.011*sin(fibre.x*112.+fibre.y*16.);
     float aa=.032+min(.045,.56*fwidth(boundary));
     float pied=smoothstep(-aa,aa+.017,contour);
     float ginger=1.-smoothstep(-.064,.044,x-.046*flake);
     vec3 orange=vec3(.894,.144,.027);
     vec3 coal=vec3(.072,.039,.036);
     float sc=pt.y-.151*pt.x+.039*cos(pt.x*7.4)+.049*flake;
     float stripes=(1.-smoothstep(.0,.068,min(abs(sc-.511),abs(sc-.713))))*smoothstep(.33,.86,-pt.x);
     orange*=1.-.254*stripes;
     vec3 white=mix(vec3(.947,.766,.527),vec3(1.0,.962,.837),smoothstep(-.74,.17,pt.y));
     raw=mix(white,mix(coal,orange,ginger),pied);
     float socket=length((vec2(abs(pt.x),pt.y)-vec2(.436,.071))*vec2(1.,.74));
     raw*=1.-.19*(1.-smoothstep(.148,.31,socket))*smoothstep(.33,.75,pt.z);
     skinGlow=.07;
    }else if(part==2.||part==3.){
     // Soft cheeks and muzzle. A warm contact at the smile.
     raw=mix(vec3(.968,.787,.595),vec3(.994,.953,.831),smoothstep(-1.,.51,pt.y));
     if(part==3.)raw*=.985+.046*pt.z;
    }else if(part==5.){
     raw=mix(vec3(.668,.367,.217),vec3(1.,.926,.795),smoothstep(-.987,.082,pt.y));
     float toes=smoothstep(.58,.9,pt.z)*(1.-smoothstep(.004,.107,abs(abs(pt.x)-.326)))*(1.-smoothstep(-.53,.092,pt.y));
     raw*=1.-.44*toes;
    }else if(part==6.){
     float u=pt.y/.44+flake*.039;
     float band=max(max(1.-smoothstep(.027,.073,abs(u-.25)),1.-smoothstep(.014,.063,abs(u-.558))),smoothstep(.753,.79,u));
     raw=mix(vec3(.865,.175,.028),vec3(.086,.041,.032),band);
     raw=mix(raw,vec3(1.,.929,.816),smoothstep(.87,.91,u));
    }else if(part==8.){
     float inset=smoothstep(.006,.091,pt.y+flake*.006);
     raw=mix(vec3(1.,.521,.361),vec3(.571,.075,.064),inset);
     raw+=vec3(.121,.048,.056)*sin(pt.x*258.+pt.y*124.)*inset;
    }
    raw*=1.+(.312*flake+.083*nap.z)*(.29+.71*smoothstep(.043,.65,pt.z+.44));
    diffuseColor.rgb=mix(diffuseColor.rgb,max(raw,vec3(.002)),market);
   }
   if(market>0.&&eye){
    if(part==10.){
     float arc=atan(pt.x,pt.y);
     float stripe=.057*sin(arc*43.)+.034*cos(arc*68.);
     float iris=(1.-smoothstep(-.81,.31,pt.y+stripe))*smoothstep(.32,.57,length(pt.xy));
     raw=mix(vec3(.031,.011,.014),vec3(.758,.271,.027),iris);
     glint=iris*.174;
    }else if(part==11.){
     raw=mix(vec3(.007,.002,.004),vec3(.049,.026,.033),smoothstep(.13,.94,pt.y));
     glint=.089*pow(max(.0,pt.z),4.)*smoothstep(.25,.84,pt.y);
    }else if(part==12.)raw=vec3(.092,.032,.016);
    else glint=.81;
    diffuseColor.rgb=mix(diffuseColor.rgb,raw,market);
   }
   if(part==15.)diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.931,.233,.126)+vec3(.145,.264,.206)*length(pt.xy),market);
  `)
  block(s,'roughnessmap_fragment',`
   float sheen=eye?.29:(part==14.||part==16.?.34:.832);
   roughnessFactor=mix(roughnessFactor,sheen,market);
  `)
  block(s,'opaque_fragment',`
   vec3 catLight=outgoingLight;
   float across=max(0.,dot(normal,normalize(vViewPosition)));
   float curl=1.-smoothstep(.037,.528,across);
   if(furry){
    vec3 high=vec3(1.,.698,.423);
    float rim=(.345+.625*max(normal.y,0.)+.17*max(0.,-normal.x));
    catLight+=high*curl*(.32+skinGlow+flake*.171)*rim;
    catLight*=1.-.145*smoothstep(.75,1.18,catLight.r);
    catLight+=diffuseColor.rgb*vec3(.055,.056,.058);
    if(part==1.||part==2.)catLight*=1.+.068*pt.y;
    if(part==5.)catLight*=.91+.118*pt.y;
   }else if(eye){
    catLight+=vec3(1.,.85,.633)*glint;
    if(part==11.||part==10.){
     float dome=smoothstep(.23,.56,pt.y)*(1.-smoothstep(.526,.81,pt.y));
     catLight+=vec3(.038,.047,.069)*dome*(1.-abs(pt.x)*.81);
    }
   }else if(part==14.)catLight+=vec3(.26,.063,.043)*pow(max(0.,pt.z),5.);
   outgoingLight=mix(outgoingLight,catLight,market);
  `,true)
 })
}
