// Interior profile of the flared serving cup. Units belong to this prop.
// When tilted around local -Z, h = y*cos(angle)-x*sin(angle) is world height.
const {acos,cos,sin,sqrt,max,min,PI}=Math
const wall=[[.206,.326],[.25,.43],[.362,.552],[.581,.683],[.815,.795],[1.052,.892],[1.126,.94],[1.138,.969]]
export const floorY=wall[0][0],rimY=wall.at(-1)[0],lipR=wall.at(-1)[1]
export const fillY=f=>.211+.847*min(1,max(0,f))
export function radius(y){
 let [a,b]=wall[0]
 if(y<=a)return b
 for(let i=1;i<wall.length;i++){
  const [c,d]=wall[i]
  if(y<=c)return b+(d-b)*(y-a)/(c-a)
  a=c;b=d
 }
 return lipR
}
const slices=64,dy=(rimY-floorY)/slices
const widths=Array.from({length:slices},(_,i)=>{
 const y=floorY+dy*(i+.5),r=radius(y)
 return [y,r,r*r]
})
// Integrate the upright profile as a stack of conical frusta.
export function upright(f){
 if(f<=0)return 0
 const upto=fillY(f)
 let v=0
 for(let i=1;i<wall.length;i++){
  const [y,r]=wall[i-1],z=min(wall[i][0],upto),s=radius(z)
  if(z<=y)break
  v+=PI*(z-y)*(r*r+r*s+s*s)/3
 }
 return v
}
// Circular segment on the low side of each tilted slice.
export function under(c,s,h){
 let v=0
 for(const [y,r,r2] of widths){
  const x=(y*c-h)/max(.00001,s)
  if(x<=-r)v+=PI*r2
  else if(x<r)v+=r2*acos(x/r)-x*sqrt(max(0,r2-x*x))
 }
 return v*dy
}
export function angleFor(f){
 let a=0,b=1.44
 const volume=upright(f)
 for(let j=0;j<16;j++){
  const m=(a+b)/2,c=cos(m),s=sin(m),h=rimY*c-lipR*s
  if(under(c,s,h)>volume)a=m
  else b=m
 }
 return (a+b)*.5
}
export function aboveBase(f,angle,pouring){
 const s=sin(angle),c=cos(angle)
 let low=-1,top=rimY*c-lipR*s
 if(pouring)return top
 if(angle<.024)return fillY(f)
 const v=upright(f)
 for(let j=0;j<16;j++){
  const h=(low+top)*.5
  if(under(c,s,h)<v)low=h
  else top=h
 }
 return (low+top)*.5
}
export function chord(f,angle,pouring,write,n=56){
 const h=aboveBase(f,angle,pouring),s=sin(angle),c=cos(angle)
 // Parameter u lies in the plane of the water. The second coordinate
 // runs across that plane, between the two sides of the turned pot.
 const depth=u=>{
  const x=c*u-s*h,y=s*u+c*h
  if(y<floorY-.000001||y>rimY+.000001)return -1
  const r=radius(y);return r*r-x*x
 }
 let left=2,right=-2
 for(let j=0;j<=88;j++){
  const u=-1+j*2.67/88
  if(depth(u)>=0){left=min(left,u);right=max(right,u)}
 }
 if(left>right)return false
 function edge(near,d){
  let far=near+d*.034
  for(let i=0;i<12;i++){
   const m=(near+far)*.5
   if(depth(m)<0)far=m;else near=m
  }
  return near
 }
 left=edge(left,-1);right=edge(right,1)
 for(let i=0;i<=n;i++){
  const u=left+(right-left)*i/n
  write(i,c*u-s*h,s*u+c*h,sqrt(max(0,depth(u))))
 }
 return true
}