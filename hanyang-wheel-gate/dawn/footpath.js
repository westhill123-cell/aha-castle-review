// The motion constraint is shared by free walking, the touch ground marker
// and the map. The steering helper never sets a view angle or a destination.
const {abs,hypot,max,min,sin,cos,sqrt}=Math
const bound=(x,a,b)=>max(a,min(b,x))
// The banks, parapets, sundials and shopfronts are solid. Shortest paths are
// drawn through visible corners. There is no jump from one activity to another.
const limits=[[-3.88,-.963,.64],[-2.37,.62,.64],[1.63,15.08,.68],[0,0,1.26],[1.88,6.15,.94],[-2.86,12.74,.68],[-4.22,11.8,.84],[2.74,18.08,.54],[3.4,12.3,.5],[-3.4,16,.46]]
// Keep a strip for the full sweep of passing shoulders on both bends.
const edge=z=>z<=-29.67?4.17:z<=-15.14?2.808:z<=-8.708?1.147:z< -4.254?2.054:z>=3.02&&z<=9.03?2.13:z<3.02?2.84:2.76
const west=z=>z>=-3.54&&z<=-1.52
export const ok=(x,z)=>z>=-36.62&&z<=19.64&&(abs(x)<=edge(z)||west(z)&&x>=-6.38&&x<0)&&!limits.some(([a,b,d])=>(x-a)**2+(z-b)**2<d*d)
// Exact distances on each segment prevent a diagonal shortcut across
// a corner of the stone arch or the edge of an instrument.
const thresholds=[-29.67,-15.14,-8.708,-4.254,3.02,9.03]
export function visible([x,z],[a,b]){
 if(!ok(a,b)||!ok(x,z))return false
 const u=a-x,v=b-z,len=u*u+v*v
 if(!len)return true
 if(u&&((x< -2.84)!==(a< -2.84))&&!west(z+v*((-2.84-x)/u)))return false
 if(v)for(const y of thresholds){
  if(y<=min(z,b)||y>=max(z,b))continue
  const w=min(edge(y-.0001),edge(y+.0001))
  if(abs(x+u*((y-z)/v))>w)return false
 }
 for(const [cx,cz,r] of limits){
  const t=bound(((cx-x)*u+(cz-z)*v)/len,0,1)
  if((x+u*t-cx)**2+(z+v*t-cz)**2<r*r)return false
 }
 return true
}
const corners=[[-2.753,-1.66],[-2.77,-3.41],[-2.64,-2.44],[2.788,-29.704],[-2.788,-29.704],[0,-30.16],[0,-18.1],[.98,-15.45],[-.98,-15.45],[.98,-8.38],[-.98,-8.38],[1.81,-4.1],[-1.81,-4.1],[-1.6,.4],[-1.6,1.15],[-2.5,1.5],[-2.5,-.37],[-1.79,-.61],[1.09,14.26],[.82,15.08],[1,15.96],[1.85,15.99],[2.44,14.6],[2.44,15.6],[1.83,14.24],[0,2.5],[0,10],[1.92,9.19],[-1.94,9.19],[1.91,2.9],[-1.88,2.9],[.72,7.55],[.72,4.75],[-1.89,13.76],[-2.01,12.68],[-2,12],[-2.86,11.89],[-3.52,13.28],[-3.54,12.23],[2.15,17.83],[2.93,17.42],[2.16,18.85],[3.42,18.58],[-2.72,15.96],[-3.04,16.74],[-3.02,15.16],[2.7,12],[2.8,13],[2.8,11.5],...Array.from({length:12},(_,i)=>[1.5*sin(Math.PI*i/6),1.5*cos(Math.PI*i/6)])].filter(p=>ok(...p))
// The static visibility graph is identical for every route. Compute its
// edges lazily once. A touch changes only the origin and the destination.
const edges=new Map()
function openEdge(i,j,a,b){
 if(i<2||j<2)return visible(a,b)
 const n=max(i,j)*1024+min(i,j)
 if(!edges.has(n))edges.set(n,visible(a,b))
 return edges.get(n)
}
export function route(a,b){
 if(!ok(...b)||!ok(...a))return []
 if(visible(a,b))return [b]
 const nodes=[a,b,...corners],dist=nodes.map(()=>Infinity),link=[],open=new Set(nodes.keys())
 dist[0]=0
 while(open.size){
  let pick
  for(const i of open)if(pick===undefined||dist[i]<dist[pick])pick=i
  if(!isFinite(dist[pick]))return []
  if(pick===1)break
  const u=nodes[pick];open.delete(pick)
  for(const j of open){
   const v=nodes[j],n=dist[pick]+hypot(u[0]-v[0],u[1]-v[1])
   if(n<dist[j]&&openEdge(pick,j,u,v)){dist[j]=n;link[j]=pick}
  }
 }
 const result=[]
 for(let j=1;j!==0;j=link[j])result.unshift(nodes[j])
 return result
}
// Approach the narrower parts of the road progressively. A child holding
// the pad straight forward can pass the display, the bridge and the two
// entrances. A sideways step always remains a true sideways step.
function passage(z){
 const gate=1.091+.582*max(-15.34-z,z+8.49,0)
 const port=2.003+.558*max(-8.938-z,z+4.05,0)
 const bridge=2.106+.634*max(2.94-z,z-9.2,0)
 const ward=2.745+.607*max(0,-29.806-z)
 const cap=min(edge(z),z< -15?ward:4.17,gate,port,bridge)
 const left=max(-cap,-1.625-.684*max(0,abs(z-.62)-.199),-2.104-.68*max(0,abs(z-12.74)-.212))
 const right=min(cap,.836+.739*max(5.88-z,z-6.42,0),2.128+.664*max(0,abs(z-18.08)-.173))
 return [left,right]
}

export function stepOnRoad(x,z,dx,dz,manual=true){
 const d=hypot(dx,dz)
 if(d<1e-9)return [x,z]
 const forward=manual&&abs(dz)>abs(dx)*1.485
 let u=dx,v=dz
 if(forward){
  const [a,b]=passage(z+dz)
  // Reproject the intended step onto the nearest open strip, conserving
  // speed. The extra bound also handles starting at a wall after a tap.
  const wanted=bound(x+dx,a,b)-x
  u=bound(wanted,-d*.773,d*.773)
  v=Math.sign(dz)*min(abs(dz),sqrt(max(0,d*d-u*u)))
 }
 const nx=x+u,nz=z+v
 if(visible([x,z],[nx,nz]))return [nx,nz]
 for(const [a,b,r] of limits){
  let cx=x-a,cz=z-b
  const m=hypot(cx,cz)
  if(m>d+r+.001)continue
  cx/=m;cz/=m
  const pressure=-(cx*u+cz*v)
  if(pressure<=0||m-pressure>r+.001)continue
  // Rounded corners slide along the tangent. At a head-on approach
  // continue around the more open side instead of stopping at the pole.
  let slide=u*cz-v*cx
  if(forward){
   let s=Math.sign(slide)||1
   if(a-r< -edge(b)+.02)s=Math.sign(cz)
   if(a+r>edge(b)-.02)s=-Math.sign(cz)
   slide=s*max(abs(slide),.603*d)
  }
  const dx2=cz*slide,dz2=-cx*slide
  if(visible([x,z],[x+dx2,z+dz2]))return [x+dx2,z+dz2]
 }
 // Reaching a parapet leaves motion along it intact.
 if(visible([x,z],[nx,z])&&abs(u)>1e-9)return [nx,z]
 if(visible([x,z],[x,nz]))return [x,nz]
 return [x,z]
}
