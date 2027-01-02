// Per-component rest coordinates survive merging, district culling and skinning.
// Data is allocated only by the entrance constructor. The original hit boxes,
// indices, transformation matrices and colour attributes are not written here.
import * as T from '../lib/three.module.js'
import {herbal} from '../dawn/leaf-print.js'
const timber=new Set([0x7e422a,0x482422,0xa55d32,0x9f5d35,0xa9663b,0xb97240,0x62301d,0xba7940,0x806631,0x705134])
const canvas=new Set([0x9f362b,0xc94b32,0x186e7a,0x218d93,0x437949,0x5f9958,0x874462,0xb35267])
const greens=new Set([0x587b31,0x89a33e,0x93b544,0x5f9538,0xb6cd51])
const silks=new Set([0xd6575f,0xe59e47,0x31aba5,0x467ca8,0xaf5078,0x9f334d,0x1c928f,0xe99448,0x50759b,0xf8dca0,0xbe425c,0x2c9398,0xf1b446])
const skin=new Set([0xffc28b,0xffce9c,0xf2af7c])
const locks=new Set([0x301d25,0x2d2129,0x34222a])
const pupil=new Set([0x472129,0xa45121,0x211723,0xfff4e1])
const copper=new Set([0xe19b4e,0xffde8b,0xffd985,0xfff1d4])
const fieldCode=(moving,g,c,w,h,d)=>{
 const shape=g.type,cylinder=shape==='CylinderGeometry',box=shape==='BoxGeometry'
 if(moving){
  if(skin.has(c))return w===.237&&h===.231?21:22
  if(locks.has(c))return 23
  if(pupil.has(c))return 24
  if(c===0xfffafe||c===0xffdfab)return 25
  if(shape==='LatheGeometry'){
   if(w===.287&&h===.632)return 26
   if(w===.199)return 27
   if(w===.077||w===.075)return 31
   if(h>=.164)return 28
  }
  if(cylinder&&c===0xdba653)return 30
  if(box||cylinder||shape==='LatheGeometry')return 29
  return 0
 }
 if(timber.has(c))return cylinder?3:(h>w&&h>d?1:2)
 if(c===0x11645e)return 15
 if(c===0x9d5831)return 7
 if(shape==='TorusGeometry'){
  if(c===0xd2944e||c===0xe7bd79||c===0xffd985)return 8
  if(c===0xbd8050||c===0x33828a||c===0x4d9e95)return 12
 }
 if(canvas.has(c)){
  if(!box)return 5
  return h>.7?6:16
 }
 if(copper.has(c))return 4
 if(silks.has(c))return 13
 if(greens.has(c))return 10
 if(shape==='LatheGeometry')return 11
 if(shape==='SphereGeometry'){
  if(c===0xffedc4||c===0xf48a74||c===0x2d2129||c===0x9c4136)return 14
  return 9
 }
 return 0
}
export function swatchbook(){
 const sheets=new WeakMap()
 return {
  take(b,g,c,first,moving,w,h,d){
   const k=fieldCode(moving,g,c,w,h,d)
   if(!k)return
   if(!sheets.has(b))sheets.set(b,[])
   sheets.get(b).push([g.attributes.position,first,k])
  },
  mount(b,g){
   const src=new Int16Array(g.attributes.position.count*4)
   for(const [a,first,k] of sheets.get(b)||[]){
    for(let j=0;j<a.count;j++){
     const i=(first+j)*4
     src[i]=a.getX(j)*8192;src[i+1]=a.getY(j)*8192;src[i+2]=a.getZ(j)*8192
     src[i+3]=k
    }
   }
   g.setAttribute('swatch',new T.Int16BufferAttribute(src,4))
   sheets.delete(b)
  }
 }
}
function readMark(shader,{at,power},fibres,pores){
 const common='varying vec4 cut; varying vec3 rest;\n'
 Object.assign(shader.uniforms,{market:power,fibres,pores})
 shader.vertexShader='attribute vec4 swatch;\n'+common+shader.vertexShader
 at(shader,'vertexShader','#include <begin_vertex>','cut=vec4(swatch.xyz/8192.,swatch.w);rest=position;')
 shader.fragmentShader=common+'uniform float market; uniform sampler2D fibres,pores;\n'+shader.fragmentShader
}
export const grainFn=`
 // Slender wisps and darker growth rings curve around a change of density.
 // Tangential strips and cut end grain use the same light speckle.
 vec3 saw(vec2 uv){
  vec3 knot=texture2D(pores,uv*vec2(.78,.43)).rgb-.5;
  vec2 plank=vec2(uv.x+knot.x*.048+knot.y*.007,uv.y);
  vec3 streaks=texture2D(fibres,plank*vec2(.674,.373)).rgb-.5;
  vec3 field=texture2D(pores,plank*vec2(2.19,.254)).rgb-.5;
  float ripple=uv.x*28.+1.6*knot.x+.784*field.r+.439*field.g+streaks.y*.096;
  float ring=sin(6.283185*ripple);
  float fade=1.-smoothstep(.0029,.021,fwidth(uv.x));
  float grain=.323*streaks.x+.412*streaks.y+.281*field.x+.174*knot.z;
  float trough=pow(.5+.5*ring,4.);
  float trace=(.104*ring-.303*trough)*fade;
  return vec3(1.131,1.069,1.05)*max(.48,1.037+grain+trace)+vec3(.061,.031,.015)*max(0.,grain);
 }
 float thread(vec2 uv){
  vec3 weft=texture2D(pores,uv*vec2(.83,1.514)).rgb-.5;
  float fade=1.-smoothstep(.0022,.0096,max(fwidth(uv.x),fwidth(uv.y)));
  return .219*weft.y+.312*weft.z+fade*.051*(sin(uv.x*765.4)+sin(uv.y*614.));
 }
`
function wares(mat,brush,fibres,pores){
 const {paint,block}=brush
 const print={value:herbal()}
 paint(mat,'stalls-green',s=>{
  s.uniforms.herbPrint=print
  s.fragmentShader='uniform sampler2D herbPrint;\n'+s.fragmentShader
  readMark(s,brush,fibres,pores)
  s.fragmentShader=s.fragmentShader.replace('uniform sampler2D fibres,pores;',line=>line+'\n'+grainFn)
  block(s,'color_fragment',`
   vec3 piece=cut.xyz;
   float role=floor(cut.w+.5);
   float az=atan(piece.x,piece.z);
   float above=smoothstep(-.01,1.84,rest.y);
   vec3 wood=diffuseColor.rgb;
   vec3 albedo=wood;
   float gloss=.845,brass=.0;
   float lip=.0,glaze=.0;
   if(market>.0&&role>.5){
    vec2 bench=vec2(rest.z+rest.x*.62,rest.y);
    if(role<3.5){
     bool pole=role==3.;
     bool upright=role==1.;
     vec2 u=bench;
     if(pole){
      u=vec2(az*.073+rest.y*.008+rest.x*.058+rest.z*.136,rest.y+.41*piece.y);
     }else if(!upright){
      u=vec2(rest.y+rest.x*.061,rest.z+rest.x*.491);
     }
     albedo*=saw(u);
     if(upright){
      float ip=abs(piece.x);
      float line=smoothstep(.458,.5,ip);
      float edge=smoothstep(.371,.467,ip)*(.77-.72*line);
      albedo*=(.748+.302*smoothstep(-.47,-.31,piece.y))*(1.-.43*smoothstep(.221,.432,piece.y));
      albedo*=1.-.435*line+.124*edge;
      lip=.078*edge*(.67+piece.x);
     }else if(pole){
      float grain=smoothstep(.406,.5,abs(piece.y));
      albedo*=1.-.294*grain;
      albedo*=.792+.392*above;
     }else{
      float side=abs(piece.y);
      lip=.117*smoothstep(.338,.483,side);
      albedo*=1.-.329*smoothstep(.468,.514,side);
      if(rest.y>.666&&rest.y<.748){
       float top=smoothstep(-.461,.4,piece.y);
       float edge=smoothstep(.295,.449,abs(piece.z))*(1.-smoothstep(.44,.49,abs(piece.z)));
       if(top>.01){
        vec2 mark=vec2(abs(rest.x)-4.795,rest.z-(rest.z>14.?16.:12.));
        float blocked=0.;
        if(rest.x<0.){
         mark.y=abs(mark.y)-.3395;
         if(mark.y>.3395)mark.y-=.679;
         float d=length(mark);
         blocked=.61*(1.-smoothstep(.208,.254,d))+.25*(1.-smoothstep(.241,.445,d));
        }else if(rest.z<14.){
         float potY=abs(mark.y);
         float jarY=min(potY,min(abs(potY-.539),abs(potY-1.078)));
         float d=length(vec2(mark.x-.07,jarY));
         blocked=.619*(1.-smoothstep(.061,.165,d))+.206*(1.-smoothstep(.107,.29,d));
        }else{
         blocked=(1.-smoothstep(.18,.338,abs(mark.x)))*(1.-smoothstep(1.05,1.397,abs(mark.y)))*.529;
        }
        albedo*=1.-top*blocked+edge*.24;
        lip*=1.-top*blocked;
       }
      }
     }
     albedo*=vec3(1.043,.932,.935);
     gloss=.702;
    }else if(role==4.){
     lip=.125*abs(piece.y)+.043;
     gloss=.373;brass=.162;
    }else if(role==5.||role==6.||role==16.){
     // Hemp backing and the scalloped front edge use different fold scales.
     float ripple=2.4*sin(4.41*rest.y+rest.z);
     float fold=cos(rest.z*25.94+ripple*.345);
     float flute=.048*fold-.058*cos(rest.z*13.12+ripple*.17);
     float lightness=1.+thread(bench)*1.27+flute;
     if(role==6.){
      float dy=piece.y+.5;
      float depth=.18+.11*dy;
      float pleat=cos(piece.x*24.91+dy*1.136+sin(piece.x*9.42)*.33);
      lightness+=depth*(.84*pleat-.36*cos(piece.x*12.6))-.217*smoothstep(.335,.498,abs(piece.x));
      lightness*=.992-.276*smoothstep(.17,.476,piece.y);
     }else if(role==5.){
      float border=length(vec2(piece.x,piece.y));
      float seam=1.-smoothstep(.025,.077,abs(border-.856));
      float d=atan(piece.y,piece.x);
      float fade=1.-smoothstep(.055,.186,fwidth(d));
      float stitch=smoothstep(-.069,.452,cos(43.*d));
      lightness+=.33*seam*stitch*fade-.247*smoothstep(.895,1.,border);
      lip=.046*seam*stitch*fade;
     }else lightness-=.188*smoothstep(.38,.51,abs(piece.x));
     albedo*=vec3(1.22,1.19,1.17)*lightness;
     if(role==6.&&rest.x< -5.85&&abs(rest.z-16.)<1.48){
      // Printed panels lie behind the stall. Each dye uses the same weave
      // as the ground cloth so that the print keeps the folds and hem.
      float panel=clamp(floor((17.43-rest.z)/.715),0.,3.);
      vec2 gardenUV=vec2((panel+.5+.977*piece.x)*.25,(piece.y-.018)*1.371+.50);
      vec4 dye=texture2D(herbPrint,gardenUV);
      float central=1.-smoothstep(.327,.364,abs(piece.y-.018));
      float edgeBand=smoothstep(.462,.491,abs(piece.x));
      vec3 clothBase=vec3(.037,.188,.116)*(.934+.16*mod(panel,2.));
      float daylight=.705+.49*(1.-smoothstep(-.41,.29,piece.y));
      albedo=mix(clothBase,dye.rgb,.886*dye.a*central)*lightness*(1.-edgeBand*.29)*daylight;
     }
     gloss=.921;
    }else if(role==7.||role==8.){
     float radius=role==8.?atan(piece.y,piece.x):az;
     float row=floor(rest.y*45.);
     float around=radius*22.+row*3.14159;
     float plait=cos(around);
     float threadSize=sin(rest.y*284.+plait*.91);
     float fade=1.-smoothstep(.84,3.46,fwidth(around));
     float twist=sin(around*2.+threadSize*1.14);
     float lap=.286*plait+.338*threadSize+.14*twist;
     float gap=1.-smoothstep(.21,.62,abs(1.+threadSize));
     float warp=1.-smoothstep(.08,.43,abs(plait+.78));
     albedo*=vec3(1.176,1.148,1.102)*max(.426,1.+fade*(.628*lap-.139*gap-.217*warp));
     lip=.062*max(0.,lap)*fade;
     gloss=.744;
    }else if(role==9.||role==10.){
     vec3 spots=texture2D(pores,piece.xy*.24+rest.xz).rgb-.5;
     albedo*=vec3(1.081,1.021,.932)*(.967+.349*piece.y+.096*spots.z);
     if(role==10.){
      float axis=abs(piece.x+.414*piece.z-.103*piece.y);
      float centre=1.-smoothstep(.022,.078,axis);
      float secondary=piece.y-axis*(.721+.184*piece.y)+.061*spots.x;
      float curl=1.-smoothstep(.03,.53,abs(sin(10.8*secondary)));
      float mask=1.-smoothstep(.025,.114,fwidth(secondary));
      float basal=1.-smoothstep(-1.,.48,piece.y);
      float light=.21*curl*mask*(1.-.826*axis)+.086*cos(8.*secondary);
      albedo*=vec3(.987,1.108,.941)*(1.+light+centre*.451);
      albedo+=vec3(.172,.205,.031)*basal*(.192+.749*centre+.31*curl*mask);
      gloss=.598;
     }else{
      gloss=.358;
      glaze=.191*smoothstep(.24,.87,piece.y);
      albedo*=1.-.364*smoothstep(.85,.99,piece.y);
     }
    }else if(role==11.||role==12.){
     // Pooled pigment at the foot of each jar, spun slip, and a smooth lip.
     float rib=cos(piece.y*178.+.57*sin(8.*az))*(1.-smoothstep(.013,.056,fwidth(piece.y)));
     float thick=smoothstep(.057,.29,piece.y);
     float deep=smoothstep(.851,1.,piece.y);
     float k=texture2D(pores,vec2(az*.31831,piece.y*.425)).g-.5;
     albedo*=vec3(.963,1.141,1.06)*(.694+.47*thick-.185*deep+.009* rib+.063*k);
     gloss=.309+.039*k;glaze=role==11.?.59:.41;
    }else if(role==13.){
     albedo*=vec3(1.16,1.133,1.131)*(1.+1.84*thread(bench)+.089*cos(rest.z*47.+rest.x*19.));
     albedo*=1.-.361*smoothstep(.349,.52,abs(piece.y));
     gloss=.586;
    }else if(role==14.||role==15.){
     albedo*=role==14.?1.04+.149*piece.y:1.+thread(piece.xz)*.64-.364*smoothstep(.798,.944,length(piece.xz));
     gloss=.493;
    }
   }
   diffuseColor.rgb=mix(diffuseColor.rgb,max(albedo,vec3(.003)),market);
  `)
  block(s,'roughnessmap_fragment','roughnessFactor=mix(roughnessFactor,gloss,market);')
  block(s,'metalnessmap_fragment','metalnessFactor=mix(metalnessFactor,brass,market);')
  block(s,'opaque_fragment',`
   // The broad reflected shop opening is fixed to the jar normal and
   // viewer. The real sun still supplies the very narrow second highlight.
   float facing=max(.0,dot(normal,normalize(vViewPosition)));
   float edgeGlow=pow(1.-facing,3.);
   vec3 sheen=vec3(.957,.687,.382)*lip;
   if(glaze>0.){
    vec3 mirror=reflect(-normalize(vViewPosition),normal);
    vec3 portalN=normalize(vec3(-.77,.481,.389));
    float light=max(0.,dot(mirror,portalN));
    float arc=pow(light,27.)+.46*pow(light,121.);
    float line=pow(max(.0,dot(mirror,normalize(vec3(.504,.22,.776)))),9.);
    sheen+=glaze*(vec3(.983,.939,.828)*arc*.624+vec3(.226,.36,.471)*edgeGlow+vec3(.72,.831,.996)*line*.207);
   }
   float shade=smoothstep(.17,.82,length(diffuseColor.rgb));
   vec3 finishLight=outgoingLight+vec3(.98,.894,.857)*sheen;
   finishLight+=diffuseColor.rgb*(.086+.076*above)*vec3(1.,.97,.962);
   if(role==4.)finishLight+=vec3(.33,.192,.076)*edgeGlow;
   if(role==15.)finishLight+=diffuseColor.rgb*.244;
   if(role==5.||role==16.||role==13.)finishLight+=.049*shade*vec3(1.,.896,.792);
   outgoingLight=mix(outgoingLight,finishLight,market);
  `,true)
 })
}
// Skinning uses the original body, hand and eyelid bones. Both the pleats
// and the highlights of the sleeve follow the cloth's undeformed coordinates.
function hanbok(material,brush,fibres,pores){
 const {paint,block}=brush
 paint(material,'neighbors',s=>{
  readMark(s,brush,fibres,pores)
  s.fragmentShader=s.fragmentShader.replace('uniform sampler2D fibres,pores;',line=>line+'\n'+grainFn)
  block(s,'color_fragment',`
   vec3 patchP=cut.xyz;
   float family=floor(cut.w+.5);
   vec3 tint=diffuseColor.rgb;
   float lustre=.823,backlit=0.;
   if(market>.0&&family>20.5){
    if(family==21.){
     // Soften the transition from the hat brim to the cheeks.
     vec2 side=vec2(abs(patchP.x),patchP.y);
     float rouge=length((side-vec2(.582,-.211))*vec2(3.75,5.8));
     float warmth=max(.0,1.-smoothstep(.02,1.,rouge))*smoothstep(.28,.79,patchP.z);
     tint=mix(tint,vec3(1.,.214,.089),.218*warmth);
     tint*=1.-.14*smoothstep(.37,.94,patchP.y);
     lustre=.724;
    }else if(family==22.){
     lustre=.74;tint*=1.048;
    }else if(family==23.){
     vec2 part=vec2((patchP.x+.17*patchP.y*patchP.y-.09*patchP.z)*.396,patchP.y*.246);
     vec3 gleam=texture2D(fibres,part).rgb-.5;
     float stripe=1.-smoothstep(.0,.19,abs(patchP.y+.186*patchP.x*patchP.x-.111));
     tint*=1.+dot(gleam,vec3(.65,.51,.71))+.435*stripe;
     lustre=.431;
    }else if(family==24.||family==25.){
     lustre=.279;
     if(family==24.)tint*=.81+.39*(1.-smoothstep(-.679,.249,patchP.y));
    }else if(family==26.||family==27.||family==28.){
     float u=atan(patchP.x,patchP.z),v=patchP.y;
     bool lower=family==26.;
     float warp=lower?18.:family==27.?8.:6.;
     float chord=u*warp+sin(u*4.+v*2.)*.414;
     float turn=cos(chord),facing=sin(chord);
     float arc=cos(v*18.+3.*turn+2.32*patchP.x)*(1.-smoothstep(.126,.417,v));
     float drops=smoothstep(.14,.76,v);
     float hem=lower?(1.-smoothstep(.175,.201,v)):0.;
     float needle=thread(vec2(u*.159155,v*.718));
     float fine=(1.-smoothstep(.21,2.78,fwidth(chord)));
     float gathered=(.135*turn+.043*facing-.08*cos(2.*chord+v*1.5));
     float pleats=gathered*mix(1.11,.46,drops)*fine;
     float sleeve=cos(v*24.+2.66*sin(u)+.82*turn)*.086;
     float elbows=family==28.?sleeve:.051*arc;
     float ripple=lower?pleats:pleats*.474+elbows;
     tint*=(1.+ripple+needle*.823)*(1.-.228*(1.-smoothstep(.013,.102,v)));
     tint*=1.-(lower?.239:.241)*smoothstep(.886,1.,v);
     lustre=.658-.022*turn;
     backlit=max(0.,turn)*.021*hem;
    }else if(family==29.||family==30.){
     float a=atan(patchP.x,patchP.z);
     float weave=thread(vec2(a*.15915,patchP.y*.693));
     tint*=1.+.91*weave;
     if(family==30.)tint*=1.+.117*cos(a*27.)+.093*sin(patchP.y*115.);
     lustre=.721;
    }else if(family==31.)lustre=.557;
   }
   diffuseColor.rgb=mix(diffuseColor.rgb,tint,market);
  `)
  block(s,'roughnessmap_fragment','roughnessFactor=mix(roughnessFactor,lustre,market);')
  block(s,'opaque_fragment',`
   vec3 lit=outgoingLight;
   float toward=max(0.,dot(normal,normalize(vViewPosition)));
   float fuzzy=pow(1.-toward,3.1);
   if(family==21.||family==22.){
    float shade=1.-smoothstep(.53,1.09,lit.r);
    vec3 bounce=diffuseColor.rgb*vec3(.251,.283,.309);
    lit+=bounce*(.48+.75*shade);
    lit+=vec3(.076,.026,.011)*fuzzy;
    if(family==21.){
     lit+=vec3(.018,.014,.013)*(1.-smoothstep(-.68,.39,patchP.y));
     lit*=1.-.067*smoothstep(.98,1.48,lit.r);
    }
   }else if(family==23.){
    lit+=vec3(.071,.04,.024)*fuzzy;
   }else if(family==24.||family==25.){
    lit+=family==25.?diffuseColor.rgb*.803:vec3(.034,.031,.028)*max(.0,patchP.y);
   }else if(family>25.5){
    lit+=vec3(.987,.842,.699)*backlit;
    lit+=diffuseColor.rgb*vec3(.167,.183,.218);
    lit+=(vec3(.089,.074,.054)+diffuseColor.rgb*.23)*fuzzy;
   }
   outgoingLight=mix(outgoingLight,lit,market);
  `,true)
 })
}
export function merchants(scene,brush,fibres){
 const pores=scene.getObjectByName('혜정교 물결').material.uniforms.grain
 wares(scene.getObjectByName('가판대와 토끼 간판').material,brush,fibres,pores)
 hanbok(scene.getObjectByName('장터 주민').material,brush,fibres,pores)
 const ground=scene.getObjectByName('발밑 그늘').material
 ground.uniforms.market=brush.power
 ground.fragmentShader='uniform float market;\n'+ground.fragmentShader.replace('.46*v*v','mix(.46*v*v,.564*v*v+.196*v,market)')
}
