// Digital reliefs. v in a texture rises from the bottom. Pressure rows
// instead run from the far edge to the near edge, just like a canvas.
import {impression,imprint} from './woodcuts.js'
import {grid,swath,unweave,paints} from './traces.js'
import {rng} from './atelier.js'
export function cutFace(kind,size=512){
 const canvas=document.createElement('canvas')
 canvas.width=canvas.height=size
 imprint(canvas,kind,false,true)
 return canvas
}
export function coverageOf(canvas){
 const small=document.createElement('canvas')
 small.width=small.height=grid
 const pen=small.getContext('2d')
 pen.imageSmoothingQuality='high'
 pen.drawImage(canvas,0,0,grid,grid)
 const px=pen.getImageData(0,0,grid,grid).data
 const rows=new Uint8Array(swath)
 for(let i=0;i<swath;i++)rows[i]=255-px[i*4]
 return rows
}
let last,print
export function proofSheet(o){
 if(last?.kind===o.kind&&last.press===o.press)return print
 const mask=unweave(o),small=document.createElement('canvas')
 small.width=small.height=grid
 const g=small.getContext('2d'),base=g.createImageData(grid,grid)
 // Mirror data once as the paper turns ink side up.
 for(let i=0;i<grid;i++)for(let j=0;j<grid;j++){
  const ptr=4*(j*grid+i),dest=4*(j*grid+grid-1-i)
  for(let k=0;k<3;k++)base.data[dest+k]=mask[ptr+k]
  base.data[dest+3]=255
 }
 g.putImageData(base,0,0)
 const size=512,c=document.createElement('canvas')
 c.width=c.height=size
 const p=c.getContext('2d',{willReadFrequently:true})
 p.drawImage(small,0,0,size,size)
 const raw=p.getImageData(0,0,size,size).data
 p.drawImage(impression(o.kind),0,0)
 const out=p.getImageData(0,0,size,size),d=out.data
 const r=rng(43),paper=[255,244,218]
 for(let j=0;j<size;j++){
  const striation=1+(r()-.5)*.017
  for(let i=0;i<size;i++){
   const m=(i+j*size)*4,edge=(255-d[m])/65025,noise=(r()-.5)*7.
   const a=edge*raw[m],b=edge*raw[m+1],f=edge*raw[m+2]
   for(let k=0;k<3;k++)d[m+k]=striation*(Math.max(0,1-a-b-f)*paper[k]
    +paints[0].rgb[k]*a+paints[1].rgb[k]*b+paints[2].rgb[k]*f)+noise
  }
 }
 p.putImageData(out,0,0)
 last={kind:o.kind,press:o.press};print=c
 return c
}
export function proofStamp(c,o){
 c.save()
 c.rotate(-.059);c.shadowColor='#60291f73';c.shadowBlur=5;c.shadowOffsetY=2
 c.drawImage(proofSheet(o),-74,-74,148,148)
 c.restore()
}
