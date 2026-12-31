// A pocket-size reconstruction of one equal pairing the child made.
// Only the order of crops (two lists of 1 to 3 letters) can be stored.
import {grams,capacity} from './arms.js'
const short={eggplant:'e',mu:'m',baechu:'b',cucumber:'c'}
const full=Object.fromEntries(Object.entries(short).map(([k,v])=>[v,k]))
export function sampleOf(s){
 if(typeof s!=='string'||!/^[embc]{1,3}:[embc]{1,3}$/.test(s))return null
 const [a,b]=s.split(':').map(group=>Array.from(group,k=>full[k]))
 if(a.length>capacity||b.length>capacity||grams(a)!==grams(b))return null
 return [a,b]
}
export function sampleCode(left,right){
 const s=[left,right].map(ids=>ids.map(key=>short[key]).join('')).join(':')
 return sampleOf(s)?s:null
}
