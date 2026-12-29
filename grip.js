// 손동작: 화면을 끌면 물건이 손을 따라온다. 잠시 헤매거나, 세 번 놓치거나, 30초 넘게 걸리면 도움 단추가 나온다
import {T,cam} from './engine.js';import {el,loops,tween,ease,wait} from './core.js';import {S} from './sound.js';
const HAND='<svg viewBox="0 0 64 64" width="84" height="84"><path d="M24 30V12a5 5 0 0 1 10 0v14l14 4c5 1.500 7 5 6 10l-3 14c-1 4-4 6-8 6H31c-4 0-6-1-9-4L10 43c-4-5 2-10 7-6l7 6z" fill="#fffaf0" stroke="#3a2a1a" stroke-width="3.500" stroke-linejoin="round"/></svg>';
const v3=new T.Vector3();export const px=p=>{v3.set(...p).project(cam);return [(v3.x+1)/2*innerWidth,(1-v3.y)/2*innerHeight]};
// 잡을 자리가 화면 밖이면 손이 보이는 곳으로 옮긴다
const seen=(p,mx,up,dn)=>{const f=(v,a,b)=>a>b?(a+b)/2:Math.max(a,Math.min(b,v));return [f(p[0],mx,innerWidth-mx),f(p[1],up,innerHeight-dn)]};
const btnOf=s=>s.foot.querySelector('.help');
export function layer(s,o,hand){const L=el(`<div class="grip" data-k="${o.k}"></div>`),H=el(`<div class="ghand" hidden>${HAND}</div>`,L);s.panel.prepend(L);L.path=hand;s.foot.innerHTML='';let idle=0,t=0,miss=o.miss||0,down=null,btn=null;
 // 화면에 가만히 얹힌 손가락(태블릿을 쥔 엄지)은 새로 짚은 손가락에게 자리를 내준다
 const rest=(ms=250)=>!!down&&!down.mv&&o.k!=='shoot'&&performance.now()-down.t>ms;const ex=o.extra||[],bar=h=>{const B=s.buttons([...ex,...(h?[h]:[])]);ex.forEach((e,i)=>B[i].onclick=()=>{if(g.busy||g.over)return;S.click();e.f(g)});return B[ex.length]};
 const g={L,over:false,get down(){return down}};let end;const fin=new Promise(r=>end=r);
 g.idle=()=>idle;const tick=dt=>{t+=dt;const nf=!down||rest(1000);if(nf)idle+=dt;H.hidden=!nf||g.busy;if(!H.hidden){const u=(t%1.9)/1.9,p=hand(Math.min(1,u*1.25));H.style.transform=`translate(${p[0]-38}px,${p[1]-9}px)`;H.style.opacity=u<.1?u*10:u>.85?(1-u)/.15:1}if((idle>(s.helped||o.soon?1:6)||miss>2||t>30)&&!btn&&!g.busy){btn=bar({t:o.btn,c:'help',k:o.k});btn.onclick=()=>{if(g.busy||g.over)return;s.helped=true;S.click();btn.disabled=true;g.help()}}o.tick&&o.tick(dt,g)};loops.add(tick);if(ex.length)bar();
 // 물건이 움직이는 사이에 먼저 누른 손가락은 기억했다가, 끝나면 처음 누른 자리부터 잡은 것으로 본다
 let early=null;const press=(id,x,y)=>{early=null;try{L.setPointerCapture(id)}catch{}down={id,x0:x,y0:y,x,y,t:performance.now(),mv:false};g.start&&g.start()};
 L.onpointerdown=e=>{if(down&&!rest())return;if(g.busy){early=[e.pointerId,e.clientX,e.clientY];return}press(e.pointerId,e.clientX,e.clientY)};
 L.onpointermove=e=>{if((!down||rest())&&!g.busy&&!g.over&&early&&early[0]===e.pointerId)press(...early);if(!down||e.pointerId!==down.id)return;if(!down.mv&&Math.hypot(e.clientX-down.x0,e.clientY-down.y0)>12)down.mv=true;const dx=e.clientX-down.x,dy=e.clientY-down.y;down.x=e.clientX;down.y=e.clientY;g.move(dx,dy,down)};
 L.onpointerup=L.onpointercancel=e=>{if(early&&early[0]===e.pointerId)early=null;if(!down||e.pointerId!==down.id)return;down=null;g.up&&g.up(e.type==='pointercancel')};
 g.wake=()=>{idle=0};g.miss=()=>{miss++};g.end=v=>{if(g.over)return;g.over=true;loops.delete(tick);L.remove();s.foot.innerHTML='';end(v)};s.quit.then(()=>g.end(-1));return [g,fin]}
// 물건을 from 에서 to 로 끌기. set(0~1)
export function pull(s,o){let a,b,len;const at=o.at||.55;const aim=()=>{a=px(o.from);b=px(o.to);let d=[b[0]-a[0],b[1]-a[1]];len=Math.hypot(...d)||1;const m=Math.min(innerWidth,innerHeight)*.24;if(len<m){d=d.map(q=>q/len*m);len=m;b=[a[0]+d[0],a[1]+d[1]]}
 // 잡을 자리가 화면 밖이면 손이 보이는 곳으로 통째로 옮긴다
 for(const [i,m0,m1] of [[0,60,60],[1,96,120]]){const S=i?innerHeight:innerWidth,lo=Math.min(m0,S*.2),hi=S-Math.min(m1,S*.25);let q=Math.max(lo,Math.min(hi,a[i]))-a[i];const e=b[i]+q;if(e<lo)q+=lo-e;else if(e>hi)q+=hi-e;const s=Math.max(lo,Math.min(hi,a[i]+q));q=s-a[i];a[i]+=q;b[i]+=q}return d};aim();
 const [g,fin]=layer(s,o,u=>{aim();return [a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u]});let u=0;o.set(0);const go=async()=>{g.busy=true;const u0=u;await tween(.12+.5*(1-u0),k=>{if(!g.over)o.set(u=u0+(1-u0)*ease(k))});g.end(0)};
 g.start=()=>{o.grab&&o.grab();S.click()};g.move=(dx,dy,p)=>{const d=aim();u=Math.max(0,Math.min(1,((p.x-p.x0)*d[0]+(p.y-p.y0)*d[1])/len/len));if(u>.08)g.wake();o.set(u);if(u>=.97&&!g.busy)go()};
 g.up=()=>{if(g.busy)return;if(u>=at)return go();g.miss();const u0=u;g.busy=true;tween(.22,k=>{if(!g.over)o.set(u=u0*(1-k))}).then(()=>g.busy=false)};g.help=()=>{o.grab&&o.grab();go()};return fin}
// 문지르기·위아래로 당기기. on(진행,dx,dy)
export function rub(s,o){let p=0;const R=()=>Math.min(innerWidth,innerHeight)*(o.r||.12),c=()=>seen(px(o.at),(o.axis==='y'?0:R())+48,R()+60,R()+110);const add=(d,dx,dy)=>{if(g.over)return;p=Math.min(1,p+d);g.wake();o.on(p,dx,dy);if(p>=1)g.end(0)};
 const [g,fin]=layer(s,o,u=>{const q=c(),r=R(),w=u*Math.PI*2;return o.axis==='y'?[q[0],q[1]-r*Math.cos(w)]:[q[0]+r*Math.sin(w),q[1]-r*.6*Math.cos(w)]});
 g.move=(dx,dy)=>add((o.axis==='y'?Math.abs(dy):Math.hypot(dx,dy))/(Math.min(innerWidth,innerHeight)*o.need),dx,dy);
 g.help=async()=>{const p0=p;g.busy=true;await tween(.55,k=>{if(!g.over){p=Math.min(1,p0+.34*k);const w=Math.sin(k*12.566)*9;o.on(p,o.axis==='y'?0:w,w)}});g.busy=false;if(btnOf(s))btnOf(s).disabled=false;if(p>=.999)g.end(0)};return fin}
// 들었다 내리치기(망치·풀무·정). 한 번 내리칠 때마다 on(). 톡 눌러도 된다
export function beat(s,o){const H=()=>Math.min(innerWidth,innerHeight);let hi=0,low=0,armed=true,moved=false,busy=false;const hit=async()=>{if(busy||g.over)return;busy=true;g.wake();try{await o.on(g)}finally{busy=false}};
 const [g,fin]=layer(s,o,u=>{const p=seen(px(o.at),48,H()*.10+60,H()*.05+110);return [p[0],p[1]-H()*.10+H()*.15*Math.max(0,(u-.4)/.6)]});g.hit=hit;
 g.start=()=>{hi=low=g.down.y;armed=true;moved=false};g.move=(dx,dy,p)=>{const y=p.y;if(Math.abs(y-p.y0)>8)moved=true;low=Math.max(low,y);if(armed)hi=Math.min(hi,y);else if(low-y>H()*.03){armed=true;hi=y}if(!busy&&o.lift)o.lift(Math.max(0,Math.min(1,(low-y)/(H()*.16))));if(armed&&y-hi>H()*.055){armed=false;low=y;hit()}};
 g.up=c=>{if(!moved&&!c)hit();else if(!busy&&o.lift)o.lift(0)};g.help=async()=>{g.busy=true;const r=o.auto&&o.auto(g);if(r)await r;else for(let i=0;i<(o.n||3)&&!g.over;i++){while(busy)await wait(.05);await hit();await wait(.12)}g.busy=false;const b=btnOf(s);if(b)b.disabled=false};return fin}
