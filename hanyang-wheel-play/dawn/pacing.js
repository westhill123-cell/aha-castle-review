// Only vary the off-screen pixel grid. The CSS stage, ray coordinates,
// science model and shadow directions are shared across all tiers.
// Each activity earns its own relief by missing frames persistently.
export function createPacing(touchRoad=false){
 const pages=new Map()
 let page=null,last=null,level=0
 let elapsed=0,count=0,slow=0,swift=0,bad=0,good=0,warm=0
 function begin(){elapsed=0;count=0;slow=0;swift=0}
 function rest(){
  last=null;bad=0;good=0;warm=1180;begin()
 }
 function observe(now,name,active=true){
  if(!active){rest();return false}
  let current=pages.get(name)
  if(!current){
   current={tier:0,recovered:0,down:0}
   pages.set(name,current)
  }
  const old=level
  if(page!==current){
   page=current;level=current.tier;rest()
  }
  const ms=last===null?0:now-last
  last=now
  // Neither a hidden tab/long interruption nor a burst of catch-up callbacks
  // counts as a run of slow, visible frames.
  if(!ms||ms<2||ms>500){
   rest();last=now
   return old!==level
  }
  if(warm>0){warm-=ms;return old!==level}
  count++;elapsed+=ms
  if(ms>35.9)slow++
  if(ms<23.3)swift++
  if(elapsed<1570)return false
  const fps=count*1000/elapsed
  // Retain the original ceiling and floor. Only the touch journey responds
  // to sustained 30 Hz delivery; never reduce for an isolated long frame.
  const struggling=touchRoad?fps<(level===0?34:28):fps<26&&slow*2>=count
  bad=struggling?bad+1:0
  good=fps>48&&swift>=.897*count?good+1:0
  begin()
  if(bad>=2&&level<2){
   if(page.recovered)page.down++
   page.tier=++level;rest()
  }else if(good>=(touchRoad?5:9)&&level>0&&!page.down){
   // One optimistic recovery, then keep the sustainable setting in this
   // activity if the higher tier immediately starts missing frames again.
   page.recovered++
   page.tier=--level;rest()
  }
  return old!==level
 }
 function ratio(w,h,dpr){
  const base=Math.min(1.65,dpr,Math.sqrt(2250000/(w*h)))
  if(!level)return base
  const floor=Math.min(base,Math.max(.78,Math.min(1,508/Math.min(w,h))))
  return Math.max(floor,base*(level===1?.837:.694))
 }
 return {observe,rest,ratio,get tier(){return level}}
}
export const pacing=createPacing()
