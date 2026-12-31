// A small grid lives in block space. Its RGB channels are amounts of
// three inks, A is pressure. Only transferred ink goes in the notebook.
// No input paths, timestamps, picture uploads or text.
import {subjects} from './woodcuts.js'
export const grid=80,swath=grid*grid
export const paints=[
 {name:'먹빛',warm:'먹',color:0x241829,rgb:[36,24,41]},
 {name:'쪽빛',warm:'쪽빛 물감',color:0x185174,rgb:[24,81,116]},
 {name:'다홍',warm:'다홍 물감',color:0xc93625,rgb:[201,54,37]}
]
const {max,min,sqrt,floor,ceil,round}=Math
const key='0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz-_'
const nibble=c=>round(c/17)
const value=(data,i)=>nibble(data[i]*data[i+3]/255)<<8|
 nibble(data[i+1]*data[i+3]/255)<<4|nibble(data[i+2]*data[i+3]/255)
export function weave(data){
 let ret=''
 for(let i=0;i<data.length;i+=4){
  const v=value(data,i)
  ret+=key[v>>6]+key[v&63]
 }
 return ret
}
export function proofOf(o){
 if(!subjects.includes(o?.kind)||typeof o.press!=='string'||o.press.length!==swath*2)return null
 if(/[^\w-]/.test(o.press)||!/[1-9a-zA-Z_-]/.test(o.press))return null
 return {kind:o.kind,press:o.press}
}
export function unweave(o){
 const result=new Uint8Array(swath*4)
 if(!proofOf(o))return result
 for(let i=0;i<swath;i++){
  const x=key.indexOf(o.press[2*i])*64+key.indexOf(o.press[2*i+1])
  const a=x>>8,b=x>>4&15,c=x&15
  const factor=255/max(a+b+c,15)
  result[i*4]=round(a*factor)
  result[i*4+1]=round(b*factor)
  result[i*4+2]=round(c*factor)
  result[i*4+3]=255
 }
 return result
}
function weight(a,b,x){
 x=min(1,max(0,(x-a)/(b-a)))
 return x*x*(3-2*x)
}
export function padFor(coverage){
 const data=new Uint8Array(swath*4)
 let all=0
 for(let cell of coverage)all+=cell
 function reset(){data.fill(0)}
 function lift(){
  for(let i=3;i<data.length;i+=4)data[i]=0
 }
 function dab(u,v,k,rad,fill=false){
  const x=u*grid-.5,y=v*grid-.5,r=grid*rad
  const right=min(ceil(x+r),grid-1),bottom=min(ceil(y+r),grid-1)
  const top=max(0,floor(y-r)),left=max(0,floor(x-r))
  let gain=0
  for(let j=top;j<=bottom;j++)for(let i=left;i<=right;i++){
   const q=(i-x)/r,w=(j-y)/r,rr=q*q+w*w
   if(rr>=1)continue
   const pos=j*grid+i,off=pos*4
   const m=weight(1,k===3?.596:.717,sqrt(rr))
   if(k===3){
    const a=data[off+3]
    const b=round(a+(255-a)*m)
    data[off+3]=b
    gain+=coverage[pos]*(b-a)
   }else if(fill){
    const empty=max(0,255-data[off]-data[off+1]-data[off+2])
    const step=round(empty*m)
    data[off+k]+=step
    gain+=coverage[pos]*step
   }else{
    for(let c=0;c<3;c++){
     const a=data[off+c],d=round(a+(255*Number(c===k)-a)*m)
     data[off+c]=d;gain+=coverage[pos]*(d-a)
    }
   }
  }
  return gain
 }
 function amount(){
  let ink=0,print=0,contact=0
  for(let j=0;j<swath;j++){
   const i=4*j,p=min(255,data[i]+data[i+1]+data[i+2]),q=data[i+3]
   ink+=coverage[j]*p;contact+=coverage[j]*q
   print+=coverage[j]*p*q/255
  }
  const basis=1/(max(1,all)*255)
  return {dyed:ink*basis,passed:print*basis,rubbed:contact*basis}
 }
 function stroke(a,b,k,r,fill=false){
  const dx=b.x-a.x,dy=b.y-a.y
  const count=max(1,ceil(sqrt(dx*dx+dy*dy)/(.237*r)))
  let gain=0
  for(let i=1;i<=count;i++)gain+=dab(a.x+dx*i/count,a.y+dy*i/count,k,r,fill)
  return gain
 }
 function proof(kind){
  return amount().passed>.001?proofOf({kind,press:weave(data)}):null
 }
 return {data,coverage,amount,dab,stroke,proof,reset,lift}
}
