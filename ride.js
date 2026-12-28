// 마을에서 말 타기로: 로베르에게 말을 걸 때 처음 한 번만 말과 초원을 불러온다
import {save,toast,wait,$} from './core.js';import {done} from './acts.js';
export async function ride(){let H;
 toast('로베르가 말을 데려오고 있어요…',{t:60});await wait(.15);
 try{H=await import('./horse.js')}catch(e){console.error('말 불러오기 오류',e.stack||e);toast('말을 데려오지 못했어요. 인터넷을 확인하고 다시 말을 걸어 주세요.',{t:5});return false}
 $('#toast').hidden=true;await H.begin(true);
 return save.horse&&save.horse.ride?done('ride'):false}
