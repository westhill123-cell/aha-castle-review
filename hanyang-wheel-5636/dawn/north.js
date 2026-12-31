// The imaginary street on the other side of the gate. Old and new
// buildings share a ground plane, sun, wind, pigments and sight line.
import * as T from '../lib/three.module.js'
import {Kit,TAU,rng,wash} from './atelier.js'
import {block,W,joinery} from './cedar.js'
import {wall,lodge,crock} from './hanok.js'
import {grove} from './orchard.js'
import {hangingFish} from './bronze.js'
import {veranda} from './veranda.js'
import {keepsake} from './tether.js'
import {craftRack} from './kite-booth.js'
import {pictureRack} from './bookstall.js'
import {trees,flowers,stones,scatter} from './verge.js'
const {PI,abs,sin,cos}=Math
const bark=0x6a3423,plaster=0xe5c089

export const printer=[-6.127,-24.072,6.79,2.68]
export const frames=[6.254,-23.475,5.818,2.72]
const angle=(x)=>x>0?-PI/2:PI/2

function outskirts(g,r){
 // The next row is seen over walls, at a distance. No hidden window bars.
 function beyond(x,z,yaw,w,d,h){
  g.at([x,0,z],[0,yaw],1,()=>{
   block(g,0,h*.484,0,w,h*.977,d,plaster,W.plaster)
   block(g,0,h-.177,0,w+.12,.19,d+.276,bark,W.cedar)
   block(g,0,h,0,w+.121,.081,d+.255,0x462227,W.cedar)
   for(let i=0;i<4;i++)block(g,(i/3-.5)*w,h*.484,d*.5,.137,h*.94,.106,bark,W.cedar)
   const ht=h+.83
   const e=w*.5+.53
   const ray=d*.5+.38
   for(const s of [-1,1]){
    g.patch(26,5,W.tile,(u,t,i,j)=>{
     const a=2*u-1
     return [a*e,ht-.718*t*(1.395-.395*t)+.275*abs(a*a*a)*t,s*t*ray,0x445068,(.762+.237*cos(i*PI))*(.96-.12*t)]
    },false,s>0)
   }
   block(g,0,ht+.024,0,w+1.212,.142,.162,0x293444,W.tile)
  })
 }
 for(let sign of [-1,1]){
  for(let j=0;j<4;j++)
   beyond(sign*(10.981+r()*.67),-18.824-j*6.79,angle(sign),5.77,3.64,3.42+r()*1.843)
  beyond(7.657*sign,-45.24,-sign*.312,6.412,4.001,3.361+r()*.626)
 }
}

function house(g,r,side){
 const [x,z,w,d]=side<0?printer:frames
 g.at([x,0,z],[0,angle(side)],1,()=>{
  const old=side<0
  const top=old?2.671:2.573
  lodge(g,r,w,d,{high:top,shop:true,bays:3,join:old?1:0,ornate:old,open:1,soft:old?0xffdfaf:0xf5d2a5})
  const inner=w/3-.114
  const deck=d*.5
  const color=old?0x482819:0x653524
  // Inside of the shop behind the open bay.
  block(g,0,.425,-.08,inner+.072,.093,d+.12,color,W.cedar,.007)
  for(const s of [-1,1])block(g,s*inner/2,1.442,0,.094,2.039,d-.11,old?0x6e3b28:0x925731,W.cedar)
  block(g,0,1.46,-.832,inner,2.04,.29,color,W.cedar)
  for(let j=0;j<4;j++){
   block(g,0,.606+.403*j,-.572,inner,.061,.438,0x784323,W.cedar,.012)
   for(const s of [-1,1])block(g,s*inner*.271,.81+.403*j,-.541,.036,.39,.232,color,W.cedar)
  }
  for(const x of [-w/2,-w/6,w/6,w/2]){
   block(g,x,top-.068,deck+.228,.13,.14,.647,bark,W.cedar,.027)
  }
 })
}
function row(g,r){
 for(let s of [-1,1]){
  // Low walls draw a short arcade out of the gate's shadow.
  g.at([s*5.854,0,s<0?-17.741:-17.61],[0,angle(s)],1,()=>wall(g,r,5.732,s<0?1.116:1.45,false))
  g.at([s*5.797,0,s<0?-28.515:-27.958],[0,angle(s)],1,()=>wall(g,r,s<0?2.139:3.027,1.537,false))
  g.at([s*7.186,0,-29.481],[0,-s*.009],1,()=>wall(g,r,2.892,1.532,false))
  g.at([s*8.164,0,-33.189],[0,angle(s)],1,()=>wall(g,r,7.494,s<0?1.37:1.68,false))
  g.at([s*8.674,0,-38.332],[0,angle(s)+s*.06],1,()=>{
   lodge(g,r,4.181,2.17,{high:2.211,bays:3,join:s<0?1:0,soft:0xead5aa})
  })
  g.at([s*5.13,0,-43.642],[0,-s*.291],1,()=>wall(g,r,6.667,1.675,false))
 }
}

function orchard(scene,world,g){
 const garden=grove(scene,world,g,90773)
 for(const params of trees)garden.tree(...params)
 const r=rng(91079)
 for(const s of [-1,1]){
  for(let j=0;j<6;j++){
   garden.tree(s*((j===1||j===2?10.984:8.24)+r()*1.319),-16.745-j*3.838,4.56+r()*3.167,['pine','ginkgo','maple','fruit'][j%4],1.291,false)
  }
 }
 for(let j=0;j<14;j++)garden.tree((j-6.55)*1.93,-46.736-r()*3.41,3.69+r()*3.068,
   ['maple','pine','pine','ginkgo','fruit'][j%5],1.326,false)
 return garden.finish()
}
function verge(g,r){
 for(let sign of [-1,1]){
  for(const [x,z] of [[4.679,-16.13],[4.579,-18.691],[5.196,-19.835],[5.356,-20.44],[4.624,-27.473],[4.95,-28.42],
   [5.276,-29.484],[7.071,-35.811],[5.741,-36.432],[5.354,-40.276]]){
   for(let i=0;i<6;i++){
    const t=TAU*r(),s=r()*.48
    g.bulb(sign*x+s*cos(t),.047,z+s*sin(t),.352,.117+r()*.262,.317,wash(0x54762b,0x9f9b27,r()*.731),8,4,0)
   }
  }
 }
 for(const [x,z] of [[-4.913,-16.594],[4.908,-17.342],[-4.981,-27.312],[-4.883,-27.763],[4.805,-19.741],[4.65,-20.181]]){
   crock(g,x,0,z,.47+r()*.327,r()>.5?0x734124:0x57321e,true)
 }
}
export function innerWard(scene){
 const world=new T.Group()
 world.name='그림전 골목과 바람마당'
 scene.add(world)
 const r=rng(70309),beams=joinery(scene)
 const put=(obj,name)=>{if(name)obj.name=name;world.add(obj);return obj}
 function fixed(name,build,lod=0,shade=true,material=beams){
  const g=new Kit(lod);build(g,r)
  return put(g.mesh(material,name,shade))
 }
 fixed('골목 너머 처마',outskirts,0,false)
 fixed('흙담과 쪽문',row)
 const bark=new Kit(0)
 const wind=orchard(scene,world,bark)
 for(let i=2;i<bark.ink.length;i+=3)if(bark.ink[i]===1)bark.ink[i]=11
 put(bark.mesh(beams,'그림전의 나무와 감'))
 fixed('골목 나무 밑',verge,0,false)
 fixed('낮은 판석',stones,0,false)
 fixed('뜰의 들꽃',flowers,0,false)
 fixed('노란 은행잎과 단풍잎',scatter,0,false)
 fixed('목판 그림을 찍는 집',(g,r)=>house(g,r,-1),1)
 fixed('연 만드는 집',(g,r)=>house(g,r,1),1)
 const shop=pictureRack(world,beams,printer)
 const kiteShop=craftRack(world,beams,frames)
 fixed('바람마당 팔각정',veranda,1)
 const pendant=hangingFish(world,beams)
 const tether=keepsake(world,beams)
 function tick(camera,t,stroll=false){
  // The street remains in sight through the arch even from the bridge.
  // Clip by visibility of each section, never by switching the whole ward.
  pendant.tick(camera,t)
  tether.tick(camera,t,stroll)
  shop.tick(t)
  kiteShop.tick(t)
  wind(t)
 }
 return {world,tick,beams,shop,kiteShop,tether,pendant}
}
