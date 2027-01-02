// Original sound effects made from short filtered noise. No music or network.
import {keys} from './clay.js'
import {glyph} from './glyphs.js'
export function effects(button){
 let context,buffer,enabled=false,last=0
 try{enabled=localStorage.getItem(keys.sound)==='1'}catch{}
 function refresh(){
  button.innerHTML=glyph(enabled?'audio':'mute')
  button.setAttribute('aria-label',enabled?'소리 끄기':'소리 켜기')
  button.setAttribute('aria-pressed',String(enabled))
 }
 function start(){
  if(!enabled||document.hidden)return false
  try{
   if(!context){
    context=new AudioContext()
    buffer=context.createBuffer(1,context.sampleRate*2,context.sampleRate)
    const a=buffer.getChannelData(0)
    let seed=314
    for(let i=0;i<a.length;i++)a[i]=((seed=Math.imul(1664525,seed)+1013904223>>>0)/2147483648)-1
   }
   if(context.state==='suspended')context.resume().catch(()=>{})
   return true
  }catch{return false}
 }
 function hit(type){
  if(!start())return
  const s=context.currentTime
  if(['clay','paint'].includes(type)&&s-last<.09)return
  last=s
  const v=context.createBufferSource(),gain=context.createGain(),flt=context.createBiquadFilter()
  v.buffer=buffer
  const [hz,dur,amp,q]=({clay:[360,.135,.18,.8],paint:[1750,.105,.047,1.2],fire:[320,1.8,.3,.8],finish:[2090,.4,.5,28]})[type]||[730,.095,.21,2]
  flt.type='bandpass';flt.frequency.value=hz;flt.Q.value=q
  v.connect(flt);flt.connect(gain);gain.connect(context.destination)
  gain.gain.setValueAtTime(.0001,s);gain.gain.linearRampToValueAtTime(amp,s+(type==='fire'?.22:.012))
  gain.gain.exponentialRampToValueAtTime(.0001,s+dur)
  v.start(s);v.stop(s+dur+.01);v.onended=()=>{v.disconnect();flt.disconnect();gain.disconnect()}
 }
 button.onclick=()=>{
  enabled=!enabled;refresh();try{localStorage.setItem(keys.sound,enabled?'1':'0')}catch{}
  if(enabled)hit('tap')
  else context?.suspend().catch(()=>{})
 }
 document.addEventListener('visibilitychange',()=>{if(document.hidden)context?.suspend().catch(()=>{})})
 refresh()
 return {start,hit}
}