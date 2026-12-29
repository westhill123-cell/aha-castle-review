// 속도 숫자판: 주소에 ?fps=1 이 있을 때만 불러온다(어른이 기기를 살펴볼 때). 1초에 그린 횟수와 곳마다 가장 느렸던 값을 구석에 적는다. 밖으로 보내는 것은 없다
import {R,getScale,Qname,light} from './engine.js';
const K='aha_castle_rate_p2',b=document.createElement('div');b.id='rate';b.style.cssText='position:fixed;left:50%;top:calc(3px + env(safe-area-inset-top));transform:translateX(-50%);max-width:50vw;z-index:99;pointer-events:none;background:rgba(12,24,44,.78);color:#fff;font:600 12px/1.4 system-ui,sans-serif;padding:3px 10px;border-radius:8px;text-align:center';document.body.append(b);
let D;try{D=JSON.parse(localStorage.getItem(K))}catch{}
if(!D||D.v!==1)D={v:1,open:0,at:{},stop:0};D.open++;const keep=()=>{try{localStorage.setItem(K,JSON.stringify(D))}catch{}};keep();
let n=0,sum=0,js=0,top=0,now='',old='',same=0;
const line=o=>Object.entries(o).sort((p,q)=>p[1]-q[1]).map(([k,v])=>`${k} ${v}`).join(' · ');
// 한 곳에 2초 넘게 머물렀을 때부터 적는다. 옮겨 가는 사이의 한 번 멈칫은 따로 센다
export function rate(raw,ms,where){if(document.hidden||raw>4000)return;n++;sum+=raw;js+=ms;top=Math.max(top,raw);if(raw>350&&where)D.stop++;if(sum<1000)return;const v=Math.round(n*1000/sum),c=R.domElement;same=where===old?same+1:0;old=where;
 if(where&&same>1&&!(D.at[where]<=v)){D.at[where]=v;keep()}
 now=`개선판 · 1초에 <b style="font-size:17px;color:#ffd45e">${v}</b>장 · 셈 ${Math.round(js/n)}ms · 선명도 ${Math.round(getScale()*100)}% (${c.width}×${c.height}) · ${Qname==='lite'?'아주 가볍게':Qname==='low'?'가볍게':'아름답게'}${light?'':' · 가벼운 모양 못 받음(다시 열어 주세요)'} · 멈칫 ${D.stop} · 연 횟수 ${D.open}`;
 b.innerHTML=now+(Object.keys(D.at).length?'<br>곳마다 가장 느릴 때: '+line(D.at):'');n=sum=js=top=0}
