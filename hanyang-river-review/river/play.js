// A child's leaf skiff, from the upstream bend to the ducklings past Hyejeonggyo.
// All positions are in the walk scene. The opening under the slab is just
// 0.775 m high; the central passage lies between z=5.440 and z=6.510.
import {makeMinnows} from './minnows.js'
import {driftingLeaves,streamSpeed} from './drift.js'
import {makeBanks} from './shore.js'
import {makeCurrent} from './current.js'
import {leafSail} from './leafkinds.js' // ext: 확장 불러오기
export function makeRiver({scene,THREE:T,ui,notify,save,cue,fabrics}){
 const TAU=2*Math.PI, sin=Math.sin,cos=Math.cos,abs=Math.abs
 const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v))
 const smooth=(a,b,v)=>{const f=clamp((v-a)/(b-a));return f*f*(3-2*f)}
 const water=-1.2,mid=5.975,start=-9.8,end=11.6
 const mount=(p,o,x=0,y=0,z=0)=>{p.add(o);o.position.set(x,y,z);return o}
 const group=(p,...v)=>mount(p,new T.Group(),...v)
 const root=group(scene);root.visible=false;root.name='가을 잎배'
 const skiff=group(root),wake=group(root),wood=group(skiff)
 // ext: 확장 목록. 짐 싣기 같은 다음 확장은 여기에 더한다. 각 확장은 필요한 이름만 가진다(leafkinds.js 머리말).
 const extras=[leafSail()]
 const fold=(name,v,...a)=>{for(const e of extras)if(e[name])v=e[name](v,...a);return v}
 const each=(name,...a)=>{for(const e of extras)e[name]?.(...a)}
 const colours=fold('colours',[['초록','#46a535','#d6ed72'],['주홍','#d74622','#ffa43e'],['노랑','#eba119','#fff075']]) // ext: 잎 색
 const point=new T.Vector3()
 let state='off',x=start,z=mid,selection=0,side=0,speed=0,boost=0,yaw=0,age=0,time=0,down=false,slow=false
 let area=1,lowered=false,lastTrim=-10,lowRun=0,highRun=0,slowSail=false,fullSail=false,tried=false
 let seed=328
 function rnd(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
 function paper(size,paint){
  const c=document.createElement('canvas');c.width=c.height=size
  paint(c.getContext('2d'),size)
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
  return map
 }
 function surface(n,m,fn){
  const p=[],uv=[],idx=[]
  for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
   const u=i/n,v=j/m,k=p.length/3
   p.push(...fn(u,v));uv.push(u,v)
   if(i<n&&j<m)idx.push(k,k+n+1,k+1,k+1,k+n+1,k+n+2)
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals()
  return g
 }
 function skin(p,g,map){
  const mesh=mount(p,new T.Mesh(g,new T.MeshStandardMaterial({map,side:T.DoubleSide,roughness:.74})))
  mesh.castShadow=true
  return mesh
 }
 // Bake the little sculpted details in each local coordinate frame into one draw.
 let pos=[],rgb=[],norm=[]
 const angles=new T.Euler(),mtx=new T.Matrix4(),q=new T.Quaternion(),unit=new T.Vector3()
 function piece(g,c,x,y,z,w,h,d,a=0,b=0,r=0){
  const col=new T.Color(c)
  q.setFromEuler(angles.set(a,b,r));mtx.compose(point.set(x,y,z),q,unit.set(w,h,d));g.applyMatrix4(mtx)
  const pa=g.attributes.position.array,na=g.attributes.normal.array
  const idx=g.index?.array
  for(let k=0;k<(idx?.length||pa.length/3);k++){
   const j=(idx?idx[k]:k)*3
   pos.push(pa[j],pa[j+1],pa[j+2]);norm.push(na[j],na[j+1],na[j+2]);rgb.push(col.r,col.g,col.b)
  }
  g.dispose()
 }
 function ball(c,...args){piece(new T.SphereGeometry(1,14,10),c,...args)}
 function bead(c,...args){piece(new T.SphereGeometry(1,9,6),c,...args)}
 function peg(c,...args){piece(new T.CylinderGeometry(1,1,1,10),c,...args)}
 function pack(parent){
  const g=new T.BufferGeometry()
  for(const [n,v] of [['position',pos],['normal',norm],['color',rgb]])g.setAttribute(n,new T.Float32BufferAttribute(v,3))
  pos=[];norm=[];rgb=[]
  const mesh=mount(parent,new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:.72})))
  mesh.castShadow=true
  return mesh
 }
 const paints=colours.map(([,dark,light])=>paper(512,(ctx,s)=>{
  const grad=ctx.createLinearGradient(0,0,s,s);grad.addColorStop(0,dark);grad.addColorStop(.45,light);grad.addColorStop(1,dark)
  ctx.fillStyle=grad;ctx.fillRect(0,0,s,s)
  for(let j=0;j<2400;j++){
   ctx.fillStyle=rnd()>.5?'#f9fff528':'#9c2e0020';ctx.fillRect(s*rnd(),s*rnd(),1+rnd()*5,1+rnd()*2)
  }
  for(const k of [-1,1]){
   for(let i=-2;i<=9;i++){const u=i*57
    ctx.beginPath();ctx.moveTo(u,256);ctx.quadraticCurveTo(u+34,256+k*144,u+95,256+k*270)
    ctx.lineWidth=4;ctx.strokeStyle='#80542036';ctx.stroke()
    ctx.lineWidth=2;ctx.strokeStyle='#ffffbfbc';ctx.stroke()
   }
   ctx.fillStyle='#faeb8e';ctx.fillRect(0,k<0?0:503,s,9)
  }
  ctx.fillStyle='#fff5a9';ctx.fillRect(0,248,s,14)
 }))
 const hull=skin(skiff,surface(44,16,(u,v)=>{
  const k=v*2-1,f=Math.pow(Math.max(.002,sin(Math.PI*u)),.79)
  return [(u-.5)*1.046,.005+.143*k*k*f+(.091+.072*u)*Math.pow(abs(u*2-1),3)+.024*k*f*sin(u*TAU),k*.294*f*(1+.026*sin(36*u))]
 }),paints[0])
 // Reed mast, bamboo crossbars and a tiny acorn passenger.
 peg(0x86452a,.055,.327,-.172,.011,.56,.011)
 peg(0x9d5d31,.056,.181,.012,.01,.449,.01,Math.PI/2)
 peg(0xfce3a7,.055,.181,-.172,.014,.028,.014)
 ball(0xf1bd41,.056,.623,-.172,.023,.025,.023)
 pack(wood)
 peg(0x9d5d31,.056,.567,.012,.01,.449,.01,Math.PI/2)
 peg(0xfce3a7,.055,.567,-.172,.014,.028,.014)
 const spar=pack(wood)
 const passenger=group(skiff,-.23,.046,.008)
 const nut=group(passenger)
 nut.name='도토리 선장'
 ball(0xb76d2a,0,.048,0,.109,.078,.102)
 ball(0xf7b659,-.005,.11,0,.111,.122,.108)
 ball(0x884621,0,.191,0,.129,.068,.118)
 ball(0x733822,0,.169,0,.132,.043,.12)
 for(let i=0;i<14;i++){
  const a=i*TAU/14
  bead(i%2?0x9a542d:0x9d5930,.113*cos(a),.197,.097*sin(a),.021,.032,.019,0,a,.36)
 }
 peg(0x62301f,-.021,.269,.005,.011,.057,.011,0,0,.44)
 bead(0x8cbe37,-.027,.288,.041,.021,.012,.052,-.37,-.2,.02)
 bead(0x6ba843,-.027,.284,-.031,.017,.011,.043,.21,-.22,0)
 for(const j of [-1,1])bead(0xff8468,-.095,.091,j*.057,.009,.011,.02,0,j*.45)
 for(let k=-4;k<=4;k++)bead(0x6a2b1e,-.114,.091+.00059*k*k,.005*k,.0037,.004,.004)
 const cap=pack(nut)
 const nutEyes=group(nut,-.106,.117,0)
 for(const j of [-1,1]){
  ball(0x2e1b19,0,0,j*.042,.012,.018,.013)
  bead(0xfff9de,-.009,.006,j*.042,.005,.005,.005)
 }
 pack(nutEyes).userData.noMirror=true
 const arms=[]
 for(const j of [-1,1]){
  const arm=group(passenger,-.013,.093,j*.084)
  peg(0x824525,-.004,-.021,j*.034,.009,.081,.009,-j*.93,0,-.12)
  ball(0xffca77,-.009,-.043,j*.068,.021,.023,.022)
  pack(arm);arms.push(arm)
 }
 let attention=-10,turnHead=0
 const cloth=skin(skiff,surface(16,14,(u,v)=>[.055,.185+.378*v,-.172+u*.38]),null)
 const clothPos=cloth.geometry.attributes.position
 clothPos.setUsage(T.DynamicDrawUsage)
 function flutter(t,pressure,vary){
  // The upper spar slides down the reed. The cloth folds between the two spars.
  const open=smooth(0,1,area)
  spar.position.y=-.318*(1-open)
  for(let j=0;j<=14;j++){
   const v=j/14,arch=sin(Math.PI*v),ruffle=.031*sin(7*Math.PI*v)*(1-open)
   for(let i=0;i<=16;i++){
    const u=i/16,k=(17*j+i)*3
    const flap=sin(7.73*t+u*5.47-v*3.58)+.31*cos(11.14*t-12.17*u+v*6.05)
    const f=open*arch*(.041+.033*pressure+.022*u*flap*vary)
    clothPos.array[k]=.055+f*(.31+.69*u)+.012*u*arch*sin(2*TAU*v-t*3.27)*open+ruffle*(.52+.48*u)
    clothPos.array[k+1]=.185+(.378+spar.position.y)*v
    clothPos.array[k+2]=-.172+u*(.38-.095*f)
   }
  }
  clothPos.needsUpdate=true;cloth.geometry.computeVertexNormals()
 }
 function blink(t,period){
  const f=t%period
  return .09+.91*smooth(.009,.088,abs(f-.73))
 }
 function reaction(t,strength,ending,narrow){
  const greet=sin(Math.PI*clamp((time-attention)*1.12))
  const pop=slow?0:greet
  nut.rotation.set(sin(t*3.11)*.042*(slow?0:1)+.22*pop*turnHead,turnHead*(.32*pop)-yaw*.39,.056*sin(t*3.6)+.18*pop+.07*strength)
  nut.position.y=pop*.027
  nutEyes.scale.y=slow?1:blink(t,3.46)
  for(let i=0;i<2;i++){
   const f=i?1:-1
   const friendly=pop>0?pop:ending*.44*(.5+.5*sin(t*5.6))
   arms[i].rotation.x=slow?0:-f*(.22+.07*sin(t*2.65+f)+friendly*(i?1.22:.67))
   arms[i].rotation.z=slow?0:(.12+.28*friendly)*sin(7.5*t+f)
  }
  flutter(t,clamp(.29+.55*strength+.29*boost),slow?0:1)
  const warmth=.061*narrow
  for(const obj of [hull,cap,wood.children[0]])obj.material.emissive.setRGB(warmth,warmth*.67,warmth*.25)
 }
 let fabric=null
 function fabricMap(pattern){
  return paper(512,(c,s)=>{
   c.fillStyle='#ffedbd';c.fillRect(0,0,s,s)
   if(pattern&&pattern.width&&pattern.height)c.drawImage(pattern,13,13,s-26,s-26)
   else{
    c.fillStyle='#1c8b88';c.fillRect(12,12,s-24,s-24)
    for(let i=-4;i<=4;i++)for(let j=-3;j<=4;j++){
     c.strokeStyle='#acf6db38';c.lineWidth=4;c.beginPath();c.arc(98*i+(j%2)*49,j*61,52,Math.PI,TAU);c.stroke()
    }
    c.translate(256,247)
    for(let j=0;j<5;j++){
     c.fillStyle='#fff1d1';c.beginPath();c.ellipse(0,-96,62,96,0,0,TAU);c.fill();c.rotate(TAU/5)
    }
    c.fillStyle='#ffb01e';c.beginPath();c.arc(0,0,46,0,TAU);c.fill();c.resetTransform()
   }
   c.strokeStyle='#cf7934';c.lineWidth=5;c.strokeRect(7,7,498,498)
   c.strokeStyle='#fff6cd';c.lineWidth=4;c.setLineDash([16,9]);c.strokeRect(23,23,466,466)
  })
 }
 function sew(pattern){
  fabric=pattern||null
  const tx=fabricMap(pattern)
  cloth.material.map?.dispose();cloth.material.map=cloth.material.emissiveMap=tx;cloth.material.needsUpdate=true
 }
 // An untethered display model for the market view. Do not call enter() or
 // borrow the player's cloth, leaf choice, active voyage, or progress.
 function displayBoat(){
  const copy=skiff.clone(),sail=copy.children[skiff.children.indexOf(cloth)]
  const beam=copy.children[skiff.children.indexOf(wood)]
  beam.children[wood.children.indexOf(spar)].position.y=0
  copy.children[skiff.children.indexOf(hull)].material=hull.material.clone()
  copy.children[skiff.children.indexOf(hull)].material.map=paints[0]
  sail.geometry=surface(16,14,(u,v)=>[.055+.063*sin(v*Math.PI),.185+.378*v,-.172+u*.38])
  sail.material=cloth.material.clone()
  sail.material.map=sail.material.emissiveMap=fabricMap()
  copy.name='물길 돋보기 · 도토리 선장';copy.visible=false
  copy.scale.setScalar(1);each('display',copy);scene.add(copy) // ext: 전시용 배는 기본 모양
  return copy
 }
 // Waterline shadows and wakes sit just above the existing shader surface.
 const gradient=paper(128,(c,s)=>{
  const g=c.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'#ffffff');g.addColorStop(.54,'#ffffffad');g.addColorStop(1,'#ffffff00')
  c.fillStyle=g;c.fillRect(0,0,s,s)
 })
 const disc=new T.PlaneGeometry(1,1),ring=new T.RingGeometry(.94,1,56)
 function flat(p,g,c,opacity,map){
  const m=mount(p,new T.Mesh(g,new T.MeshBasicMaterial({transparent:true,color:c,depthWrite:false,opacity,map:map||null})))
  m.rotation.x=-Math.PI/2;return m
 }
 const shade=flat(wake,disc,0x063933,.69,gradient)
 shade.scale.set(1.48,.879,1)
 // The wake is made of two broken ribbons of foam rather than a hard outline.
 const spray=paper(512,(ctx,s)=>{
  for(const side of [1,-1]){
   ctx.save();ctx.translate(512,256);ctx.scale(-1,side)
   for(let j=0;j<11;j++){
    const pos=18+j*6
    const g=ctx.createLinearGradient(0,0,512,0)
    g.addColorStop(0,'#fdffff00');g.addColorStop(.2,j===1?'#f9fffacc':'#f3ffff42');g.addColorStop(1,'#f3ffff00')
    ctx.strokeStyle=g;ctx.lineCap='round';ctx.lineWidth=j===1?4.4:rnd()*4
    ctx.beginPath();ctx.moveTo(0,0)
    ctx.bezierCurveTo(52,42,58,66+pos*.44,148,69+pos*.64)
    ctx.bezierCurveTo(247,85+pos*.7,337,121+pos,509,119+pos*1.4)
    ctx.stroke()
   }
   for(let j=0;j<276;j++){
    const u=rnd(),v=47+Math.sqrt(u)*114+38*(u-.5)+66*(rnd()-.5)
    ctx.fillStyle='rgba(235,255,255,'+(.84*rnd()*(1-u))+')'
    ctx.beginPath();ctx.ellipse(39+465*u,v,rnd()*4+.6,rnd()*2+.4,.41,0,TAU);ctx.fill()
   }
   ctx.restore()
  }
 })
 const ribbons=[flat(wake,disc,0xb6ffff,.91,spray),flat(wake,disc,0xf5ffef,.7,spray)]
 const idleWake=flat(wake,ring,0xd6fff9,.28)
 const sparkPositions=new Float32Array(36*3)
 const foamGeo=new T.BufferGeometry()
 foamGeo.setAttribute('position',new T.BufferAttribute(sparkPositions,3))
 const foam=mount(wake,new T.Points(foamGeo,new T.PointsMaterial({size:.038,map:gradient,color:0xf5ffff,transparent:true,depthWrite:false})))
 foam.frustumCulled=false
 const touches=Array.from({length:6},()=>({m:flat(root,ring,0xfeffd9,.75),born:-9}))
 const swells=Array.from({length:2},()=>flat(root,ring,0xffffb4,.85))
 let nTouch=0,foamPhase=0
 const leaves=driftingLeaves(T,root,water,start,mid,clamp,smooth,touches)
 const current=makeCurrent(T,scene,water,touches)
 const fish=makeMinnows(T,current,water,mid,clamp,smooth,save)
 const banks=makeBanks(T,scene,root,current,water)
 // Shore plants mark the eddies. Ducklings stay downstream of the bridge.
 for(let j=0;j<26;j++){
  const x=(j%2?1:-1)*(4.3+rnd()*10),z=mid+(rnd()>.5?1:-1)*(1.242+rnd()*.158)
  for(let k=0;k<4;k++){
   const w=.087+rnd()*.075,b=TAU*rnd()
   piece(new T.CylinderGeometry(1,1,1,16,1,false,.19,5.99),k%2?0x51853e:0x85ae4b,x+.179*cos(b),water+.012+rnd()*.017,z+.128*sin(b),w,.014,w*.88,0,b)
  }
  if(j%3){
   for(let k=0;k<7;k++){
    const a=k*TAU/7
    piece(new T.SphereGeometry(1,8,5),j%2?0xffbbc2:0xffebd7,x+.062*cos(a),water+.084,z+.062*sin(a),.084,.032,.04,0,-a,.62)
   }
   ball(0xffac32,x,water+.084,z,.051,.053,.051)
  }
 }
 const blossoms=pack(root)
 function duck(n){
  const d=group(root)
  d.name=['어미 오리','솜이','콩이'][n]
  const skin=n?(n===1?0xffd355:0xffc43b):0xfff7de
  ball(skin,0,.108,0,.272,.18,.177)
  ball(skin,.211,.18,0,.139,.053,.11,0,0,.5)
  // Pale chest and swept tail. Wings rotate about the shoulder, not the feather tips.
  ball(n?0xffe794:0xfffae5,-.117,.115,0,.161,.152,.148)
  for(const s of [-1,1])bead(skin,.253,.214,s*.043,.093,.028,.036,0,-.18*s,.66)
  pack(d)
  d.scale.setScalar(n?.65:1.12)
  const head=group(d,-.142,.283,0)
  ball(skin,-.009,.022,0,.18,.173,.176)
  ball(0xff9427,-.178,-.005,0,.113,.029,.094)
  bead(0x8e341e,-.175,-.024,0,.106,.011,.085)
  for(const s of [-1,1]){
   bead(0xae5623,-.219,.022,s*.029,.008,.003,.005)
   bead(n?0xff8643:0xff9e82,-.079,-.027,s*.154,.036,.019,.011,0,s*.32,0)
   // Tiny flyaway feathers give each head its own silhouette.
   if(n)bead(skin,.055+s*.019,.181,s*.016,.061,.019,.026,.063,-.36*s,.39+.23*s)
  }
  pack(head)
  const eyes=group(head,0,.046,0)
  for(const s of [-1,1]){
   ball(0x2a1715,-.131,0,s*.123,.028,.031,.025)
   bead(0xfffceb,-.15,.011,s*.126,.009,.009,.01)
   bead(0x995341,-.144,-.014,s*.138,.006,.006,.005)
  }
  pack(eyes).userData.noMirror=true
  const bill=group(head,-.087,-.025,0)
  ball(0xf48c25,-.09,-.012,0,.108,.017,.084)
  bead(0xf56652,-.112,.001,0,.052,.009,.05)
  pack(bill)
  const lining=group(head,-.087,-.025,0)
  bead(0x883329,-.102,-.011,0,.093,.036,.071)
  pack(lining).userData.noMirror=true
  const wings=[]
  for(const s of [-1,1]){
   const wing=group(d,-.067,.196,s*.137)
   const body=n?0xffb034:0xf6e2bb
   ball(body,.101,-.044,s*.026,.161,.106,.078,0,0,.27)
   for(let i=0;i<3;i++){
    const f=i/2
    bead(i%2?body:skin,.159-.05*f,-.004-.085*f,s*(.053+.023*f),.133-.039*f,.038,.028,0,s*.13,.43-.28*f)
   }
   pack(wing);wings.push(wing)
  }
  const s=flat(d,disc,0x053433,.58,gradient);s.scale.set(1.01,.72,1);s.position.y=.025
  const r=flat(d,ring,0xeafffc,.35);r.position.y=.017
  return {d,r,bill,lining,head,eyes,wings,heard:-10}
 }
 const ducks=[0,1,2].map(duck)
 each('build',{T,skiff,hull,wood,cloth,surface,root,scene,current}) // ext: 물체 만들기, 반사 등록 전
 current.reflect(skiff);current.reflect(blossoms,.87)
 for(const {d} of ducks)current.reflect(d)
 function waterImage(renderer,cam){
  root.updateWorldMatrix(true,true)
  current.render(renderer,cam,x,z,speed,time,slow)
 }
 let view=null,tipLine=null,lastWave=-10,hello=0
 const ray=new T.Vector3()
 // Project finger positions onto the horizontal water plane in this frame.
 function waterTap(u,v){
  if(!view)return
  view.updateMatrixWorld()
  ray.set(2*u-1,1-2*v,.5).unproject(view).sub(view.position)
  if(ray.y>=0)return
  ray.multiplyScalar((water+.011-view.position.y)/ray.y).add(view.position)
  if(abs(ray.z-mid)>1.52||abs(ray.x-x)>3.2||abs(ray.x)<3.25&&abs(ray.z-mid)>.49)return
  ripple(ray.x,ray.z);cue?.('water',u)
  const shoal=fish.stir(ray.x,ray.z,time,state!=='ride')
  lastWave=time
  return shoal
 }
 const style=`<style>
 #riverUI .leaf-ui{display:flex;align-items:center;flex-direction:column;gap:7px;pointer-events:none;font-family:inherit;line-height:1.3;text-align:center;color:#fffef7}
 #riverUI .leaf-tip{background:#103736e8;border:1px solid #e6ffec40;box-shadow:0 4px 15px #0426282b;font-weight:700;border-radius:24px;padding:9px 16px;font-size:clamp(15px,2.1vw,19px);white-space:nowrap}
 #riverUI .leaf-row{display:flex;align-items:center;gap:6px;pointer-events:auto;padding:6px 7px 7px;border-radius:26px;background:#fff6df;border:1px solid #fff;box-shadow:0 5px 20px #082c3b45;max-width:100%}
 #riverUI .leaf-ui button{cursor:pointer;display:flex;align-items:center;justify-content:center;min-height:49px;min-width:49px;background:#f4e7ca;border:2px solid transparent;padding:5px 12px;border-radius:20px;box-shadow:none;line-height:1.1;white-space:nowrap;color:#394029;font-weight:760;font-size:16px;gap:5px;pointer-events:auto;touch-action:manipulation}
 #riverUI .leaf-ui button[aria-pressed=true]{background:#fff;border-color:#1d7864;color:#165c4f;box-shadow:0 2px 0 #17574733}
 #riverUI .leaf-ui button.leaf-reef{color:#164f43;background:#fffae9;border:2px solid #fff;padding:5px 17px;box-shadow:0 3px 8px #06353250}
 #riverUI [data-sail=raise] .dir{transform:translate(0,24px) scale(1,-1)}
 #riverUI .leaf-ui button:hover{filter:brightness(1.05)}
 #riverUI .leaf-ui button:active{transform:translateY(1px)}
 #riverUI .leaf-ui button:focus-visible{outline:3px solid #1295bd;outline-offset:1px}
 #riverUI .leaf-ui button.leaf-go{padding:6px 22px;gap:6px;color:#fffbed;font-size:18px;background:linear-gradient(#217d71,#0d655c);box-shadow:0 2px 0 #064e48}
 #riverUI button[data-fabric]{padding:4px}
 #riverUI [data-fabric] canvas{border-radius:6px;width:34px;height:34px}
 #riverUI .leaf-ui svg{width:28px;height:28px;flex:none}
 @media(max-width:546px){
 #riverUI .leaf-ui .leaf-row{gap:5px}
 #riverUI .leaf-ui button{padding:3px 7px;min-width:48px}
 #riverUI .leaf-ui button.leaf-go{font-size:16px;padding:6px 12px}
 #riverUI .leaf-ui .leaf-text{display:none}
 #riverUI .leaf-ui .leaf-tip{padding:8px 14px}
 }
 @media(max-height:437px) and (min-aspect-ratio:13/10){
 #riverUI .leaf-ui{flex-direction:row;justify-content:center;gap:7px}
 #riverUI .leaf-ui .leaf-row{padding:4px 5px;gap:4px;flex:none}
 #riverUI .leaf-ui .leaf-tip{white-space:normal;max-width:218px;word-break:keep-all;font-size:14px;padding:7px 11px}
 #riverUI .leaf-ui button{padding:2px 3px;min-width:44px;min-height:44px}
 #riverUI .leaf-ui button.leaf-go{font-size:15px;padding:5px 13px}
 #riverUI .leaf-ui .leaf-text{display:none}
 }
 @media(max-height:437px) and (max-width:530px) and (min-aspect-ratio:13/10){
 #riverUI .leaf-ui button.leaf-go svg{display:none}
 #riverUI .leaf-ui button.leaf-go{padding:4px 8px}
 #riverUI .leaf-ui .leaf-tip{padding:5px;font-size:13px}
 }
 @media(max-width:355px){#riverUI .leaf-ui button.leaf-go{padding:4px 8px}#riverUI .leaf-ui button.leaf-go svg{display:none}}
 </style>`
 const arrow='<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path stroke="currentColor" stroke-width="2.35" stroke-linejoin="round" stroke-linecap="round" d="M4 12h15m-6-6 6 6-6 6"/></svg>'
 const leafButtons=()=>colours.map(([name,dark,light],n)=>`<button data-color="${n}" type="button" aria-label="${name} 잎" aria-pressed="${n===selection}"><svg viewBox="0 0 40 40" aria-hidden="true"><path d="M7 32Q-1 7 35 4Q35 36 7 32" fill="${dark}" stroke="#46260745"/><path fill="${light}" d="M7 32Q33 32 35 4Z"/><path d="M3 36L32 7M12 27L11 17M19 20L19 11M14 25L24 26" stroke="#ffefaa" stroke-width="2" fill="none"/></svg><span class="leaf-text">${name}</span></button>`).join('')
 // The control remains focused while its label updates, even on a physical keyboard.
 const cast=new T.Raycaster(),uv=new T.Vector2()
 function onSail(u,v){
  if(!view||!cloth.visible)return false
  uv.set(2*u-1,1-2*v);cast.setFromCamera(uv,view)
  return cast.intersectObject(cloth,false).length>0
 }
 function sailLabel(){
  const b=ui.querySelector('[data-sail]')
  if(!b)return
  b.dataset.sail=lowered?'raise':'reef'
  b.lastElementChild.textContent=lowered?'돛 올리기':'돛 내리기'
 }
 function hoist(){
  if(state!=='ride'||time-lastTrim<.214)return
  lowered=!lowered;lastTrim=time;boost=0;cue?.('flap')
  if(lowered)lowRun=0;else highRun=0
  if(slow)area=lowered?0:1
  sailLabel()
 }
 const tradeWind='<button class="leaf-reef" data-sail="reef" type="button"><svg viewBox="0 0 32 32" fill="none" aria-hidden="true"><path d="M3 23h20l-4 5H7Z" fill="#aa5b28"/><path d="M10 4v19" stroke="#384235" stroke-width="2"/><path d="M12 5q8 3 9 14h-9Z" fill="#167769"/><path class="dir" stroke="#175047" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.1" d="M26 6v12m-4-4 4 4 4-4"/></svg><span>돛 내리기</span></button>'
 function guidance(){return fold('guidance',plainGuidance(),state,{x,lowered,time,age})} // ext: 안내 글
 function plainGuidance(){
  const little=fish.message(time)
  if(state==='ready')return little||'잎을 고르고 ‘띄우기’를 눌러요.'
  if(state==='finish'&&little&&time-attention>.34)return little
  if(state==='finish')return hello===7?'오리 가족이 다 같이 인사해요!':hello?'다른 오리에게도 인사해 볼까요?':'오리를 눌러 인사해 봐요!'
  if(x>8.62)return '아기 오리들이 마중 나왔어요!'
  if(lowered)return area>.18?'돛이 내려가요.':'돛을 내려도 물살을 따라가요.'
  if(time-lastTrim<2.49)return area<.81?'돛이 올라가요.':'바람을 받으니 빨라졌어요!'
  if(abs(x)<3.72)return '다리 밑으로 쏙 지나가요!'
  if(x>4.6&&!tried)return '돛을 내려 볼까요?'
  return '가고 싶은 쪽의 물을 눌러요.'
 }
 function show(){
  if(state==='off'){ui.innerHTML='';tipLine=null;return}
  const tip=guidance()
  const display=fabric&&fabrics?'<button type="button" data-fabric aria-label="내 보자기에서 돛 고르기"><canvas width="68" height="68"></canvas><span class="leaf-text">돛 바꾸기</span></button>':''
  const action=state==='ready'?fold('controls','',state)+'<div class="leaf-row">'+display+fold('leafButtons',leafButtons())+'<button type="button" class="leaf-go" data-do="go">띄우기'+arrow+'</button></div>':state==='finish'?'<button type="button" class="leaf-go" data-do="again">한 번 더 '+arrow+'</button>':tradeWind
  ui.innerHTML=style+'<div class="leaf-ui"><div class="leaf-tip" role="status">'+tip+'</div>'+action+'</div>'
  ui.querySelectorAll('[data-color]').forEach(btn=>btn.onclick=()=>{
   selection=Number(btn.dataset.color)
   hull.material.map=paints[selection];each('pick',selection) // ext: 잎 고름
   ui.querySelectorAll('[data-color]').forEach(item=>item.setAttribute('aria-pressed',String(Number(item.dataset.color)===selection)))
   ripple(x,z)
  })
  const rack=ui.querySelector('[data-fabric]')
  if(rack){
   const patch=rack.querySelector('canvas')
   const refresh=()=>{patch.getContext('2d').drawImage(fabric,0,0,68,68)}
   refresh()
   rack.onclick=()=>fabrics('river',cv=>{
    if(state!=='ready')return
    sew(cv);refresh();ripple(x,z)
   })
  }
  each('bind',ui,{ripple:()=>ripple(x,z)}) // ext: 확장 단추 연결
  tipLine=ui.querySelector('.leaf-tip')
  const sail=ui.querySelector('[data-sail]')
  if(sail)sail.onclick=hoist
  const next=ui.querySelector('[data-do]')
  if(next)next.onclick=()=>{
   if(state==='ready'){
    state='ride';age=0;boost=.68;speed=1.22;ripple(x,z);cue?.('water')
    show();save(fold('launch',{launches:1,leaf:selection,sailMade:fabric?1:0})) // ext: 띄울 때 저장
   }else if(state==='finish'){
    selection=(selection+1)%colours.length
    setup()
   }
  }
 }
 function ripple(xx,zz){
  const r=touches[nTouch++%touches.length]
  r.born=time;r.m.position.set(xx,water+.011,zz)
 }
 function setup(){
  x=start;z=mid;side=age=time=speed=boost=yaw=foamPhase=0;down=false;state='ready';hello=0;lastWave=attention=-10;turnHead=0
  for(const duck of ducks)duck.heard=-10
  leaves.startOver();fish.reset();area=1;lowered=tried=slowSail=fullSail=false;lastTrim=-10;highRun=lowRun=0
  for(const e of touches){e.born=-9;e.m.visible=false}
  hull.material.map=paints[selection];each('pick',selection);each('reset') // ext: 다시 시작
  show()
 }
 function enter({pattern}={}){
  sew(pattern);selection=0;each('enter');root.visible=true;setup();current.enter() // ext: 들어올 때
 }
 function exit(){
  root.visible=false;state='off';down=false;show();current.exit()
  cloth.material.map?.dispose();cloth.material.map=cloth.material.emissiveMap=null;view=fabric=null
 }
 function steer(u,v,tap){
  if(state==='off'||!Number.isFinite(u)||!Number.isFinite(v))return
  if(tap){
   attention=time;turnHead=clamp(2.7*(u-.5),-1,1)
  }
  if(state==='finish'){
   if(tap&&view){
    view.updateMatrixWorld()
    let nearest=Infinity,picked=-1
    for(let i=0;i<ducks.length;i++){
     point.set(-.055,.014,0).applyMatrix4(ducks[i].head.matrixWorld).project(view)
     const dist=((point.x+1-2*u)*view.aspect)**2+(1-point.y-2*v)**2
     const radius=Math.max((i?.088:.137)*61/view.fov,56/ui.ownerDocument.documentElement.clientHeight)
     if(dist<nearest&&dist<radius*radius){nearest=dist;picked=i}
    }
    if(picked<0){waterTap(u,v);return}
    const before=hello
    hello|=1<<picked
    ducks[picked].heard=time;cue?.('wing',u)
    if(before!==7&&hello===7)save({duckChorus:1})
    for(const [i,bird] of ducks.entries()){
     if(before!==7&&hello===7&&picked!==i)bird.heard=time+.11+.07*i
     if(picked===i||before!==7&&hello===7)ripple(bird.d.position.x,bird.d.position.z)
    }
   }
   return
  }
  if(tap&&state==='ride'&&onSail(u,v)){down=false;hoist();return}
  const requested=clamp((u-.5)*2.9,-1,1)
  if(tap){
   if(state==='ride'&&!lowered)boost=Math.min(1.2,boost+.91)
  }
  const shoal=(tap||time-lastWave>.18)&&waterTap(u,v)
  if(!shoal||state!=='ready')side=requested
 }
 function hint(){return fold('hint',plainHint(),state)} // ext: 도움말
 function plainHint(){
  if(state==='ready')return '물고기 옆을 톡 누른 뒤 가만히 지켜봐요. 떠날 땐 잎을 고르고 띄우기를 눌러요.'
  if(state==='finish')return '오리 세 마리를 한 마리씩 살짝 눌러 보세요. 물에 비친 모습도 살펴봐요.'
  if(lowered)return '돛을 내렸는데 배가 계속 가네요! 물살이 잎배도 단풍잎도 데려가요.'
  return '뒤에서 바람이 불어요. 돛을 내렸다가 다시 올려 보세요. 옆에 떠가는 단풍잎과 나란히 가나요?'
 }
 function tick(dt,t,cam,reduced=false){
  if(state==='off')return
  view=cam;dt=clamp(dt,0,.10);slow=!!reduced
  time+=dt;age+=dt
  const still=state==='ready',thin=clamp((.89-cam.aspect)/.48)
  const wind=slow?0:t
  banks.update(wind)
  const catchup=k=>1-Math.exp(-k*dt)
  area=clamp(area+dt*(lowered?-1.89:1.62))
  if(state==='ride'){
   boost=Math.max(0,boost-dt*1.43)
   // The skiff still travels at the water's speed with a fully lowered sail.
   const drive=streamSpeed+fold('push',smooth(0,1,area)*(.723+1.54*boost)) // ext: 돛 힘(물살은 그대로)
   speed+=(drive*(.54+.46*smooth(0,1.6,end-x))-speed)*catchup(4)
   x=Math.min(end,x+dt*speed)
   if(x<end-1.6){
    if(lowered&&area<.1&&speed<.85)lowRun+=dt
    else if(!lowered&&area>.93&&speed>fold('fast',1.32))highRun+=dt // ext: 돛 다 올린 빠르기 기준
    slowSail||=lowRun>.61;fullSail||=highRun>.61
    if(!tried&&slowSail&&fullSail){tried=true;save({windTrial:1})}
   }
   if(x>=end){
    state='finish';age=0;speed=boost=0;side=0;lowered=false;show();ripple(x,z)
   }
  }
  if(tipLine&&tipLine.textContent!==guidance())tipLine.textContent=guidance()
  const done=state==='finish',ending=done?smooth(0,1.36,age):0
  const away=smooth(3.42,5.44,abs(x))
  const narrow=1-smooth(2.91,5.22,abs(x))
  const arrival=smooth(8.18,11.48,x)
  const drift=fold('sway',(sin(x*1.21)+.42*cos(x*2.07))*.087) // ext: 좌우 흔들림
  const rock=fold('rock',1) // ext: 기울어짐
  const target=mid+(side*(still?.703-.28*thin:.802-.195*thin)+(still||slow?0:drift))*away*(1-arrival)
  const diff=target-z
  z+=diff*catchup(still?7.5:5.1)
  z=mid+clamp(z-mid,-.035-away*1.31,.035+away*1.31)
  yaw+=(-clamp(diff*1.6,-.43,.43)*away-yaw)*catchup(6)
  fish.update(dt,time,x,z,slow,state!=='ride')
  leaves.tick(dt,time,x,z,state!=='ride',slow)
  skiff.position.set(x,water+.011+.007*sin(4*wind),z)
  skiff.rotation.set(slow?0:sin(wind*3.6)*.041*rock+yaw*.16,yaw,(slow?0:.025*sin(3*wind)*rock)+.022*boost*rock)
  reaction(wind,clamp(speed*.59),ending,narrow)
  cloth.material.emissive.setRGB(.35-.12*narrow,.34-.12*narrow,.31-.11*narrow)
  const pull=still?0:smooth(0,1.23,state==='ride'?age:2)
  wake.position.set(x,water+.006,z);wake.rotation.y=yaw
  const running=clamp(speed*.59)
  ribbons.forEach((m,i)=>{
   const length=1.68+.29*i+.21*running+.07*sin(4.3*wind+i)
   m.position.set(.27-length*.5,.003+.002*i,0)
   m.scale.set(length,1.4+.19*running+.08*sin(6.4*wind+2.14*i),1)
   m.material.opacity=running*(i?.42:.83)
   m.visible=running>.005
  })
  idleWake.visible=running<.5
  const pulse=.5+.5*sin(wind*2)
  idleWake.scale.set(.573+.08*pulse,.266+.11*pulse,1);idleWake.position.y=.003
  idleWake.material.opacity=(1-running*2)*(.355-.26*pulse)
  foam.visible=running>.1&&!slow
  if(foam.visible){
   foamPhase=(foamPhase+dt*(.91+.37*boost+.22*running))%1
   for(let i=0;i<36;i++){
    const f=(foamPhase+i*.317)%1
    sparkPositions[i*3]=.18-f*(.59+.58*running)
    sparkPositions[i*3+1]=.016+sin(f*Math.PI)*(.019+.042*boost)*(.36+sin(i*2.33)*.67)
    sparkPositions[i*3+2]=(i%2?1:-1)*(.148+.336*f+.054*cos(i*4.11))
   }
   foamGeo.attributes.position.needsUpdate=true
  }
  for(const e of touches){
   const k=(time-e.born)/1.12;e.m.visible=k<=1
   if(k<=1){const radius=.071+.6832*k;e.m.scale.set(radius,radius,1);e.m.material.opacity=.93*(1-k)}
  }
  swells.forEach((m,i)=>{
   m.visible=still
   m.position.set(x+.12,water+.008,mid+(i?1:-1)*(.74-thin*.38))
   const a=(.204-.127*thin)+.013*sin(wind*3.6);m.scale.set(a,a,1)
   m.material.opacity=.43+.19*sin(wind*3.6)
  })
  ducks.forEach(({d,r,bill,lining,heard,head,wings,eyes},i)=>{
   const a=i?(i===1?1:-1):0
   const u=smooth(6.4,end,x)
   const w=Math.sin(2.4*wind+i*1.51)
   const greeting=sin(Math.PI*clamp((time-heard)*1.62))
   const fan=smooth(8.4,end,x)
   const nod=slow?0:greeting
   const chirp=(time-heard)*TAU*(i?3.6:2.85)
   bill.rotation.z=greeting*(slow?.29:.28+.21*sin(chirp))
   lining.rotation.z=bill.rotation.z*.51;lining.scale.y=.09+bill.rotation.z*1.96
   head.rotation.set(.055*w,(i?.17*a:-.08)*w+.08*nod,-.059*w-.23*nod+.055*nod*sin(chirp))
   head.position.y=.283+.011*nod
   eyes.scale.y=slow?1:blink(wind+i*1.47,3.71-.27*i)
   for(let k=0;k<2;k++){
    const side=k?1:-1
    const flap=.42+.53*(.5+.5*cos(chirp+.44*k))
    wings[k].rotation.x=-side*(.1+.048*w+nod*1.57*flap)
    wings[k].rotation.y=side*nod*.32
   }
   d.position.set(end+1.73+.31*abs(a)-u*(i?1.08:-.28)-ending*(i?.18:.14)+.043*w-.072*nod,water+.002+.009*w+.041*nod,mid+(i?a*(1.08-.39*u+.03*ending):.086+.268*fan)+.045*sin(wind+i))
   d.rotation.set(.043*w,-a*.61+.118*w-(i?0:.18*fan),.044*w-.026*ending-.132*nod)
   r.scale.set(.36+w*.024+.18*nod,.266+w*.024+.14*nod,1)
  })
  const back=1.54+.315*thin+pull*.57+ending*.118
  const cx=x-back
  // Dive before the leading edge reaches the sight line to the mast tip.
  const tunnel=cx<0?1-smooth(4.72,7.17,-cx):1-smooth(3.29,5.53,cx)
  const cameraZ=mid+(1-tunnel)*((z-mid)*(.31+.25*thin)+.114*pull+.167*ending)
  const height=1.11+.427*pull-.949*tunnel+.13*thin+.048*ending
  const cy=water+Math.min(height,2.2-(1.58*tunnel))
  cam.position.set(cx,cy,cameraZ)
  cam.fov=48+17*thin+pull*5
  cam.updateProjectionMatrix()
  cam.lookAt(x+.084+.294*pull+.431*ending,water+.131-.052*pull-.031*thin,mid+(.31+.26*thin+.23*pull)*(z-mid))
 }
 return {displayBoat,waterImage,enter,exit,tick,hint,discardSurfaces:current.discardSurfaces,
  get rig(){return fold('rig',{})}, // ext: 고른 잎·돛 (자동 시험용, reading은 그대로)
  get reading(){return state==='finish'?'ducks':state==='ride'?lowered?'drift':'sail':'leaf'},
  tap(u,v){down=true;steer(u,v,true)},move(u,v){if(down)steer(u,v,false)},up(){down=false}}
}
