// Floor metres in the existing street, measured against visible mesh surfaces.
// A pin on a finished piece explains the process that made that piece.
const pin=(id,label,x,y,z,dx,dy)=>({id,label,x,y,z,dx,dy})
const place=(view,...pins)=>({view,pins})
export const stops={
 yard:place([-.18,1.33,17.54,-1.28,.35,15.62,46],
  pin('chick','닭 가족',-1.508,.345,15.34,-1.83,-1.35),pin('peck','부리',-.98,.244,15.855,-.1,1.04)),
 cloth:place([1.35,1.43,16.83,4.32,1.36,16.17,49],
  pin('knot','보자기',4.51,1.053,16.414,.98,1.07)),
 garden:place([-1.17,1.61,16.71,-4.61,.83,16.22,48],
  pin('radish','무',-4.55,.95,16.44,-.75,-.54),pin('cucumber','오이',-4.55,.934,15.04,.4,.85)),
 jar:place([1.42,1.36,11.79,4.48,1.25,11.66,46],
  pin('potWheel','물레로 빚기',4.70,.94,10.9,-.63,.68),pin('kiln','가마에 굽기',4.657,.93,12.37,.62,.7)),
 gam:place([-1.76,1.43,11.33,-4.59,1.377,11.474,53],
  pin('fruit','감',-4.57,.942,11.17,-.35,.76),pin('dried','곶감',-4.86,1.805,10.745,.4,.69),pin('awning','차양',-4.39,2.164,11.78,-.58,.42)),
 tale:place([-1.38,1.25,14.77,-2.86,.97,12.74,53],
  pin('tale','다솜이의 약속',-2.776,.841,12.855,1.67,1.13)),
 river:place([5.01,.012,7.088,6.24,-1.036,5.98,47],
  pin('leafBoat','잎배',5.78,-1.09,6.174,.68,1.12),pin('current','물살',6.567,-1.196,6.338,.94,-.31)),
 sun:place([.91,2.48,1.66,0,1.31,0,44],
  pin('sunClock','해시계',.267,1.283,.478,.68,.69),pin('shadow','그림자',-.08,1.335,-.098,-.61,-.76)),
 gate:place([.52,1.51,-4.8,.02,2.33,-9.86,60],
  pin('bar','성문 잠그기',-1.609,1.31,-10.181,-.38,-.84),pin('arch','홍예',1.04,3.47,-9.18,.52,-.5)),
 woodcut:place([-.48,1.46,-23.96,-3.84,1.38,-24.29,48],
  pin('carving','판 새기기',-4.39,2.231,-24.036,-.66,.42),pin('print','그림 찍기',-3.59,1.213,-24.265,1.35,1.4)),
 kites:place([.93,1.5,-23.62,4.04,1.462,-24.372,50],
  pin('kiteHole','방구멍',4.165,1.674,-25.304,-.48,-.75),pin('reel','얼레',3.702,.933,-23.348,.6,-.77)),
 chime:place([.64,1.59,-32.9,.47,2.56,-37.78,51],
  pin('octagon','팔각정',-.834,3.67,-37.475,-.62,.75),pin('chime','물고기 풍경',1.315,2.817,-37.447,.52,.73))
}
export function aim(view,key,d){
 const [x,y,z,X,Y,Z,fov]=stops[key].view
 const ratio=innerWidth/innerHeight
 const center=Math.tan(fov*Math.PI/360)
 const zoom=Math.max(1,(key==='kites'?1.142:key==='gam'||key==='yard'?1.035:.906)/ratio)
 view.position.set(x,y,z)
 view.up.set(0,1,0);view.rotation.order='YXZ';view.lookAt(X,Y,Z)
 view.rotation.y-=d.yaw
 view.rotation.x=Math.min(1.25,Math.max(-1.34,view.rotation.x+d.tilt))
 view.aspect=ratio;view.fov=360/Math.PI*Math.atan(center*zoom);view.zoom=d.scale
 view.updateProjectionMatrix();view.updateMatrixWorld(true)
}
