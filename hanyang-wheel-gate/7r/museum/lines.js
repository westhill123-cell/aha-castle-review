import {intersects} from './anchors.js'

// Keep each leader free of other badges and the tiny detail it explains.
// A few alternative layouts are enough for the busy narrow views. The normal
// walking camera uses plain dots and doesn't run this search.
const limit=(n,a,b)=>Math.max(a,Math.min(n,b))
const center=r=>[r.x+r.w/2,r.y+r.h/2]
function crosses(a,b,c,d){
 const side=([x,y],[u,v],[i,j])=>(u-x)*(j-y)-(v-y)*(i-x)
 return side(a,b,c)*side(a,b,d)<0&&side(c,d,a)*side(c,d,b)<0
}
function hits(a,b,box){
 const {x,y,w,h}=box
 const lt=[x,y],lb=[x,y+h],rt=[x+w,y],rb=[x+w,y+h]
 return crosses(a,b,lt,lb)||crosses(a,b,rt,rb)||crosses(a,b,lt,rt)||crosses(a,b,lb,rb)
}
export function threadLayout(items,taken){
 const W=innerWidth,H=innerHeight,t=Math.min(W,H)
 const span=Math.min(W*.15,Math.max(68,t*.23)),rise=Math.max(56,t*.148)
 const dots=items.map(({pt:[x,y]})=>({x:x-7,y:y-7,w:14,h:14}))
 const obstacles=taken.concat(dots)
 const pick=items.map(({item:{dx,dy},pt:[x,y],w,h})=>{
  const best=[]
  const ox=x+span*dx,oy=y+rise*dy
  function option(cx,cy){
   const box={x:Math.round(limit(cx-w/2,7,W-w-7)),y:Math.round(limit(cy-h/2,7,H-h-7)),w,h}
   if(obstacles.some(b=>intersects(box,b))||best.some(b=>Math.abs(b.box.x-box.x)+Math.abs(b.box.y-box.y)<6))return
   const mid=center(box),dist=Math.hypot(mid[0]-x,mid[1]-y)
   if(dist<35||dist>Math.max(214,t*.39))return
   const through=dots.some(d=>hits([x,y],mid,d)&&Math.hypot(d.x+7-x,d.y+7-y)>9)
   const cost=.7*Math.hypot(ox-mid[0],oy-mid[1])+.3*dist+Math.max(0,dist-140)+(through?290:0)
   best.push({box,mid,cost})
  }
  option(ox,oy)
  for(const offset of [1,1.96,2.9]){
   for(const side of [-1,1]){
    const ry=y+side*offset*53
    for(const shift of [0,-.73,.73,-1.32,1.32])option(x+shift*span,ry)
    option(x+side*offset*(w/2+32),y+dy*16)
   }
  }
  return best.sort((a,b)=>a.cost-b.cost)
 })
 let plans=[{score:0,labels:[]}]
 const count=items.length
 for(let i=0;i<count;i++){
  const next=[],point=items[i].pt
  for(const {score,labels} of plans){
   next.push({score:score+3200,labels:[...labels,null]})
   for(const variant of pick[i]){
    const {box,mid,cost}=variant
    let add=0
    for(let j=0;j<i;j++){
     const prev=labels[j];if(!prev)continue
     if(intersects(box,prev.box)){add=Infinity;break}
     const from=items[j].pt
     if(crosses(point,mid,from,prev.mid))add+=370
     if(hits(point,mid,prev.box)||hits(from,prev.mid,box))add+=680
    }
    if(isFinite(add))next.push({score:score+add+cost,labels:[...labels,variant]})
   }
  }
  plans=next.sort((a,b)=>a.score-b.score).slice(0,18)
 }
 return plans[0].labels.map(opt=>opt?.box)
}
