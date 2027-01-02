import {T,PI,TAU,sin,cos,mesh,castShape,group,material,plain,ball,cyl,ring,box,slab,cord,lathe,gather} from './craft.js'

// The two labels match street sacks 0 and 1. Fruit-coloured thread and
// one/two inlaid drops make them distinguishable even without colour.
export const slipName=n=>n?'초록 두 점':'빨강 한 점'
export const slipColor=n=>n?'#165d53':'#823526'
export function pendant(parent,a,n){
 const g=group(parent,0,0,0,slipName(n)+' · 쌀자루 표')
 castShape(g,a,'wood-token-'+n,tile=>{
 const bg=n?a.navy:a.red
 slab(tile,a.walnut,0,0,0,1,.095,1.12,.17,.012)
 slab(tile,a.brass,0,.043,0,.984,.064,1.10,.161,.008)
 slab(tile,bg,0,.073,0,.916,.047,1.031,.149,.006)
 slab(tile,a.thread,0,.097,0,.825,.014,.938,.103,.003)
 slab(tile,bg,0,.106,0,.79,.012,.899,.095,.002)
 ring(tile,a.brass,0,.119,-.331,.062,.023,16)
 cyl(tile,a.dark,0,.12,-.331,.041,.012,.041,16)
 for(let i=0;i<=n;i++){
  const x=n?(i?1:-1)*.184:0,r=n?.135:.203
  cyl(tile,a.rim,x,.122,.046,r*1.15,.026,r*1.16,27)
  cyl(tile,a.cream,x,.143,.046,r,.024,r,27)
  ball(tile,a.cream,x,.147,.046,r,.032,r,16)
 }
 for(const side of [-1,1]){
  box(tile,a.thread,.174*side,.118,.31,.221,.01,.017)
  box(tile,a.rim,0,.118,.312,.053,.018,.053).rotation.y=PI/4
 }
 gather(tile)
 })
 return g
}
export function hangSlips(parent,a,front){
 const tags=group(parent,0,0,0,'수레 왼쪽과 오른쪽')
 for(let i=0;i<2;i++){
  const s=i===0?-1:1
  const n=i===0?front:1-front
  const x=s*.207
  const t=pendant(tags,a,n)
  t.position.set(x,.486,1.071);t.scale.setScalar(.358)
  t.rotation.set(1.144,s*.251,s*.02,'YXZ')
  const loop=[[s*.036,1.088,.13],[s*.147,1.066,.41],[s*.179,.932,.745],[s*.193,.773,.907],[s*.207,.633,1.062]]
  cord(tags,a.thread,loop,.019,false,14,6)
  ball(tags,n?a.navy:a.red,s*.207,.635,1.069,.04,.055,.046,12)
 }
 return gather(tags)
}