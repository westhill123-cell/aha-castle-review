// 한양맵 공용 엽전 지갑. One purse for every activity on the map, so what a child earns by doing
// something well in one place can be spent in another. The pottery workshop is the first user;
// other activities join by calling earn() and spend() with their own source name (docs/08).
// Rules kept here, for every caller: amounts are whole coins set by fixed rules, never by chance;
// the balance never goes below zero (no debt, no fines); each reward can carry a once-key so the
// same deed is never paid twice; a short log says where each coin came from and went.
const KEY='han.map.purse.v1',LOG=60

function read(){
 try{
  const s=JSON.parse(localStorage.getItem(KEY))
  if(s?.v===1&&Number.isSafeInteger(s.coins)&&s.coins>=0)return {v:1,coins:s.coins,
   log:Array.isArray(s.log)?s.log.filter(e=>e&&typeof e.from==='string'&&Number.isSafeInteger(e.amt)).slice(-LOG):[],
   once:s.once&&typeof s.once==='object'?s.once:{},
   earned:s.earned&&typeof s.earned==='object'?s.earned:{},spent:s.spent&&typeof s.spent==='object'?s.spent:{}}
 }catch{}
 return {v:1,coins:0,log:[],once:{},earned:{},spent:{}}
}
function write(s){try{localStorage.setItem(KEY,JSON.stringify(s));return true}catch{return false}}
const whole=n=>Number.isSafeInteger(n)&&n>0

export const purse={
 key:KEY,
 balance(){return read().coins},
 // pay a child for something done: from = the activity ('pottery', 'river' …), what = a short reason
 // shown to the child, once = a key that makes the same reward payable only once (optional)
 earn(from,what,amt,once){
  if(typeof from!=='string'||!whole(amt))return false
  const s=read()
  if(once){if(s.once[once])return false;s.once[once]=Date.now()}
  s.coins+=amt;s.earned[from]=(s.earned[from]||0)+amt
  s.log.push({from,what:String(what||'').slice(0,60),amt,at:Date.now()});s.log=s.log.slice(-LOG)
  return write(s)
 },
 // buy something: only when there are enough coins; never goes below zero
 spend(from,what,amt){
  if(typeof from!=='string'||!whole(amt))return false
  const s=read();if(s.coins<amt)return false
  s.coins-=amt;s.spent[from]=(s.spent[from]||0)+amt
  s.log.push({from,what:String(what||'').slice(0,60),amt:-amt,at:Date.now()});s.log=s.log.slice(-LOG)
  return write(s)
 },
 paid(once){return !!read().once[once]},
 history(){return read().log.slice()},
 totals(){const s=read();return {earned:{...s.earned},spent:{...s.spent}}},
 // move coins an activity kept on its own before the shared purse existed (once)
 adopt(from,amt,once){return whole(amt)?purse.earn(from,'예전에 모은 엽전',amt,once):false}
}
