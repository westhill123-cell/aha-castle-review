// 내 말: 한 번이라도 탄 아이의 말은 훈련장 울타리 옆에 서서 기다린다
// 말 타기(horse.js)와 마을(main.js)이 같은 말 한 마리를 함께 쓴다. 초원과 실험 도구는 여기서 불러오지 않는다
import {ground} from './engine.js';import {me,block} from './player.js';import {S} from './sound.js';import {save,loops,tween,wait} from './core.js';import {puff} from './fx.js';
import {Horse,DATA} from './horsebody.js';import * as HC from './horsecloth.js';
export const NM=['밤톨이','번개','구름이','달빛이'],H=save.horse=Object.assign({},save.horse&&typeof save.horse==='object'?save.horse:{});
if(!NM.includes(H.name))delete H.name;for(const k of['best','lap','jump'])if(!Number.isFinite(H[k]))delete H[k];
// 이름 뒤에 붙는 토씨
export const jo=(w,a,b)=>w+((w.charCodeAt(w.length-1)-44032)%28?a:b);
export const h=new Horse();h.root.visible=false;HC.attach(h,DATA);if(H.cloth&&!HC.valid(H.cloth))delete H.cloth;HC.wear(h,H.cloth);
const X=5,Z=6.9,W=-1.87,P=Math.PI,wall=block({on:false,box:[3.6,6.3,6.5,8.4]}),clamp=(v,a,b)=>Math.max(a,Math.min(b,v));let here=false,ask=false,pt=0;
export const inYard=()=>here&&h.root.visible,head=()=>[X+Math.sin(W)*1.15,ground(X,Z)+1.75,Z+Math.cos(W)*1.15];
// 훈련장 옆에 세우거나(v) 데리고 나간다
export function yard(v=true){ask=v&&!!(H.ride&&H.name);if(!ask){here=wall.on=false;return false}return true}
function stand(){here=wall.on=true;h.root.visible=true;h.tack(4);HC.wear(h,H.cloth);Object.assign(h,{v:0,air:null,jw:0,pitch:0,nod:0,turn:0,look:0,rider:false,rid:0});h.put(X,Z,W,ground(X,Z))}
loops.add(dt=>{if(!ask)return;const d=Math.hypot(me.x-X,me.z-Z);if(!here){if(d>2.6||me.cine)stand();return}
 if(!(h.root.visible=d<38))return;h.lit(X,Z);
 // 가까이 가면 고개를 돌려 아이를 바라본다
 let a=Math.atan2(me.x-X,me.z-Z)-W;a=((a+P)%(2*P)+2*P)%(2*P)-P;const w=d<5.5&&Math.abs(a)<2.5?clamp(a/1.05,-1,1):.18*Math.sin(h.t*.31);h.look+=(w-h.look)*Math.min(1,dt*1.8);h.step(dt)});
const SAY=[n=>`${jo(n,'이','가')} 그대를 알아보고 고개를 끄덕여요. 반가운가 봐요!`,n=>`${jo(n,'이','가')} 귀를 앞으로 쫑긋 세웠어요. 그대 말에 <em>귀를 기울인다</em>는 뜻이에요.`,n=>`${jo(n,'이','가')} 따뜻한 콧김을 후우 내쉬어요. 마음이 편안한 모양이에요.`];
export async function pat(){const k=pt++%SAY.length,p=head();[S.nicker,S.snort,S.snort][k].call(S);puff(p[0],p[1]+.25,p[2],8,'#ffb7c0',.35,.5);tween(1.1,u=>h.nod=.22*Math.sin(P*3*u)*(1-u)).then(()=>h.nod=0);await wait(.7);return SAY[k](H.name)}
