// 내 전시관: 직접 해 본 일과 만든 것을 모아, 옛날과 오늘날을 나란히 읽는다
import {glassPic} from './glass.js';import {save,ICON,byLine} from './core.js';import {shieldOn} from './emblem.js';import {nb} from './quiz.js';
const svg=(b,v='0 0 100 100')=>`<svg viewBox="${v}" aria-hidden="true">${b}</svg>`,ln=(d,c,w)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const crust=(d,m='')=>`<path d="${d}" fill="#c9853b" stroke="#8d5420" stroke-width="4" stroke-linejoin="round"/>${m}`;
const star=(R,r)=>Array.from({length:10},(_,i)=>{const a=-Math.PI/2+i*Math.PI/5,q=i%2?r:R;return (i?'L':'M')+(50+q*Math.cos(a)).toFixed(1)+' '+(52+q*Math.sin(a)).toFixed(1)}).join('')+'Z';
const BREAD={round:crust('M10 58a40 30 0 0 1 80 0c0 14-16 20-40 20S10 72 10 58z',ln('M34 44l10 16M50 40l8 18M66 44l6 14','#f0cf94',5)),
braid:[24,50,76].map(x=>`<ellipse cx="${x}" cy="54" rx="21" ry="17" transform="rotate(-28 ${x} 54)" fill="#c9853b" stroke="#8d5420" stroke-width="4"/>`).join('')+ln('M16 58q8-10 17-11M42 58q8-10 17-11M68 58q8-10 17-11','#f0cf94',4),
star:crust(star(42,22),ln('M50 24v24M50 52l20-8M50 52l12 20M50 52l-12 20M50 52l-20-8','#f0cf94',4))};
const HELM=Object.fromEntries([['flat','M20 24L22 16H78L80 24'],['round','M20 24C22 4 78 4 80 24']].map(([k,t])=>[k,`<path d="${t}V70C74 82 60 90 50 92 40 90 26 82 20 70z" fill="#8b929d" stroke="#2c2f36" stroke-width="4" stroke-linejoin="round"/><path d="M20 42H80M50 24V91" stroke="#c9a13a" stroke-width="15"/><path d="M24 42H46M54 42H76" stroke="#101114" stroke-width="6"/>${[[32,60],[32,70],[39,65],[68,60],[68,70],[61,65]].map(p=>`<circle cx="${p[0]}" cy="${p[1]}" r="2.4" fill="#101114"/>`).join('')}`]));
const two=(d,w)=>ln(d,'#2c2f36',w+5)+ln(d,'#6d7480',w);
const IRON={shoe:two('M30 82C14 56 18 18 50 18s36 38 20 64',12)+[[28,62],[25,44],[36,29],[72,62],[75,44],[64,29]].map(p=>`<circle cx="${p[0]}" cy="${p[1]}" r="2.6" fill="#1c1e23"/>`).join(''),hook:two('M62 14c-24-4-30 18-14 30s28 24 12 36-34-2-28-16',9),curl:two('M50 88V56c0-26 34-28 34-6 0 16-20 16-20 4M50 56c0-26-34-28-34-6 0 16 20 16 20 4',8)};
const mark=()=>`<rect x="6" y="10" width="88" height="80" rx="6" fill="#d9c79c" stroke="#a8925f" stroke-width="4"/>`+(save.mark||[]).map(l=>{const p=v=>22+v*14;return ln(`M${p(l[0])} ${p(l[1])}L${p(l[2])} ${p(l[3])}`,'#4a3823',5)}).join('');
export const SHOW=[
{k:'mark',t:'내 석공 표시',a:'석공이 자기 표시를 새긴 돌은 누가 다듬었는지 알 수 있었어요.',b:'오래된 성과 성당에 가면 지금도 돌에 남은 표시를 찾을 수 있어요.'},
{k:'crane',t:'바퀴 기중기',a:'사람이 커다란 바퀴 안에서 걸어서 무거운 돌을 올렸어요.',b:'공사장 기중기는 엔진이나 전기 모터가 사람 대신 힘을 내요.'},
{k:'arch',t:'무지개문',a:'나무 받침 위에 돌을 둥글게 쌓고, 다 쌓은 뒤에 받침을 뺐어요.',b:'둥근 모양은 다리와 터널에서도 볼 수 있어요.'},
{k:'shield',t:'내 문장',a:'방패와 깃발에 그려서 멀리서도 누구인지 알게 했어요.',b:'학교와 축구팀의 상징 그림도 비슷한 일을 해요.'},
{k:'gate',t:'창살문',a:'성문 위쪽 방에서 줄 감는 <span class="nb">통(감개)을</span> 돌려 무거운 문을 올리고 내렸어요.',b:'가게 셔터도 위로 감아올리는 문이에요.'},
{k:'bread',t:'내가 구운 빵',a:'불을 때서 화덕을 달군 뒤, 재를 긁어내고 빵을 넣었어요.',b:'화덕 피자도 뜨겁게 달군 돌 위에서 구워요.'},
{k:'forge',t:'내가 두드린 쇠',a:'대장장이가 못과 연장을 하나하나 두드려 만들었어요.',b:'지금은 기계로 많이 만들지만, 손으로 두드리는 대장장이도 있어요.'},
{k:'helm',t:'내가 만든 투구',a:'얼굴을 다 덮는 투구는 처음에 윗면이 평평했어요. 뒤에는 힘을 비껴 보내는 둥근 모양으로 바뀌었지요. 속에는 천을 댔지요.',b:'자전거 안전모도 겉은 둥글고 단단하고, 속은 폭신해요.'},
{k:'squire',t:'내가 만든 방패',a:'가벼운 나무판에 가죽을 씌워 만들었어요. 가죽이 나무를 꽉 잡아 줘서 잘 갈라지지 않았지요.',b:'얇은 나무를 여러 겹 붙인 합판으로 책상과 의자를 만들어요. 겹치면 가벼워도 튼튼하거든요.'},
{k:'dub',t:'꼬마 기사 임명식',a:'글을 아는 사람이 드물어서, 중요한 약속은 여러 사람 앞에서 했어요.',b:'결혼식에는 지금도 가족과 친구들이 모여 두 사람의 약속을 지켜봐 줘요.'},
{k:'knight',t:'기사 훈련',a:'빙글 도는 과녁으로 창 쓰는 연습을 했어요.',b:'이탈리아 아레초에서는 지금도 말을 타고 창으로 과녁을 맞히는 축제를 해요.'},
{k:'feast',t:'함께 지은 성',a:'석공, 목수, 대장장이가 힘을 모아 여러 해 동안 지었어요.',b:'프랑스 게들롱에서는 1997년부터 옛날 방법으로 진짜 성을 짓고 있어요. 1283년에 짓기 시작한 영국 콘위 성은 지금도 가 볼 수 있어요.'},
{k:'bow',t:'성벽 위 활쏘기',a:'파수꾼은 성벽 위에서 먼 곳을 살피고, 활로 성을 지켰어요.',b:'활쏘기는 올림픽 경기인 양궁으로 이어지고 있어요.'},
{k:'bell',t:'망루의 종',a:'시계가 드물던 때라, 종소리로 시간과 위험을 알렸어요.',b:'휴대 전화의 재난 알림도 한꺼번에 많은 사람에게 소식을 알려요.'},
{k:'harp',t:'음유 시인의 하프',a:'노래하는 사람들이 성을 다니며 옛이야기와 소식을 전했어요.',b:'기타도 손가락으로 줄을 눌러 짧게 만들면 높은 소리가 나요.'},
{k:'quill',t:'내가 꾸민 첫 글자',a:'깃털 펜으로 한 글자씩 베꼈고, 첫 글자는 그림처럼 꾸몄어요.',b:'수백 년 전 양피지 책을 지금도 도서관과 박물관에서 볼 수 있어요.'},
{k:'morris',t:'세 줄 놀이',a:'돌이나 나무에 줄을 긋고 말을 놓으며 놀았어요.',b:'우리나라의 고누도 판에 줄을 긋고 말을 움직이는 놀이예요.'},
{k:'glass',t:'내 색유리 창',a:'유리는 아주 귀해서 왕의 집이나 큰 건물의 창에 끼웠어요. 작은 조각들을 납 띠로 이어 그림을 만들었지요.',b:'공연장에서는 조명 앞에 색 필름을 대어 무대를 빨갛게도, 파랗게도 비춰요.'},
{k:'loom',t:'내 문장 벽걸이',a:'차가운 돌벽에 천을 걸어 바람을 막고 방을 꾸몄어요.',b:'지금도 많은 옷감을 세로 실과 가로 실을 엇갈려 짜요. 기계가 아주 빠르게 해 주지요.'},
{k:'relay',t:'외바퀴 손수레',a:'이 무렵 유럽의 공사장에서 쓰기 시작한 새 도구였어요. 앞바퀴가 짐의 무게를 나누어 받쳐 주었지요.',b:'지금도 밭과 공사장에서 흙과 벽돌을 나를 때 외바퀴 손수레를 써요.'},
{k:'ramp',t:'돌을 올린 비탈길',a:'프랑스 쿠시 성의 둥근 탑에는 벽을 빙글빙글 감아 오르는 구멍 자국이 남아 있었어요. 옛 건물을 연구한 한 건축가는 여기에 비탈길을 놓아 돌을 올렸을 거라고 생각했어요.',b:'계단 옆에 놓인 비탈길로는 휠체어와 유아차도 힘을 덜 들이고 올라가요.'},
{k:'roof',t:'걸이가 달린 기와',a:'옛날 프랑스에는 납작한 기와 뒤에 작은 걸이를 만든 곳이 있었어요. 그 걸이를 지붕의 나무 살에 걸었지요.',b:'지금도 납작한 기와는 위아래 틈이 어긋나게 놓아요.'},
{k:'dye',t:'세 가지 물감 풀',a:'옛날 유럽에서는 웰드라는 풀로 노란색을, 대청 잎으로 파란색을, 꼭두서니 뿌리로 빨간색을 물들였어요. 초록 천은 노란색과 파란색을 겹쳐서 만들었지요.',b:'청바지의 파란 물감은 옛날에 대청 잎에서 얻던 파란 물감과 같은 성분이에요. 지금은 주로 공장에서 만들어요.'},
{k:'treb',t:'투석기',a:'무거운 추가 떨어지는 힘으로 긴 팔을 돌려 돌을 던졌어요.',b:'시소도 투석기처럼 받침점에 걸친 막대가 움직이는 지렛대예요.'},
{k:'cannon',t:'성벽을 바꾼 대포',a:'이 성보다 200년쯤 뒤, 대포가 널리 쓰이면서 높은 성벽이 힘을 잃었어요.',b:'네덜란드 나르던에는 대포에 맞서 낮고 두껍게 쌓은 별 모양 성벽이 남아 있어요.'}];
export const shown=()=>SHOW.filter(s=>save.done[s.k]).length;
const ic=k=>k==='relay'?'cart':k,art=k=>k==='mark'&&save.mark?svg(mark()):(k==='shield'||k==='squire')&&save.shield?'<canvas width="200" height="240"></canvas>':k==='bread'&&BREAD[save.bread]?svg(BREAD[save.bread]):k==='forge'&&IRON[save.forge]?svg(IRON[save.forge]):k==='helm'&&HELM[save.helm]?svg(HELM[save.helm]):k==='glass'&&save.glass?`<img src="${glassPic()}" alt="내가 꾸민 색유리">`:k==='quill'&&save.page?`<img src="${save.page}" alt="내가 꾸민 글자">`:`<i data-i="${ic(k)}"></i>`;
export const html=()=>`<div class="mus">${SHOW.map(s=>save.done[s.k]?`<div data-k="${s.k}"><span class="art">${art(s.k)}</span><b>${s.t}</b><button class="hear" aria-label="${s.t} 소리 내어 읽기"><i data-i="sound"></i></button><p class="la"><em>옛날에는</em><span class="tx">${byLine(nb(s.a))}</span></p><p class="la"><em class="now">오늘날에는</em><span class="tx">${byLine(nb(s.b))}</span></p></div>`:`<div class="no"><span class="art"><i data-i="${ic(s.k)}"></i></span><b>${s.t.replace(/^(내가 |내 )/,'')}</b><p>직접 해 보면 전시돼요.</p></div>`).join('')}</div>`;
export function ready(e,speak){e.querySelectorAll('.mus canvas').forEach(c=>shieldOn(c,save.shield));e.querySelectorAll('.hear').forEach(b=>b.onclick=()=>{const s=SHOW.find(s=>s.k===b.parentNode.dataset.k);speak(`${s.t}. 옛날에는, ${s.a} 오늘날에는, ${s.b}`)})}
