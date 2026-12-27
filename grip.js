// 손동작: 화면을 끌면 물건이 손을 따라온다. 잠시 헤매면 도움 단추가 나온다
import {T,cam} from './engine.js';import {el,loops,tween,ease} from './core.js';import {S} from './sound.js';
const HAND='<svg viewBox="0 0 64 64" width="84" height="84"><path d="M24 30V12a5 5 0 0 1 10 0v14l14 4c5 1.500 7 5 6 10l-3 14c-1 4-4 6-8 6H31c-4 0-6-1-9-4L10 43c-4-5 2-10 7-6l7 6z" fill="#fffaf0" stroke="#3a2a1a" stroke-width="3.500" stroke-linejoin="round"/></svg>';
const v3=new T.Vector3(),px=p=>{v3.set(...p).project(cam);return [(v3.x+1)/2*innerWidth,(1-v3.y)/2*innerHeight]};
const btnOf=s=>s.foot.querySelector('.help');
function layer(s,o,hand){const L=el(`<div class="grip" data-k="${o.k}"></div>`),H=el(`<div class="ghand">${HAND}</div>`,L);s.panel.prepend(L);L.path=hand;s.foot.innerHTML='';let idle=0,t=0,down=null,btn=null;
 const g={L,over:false,get down(){return down}};let end;const fin=new Promise(r=>end=r);
 const tick=dt=>{t+=dt;if(!down)idle+=dt;H.hidden=!!down||g.busy;if(!H.hidden){const u=(t%1.9)/1.9,p=hand(Math.min(1,u*1.25));H.style.transform=`translate(${p[0]-38}px,${p[1]-9}px)`;H.style.opacity=u<.1?u*10:u>.85?(1-u)/.15:1}if(idle>(s.helped?1:6)&&!btn&&!g.busy){btn=s.buttons([{t:o.btn,c:'help',k:o.k}])[0];btn.onclick=()=>{if(g.busy||g.over)return;s.helped=true;S.click();btn.disabled=true;g.help()}}o.tick&&o.tick(dt,g)};loops.add(tick);
 L.onpointerdown=e=>{if(down||g.busy)return;try{L.setPointerCapture(e.pointerId)}catch{}down={id:e.pointerId,x0:e.clientX,y0:e.clientY,x:e.clientX,y:e.clientY};g.start&&g.start()};
 L.onpointermove=e=>{if(!down||e.pointerId!==down.id)return;const dx=e.clientX-down.x,dy=e.clientY-down.y;down.x=e.clientX;down.y=e.clientY;g.move(dx,dy,down)};
 L.onpointerup=L.onpointercancel=e=>{if(!down||e.pointerId!==down.id)return;down=null;g.up&&g.up()};
 g.wake=()=>{idle=0};g.end=v=>{if(g.over)return;g.over=true;loops.delete(tick);L.remove();s.foot.innerHTML='';end(v)};s.quit.then(()=>g.end(-1));return [g,fin]}
// 물건을 from 에서 to 로 끌기. set(0~1)
export function pull(s,o){let a,b,len;const at=o.at||.55;const aim=()=>{a=px(o.from);b=px(o.to);let d=[b[0]-a[0],b[1]-a[1]];len=Math.hypot(...d)||1;const m=Math.min(innerWidth,innerHeight)*.24;if(len<m){d=d.map(q=>q/len*m);len=m;b=[a[0]+d[0],a[1]+d[1]]}return d};aim();
 const [g,fin]=layer(s,o,u=>{aim();return [a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u]});let u=0;o.set(0);const go=async()=>{g.busy=true;const u0=u;await tween(.12+.5*(1-u0),k=>{if(!g.over)o.set(u=u0+(1-u0)*ease(k))});g.end(0)};
 g.start=()=>{o.grab&&o.grab();S.click()};g.move=(dx,dy,p)=>{const d=aim();u=Math.max(0,Math.min(1,((p.x-p.x0)*d[0]+(p.y-p.y0)*d[1])/len/len));if(u>.08)g.wake();o.set(u);if(u>=.97&&!g.busy)go()};
 g.up=()=>{if(g.busy)return;if(u>=at)return go();const u0=u;g.busy=true;tween(.22,k=>{if(!g.over)o.set(u=u0*(1-k))}).then(()=>g.busy=false)};g.help=()=>{o.grab&&o.grab();go()};return fin}
// 문지르기·위아래로 당기기. on(진행,dx,dy)
export function rub(s,o){let p=0;const c=()=>px(o.at),R=()=>Math.min(innerWidth,innerHeight)*(o.r||.12);const add=(d,dx,dy)=>{if(g.over)return;p=Math.min(1,p+d);g.wake();o.on(p,dx,dy);if(p>=1)g.end(0)};
 const [g,fin]=layer(s,o,u=>{const q=c(),r=R(),w=u*Math.PI*2;return o.axis==='y'?[q[0],q[1]-r*Math.cos(w)]:[q[0]+r*Math.sin(w),q[1]-r*.6*Math.cos(w)]});
 g.move=(dx,dy)=>add((o.axis==='y'?Math.abs(dy):Math.hypot(dx,dy))/(Math.min(innerWidth,innerHeight)*o.need),dx,dy);
 g.help=async()=>{const p0=p;g.busy=true;await tween(.55,k=>{if(!g.over){p=Math.min(1,p0+.34*k);const w=Math.sin(k*12.566)*9;o.on(p,o.axis==='y'?0:w,w)}});g.busy=false;if(btnOf(s))btnOf(s).disabled=false;if(p>=.999)g.end(0)};return fin}
