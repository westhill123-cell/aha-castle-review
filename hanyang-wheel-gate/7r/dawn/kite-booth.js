// A paper-and-bamboo stall facing the picture shop across the lane.
import * as T from '../lib/three.module.js'
import {Kit,TAU,rng} from './atelier.js'
import {post,block,W} from './cedar.js'
import {lamp,bench,brushes,account} from './station.js'
import {makeKite,spool} from './bamboo.js'
const {sin,cos,PI,min}=Math
const brass=0xedb54f,umber=0x643121,sheet=0xffe8b1,crimson=0xba2520
const palette=[0x247c75,0x243b65,0xc43116,0xe2ab26,0xa96140,0xe2c383]
function stick(g,a,b,r,c=umber,n=7){
 const q=a.map((x,i)=>(x+b[i])*.5)
 g.strand([a,q,b],r,c,n,3,W.cedar)
}
function stock(g,r){
 // Stacks behind the counter and strips left over from making the sails.
 for(let j=0;j<4;j++){
  for(let k of [-1,1]){
   const y=.643+.403*j
   let x=k*.39
   const z=-1.921
   for(let i=0;i<4;i++){
    const a=i*.101
    if(j%2===0){
      post(g,x-.14+a,y,z+r()*.066,.052,.21+r()*.072,palette[(i+j)%6],W.hanji,9)
      post(g,x-.14+a,y+.116,z+.046,.055,.021,sheet,6,9)
    }else g.at([x,y+i*.064,z+.085],[0,r()*.111],1,()=>account(g,.394,.242,.058,palette[(i+j)%6]))
   }
  }
 }
 g.at([-.06,0,.712],[],1,()=>bench(g,2.09,.738,.706))
 g.at([-.645,.718,.776],[0,.326],1,()=>account(g,.531,.374,.051,0x306457,true))
 g.at([-.731,.779,.827],[0,-.055],1,()=>account(g,.374,.297,.057,0x8d3222,true))
 g.at([.746,.728,.712],[0,.158],.881,()=>brushes(g,2034,false))
 for(let x of [-.22,.266]){
  g.at([x,.886,.831],[0,.213+x],1.296,()=>spool(g))
  stick(g,[x,.887,.839],[x+.276,.884,.781],.018,0xe8ac58)
 }
 // Octagonal tools hanging from a wooden rail behind the work table.
 stick(g,[-.766,2.226,-.056],[.795,2.226,-.056],.029,0xc47441)
 for(let j of [-1,0,1]){
  const x=j*.45,y=1.906-.19*(j===0)
  stick(g,[x,2.219,-.056],[x,y,-.023],.0057,sheet,5)
  g.at([x,y,-.03],[.143,j*.286,.246],1.046,()=>spool(g,j!==1))
 }
 // Bamboo laid in a jar, resting against the far side of the window.
 const cx=-1.532,cz=.904
 g.lathe(27,9,W.jade,(v,i)=>[[.024,.164,.163,.192,.19,.187,.177,.128,.11,.079][i],
 [0,.009,.048,.211,.293,.354,.372,.42,.469,.433][i],
 [umber,0x451f1e,0x5c2b17,0x643020,brass,0x914620,0x673228,0x914620,0x452523,0x1d1517][i],1,cx,cz])
 for(let i=0;i<19;i++){
  const x=(r()-.5)*.43,z=(r()-.5)*.22
  const b=[cx+x,.898+r()*.556,cz+z]
  stick(g,[cx+.158*x,.277,cz+z*.21],b,.0112,i%3?0xe2a13e:0xa96432)
  g.bulb(...b,.012,.006,.013,sheet,7,4,W.hanji)
 }
 // Window rods and lamp.
 for(let s of [-1,1]){
  stick(g,[2.55*s,2.309,.3],[1.121*s,2.309,.3],.026,0x592819)
  for(let x of [s*2.575,s*1.102]){
   stick(g,[x,2.314,-.11],[x,2.314,.385],.034,umber)
   g.bulb(x,2.309,.394,.039,.039,.035,brass,9,5,3)
  }
 }
 stick(g,[-1.063,2.383,.51],[-1.063,1.956,.51],.008,0x653718)
 lamp(g,-1.063,2.013,.51,.703,1)
 // A striped drape along the front. Brush corners lift slightly in a breeze.
 for(let k=0;k<7;k++){
  const x=(k-3)*.259-.059,c=palette[[2,3,0,1,0,3,2][k]]
  g.patch(6,9,6,(u,v)=>{
   const z=1.103+.021*sin(u*PI*3)+.022*(1.-v)
   const y=.267+v*.362+.061*Math.abs(2*u-1)*(1.-v)
   return [x+(u-.5)*.262,y,z,c,.831+.131*cos(PI*3*u)]
  })
  g.at([x,.476,1.139],[0,0,PI/4],1,()=>{
   block(g,0,0,0,.119,.119,.009,sheet,6)
   block(g,0,0,.006,.089,.089,.006,k%2?crimson:0xe39732,6)
   block(g,0,0,.011,.051,.051,.004,k%2?brass:0xf8d698,6)
  })
 }
}
export function craftRack(scene,material,origin){
 const z=origin[1],x=4.522,g=new Kit(1)
 const pole=new T.Group()
 pole.name='한지와 대나무 연 가게';pole.position.set(x,0,z);pole.rotation.y=-PI/2
 scene.add(pole)
 stock(g,rng(47075))
 const sails=[]
 function place(key,x,y,z,scale,tilt,length){
  const sail=makeKite(key,material,{hanging:length})
  const top=key==='ray'?.439:key==='art'?.389:.415
  // Hang by the crown. A little play is left at each thread.
  const pin=new T.Group()
  const high=y+scale*top
  pin.position.set(x,high,z)
  pin.rotation.z=tilt
  sail.root.scale.setScalar(scale)
  sail.root.position.set(0,-top*scale,0)
  pin.add(sail.root);pole.add(pin)
  stick(g,[x,2.33,z],[x,high-.018,z],.004,0xd58d49)
  g.bulb(x,high,z,.025,.025,.028,crimson,8,5,8)
  sails.push({key,sail,pin,tilt})
 }
 place('ray',2.094,1.753,.338,1.298,-.073,.781)
 place('shield',-1.86,1.668,.366,1.415,.054,0)
 place('art',-.195,1.516,.493,1.228,-.099,0)
 const stockroom=g.mesh(material,'종이와 연살, 팔모얼레')
 pole.add(stockroom)
 function pick(ray){
  if(!pole.visible||ray.ray.origin.z>-15.1)return null
  const desk=ray.intersectObject(stockroom,false)[0]
  let best=desk?{dist:desk.distance}:null
  for(let {sail,key} of sails){
   const hit=ray.intersectObject(sail.root,true)[0]
   if(hit&&(!best||hit.distance<best.dist))best={dist:hit.distance,lens:key}
  }
  return best
 }
 function tick(t){
  sails.forEach(({pin,tilt},i)=>{
   pin.rotation.z=tilt+.047*sin(1.65*t+i*2.)+.021*sin(2.82*t)
   pin.rotation.y=.143*sin(1.073*t+i*1.553)
   pin.rotation.x=-.092+.067*cos(1.92*t+i)
  })
 }
 function hang(proof){if(proof)sails.find(o=>o.key==='art').sail.update(proof)}
 return {sails,stockroom,pole,tick,pick,hang}
}
