// Baby down, wing coverts and flight feathers. All grain is anchored to
// the rest coordinates of the instanced pieces, including the moving bill.
import * as T from '../lib/three.module.js'
function identify(mesh,index){
 const colours=mesh.instanceColor
 const roles=new T.InstancedBufferAttribute(new Uint8Array(mesh.count),1)
 const ink=new T.Color()
 for(let i=0;i<mesh.count;i++){
  const c=ink.fromBufferAttribute(colours,i).getHex()
  let tag=index===0?1:index===3?3:0
  if([0xf78613,0xffb52a,0x9c381b,0xf27310].includes(c))tag=4
  else if(c===0x25151b||c===0x572416)tag=5
  else if(c===0xc57435||c===0xfffffa||c===0xffedbb)tag=6
  else if(c===0xff8960||c===0xf1834b)tag=7
  else if(c===0xda2227||c===0xd02d26)tag=8
  roles.setX(i,tag)
 }
 mesh.geometry.setAttribute('colourway',roles)
}
export function nest(world,{paint,power,at,block},fibres){
 const groups=world.children.filter(o=>o.isInstancedMesh)
 const birds=groups[0],shadows=groups[2].material
 for(const [i,b] of groups.entries())if(!b.material.transparent&&b.material===birds.material)identify(b,i)
 shadows.uniforms.market=power
 shadows.vertexShader='varying float sole;\n'+shadows.vertexShader.replace('shade=instanceMatrix[1][1];',`
   shade=instanceMatrix[1][1];
   sole=step(1.224*length(instanceMatrix[0].xyz),length(instanceMatrix[2].xyz));
 `)
 shadows.fragmentShader='uniform float market;varying float sole;\n'+shadows.fragmentShader.replace('float alpha=.518*shade*t*t;',`
   float alpha=.518*shade*t*t;
   float w=1.-smoothstep(.164,1.,length(st));
   float snug=1.-smoothstep(.306,1.,length(st));
   float featherShade=.518*w*w+.219*w+.053*t;
   alpha=mix(alpha,shade*mix(featherShade,snug*1.121,sole),market);
 `)
 paint(birds.material,'plume',s=>{
  Object.assign(s.uniforms,{market:power,fibres})
  const common='varying vec2 nature; varying vec3 bud;\n'
  s.vertexShader=common+'attribute float colourway;\n'+s.vertexShader
  s.fragmentShader=common+'uniform float market;uniform sampler2D fibres;\n'+s.fragmentShader
  at(s,'vertexShader','#include <begin_vertex>',`
   nature=vec2(colourway,length(instanceMatrix[0].xyz));
   bud=position;
  `)
  block(s,'color_fragment',`
   float typeBird=floor(nature.x+.5);
   bool coat=typeBird==1.||typeBird==3.;
   float baby=1.-smoothstep(.139,.175,nature.y);
   float scute=0.,filament=0.,featherGloss=0.;
   vec3 husk=diffuseColor.rgb;
   vec2 quill=downUV.xy;
   if(market>0.&&typeBird==1.){
    vec2 p=bud.xy;
    vec2 flow=vec2(atan(p.x,p.y+.51)*.31830989,length(p+vec2(0.,.51))*.921+.26*bud.z);
    vec3 down=texture2D(fibres,flow).rgb-.5;
    filament=down.x+.59*down.y+.53*down.z;
    float aa=smoothstep(.012,.44,abs(bud.x));
    vec2 grid=quill*vec2(19.,8.);
    float offset=floor(grid.y);
    float ux=fract(grid.x+offset*.5)-.5;
    float edge=fract(grid.y)-.182-1.19*ux*ux;
    float shaft=(1.-smoothstep(.012,.071,abs(ux)))*smoothstep(.09,.36,edge);
    float barbs=sin(ux*51.+edge*26.);
    float coarse=(1.-smoothstep( .082,.391,fwidth(grid.y)))*(1.-smoothstep(.22,.94,bud.z));
    scute=(exp(-73.*edge*edge)*.329-.082*shaft-.028*barbs-.074*exp(-52.*pow(abs(edge-.196),2.)));
    husk*=1.+clamp(filament,-.67,.67)*mix(.21,.275,baby)*(.66+.34*aa)-coarse*scute*(1.-baby*.76);
    husk*=vec3(1.,.963,.913)*(.894+.107*bud.y);
   }
   if(market>0.&&typeBird==3.){
    float halfBlade=abs(bud.x);
    float spine=1.-smoothstep(.014,.101,halfBlade);
    float lengthwise=bud.z-.64*halfBlade;
    vec3 brush=texture2D(fibres,vec2(lengthwise*.254,halfBlade*.29)).rgb-.5;
    float detail=1.-smoothstep(.061,.219,fwidth(lengthwise));
    float bristle=(.58*brush.r+.42*brush.g)*.47;
    float tip=smoothstep(.16,.98,bud.z);
    float seam=(1.-smoothstep(.009,.11,abs((bud.z-.49)+.32*bud.x*bud.x)));
    husk*=.827+bristle*detail+spine*.172+tip*.43-.096*seam+.078*bud.x;
    husk=mix(husk,vec3(1.,.662,.236),.088*tip);
    featherGloss=spine*.052+tip*.036;
   }
   if(typeBird==4.)husk*=vec3(1.,.93,.81)*(.86+.21*bud.y);
   if(typeBird==5.)husk*=vec3(.74,.713,.88);
   if(typeBird==7.)husk=mix(vec3(.924,.173,.071),vec3(.986,.479,.243),length(bud.xy));
   if(typeBird==8.)husk*=vec3(.968,.95,.98)*(.85+.163*bud.y);
   diffuseColor.rgb=mix(diffuseColor.rgb,max(husk,vec3(.001)),market);
  `)
  block(s,'roughnessmap_fragment',`
   if(typeBird>3.)roughnessFactor=mix(roughnessFactor,typeBird==5.?.3:typeBird==8.?.604:.494,market);
  `)
  block(s,'opaque_fragment',`
   vec3 plumage=outgoingLight;
   if(coat){
    float edgeLight=(1.-smoothstep(.02,.59,abs(dot(normal,normalize(vViewPosition)))));
    float shine=.49+.51*max(.0,normal.y);
    float lock=.5+clamp(.7*filament,-.38,.45);
    plumage+=vec3(1.,.721,.252)*(edgeLight*shine*(.17+lock*.21)+featherGloss);
    plumage*=1.-.088*smoothstep(.766,1.32,plumage.r);
    plumage*=.99+.083*bud.y;
   }
   if(typeBird==5.)plumage+=vec3(.041,.049,.072)*smoothstep(.062,.66,bud.y)*max(.0,bud.z);
   if(typeBird==6.)plumage+=diffuseColor.rgb*.427;
   if(typeBird==4.)plumage+=vec3(.127,.044,.015)*max(.0,bud.y);
   outgoingLight=mix(outgoingLight,plumage,market);
  `,true)
 })
}
