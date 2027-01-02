// The carrier's note. Only fixed choices from the game may enter this record.
// Save a committed gesture, never a pointer position, device id or real name.
import {newSight,readSights} from './journalPath.js'
import {patternOf} from '../journal.js'
import {loadedScoops} from '../hands/amount.js'
import {pieceOf} from '../wheel.js'

export const slot='han.banquet.1434.v1'
export const medal='han.banquet.served.v1'
const flowers='aha.yukjo.flowers.ox1', market='aha-stroll-four-v1'
const obj=a=>!!a&&typeof a==='object'&&!Array.isArray(a)
const within=(v,a,b)=>Number.isInteger(v)&&v>=a&&v<=b
const list=(a,size,l,h)=>Array.isArray(a)&&a.length===size&&a.every(x=>within(x,l,h))
const pair=a=>list(a,2,0,1)&&a[0]!==a[1]
const parse=s=>{try{return s&&s.length<28000?JSON.parse(s):null}catch{return null}}
export const weights=Object.freeze([3,2,1])
import {readTime} from './timeBook.js'
export const phases=Object.freeze(['bridge','court','load','open','cut','plate','orders','pour','offer','thanks','return','home'])
// Sides are from a visitor's view, facing north. Each pair of sockets lies on
// a single arm of the balance. The mass symbols belong to this teaching model.
export function balance(load){
 return load.reduce((total,k,i)=>total+(k<0?0:(k%2?1:-1)*weights[i]),0)
}
export function loaded(a){
 return a.every(k=>k>=0)&&new Set(a).size===3&&balance(a)===0
}
export const glass=[.36,.74]
export const enough=(amount,goal)=>Math.abs(amount-goal)<=.075
export function readyToServe(s){return pair(s.rows)&&s.cut===7}
export function packageFrom(v,yard){
 const cart=obj(v)&&v.finished===true&&v.stage===2&&v.state==='won'&&v.parts===2&&pair(v.cargo)&&pair(v.flags)
 const scoops=cart?loadedScoops(v):0
 return {
  cart,...(scoops?{scoops}:{}),
  imprint:cart&&[1,2].includes(v.made)?v.made:0,
  front:cart?v.cargo[0]:0,
  pole:cart?v.flags[0]:0,
  cloth:patternOf(yard?.pattern),
  bowl:pieceOf(yard?.pot)||null
 }
}
function cleanGoods(g){
 if(!obj(g)||typeof g.cart!=='boolean'||!within(g.imprint,0,2)||!within(g.front,0,1)||!within(g.pole,0,1))return
 if(!g.cart&&(g.imprint||g.front||g.pole))return
 const cloth=patternOf(g.cloth),bowl=pieceOf(g.bowl)||null
 if((g.cloth&&!cloth)||(g.bowl&&!bowl))return
 const measured=g.cart&&within(g.scoops,2,5)
 return {cart:g.cart,...(measured?{scoops:g.scoops}:{}),imprint:g.imprint,front:g.front,pole:g.pole,cloth,bowl}
}
export function sourceLabel(g){
 if(!g.cart)return '떡전에서 맡긴 세 빛깔 떡'
 if(g.scoops)return '쌀 '+g.scoops+'바가지로 '+(!g.imprint?'장인이 빚은 떡':'내가 찍은 '+(g.imprint===1?'꽃떡':'수레바퀴 떡'))
 if(!g.imprint)return '두리와 나른 쌀로 장인이 빚은 떡'
 return '두리와 나른 쌀로 내가 찍은 '+(g.imprint===1?'꽃떡':'수레바퀴 떡')
}
export function fresh(goods,{level=0,team=1}={}){
 // Retain the two sack tags in their chosen order on the reply.
 return {version:1,goods,level,team,...newSight(),phase:'bridge',here:false,
  order:goods.front?[1,0]:[0,1],people:0,load:[-1,-1,-1],cut:0,rows:[-1,-1],orders:0,drain:0,drinks:[0,0],offered:0}
}
export function checked(s){
 if(!obj(s)||s.version!==1||!phases.includes(s.phase)||typeof s.here!=='boolean')return
 const goods=cleanGoods(s.goods)
 if(!goods||!within(s.level,0,1)||!within(s.team,1,4)||!pair(s.order)||s.order[0]!==goods.front)return
 const i=phases.indexOf(s.phase)
 if(!within(s.people,0,3)||(i>1&&s.people!==3)||(i<1&&s.people))return
 if(!list(s.load,3,-1,3)||!within(s.cut,0,7)||!list(s.rows,2,-1,1)||!list(s.drinks,2,0,100)||!within(s.offered,0,3))return
 const aboard=s.load.filter(k=>k>=0)
 if(new Set(aboard).size!==aboard.length||(i<2&&aboard.length)||(i>2&&!loaded(s.load)))return
 if((i<4&&s.cut)||(i>4&&s.cut!==7)||(i<5&&s.rows.some(x=>x>=0)))return
 if(s.rows[0]>=0&&s.rows[0]===s.rows[1]||i>5&&!pair(s.rows))return
 // Before the request cards were introduced, a saved pouring or later
 // phase implied both requests were known. Do not replay a finished step.
 const orders=s.orders===undefined?(i>6?3:0):s.orders
 if(!within(orders,0,3)||i<6&&orders||i>6&&orders!==3)return
 if(i<7&&s.drinks.some(x=>x!==0)||i>=6&&!readyToServe(s))return
 if(i<8&&s.offered||i>8&&s.offered!==3)return
 const drain=s.drain===undefined?0:s.drain
 if(!within(drain,0,100)||i<7&&drain)return
 const sights=readSights(s)
 if(!sights)return
 const out={...fresh(goods,s),...sights,orders,drain}
 // The extra experiment is optional. A malformed or older supplement
 // cannot take the shared meal or the award away from either guest.
 const hours=i>=9&&readTime(s.hours)
 if(hours){
  out.hours=hours
  if(['meal','bench','office','gate'].includes(s.timeFrom))out.timeFrom=s.timeFrom
 }
 for(const key of ['phase','here','people','load','cut','rows','drinks','offered'])out[key]=Array.isArray(s[key])?s[key].slice():s[key]
 // Old request/pour pages now resume with two plated desserts. Keep every pour.
 if(i===6||i===7){out.phase='offer';out.orders=3}
 return out
}
export function makeLedger(host,delivery){
 let status='ok',previous=null,oldPrize=false,invalid=false
 function read(key){
  try{return host.localStorage.getItem(key)}
  catch{status='volatile';return null}
 }
 function put(key,content){
  try{host.localStorage.setItem(key,content);return true}
  catch{status='volatile';return false}
 }
 const produce=()=>{
  const trail=delivery||parse(read(flowers))
  const atGate=!!delivery||!trail?.voyage||trail.voyage.given===true
  return packageFrom(atGate?trail:null,parse(read(market)))
 }
 previous=read(slot)
 const prior=checked(parse(previous))
 oldPrize=read(medal)==='two-guests'
 invalid=!!previous&&!prior
 let record=prior||fresh(produce())
 function write(value){
  const s=checked(value)
  if(!s)throw Error('잔칫상 진행 순서를 확인하세요.')
  if(status==='conflict')return false
  if(status==='ok'&&read(slot)!==previous&&status==='ok'){
   status='conflict';return false
  }
  const raw=JSON.stringify(s)
  if(status==='ok'&&(previous!==raw)&&put(slot,raw))previous=raw
  record=s;invalid=false;return true
 }
 function patch(values){
  const s={...record,...values}
  // Compatibility with the earlier compact pair of east/west actions.
  if(values.people!==undefined&&values.errand===undefined)delete s.errand
  return write(s)
 }
 function win(){
  if(!['thanks','return','home'].includes(record.phase)||oldPrize||status==='conflict')return false
  const repeat=read(medal)==='two-guests'
  if(!repeat&&status==='ok')put(medal,'two-guests')
  oldPrize=true;return !repeat
 }
 function resume(){return prior&&prior.phase!=='home'}
 function redo(){return write(fresh(produce(),record))}
 function changed(){
  if(status==='ok'&&read(slot)!==previous&&status==='ok')status='conflict'
  return status==='conflict'
 }
 return {get data(){return record},get status(){return status},get invalid(){return invalid},
  get awarded(){return oldPrize},get previousGoods(){return prior?.goods},produce,patch,win,resume,redo,changed}
}
