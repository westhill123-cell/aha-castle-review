// 문장 그리기: 바탕 나누기, 색, 그림
import {mineCanvas,mineTex} from './engine.js';
import {save} from './core.js';
export const COL={gold:['금색','#f0b62f',1],silver:['은색','#f6f1e4',1],red:['빨강','#c3342b',0],blue:['파랑','#2456a0',0],green:['초록','#2f7d4b',0],black:['검정','#2b2a30',0],purple:['보라','#6c3f8f',0]};
export const DIV={plain:'한 색',pale:'세로 반',fess:'가로 반',quarter:'네 칸',stripe:'줄무늬',bend:'비스듬 띠',chev:'지붕 띠',cross:'십자 띠',chief:'윗단'};
export const CH={star:'별',sun:'해',moon:'달',tree:'나무',castle:'성',key:'열쇠',fish:'물고기',crown:'왕관',paw:'발자국',rose:'꽃',bird:'새',hammer:'망치',none:'없음'};
const poly=(x,p)=>{p.forEach(([a,b],i)=>i?x.lineTo(a,b):x.moveTo(a,b));x.closePath()};
// 100×100 칸, 가운데 (0,0)
const D={star(x){const p=[];for(let i=0;i<10;i++){const r=i%2?19:47,a=-Math.PI/2+i*Math.PI/5;p.push([r*Math.cos(a),r*Math.sin(a)+3])}poly(x,p)},
sun(x){const p=[];for(let i=0;i<32;i++){const r=i%2?28:(i%4?41:48),a=-Math.PI/2+i*Math.PI/16;p.push([r*Math.cos(a),r*Math.sin(a)])}poly(x,p)},
moon(x){x.arc(4,0,44,.72,2*Math.PI-.72);x.arc(24,0,31,2*Math.PI-1.23,1.23,true);x.closePath()},
tree(x){x.moveTo(6,8);x.lineTo(7,34);x.quadraticCurveTo(10,43,22,46);x.lineTo(-22,46);x.quadraticCurveTo(-10,43,-7,34);x.lineTo(-6,8);x.closePath();for(const [a,b,r] of[[0,-26,20],[-21,-13,18],[21,-13,18],[-13,5,15],[13,5,15],[0,-8,20]]){x.moveTo(a+r,b);x.arc(a,b,r,0,7)}},
castle(x){poly(x,[[-42,44],[-42,-16],[-46,-16],[-46,-34],[-38,-34],[-38,-27],[-31,-27],[-31,-34],[-24,-34],[-24,-27],[-18,-27],[-18,-8],[-12,-8],[-12,-32],[-16,-32],[-16,-48],[-8,-48],[-8,-41],[-3.5,-41],[-3.5,-48],[3.5,-48],[3.5,-41],[8,-41],[8,-48],[16,-48],[16,-32],[12,-32],[12,-8],[18,-8],[18,-27],[24,-27],[24,-34],[31,-34],[31,-27],[38,-27],[38,-34],[46,-34],[46,-16],[42,-16],[42,44],[11,44],[11,22],[8,14],[0,10],[-8,14],[-11,22],[-11,44]])},
key(x){x.arc(0,-28,18,0,7);x.moveTo(8,-28);x.arc(0,-28,8,0,-7,true);x.rect(-5,-11,10,57);x.rect(4,22,17,8);x.rect(4,36,21,9)},
fish(x){x.moveTo(-46,0);x.bezierCurveTo(-28,-31,8,-29,24,-5);x.lineTo(46,-24);x.quadraticCurveTo(38,0,46,24);x.lineTo(24,5);x.bezierCurveTo(8,29,-28,31,-46,0);x.closePath();x.moveTo(-26,-6);x.arc(-30,-6,4,0,-7,true);x.moveTo(-8,-29);x.quadraticCurveTo(4,-44,16,-37);x.lineTo(12,-20);x.closePath()},
crown(x){poly(x,[[-40,32],[-46,-20],[-24,2],[-20,-32],[-8,-2],[0,-42],[8,-2],[20,-32],[24,2],[46,-20],[40,32]]);for(const [a,b] of[[-46,-23],[-20,-35],[0,-44],[20,-35],[46,-23]]){x.moveTo(a+5.5,b);x.arc(a,b,5.5,0,7)}},
paw(x){x.moveTo(0,0);x.bezierCurveTo(24,0,38,40,16,42);x.quadraticCurveTo(0,34,-16,42);x.bezierCurveTo(-38,40,-24,0,0,0);x.closePath();for(const [a,b,r] of[[-34,-3,10.5],[-14,-25,12],[14,-25,12],[34,-3,10.5]]){x.moveTo(a+r,b);x.ellipse(a,b,r,r*1.25,a*.012,0,7)}},
rose(x){for(let i=0;i<5;i++){const a=-Math.PI/2+i*1.2566,c=26*Math.cos(a),s=26*Math.sin(a);x.moveTo(c+19,s);x.arc(c,s,19,0,7)}x.moveTo(20,0);x.arc(0,0,20,0,7)},
bird(x){x.moveTo(-47,-14);x.quadraticCurveTo(-36,-31,-22,-22);x.quadraticCurveTo(-10,-14,2,-14);x.quadraticCurveTo(4,-42,33,-46);x.quadraticCurveTo(34,-24,22,-8);x.quadraticCurveTo(34,2,47,2);x.quadraticCurveTo(44,13,28,15);x.quadraticCurveTo(12,34,-8,28);x.quadraticCurveTo(-32,20,-34,-9);x.closePath();x.moveTo(-26,-14);x.arc(-29,-14,3,0,-7,true)},
hammer(x){x.rect(-6,-16,12,62);poly(x,[[-34,-42],[26,-42],[42,-26],[26,-14],[-34,-14]])},none(){}};
export function charge(x,k,cx,cy,s,c){if(k==='none')return;x.save();x.translate(cx,cy);x.scale(s/100,s/100);x.beginPath();D[k](x);x.lineJoin='round';x.lineWidth=7;x.strokeStyle='#3a2818';x.stroke();x.fillStyle=c;x.fill();if(k==='rose'){x.beginPath();x.arc(0,0,10,0,7);x.fillStyle='rgba(35,22,14,.45)';x.fill()}if(k==='sun'){x.beginPath();x.arc(0,0,22,0,7);x.lineWidth=3;x.stroke()}x.restore()}
export function field(x,d,a,b,W,H){x.fillStyle=a;x.fillRect(0,0,W,H);x.fillStyle=b;x.beginPath();if(d==='pale')x.rect(W/2,0,W/2,H);if(d==='fess')x.rect(0,H/2,W,H/2);if(d==='quarter'){x.rect(W/2,0,W/2,H/2);x.rect(0,H/2,W/2,H/2)}if(d==='stripe')for(let i=1;i<6;i+=2)x.rect(W/6*i,0,W/6,H);if(d==='bend')poly(x,[[0,0],[W*.24,0],[W,H*.76],[W,H],[W*.76,H],[0,H*.24]]);if(d==='chev')poly(x,[[W/2,H*.36],[W,H*.76],[W,H],[W/2,H*.62],[0,H],[0,H*.76]]);if(d==='cross'){x.rect(W*.39,0,W*.22,H);x.rect(0,H*.36,W,H*.22)}if(d==='chief')x.rect(0,0,W,H*.30);x.fill()}
export const DEF={div:'plain',a:'blue',b:'gold',ch:'star',c:'gold',n:1};
export function paint(cv,m=save.shield||DEF){const x=cv.getContext('2d'),W=cv.width,H=cv.height,c=k=>COL[k][1];field(x,m.div,c(m.a),c(m.b),W,H);const S=Math.min(W,H);if(m.n===3)for(const [u,v] of[[.29,.27],[.71,.27],[.5,.66]])charge(x,m.ch,W*u,H*v,S*.31,c(m.c));else charge(x,m.ch,W*.5,H*(m.div==='chief'?.60:.47),S*.62,c(m.c))}
// 방패 모양으로 잘라 그리기
export function shieldPath(x,W,H){x.beginPath();x.moveTo(W*.04,H*.03);x.lineTo(W*.96,H*.03);x.lineTo(W*.96,H*.45);x.quadraticCurveTo(W*.94,H*.80,W*.5,H*.98);x.quadraticCurveTo(W*.06,H*.80,W*.04,H*.45);x.closePath()}
export function shieldOn(cv,m){const x=cv.getContext('2d'),t=document.createElement('canvas');t.width=cv.width;t.height=cv.height;paint(t,m);x.clearRect(0,0,cv.width,cv.height);x.save();shieldPath(x,cv.width,cv.height);x.clip();x.drawImage(t,0,0);x.restore();shieldPath(x,cv.width,cv.height);x.lineWidth=cv.width*.035;x.strokeStyle='#5b3d22';x.stroke()}
export const refresh=m=>{if(m||save.shield)paint(mineCanvas,m||save.shield);else{const x=mineCanvas.getContext('2d');x.fillStyle='#efe4c8';x.fillRect(0,0,512,512);x.strokeStyle='#cdbb90';x.lineWidth=10;x.setLineDash([26,20]);x.strokeRect(56,56,400,400);x.setLineDash([])}mineTex.needsUpdate=true};
// 멀리서 잘 보이는지: same 바탕과 같은 색 · part 일부가 둘째 색에 묻힘 · weak 밝은 색끼리/진한 색끼리 · bare 그림도 무늬도 없음 · ok
export function judge(m){const L=k=>COL[k][2];if(m.ch==='none')return m.div==='plain'||m.a===m.b?'bare':L(m.a)===L(m.b)?'weak':'ok';if(m.c===m.a)return 'same';if(!['plain','chief'].includes(m.div)&&m.c===m.b)return 'part';if(m.n===3&&m.div==='chief'&&m.c===m.b)return 'part';return L(m.c)===L(m.a)?'weak':'ok'}
