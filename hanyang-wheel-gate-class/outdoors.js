// Voluntary, locally synthesised object sounds. No microphones, files, speech,
// music, network requests or saved audio preference. No audio work when off.
const {sin,cos,exp,abs,pow,PI,min,max,floor}=Math,TAU=2*PI
const clamp=(x,a=0,b=1)=>min(b,max(a,x))
function foley(ctx){
 const rate=24000
 let seed=18444216
 const rng=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const sets={}
 function render(kind,duration,n,paint){
  const kit=sets[kind]=[]
  for(let k=0;k<n;k++){
   const buf=ctx.createBuffer(1,Math.ceil(rate*duration),rate)
   const samples=buf.getChannelData(0)
   // A filtered impact. Low and high cutoffs are in Hz, the envelope is
   // referenced to each contact rather than to the beginning of the buffer.
   function noise(at,life,level,lo,hi,attack=.009,decay=2.7){
    const a=1-exp(-TAU*lo/rate),b=1-exp(-TAU*hi/rate)
    let bass=0,body=0
    const start=floor(at*rate),count=min(samples.length-start,floor(rate*life))
    for(let i=0;i<count;i++){
     const r=rng()*2-1
     body+=(r-body)*b;bass+=(body-bass)*a
     const env=min(i/(attack*rate),1,(count-i)/(rate*min(.4,life*.114)))*exp(-decay*i/count)
     samples[start+i]+=(body-bass)*env*level
    }
   }
   // Resonance of a brief tap, an air bubble or a tiny bird's call.
   function ring(at,life,level,from,to,attack=.002,decay=5,bend=0){
    const start=floor(at*rate),count=min(samples.length-start,floor(rate*life))
    let ph=0
    for(let i=0;i<count;i++){
     const f=i/count,d=from+(to-from)*f+bend*sin(f*PI)
     ph+=TAU*d/rate
     const env=min(i/(attack*rate),1,(count-i)/(rate*.007))*exp(-decay*f)
     samples[start+i]+=sin(ph)*env*level
    }
   }
   paint(noise,ring,k)
   let peak=.01
   for(let j=0;j<samples.length;j++)peak=max(peak,abs(samples[j]))
   for(let j=0;j<samples.length;j++)samples[j]/=peak
   kit.push(buf)
  }
 }
 render('dust',.365,7,(n,r,k)=>{
  // Weight settles at the heel, then the toe brushes a changing patch of grit.
  const slow=.88+rng()*.31,toe=.056+rng()*.052
  n(0,.213*slow,1.15,47,330,.021)
  r(.006,.152,.158,139+18*rng(),74,.012,4.3)
  n(.013,.083,.062,260,2340,.016,3.7)
  n(toe,.184*slow,.495,82,659,.044,2.62)
  for(let j=0;j<12;j++){
   const place=.02+pow(rng(),1.86)*.158
   n(place,.012+rng()*.034,.027+rng()*.029,480,2240,.004)
  }
  if(k%3!==0)n(toe+.041,.162,.094,285,1870,.042)
 })
 render('stone',.242,5,(n,r)=>{
  n(0,.141,1.3,70,411,.007);n(.009,.047,.1,640,2610,.003)
  n(.04,.133,.28,114,748,.014)
  r(.003,.158,.217,181+54*rng(),116,.006)
  r(.049,.059,.068,327,236)
 })
 render('seeds',.45,3,(n,r)=>{
  n(0,.184,.126,620,4412,.056)
  for(let j=0;j<25;j++){
   const off=.055+.29*rng()*rng(),speed=540+rng()*1190
   n(off,.027,.141,472,7110,.001)
   r(off,.021,.132,speed,speed*.89,.0006)
   n(off+.047,.016,.05,1560,6130,.001)
  }
 })
 render('peep',.55,4,(n,r,k)=>{
  const h=2120+414*rng()
  const voice=(t,L,f)=>{
   r(t,L,.49,f,f*.73,.04,1.74,f*.25)
   r(t+.001,L,.04,f*2.017,f*1.48,.029,3.6,f*.49)
   n(t,L,.056,1790,4600,.027)
  }
  voice(.009,.124+.073*rng(),h)
  if(k!==1)voice(.164+rng()*.099,.111+rng()*.06,h*(.94+rng()*.1))
 })
 render('flap',.69,4,(n,r)=>{
  n(0,.48,.48,85,946,.102)
  n(.035,.37,.154,870,5200,.079)
  n(.199,.358,.389,180,1420,.066)
  n(.309,.23,.13,350,2840,.064)
  n(.38,.242,.18,260,3010,.033)
 })
 render('ink',.19,3,(n,r)=>{
  n(0,.109,.62,70,1070,.002)
  n(.003,.041,.127,710,5010,.001)
  r(.001,.119,.275,225+24*rng(),145,.002,6)
  r(.003,.074,.123,642,469)
  n(.086,.098,.16,330,1160,.019)
 })
 render('rub',.293,4,(n,r)=>{
  n(0,.236,.34,125,1520,.052,1.71)
  n(.056,.154,.101,950,3300,.042)
  n(.09,.202,.245,290,940,.056)
 })
 render('paw',1.76,2,(n,r)=>{
  n(.03,.11,.78,86,972,.003)
  n(.075,.062,.32,170,1130,.006)
  n(.17,1.52,.13,145,1100,.262,2)
  for(let j=0;j<9;j++){
   const off=.29+.134*j+rng()*.073
   n(off,.095,.174,64,467,.017)
   n(off+.049,.11,.089,153,1485,.029)
  }
 })
 render('water',.555,5,(n,r)=>{
  n(.003,.184,.65,192,1480,.013)
  n(.034,.404,.24,730,4170,.042)
  for(let j=0;j<13;j++){
   const off=j===0?.02:.05+.365*pow(rng(),1.9)
   const f=j===0?399+120*rng():510+2215*rng()
   r(off,.054+37/f,j===0?.269:.036+.061*rng(),f*.83,f*1.87,.0018,5.2)
   n(off,.07,.09,370,4850,.002)
  }
 })
 render('wing',.744,3,(n,r)=>{
  for(let j=0;j<3;j++){
   const off=.194*j+.01*rng()
   n(off,.2,.64-.11*j,74,1070,.051)
   n(off+.038,.146,.35-.09*j,271,3110,.018)
   n(off+.099,.231,.174,440,3870,.05)
  }
 })
 render('wood',.29,3,(n,r)=>{
  n(0,.114,.49,51,1122,.006)
  r(.005,.12,.2,172,105,.003)
  r(.009,.106,.065,546,453)
  n(.088,.156,.19,158,1280,.03)
 })
 // Nonperiodic overlap of independently scattered grains avoids a repeating
 // noise seam. Different drops appear in the two ears along the stream.
 render('brook',1.76,4,(n,r)=>{
  n(0,1.69,.194,104,1030,.55,.74)
  n(.02,1.54,.06,1091,4222,.74,.8)
  for(let j=0;j<91;j++){
   const off=.1+1.4*rng(),f=401+pow(rng(),1.81)*3550
   const amp=(.002+rng()*.019)*sin(PI*off/1.65)
   r(off,.05+.057*rng(),amp,f*.86,f*1.37,.004,4)
   n(off,.062,amp,302,4910,.013)
  }
  n(.14,1.381,.046,263,2025,.492,.8)
 })
 // One strike of the hollow metal casting. Its inharmonic partials
 // are simultaneous, with a short contact transient and a slow decay.
 render('tint',2.39,2,(n,r,k)=>{
  n(0,.087,.264,720,4490,.0007,5.267)
  n(.003,.236,.028,1316,3665,.007,4.11)
  for(const [f,amp,hold,fall] of [[883,.291,2.33,4.834],[885.94,.094,1.844,4.46],
    [1447.42,.124,1.334,5.76],[2463.69,.073,.778,5.27],[3269.847,.069,.593,5.19],
    [4719.08,.036,.34,4.12],[5893.4,.022,.216,4.97]]){
    r(.0006,hold,amp*(1+.06*k),f*1.00043,f,.0015,fall)
  }
 })
 return sets
}

// The audio clock is independent of frame rate. Steps accumulate real distance,
// so walking against a wall never makes a series of imaginary shoe sounds.
export function makeField(button,notify){
 const AC=window.AudioContext||window.webkitAudioContext
 const nodes=new Set(),last=new Map(),index={}
 let audio,master,kit,enabled=false,quiet=false,leaving=false,generation=0,previous=false
 let mode='',foot=0,stride=0,x,z,tide=0,peep=0
 function paint(){
  button.setAttribute('aria-pressed',String(enabled))
  button.title=enabled?'장터 소리 끄기':'장터 소리 켜기'
  button.setAttribute('aria-label',button.title)
 }
 function fire(key,vol,pan=0,rate=1,delay=0){
  if(!enabled||quiet||!kit||audio?.state!=='running'||nodes.size>=18)return
  const choices=kit[key],at=audio.currentTime+delay
  if(choices===undefined)return
  index[key]=((index[key]??-1)+1)%choices.length
  const s=audio.createBufferSource(),g=audio.createGain()
  s.buffer=choices[index[key]];s.playbackRate.value=rate*(key==='tint'?1:.968+.063*Math.random())
  if(key==='tint')s.bellGain=g.gain
  g.gain.value=vol
  const channel=audio.createStereoPanner?.()
  if(channel){
   channel.pan.value=clamp(pan,-.86,.86)
   s.connect(g).connect(channel).connect(master)
  }else s.connect(g).connect(master)
  nodes.add(s)
  s.onended=()=>{s.disconnect();g.disconnect();channel?.disconnect();nodes.delete(s)}
  s.start(at)
 }
 function apply(){
  quiet=!enabled||document.hidden||leaving||previous
  if(!audio)return
  const at=audio.currentTime,stamp=++generation
  master.gain.cancelScheduledValues(at)
  master.gain.setTargetAtTime(quiet?0:.81,at,.013)
  if(!quiet){tide=0;peep=at+2.13;return}
  // Delayed calls do not leak past a mute, an open book or a tab switch.
  for(const n of nodes)n.stop(at+.062)
  stride=0;mode='';last.clear()
  if(!enabled||document.hidden||leaving){
   setTimeout(()=>{if(stamp===generation&&quiet&&audio?.state==='running')audio.suspend().catch(()=>{})},85)
  }
 }
 function wake(){
  apply()
  if(enabled&&!quiet&&audio?.state==='suspended')audio.resume().catch(()=>{})
 }
 function park(blocked){if(previous===blocked)return;previous=blocked;wake()}
 function cue(key,u=.5,force=1){
  if(!enabled||quiet||!kit)return
  const now=audio.currentTime
  if(key==='stillBell'){
   for(const s of nodes)if(s.bellGain){
    s.bellGain.cancelScheduledValues(now)
    s.bellGain.setTargetAtTime(0,now,.012)
    s.stop(now+.07)
   }
   return
  }
  const span=({tint:.146,water:.12,rub:.155,ink:.084,flap:.174,peep:.52,seeds:.195,paw:2.88,wood:.135,wing:.213})[key]??.12
  if(now-(last.get(key)??-5)<span)return
  last.set(key,now)
  const pan=clamp((u-.5)*1.48,-.78,.78)
  switch(key){
   case 'water':fire('water',.358,pan);break
   case 'flap':fire('flap',.214,pan);break
   case 'ink':fire('ink',.334,pan);break
   case 'rub':fire('rub',.167,pan);break
   case 'paw':fire('paw',.246,pan);break
   case 'tint':fire('tint',.097+.194*clamp(force),pan);break
   case 'wood':fire('wood',.36,pan);break
   case 'wing':
    fire('wing',.295,pan,1,.012)
    fire('water',.28,pan,1.08,.22)
    break
   case 'seeds':
    fire('seeds',.264,pan)
    if(now+.1>peep-1.885)fire('peep',.061,-pan*.67,1,.41+Math.random()*.15)
    peep=now+2.71
    break
   case 'peep':fire('peep',.072,pan);break
  }
 }
 function frame(p,where){
  if(!enabled||quiet||!kit||audio.state!=='running')return
  const now=audio.currentTime
  if(where!==mode){
   mode=where;x=p.x;z=p.z;stride=0;tide=0;peep=now+1.64+2*Math.random()
  }
  const onFoot=where==='street',nearBridge=abs(p.z-6)
  if(onFoot){
   const step=Math.hypot(x-p.x,z-p.z)
   if(step<.34)stride+=step
   else stride=0
   if(stride>.731){
    foot^=1;stride-=.731
    const pavement=nearBridge<2.84||abs(p.z+11.9)<2.91
    const weight=(pavement?.142:.112)*(.82+.29*Math.random())
    fire(pavement?'stone':'dust',weight,foot?.187:-.187,foot?1.023:.954)
   }
   x=p.x;z=p.z
  }
  const wet=where==='river'?1:onFoot?clamp((6.1-nearBridge)/5.82):0
  if(wet>0&&tide<=now){
   const pan=1.28*(Math.random()-.5)
   fire('brook',.085*wet,pan)
   tide=now+.51+.24*Math.random()
  }
  const birds=where==='yard'?1:onFoot?.59*clamp((6.8-Math.hypot(p.x+1.23,p.z-15.5))/5.8):0
  if(birds>0&&now>=peep){
   fire('peep',.073*birds,(Math.random()-.5)*1.24)
   peep=now+3.8+3.96*Math.random()
  }
 }
 async function toggle(){
  if(enabled){enabled=false;paint();apply();return}
  if(!AC){notify('이 기기에서는 소리 없이 산책해요.');return}
  try{
   if(!audio||audio.state==='closed'){
    audio=new AC({latencyHint:'interactive'})
    master=audio.createGain();master.gain.value=0;master.connect(audio.destination)
   }
   enabled=true;paint();const promise=audio.resume()
   if(!kit)kit=foley(audio)
   apply()
   await promise
   if(enabled&&!quiet){
    if(audio.state!=='running')throw Error()
    const spot=document.body.dataset.mode
    if(spot==='street'||spot==='yard')cue('peep',.435)
    else if(spot==='river')cue('water')
    else cue('flap')
   }
  }catch{
   enabled=false;paint();apply()
   notify('장터 소리를 켜지 못했어요. 소리 없이도 놀 수 있어요.')
  }
 }
 paint()
 button.onclick=toggle
 addEventListener('pagehide',()=>{leaving=true;apply()})
 addEventListener('pageshow',()=>{leaving=false;wake()})
 document.addEventListener('visibilitychange',wake)
 return {cue,frame,park,get enabled(){return enabled}}
}
