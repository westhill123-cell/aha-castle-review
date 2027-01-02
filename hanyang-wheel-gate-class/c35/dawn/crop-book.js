// Personal tokens show only varieties that the visitor actually gathered.
import {scalesInk,recallWeights} from './souvenir.js'
import {butterflyInk} from './spots.js'
import {cutout} from './leaf-print.js'
export const located={mu:'pickMu',eggplant:'pickEgg',baechu:'pickCabbage',cucumber:'pickCucumber'}
export const inside={mu:'insideMu',eggplant:'insideEgg',baechu:'insideCabbage',cucumber:'insideCucumber'}
export const nuggets={
 mu:['초록 껍질 아래 하얀 속살이 보여요.','무는 잎에서 만든 양분을 굵은 부분에 모아 둬요.'],
 eggplant:['가지 속에 작은 씨가 모여 있어요.','가지는 꽃이 피었던 자리에 생긴 열매예요.'],
 baechu:['겉잎은 초록색, 속잎은 노란색이에요.','바깥 잎에 싸인 속잎은 햇빛을 적게 받아요.'],
 cucumber:['길쭉한 씨가 오이 속에 줄지어 있어요.','꽃이 피었던 자리에서 오이가 자라요. 오이도 열매예요.']
}
export const cropFacts={
 mu:['땅속에서 자란 무','땅속에 잔뿌리가 숨어 있었어요. 무는 뿌리도 먹고 잎도 먹어요.'],
 eggplant:['보라색 가지','가지는 꽃이 핀 자리에 맺힌 열매예요. 보라색 꽃과 매끈한 열매를 번갈아 봐요.'],
 baechu:['잎에 싸인 배추','안쪽 잎을 바깥쪽 잎이 감싸고 있어요. 배추 한 포기는 여러 장의 잎이 모여 자라요.'],
 cucumber:['덩굴에 매달린 오이','노란 꽃 옆에 길쭉한 오이가 매달렸어요. 줄기를 따라가면 덩굴손이 기둥을 감고 있어요.']
}
export function collected(r){return Object.keys(located).filter(k=>r[located[k]])}
export function gardenStories(r){
 const stories=collected(r)
 if(r.butterfly)stories.push('butterfly')
 if(r.weighed)stories.push('scales')
 return stories
}
export function farmBook(r){
 if(r.crop==='scales')return recallWeights(r)
 if(r.crop==='butterfly')return ['배추흰나비의 한살이','작은 알에서 애벌레가 나와 배추 잎을 먹어요. 다 자라면 번데기가 되고, 그 안에서 나비로 변해요.','나비 다시 보기']
 const kind=r.crop||collected(r)[0]
 const [title,text]=cropFacts[kind]||['가게 뒤 작은 밭','무와 배추가 흙에서 자라요.']
 const detail=r[inside[kind]]?nuggets[kind].join(' '):text
 return [title,detail,'텃밭으로']
}
export function fromBed(c,record,name){
 if(name==='scales')return scalesInk(c,record)
 if(name==='butterfly')return butterflyInk(c)
 const picked=collected(record)
 const show=picked.includes(name)?name:picked[0]
 function icon(x,y,s,k){
  c.save();c.translate(x,y);c.scale(s,s);c.translate(-64,-64)
  cutout(c,k,false)
  c.restore()
 }
 c.save()
 c.fillStyle='rgba(255,243,200,.95)'
 c.beginPath();c.ellipse(0,2,70,72,0,0,2*Math.PI);c.fill()
 c.strokeStyle='#c68541';c.lineWidth=3;c.stroke()
 c.lineWidth=1.5;c.strokeStyle='#fff4b2';c.setLineDash([3,3]);c.stroke();c.setLineDash([])
 icon(0,-2,1.04,show)
 const others=picked.filter(k=>k!==show)
 others.forEach((k,i)=>{
  const x=i===1?111:-111,y=i===2?37:i===1?21:-9
  c.fillStyle='#fff3d0';c.beginPath();c.arc(x,y,24,0,2*Math.PI);c.fill()
  icon(x,y,.336,k)
 })
 c.restore()
}
