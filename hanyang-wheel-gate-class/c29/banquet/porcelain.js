import {T,V,PI,TAU,sin,cos,max,min,clamp,lerp,material,castShape,group,mesh,cyl,lathe,ball,ring,cord,gather} from './craft.js'
import {makeBody,ceramic} from '../wheel.js'

import {radius} from './hydro.js'
import {readyGlaze} from './surfaces.js'
// Both pots belong to the same workbench. Keep independent transforms
// but share the finished surfaces for this particular outing.
const vessels=new WeakMap()
export function workFromYard(p,goods,x,y,z,size,workbench){
 if(!goods.bowl)return null
 const key=JSON.stringify(goods.bowl)
 let master=vessels.get(workbench)
 if(master?.key!==key){
  const paint=ceramic(T,readyGlaze()),body=makeBody(T,paint.glaze,paint.inner)
  paint.warm.value=paint.coating.value=0
  body.reshape(goods.bowl);paint.draw(goods.bowl,'glaze')
  master={key,shape:body.group}
  vessels.set(workbench,master)
 }
 const work=master.shape.clone(true)
 p.add(work);work.name='장터에서 빚은 내 그릇';work.rotation.y=-1.55
 const ext=new T.Box3().setFromObject(work).getSize(new V())
 work.scale.setScalar(size/max(ext.x,ext.y))
 work.position.set(x,y,z);return work
}
export function dish(p,a,x=0,y=0,z=0,r=1,large=false){
 const base=group(p,x,y,z,'꽃띠 접시')
 castShape(base,a,'plate-'+large,outer=>{
 lathe(outer,a.celadon,[[0,.029],[.29,.029],[.302,.007],[.327,.005],[.332,.063],[.50,.079],[.67,.099],[.85,.151],[.963,.212],[.992,.237],[1,.255],[.994,.27]])
 lathe(outer,a.wash,[[.994,.27],[.962,.263],[.91,.232],[.824,.194],[.649,.15],[.55,.141],[.31,.137],[0,.136]])
 ring(outer,a.cream,0,.263,0,.991,.012)
 ring(outer,a.glaze,0,.24,0,.918,.011)
 ring(outer,a.glaze,0,.211,0,.86,.004)
 if(large)for(let i=0;i<16;i++){
  const t=TAU*i/16
  for(let j=-1;j<2;j++){
   const n=t+j*.045
   ball(outer,a.ink,.803*sin(n),.19,.803*cos(n),.014,.008,.033,10).rotation.y=n-j*.34
  }
 }
 gather(outer)
 })
 base.scale.setScalar(r)
 return base
}
export function drinkingCup(p,a,x=0,y=0,z=0,r=1,measure=false){
 const root=group(p,x,y,z,'인화 잔')
 root.scale.setScalar(r)
 castShape(root,a,'cup-'+measure,b=>{
 // The bowl wall is hollow. Liquid rises to meet a flared inner surface.
 lathe(b,a.celadon,[[0,.048],[.282,.046],[.293,.013],[.336,.01],[.343,.119],[.424,.154],[.541,.232],[.65,.364],[.75,.54],[.864,.79],[.96,1.016],[.998,1.075],[1,1.11],[.993,1.117]],0,0,0,72)
 lathe(b,a.wash,[[.993,1.117],[.969,1.138],[.94,1.126],[.892,1.052],[.795,.815],[.683,.581],[.552,.362],[.43,.25],[.326,.21],[0,.206]],0,0,0,72)
 ring(b,a.cream,0,1.117,0,.976,.022)
 ring(b,a.glaze,0,1.055,0,.905,.013)
 ring(b,a.ink,0,.118,0,.337,.016)
 if(measure===true){
  for(const s of [.36,.74]){
   const k=.211+.847*s
   ring(b,a.ink,0,k,0,radius(k)-.003,.012)
  }
 }
 gather(b)
 })
 if(!measure)return root
 const water=group(root,0,.205,0,'마실 물')
 const surface=cyl(water,a.water,0,0,0,1,.028,1,72)
 surface.renderOrder=2
 const ripple=ring(water,a.sparkle,0,.022,0,.6,.013,36,.55,1.06)
 const reflection=ring(water,a.sparkle,0,.024,0,.88,.019,36,-.17,.78)
 const glint=ball(water,a.sparkle,.55,.021,-.51,.058,.016,.032,10)
 const inner=cyl(root,material(0x479ca3,.3,0,{opacity:.34,transparent:true,depthWrite:false}),0,.22,0,1,.98,.51,64)
 inner.renderOrder=1
 function set(f,time=0,moving=false){
  const h=.211+.847*clamp(f),width=radius(h)
  water.visible=inner.visible=f>0
  water.scale.set(width,1,width);water.position.y=h
  inner.scale.set(width*.991,h-.207,width*.991);inner.position.y=(h+.207)/2
  const s=moving?.47+.65*((time*2)%1):1.13+.02*sin(time*1.9)
  ripple.scale.setScalar(s);ripple.rotation.y=.55+.08*cos(time*3)
  reflection.rotation.y=-.24+.05*sin(time*2)
  glint.visible=sin(time*2.17)>.04
 }
 set(0);return {root,water,set}
}
export function pitcher(p,a,x=0,y=0,z=0,scale=1){
 const root=group(p,x,y,z,'마실 물 주전자')
 root.scale.setScalar(scale)
 castShape(root,a,'kettle',body=>{
 lathe(body,a.celadon,[[0,.024],[.39,.023],[.412,0],[.475,0],[.49,.11],[.62,.16],[.744,.264],[.82,.424],[.862,.61],[.854,.814],[.81,.971],[.729,1.146],[.596,1.272],[.412,1.377],[.365,1.456],[.362,1.52],[.395,1.556],[.406,1.591],[.345,1.608],[.319,1.485],[0,1.477]])
 ring(body,a.wash,0,.1,0,.478,.019)
 ring(body,a.wash,0,1.575,0,.39,.023)
 ring(body,a.ink,0,1.412,0,.38,.018)
 lathe(body,a.wash,[[0,1.61],[.37,1.601],[.405,1.612],[.409,1.637],[.386,1.65],[.327,1.689],[.291,1.762],[.184,1.814],[0,1.827]])
 ring(body,a.glaze,0,1.645,0,.381,.016)
 ball(body,a.ink,0,1.847,0,.111,.079,.111)
 ball(body,a.glaze,0,1.929,0,.081,.094,.081)
 // Loop handle curves away from the knuckles.
 cord(body,a.glaze,[[.34,1.43,0],[.64,1.53,0],[1.013,1.49,0],[1.222,1.262,0],[1.229,.988,0],[1.057,.69,0],[.812,.566,0]],.089,false,40,12)
 cord(body,a.wash,[[.595,1.604,.028],[1.062,1.557,.026],[1.281,1.286,.026],[1.292,.944,.026],[1.08,.628,.028]],.019)
 ball(body,a.glaze,.801,.579,0,.16,.149,.152)
 const profile=[
  [-.54,.65,.326],[-.76,.779,.28],[-.936,.935,.193],[-1.058,1.13,.144],
  [-1.173,1.37,.115],[-1.279,1.489,.116],[-1.353,1.526,.13],[-1.374,1.53,.132],
  [-1.382,1.532,.097],[-1.335,1.517,.093],[-1.235,1.465,.079],[-1.18,1.359,.07]
 ]
 const pts=[],uv=[],indices=[]
 const n=32
 for(let i=0;i<profile.length;i++){
  const [x,y,r]=profile[i]
  const q=[.91,.85,.69,.49,.57,.94,1.2,1.26,1.26,1.2,.9,.57][i]
  for(let j=0;j<=n;j++){
   const t=j*TAU/n
   pts.push(x+r*cos(q)*cos(t),y+r*sin(q)*cos(t),r*sin(t));uv.push(j/n,i/11)
   if(i&&j){const b=i*(n+1)+j;indices.push(b-n-2,b-1,b,b-n-2,b,b-n-1)}
  }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pts,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(indices);geo.computeVertexNormals()
 const m=a.wash.clone();m.side=T.DoubleSide
 mesh(body,geo,m)
 ball(body,a.ink,-1.303,1.49,0,.067,.11,.091)
 ring(body,a.cream,-1.365,1.529,0,.122,.013).rotation.set(PI/2,0,1.264,'ZXY')
 gather(body)
 })
 const lip=group(root,-1.397,1.48,0,'물 부리')
 return {root,lip}
}