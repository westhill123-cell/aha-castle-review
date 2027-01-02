// A stamp can be reflected about the centre threads. The sign controls orientation,
// so a duck facing right on one side appears facing left on the other.
export function impressions([x,y,shape,dye,mode]){
 const pair=!!mode,quartet=mode===4
 const middleX=pair&&Math.abs(x-256)<=27
 const middleY=quartet&&Math.abs(y-256)<=27
 const stamps=[]
 for(const sx of pair&&!middleX?[1,-1]:[1]){
  for(const sy of quartet&&!middleY?[1,-1]:[1]){
   stamps.push({x:middleX?256:256+(x-256)*sx,y:middleY?256:256+(y-256)*sy,sx,sy,shape,dye})
  }
 }
 return stamps
}
export function foldInfo(marks){
 let paired=0,quads=0
 for(const mark of marks){
  const copies=impressions(mark)
  if(copies.some(s=>s.sx<0))paired++
  if(copies.length===4)quads++
 }
 return {paired,quads,allPaired:!!paired&&paired===marks.length,allQuads:!!quads&&quads===marks.length,
  double:marks.some(m=>m[4]===4)}
}
export function caption(stamp){
 const hits=impressions(stamp)
 const [x,y,id,dye,mode]=stamp
 if(!mode)return '손을 쓱 밀면 무늬가 이어져요.'
 if(hits.length===1)return '이번엔 한 곳에만 찍혔어요.'
 if(hits.length===4)return '네 곳에 찍혔어요! 완성을 눌러 접어 봐요.'
 if(mode===4)return '접는 선에 찍으니 두 곳에 찍혔어요.'
 if(id===4)return x<256?'두 오리가 마주 봐요!':'두 오리가 등을 맞댔어요!'
 return '한 번 찍으니 양쪽에 무늬가 생겼어요.'
}
