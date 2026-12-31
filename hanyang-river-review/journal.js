// Local drawings and transfers. No personal fields or network storage.
import {tagOf} from './dawn/kite-book.js'
import {proofOf} from './dawn/traces.js'
import {sampleOf} from './dawn/even.js'
import {pieceOf} from './wheel.js'
import {acquaintances} from './neighbors.js'
export const galleryLimit=24
const key='aha-stroll-four-v1',draftKey='aha-stroll-pencil-v2'
const totals=['feedings','launches']
const known=['fishReturn','duckChorus','chickTrail','windTrial','foldPair','foldFour','sailMade','sharedGift','dried','tiger','tigerMoved','sunTrack','sunBowl','sunCompare','sunLane','salgu','sunDay','vermilion','turquoise','pickMu','pickEgg','pickCabbage','pickCucumber','rinseMu','rinseCabbage','rinseEgg','rinseCucumber','insideMu','insideEgg','insideCabbage','insideCucumber','butterfly','nectar','weighed','kShield','kRay','kArt','frameKite','windLook','windPause','heardBell','leafTrial','sailTrial'] // ext: leafTrial 다른 잎으로 다시 띄움, sailTrial 같은 잎에 다른 돛
const topics=[
 ['cloth','pattern','foldPair','foldFour'],
 ['jar','pot'],['gam','dried','tiger','tigerMoved'],
 ['river','fishReturn','duckChorus','windTrial','launches','sailMade','leafTrial','sailTrial'], // ext
 ['yard','feedings','chickTrail'],
 ['sun','sunCompare','sunTrack','sunLane','sunBowl','sunDay'],
 ['tale','sharedGift'],['people','met','meet'],['salgu','salgu'],['gate','vermilion','turquoise'],
 ['garden','pickMu','pickEgg','pickCabbage','pickCucumber','butterfly','weighed'],['woodcut','pressProof'],
 ['kites','kiteTag'],['chime','heardBell']
]
// This list records only an order of places. No time, real names, or raw text.
export function chapters(record){
 const existing=topics.filter(([name,...fields])=>fields.some(f=>record[f])).map(t=>t[0])
 const prior=Array.isArray(record.pages)?record.pages.slice(0,topics.length).filter(k=>existing.includes(k)):[]
 return [...new Set([...prior,...existing])]
}
export const leafCount=4 // ext: 잎 종류 수(leafkinds.js의 leafKinds 길이와 같게)
const acceptable=(n,max)=>Number.isInteger(n)&&n>=0&&n<max
const dotXY=v=>Number.isInteger(v)&&v>=73&&v<=439
export function patternOf(p,allowBlank=false){
 if(!p||!acceptable(p.ground,4)||!Array.isArray(p.marks)||p.marks.length>80)return null
 if(!p.marks.length&&!allowBlank)return null
 const marks=[]
 for(const v of p.marks){
  if(!Array.isArray(v)||v.length!==5)return null
  const [x,y,s,d,k]=v
  if(!dotXY(x)||!dotXY(y)||!acceptable(s,5)||!acceptable(d,6)||(typeof k!=='boolean'&&k!==4))return null
  marks.push([x,y,s,d,k])
 }
 return {ground:p.ground,marks}
}
function collect(data){
 const keys=new Set(),works=[]
 for(const w of data){
  const p=patternOf(w)
  if(!p)continue
  const k=JSON.stringify(p)
  if(!keys.has(k)){keys.add(k);works.push(p)}
  if(works.length===galleryLimit)break
 }
 return works
}
export function clean(source){
 const a=source&&typeof source==='object'?source:{}
 const record={feedings:0,launches:0}
 for(const k of totals)if(acceptable(a[k],1e7))record[k]=a[k]
 for(const k of known)if(a[k]===1)record[k]=1
 const tag=tagOf(a.kiteTag)
 if(tag)record.kiteTag=tag
 const proof=proofOf(a.pressProof)
 if(proof)record.pressProof=proof
 if(a.weighed===1&&sampleOf(a.scaleProof))record.scaleProof=a.scaleProof
 const works=collect([a.pattern,...(Array.isArray(a.works)?a.works.slice(0,galleryLimit):[])])
 if(works.length){record.pattern=works[0];record.works=works}
 const pot=pieceOf(a.pot)
 if(pot)record.pot=pot
 const sail=patternOf(a.sail)
 if(sail&&record.sailMade)record.sail=sail
 if(acceptable(a.leaf,leafCount)&&record.launches)record.leaf=a.leaf
 const friends=acquaintances(a.met)
 if(friends.length)record.met=friends
 if(Array.isArray(a.pages))record.pages=chapters({...record,pages:a.pages})
 return record
}
export function createJournal(host){
 let local=true,draft
 function load(){
  try{
   const raw=host.localStorage.getItem(key)
   if(!raw)return clean()
   try{return clean(JSON.parse(raw))}catch{return clean()}
  }catch{local=false;return clean()}
 }
 const record=load()
 try{draft=patternOf(JSON.parse(host.sessionStorage.getItem(draftKey)),true)}catch{}
 function pencil(work){
  draft=patternOf(work,true)
  try{
   if(draft)host.sessionStorage.setItem(draftKey,JSON.stringify(draft))
   else host.sessionStorage.removeItem(draftKey)
  }catch{}
 }
 function save(item){
  // Preserve books made by another open tab. A note must never change a different tab's displayed sail.
  const latest=local?load():clean()
  const active=patternOf(item.pattern),pot=pieceOf(item.pot)
  if(pot)record.pot=pot
  const friends=acquaintances([...(record.met||[]),...(latest.met||[]),item.meet])
  if(friends.length)record.met=friends
  const pieces=collect([active,latest.pattern,...(latest.works||[]),record.pattern,...(record.works||[])])
  if(pieces.length)record.works=pieces
  if(active)record.pattern=active
  if(item.launches===1){
   if(item.sailMade===1&&record.pattern)record.sail=patternOf(record.pattern)
   if(acceptable(item.leaf,leafCount))record.leaf=item.leaf
  }else{
   if(latest.sail&&!record.sail)record.sail=latest.sail
   if(acceptable(latest.leaf,leafCount)&&!acceptable(record.leaf,leafCount))record.leaf=latest.leaf
  }
  for(const name of totals){
   record[name]=Math.min(9999999,Math.max(record[name],latest[name])+(item[name]===1?1:0))
  }
  for(const name of known)if(item[name]===1||latest[name]===1)record[name]=1
  const kite=tagOf(item.kiteTag)
  if(kite)record.kiteTag=kite
  else if(!record.kiteTag&&latest.kiteTag)record.kiteTag=latest.kiteTag
  const press=proofOf(item.pressProof)
  if(press)record.pressProof=press
  else if(latest.pressProof&&!record.pressProof)record.pressProof=latest.pressProof
  if(item.weighed===1&&sampleOf(item.scaleProof))record.scaleProof=item.scaleProof
  else if(latest.scaleProof)record.scaleProof=latest.scaleProof
  const first=topics.find(([name,...fields])=>fields.some(f=>item[f]))?.[0]
  const pages=[first,...(latest.pages||[]),...(record.pages||[])].filter(Boolean)
  record.pages=chapters({...record,pages})
  if(local){
   const merged={...record,pattern:pieces[0],pot:pot||latest.pot||record.pot,pages}
   if(!press&&latest.pressProof)merged.pressProof=latest.pressProof
   if(!kite&&latest.kiteTag)merged.kiteTag=latest.kiteTag
   if(!item.launches){
    if(latest.sail)merged.sail=latest.sail
    if(acceptable(latest.leaf,leafCount))merged.leaf=latest.leaf
   }
   merged.pages=chapters(merged)
   try{host.localStorage.setItem(key,JSON.stringify(merged))}
   catch{local=false}
  }
  return local
 }
 return {record,pencil,save,get draft(){return patternOf(draft,true)},get local(){return local}}
}
