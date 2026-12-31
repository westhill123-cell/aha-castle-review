import {clean,sid} from './clay.js'
// Independent, append-only works. Choosing one updates the display pointer alone.
export const selected='han.wheel.market.v1.onStand'
const prefix='han.wheel.market.v1.pot.'
function get(id){
 if(!id||!/^[a-z0-9]{5,48}$/.test(id))return null
 try{
  const rec=JSON.parse(localStorage.getItem(prefix+id))
  if(rec?.v!==1||rec.kind!=='pottery'||rec.id!==id||!Number.isFinite(rec.recipe?.angle)||!Number.isSafeInteger(rec.no))return null
  const piece=clean(rec.recipe.piece)
  if(piece)return {...rec,angle:rec.recipe.angle,piece}
 }catch{}
 return null
}
export function current(){try{return get(localStorage.getItem(selected))}catch{return null}}
export function list(){
 const items=[]
 try{
  for(let i=0;i<localStorage.length;i++){
   const key=localStorage.key(i)
   if(!key?.startsWith(prefix))continue
   const pot=get(key.slice(prefix.length));if(pot)items.push(pot)
  }
 }catch{return []}
 return items.sort((a,b)=>a.no-b.no||a.savedAt-b.savedAt)
}
export function store(piece,angle,from){
 const raw=clean(piece)
 if(!raw||!Number.isFinite(angle))return
 try{
  const id=sid(),key=prefix+id
  if(localStorage.getItem(key)!==null)return
  const no=(list().at(-1)?.no||0)+1
  const work={v:1,kind:'pottery',id,no,savedAt:Date.now(),recipe:{piece:raw,angle,from:from||null}}
  const data=JSON.stringify(work)
  localStorage.setItem(key,data)
  if(localStorage.getItem(key)===data)return get(id)
 }catch{}
}
export function hang(id){
 try{
  if(!get(id))return false
  const name=localStorage.getItem(selected)
  if(name&&!get(name))return false
  localStorage.setItem(selected,id)
  return localStorage.getItem(selected)===id
 }catch{return false}
}
