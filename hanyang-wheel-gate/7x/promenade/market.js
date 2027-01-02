import * as T from '../lib/three.module.js'

import {Kit} from '../dawn/atelier.js'
import {crop} from '../dawn/crops.js'
import {strideClock} from '../dawn/stance.js'

// Everything faces the street in its own +Z frame. Static shop fittings share a
// single indexed mesh. Clothing and articulated props share a second, skinned one.
export function buildMarket(scene,notches=null){
 const {PI,sin,cos,abs}=Math,tau=PI*2
 const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v))
 const group=new T.Group();group.name='한양 장터';scene.add(group)
 const actors=[],bones=[],shadows=[],locals=[]
 let speaker=null,eye=null,now=0,dt=0,calm=false,workshop=null,site=null,printed=-10
 // Picking runs only on a tap. Cast into the bind space of a rigid piece
 // (e.g. a hat or a vase). Only the blended sleeves and trousers need their
 // skinned positions on the CPU. The triangles are the ones drawn on screen.
 const sphere=new T.Sphere(),hit=new T.Vector3(),localRay=new T.Ray()
 const a0=new T.Vector3(),a1=new T.Vector3(),a2=new T.Vector3()
 const toWorld=new T.Matrix4(),fromWorld=new T.Matrix4()
 let fittings,crowd,posed,greeted=null
 function surface(ray,mesh,parts,limit){
  const index=mesh.geometry.index.array,positions=mesh.geometry.attributes.position.array
  let prev=-2
  for(const {slot,box,first,end,start,stop,flex} of parts){
   if(flex){
    for(let j=first;j<end;j++)
     mesh.getVertexPosition(j,a0).applyMatrix4(mesh.matrixWorld).toArray(posed,3*(j-first))
   }else{
    if(prev!==slot){
     // The crowd is bound at the origin. Its joint transforms include
     // the world frame and the rigid sub-parts share that bind matrix.
     if(slot===undefined)toWorld.copy(mesh.matrixWorld)
     else toWorld.multiplyMatrices(bones[slot].matrixWorld,mesh.skeleton.boneInverses[slot])
     localRay.copy(ray).applyMatrix4(fromWorld.copy(toWorld).invert())
     prev=slot
    }
    if(!localRay.intersectsBox(box))continue
   }
   const points=flex?posed:positions,line=flex?ray:localRay,base=flex?first:0
   for(let j=start;j<stop;j+=3){
    a0.fromArray(points,3*(index[j]-base))
    a1.fromArray(points,3*(index[j+1]-base))
    a2.fromArray(points,3*(index[j+2]-base))
    if(!line.intersectTriangle(a0,a1,a2,true,hit))continue
    if(!flex)hit.applyMatrix4(toWorld)
    limit=Math.min(limit,hit.distanceTo(ray.origin))
   }
  }
  return limit
 }
 function greet(ray,maxDistance=7.6){
  greeted=null
  const limit=Math.min(7.6,maxDistance)
  if(!(limit>0))return false
  let person=null,nearest=7.6,extra=null,margin=limit
  for(const a of locals){
   if(a.base.position.y<-.5)continue
   sphere.center.set(0,.935,0).applyMatrix4(a.base.matrixWorld)
   sphere.radius=1.24*a.size
   if(!ray.intersectsSphere(sphere)||sphere.center.distanceTo(ray.origin)>Math.min(nearest,limit)+sphere.radius)continue
   const d=surface(ray,crowd,a.parts,nearest)
   if(d<nearest){person=a;nearest=d}
   // Tiny gaps between fingers, pinwheel blades and stems can still answer.
   for(const [bone,x,y,z,r] of a.targets){
    sphere.center.set(x,y,z).applyMatrix4(bone.matrixWorld)
    sphere.radius=r*a.size
    if(!ray.intersectSphere(sphere,hit))continue
    const depth=hit.distanceTo(ray.origin)
    if(depth<margin){extra=a;margin=depth}
   }
  }
  if(!person&&!extra)return false
  let fence=limit
  // The central promenade is clear. Only test the shop fixtures if
  // this ray actually reaches the storefront side of the street.
  const far=Math.min(limit,person?nearest:margin)
  if(Math.max(abs(ray.origin.x),abs(ray.at(far,hit).x))>3.65){
   const front=surface(ray,fittings,shopParts,far)
   if(front<far)fence=Math.min(fence,front)
  }
  if(!person||nearest>=fence){
   if(!extra||extra===person||margin>=fence)return false
   person=extra
  }
  greeted=person.alias
  if(now-person.hello>1.87){
   const p=person.base.position
   const a=wrap(Math.atan2(ray.origin.x-p.x,ray.origin.z-p.z)-person.base.rotation.y)
   person.hello=now
   person.greetings++
   person.glance=a<0?-1:1
   person.side=person.held?-person.held:(person.waves||(a>-.15?1:-1))
  }
  return true
 }
 let meeting=false
 const palms=[],tmp=new T.Vector3()
 const geometryCache=new Map(),colors=new Map()
 const batch=()=>({p:[],n:[],c:[],ind:[],j:[],w:[]})
 const town=batch(),cast=batch(),shopParts=[],movingParts=[]
 let local=null
 const staticRoot=new T.Object3D()
 function place(parent,x=0,y=0,z=0,rx=0,ry=0,rz=0,size=1,animate=false){
  const o=animate?new T.Bone():new T.Object3D()
  o.position.set(x,y,z);o.rotation.set(rx,ry,rz);o.scale.setScalar(size)
  if(parent)parent.add(o)
  o.updateWorldMatrix(true,false)
  o.slot=animate?bones.push(o)-1:parent?.slot
  return o
 }
 const joint=(p,x=0,y=0,z=0,rx=0,ry=0,rz=0,s=1)=>place(p,x,y,z,rx,ry,rz,s,true)
 const rig=joint(null)
 function geom(id,make){
  if(!geometryCache.has(id))geometryCache.set(id,make())
  return geometryCache.get(id)
 }
 const m=new T.Matrix4(),nm=new T.Matrix3(),v=new T.Vector3(),normal=new T.Vector3()
 const euler=new T.Euler(),q=new T.Quaternion(),scale=new T.Vector3()
 function add(g,c,x,y,z,w,h,d,rx=0,ry=0,rz=0){
  const moving=local.slot!==undefined,b=moving?cast:town
  if(!colors.has(c))colors.set(c,new T.Color(c))
  const rgb=colors.get(c),first=b.p.length/3,start=b.ind.length,bounds=new T.Box3()
  m.compose(v.set(x,y,z),q.setFromEuler(euler.set(rx,ry,rz)),scale.set(w,h,d)).premultiply(local.matrixWorld)
  nm.getNormalMatrix(m)
  const a=g.attributes.position,N=g.attributes.normal
  notches?.take(b,g,c,first,moving,w,h,d)
  for(let i=0;i<a.count;i++){
   v.fromBufferAttribute(a,i).applyMatrix4(m)
   bounds.expandByPoint(v)
   normal.fromBufferAttribute(N,i).applyMatrix3(nm).normalize()
   b.p.push(v.x,v.y,v.z);b.n.push(normal.x,normal.y,normal.z)
   const tone=clamp(.914+.112*normal.y+(moving?.03:.037*sin(v.x*16+v.y*132+v.z*24)*cos(v.y*3.1+v.z*19)),.74,1.11)
   const pigment=g.attributes.color
   if(pigment)b.c.push(pigment.getX(i)*tone*1.23,pigment.getY(i)*tone*1.23,pigment.getZ(i)*tone*1.23)
   else b.c.push(rgb.r*tone,rgb.g*tone,rgb.b*tone)
   if(moving){b.j.push(local.slot,0,0,0);b.w.push(1,0,0,0)}
  }
  const ii=g.index.array
  for(let k=0;k<ii.length;k++)b.ind.push(first+ii[k])
  const parts=moving?movingParts:shopParts
  parts.push({slot:local.slot,box:bounds.expandByScalar(.00001),first,end:first+a.count,start,stop:b.ind.length,flex:false})
 }
 function finish(b,moving){
  const g=new T.BufferGeometry()
  for(const [key,data] of [['position',b.p],['normal',b.n],['color',b.c]])g.setAttribute(key,new T.Float32BufferAttribute(data,3))
  notches?.mount(b,g)
  g.setIndex(b.ind)
  if(moving){
   g.setAttribute('skinIndex',new T.Uint16BufferAttribute(b.j,4))
   g.setAttribute('skinWeight',new T.Float32BufferAttribute(b.w,4))
  }
  const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.86,metalness:0})
  const mesh=moving?new T.SkinnedMesh(g,mat):new T.Mesh(g,mat)
  if(moving){
   crowd=mesh
   let maxFlex=0
   for(const part of movingParts){
    for(let j=part.first;j<part.end;j++)if(b.w[4*j]!==1){
     part.flex=true
     maxFlex=Math.max(maxFlex,part.end-part.first)
     break
    }
   }
   posed=new Float32Array(3*maxFlex)
   mesh.add(rig);mesh.updateMatrixWorld(true)
   mesh.bind(new T.Skeleton(bones));mesh.frustumCulled=false
  }
  mesh.name=moving?'장터 주민':'가판대와 토끼 간판'
  mesh.receiveShadow=mesh.castShadow=true
  group.add(mesh)
  if(!moving)fittings=mesh
 }
 const box=(c,x,y,z,w,h,d,a=0,b=0,r=0)=>add(geom('box',()=>new T.BoxGeometry()),c,x,y,z,w,h,d,a,b,r)
 function orb(c,x,y,z,w,h=w,d=w,a=0,b=0,r=0,n=10){
  if(local.slot!==undefined&&Math.max(w,h,d)<.024)n=Math.min(n,Math.max(w,h,d)<.013?5:6)
  else if(n===10&&Math.max(w,h,d)<.083)n=7
  else if(local.slot!==undefined&&n>=12&&Math.max(w,h,d)<.083)n=Math.max(9,Math.round(n*.77))
  add(geom('ball'+n,()=>new T.SphereGeometry(1,n,Math.max(4,Math.floor(n*.63)))),c,x,y,z,w,h,d,a,b,r)
 }
 const rod=(c,x,y,z,top,bot,h,a=0,b=0,r=0,n=12)=>add(geom('cy'+[n,top/bot],()=>new T.CylinderGeometry(top/bot,1,1,n)),c,x,y,z,bot,h,bot,a,b,r)
 const ring=(c,x,y,z,w,d,rad,a=0,b=0,r=0,n=14)=>add(geom('hoop'+[n,rad/w],()=>new T.TorusGeometry(1,rad/w,5,n)),c,x,y,z,w,d,w,a,b,r)
 function bowl(c,x,y,z,w,h,d,pts,n=14,ruffles=0){
  const g=geom('pot'+[n,pts,ruffles],()=>{
   const geo=new T.LatheGeometry(pts.map(([a,b])=>new T.Vector2(a,b)),n)
   if(ruffles){
    const p=geo.attributes.position
    for(let i=0;i<p.count;i++){
     const k=1+(Math.floor(i/pts.length)%2)*ruffles*(1-p.getY(i))
     p.setXYZ(i,p.getX(i)*k,p.getY(i),p.getZ(i)*k)
    }
    geo.computeVertexNormals()
   }
   return geo
  })
  add(g,c,x,y,z,w,h,d)
 }
 const wood=0x7e422a,dark=0x482422,bark=0xa55d32,honey=0xe19b4e,light=0xffd985,ivory=0xfff1d4
 const jade=0x13867b,red=0xbf3537,plum=0x82364f,navy=0x254562,hair=0x2d2129,leaf=0x587b31
 // Four scalloped textile awnings, with woven edging and contrasting ridge seams.
 function canopy(c,f){
  for(const x of [-1.45,1.45]){
   rod(wood,x,1.18,.82,.051,.06,2.36)
   rod(bark,x,1.34,-.79,.059,.066,2.68)
   for(const y of [.115,1.15,2.18])rod(honey,x,y,.82,.068,.068,.065)
   box(wood,x,2.43,.012,.096,.09,1.93,.194)
   box(wood,x,2.054,.53,.082,.082,.79,-.76)
   box(wood,x*.887,2.058,.82,.068,.62,.068,0,0,x>0?-.73:.73)
  }
  for(const z of [-.81,.87])box(dark,0,2.426-.2*z,z,3.28,.094,.085)
  const warp=[[-.94,2.72],[-.37,2.554],[.27,2.421],[.949,2.343]]
  for(let i=0;i<9;i++){
   const x=(i-4)*.357,tint=i%2?f:c
   for(let j=0;j<3;j++){
    const [a,b]=warp[j],[d,e]=warp[j+1],ang=Math.atan2(b-e,d-a)
    box(tint,x,(b+e)/2,(a+d)/2,.357,.046,Math.hypot(b-e,d-a)+.005,ang)
    box(light,x+.169,(b+e)/2+.024,(a+d)/2,.012,.005,Math.hypot(b-e,d-a)+.005,ang)
   }
   box(tint,x,2.264,.945,.354,.18,.054)
   orb(tint,x,2.183,.945,.176,.114,.026,0,0,0,12)
   box(light,x,2.305,.975,.357,.019,.012)
   box(i%2?ivory:light,x,2.185,.975,.061,.061,.009,0,0,PI/4)
  }
  // Rear curtain, split into four panels, patterned along the hems.
  for(let k=0;k<4;k++){
   const x=(k-1.5)*.715
   const tuck=notches&&c===0x437949?.168:0
   box(k%2?f:c,x,2.132+.5*tuck,-.782,.704,1.029-tuck,.046)
   box(light,x,1.705+tuck,-.756,.702,.027,.016)
   box(ivory,x,1.767+tuck,-.756,.702,.014,.016)
  }
 }
 function counter(){
  for(const x of [-1.28,1.28])for(const z of [.165,.785])box(wood,x,.365,z,.135,.73,.135)
  box(dark,0,.403,.53,2.78,.54,.6)
  for(let j=0;j<15;j++)box(j%3===1?0x9f5d35:0xa9663b,(j-7)*.18,.394,.855,.17,.55,.05)
  for(const y of [.153,.622])box(wood,0,y,.885,2.75,.045,.045)
  for(let j=0;j<5;j++)box(j%2?bark:0xb97240,0,.696,.095+j*.191,2.912,.098,.19)
  box(honey,0,.718,.963,2.91,.024,.024)
 }
 function basket(x,y,z,s){
  rod(0x9d5831,x,y+.076*s,z,.335*s,.241*s,.149*s,0,0,0,14)
  for(let i=0;i<4;i++){
   const r=(.259+i*.027)*s
   ring(i===3?light:0xd2944e,x,y+(.023+.043*i)*s,z,r,r,.014*s,PI/2)
  }
 }
 function fruit(x,y,z,c,s,k){
  orb(c,x,y,z,.084*s,.076*s,.084*s,0,0,0,16)
  if(k%2===0)orb(0xffd175,x+.029*s,y+.043*s,z+.058*s,.019*s,.009*s,.008*s,-.46,.4,.4)
  rod(0x705134,x,y+.079*s,z,.005*s,.008*s,.031*s,-.19,0,-.15,6)
  if(k%2===0){
   orb(leaf,x+.026*s,y+.077*s,z,.032*s,.01*s,.018*s,0,k*.74,.22,9)
   orb(0x89a33e,x-.023*s,y+.079*s,z,.029*s,.01*s,.016*s,0,-k*.74,-.32,9)
  }
 }
 function produce(x,y,z,s,k){
  basket(x,y,z,s)
  const shades=[[0xf87822,0xe45317,0xff8c1f],[0xe2af43,0xf6cf50,0xdbc04a],[0xab3327,0xc73e29,0xe16128]]
  for(let j=0;j<8;j++){
   const a=j*PI/4
   fruit(x+.217*cos(a)*s,y+.183*s,z+.217*sin(a)*s,shades[k][j%3],s,j)
  }
  for(let j=0;j<4;j++)fruit(x+.105*cos(j*PI*.5)*s,y+.233*s,z+.105*sin(j*PI*.5)*s,shades[k][(j+1)%3],s,j)
  fruit(x,y+.323*s,z,shades[k][1],s,0)
 }
 function vegetables(x,y,z,s,k){
  basket(x,y,z,s)
  for(let j=0;j<6;j++){
   const a=j*PI/3,xx=x+.205*cos(a)*s,zz=z+.205*sin(a)*s
   if(k===0){
    orb(0xf3e6be,xx,y+.208*s,zz,.086*s,.133*s,.08*s,-.42,0,.15)
    for(let m=-1;m<=1;m++)orb(m?leaf:0x93b544,xx+m*.043*s,y+.349*s,zz-.067*s,.046*s,.094*s,.035*s,-.33,a,-m*.4,7)
   }else if(k===1){
    orb(0x663261,xx,y+.254*s,zz,.082*s,.146*s,.08*s,.31,0,.12)
    orb(leaf,xx,y+.376*s,zz+.03*s,.055*s,.04*s,.056*s)
   }else for(let m=-1;m<=1;m++)orb(m?0x5f9538:0xb6cd51,xx+m*.043*s,y+.26*s,zz,.062*s,.156*s,.072*s,.1,a,-m*.34,7)
  }
 }
 function vase(x,y,z,s,c,k){
  const p=k?[[0,0],[.64,0],[.7,.1],[.99,.33],[1,.61],[.79,.81],[.54,.88],[.54,.96],[.61,.98],[.61,1],[.43,1],[.42,.9],[0,.88]]:
   [[0,0],[.55,0],[.62,.07],[.93,.25],[1,.43],[.87,.63],[.424,.778],[.34,.94],[.47,.98],[.47,1],[.295,1],[.285,.92],[0,.89]]
  bowl(c,x,y,z,s,s*(k?1.59:2.15),s,p,16)
  ring(k?dark:0x4d9e95,x,y+s*(k?1.549:2.1),z,s*(k?.604:.459),s*(k?.604:.459),s*.05,PI/2)
  rod(0x412d2a,x,y+s*(k?1.5:2.02),z,s*(k?.476:.315),s*(k?.476:.315),.009)
  if(k){
   for(const h of [.65,.72])ring(0xbd8050,x,y+s*h,z,s,s,s*.019,PI/2)
  }else{
   for(const h of [.82,1.05])ring(0x33828a,x,y+s*h,z,s*.99,s*.99,s*.021,PI/2)
   for(let j=0;j<8;j++){
    const a=tau*j/8
    box(0x427785,x+s*.985*sin(a),y+s*.944,z+s*.985*cos(a),s*.106,s*.106,s*.043,0,a,.785)
   }
  }
 }
 function silks(x,y,z){
  // Rolled edges and a double woven border.
  const cloth=[0xd6575f,0xe59e47,0x31aba5,0x467ca8,0xaf5078]
  for(let j=0;j<5;j++){
   const xx=x+.032*cos(j),yy=y+.04+j*.076
   box(cloth[j],xx,yy,z,.643,.075,.542)
   rod(cloth[j],xx,yy,z+.271,.038,.038,.643,0,0,PI/2,14)
   for(const side of [-1,1]){
    for(const [off,bar,tint] of [[.262,.024,ivory],[.235,.006,0xffc46f]]){
     box(tint,xx+side*off,yy,z,bar,.077,.541)
     rod(tint,xx+side*off,yy,z+.271,.039,.039,bar,0,0,PI/2,14)
    }
   }
   for(const off of [-.071,0,.071])box(off?ivory:0xffc465,xx+off,yy,z+.312,off?.014:.028,off?.014:.028,.007,0,0,PI/4)
  }
 }
 function rolls(x,y,z){
  for(let k=0;k<3;k++)for(let j=0;j<3-k;j++){
   const xx=x+(j-1+k*.5)*.177,yy=y+.091+k*.154
   rod([0x9f334d,0x1c928f,0xe99448,0x50759b,0xf8dca0][2*k+j],xx,yy,z,.09,.09,.585,PI/2)
   rod(light,xx,yy,z+.292,.06,.06,.013,PI/2)
   rod(wood,xx,yy,z+.3,.035,.035,.013,PI/2)
  }
 }
 function stall(side,z,k,c,f){
  local=place(staticRoot,side*5.365,0,z,0,-side*PI/2)
  shadows.push({p:local.position,w:1.68,d:2.14})
  canopy(c,f);counter()
  if(k===0||k===1){
   // The free walk owns a separately batched, pickable produce display.
   // Story and sundial scenes keep their original lightweight vegetables.
   if(k===1&&notches)return
   const show=k===0?produce:vegetables
   for(let i=0;i<4;i++)if(k||i!==1)show((i-1.5)*.679,.747,.57,1,[1,0,2,0][i])
   if(!k){
    for(const side of [-1,1]){
     for(let l=0;l<5;l++)ring(0xe7bd79,side*1.45,1.875+.022*l,.82,.065,.065,.013,PI/2)
     for(let j=0;j<3;j++){
      const u=side*(1.325-j*.139),drop=1.6+.07*j
      rod(0xdeae6d,u,(2.29+drop)/2,.51,.005,.005,2.29-drop)
      for(let a=0;a<4;a++){
       const h=drop+a*.123
       orb([0xad441f,0xe07019,0xd45518][(j+a)%3],u,h,.51,.059,.064,.054,0,0,.08,12)
       rod(0x806631,u,h+.058,.51,.033,.047,.014)
      }
     }
    }
    for(let i=0;i<3;i++){
     box(0x62301d,-.334,.647,.913+i*.15,1.24,.075,.148)
     box(0xba7940,-.334,.691,.913+i*.15,1.245,.036,.147)
    }
    for(let l=0;l<15;l++)box(l%2?0xf0bd71:0xe8ab61,-.334,.719,.852+l*.03,1.163,.012,.029)
    for(let l=0;l<25;l++)box(0xc68847,-.879+l*.045,.73,1.05,.01,.01,.46)
    for(const side of [-1,1])for(let j=0;j<3;j++){
     box(j%2?0xab6034:0xe7ae57,-.334,.723+.014*j,1.063+side*.233,1.187,.014,.019)
     box(j%2?0xab6034:0xe7ae57,-.334+side*.586,.723+.014*j,1.063,.018,.014,.46)
    }
    for(let i=0;i<8;i++)fruit(-.335+.15*cos(i*2.399),.836,.35+.17*sin(i*2.399),0xd06718,1,i)
   }
   show(1.141,.003,.99,.94,2)
  }else if(k===2){
   for(let j=0;j<5;j++)vase((j-2)*.539,.745,.5,[.202,.231,.218,.179,.217][j],[0xbbede0,0x793f28,0xd3ebd5,0x965036,0x6bc3b2][j],j%2)
   vase(-1.11,.01,1.07,.317,0x924834,1);vase(-.595,.01,1.084,.174,0x5faea3,0)
  }else{
   silks(-.945,.746,.551);rolls(-.25,.746,.53);silks(.455,.746,.551)
   // Stagger the bolt ends so an open hand can be seen above them.
   for(let j=0;j<3;j++){
    const c=[0xbe425c,0x2c9398,0xf1b446][j],h=[.334,.367,.425][j]
    local=place(staticRoot,5.365-.56,.747,z+.907+j*.171,0,-PI/2,(1-j)*.05)
    rod(c,0,h/2,0,.083,.083,h)
    rod(wood,0,h,0,.046,.046,.004)
    rod(honey,0,h,0,.025,.025,.008)
    for(const d of [h-.041,h-.067,.062])rod(light,0,d,0,.084,.084,.012)
   }
  }
 }
 // Carved relief. No text, and no dependence on viewing the sign head-on.
 function rabbit(){
  for(const [x,z,r] of [[-4.394,12.009,.184],[-4.398,10.86,.45],[4.29,10.89,.4],[4.31,11.405,.26],[-4.398,14.86,.46]])shadows.push({p:{x,z},w:r,d:r})
  local=place(staticRoot,-4.22,1.645,11.796,0,.925)
  rod(wood,-.11,-.88,-.134,.043,.054,1.62)
  box(wood,-.097,-.2,-.094,.22,.085,.102)
  rod(wood,0,0,0,.428,.428,.085,PI/2,0,0,36)
  rod(0x11645e,0,0,.047,.387,.387,.028,PI/2,0,0,36)
  ring(honey,0,0,.05,.402,.402,.029,0,0,0,36)
  ring(0xffde8b,0,0,.067,.37,.37,.009,0,0,0,36)
  const white=0xffedc4,pink=0xf48a74
  for(const sign of [-1,1]){
   orb(white,sign*.096,.197,.079,.055,.133,.04,0,0,-sign*.28,14)
   orb(pink,sign*.096,.208,.105,.027,.098,.018,0,0,-sign*.28,12)
  }
  orb(white,0,-.168,.085,.147,.136,.035)
  orb(white,0,.027,.094,.191,.148,.05,0,0,0,22)
  for(const s of [-1,1]){
   orb(hair,s*.081,.029,.139,.017,.023,.012)
   orb(ivory,s*.081-.004,.037,.151,.006)
   orb(pink,s*.123,-.008,.132,.03,.017,.009,0,0,0,12)
   orb(white,s*.135,-.213,.097,.069,.046,.049,0,0,0,13)
  }
  orb(0x9c4136,0,.001,.151,.017,.01,.008)
  for(const s of [-1,1])orb(0x9c4136,s*.012,-.019,.148,.017,.005,.004,0,0,s*.32)
  orb(0xff7622,.004,-.17,.143,.105,.088,.038,0,0,0,16)
  orb(0xffb34d,-.038,-.142,.175,.023,.012,.008,0,0,.43)
  for(const sign of [-1,1]){
   orb(0x548527,sign*.031,-.087,.166,.042,.021,.012,0,0,sign*.32)
   orb(white,sign*.1,-.165,.169,.036,.044,.025,0,0,sign*.34,14)
   for(let i=0;i<3;i++)orb(light,sign*(.29-i*.015),.119-i*.139,.082,.018,.033,.009,0,0,sign*(.4-i*.58),8)
  }
 }
 // Rounded tapered stitches, hair locks and embroidered seams in local space.
 function cord(c,pts,r,steps=10){
  const path=new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p)))
  const facets=r<.009?4:6
  const g=new T.TubeGeometry(path,steps,r,facets,false)
  const pos=g.attributes.position
  for(const index of [0,steps]){
   const point=path.getPoint(index/steps)
   for(let j=0;j<=facets;j++)pos.setXYZ(index*(facets+1)+j,point.x,point.y,point.z)
  }
  g.computeVertexNormals();add(g,c,0,0,0,1,1,1)
 }
 // Thin folded surfaces are built in pairs to shade either side of paper.
 // Keeping them in the cast's vertex-colour batch costs no extra draw calls.
 function fold(c,a,b,d){
  const p=[...a,...b,...d,...a,...d,...b]
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(p,3))
  g.setIndex([0,1,2,3,4,5]);g.computeVertexNormals()
  add(g,c,0,0,0,1,1,1)
 }
 function stick(c,a,b,r,tip=r,n=7){
  const p=new T.Vector3(...a),v=new T.Vector3(...b).sub(p)
  const h=v.length(),rot=new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),v.normalize()))
  p.addScaledVector(v,h*.5)
  rod(c,p.x,p.y,p.z,tip,r,h,rot.x,rot.y,rot.z,n)
 }
 function flower(c,x,y,z,d){
  for(let i=0;i<5;i++){
   const a=tau*i/5
   orb(c,x+sin(a)*.54*d,y+cos(a)*.54*d,z,.32*d,.5*d,.16*d,0,0,-a,7)
  }
  orb(light,x,y,z+d*.16,.26*d,.26*d,.14*d,0,0,0,7)
 }
 function maple(c,d){
  const pts=[[0,1],[.145,.452],[.528,.718],[.414,.183],[.88,.329],[.637,.007],[.846,-.23],[.29,-.293],[.384,-.453],[0,-.34],[-.384,-.453],[-.29,-.293],[-.846,-.23],[-.637,.007],[-.88,.329],[-.414,.183],[-.528,.718],[-.145,.452]]
   .map(([x,y],i)=>[x*d,y*d,(i%2?-.06:.033)*d])
  const root=[0,-.248*d,.13*d]
  for(let j=0;j<pts.length;j++)fold(c,root,pts[j],pts[(j+1)%pts.length])
  for(const i of [0,2,4,14,16])stick(0xffbc49,root,pts[i],.021*d,.005*d,5)
 }
 function tassel(c,L){
  cord(honey,[[0,.01,0],[.008,-L*.35,0],[0,-L*.53,0]],.0042,4)
  orb(jade,0,-L*.39,0,.017,.021,.017,0,0,0,8)
  rod(light,0,-L*.51,0,.013,.014,.011,0,0,0,8)
  for(let i=-2;i<=2;i++)stick(i%2?c:0xbc3242,[i*.003,-L*.52,0],[i*.011,-L-.006*cos(i),i%2*.005],.004,.007,5)
 }
 function braidBand(c,x,y,z,r){
  rod(c,x,y,z,r,r,.022,0,0,0,14)
  rod(light,x,y+.013,z,r+.001,r+.001,.005,0,0,0,14)
  rod(light,x,y-.013,z,r+.001,r+.001,.005,0,0,0,14)
 }
 // The stall's four goods have different silhouettes even on a small screen.
 // All start on the palm plane or at the dowel held in the fist.
 function goods(kind){
  if(kind==='gam'){
   bowl(0xff7a1a,0,.005,0,.105,.16,.101,[[0,0],[.45,0],[.83,.129],[1,.445],[.98,.73],[.71,.952],[.29,1],[0,.91]],16,.042)
   for(let k=0;k<4;k++){
    const a=tau*k/4+.326
    orb(k%2?leaf:0x8fac2b,.04*sin(a),.161,.04*cos(a),.027,.013,.052,.18,a,.17,7)
   }
   rod(0x6a411a,0,.174,0,.009,.014,.048,.09,0,-.24,7)
   orb(0xffcb6a,-.043,.111,.085,.024,.011,.006,-.29,-.52,.46,8)
   orb(0xffedab,-.02,.119,.094,.005,.006,.003,0,0,0,6)
  }else if(kind==='jar'){
   bowl(0xe2f8ea,0,0,0,.092,.221,.092,[[0,0],[.68,0],[.7,.079],[.94,.214],[1,.45],[.88,.614],[.426,.77],[.376,.91],[.49,.968],[.493,1],[.344,1],[.344,.93],[0,.916]],16)
   for(const [y,r,h] of [[.016,.064,.01],[.052,.088,.008],[.125,.086,.007],[.214,.047,.012]]){
    rod(0x235181,0,y,0,r,r,h,0,0,0,16)
   }
   rod(0x397b87,0,.211,0,.032,.033,.006,0,0,0,12)
   flower(0x216197,0,.089,.093,.031)
   for(const s of [-1,1])orb(jade,.057*s,.097,.071,.01,.021,.004,-.06,.669*s,-.61*s,8)
  }else if(kind==='root'){
   if(notches){
    const kit=new Kit(1)
    crop(kit,'mu',213)
    // Reverse only the thin leaves. The crowd shares a single-sided pass.
    const count=kit.tri.length
    for(let i=0;i<count;i+=3)if(kit.ink[3*kit.tri[i]+2]===5)kit.tri.push(kit.tri[i],kit.tri[i+2],kit.tri[i+1])
    const g=kit.geometry()
    add(g,0xffffff,0,-.011,0,.816,.748,.808)
    return
   }
   bowl(0xfff3c8,0,-.003,0,.073,.193,.072,[[0,0],[.32,.026],[.66,.169],[.921,.439],[1,.664],[.859,.82],[.64,.94],[0,1]],13)
   for(let i=-2;i<=2;i++){
    const a=i*.37,h=.223+.042*cos(i*2.8)
    const x=.082*sin(a)
    stick(0xc1cc48,[0,.168,.003],[x,h,.007],.007,.006,6)
    orb(i%2?0x85bd34:0x4f902d,x,h-.003,i%2*.013,.032,.064,.021,.21*i,0,-a,7)
   }
   for(const [x,y] of [[-.021,.085],[.017,.122],[-.02,.069]])orb(0xdebc76,x,y,.065,.014,.002,.003,0,.26,0,6)
  }
 }
 function swatch(){
  const c=0xbd2849
  box(c,0,-.116,0,.245,.227,.012)
  rod(c,0,-.011,0,.018,.018,.25,0,0,PI/2,10)
  for(const s of [-1,1]){
   box(light,s*.107,-.124,.007,.008,.211,.005)
   box(ivory,s*.091,-.126,.007,.003,.213,.004)
   for(let j=0;j<3;j++){
    const x=s*(.031+j*.032)
    stick(j===1?light:ivory,[x,-.224,0],[x,-.255,.002],.004,.005,5)
   }
  }
  for(const h of [-.042,-.201])box(light,0,h,.007,.244,.008,.005)
  box(jade,0,-.123,.008,.102,.102,.007,0,0,PI/4)
  flower(ivory,0,-.122,.014,.048)
 }
 function pinwheel(){
  for(let k=0;k<4;k++){
   const a=tau*k/4
   const turn=(x,y,z)=>[cos(a)*x-sin(a)*y,sin(a)*x+cos(a)*y,z]
   const c=[0xe73723,0xffc118,0x027e8c,0x34539e][k]
   const h=[0xff8158,0xffea8d,0x55d4b8,0x6caedc][k]
   const root=turn(0,0,0),p=turn(-.036,.156,.012),b=turn(.079,.142,-.004)
   const ridge=turn(.052,.079,.034),tip=turn(.092,.112,.022)
   fold(c,root,p,ridge);fold(c,p,b,ridge);fold(c,b,ridge,tip)
   fold(h,tip,ridge,turn(.013,.011,.037))
   fold(ivory,turn(-.016,.139,.014),turn(.015,.128,.022),turn(-.013,.119,.021))
  }
  rod(0x77382d,0,0,.006,.018,.017,.077,PI/2,0,0,8)
  orb(0xffdf5a,0,0,.043,.031,.031,.019,0,0,0,10)
  orb(red,0,0,.058,.014,.014,.011,0,0,0,8)
 }
 function fan(){
  const tip=(angle,r,z)=>[r*sin(angle),r*cos(angle),z]
  for(let k=0;k<9;k++){
   const a=-.62+.155*k,b=a+.155
   const x=tip(a,.129,.017*(k%2)),y=tip(b,.129,.017*((k+1)%2)),u=tip(a,.309,.021*(k%2)),v=tip(b,.309,.021*((k+1)%2))
   stick(honey,[0,0,0],x,.005,.004,5)
   fold(k%2?ivory:0xf3c37a,x,u,y);fold(k%2?ivory:0xf3c37a,v,y,u)
   stick(red,u,v,.006,.006,5)
   if(k===0||k===8)stick(dark,[0,0,0],k?v:u,.007,.009,5)
  }
  orb(honey,0,0,.013,.015)
 }
 // A soft parcel for the shopper. The porter's woven load is wider at the rim.
 // The shoulder cords and loads share the spine's lean and counter-swing.
 function pack(body,porter){
  local=body
  for(const s of [-1,1]){
   const strap=[[.183*s,-.024,-.234],[.176*s,.152,-.128],[.151*s,.419,-.114],[.133*s,.448,.003],[.13*s,.421,.126],[.152*s,.28,.13],[.178*s,.056,.049],[.183*s,-.024,-.234]]
   cord(porter?0x986432:0x31527b,strap,.019,19)
   cord(porter?light:0xf8bd76,strap.map(([x,y,z])=>[x-s*.008,y,z+.014]),.004,19)
  }
  local=place(body,0,.034,-.301,.102)
  if(!porter){
   const cloth=[[0,0],[.68,0],[.938,.14],[1,.39],[.95,.61],[.838,.754],[.551,.855],[.326,.914],[.184,1],[0,1]]
   const first=cast.c.length
   bowl(0x4079a7,0,-.084,0,.243,.37,.185,cloth,20,.064)
   const colours=[0x285379,0x4e8d97,0x375c91,0x326792].map(c=>new T.Color(c))
   for(let i=first;i<cast.c.length;i+=3){
    const j=(i-first)/3,q=colours[Math.floor(j/cloth.length)%4]
    cast.c[i]=q.r;cast.c[i+1]=q.g;cast.c[i+2]=q.b
   }
   for(const s of [-1,1]){
    const seam=[[s*.022,.276,-.012],[s*.103,.194,-.117],[s*.14,.088,-.163],[s*.113,-.03,-.142],[0,-.082,-.067]]
    cord(light,seam,.011,10)
    orb(0x317e89,s*.065,.313,-.024,.077,.034,.043,.16,0,s*.63,10)
    orb(0x5c9fae,s*.078,.325,-.057,.049,.013,.01,0,0,s*.63,8)
   }
   orb(0xc55045,0,.289,-.037,.055,.045,.043,0,0,0,12)
   orb(light,0,.289,-.075,.024,.021,.011,0,0,0,8)
   local=place(local,0,.086,-.203,0,PI)
   flower(ivory,0,0,0,.048)
   return
  }
  const basket=[[0,0],[.779,0],[.813,.062],[.96,.742],[1,.984],[.983,1],[.89,1],[.85,.822],[0,.799]]
  bowl(0xb16d37,0,-.16,0,.241,.449,.172,basket,18)
  for(let i=0;i<14;i++){
   const a=tau*i/14+.15
   stick(0x743823,[.19*sin(a),-.15,.138*cos(a)],[.243*sin(a),.29,.172*cos(a)],.009,.01,6)
  }
  for(let j=0;j<9;j++){
   const r=.191+.0064*j
   ring(j%2?0xd48a3f:0xe3ab55,0,-.134+j*.052,0,r,.719*r,j===8?.017:.009,PI/2,0,0,16)
  }
  for(const s of [-1,1]){
   stick(wood,[.139*s,-.239,.044],[.132*s,.402,.061],.018,.014,7)
   stick(wood,[.139*s,-.146,.064],[.139*s,-.121,-.197],.016,.012,6)
  }
  // Bound autumn sheaves. Curved tips lean away from the hat brim.
  for(let j=-1;j<=1;j++){
   const x=.102*j,h=.42+.035*cos(j*2.9)
   stick(0xcd9238,[x*.75,.166,-.038],[x,h-.092,-.13],.043,.033,8)
   for(let k=-1;k<=1;k++){
    const u=x+.039*k+.018*j,y=h-.019*abs(k)
    const p=[u,y,-.173],tip=[u+.031*k,y-.032,-.208]
    stick(0xd6932d,[x*.926,h-.135,-.103],p,.008,.004,5)
    stick(light,p,tip,.004,.002,5)
    for(let m=0;m<4;m++){
     orb((k+m)%2?0xe5a236:0xffcf57,u+.009*k*m,y-.013*m,-.171-.012*m,.009,.019,.011,.49,.18*k,(m%2?1:-1)*.55,5)
    }
   }
   ring(wood,x*.933,h-.111,-.111,.038,.04,.008,PI/2,0,0,8)
  }
  cord(light,[[-.211,.195,-.092],[-.072,.112,-.183],[.072,.112,-.183],[.211,.195,-.092]],.012,9)
 }
 // Wrist-space grip. A carrying palm, a closed grip and a waving hand
 // have different silhouettes. The object shares its hand's transform.
 function hand(wrist,skin,s,kind){
  local=wrist
  if(!kind){
   orb(skin,0,-.047,.003,.052,.061,.034,0,0,0,12)
   const fingers=joint(wrist,0,-.078,.006)
   local=fingers
   for(let j=0;j<4;j++){
    const r=(j-1.5)/1.5,h=[.041,.047,.046,.037][j]
    orb(skin,s*r*.04,-.018,.002,.014,h,.016,-.08,0,s*r*.155,9)
   }
   local=wrist
   orb(skin,.047*s,-.049,.021,.02,.039,.02,-.49,0,.55*s,9)
   return {fingers}
  }
  if(kind==='gam'||kind==='jar'||kind==='root'){
   orb(skin,0,.027,.048,.061,.043,.077,-.29,0,0,10)
   for(let i=-1.5;i<=1.5;i++){
    orb(skin,s*i*.026,.067-.005*abs(i),.119,.016,.025,.044,-.38,0,0,8)
   }
   orb(skin,-s*.052,.062,.062,.022,.027,.048,-.35,-s*.17,0,8)
   const item=joint(wrist,0,.077,.093)
   local=item;goods(kind)
   return {item,zone:[item,0,.108,0,.114]}
  }
  const center=[0,.037,.058]
  orb(skin,0,.028,.027,.056,.061,.046,-.39,0,0,11)
  for(let i=-1.5;i<=1.5;i++){
   if(kind==='silk')orb(skin,s*i*.024,.034,.077,.015,.036,.022,-.128,0,0,8)
   else orb(skin,s*.013,.041+.024*i,.072,.044,.014,.02,0,.187*s,0,8)
  }
  orb(skin,-s*.036,.062,.079,.02,.034,.019,.332,0,-s*.438,9)
  const item=joint(wrist,...center)
  local=item
  if(kind==='silk'){
   rod(wood,.163*s,0,0,.012,.012,.432,0,0,PI/2,9)
   for(const k of [-.05,.379])orb(honey,k*s,0,0,.02,.022,.02,0,0,0,8)
   const cloth=joint(item,.221*s,0,.003)
   cloth.scale.y=.844;cloth.updateWorldMatrix(true,false)
   local=cloth;swatch()
   return {item,cloth,zone:[cloth,0,-.118,0,.141]}
  }
  if(kind==='inkkeeper'){
   // A broad paste brush. The splayed tips stay clear of the cuffs.
   rod(0xb46129,0,.053,0,.016,.013,.263,0,0,0,9)
   rod(0xba271b,0,.124,0,.018,.018,.067,0,0,0,8)
   box(0xffbf40,0,.169,0,.109,.043,.035)
   box(0x612523,0,.19,0,.107,.013,.036)
   for(let i=-4;i<=4;i++){
    box(i%2?0xd0a062:0xe1b576,i*.0121,.223,0,.014,.059,.027,0,0,-.009*i)
    box(0x201e25,i*.0125,.251+.002*sin(i*2),.001,.014,.019,.026,0,0,-.011*i)
   }
   return {item,zone:[item,0,.193,0,.091]}
  }
  if(kind==='reel'){
   // A hand-sized spindle that matches the eight slats in the shop.
   // The handle stays in the palm while the cage can turn on its own.
   rod(bark,0,.058,0,.015,.012,.247,0,0,0,10)
   const drum=joint(item,0,.175,0)
   local=drum
   for(let k=0;k<8;k++){
    const a=k*PI/4
    rod(k===2?0xd24728:bark,.066*sin(a),0,.066*cos(a),.005,.005,.154,0,0,0,6)
    if(k<4)for(let y of [-.064,.064])box(k%2?0xb96a26:honey,0,y,0,.011,.014,.147,0,a)
   }
   rod(0xffdda4,0,0,0,.078,.078,.089,0,0,0,8)
   for(let j=-3;j<=3;j++)rod(0xfff2c4,0,.012*j,0,.0794,.0794,.0067,0,0,0,8)
   for(let y of [-.064,.064])rod(wood,0,y,0,.024,.024,.032,0,0,0,10)
   orb(jade,0,.082,0,.015,.017,.015)
   return {item,drum,zone:[item,0,.171,0,.11]}
  }
  if(kind==='breeze'||kind==='windboy'){
   rod(bark,0,.121,0,.01,.013,.446,0,0,0,7)
   braidBand(0xc94638,0,-.069,0,.014)
   const wheel=joint(item,0,.331,.029)
   local=wheel;pinwheel()
   return {item,wheel,zone:[wheel,0,0,0,.154]}
  }
  if(kind==='maple'){
   const stems=[]
   for(const [x,y,c,d,a,b] of [[.035,.219,0xffbf16,.098,-.455,.012],[-.072,.223,0xe83c1a,.132,.316,.05]]){
    local=joint(item);stems.push(local)
    stick(0x974918,[0,-.092,0],[x,y-.044,b],.007,.003,6)
    local=place(local,x,y,b,.074,-.02,a)
    maple(c,d)
   }
   return {item,stems,zone:[item,-.023,.234,.043,.139]}
  }
  if(kind==='scroll'){
   for(let j=-1;j<=1;j++){
    const x=.029*j,z=-.031*abs(j)
    rod(j?0xf1d193:ivory,x,.053,z,.022,.022,.391-.039*abs(j),0,0,0,9)
    rod(wood,x,.248-.019*abs(j),z,.008,.008,.029,0,0,0,8)
   }
   for(const h of [-.084,.163])braidBand(red,0,h,-.013,.058)
   const knot=joint(item,-s*.046,.147,.025)
   local=knot;tassel(0xf79225,.123)
   return {item,knot,zone:[item,0,.145,0,.096]}
  }
  if(kind==='fan'){
   rod(wood,0,-.011,0,.013,.011,.176,0,0,0,8)
   local=place(item,0,.05,0)
   fan()
   return {item,zone:[item,0,.252,0,.158]}
  }
 }
 // Two-link solve in jacket space. The elbow swings below and slightly
 // outside the hand. The wrist is counter-rotated so a cup stays upright.
 const downAxis=new T.Vector3(0,-1,0),armAim=new T.Vector3(),pole=new T.Vector3()
 const foreDir=new T.Vector3(),upPalm=new T.Vector3(),across=new T.Vector3(),along=new T.Vector3()
 const inv=new T.Quaternion(),handFrame=new T.Matrix4(),carry=new T.Quaternion()
 const mix=(a,b,t)=>a+(b-a)*t
 function reach(p,body,x,y,z,wave,sway,palm,spin){
  const {arm,fore,wrist,side,item,fingers}=p
  const a=.221,b=.217
  if(p.shelf!==null){
   // Counter-aligned reaches stay behind stacked goods during a bow.
   armAim.set(side*(.174+x),.381+y,z).applyAxisAngle(footAxis,p.shelf)
   armAim.applyQuaternion(inv.copy(body.quaternion).invert()).sub(arm.position)
   spin+=p.shelf-body.rotation.y
  }else armAim.set(side*x,y,z)
  const length=armAim.length()
  // Soft limits preserve a bend and avoid a snap near full extension.
  const distance=length>.391?.434-.043*Math.exp((.391-length)/.043):
   length<.242?.222+.02*Math.exp((length-.242)/.02):length
  armAim.normalize()
  pole.set(side*(.53+.47*wave),-1,-.89)
  pole.addScaledVector(armAim,-pole.dot(armAim)).normalize()
  const horiz=(a*a-b*b+distance*distance)/(2*distance)
  pole.multiplyScalar(Math.sqrt(a*a-horiz*horiz)).addScaledVector(armAim,horiz)
  foreDir.copy(armAim).multiplyScalar(distance).sub(pole).normalize()
  arm.quaternion.setFromUnitVectors(downAxis,pole.normalize())
  inv.copy(arm.quaternion).invert()
  fore.quaternion.setFromUnitVectors(downAxis,along.copy(foreDir).applyQuaternion(inv))
  inv.multiplyQuaternions(arm.quaternion,fore.quaternion).invert()
  if(item){
   // Folded paper and flowers can tip as a child sweeps the stick.
   carry.setFromEuler(euler.set(0,body.rotation.y+spin,0))
   wrist.quaternion.copy(inv).multiply(q.copy(body.quaternion).invert()).multiply(carry)
  }else{
   along.copy(foreDir).negate()
   upPalm.set(-side*(1-wave)*(1-.64*palm),.096+.878*palm,.223+.803*wave)
   across.crossVectors(along,upPalm).normalize()
   upPalm.crossVectors(across,along)
   handFrame.makeBasis(across,along,upPalm)
   wrist.quaternion.copy(inv).multiply(q.setFromRotationMatrix(handFrame))
   wrist.rotateX(.493*wave)
   wrist.rotateZ(side*(.065+.143*sway)*wave)
   fingers.rotation.x=-.291+.303*wave+.035*sway
  }
 }
 function face(head,skin,seed,female,young){
  const g=geom('cheeks',()=>new T.SphereGeometry(1,32,24)),first=cast.c.length
  {
   add(g,skin,0,.009,0,.237,.231,.219)
   const p=g.attributes.position
   for(let j=0;j<p.count;j++){
    const x=abs(p.getX(j)),y=p.getY(j),z=p.getZ(j)
    if(z<.25)continue
    const blush=Math.exp(-(((x-.585)/.196)**2+((y+.23)/.12)**2))*(female?.5:.34)
    const under=.13*Math.exp(-(((x-.39)/.19)**2+((y-.17)/.22)**2))
    cast.c[first+3*j]*=1+blush*.49-under
    cast.c[first+3*j+1]*=1-blush*.92-under
    cast.c[first+3*j+2]*=1-blush*.4-under
   }
  }
  const z=(x,y)=>.219*Math.sqrt(Math.max(.05,1-(x/.237)**2-((y-.009)/.231)**2))
  const lip=0x81342d,w=young?.045:seed===6?.04:.036
  const smileRig=joint(head,0,-.061,.208),brows=joint(head,0,.082,.206)
  local=place(smileRig,0,.061,-.208)
  const smile=Array.from({length:9},(_,i)=>{
   const k=i/4-1,x=w*k,y=-.069+.013*k*k
   return [x,y,z(x,y)+.0024]
  })
  cord(lip,smile,.0047,16)
  {
   const gape=young?.018:female?.014:.012
   const p=[],tri=[]
   // A smile with a single curved opening.
   for(let j=0;j<=12;j++){
    const u=j/6-1,x=w*u,y=-.067+.011*u*u,low=y-gape*(1-u*u)
    p.push(x,low,z(x,low)+.003,x,y,z(x,y)+.003)
    const k=2*j;if(j)tri.push(k-2,k,k-1,k,k+1,k-1)
   }
   const mesh=new T.BufferGeometry();mesh.setAttribute('position',new T.Float32BufferAttribute(p,3));mesh.setIndex(tri);mesh.computeVertexNormals()
   add(mesh,0x642435,0,0,0,1,1,1)
   orb(0xd95c54,0,-.067-.764*gape,z(0,-.067-.764*gape)+.004,.017,.003,.0018,.32,0,0,8)
  }
  local=head
  orb(skin,0,-.021,.216,.014,.010,.010,0,0,0,14)
  for(const side of [-1,1]){
   local=head
   orb(skin,side*.219,-.005,-.003,.041,.051,.04,0,0,0,13)
   orb(0xea916d,side*.238,-.006,.024,.014,.025,.01,0,side*.59,0,10)
   local=place(brows,0,-.082,-.206)
   const brow=Array.from({length:7},(_,j)=>{
    const x=side*(.055+.066*j/6),y=(young?.079:.086)+.009*sin(PI*j/6)-(seed===2?.008:.003)*j/6
    return [x,y,z(x,y)+.002]
   })
   cord(0x512b26,brow,female?.005:.007,9)
  }
  local=head
  return {smileRig,brows}
 }
 const tunic=[[0,0],[.96,0],[1,.075],[.86,.42],[.89,.66],[1,.87],[.8,.946],[.416,1],[0,1]]
 // A walking lane has two straight sides and two round ends. More of
 // the stride clock is spent on the bends so that the turns stay gentle.
 function lane(travel){
  const r=.22,h=travel-r,arc=PI*r*1.75,half=2*h+arc
  return (dist,side=0)=>{
   const d=((dist+h)%(2*half)+2*half)%(2*half),f=d<half?1:-1
   const a=d%half
   if(a<2*h)return [f*(r+side),f*(a-h),f===1?0:-PI]
   const t=PI*(a-2*h)/arc
   return [f*(r+side)*cos(t),f*(h+(r+side)*sin(t)),-t-(f===1?0:PI)]
  }
 }
 const wrap=a=>Math.atan2(sin(a),cos(a))
 const ease=t=>t*t*(3-2*t)
 const footAxis=new T.Vector3(0,1,0),toeAxis=new T.Vector3(1,0,0),footQ=new T.Quaternion()
 // A moving chima follows the shoe beneath each pleat. Stations are at
 // every fourth fold. The stitched border shares its cloth's skin weights.
 const rimCount=9,shoeTop=[
  [0,.002,.187],[-.053,-.011,.147],[.053,-.011,.147],[0,-.009,-.103],
  [-.061,-.006,-.054],[.061,-.006,-.054],[0,.048,0]
 ]
 const ankleCenter=new T.Vector3()
 function drape(rim,skirt,hip,knee,ankle){
  inv.copy(skirt.quaternion).invert()
  ankleCenter.copy(ankle.position).applyQuaternion(knee.quaternion).add(knee.position)
   .applyQuaternion(hip.quaternion).add(hip.position).sub(skirt.position).applyQuaternion(inv)
  q.copy(inv).multiply(hip.quaternion).multiply(knee.quaternion).multiply(ankle.quaternion)
  for(const corner of shoeTop){
   v.fromArray(corner).applyQuaternion(q).add(ankleCenter)
   const x=v.x/.287,z=v.z/.236,r=Math.hypot(x,z)
   if(r<=.09)continue
   const clearance=(v.y+.615)*ease(clamp((r-.09)/.708))
   for(const s of rim){
    const dot=(s.x*x+s.z*z)/r
    const lift=clearance*ease(clamp((dot+.26)/.918))
    s.bone.position.y=Math.max(lift,s.bone.position.y)
   }
  }
 }
 function figure(x,z,angle,size,female,dress,coat,hat,style,travel=0,seed=0,role=''){
  const firstPart=movingParts.length
  const held=({gam:1,jar:-1,root:1,silk:-1,inkkeeper:1,reel:-1,windboy:-1,breeze:-1,scroll:-1,maple:-1,fan:-1})[role]||0
  const kindScroll=role==='scroll',porter=role==='porter',bundle=role==='bundle',seller=style==='sell'||style==='vendor'
  const phase=seed*2.19,skin=[0xffc28b,0xffce9c,0xf2af7c][seed%3]
  const base=joint(rig,x,0,z,0,angle,0,size)
  const lower=joint(base,0,.633),body=joint(lower,0,.022),mom=style==='mother'
  shadows.push({p:base.position,w:.419*size,d:.387*size})
  const head=joint(body,0,.684,.012)
  local=head
  const young=size<.87,streetKid=young&&female,tailor=female&&style==='sell'
  const ties=[]
  const {smileRig,brows}=face(head,skin,seed,female,young)
  orb(hair,0,hat?.059:.073,-.038,.242,hat?.212:.224,.214,0,0,0,17)
  for(const sign of [-1,1]){
   const split=streetKid?-.037:tailor?.027:0
   orb(hair,sign*(hat?.099:.113)+split*.4,hat?.151:.185,hat?.059:.082,hat?.111:.134,.082,hat?.093:.105,0,0,-sign*.423,15)
  }
  if(streetKid){
   for(let j=-2;j<=2;j++)orb(hair,.052*j,.182+.005*j*j,.123-.005*j*j,.041,.076,.061,.35,0,-.19,16)
  }
  const eyes=joint(head,0,.014),pupils=joint(eyes,0,0,.205)
  function lens(c,y,z,width,height,depth){
   const shape=geom('iris',()=>new T.LatheGeometry([[1,0],[.74,.68],[0,1]].map(([r,h])=>new T.Vector2(r,h)),14).rotateX(PI/2))
   add(shape,c,0,y,z,width,height,depth)
  }
  for(const sign of [-1,1]){
   const eyeX=sign*(young?.087:.084),size=young?1.06:female?.998:.95
   local=place(eyes,eyeX,0,.205,0,sign*.35,0,size)
   lens(0xfff4e1,0,-.001,.038,.041,.008)
   cord(0x34222a,[[-sign*.034,.02,.003],[-sign*.017,.036,.007],[0,.039,.007],[sign*.017,.036,.007],[sign*.034,.021,.003]],female?.0046:.0033)
   if(female)cord(0x34222a,[[sign*.021,.032,.006],[sign*.034,.03,.005],[sign*.043,.037,.003]],.003,5)
   local=place(pupils,eyeX,0,0,0,sign*.35,0,size)
   lens(0x472129,0,.004,.031,.039,.009)
   lens(0xa45121,-.015,.009,.024,.022,.004)
   lens(0x211723,.006,.012,.024,.028,.005)
   orb(0xffdfab,.008,-.021,.015,.004,.004,.002,0,0,0,10)
   orb(0xfffafe,-.009,.012,.016,.009,.01,.0025,0,0,0,12)
  }
  local=head
  if(female){
   if(mom){
    for(let l=-1;l<=1;l+=2){
     orb(0x301d25,l*.158,.134,.092,.104,.14,.073,0,.36*l,-.41*l,22)
     orb(hair,l*.208,.034,.064,.039,.107,.057,0,0,.11*l,16)
    }
   }
   if(streetKid){
    for(const side of [-1,1]){
     local=head
     orb(hair,side*.197,.183,-.111,.077,.082,.083,0,0,0,12)
     orb(0xb2283a,side*.191,.152,-.115,.081,.024,.082,0,0,side*.46,12)
     const tail=joint(head,side*.228,.163,-.146)
     local=tail;ties.push({tail,side})
     for(const k of [-1,1]){
      const h=k<0?.116:.151,c=k<0?0xd6474d:0xef9539
      const a=side*(k<0?.19:.4)
      const r=place(tail,side*.012*k,-.5*h,-.018*k,0,-side*.372,a)
      local=r
      box(c,0,0,0,.036,h,.009)
      box(light,0,-.39*h,0,.037,.007,.011)
     }
     local=head
     orb(0xcf3346,.245*side,.143,-.143,.031,.026,.029,0,0,0,8)
    }
   }else{
    orb(hair,0,.018,-.244,.122,.126,.115,0,0,0,14)
    rod(light,0,.046,-.256,.009,.009,.36,0,0,PI/2)
    orb(0xcf3949,.156,.046,-.256,.033)
    orb(0xffd272,.173,.052,-.273,.013)
   }
   for(let side of [-1,1])orb(hair,side*.202,.098,.018,.049,.109,.102,0,0,.06)
   const bloom=(a,b,c,size)=>{
    for(let j=0;j<5;j++)orb(streetKid?0xffc545:tailor?0xfbe9b4:0xfd6576,a+size*.023*cos(tau*j/5),b+size*.023*sin(tau*j/5),c,.018*size,.019*size,.014*size,0,.42,tau*j/5,12)
    orb(tailor?0xc82741:light,a,b,c+.012*size,.013*size,.013*size,.012*size,0,0,0,12)
   }
   bloom(.187,.128,.164,1)
   if(tailor)bloom(.217,.085,.131,.62)
   if(!streetKid){
    for(const s of [-1,1]){
     cord(0x4e3032,[[s*.039,.225,.171],[s*.122,.194,.183],[s*.199,.148,.151],[s*.229,.073,.091]],.0038,6)
     cord(0x3d2832,[[s*.112,.223,.164],[s*.171,.184,.167],[s*.222,.098,.118]],.0042,5)
    }
   }
  }else{
   orb(hair,0,.277,-.035,.071,.082,.074)
   rod(hair,0,.283,-.036,.082,.082,.055)
   if(hat===1){
    // A narrower traveling hat clears the near edge of the walking lane.
    const brim=kindScroll?.341:.404
    rod(0x1d2028,0,.187,-.018,brim,brim+.002,.019,0,0,0,24)
    rod(0x242538,0,.157,-.011,.244,.232,.047,0,0,0,18)
    rod(0x262b38,0,.294,-.013,.165,.224,.219,0,0,0,20)
    ring(0x3e3843,0,.404,-.013,.164,.164,.006,PI/2,0,0,16)
    ring(0x44343b,0,.187,-.018,brim,brim,.005,PI/2,0,0,24)
    rod(0x384452,0,.22,-.014,.219,.227,.034,0,0,0,20)
    for(const side of [-1,1]){
     rod(0x442c2a,side*.186,-.034,.149,.005,.005,.485,-.238,0,-side*.349,6)
     rod(0x442c2a,side*.052,-.274,.196,.005,.005,.118,0,0,-side*1.11,6)
     orb(0x9f6335,side*.107,-.248,.201,.013)
    }
   }else if(hat===2){
    rod(0xdba653,0,.269,-.029,.087,.415,.214,0,0,0,21)
    ring(0x84502e,0,.166,-.029,.404,.404,.014,PI/2,0,0,22)
    ring(0xd48b37,0,.22,-.029,.32,.32,.01,PI/2,0,0,22)
    for(let i=0;i<14;i++){
     const a=tau*i/14
     stick(i%2?0xc87e30:0xf7c775,[.088*sin(a),.376,.088*cos(a)-.029],[.404*sin(a),.172,.404*cos(a)-.029],.003,.005,5)
    }
    ring(0xbd732f,0,.303,-.029,.199,.199,.008,PI/2,0,0,16)
    rod(0xa65e28,0,.377,-.029,.075,.093,.009,0,0,0,12)
   }else{
    rod(hat===3?ivory:navy,0,.161,-.012,.227,.244,.072,0,0,0,17)
    orb(hat===3?ivory:navy,.192,.168,-.156,.049,.061,.076)
    if(young){
     const band=joint(head,.174,.154,-.164)
     ties.push({tail:band,side:1})
     local=band
     for(const k of [0,1]){
      const f=place(band,.022+k*.015,-.062,-.044*k,.37+k*.31,-.61,.46-k*.19)
      local=f
      box(navy,0,0,0,.053,.178-.04*k,.011)
      box(0xf4b540,0,-.065+k*.021,0,.054,.009,.012)
     }
     local=head;orb(0xf4b540,.165,.152,.15,.013,.013,.012,0,0,0,7)
    }
   }
  }
  local=body
  rod(skin,0,.463,0,.101,.094,.142)
  const end=female?.028:-.099
  const jacketStart=cast.c.length
  bowl(coat,0,end,0,.199,.487-end,.156,tunic,24)
  for(let i=jacketStart;i<cast.c.length;i+=3){
   const h=tunic[(i-jacketStart)/3%tunic.length][1]
   const shade=.81+.23*h+.026*cos((i-jacketStart)*.52)
   cast.c[i]*=shade;cast.c[i+1]*=shade;cast.c[i+2]*=shade
  }
  const sash=streetKid?0x087777:tailor?plum:kindScroll?0x862941:0x992d40,underskirt=female?joint(lower,0,.078):null
  const drapeRim=bundle?Array.from({length:rimCount},(_,k)=>({
   bone:joint(underskirt),x:sin(tau*k/rimCount),z:cos(tau*k/rimCount)
  })):null
  // The crossed collar follows the jacket instead of intersecting it.
  function collar(xa,ya,xb,yb,width,margin){
   const pts=[],faces=[],n=12
   for(let j=0;j<=n;j++){
    const t=j/n,x=xa+(xb-xa)*t,y=ya+(yb-ya)*t
    const h=clamp((y-end)/(.487-end))
    const i=tunic.findIndex((v,i)=>i>0&&v[1]>=h)
    const [ra,ha]=tunic[i-1],[rb,hb]=tunic[i],r=ra+(rb-ra)*(h-ha)/(hb-ha)
    for(const side of [-1,0,1]){
     const X=x+side*width
     const z=.156*Math.sqrt(Math.max(.06,r*r-(X/.199)**2))+margin+.002*(1-abs(side))
     pts.push(X,y,z)
    }
    if(j<n)for(let k=0;k<2;k++){const b=3*j+k;faces.push(b,b+3,b+1,b+1,b+3,b+4)}
   }
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pts,3));g.setIndex(faces);g.computeVertexNormals()
   add(g,ivory,0,0,0,1,1,1)
  }
  collar(-.076,.477,-.004,.349,.020,.008)
  collar(.078,.477,-.068,.238,.023,.014)
  orb(sash,-.069,.245,.156,.028,.021,.016,0,0,0,14)
  cord(sash,[[-.069,.245,.156],[-.104,.191,.166],[-.136,.104,.137]],.014)
  if(female){
   box(streetKid?0x139686:0xc5414a,-.06,.156,.157,.028,.19,.014,0,0,-.118)
   box(light,-.067,.081,.166,.029,.009,.004,0,0,-.118)
   orb(honey,-.07,.246,.18,.017,.016,.011,0,0,0,8)
   orb(light,-.074,.25,.19,.006,.006,.003,0,0,0,6)
   for(let s of [-1,1])orb(sash,-.076+s*.045,.252,.163,.041,.023,.01,0,0,s*.3,15)
   const hemStart=cast.c.length
   local=underskirt
   const profile=[[0,0],[.9,0],[.989,.035],[1,.09],[1,.092],[1,.106],[1,.108],[.994,.151],[.994,.153],[.994,.161],[.994,.163],[.93,.41],[.78,.74],[.49,1],[0,1]]
   bowl(dress,0,-.598,0,.287,.632,.236,profile,36,.093)
   // Embroidered bands share the folds of the skirt, even as it sways.
   const gold=new T.Color(light),thread=new T.Color(ivory)
   for(let j=hemStart;j<cast.c.length;j+=3){
    const row=((j-hemStart)/3)%profile.length
    const c=row===4||row===5?gold:(mom||style==='vendor'||streetKid)&&(row===8||row===9)?thread:null
    if(!c){
     const column=Math.floor((j-hemStart)/3/profile.length),y=profile[row][1]
     const tint=.84+.23*y+(column%2?.069:-.047)
     cast.c[j]*=tint;cast.c[j+1]*=tint;cast.c[j+2]*=tint
     continue
    }
    const brightness=.94+.07*sin((j-hemStart)/3/profile.length*PI)
    cast.c[j]=brightness*c.r;cast.c[j+1]=brightness*c.g;cast.c[j+2]=brightness*c.b
   }
   // Pick points on the outer pleats. The small stitches follow the swaying hem.
   for(let k=1;k<36;k+=4){
    const a=tau*k/36,r=1.088
    local=place(underskirt,.287*r*sin(a),-.458,.236*r*cos(a),-.102,a)
    const d=streetKid?.017:.012
    for(const s of [-1,1])fold(s<0?light:ivory,[0,-d,.001],[s*d,0,.002],[0,d,0])
   }
   if(drapeRim){
    fromWorld.copy(underskirt.matrixWorld).invert()
    for(let j=hemStart;j<cast.p.length;j+=3){
     v.fromArray(cast.p,j).applyMatrix4(fromWorld)
     const index=4*j/3,weight=ease(clamp((-v.y-.073)/.337))
     const station=(Math.atan2(v.x/.287,v.z/.236)/tau+1)*rimCount
     const i=Math.floor(station),f=station-i
     cast.j[index+1]=drapeRim[i%rimCount].bone.slot
     cast.j[index+2]=drapeRim[(i+1)%rimCount].bone.slot
     cast.w[index]=1-weight
     cast.w[index+1]=weight*(1-f);cast.w[index+2]=weight*f
    }
   }
  }else{
   bowl(dress,0,.011,0,.188,.06,.153,[[.96,0],[1,.06],[1,.91],[.977,1]],24)
   box(0xbd864c,.048,.042,.149,.063,.033,.011,0,.235)
   box(wood,.049,.042,.155,.045,.021,.005,0,.235)
   box(light,.049,.042,.159,.009,.012,.004,0,.235,.785)
   if(young||kindScroll){
    const tag=place(body,-.114,.03,.139,.093,-.42)
    local=tag
    cord(0xf1b444,[[0,.031,-.001],[.009,-.011,.012],[.005,-.049,.022]],.005,5)
    orb(kindScroll?jade:0xbd3448,.004,-.079,.034,.046,.043,.021,0,0,0,9)
    rod(light,.004,-.046,.034,.023,.027,.012,0,0,0,8)
    box(light,.004,-.079,.055,.023,.023,.004,0,0,PI/4)
   }
  }
  if(bundle||porter)pack(body,porter)
  const arms=[],legs=[]
  for(const side of [-1,1]){
   const arm=joint(body,.174*side,.381),fore=joint(arm,0,-.221)
   local=arm
   // Single soft sleeve. Weight the elbow folds across both bones so the
   // colour stays continuous and the cuff remains rigid around the wrist.
   const first=cast.w.length
   const sleeve=[[.75,0],[.98,.07],[1,.19],[.936,.34],[.92,.46],[.933,.55],[.91,.68],[.953,.79],[.946,.852],[.834,.915],[.612,.957],[0,1]]
   bowl(coat,0,-.397,0,.105,.46,.111,sleeve,14)
   const rings=sleeve.length
   for(let j=first;j<cast.w.length;j+=4){
    const h=sleeve[((j-first)/4)%rings][1],f=ease(clamp((.525-h)/.29))
    cast.j[j+1]=fore.slot;cast.w[j]=1-f;cast.w[j+1]=f
   }
   local=fore
   if(mom)palms.push(fore)
   if(young){
    const first=cast.c.length
    const cuffs=[[.966,0],[1,.04],[1,.31],[1,.33],[.994,.657],[.994,.683],[.981,.962],[.951,1]]
    bowl(coat,0,-.159,0,.108,.071,.114,cuffs,14)
    const dye=(female?[0xb72c45,0xf8ce5f,0x1f827f]:[0x275384,0xf0b94a,0xc03b46]).map(c=>new T.Color(c))
    for(let j=first;j<cast.c.length;j+=3){
     const row=(j-first)/3%cuffs.length,c=dye[row<3?0:row<5?1:2]
     cast.c[j]=c.r;cast.c[j+1]=c.g;cast.c[j+2]=c.b
    }
   }
   // Turned-back cuff, hollow lining and visible wrist rather than a cap.
   const cuff=[[.34,.284],[.66,.14],[.875,.074],[.968,0],[1,.076],[1,.268],[1,.31],[1,.51],[1,.55],[1,1]]
   const trim=cast.c.length
   bowl(ivory,0,-.211,0,.105,.054,.107,cuff,14)
   const piping=new T.Color(female?dress:coat),lining=piping.clone().lerp(new T.Color(0x72412d),.66)
   for(let j=trim;j<cast.c.length;j+=3){
    const row=((j-trim)/3)%cuff.length,c=row<=1?lining:row===6||row===7?piping:null
    if(c){cast.c[j]=c.r;cast.c[j+1]=c.g;cast.c[j+2]=c.b}
   }
   rod(skin,0,-.212,0,.044,.036,.046,0,0,0,9)
   const wrist=joint(fore,0,-.217,0)
   const shelf=seller?(x<0?PI/2:-PI/2)-angle:null
   arms.push({side,shelf,arm,fore,wrist,...hand(wrist,skin,side,side===held?role:null)})
   const hip=joint(lower,.086*side,-.031),knee=joint(hip,0,-.238),ankle=joint(knee,0,-.268)
   local=hip
   if(!female){
    const from=cast.w.length
    // A single loose trouser leg, from the ankle ties up under the jacket.
    // The knee lies at h=.404. Keep the middle of the thigh free of the torso:
    // a rigid upper half here creates a second, backwards bend on every step.
    const cloth=[[.588,0],[.743,.046],[.839,.103],[.926,.171],[.972,.244],
     [.985,.299],[.998,.352],[1,.404],[.993,.456],[.976,.514],[.963,.585],
     [.966,.689],[.95,.793],[.912,.865],[.85,.929],[.785,.98],[0,1]]
    // Small folds at the ankle ties gradually open over the calf. The hem
    // and both knees remain a single continuous, pickable skinned surface.
    const legCloth=geom('trouser'+side,()=>{
     const g=new T.LatheGeometry(cloth.map(([r,h])=>new T.Vector2(r,h)),14)
     const p=g.attributes.position
     for(let i=0;i<p.count;i++){
      const h=p.getY(i),theta=side*tau*Math.floor(i/cloth.length)/14
      const fold=ease(clamp(h/.09))*ease(clamp((.39-h)/.29))
      const radius=1+fold*(.043*sin(4*theta+1.7*h)+.021*cos(3*theta-2.5*h))
      p.setXYZ(i,p.getX(i)*radius,h+.009*fold*cos(2*theta+1.2),p.getZ(i)*radius)
     }
     g.computeVertexNormals()
     const normals=g.attributes.normal
     for(let i=0;i<cloth.length;i++){
      const j=i+14*cloth.length
      normal.fromBufferAttribute(normals,i).add(v.fromBufferAttribute(normals,j)).normalize()
      for(const ix of [i,j])normals.setXYZ(ix,normal.x,normal.y,normal.z)
     }
     return g
    })
    add(legCloth,dress,0,-.426,0,.087,.465,.101)
    for(let j=from;j<cast.w.length;j+=4){
     const index=(j-from)/4,h=cloth[index%cloth.length][1]
     const f=ease(clamp((.664-h)/.52))
     const tone=.79+.25*ease(clamp(h/.136))-.30*ease(clamp((h-.48)/.335))
     const ci=j/4*3
     cast.c[ci]*=tone;cast.c[ci+1]*=tone;cast.c[ci+2]*=tone
     // The front of a raised thigh rolls under the jacket before its back.
     // A sloped transition prevents the front seam poking through the hem.
     const start=.49-.17*cos(tau*Math.floor(index/cloth.length)/14)
     const a=clamp((h-start)/(.91-start)),tucked=mix(a,ease(a),.38)
     cast.j[j+1]=knee.slot;cast.j[j+2]=body.slot
     cast.w[j]=(1-f)*(1-tucked);cast.w[j+1]=f*(1-tucked);cast.w[j+2]=tucked
    }
   }
   local=knee
   rod(ivory,0,-.217,0,.059,.048,.152)
   if(!female){
    bowl(dress,0,-.202,0,.072,.038,.073,[[.57,0],[.91,.025],[.96,.16],[1,.79],[.99,.94],[.75,1]],14)
    rod(0xa08769,0,-.195,0,.0705,.0698,.004,0,0,0,14)
   }
   local=ankle
   const contact={x:0,y:0,z:0}
   if(travel){
    ankle.name='foot/'+x+'/'+side
    shadows.push({p:contact,w:.132*size,d:.164*size,foot:true})
   }
   const sole=[[0,0],[.88,0],[1,.2],[1,.63],[.9,.96],[0,1]]
   bowl(0x3d2926,0,-.092,.037,.077,.031,.139,sole,12)
   bowl(female?0x5e3131:0x382937,0,-.072,.037,.075,.067,.14,[[.92,0],[1,.25],[.871,.67],[.67,.88],[.43,1],[0,1]],12)
   orb(female?0xc85b48:0x644638,0,-.036,.149,.049,.034,.045,-.39,0,0,12)
   legs.push({side,hip,knee,ankle,contact})
  }
  const curve=travel?lane(travel):null
  const stride=female?.538:.603,origin=travel*(2*Math.floor((phase+PI/2)/PI)+sin(phase-Math.floor((phase+PI/2)/PI)*PI))
  const targets=[
   [head,0,.025,0,.27],[body,0,.272,0,.206],[body,0,.031,0,.187],
   [lower,0,-.171,0,female?.238:.175]
  ]
  if(hat===1||hat===2){
   targets.push([head,0,.279,-.019,.157])
   for(const s of [-1,1])targets.push([head,s*(kindScroll?.274:.314),.173,-.019,kindScroll?.071:.078])
  }
  for(const {arm,fore,wrist} of arms)targets.push([arm,0,-.113,0,.145],[fore,0,-.103,0,.137],[wrist,0,-.047,0,.094])
  const cargo=arms.find(a=>a.item)
  if(cargo)targets.push(cargo.zone)
  base.name='resident/'+(role||style)
  const neighbour={base,body,head,size,targets,seller,held,alias:role||style,focus:0,greetings:0,glance:1,hello:-10,side:1,waves:role==='listen'?1:style==='wave'?(role==='bridgeChild'||role==='chat'?-1:1):0,gaze:0,tilt:0}
  if(!mom){
   neighbour.parts=movingParts.slice(firstPart)
   locals.push(neighbour)
  }
  const cadence=young?1.24:female?.99:1.11
  const strideTime=travel&&notches?strideClock(origin/(stride*size),cadence):null
  actors.push(t=>{
   if(mom)base.position.y=meeting?0:-7
   // In the cloth close-up, frame the shopkeeper alongside the work.
   // Keep passers-by clear of the tool palette and tablet edges.
   // The hanging cloth can fold down to a quarter of its area. Keep
   // the vendor behind it out of that shot even on full-width displays.
   if(role==='silk')base.position.y=workshop?-7:0
   if(role==='jar'||role==='gam')base.position.y=site===role?-7:0
   if(kindScroll)base.position.y=workshop||site==='jar'?-7:0
   if(role==='breeze')base.position.y=site==='gam'?-7:0
   const helper=style==='watch'&&z>17.5
   if(!travel&&z>17.5){
    base.position.y=workshop&&(!helper||!workshop.space)?-7:0
    if(helper){
     base.position.z=workshop?16+workshop.offset:z
     base.rotation.y=workshop?-2.18:angle
    }
   }
   const answering=!!strideTime&&speaker===neighbour.alias&&!calm
   const feetTime=strideTime?strideTime(t,answering):t
   const speed=strideTime?strideTime.speed:1,waiting=1-speed
   const distance=origin+feetTime*cadence*stride*size
   const cycle=distance/(stride*size),step=cycle*tau
   let pace=0,lead=0,turn=0
   if(travel){
    const [px,pz,tangent]=curve(distance)
    const before=curve(distance-.1)[2],after=curve(distance+.1)[2]
    const heading=tangent+.32*(wrap(before-tangent)+wrap(after-tangent))
    lead=wrap(curve(distance+.19)[2]-heading)
    turn=wrap(after-before)
    pace=(1-.35*abs(turn))*speed
    lead*=speed;turn*=speed
    base.position.z=z+pz
    base.position.x=x+px
    base.rotation.y=heading
   }
   // Inspect, present, hold, then bring the sample back to the counter.
   // Different work rhythms keep a row of stalls from moving in unison.
   const since=now-neighbour.hello
   const weight=(delay,hold,end,rise=.315)=>ease(clamp((since-delay)/rise))*ease(clamp((end-since)/(end-hold)))
   const look=calm?0:Math.max(weight(0,1.63,2.16),answering?.961*waiting:0)
   const hello=calm?(since<.91?1:0):weight(.108,1.25,1.96,young?.374:.417)
   const bow=calm?0:weight(.03,.292,.72)
   // Repeated greetings vary the reply without interrupting the walk.
   // Nothing about the visitor survives a reload.
   const repeat=neighbour.greetings>0&&neighbour.greetings%2===0
   const accent=calm?0:sin(PI*clamp((since-.431)/1.132))**2
   const encore=repeat?accent:0
   const invite=(.5+.5*cos(t*1.13+phase))**4
   const chatting=role==='chat'||role==='listen'
   const speaking=chatting?(role==='chat'?.5+.5*sin(t*1.34):.5-.5*sin(t*1.34)):0
   const answer=chatting?(1-speaking)*(.5+.5*sin(t*6.36))*(1-look):0
   const nod=sin(t*1.72+phase)
   const work=(t/(5.95+.19*seed)+.137*seed)%1
   const lift=ease(clamp((work-.08)/.17))*ease(clamp((.815-work)/.213))
   const show=seller?mix(calm?.875:lift,1,hello):0
   const inspect=seller?(1-show)*(1-look):0
   const breeze=role==='breeze'||role==='windboy',swish=sin(t*2.48+phase)
   const load=porter?1:bundle?.67:0
   const printedNow=helper&&workshop&&!calm?sin(PI*clamp((now-printed)/.93))**2:0
   lower.position.y=travel?.594-.012*cos(step*2-.36):.616+.003*nod-(young?.016:.005)*bow
   lower.position.x=travel?.022*sin(step-.1)+.007*waiting*cos(phase+t*1.852):.009*cos(phase+t*.96)
   if(underskirt){
    underskirt.rotation.x=.012*nod+.025*pace*sin(step*2-.51)
    underskirt.rotation.y=.026*nod+.071*pace*cos(step-.6)-.113*turn
    underskirt.rotation.z=.013*sin(t*1.21+seed)-.031*pace*sin(step-.22)
   }
   body.rotation.set(.019+.049*pace+.102*load+(hat===2?.054:.104)*inspect+.012*sin(t*1.87+seed)+.011*load*cos(2*step+.47),
    .044*nod+.105*pace*cos(step-.34)+.21*lead+.091*inspect*held,
    .018*cos(phase+1.86*t)-(.034+.021*load)*pace*sin(step)-.099*turn-.035*show*held,'YXZ')
   head.rotation.set(-.013+.038*nod+.038*invite-.047*pace+.019*pace*cos(step*2)-.105*load+(hat===2?.143:.309)*inspect,
    .155*sin(.888*t+phase)+.074*sin(2.1*t+phase)+.39*lead-.082*pace*cos(step-.33)+.39*inspect*held,
    .046*cos(phase+1.1*t)-.062*inspect*held,'YXZ')
   if(breeze){
    const curious=(.5+.5*swish)**2
    head.rotation.y+=held*.511*curious
    head.rotation.z-=.131*held*curious
    head.rotation.x-=.093*curious
   }
   if(chatting){
    const toFriend=role==='chat'?1:-1
    body.rotation.y+=toFriend*.216
    head.rotation.y+=toFriend*.449
    head.rotation.x+=answer*.209
    body.rotation.x+=answer*.064
   }
   if(role==='bridgeChild'){
    head.rotation.x-=.116*(1-look)
    head.rotation.z+=.113*invite*(1-look)
   }
   if(helper&&!workshop){
    const glance=(.5+.5*cos(t*.844))**2
    head.rotation.y+=.393*glance
    head.rotation.x+=.217*glance
   }
   if(helper&&workshop){
    head.rotation.y+=.24*printedNow
    head.rotation.x+=.235*printedNow
    body.rotation.x+=.081*printedNow
   }
   if(mom){
    head.rotation.set(.121+.062*nod,.21+.095*sin(t),.044*cos(phase+1.1*t),'XYZ')
    body.rotation.set(.087+.03*nod,.053*nod,.018*cos(phase+1.86*t),'XYZ')
   }
   // Eyes lead the bow. Aim from actual eye height so smaller children look up.
   let yawTo=0,pitchTo=0,attention=0
   if(eye&&!mom&&!calm){
    v.copy(head.position).applyQuaternion(body.quaternion).add(body.position).add(lower.position)
     .multiplyScalar(size).applyQuaternion(base.quaternion).add(base.position)
    const dx=eye.x-v.x,dz=eye.z-v.z,d=Math.hypot(dx,dz)
    const diff=wrap(Math.atan2(dx,dz)-base.rotation.y)
    const near=ease(clamp((4.52-d)/2.6))*ease(clamp((1.74-abs(diff))/.643))
    attention=mix((seller?.41:.65)*near,1,look)*ease(clamp((3.03-abs(diff))/.72))
    // A passing shopper can glance back over one shoulder. Keep the same
    // shoulder on either side of the +/- PI seam, never spin the neck.
    const behind=travel&&look>0?ease(clamp((abs(diff)-1.975)/.746)):0
    attention=mix(attention,.921*look,behind)
    const reach=1.201+waiting*(held?.271:.158)
    yawTo=mix(clamp(diff,-reach,reach),neighbour.glance*(reach+.019),behind)
    pitchTo=clamp(Math.atan2(v.y-eye.y,d),-.525,.49)
   }
   const follow=calm?1:1-Math.exp(-dt*11.9)
   neighbour.focus+=(attention-neighbour.focus)*follow
   neighbour.gaze+=(yawTo-neighbour.gaze)*follow
   neighbour.tilt+=(pitchTo-neighbour.tilt)*follow
   body.rotation.y=mix(body.rotation.y,neighbour.gaze*(seller?.19:.315+.095*waiting),neighbour.focus)
   head.rotation.y=mix(head.rotation.y,clamp(neighbour.gaze-body.rotation.y,-.909,.909),neighbour.focus)
   head.rotation.x=mix(head.rotation.x,neighbour.tilt-body.rotation.x,neighbour.focus)
   body.rotation.x+=bow*(travel?.064:seller?.093:.157)
   body.rotation.z-=neighbour.side*.039*hello
   head.rotation.x+=(young?.198:.139)*bow
   head.rotation.z+=neighbour.side*((young?.102:.05)*hello-(young?.163:.096)*encore)
   if(repeat&&!calm&&(chatting||load))head.rotation.x+=.083*sin(PI*clamp((since-1.033)/.55))**2
   if(kindScroll){
    // Balance the torso over the inside foot on tight bends. Give the
    // projecting brim room even at the corners of a landscape viewport.
    v.set(0,.187,-.018).applyQuaternion(head.quaternion).add(head.position)
     .applyQuaternion(body.quaternion).add(body.position).add(lower.position)
     .applyQuaternion(base.quaternion).multiplyScalar(size).add(base.position)
    const over=3.262-v.x
    if(over>0){
     armAim.set(0,0,1).applyQuaternion(inv.copy(base.quaternion).invert())
     body.quaternion.premultiply(q.setFromAxisAngle(armAim,-clamp(over/.806,0,.138)))
    }
   }
   const blink=ease(clamp((cos(phase+1.427*t+.143*nod)-.986)/.011))
   eyes.scale.y=calm?1:(1-.96*blink*(1-.88*look))*(1-.56*bow)
   for(const {tail,side} of ties){
    tail.rotation.x=.116+.093*nod+.158*pace*sin(step-.47)+.17*bow
    tail.rotation.z=side*(.093+.099*cos(t*2.71+phase))-.41*head.rotation.z
   }
   const interest=Math.max(hello,.59*show,printedNow,.87*speaking,style==='wave'?.63*invite:0)
   const smile=(young?.89:.642)+.488*interest
   smileRig.scale.set(1+.081*interest,smile,1)
   smileRig.position.z=.208-.004*(smile-1)
   const raise=.009*interest-.004*inspect-.005*bow+.001*nod
   brows.position.set(0,.082+raise,.206-.412*raise)
   brows.rotation.z=.025*interest*neighbour.side
   const leading=clamp((yawTo-neighbour.gaze)*1.83,-1,1)*attention
   pupils.position.x=.004*(leading+held*inspect*(1-neighbour.focus))
   pupils.position.y=.0031*(clamp(neighbour.tilt-pitchTo,-1,1)*attention-inspect)-.0012*bow
   for(const p of arms){
    const {side,arm,fore,wrist,item,wheel,cloth,knot,stems}=p
    if(mom){
     // Preserve the story's two-hand contact and hand-off anchor.
     arm.rotation.x=-.33;arm.rotation.z=side*.028
     fore.rotation.x=-1.33;fore.rotation.z=-side*.30
     wrist.rotation.x=-.074;wrist.rotation.y=-side*1.02
     continue
    }
    if(item){
     let dx=.14,dy=-.149,dz=.254,spin=.047*nod,tip=0,roll=0
     if(seller){
      const silk=role==='silk'
      const arrange=sin(work*tau+.124)
      dx=(silk?.204:.151)+show*(silk?.031:.044)+.014*arrange
      dy=(silk?.029:-.054)+show*(silk?.264:.232)+.008*nod
      dz=(silk?.212:.218)+show*(silk?.01:.061)+.009*arrange
      spin=(silk?.126:.286)*sin(t*1.48+phase)+.13*inspect*side
      if(role==='root'){
       dx+=.077;dy-=.039;roll=-side*(.241+.164*encore);tip=.246
       if(notches){dy+=.121*show;dx+=.012*show;spin-=.137*show}
      }
      if(role==='inkkeeper'){
       dx+=.056;dy-=.071;dz+=.021
       roll=-.078-.318*show+.12*sin(t*3.271)*inspect
       tip=.714*inspect+.127*accent
      }
      if(role==='reel'){
       dx+=.069;dy-=.075;dz+=.021
       roll=.12+.147*show;tip=.39*inspect+.127*accent
       p.drum.rotation.y=calm?0:.29*sin(2.4*t)-tau*(repeat?2:1)*ease(clamp((since-.32)/1.31))
      }
      if(role==='jar')spin+=.173*accent
      if(role==='gam'){tip=.083*show*sin(t*2.11)-.132*encore;roll=.122*accent}
      dy+=.008*show*cos(t*2.48+phase)
      if(cloth){
       cloth.rotation.x=.078+.123*arrange+.056*cos(t*4.22)+.234*encore*sin(since*12)
       cloth.rotation.z=.063*show*sin(t*2.16+phase)
       roll=side*(.244+.132*show)-.032*nod
      }
     }else if(wheel){
      const lowerToy=ease(clamp((.763-abs(neighbour.gaze-side*.88))/.52))*neighbour.focus
      dx=.162+.03*swish
      dy=-.203+.048*swish+.062*hello-.089*lowerToy
      dz=.216+.03*cos(step-.411)+.022*swish
      spin=.198*sin(t*2.484)+.125*look
      roll=-side*(.236+.138*swish+.112*hello)
      tip=.108+.081*pace*cos(step+.2)+.186*lowerToy
      wheel.rotation.z=calm?0:-3.61*t+.513*swish-.424*sin(t*3.034)-tau*(repeat?2:1)*ease(clamp((since-.17)/1.57))
     }else if(kindScroll){
      dx=.108;dy=-.131+.032*pace*cos(step+.18);dz=.285+.024*pace*sin(step)
      roll=-side*(.19+.067*nod);tip=.137
      knot.rotation.z=.194*sin(step-.37)
      knot.rotation.x=.071+.152*cos(step-.22)
     }else if(role==='maple'){
      dx=.128+.046*nod;dy=-.183+.173*hello+.028*nod;dz=.231+.024*nod
      tip=.175+.139*nod
      roll=-side*(.167-.197*cos(2.12*t)+.191*hello+.201*encore*sin(since*9))
      const open=.127*accent+.203*encore
      stems[0].rotation.z=-open
      stems[1].rotation.z=open
     }else if(role==='fan'){
      dx=.164;dy=-.167+.046*nod;dz=.253
      roll=-.32*side;tip=.056+.29*sin(t*3.43+.72*encore)
     }
     reach(p,body,dx,dy,dz,0,0,0,spin)
     item.rotation.set(tip,role==='jar'?.359*show*sin(t*1.87)+.452*encore:0,roll)
     continue
    }
    // Spare hand moves independently. Raise the elbow before the palm,
    // then let the loose fingers settle a fraction after the sleeve.
    const casual=side===neighbour.waves&&!chatting?(calm?.24:invite*(1-.71*look)):0
    const responds=side===neighbour.side?hello:0
    const wave=mix(casual,1,responds)
    const sway=calm?0:mix(sin(t*7.3+phase),sin((since-.414)*(young?(repeat?13:11.5):load?7.68:seller?8.29:9.35)),responds)
    const swing=side*cos(step-.193)
    let dx=(female?.157:breeze?.16:.143)+.013*nod,dz=.094-(.194-.063*load)*pace*swing
    let dy=-Math.sqrt(Math.max(.018,.418**2-dx*dx-dz*dz))
    let palm=0
    if(seller){
     dx=.141+.028*nod;dy=-.092+.072*show+.014*nod;dz=.195+.038*show
     palm=.72*show
    }else if(helper&&workshop){
     const praise=printedNow*(side<0?1:.62)
     dx=.103+.086*praise;dy=-.214+.29*praise;dz=.243+.077*praise
     palm=.66*praise
    }else if(chatting&&side===neighbour.waves){
     dx=.132+.035*speaking;dy=-.273+.187*speaking;dz=.216+.079*speaking
     palm=.92*speaking
    }else if(chatting){
     // The pair stand close together. Keep their inner sleeves tucked.
     dx=female?.163:.129;dy=-.381;dz=-.041
    }else if(streetKid){
     dx=.165+.015*nod;dy=-.331+.054*nod;dz=.176+.047*nod
    }else if(kindScroll){
     dy+=.081;dz+=.055
    }else if(breeze){
     dy+=.074;dz+=.012
    }
    const liftSide=kindScroll?.226:hat===1||hat===2?.289:.262
    const height=kindScroll?.091:load?.15:young?.239:.219
    const looser=calm?wave:mix(casual,ease(clamp((since-.196)/.348))*ease(clamp((1.80-since)/.298)),side===neighbour.side?hello:0)
    dx=mix(dx,liftSide+.043*sway,wave)+.115*sin(wave*PI)
    dy=mix(dy,height+.016*sway,wave)
    dz=mix(dz,(seller?.137:.16)+.03*sway,wave)+(seller?.024:.056)*sin(wave*PI)
    reach(p,body,dx,dy,dz,looser,sway,palm*(1-wave),0)
   }
   if(drapeRim)for(const s of drapeRim)s.bone.position.y=0
   for(const {side,hip,knee,ankle,contact} of legs){
    // Anchor each stance in street coordinates. Interpolate only during
    // flight, retaining the previous heel until its toe has left the ground.
    const u=((cycle+(side>0?0:.5))%1+1)%1
    const v=clamp((u-.56)/.44),blend=ease(v)
    const rise=travel?sin(PI*v)**2:0
    let dx=-lower.position.x,dz=0,yaw=side*.055
    if(travel){
     const anchor=distance+(.28-u)*stride*size
     const [ax,az,ay]=curve(anchor,side*.091*size)
     const [bx,bz,by]=curve(anchor+stride*size,side*.091*size)
     const X=(ax+(bx-ax)*blend+x-base.position.x)/size,Z=(az+(bz-az)*blend+z-base.position.z)/size
     const heading=base.rotation.y
     dx+=cos(heading)*X-sin(heading)*Z-hip.position.x
     dz=sin(heading)*X+cos(heading)*Z
     yaw+=wrap(ay+wrap(by-ay)*blend-heading)
     contact.x=x+ax+(bx-ax)*blend;contact.z=z+az+(bz-az)*blend
     contact.y=base.position.y+rise
     ankle.userData.planted=v===0
    }
    // Seat the hip inside the pelvis instead of making the knees absorb
    // the whole upper-body bob. Keep the existing footprint and absolute
    // ankle height. A skirt's older hem simulation uses its original lift.
    const a=.238,b=.268
    let down=lower.position.y-.031-.092-.085*rise
    if(!female){
     // A short step on the inside of a turn should not force a deep squat.
     // Set the leg's reach through weight acceptance, support and push-off,
     // then resolve the vertical hip offset against the actual foot anchor.
     if(travel){
      const load=sin(PI*clamp(u/.215))**2
      const push=sin(PI*clamp((u-.343)/.342))**2
      const reach=a+b-.006+.002*cos(tau*(u-.29))-.006*load-.0037*push-.056*rise
      down=Math.sqrt(Math.max(0,reach*reach-dx*dx-dz*dz))
     }else down=.502+.001*nod-.002*bow
     hip.position.y=down+.092+.058*rise-lower.position.y
    }
    const lateral=Math.hypot(down,dx)
    const d=Math.min(a+b-.00001,Math.hypot(lateral,dz))
    const bend=Math.acos(clamp((d*d-a*a-b*b)/(2*a*b),-1,1))
    const pitch=-Math.atan2(dz,lateral)-Math.atan2(b*sin(bend),a+b*cos(bend))
    hip.rotation.set(pitch,0,Math.atan2(dx,down),'ZXY')
    knee.rotation.x=bend
    ankle.quaternion.copy(hip.quaternion).multiply(knee.quaternion).invert()
     .multiply(footQ.setFromAxisAngle(footAxis,yaw))
     .multiply(footQ.setFromAxisAngle(toeAxis,.28*sin(2*PI*v)*rise))
    if(drapeRim)drape(drapeRim,underskirt,hip,knee,ankle)
   }
  })
 }
 function flags(side,z){
  const x=side*6.56,base=place(staticRoot,x,2.57,z)
  local=base;box(wood,.072*side,0,0,1.482,.058,.059)
  box(wood,side*.583,-.212,0,.061,.572,.054,0,0,side*.714)
  const pole=joint(rig,x,2.555,z)
  local=pole
  for(let k=0;k<3;k++){
   const dx=(k-1)*.324
   box([red,jade,0xe3ae44][k],dx,-.411,0,.31,.823,.026)
   for(const y of [-.105,-.71])box(ivory,dx,y,0,.31,.024,.031)
   box(light,dx,-.42,0,.166,.166,.031,0,0,.785)
   box(red,dx,-.42,0,.091,.091,.033,0,0,.785)
  }
  actors.push(t=>{pole.rotation.x=.116*sin(2.95*t+z)+.039*sin(5.74*t+x)})
 }
 stall(-1,12,0,0x9f362b,0xc94b32)
 stall(1,12,2,0x186e7a,0x218d93)
 stall(-1,16,1,0x437949,0x5f9958)
 stall(1,16,3,0x874462,0xb35267)
 rabbit()
 for(const s of [-1,1])for(const z of [10.18,14,17.86])flags(s,z)
 // Farmers, shoppers and children. Pedestrians stay clear of the bridge and dial.
 figure(-5.606,12.68,1.26,1.04,true,0x2f6781,0xf9b447,0,'vendor',0,2,'gam')
 figure(-2.37,.62,.79,1.045,true,0x834868,0x68bcb5,0,'mother',0,4)
 figure(5.6,11.316,-1.28,1.099,false,navy,0x5eb1ab,3,'sell',0,3,'jar')
 figure(-5.573,notches?15.867:16.01,1.41,.99,false,0x625044,0xe7c68a,2,'sell',0,5,'root')
 figure(5.58,16.34,-1.63,1.04,true,0xb72e47,0x8fd5be,0,'sell',0,6,'silk')
 figure(2.742,18.088,-1.841,.782,true,0xb7324a,0xe89049,0,'wave',0,4,'maple')
 // Walk beside the pottery stall, leaving the middle of its counter in sight.
 figure(3.505,10.12,0,1,false,0x304862,0x426996,1,'walk',.695,6,'scroll')
 // Leave the front of the woven baskets open. The windmill walk goes
 // past the end post and turns where children can still see it from the yard.
 figure(notches?-3.734:-3.552,notches?18.974:16,0,.845,false,0x56456a,0x41a08c,0,'walk',1.79,3,'breeze')
 figure(3.63,18.79,-1.44,.963,true,0x324e84,0xe98577,0,'watch',0,2)
 figure(4.213,-3.238,0,.985,true,0x9c374d,0xebb451,0,'walk',1.25,2,'bundle')
 figure(3.761,.772,-1.149,.985,false,navy,0xc79768,1,'wave',0,0,'fan')
 figure(3.73,-.154,-.613,.804,true,0x346587,0xde8481,0,'wave',0,5,'bridgeChild')
 figure(-3.61,-6.06,.82,.913,true,0x7d3540,0x65a798,0,'wave',0,1,'chat')
 figure(-2.788,-6.254,-.591,.96,false,navy,0x5783a2,3,'watch',0,3,'listen')
 figure(notches?3.076:2.78,-6.12,-1.5,1.03,false,0x483830,0xb26046,2,'walk',1.178,6,'porter')
 if(notches){
  figure(-3.537,-22.261,1.214,1.044,false,0x47537b,0x7cbbb5,3,'vendor',0,2,'inkkeeper')
  figure(3.544,-22.069,-1.099,.994,true,0x1b7274,0xea8054,0,'sell',0,7,'reel')
  figure(3.367,-26.739,0,.797,false,0x55354e,0xf0b53c,0,'walk',1.015,8,'windboy')
 }
 // Placement frames have already been baked into vertex coordinates.
 // Leave a pure bone hierarchy for skinning, picking and hand anchors.
 for(const bone of bones)for(const o of bone.children.slice())if(!o.isBone)bone.remove(o)
 finish(town,false);finish(cast,true)
 // A single instance batch for soft contact shadows. These stay visible
 // even when a passer-by crosses the shade of a tree or a cloth awning.
 const ground=new T.InstancedMesh(
  new T.PlaneGeometry(2,2).rotateX(-PI/2),
  new T.ShaderMaterial({
   transparent:true,depthWrite:false,
   vertexShader:'varying vec2 st; void main(){ st=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.); }',
   fragmentShader:'varying vec2 st; void main(){ float v=1.-smoothstep(.05,1.,length(st));gl_FragColor=vec4(.156,.069,.053,.46*v*v); }'
  }),shadows.length)
 ground.name='발밑 그늘';ground.frustumCulled=false
 ground.instanceMatrix.setUsage(T.DynamicDrawUsage);group.add(ground)
 const shadeMatrix=new T.Matrix4()
 const update=(t,viewer=null,elapsed=t,reduced=false,frame=null,talking=null)=>{
  speaker=talking
  site=frame?.site||null
  workshop=site?null:frame
  dt=clamp(elapsed-now,0,.08);now=elapsed;eye=viewer;calm=reduced
  for(const f of actors)f(calm?0:t)
  for(let j=0;j<shadows.length;j++){
   const {p,w,d,foot}=shadows[j],amount=foot?1-.54*Math.max(0,p.y):1
   ground.setMatrixAt(j,shadeMatrix.makeScale(w*amount,1,d*amount).setPosition(p.x,p.y< -1?-6:.011,p.z))
  }
  ground.instanceMatrix.needsUpdate=true
 }
 update(0)
 // The street pins reserve the space around each face, including passing walkers.
 const portraits=locals.map(({base,head,size,alias})=>({base,head,size,alias}))
 const intervals=locals.map((a,i)=>[portraits[i],a.parts[0].start,a.parts.at(-1).stop])
 return {portraits,intervals,update,greet,get greeted(){return greeted},print(){if(now-printed>.75)printed=now},meet(v){meeting=v},hands(out){
  out.set(0,0,0)
  for(const p of palms)out.add(p.localToWorld(tmp.set(0,-.26,.025)))
  out.multiplyScalar(.5);out.y+=.099
 }}
}
