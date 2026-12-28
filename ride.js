// 마을에서 말 타기로: 로베르에게 말을 걸 때 처음 한 번만 말과 초원을 불러온다
import {save,toast,wait,$} from './core.js';import {done} from './acts.js';
export const my={m:null};   // m = 마을에 서 있는 내 말(myhorse.js)
// 말을 타 본 아이에게는 첫 화면이 떠 있는 동안 말만 조용히 불러와 훈련장 옆에 세워 둔다
export async function meet(){if(!save.horse||!save.horse.ride)return;try{const m=await import('./myhorse.js');m.yard();my.m=m}catch(e){console.warn('내 말 불러오기 실패',e.message||e)}}
export async function tilt(){const had=!!save.done.tilt;await ride('tilt');return !had&&!!save.done.tilt}
export async function ride(go){let H;
 toast('로베르가 말을 데려오고 있어요…',{t:60});await wait(.15);
 try{H=await import('./horse.js');my.m=await import('./myhorse.js')}catch(e){console.error('말 불러오기 오류',e.stack||e);toast('말을 데려오지 못했어요. 인터넷을 확인하고 다시 말을 걸어 주세요.',{t:5});return false}
 $('#toast').hidden=true;await H.begin(true,go);
 return save.horse&&save.horse.ride?done('ride'):false}
