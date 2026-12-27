// 시험 단추: 지금 얼굴 ↔ 그림 얼굴, 다음 사람 만나기
import {use} from './flat.js?v=1';
const root=document.baseURI,E=await import(new URL('engine.js',root)),P=await import(new URL('people.js',root)),K=await(await fetch(new URL('hands.json?v=1',import.meta.url))).json();
const wait=f=>new Promise(r=>{const t=setInterval(()=>{if(f()){clearInterval(t);r()}},120)});await wait(()=>window.__s&&P.list.length>8&&P.list.every(a=>a.root));
const s=__s;let on=true,i=-1;const dress=()=>{if(use(E,P.list,K).length&&!on)P.list.forEach(a=>a.flat?.on(false))};dress();setInterval(dress,1500);
const css=document.createElement('style');css.textContent='#flatbar{position:absolute;left:max(12px,env(safe-area-inset-left));top:118px;display:flex;flex-direction:column;gap:8px;align-items:flex-start}#flatbar button{font:700 17px/1.2 inherit;font-family:inherit;min-height:44px;padding:8px 14px;border:2px solid #fff;border-radius:14px;background:#173562e6;color:#fff}#flatbar button+button{background:#fffdf6f2;color:#173562;border-color:#173562}@media(max-width:700px) and (orientation:portrait){#flatbar{top:auto;bottom:178px;flex-direction:row}#flatbar button{font-size:15px;padding:6px 11px}}@media(max-height:480px){#flatbar{top:84px}#flatbar button{font-size:15px;min-height:40px}}';document.head.append(css);
const bar=document.createElement('div');bar.id='flatbar';bar.innerHTML='<button id="fface"></button><button id="fnext">다음 사람 만나기</button>';document.querySelector('#hud').append(bar);
const F=bar.querySelector('#fface'),N=bar.querySelector('#fnext'),label=()=>F.textContent=on?'지금: 새 그림 얼굴':'지금: 예전 얼굴';label();
F.onclick=()=>{on=!on;P.list.forEach(a=>a.flat?.on(on));label()};
const NAME={hugo:'후고 · 돌일 총감독',tom:'톰 · 견습생',mason:'베른 · 석공',rose:'로제 · 문장 화가',carp:'한스 · 목수',walker:'요한 · 바퀴 일꾼',martha:'마르타 · 제빵사',guard:'월터 · 문지기',anna:'안나 · 물 긷는 아이',porter:'페터 · 짐꾼',lady:'엘레나 · 성의 주인',knight:'로베르 · 기사',smith:'브루노 · 대장장이',stone2:'루카 · 석공',worker2:'마테오 · 짐꾼',archer:'이자벨 · 성벽 파수꾼',engin:'기욤 · 투석기 장인',minstrel:'앨런 · 음유 시인',scribe:'시몽 · 책 베끼는 사람',weaver:'아델 · 베 짜는 사람'};
const ORDER=['hugo','rose','martha','knight','tom','anna','smith','mason','carp','guard','engin','walker','porter','weaver','archer','minstrel','scribe','lady'];
N.onclick=()=>{if(s.busy)return;let a;for(let k=0;k<ORDER.length&&!a;k++){i=(i+1)%ORDER.length;a=P.list.find(q=>q.model===ORDER[i]&&q.flat)}if(!a)return;
 const y=a.yaw,d=1.75,x=a.x+Math.sin(y)*d,z=a.z+Math.cos(y)*d;s.place(x,z,Math.atan2(x-a.x,z-a.z),-.05,(a.y??0)+.3);N.textContent=`다음 사람 (${(NAME[a.model]||'').split(' · ')[0]})`;
 a.mood=null;a.speak('안녕하세요, 만나서 반가워요! 여기는 성을 짓는 마을이에요.');setTimeout(()=>{if(!s.busy){a.mood='happy';setTimeout(()=>{if(a.mood==='happy')a.mood=null},2200)}},a.talk*1000+200)};
window.__flat={list:P.list,go:n=>{i=ORDER.indexOf(n)-1;N.onclick()}};
