// Aha Jumping · DdukDak 04. Semi-flat visor, mirrored T rest pose, paired gloves. GPU portrait and suit.
import {spinup} from '../06_Acting/motion.js';
const {min,max}=Math,clamp=(x,a,b)=>min(max(x,a),b);
const meshURL = new URL('./actor.bin', import.meta.url);
const posterURL = new URL('./poster.webp', import.meta.url);
const vertex = `#version 300 es
precision highp float;
layout(location=0) in vec3 position;
layout(location=1) in vec3 normal;
layout(location=2) in float ao;
layout(location=3) in vec2 tags;
uniform mat4 bones[14];
uniform vec3 crop;

mat3 rx(float t){
 float c=cos(t),s=sin(t);
 return mat3(1.,0.,0.,0.,c,s,0.,-s,c);
}
mat3 ry(float t){
 float c=cos(t),s=sin(t);
 return mat3(c,0.,-s,0.,1.,0.,s,0.,c);
}
mat3 rz(float t){
 float c=cos(t),s=sin(t);
 return mat3(c,s,0.,-s,c,0.,0.,0.,1.);
}
// Four independent channels in thumb, index, middle, outer order.
// Motion and the renderer use screen-left / screen-right throughout.
layout(location=4) in vec3 slopeIn;
uniform vec4 fingersL, fingersR;
uniform vec2 spread;
void grasp(inout vec3 pt,inout vec3 norm,bool left){
 float s=left?-1.:1.;
 vec3 basis=vec3(s,1.,1.),center=vec3(.877,-.218,.016);
 vec3 p=pt*basis-center;
 vec3 n=norm*basis;
 vec4 f=clamp(left?fingersL:fingersR,0.,1.);
 float v=clamp(left?spread.x:spread.y,0.,1.);
 float thumb=ao;
 // The webbing of the palm is shared. Finger roots taper into this common area.
 float rootBlend=smoothstep(.151,.242,p.x);
 float index=smoothstep(.012+.034*rootBlend,.084-.033*rootBlend,p.y);
 float outer=smoothstep(.014+.035*rootBlend,.088-.033*rootBlend,-p.y);
 float middle=1.-index-outer;
 float curl=dot(f.yzw,vec3(index,middle,outer));
 float close=curl;
 float flex=smoothstep(.093,.182,p.x);
 float z=p.z*(1.-.227*close*flex);
 // Integrate a curling arc. Preserve the fingertip as a soft, rigid pad.
 float start=.156-.012*outer;
 float width=clamp(p.x-start,0.,.18);
 float k=close*(16.35+outer*.43);
 float angle=k*width;
 float centerX=k<.02?width:sin(angle)/k;
 float centerZ=k<.02?.5*k*width*width:(1.-cos(angle))/k;
 mat3 roll=ry(-angle);
 vec3 curled=vec3(0.,p.y,0.);
 curled.x=min(p.x,start)+centerX;
 curled.z=centerZ;
 curled+=roll*vec3(max(0.,p.x-start-.18),0.,z);
 vec3 tangent=roll*n;
 float wrap=min(f.y,min(f.z,f.w))*smoothstep(.095,.25,p.x);
 curled.y*=1.-.158*wrap;
 float swing=(.216*index-.119*middle-.065*outer)*v*(1.-close)*smoothstep(.148,.248,p.x);
 vec3 root=vec3(.168,.092*(index-outer),0.);
 curled=root+rz(swing)*(curled-root);
 tangent=rz(swing)*tangent;
 // Thumb opposition is independent of the three curls.
 float oppose=f.x;
 vec3 pivot=vec3(.087,.076,.073);
 float up=(1.-f.x)*smoothstep(.37,.97,f.y);
 mat3 across=rx(1.88*oppose*thumb)*rz(.40*up*thumb);
 vec3 slide=vec3(-.059,-.013,.044-.036*(1.-f.z))*oppose+vec3(.0,.028,-.012)*up;
 vec3 surface=mix(curled,p,thumb);
 pt=(center+pivot+across*(surface-pivot)+slide*thumb)*basis;
 // Differential of the rotation and slide with respect to weight. The
 // adjugate transports the normal through this rank-one deformation.
 vec3 grad=slopeIn*basis*.25;
 vec3 axis=vec3(1.88*oppose,0.,0.)+rx(1.88*oppose*thumb)[2]*(.40*up);
 vec3 delta=transpose(across)*(slide+cross(axis,across*(surface-pivot)))+p-curled;
 vec3 baseN=mix(tangent,n,thumb);
 vec3 adjustedN=baseN*(1.+dot(delta,grad))-grad*dot(baseN,delta);
 norm=normalize(across*adjustedN)*basis;
}

out vec3 N, P, local;
flat out int part;
out float visibility;
flat out int mat;
// Bend a continuous sleeve or a leg. The shoulder/hip and cuff/boot each
// have a rigid zone. Between them the section follows an integrated tangent,
// retaining its thickness even through elbow flexion and forearm twist.
vec3 qturn(vec4 q,vec3 v){
 return v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v);
}
void hinge(mat4 A,mat4 B,vec3 center,vec3 direction,float h,vec3 pt,vec3 normalIn){
 vec3 d=normalize(direction);
 float y=dot(pt-center,d);
 if(abs(y)>=h){
  mat4 M=(y<0.)?A:B;
  P=(M*vec4(pt,1.)).xyz;
  N=mat3(M)*normalIn;
  return;
 }
 // Two-bone weight, C1 at both ends. The integral keeps the centerline
 // tangent continuous and prevents the usual crease or S-curve at the hinge.
 float u=0.5+0.5*y/h;
 float a=min(u,1.-u);
 float s=a<.2?2.5*a*a:1.25*(a-.1);
 float f=u<=.5?s:1.-s;
 float slope=min(5.*a,1.25)*(.5/h);
 float area=a<.2?(2.5/3.)*a*a*a:.625*(a-.1)*(a-.1)+1./480.;
 float dist=2.*h*area+max(0.,y);
 mat3 parent=mat3(A);
 // The inspector may add a uniform zoom to the whole pose.
 mat3 offset=transpose(parent)*mat3(B)*(1./max(.00001,dot(parent[0],parent[0])));
 // Relative rotation is limited to well below 180 degrees by the rig.
 vec4 q=normalize(vec4(offset[1].z-offset[2].y,offset[2].x-offset[0].z,
                       offset[0].y-offset[1].x,1.+offset[0].x+offset[1].y+offset[2].z));
 vec4 blend=mix(vec4(0.,0.,0.,1.),q,f);
 vec4 unitQ=normalize(blend);
 vec3 radial=pt-center-y*d;
 vec3 axisDelta=offset*d-d;
 vec3 centerline=center+y*d+axisDelta*dist;
 P=(A*vec4(centerline+qturn(unitQ,radial),1.)).xyz;
 // Apply the analytic inverse transpose of this bend's Jacobian, so
 // directional highlights remain continuous around moving elbows and knees.
 vec3 omega=q.xyz*(2.*slope/dot(blend,blend));
 vec3 tangent=qturn(vec4(-unitQ.xyz,unitQ.w),d+axisDelta*f)+cross(omega,radial);
 vec3 delta=tangent-d;
 vec3 adjusted=normalIn-d*(dot(delta,normalIn)/max(.25,dot(d,tangent)));
 N=parent*qturn(unitQ,normalize(adjusted));
}

void main() {
  part=int(tags.x+0.5);
  mat4 M=bones[part];
  mat=int(tags.y+0.5);
  local=position/20000.;
  if(mat==5)local.z+=.017;
  vec3 pt=local,coord=normal;
  if(mat==19)grasp(pt,coord,part==3);
  if(part==2)hinge(M,bones[10],vec3(-.613,-.218,.016),vec3(-1.,0.,0.),.218,pt,coord);
  else if(part==4)hinge(M,bones[11],vec3(.613,-.218,.016),vec3(1.,0.,0.),.218,pt,coord);
  else if(part==6)hinge(M,bones[12],vec3(-.199,-.928,0.),vec3(-.094,-.297,0.),.14,pt,coord);
  else if(part==8)hinge(M,bones[13],vec3(.199,-.928,0.),vec3(.094,-.297,0.),.14,pt,coord);
  else {
    P=(M*vec4(pt,1.)).xyz;
    N=mat3(M)*coord;
  }
  visibility=ao;
  if(mat==19){
    float d=abs(local.x)-.877;
    visibility=.46+.54*smoothstep(-.026,.1,d);
    visibility*=1.-.124*(1.-smoothstep(.003,.023,abs(abs(local.y+.218)-.055)))*(1.-smoothstep(.015,.084,abs(d-.214)));
  }
  // Long lens, 2.782 m silhouette, 3.278 m square viewport.
  float depth=1.-P.z*.068;
  gl_Position=vec4(P.xy/1.639,-P.z*.285,depth);
  gl_Position.xy=(gl_Position.xy-crop.xy*gl_Position.w)*crop.z;
}`;
const fragment = `#version 300 es
precision highp float;
in vec3 N,P,local;
flat in int part;
in float visibility;
flat in int mat;
uniform float daylight;
uniform vec4 face, mood, lips;
out vec4 outColor;
// Character colors are baked in linear space. Ambient occlusion and procedural yarn detail
// are object anchored, so they do not slide around under the cabin light during a gesture.
const float pi=3.14159265;
const vec3 gold=vec3(1.,.45,.094), sky=vec3(.23,.62,1.);
const vec3 dye[22]=vec3[22](
 vec3(.885,.920,.95),vec3(.037,.616,.376),vec3(1.,.537,.016),
 vec3(.016,.027,.060),vec3(.011,.153,.11),vec3(.004,.005,.021),
 vec3(.83,.362,.071),vec3(.048,.94,1.),vec3(.071,.137,.19),
 vec3(.73,.28,.027),vec3(.018,.055,.14),
 vec3(.032,.458,.289),vec3(.027,.507,.32),vec3(.82,.854,.88),
 vec3(.802,.851,.88),vec3(.875,.91,.94),vec3(.016,.357,.24),
 vec3(.012,.412,.285),vec3(.02,.565,.38),vec3(.033,.511,.332),
 vec3(.021,.552,.37),vec3(.024,.39,.27));
float sq(float x){return x*x;}
float sat(float x){return clamp(x,0.,1.);}
float pow5(float x){return x*x*x*x*x;}
float spot(vec3 r,vec3 pos,float power){return pow(sat(dot(r,normalize(pos))),power);}
float hatch(float s){return 1.-smoothstep(.32,.49,abs(fract(s)-.5));}
float rule(float d,float w,float aa){return 1.-smoothstep(w-aa,w+aa,abs(d));}
float band(float d,float w,float aa){return 1.-smoothstep(w-aa,w+aa,d);}
float spec(vec3 r,vec3 L,float width){
 float f=1.-sat(dot(r,L));
 return sq(width/(width+f));
}
float lamp(vec3 R,vec3 L,vec2 size,float feather){
 vec3 X=normalize(cross(vec3(0.,1.,0.),L)),Y=cross(L,X);
 float front=sat(dot(R,L)); vec2 p=abs(vec2(dot(R,X),dot(R,Y)))-size;
 float sd=length(max(p,vec2(0.)))+min(max(p.x,p.y),0.);
 return (1.-smoothstep(-feather,feather,sd))*front;
}
vec3 outputGrade(vec3 x){
 x=max(x,vec3(0.));
 vec3 c=(x*(2.35*x+.053))/(x*(2.29*x+.667)+.175);
 return pow(clamp(c,0.,1.),vec3(1./2.21));
}
float curveMark(vec2 p,float w){
 return length(vec2(p.x-clamp(p.x,-w,w),p.y));
}
vec3 glass(vec3 n,vec3 V,vec3 R,float aa){
 // The light elements sit behind curved glass. An eye can trace a surface or
 // smile into an arc before the body catches up with the child's point of view.
 float opening=clamp(face.z,.001,1.17), marvel=mood.x, joy=mood.y;
 float smirk=smoothstep(.10,.66,lips.z);
 vec2 q=local.xy-vec2(face.x*.051,.295+face.y*.043);
 vec2 eye=vec2(abs(q.x)-.238,q.y);
 float rx=.078*(1.+.092*marvel);
 float ry=.142*(1.+.088*marvel)*opening;
 float z=max(.010,ry*(1.-smirk*.81));
 float arch=smirk*(.022-.033*sq(eye.x/.078));
 vec2 ep=eye-vec2(0.,arch);
 float e=(length(ep/vec2(rx,z))-1.)*min(z,rx);
 float lid=curveMark(vec2(eye.x,eye.y-.014+sq(eye.x)*4.5),.062)-.015;
 e=mix(lid,e,smoothstep(.10,.38,opening)*(1.-smoothstep(.19,.98,smirk)));
 float roundVowel=sat(lips.x),wide=sat(lips.y),squeeze=sat(lips.w),voice=sat(face.w);
 float mouth=.016+.049*voice+.006*joy+.009*marvel+.011*roundVowel;
 float mw=.080+.010*joy+.011*wide-.044*roundVowel-.016*marvel;
 mw=max(.031,mw);
 float mh=mix(mouth,.011,squeeze);
 mw=max(mw,.81*mh);
 vec2 p=local.xy-vec2(.016*face.x,.150-.014*voice+.009*face.y);
 float curl=(.013+.019*joy)*(1.-roundVowel)*(1.-marvel*.67);
 p.y-=sq(min(abs(p.x/mw),1.))*curl;
 float b=(length(p/vec2(mw,mh))-1.)*min(mw,mh);
 b=mix(b,curveMark(p,mw-.004)-.010,smoothstep(.65,1.,squeeze));
 float d=min(b,e);
 vec3 lcd=vec3(.0026,.0059,.017)+vec3(.007,.009,.016)*smoothstep(.04,.62,local.y);
 lcd+=vec3(.008,.019,.035)*(1.-smoothstep(.09,.52,.4-abs(local.y-.32)));
 float depth=pow5(1.-sat(dot(n,V)));
 vec3 c=lcd+sky*(.002+.042*depth);
 float bl=band(d,0.,aa);
 vec3 glow=mix(vec3(.004,.474,.886),vec3(.069,1.15,1.50),smoothstep(-.12,.154,q.y));
 vec2 glint=vec2(q.x-sign(q.x)*.238,q.y);
 float big=length(glint-vec2(-.022,.057));
 float little=length(glint-vec2(.026,.017));
 float spark=(band(big,.020,aa*.91)+.36*band(little,.008,aa))*smoothstep(.63,.93,opening)*(1.-smoothstep(.04,.32,smirk));
 glow+=vec3(1.49,1.13,.70)*spark;
 // A trace of light behind each glyph keeps the edges crisp at small sizes.
 c+=vec3(.001,.021,.034)*exp2(-max(0.,d)*48.);
 c+=vec3(.001,.062,.069)*exp2(-max(0.,d)*145.);
 c=mix(c,glow,bl);
 // Studio soft box, overhead LED panel and the moving sunrise reflected in the visor.
 vec3 strip=normalize(vec3(-.58,.64,.68));
 c+=vec3(.046,.067,.112)*lamp(R,strip,vec2(.58,.171),.09);
 c+=vec3(.032,.042,.069)*lamp(R,strip,vec2(.47,.113),.025);
 c+=vec3(.029,.044,.078)*spec(R,normalize(vec3(.14,.81,.7)),.26);
 c+=vec3(.056,.086,.105)*lamp(R,normalize(vec3(.95,.16,.23)),vec2(.092,.43),.091);
 c+=vec3(.043,.072,.092)*lamp(R,normalize(vec3(-.94,.03,.15)),vec2(.072,.41),.08);
 // Reflection follows the mirrored viewing direction, compressed below the mouth.
 float x=local.x;
 float rimY=.038+.045*daylight-.053*sq(x*2.45)+.018*R.y;
 float horizon=(local.y-rimY)*4.4;
 float fade=smoothstep(.18,.99,daylight);
 float clear=smoothstep(.018,.094,d);
 float inGlass=smoothstep(-.44,.21,R.z)*(1.-smoothstep(-.229,-.078,local.x))*clear;
 c+=inGlass*fade*(sky*(.18*rule(horizon,.009,.017+aa*3.)+.068*exp2(-abs(horizon)*8.))
                     +vec3(.008,.027,.078)*(1.-smoothstep(-.04,.028,horizon)));
 vec2 uv=vec2((local.x+.274-.07*R.x)*1.81,horizon);
 float sol=exp2(-dot(uv,uv)*69.);
 c+=inGlass*fade*gold*(.26*sol+.98*sq(sq(sol))+.079*exp2(-length(uv)*4.));
 c+=daylight*vec3(.037,.014,.002)*smoothstep(.26,.9,R.x);
 c+=vec3(.16,.22,.24)*spot(R,vec3(-.7,.77,.28),87.);
 return c;
}
void main(){
 vec3 n=normalize(N),V=normalize(vec3(0.,0.,14.7)-P);
 float aa=clamp(length(fwidth(local))*.47,.0005,.034);
 vec3 R=reflect(-V,n);
 if(mat==5){outColor=vec4(outputGrade(glass(n,V,R,aa)),1.);return;}
 float metal=float(mat==6||mat==8);
 bool cloth=mat>=11&&mat<=16||mat==19||mat==21;
 vec3 albedo=dye[mat];
 vec3 L=normalize(vec3(.63,.87,.74));
 vec3 edge=normalize(vec3(-.86,.22,-.52));
 vec3 key2=normalize(vec3(.89,.56-.33*daylight,-.71));
 float occl=mix(.19,1.,smoothstep(.07,1.,visibility));
 float width=mix(.027,.014,metal);
 if(part==0){
  occl*=.97-.29*smoothstep(-.48,-.084,local.y);
  if(mat==13||mat==15){
   float dist=length((local.xy-vec2(-.246,-.466))*vec2(1.14,1.));
   occl*=1.-.41*band(dist,.112,.028)*smoothstep(.17,.32,local.z);
  }
 }
 if(mat==0&&part==1){
  occl*=1.-.34*smoothstep(.4,.64,local.y)*smoothstep(.1,.505,local.z);
 }
 // Anti-aliased twill, a soft seam shadow and alternating embroidery dashes.
 vec2 uv=local.xy+vec2(.38,.53)*local.z;
 float weave=sin(dot(uv,vec2(372.,-315.)))*sin(dot(uv,vec2(329.,412.)));
 float micro=1.-smoothstep(.003,.009,aa);
 float w=micro*weave;
 float fiber=micro*sin(dot(uv,vec2(-782.,603.)));
 if(cloth){
  width=.125+.023*w;
  albedo*=1.+.066*w+.026*fiber;
 }
 if(mat==18){
  vec2 receiver=local.yz-vec2(.307,.074);
  float radius=length(receiver);
  albedo=mix(vec3(.854,.90,.929),vec3(.14,.214,.27),smoothstep(.108-aa,.11+aa,radius));
  albedo=mix(albedo,vec3(.028,.57,.452),rule(radius-.096,.007,aa));
  albedo=mix(albedo,vec3(.118,.751,.683),band(radius,.021,aa));
  metal=rule(radius-.115,.007,aa);
 }
 if(mat==11){
  vec2 vent=local.yz-vec2(.886,.025);
  float r=length(vent);
  albedo*=1.-.51*band(r,.023,aa)+.24*rule(r-.033,.007,aa);
  albedo=mix(albedo,vec3(.024,.077,.069),band(r,.016,aa));
  // Cap panels meet at the top button. The rolled edge has two rows of stitches.
  vec2 viz=vec2(abs(local.x),local.z+.006);
  float seam=dot(viz,vec2(.683,-.731));
  float trim=local.y-.680;
  float along=atan(local.y-.698,length(viz))*.578;
  float stitches=hatch(along*38.+.06);
  float hem=hatch(atan(viz.x,viz.y)*23.);
  float alpha=1.-smoothstep(.007,.022,aa);
  albedo*=1.-.36*rule(seam,.004,aa+.002)-.16*rule(seam,.012,aa+.004);
  albedo+=vec3(.044,.108,.079)*rule(abs(seam)-.015,.003,aa)*mix(.30,stitches,alpha);
  albedo*=1.-.193*rule(trim,.005,aa+.002);
  albedo+=vec3(.04,.095,.083)*rule(trim-.009,.0027,aa)*mix(.24,hem,alpha);
  albedo*=mix(1.,.85,smoothstep(.01,.03,seam));
 }
 if(mat==12){
  float r=length(vec2(local.x/.617,(local.z-.54)/.373));
  float stitch=hatch(atan(local.x,local.z-.52)*19.);
  float top=smoothstep(.639,.698,local.y+sq(local.x)*.086);
  albedo*=mix(.36,1.,top);
  albedo*=1.-.18*rule(r-.907,.009,aa*2.);
  albedo+=vec3(.074,.124,.102)*rule(r-.92,.008,aa*2.)*stitch;
  albedo*=1.-.15*rule(r-.834,.008,aa*2.);
 }
 if(mat==2&&part==1){
  albedo*=1.+.114*fiber;
  width=.093;
 }
 if(mat==16)albedo*=.94+.06*sin(89.*local.x);
 if(mat==13){
  if(part==0){
   float hem=local.y+.846;
   float front=abs(local.x)-.09;
   float trim=min(abs(hem),abs(front));
   albedo*=1.-.124*rule(trim,.003,aa+.002);
   albedo*=1.-.102*rule(trim-.009,.002,aa+.001)*hatch((local.y+local.x)*36.);
  }else{
   float edgeD=abs(local.x)-.866;
   float cuff=rule(edgeD+.051,.019,aa);
   albedo=mix(albedo,vec3(.034,.424,.304),cuff);
   albedo*=1.-.18*rule(edgeD+.083,.003,aa+.001);
   albedo=mix(albedo,vec3(.04,.255,.19),rule(edgeD+.017,.004,aa));
  }
 }
 if(mat==14){
  vec2 q=vec2(abs(local.x)-.267,local.y+.664);
  float h=local.y+.599+q.x*.057;
  vec2 inner=abs(q*vec2(1.10,1.))-.063;
  float border=length(max(inner,vec2(0.)))+min(max(inner.x,inner.y),0.)-.032;
  albedo*=1.-.32*rule(h,.006,aa+.005);
  albedo*=1.-.25*rule(border,.0035,aa)*hatch((q.x+q.y)*43.);
  albedo=mix(albedo,vec3(.036,.47,.309),rule(h-.022,.009,aa)*smoothstep(.046,.087,q.x));
 }
 if(mat==17){
  float tread=rule(fract((local.z+abs(local.x)*.38)*12.)-.5,.123,aa*9.);
  albedo*=1.-.27*tread*smoothstep(1.343,1.386,-local.y);
 }
 float facing=sat(dot(n,V)),rim=1.-facing;
 float diff=max(.0,.90*dot(n,L)+.10);
 float kick=sat(dot(n,key2)),cool=sat(dot(n,edge));
 float up=sat(n.y*.5+.5),bounce=sat(dot(n,normalize(vec3(.10,-.95,.26))));
 vec3 fill=mix(vec3(.038,.043,.105),vec3(.133,.194,.266),up)+vec3(.036,.075,.121)*sat(dot(n,normalize(vec3(-.42,.7,.45))));
 fill+=vec3(.050,.043,.082)*bounce+vec3(.05,.042,.026);
 vec3 source=vec3(1.125,1.018,.866)*diff*(1.-.33*daylight);
 vec3 back=(vec3(.79,.44,.2)+daylight*vec3(2.65,.96,.31))*sq(kick);
 vec3 hair=vec3(.067,.477,1.08)*sq(cool);
 vec3 scatter=daylight*vec3(.85,.281,.088)*sq(sat(dot(n,normalize(vec3(.97,.28,.066)))));
 vec3 c=albedo*(fill+hair+(source+back+scatter)*occl)*(occl*(1.-metal*.77));
 vec3 h=vec3(1.,.96,.89)*(.23*spec(R,L,width)+.10*spec(R,L,.17));
 h+=sky*(.52*spec(R,edge,width)+.39*spec(R,edge,.171));
 h+=vec3(.42,.77,1.)*.183*spec(R,normalize(vec3(-.54,.87,.49)),.053);
 h+=vec3(1.,.65,.284)*(1.07+daylight*1.76)*spec(R,key2,width);
 h+=vec3(.99,.54,.24)*(.48+daylight)*spec(R,key2,.14);
 h+=vec3(.29,.35,.62)*.22*spec(R,normalize(vec3(-.35,-.83,-.34)),.086);
 // Subtle silk edge on the fabric and a satin metal rim on the instruments.
 if(cloth)h*=.069+.121*rim+.024*w;
 if(mat==2)h*=.337;
 if(metal>.0)h*=albedo*2.8+vec3(.28);
 c+=h*occl;
 c+=occl*mix(vec3(.052,.152,.234),vec3(.56,.23,.097),smoothstep(-.39,.7,n.x))
    *(.175*rim+.45*sq(rim))*(cloth?.76:1.);
 if(mat==18)c+=vec3(.0,.46,.53)*rule(length(local.yz-vec2(.307,.074))-.096,.005,aa)*mood.w;
 if(mat==7)c+=vec3(.018,.43,.53)*(.62+.52*mood.w);
 if(mat==2)c+=vec3(.043,.016,.0);
 outColor=vec4(outputGrade(c),1.);
}
`;

function program(gl){
  const pipeline=gl.createProgram();
  for (const [type,code] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]) {
    const sh=gl.createShader(type);
    gl.shaderSource(sh,code);gl.compileShader(sh);
    if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(sh));
    gl.attachShader(pipeline,sh);gl.deleteShader(sh);
  }
  gl.linkProgram(pipeline);
  if(!gl.getProgramParameter(pipeline,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(pipeline));
  gl.useProgram(pipeline);
  return pipeline;
}
// Surface derivative of the glove weight. Calculated once after upload.
// Surface tangents define the smooth normal during thumb opposition.
function gloveSlopes(bytes,verts,count){
  const index=new Uint16Array(bytes,16+verts*12,count);
  const data=new Uint8Array(bytes,16,verts*12), points=new Int16Array(bytes,16,verts*6);
  const sum=new Float32Array(verts*4);
  const packed=new Int8Array(verts*3);
  const add=(i,x,y,z,a)=>{
    const k=4*i;
    sum[k]+=x;sum[k+1]+=y;sum[k+2]+=z;sum[k+3]+=a;
  };
  for(let t=0;t<count;t+=3){
    const i=index[t];
    if(data[i*12+11]!==19)continue;
    const j=index[t+1],k=index[t+2];
    const p=i*6,q=j*6,r=k*6;
    const x=points[q]-points[p],y=points[q+1]-points[p+1],z=points[q+2]-points[p+2];
    const u=points[r]-points[p],v=points[r+1]-points[p+1],w=points[r+2]-points[p+2];
    const nx=y*w-z*v,ny=z*u-x*w,nz=x*v-y*u;
    const area=Math.sqrt(nx*nx+ny*ny+nz*nz);
    if(area===0)continue;
    const a=(data[12*j+9]-data[12*i+9])*(20000/255)/area;
    const b=(data[12*k+9]-data[12*i+9])*(20000/255)/area;
    const dx=a*(v*nz-w*ny)+b*(ny*z-nz*y);
    const dy=a*(w*nx-u*nz)+b*(nz*x-nx*z);
    const dz=a*(u*ny-v*nx)+b*(nx*y-ny*x);
    add(i,dx,dy,dz,area);add(j,dx,dy,dz,area);add(k,dx,dy,dz,area);
  }
  for(let i=0;i<verts;i++){
    const a=sum[4*i+3];
    if(a>0)for(let j=0;j<3;j++)packed[3*i+j]=clamp(Math.round(sum[i*4+j]*4/a),-127,127);
  }
  return packed;
}

function stage(gl,bytes){
  const [tag,verts,count,scale]=new Uint32Array(bytes,0,4);
  if(tag!==0x01014444||scale!==20000||16+verts*12+count*2!==bytes.byteLength)throw new Error('Unrecognized DdukDak mesh');
  const pipeline=program(gl);
  const buffer=gl.createBuffer(), elements=gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
  gl.bufferData(gl.ARRAY_BUFFER,new Uint8Array(bytes,16,verts*12),gl.STATIC_DRAW);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,elements);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(bytes,16+verts*12,count),gl.STATIC_DRAW);
  for(const [loc,size,type,norm,offs] of [[0,3,gl.SHORT,false,0],[1,3,gl.BYTE,true,6],[2,1,gl.UNSIGNED_BYTE,true,9],[3,2,gl.UNSIGNED_BYTE,false,10]]){
    gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,size,type,norm,12,offs);
  }
  const slopes=gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER,slopes);
  gl.bufferData(gl.ARRAY_BUFFER,gloveSlopes(bytes,verts,count),gl.STATIC_DRAW);
  gl.enableVertexAttribArray(4);gl.vertexAttribPointer(4,3,gl.BYTE,false,3,0);
  gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
  const loc=k=>gl.getUniformLocation(pipeline,k);
  const B=loc('bones[0]'),F=loc('face'),M=loc('mood'),D=loc('daylight'),K=loc('lips'),GL=loc('fingersL'),GR=loc('fingersR'),V=loc('spread'),C=loc('crop');
  gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);
  gl.clearColor(0,0,0,0);
  return {
    draw:({bones,crop,face,mood,daylight,lips,gloves=[0,0],fingers,spread=[0,0]})=>{
      gl.viewport(0,0,gl.drawingBufferWidth,gl.drawingBufferHeight);
      gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
      gl.uniformMatrix4fv(B,false,bones);gl.uniform4fv(F,face);gl.uniform4fv(M,mood);gl.uniform1f(D,daylight);gl.uniform4fv(K,lips);
      if(fingers?.length===8){
        gl.uniform4f(GL,fingers[0],fingers[1],fingers[2],fingers[3]);
        gl.uniform4f(GR,fingers[4],fingers[5],fingers[6],fingers[7]);
      }else{
        const [l,r]=gloves;
        gl.uniform4f(GL,l,l,l,l);gl.uniform4f(GR,r,r,r,r);
      }
      gl.uniform2fv(V,spread);gl.uniform3fv(C,crop);
      gl.drawElements(gl.TRIANGLES,count,gl.UNSIGNED_SHORT,0);
    },
    destroy:()=>{gl.deleteProgram(pipeline);gl.deleteBuffer(buffer);gl.deleteBuffer(elements);gl.deleteBuffer(slopes)}
  };
}

export async function createActor(host){
  const root=document.createElement('div');
  root.style.cssText='display:grid;place-items:center;width:100%;height:100%;pointer-events:none;overflow:hidden';
  root.setAttribute('aria-hidden','true');
  const canvas=document.createElement('canvas'), img=document.createElement('img');
  for(const child of [img,canvas])child.style.cssText='display:block;width:100%;height:100%;grid-area:1/1;object-fit:contain;min-width:0;min-height:0';
  root.style.gridTemplate='minmax(0,1fr) / minmax(0,1fr)';
  img.alt='';img.draggable=false;
  root.append(img,canvas);host.append(root);
  let active=true,renderer=null,bytes,sz=0,past={t:0,pose:'idle'},visible=true;
  let animator=spinup();
  const poster=()=>{if(!img.src) img.src=posterURL.href;img.style.display='block';canvas.style.visibility='hidden';host.dataset.actor='poster'};
  const gl=canvas.getContext('webgl2',{alpha:true,antialias:true,premultipliedAlpha:true,depth:true,preserveDrawingBuffer:false});
  function size(){
    const s=min(root.clientWidth,root.clientHeight);
    if(!s){visible=false;return}
    visible=true;
    const cap=devicePixelRatio>1.4?1450:1920;
    const n=min(cap,max(128,Math.round(s*clamp(devicePixelRatio,1.20,2))));
    if(n!==sz){sz=n;canvas.width=n;canvas.height=n}
  }
  const set=(state={})=>{
    past=state;
    if(!active||!renderer||!visible||!sz)return null;
    const frame=animator({...state,rig:'T'});
    // Also accept an EP02 inspection pose by locking the four new joints.
    if(frame.bones.length===160){
      const solid=new Float32Array(224);
      solid.set(frame.bones);
      [2,4,6,8].forEach((i,k)=>solid.set(frame.bones.subarray(i*16,i*16+16),160+k*16));
      frame.bones=solid;
    }
    if(state.inspectBones) state.inspectBones(frame.bones);
    if(state.adjustFrame) state.adjustFrame(frame);
    frame.crop=state.crop||[0,0,1];
    renderer.draw(frame);
    return frame;
  };
  const onsize=new ResizeObserver(()=>{size();set(past)});
  onsize.observe(root);
  function start(){
    renderer=stage(gl,bytes);size();set(past);animator=spinup();
    canvas.style.visibility='visible';img.style.display='none';host.dataset.actor='webgl';
  }
  const lost=e=>{e.preventDefault();renderer=null;poster()};
  const recovered=()=>{if(active&&bytes){try{start()}catch(error){console.warn('DdukDak',error);poster()}}};
  canvas.addEventListener('webglcontextlost',lost);
  canvas.addEventListener('webglcontextrestored',recovered);
  if(!gl)poster();
  else {
    try{
      const mesh=await fetch(meshURL);
      if(!mesh.ok)throw new Error('Actor HTTP '+mesh.status);
      bytes=await mesh.arrayBuffer();start();
    }catch(error){console.warn('DdukDak',error);poster()}
  }
  return {set,destroy(){
    if(!active)return;
    active=false;onsize.disconnect();
    canvas.removeEventListener('webglcontextlost',lost);
    canvas.removeEventListener('webglcontextrestored',recovered);
    if(renderer)renderer.destroy();
    gl?.getExtension('WEBGL_lose_context')?.loseContext();
    bytes=renderer=null;root.remove();delete host.dataset.actor;
  }};
}
