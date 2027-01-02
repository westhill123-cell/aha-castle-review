import {proofOf} from './traces.js'
import {cuts,miniature,titleOf} from './kite-paper.js'

export function tagOf(value){
 if(!cuts.includes(value?.key))return null
 const proof=value.key==='art'&&proofOf(value.proof)
 return proof?{key:value.key,proof}:{key:value.key}
}
export function wingStory(record){
 const {key,proof}=record.kiteTag
 const name=titleOf(key,proof)
 const words=record.windLook?'연과 함께 한양을 내려다봤어요. 지붕이 나뭇가지 사이로 보였지요.':
   record.windPause?'바람이 멎을 때 연이 내려오고 실이 느슨해졌어요. 바람을 바꿔서 다시 띄워 봐요.':
   record.kShield||record.kArt||record.kRay?'실을 감는 도구를 얼레라고 해요. 땅에서 보면 실이 감길 때 얼레가 도는 모습도 보여요.':
   '종이에 가느다란 대나무 살을 붙였어요. 연이 바람을 받아도 모양을 지킬 수 있게 도와줘요.'
 return [name,words,'연 가게로']
}
export function wingStamp(g,o){
 const c=document.createElement('canvas')
 c.width=c.height=286
 miniature(c,o.key,o.proof)
 g.save()
 g.translate(0,-6);g.rotate(-.169)
 g.lineCap='round'
 if(o.key==='ray'){
  g.beginPath()
  g.moveTo(0,58);g.bezierCurveTo(49,66,61,24,99,33)
  g.strokeStyle='#b43420';g.lineWidth=4;g.stroke()
 }
 g.strokeStyle='#884f2a';g.lineWidth=1.4
 g.beginPath();g.moveTo(-117,34);g.quadraticCurveTo(-82,52,0,-12);g.stroke()
 g.shadowColor='#8125116a';g.shadowBlur=4;g.shadowOffsetY=2
 g.drawImage(c,-74,-74,148,148)
 g.restore()
}
