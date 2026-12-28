// 원리 수첩: 해 보며 알아낸 원리를 모은다. 성에서 쓴 곳과, 다른 시대에 같은 원리를 쓴 곳을 나란히 읽는다
import {save} from './core.js';
const H=()=>save.horse&&typeof save.horse==='object'?save.horse:{},m=i=>Number.isFinite(save.pull?.d?.[i])?save.pull.d[i]:0;
// k 그림, on 적히는 때, t 이름, a 원리, b 성에서, w·c 다른 시대와 그 예, q 실마리
export const NOTE=[
{k:'bow',on:()=>save.done.pull,t:'탄성',a:'휘거나 늘어난 물건은 제 모양으로 돌아가려고 해요. 많이 휠수록 더 세게 밀어 내요.',b:()=>m(0)&&m(2)?`시위를 조금 당긴 화살은 ${m(0)}m, 끝까지 당긴 화살은 ${m(2)}m 날아갔어요.`:'시위를 많이 당길수록 화살이 멀리 날아갔어요.',w:'오늘날',c:'장대높이뛰기 선수는 휘었던 장대가 펴지는 힘을 받아 더 높이 올라가요.',q:'성벽 위의 이자벨과 활을 쏜 다음, 한 번 더 말을 걸어 보세요.'},
{k:'treb',on:()=>save.done.treb,t:'지렛대',a:'막대를 받침점에 걸치면 무거운 것을 쉽게 들거나, 막대 끝을 빠르게 움직일 수 있어요.',b:'투석기의 무거운 추가 짧은 쪽을 당기면, 긴 쪽 끝이 빠르게 돌아 돌을 던졌어요.',w:'고대 이집트',c:'긴 막대 한쪽 끝에 추를 매단 두레박틀로 강물을 퍼 올려 밭에 주었어요.',q:'뒤뜰의 기욤과 투석기를 쏘아 보세요.'},
{k:'crane',on:()=>save.done.crane,t:'바퀴와 축',a:'큰 바퀴를 돌리면 가운데 축이 훨씬 센 힘으로 돌아요. 대신 바퀴를 많이 돌려야 해요.',b:'커다란 바퀴 안에서 걸어서 무거운 돌을 높이 올렸어요.',w:'조선 시대',c:'수원 화성을 지을 때 녹로라는 기구로 줄을 감아 무거운 물건을 들어 올렸어요.',q:'바퀴 일꾼 요한과 돌을 올려 보세요.'},
{k:'arch',on:()=>save.done.arch,t:'아치',a:'둥글게 쌓은 돌은 서로 밀어 받쳐요. 위에서 누르는 무게는 양옆으로 나뉘어 내려가요.',b:'나무 틀을 빼도 무지개문이 무너지지 않았어요.',w:'고대 로마',c:'이 성보다 1000년도 더 전에, 아치를 길게 이어 물이 흐르는 다리를 지었어요.',q:'석공 베른과 무지개문을 쌓아 보세요.'},
{k:'harp',on:()=>save.done.harp,t:'소리의 높낮이',a:'줄이 짧을수록 빠르게 떨려서 높은 소리가 나요.',b:'하프의 짧은 줄은 높은 소리, 긴 줄은 낮은 소리를 냈어요.',w:'우리나라 가야금',c:'줄을 받치는 기러기발을 옮겨서 떨리는 길이를 바꾸고, 소리의 높낮이를 맞춰요.',q:'큰 홀의 앨런과 하프를 켜 보세요.'},
{k:'helm',on:()=>save.done.helm,t:'충격 줄이기',a:'폭신한 것은 눌리면서 천천히 멈추게 해 줘요. 그러면 부딪히는 힘이 약해져요.',b:'투구 속에 두툼한 천을 대었더니 머리에 닿는 충격이 줄었어요.',w:'오늘날',c:'자동차의 에어백도 부풀어 올라 몸이 천천히 멈추게 해 줘요.',q:'대장장이 브루노와 투구를 만들어 보세요.'},
{k:'squire',on:()=>save.done.squire,t:'힘 비껴 보내기',a:'비스듬한 면에 부딪힌 것은 옆으로 미끄러져요. 그러면 미는 힘도 조금만 전해져요.',b:'방패를 비스듬히 대었더니 받침대가 여덟 칸이 아니라 두 칸만 밀렸어요.',w:'눈이 많이 오는 마을',c:'지붕을 가파르게 지어요. 쌓인 눈이 미끄러져 내려서 지붕이 덜 눌려요.',q:'기사 로베르와 내 방패를 만들어 보세요.'},
{k:'bread',on:()=>save.done.bread,t:'열의 이동',a:'열은 뜨거운 곳에서 차가운 곳으로 옮겨 가요. 두꺼운 돌은 한번 데워지면 천천히 식어요.',b:'불로 달군 화덕 돌에서 열이 반죽으로 옮겨 가 빵이 구워졌어요.',w:'우리나라 온돌',c:'아궁이에 불을 때면 방바닥 밑의 넓은 돌이 데워져서 방이 오래 따뜻했어요.',q:'제빵사 마르타와 빵을 구워 보세요.'},
{k:'horse',on:()=>H().stop,t:'관성',a:'움직이던 것은 계속 움직이려고 해요. 그래서 빠를수록 멈출 때까지 더 멀리 가요.',b:'두 배 빠르게 달린 말은 멈출 때까지 네 배쯤 멀리 갔어요.',w:'오늘날',c:'자동차도 바로 서지 못해요. 그래서 앞차와 거리를 넉넉히 두고 달려요.',q:'기사 로베르와 말을 타고 ‘멈추는 거리 실험’을 해 보세요.'}];
export const noted=()=>NOTE.filter(n=>n.on()).length;
const B=n=>typeof n.b==='function'?n.b():n.b;
export const html=()=>`<p class="lead">해 보며 알아낸 원리예요. 같은 원리를 다른 시대 사람들은 어디에 썼을까요?</p><div class="mus nt">${[...NOTE].sort((a,b)=>!!b.on()-!!a.on()).map(n=>n.on()?`<div data-k="${n.k}"><span class="art"><i data-i="${n.k}"></i></span><b>${n.t}</b><button class="hear" aria-label="${n.t} 소리 내어 읽기"><i data-i="sound"></i></button><p class="key">${n.a}</p><p><em>성에서는</em>${B(n)}</p><p><em class="now">${n.w}</em>${n.c}</p></div>`:`<div class="no"><span class="art"><i data-i="${n.k}"></i></span><b>?</b><p>실마리: ${n.q}</p></div>`).join('')}</div>`;
export function ready(e,speak){e.querySelectorAll('.nt .hear').forEach(b=>b.onclick=()=>{const n=NOTE.find(n=>n.k===b.parentNode.dataset.k);speak(`${n.t}. ${n.a} 성에서는, ${B(n)} ${n.w}, ${n.c}`)})}
// 새로 적힌 것이 있으면 그 이름들
let was=null;export function fresh(){const now=NOTE.filter(n=>n.on()).map(n=>n.t),L=was?now.filter(t=>!was.includes(t)):[];was=now;return L}
