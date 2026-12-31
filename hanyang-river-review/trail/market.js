// Observe only a change of shop. No scene, animation, input or save hooks.
const stops=new Map([
 ['cloth',['보자기에 떡 선물 담기','bites/#gift']],
 ['jar',['떡집에서 손님상 차리기','bites/']],
 ['kites',['내 연을 만들어 날리기','kite/']],
 ['sun',['해시계 단서 찾기','find/#sun']],
 ['woodcut',['그림전 단서 찾기','find/#woodcut']],
 ['chime',['팔각정 단서 찾기','find/#chime']]
])
const link=document.getElementById('nearTrail')
function next(){
 // The header may switch from a place to a kite name. Keep the last activity on exit.
 const key=document.body.dataset.mode
 if(key==='street')return
 const dest=stops.get(key)
 link.hidden=!dest
 const where=document.getElementById('where')
 if(dest)where.dataset.next=dest[1].startsWith('find/')?'단서 찾기':dest[1].startsWith('kite/')?'내 연':'떡집'
 else delete where.dataset.next
 if(dest){ link.textContent=dest[0]+' ›'; link.href=dest[1] }
}
new MutationObserver(next).observe(document.body,{attributes:true,attributeFilter:['data-mode']})
next()
