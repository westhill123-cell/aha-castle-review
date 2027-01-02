import {sampleOf} from './even.js'
import {cutout} from './leaf-print.js'
import {grams} from './arms.js'
export function recallWeights(r){
 const pair=sampleOf(r.scaleProof)
 if(!pair)return ['저울이 움직여요','채소를 양쪽에 올려 봤어요. 무거운 쪽 접시가 아래로 내려갔어요.','저울로 가기']
 const [a,b]=pair
 const count=a.length!==b.length?'담은 개수는 다른데 무게는 같아요!':'두 접시가 나란히 멈췄어요.'
 return ['내가 맞춘 저울',count+' 양쪽에 각각 '+grams(a).toLocaleString('ko-KR')+'그램씩 올렸어요.','다시 올려 보기']
}
export function scalesInk(c,record){
 const pair=sampleOf(record.scaleProof)
 c.save()
 c.lineCap='round';c.lineJoin='round'
 function path(d,f,s,w=3){
  const p=new Path2D(d)
  if(f){c.fillStyle=f;c.fill(p)}
  if(s){c.lineWidth=w;c.strokeStyle=s;c.stroke(p)}
 }
 path('M-14 61L-7 -37L7 -37L15 61Z','#32674f','#562d18',3)
 path('M-33 66L-29 56L30 56L34 66Z','#de7b36','#77401f')
 path('M-18 -4L-27 -62Q0 -84 27 -62L16 -8Z','#ffdf85','#8f4f20')
 path('M0 -21V-62',null,'#c24327',6)
 path('M-98 -38H98',null,'#633725',14)
 path('M-102 -37H102',null,'#ffa941',5)
 for(let i=0;i<2;i++){
  const x=i?91:-91,dye=i?'#bf4121':'#246689'
  c.save();c.translate(x,8)
  path('M-50 21Q-53 -39 0 -44Q54 -37 50 21',null,'#8e4b27',3.8)
  c.fillStyle='#fff4c1';c.beginPath();c.arc(0,-46,6,0,2*Math.PI);c.fill()
  if(pair){
   const items=pair[i]
   const size=items.length===1?.446:items.length===2?.342:.271
   for(let j=0;j<items.length;j++){
    c.save()
    c.translate((j-(items.length-1)*.5)*37,-6+(items.length===3?9:items.length===2?2:0))
    c.scale(size,size);c.translate(-64,-64);cutout(c,items[j],false)
    c.restore()
   }
  }
  path('M-54 20Q-38 59 36 41Q48 36 55 20Z',dye,'#6a3a24')
  path('M-51 22H52',null,'#ffc353',5)
  c.restore()
 }
 c.beginPath();c.arc(0,-38,16,0,Math.PI*2);c.fillStyle='#ffbc26';c.fill()
 c.strokeStyle='#85441e';c.lineWidth=2.8;c.stroke()
 if(pair){
  path('M-10 -40Q-7 -45 -4 -40 M4 -40 Q7 -45 10 -40 M-5 -35Q0 -25 5 -35',null,'#57331f',2.4)
 }
 c.restore()
}
