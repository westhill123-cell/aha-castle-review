// The water-level view gets a closer pass of worn stone, mosses and riverside plants.
// Build once, in metres. All of the small surfaces in a layer share a single draw.
export function makeBanks(T,scene,root,current,water){
 const {PI,sin,cos,abs,min,max}=Math,TAU=2*PI
 let rand=8213
 function r(a=0,b=1){rand=(Math.imul(rand,1664525)+1013904223)>>>0;return a+(b-a)*rand/4294967296}
 const pick=a=>a[Math.floor(r(0,a.length))]
 const plus=(a,b,s=1)=>[a[0]+b[0]*s,a[1]+b[1]*s,a[2]+b[2]*s]
 const lerp=(a,b,t)=>[a[0]*(1-t)+b[0]*t,a[1]*(1-t)+b[1]*t,a[2]*(1-t)+b[2]*t]
 const colours=new Map()
 function shade(c,l=1){
  if(typeof c==='number'){
   if(!colours.has(c))colours.set(c,new T.Color(c).toArray())
   c=colours.get(c)
  }
  return l===1?c:c.map(k=>k*l)
 }
 let xyz=[],rgb=[]
 function tri(p,q,s,a,b=a,c=a){xyz.push(...p,...q,...s);rgb.push(...shade(a),...shade(b),...shade(c))}
 function face(w,x,y,z,a,b=a){
  tri(w,x,y,a,a,b);tri(y,z,w,b,b,a)
 }
 const grain=scene.getObjectByName('혜정교 물결').material.uniforms.grain
 const tide={value:0}
 function batch(name,rock=false,mirrorLight=0,shadow=true){
  const geometry=new T.BufferGeometry()
  geometry.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
  geometry.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  xyz=[];rgb=[];geometry.computeVertexNormals()
  const m=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:rock?.89:.69})
  if(rock){
   m.onBeforeCompile=program=>{
    program.uniforms.grain=grain;program.uniforms.tide=tide
    program.vertexShader='varying vec3 ledge;\n'+program.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n ledge=position;')
    program.fragmentShader='varying vec3 ledge;uniform sampler2D grain;uniform float tide;\n'+program.fragmentShader.replace('#include <color_fragment>',`
     #include <color_fragment>
     float h=ledge.y+1.2;
     vec2 coord=vec2(ledge.x-ledge.z*.721,ledge.y-.33*ledge.x-.21*ledge.z);
     vec3 chip=texture2D(grain,coord*.673).rgb-.5;
     vec3 stoneTone=texture2D(grain,coord*vec2(.23,.39)).rgb-.5;
     vec3 lichen=texture2D(grain,coord*1.27).rgb-.5;
     float detail=1.+.40*stoneTone.r+.28*chip.g+.24*lichen.b;
     float moss=1.-smoothstep(.04,.29,h+.27*stoneTone.r+.19*chip.g+.082*lichen.b);
     float cracks=smoothstep(.10,.26,stoneTone.r+.38*chip.g+.18*lichen.b)*smoothstep(.25,.35,h);
     diffuseColor.rgb*=detail;
     diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.066,.115,.048)*detail,moss*.84);
     diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.33,.352,.122)*detail,.31*cracks);
     diffuseColor.rgb*=.58+.42*smoothstep(.0,.33,h+.08*chip.g);
     // Wavering reflected skylight strongest around the lower lip of each pier.
     float swirl=sin(12.*h+2.38*sin(7.2*coord.x+tide*1.23)+.57*chip.g+tide*1.45);
     float wave=cos(9.3*coord.x+1.89*cos(6.76*h+tide*.82)+.72*stoneTone.x-.81*tide);
     float sheen=(1.-smoothstep(.02,.49,abs(swirl-.71*wave-.24)))*(1.-smoothstep(.11,.91,h));
     diffuseColor.rgb+=vec3(.023,.132,.119)*sheen;
    `)
   }
  }
  const mesh=new T.Mesh(geometry,m)
  mesh.name=name;mesh.receiveShadow=shadow;mesh.castShadow=false
  root.add(mesh)
  if(mirrorLight)current.reflect(mesh,mirrorLight)
  return mesh
 }
 const green=[0xb7be3f,0x86af45,0x73a843,0x3e844e,0x8abc35,0xb6bf4f]
 const red=[0xea6227,0xe03619,0xf0a52d,0xf38224,0xbd4326]
 const granite=[0x979291,0x9e9a91,0xa9a39a,0xaca696,0x9a978b,0x908d81]
 const chalk=[0xcebc97,0xcab897,0xd0c7b1,0xbeb59e,0xd9c5a8]
 const moss=[0x7e983d,0x5c8037,0x62803d,0x64964b]
 function course(x,y,z,w,h,d,c,radius=.026){
  const u=w*.5,v=d*.5,lip=min(radius,u*.5,v*.5,h*.27)
  const side=lip*1.23
  const p=[[-u+side,-v],[u-side,-v],[u,-v+side],[u,v-side],[u-side,v],[-u+side,v],[-u,v-side],[-u,-v+side]]
  const point=(i,b,offset)=>[x+p[i%8][0]*(1-b/u),y+offset,z+p[i%8][1]*(1-b/v)]
  for(let i=0;i<8;i++){
   const a=point(i,0,-h*.5+lip*.58),b=point(i+1,0,-h*.5+lip*.58)
   const f=point(i,0,h*.5-lip*.66),g=point(i+1,0,h*.5-lip*.66)
   const bot=point(i,lip*.83,-h*.5),bt=point(i+1,lip*.83,-h*.5)
   const j=point(i,lip*.52,h*.5),k=point(i+1,lip*.52,h*.5)
   face(bot,bt,b,a,shade(c,.42),shade(c,.76))
   face(a,b,g,f,shade(c,.71),shade(c,1.021))
   face(f,g,k,j,shade(c,1.03),shade(c,1.13))
   tri([x,y+h*.5,z],j,k,shade(c,1.025))
   tri([x,y-h*.5,z],bt,bot,shade(c,.71))
  }
 }
 // At the main crossing leave a continuous central gap, including for the bob and heel of the sail.
 for(const s of [-1,1]){
  for(let n=0;n<4;n++){
   const x=2.418*s,z=3.755+1.48*n
   course(x,water+.029,z,.683,.197,.583,0x78796a,.06)
   course(x,water+.142,z,.624,.085,.49,0x959784,.018)
   course(x,water+.288,z,.583,.209,.461,pick(granite),.027)
   course(x,water+.491,z,.597,.192,.458,pick(granite),.026)
   course(x,water+.621,z,.631,.077,.498,0x978a75,.016)
   course(x,water+.712,z,.752,.14,.592,0xc3b195,.032)
   for(const sign of [-1,1]){
    // Narrow inset band, kept outside the channel.
    const p=x+.299*sign
    face([p,water+.212,z-.163],[p,water+.213,z+.163],[p,water+.23,z+.163],[p,water+.23,z-.163],0x6f7161)
   }
  }
  // Contrasting end-stones on the outer fascia pick up the afternoon light.
  for(let n=0;n<6;n++){
   const z=3.725+.91*n
   course(2.803*s,-.293,z,.223,.283,.91-.005,pick(granite),.027)
   course(2.827*s,-.107,z,.23,.089,.91,.72<r()?0xa8a58e:0xb4a789,.015)
  }
  course(2.829*s,-.029,6,.235,.06,5.535,0xcfc4ac,.012)
 }
 for(let i=0;i<7;i++){
  const x=-2.34+i*.78
  course(x,-.422,5.99,.779,.038,4.965,0x807d77,.012)
 }
 batch('빛이 드는 다리 밑',true,.74)
 // A second crossing downstream frames the family. Stone arch blocks are individual wedges.
 const foot=-.873
 for(let k=0;k<13;k++){
  const t=k*PI/13+.005,u=(k+1)*PI/13-.005
  const edge=(v,b,x)=>[x,foot+(.822+.272*b)*sin(v),6+(1.047+.34*b)*cos(v)]
  const key=k===6,c=key?0xd9c19b:pick(chalk)
  const f=key?16.972:17.03+r(-.008,.008)
  const A=edge(t,0,f),B=edge(u,0,f),C=edge(u,key?1.22:1,f),D=edge(t,key?1.22:1,f)
  face(A,B,C,D,shade(c,.64),c)
  face(B,A,edge(t,0,18.21),edge(u,0,18.21),shade(c,.78),shade(c,.38))
  face(A,D,edge(t,1,17.46),edge(t,0,17.46),shade(c,.74))
  face(C,B,edge(u,0,17.46),edge(u,1,17.46),shade(c,.78))
 }
 for(const s of [-1,1]){
  course(17.425,-1.087,6+s*1.247,.76,.432,.406,0x948a72,.04)
  for(let y=0;y<5;y++){
   for(let j=0;j<2;j++){
    const a=1.445-.14*Math.max(0,y-1)
    const w=(2.662-a)*.5
    course(17.452,-1.078+y*.298,6+s*(a+w*(.5+j)),.61,.294,w-.005,pick(granite),.031)
   }
  }
  course(17.348,.248,6+s*2.168,.491,.177,1.87,pick(chalk),.018)
 }
 course(17.236,.348,6,.407,.093,6.331,0xc9b697,.022)
 for(let k=0;k<5;k++){
  for(let x=-12;x<17;x+=1.169){
   if(abs(x)<3.34)continue
   // Rain-darkened lower stones and a few irregular seams along both banks.
   if(k>1&&r()>.22)continue
   const d=6+(r()>.5?1:-1)*2.415
   const w=r(.82,1.15),h=r(.261,.29),stone=pick(granite)
   if(k<2)course(x,water+.08+k*.3,d,w,h,.104,stone,.027)
  }
 }
 batch('물가의 석축과 아치',true,.74)
 // Scoop small irregular rocks out of three offset loops. The lip is wet, the crown catches sun.
 function pebble(x,y,z,w,h,d,col,patch=false){
  const rot=r()*TAU,q=[]
  for(let j=0;j<6;j++){
   const a=rot+j*TAU/6,R=r(.8,1.12)
   const u=R*cos(a)*w,v=R*sin(a)*d,f=r(.42,.87)
   q.push([[x+u,y-h*.15,z+v],[x+.99*u,y+h*.37,z+.92*v],[x+u*f,y+h*r(.59,.89),z+v*f]])
  }
  const top=[x-w*.13,y+h*.99,z+d*.12]
  const c=patch?pick(moss):col
  for(let j=0;j<6;j++){
   const [a,b,k]=q[j],[d,e,f]=q[(j+1)%6]
   face(a,d,e,b,shade(col,.38),shade(col,.79))
   face(b,e,f,k,shade(col,.87),shade(c,.88))
   tri(k,f,top,c,shade(c,.94),shade(c,1.14))
  }
 }
 for(const s of [-1,1]){
  for(let j=0;j<45;j++){
   const w=r(.104,.39),x=r(-12.7,17.1)
   if(abs(x)<3.12)continue
   pebble(x,water-.012,6+s*r(1.813,2.392),w,r(.092,.37),w*r(.48,1.12),pick([0x554e52,0x6f685b,0x656464,0x7a7764]),r()>.26)
  }
  for(let j=0;j<8;j++){
   const x=r(19.82,25.78)
   pebble(x,water,6+s*r(.03,1.99),r(.42,1.06),r(.21,1.34),r(.35,1.15),0x7b7970,true)
  }
  for(let i=0;i<4;i++)for(let j=0;j<3;j++){
   pebble(s*2.418+r(-.31,.31),water+.111,3.755+i*1.48+r(-.179,.18),r(.034,.113),r(.023,.07),r(.043,.103),0x575849,true)
  }
 }
 batch('물때 낀 호박돌',true,.88,false)

 function pole(a,b,w,c,taper=.5){
  for(const s of [[w,0,0],[0,0,w]]){
   face(plus(a,s,-1),plus(a,s),plus(b,s,taper),plus(b,s,-taper),shade(c,.68),c)
  }
 }
 // Leaves are folded around a midrib. A dark root, a crease and a pale tip give tiny shapes volume.
 function blade(A,F,M,U,c){
  const left=plus(M,U),right=plus(M,U,-1),ridge=plus(M,[0,.008,0])
  tri(A,left,ridge,shade(c,.54),shade(c,.87),c)
  tri(left,F,ridge,shade(c,.86),shade(c,1.31),c)
  tri(A,ridge,right,shade(c,.52),shade(c,.98),shade(c,.63))
  tri(right,ridge,F,shade(c,.72),shade(c,.89),shade(c,1.13))
 }
 function tuft(x,y,z,h,k,reed=false){
  for(let i=0;i<k;i++){
   const angle=TAU*i/k+r(-.34,.34),a=sin(angle),b=cos(angle)
   const f=r(.42,1.11)*h,lean=h*r(.165,.689),w=.013+h*r(.023,.078)
   const p=[x+.063*a,y,z+.06*b],end=[x+a*lean,y+f*(1-.57*lean/h),z+b*lean]
   const crease=plus(lerp(p,end,.52),[-a*.081*h,f*.18,-b*.096*h])
   blade(p,end,crease,[b*w,.004,-a*w],pick(green))
  }
  if(reed)for(let i=0;i<3;i++){
   const s=[r(-.13,.15),1,r(-.13,.15)],p=[x+r(-.09,.09),y,z+r(-.09,.09)]
   const head=plus(p,s,h*r(1.04,1.44))
   pole(p,head,.008,0x7f9b47)
   pole(head,plus(head,s,h*.217),.026,pick([0xdd9b45,0xba681b,0x986634]),.86)
   pole(plus(head,s,h*.162),plus(head,s,h*.276),.006,0xffdb84)
  }
 }
 function flower(x,y,z,h,petals){
  const from=[x,y,z],to=[x+r(-.051,.077),y+h,z+r(-.069,.063)]
  pole(from,to,.006,0x87a347)
  const s=.012+r()*.029
  for(let i=0;i<6;i++){
   const a=i*TAU/6,tip=plus(to,[cos(a),r(.1,.48),sin(a)],s*1.75)
   const edge=[sin(a)*s*.65,s*.14,-cos(a)*s*.65]
   const p=lerp(to,tip,.58)
   tri(to,plus(p,edge),tip,shade(petals,.8),petals,shade(petals,1.27))
   tri(to,tip,plus(p,edge,-1),shade(petals,.81),shade(petals,1.27),petals)
  }
  pole(to,plus(to,[0,s*.59,0]),s*.53,0xffb638,.8)
 }
 function vine(x,z,s,degrees,leafs,span=1){
  let p=[x,r(.041,.235),z]
  for(let i=0;i<degrees;i++){
   const end=plus(p,[sin(x*21+i*.78)*.053,-.079*span,-s*r(.002,.013)])
   pole(p,end,.008,0x53572b)
   const k=(i%2?1:-1)*r(.069,.123)
   const base=lerp(p,end,.61)
   const edge=plus(base,[k,-.12*span,-s*r(.06,.107)])
   const m=plus(lerp(base,edge,.44),[0,.016,-s*.03])
   blade(base,edge,m,[abs(k)*.46,k*.44,0],pick(leafs));p=end
  }
 }
 for(const s of [-1,1]){
  for(let j=0;j<91;j++){
   const x=r(-12.83,18.4)
   if(abs(x)<3.28)continue
   const z=6+s*r(1.69,2.246),y=water-.012
   const h=r(.134,.642)
   if(j%3!==0)tuft(x,y,z,h,8,j%7===1)
   else{
    tuft(x-.04,y,z,h*.68,7)
    for(let k=0;k<4;k++)flower(x+r(-.163,.16),y,z+r(-.071,.071),h*r(.72,1.21),pick([0xffe1b1,0xffcb38,0xffb33e,0xffefd6,0xe88c6a]))
   }
  }
  for(let j=0;j<12;j++){
   const x=r(-11.54,16.82)
   if(abs(x)<3.11)continue
   const c=r()<.43?red:green
   for(let k=0;k<6;k++){
    const u=x+.114*k
    tuft(u,-.069,6+s*2.44,r(.16,.52),6)
    vine(u,6+s*2.36,s,Math.floor(r(5,14)),c,.9)
   }
  }
  for(let j=0;j<12;j++)tuft(r(19.71,24.12),water,6+s*r(.24,2.23),r(.432,1.23),9,j%3===0)
 }
 batch('갈대와 물가의 작은 꽃',false,.97,false)
 // The pool beyond the far arch has one vivid branch, partly hiding the end of the water.
 for(let i=0;i<5;i++){
  const a=[r(20,22.5),water+.37,6+r(-2.1,2.1)],p=plus(a,[.32,r(1.18,2.79),.34])
  pole(a,p,.122,0x714625)
  for(let j=0;j<17;j++){
   const to=plus(p,[r(-1.45,1.45),r(-.76,.97),r(-1.844,1.81)])
   pole(p,to,.024,0x703926,.2)
   for(let k=0;k<22;k++){
    const f=plus(to,[r(-.32,.27),r(-.34,.38),r(-.37,.37)])
    const u=plus(f,[r(-.36,-.14),r(-.36,.11),r(-.28,.38)])
    blade(f,u,plus(lerp(f,u,.54),[0,.06,.012]),[.039,.071,.213],pick(i<3?red:green))
   }
  }
 }
 batch('건너편 단풍나무',false,0,false)
 return {update(t){tide.value=t}}
}
