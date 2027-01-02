// 지구의 하루 6 · 정면은 +Z, 몸체 기준 왼쪽은 화면 -X.
// 절대 시각에서 채널을 계산해 녹화, 실시간 재생, 임의 프레임에서 같은 자세가 나온다.
const {min,max,abs,sin,cos}=Math
const limit=(x,l=0,h=1)=>min(h,max(l,x))
const smooth=x=>x*x*(3-2*x)
const ease=(a,b,t)=>smooth(limit((t-a)/(b-a)))
const hold=(a,b,c,d,t)=>ease(a,b,t)*(1-ease(c,d,t))
const mix=(a,b,v)=>a+(b-a)*v
const rest=(x=0,y=0,z=0)=>[1,0,0,0, 0,1,0,0, 0,0,1,0, x,y,z,1]
function compose(A,B) {
  const C=new Array(16)
  for(let i=0;i<16;i+=4){
    const a=B[i],b=B[i+1],c=B[i+2],d=B[i+3]
    for(let j=0;j<4;j++)C[i+j]=A[j]*a+A[4+j]*b+A[8+j]*c+A[12+j]*d
  }
  return C
}
function joint(parent,x,y,z,pitch,yaw,roll){
  const sx=sin(pitch),cx=cos(pitch),sy=sin(yaw),cy=cos(yaw),sz=sin(roll),cz=cos(roll)
  const m=[cz*cy,sz*cy,-sy,0,cz*sy*sx-sz*cx,sz*sy*sx+cz*cx,cy*sx,0,cz*sy*cx+sz*sx,sz*sy*cx-cz*sx,cy*cx,0,0,0,0,1]
  for(let i=0;i<3;i++)m[12+i]=[x,y,z][i]-(x*m[i]+y*m[4+i]+z*m[8+i])
  return compose(parent,m)
}

// 구간 양쪽 속도의 조화 평균을 써서 연결점의 속도를 보존하고 표정이 튀지 않게 한다.
function path(keys){
  const slopes=keys.map((a,i)=>a.map((v,j)=>{
    if(!i||i+1===keys.length||!j)return 0
    const p=keys[i-1],n=keys[i+1]
    const l=(v-p[j])/(a[0]-p[0]),r=(n[j]-v)/(n[0]-a[0])
    return l*r>0?2*l*r/(l+r):0
  }))
  return t=>{
    let i=0
    while(i+2<keys.length&&t>keys[i+1][0])i++
    const a=keys[i],b=keys[i+1],dt=b[0]-a[0],x=limit((t-a[0])/dt),s=smooth(x)
    const values=[]
    for(let j=1;j<a.length;j++)
      values.push(mix(a[j],b[j],s)+dt*x*(1-x)*((1-x)*slopes[i][j]-x*slopes[i+1][j]))
    return values
  }
}
// 음절 시각(초). 채택한 연기의 정렬표와 숨·실제 발음 대조 후 짧은 자음과 감탄사의 시작을 보정했다.
// 아·어·오·우·이·에·으·ㅁ/ㅂ/ㅍ, 숨. 시간은 각 대사 시작 기준이다.
const sounds={
  a:[.94,.02,.26,0],e:[.58,.03,.83,0],o:[.54,.84,.01,0],u:[.35,.99,.00,0],
  i:[.28,.00,.99,0],v:[.74,.30,.11,0],s:[.24,.12,.64,0],m:[0,0,.11,1],_:[0,0,0,0],
  W:[.86,.90,0,0],A:[1,.38,.11,0],b:[.17,.65,0,0]
}
const words={
  intro:'0_ .08a .19v .29a .40e .54o .67o .75_ 1.08_ 1.15v 1.31s 1.46_ 1.53u 1.62_ 1.72a 1.81m 1.91o 2.06i 2.16e 2.29o 2.41_ 3.02_ 3.13v 3.25a 3.40a 3.57i 3.72i 3.81_ 3.96i 4.07u 4.18s 4.24m 4.36a 4.48a 4.58v 4.70a 4.80o 4.94o 5.04_',
  open:'0_ .17v .31i .4i .59_ 1.04_ 1.18a 1.26m 1.36u 1.50s 1.61_ 1.75v 1.9v 1.96m 2.05o 2.18a 2.32o 2.44_',
  wow:'0_ .10b .22W .36A .50A .68b .79_ .99_ 1.15b 1.24i 1.36u 1.47a 1.59m 1.73o 1.87v 2.03o 2.26o 2.42_',
  glow:'0_ .11_ .21v .37v .48_ .55m .66a .77a .85_ .96i 1.04a 1.12m 1.22o 1.36v 1.50o 1.60_ 2.23_ 2.35i 2.49u 2.60s 2.73a 2.82m 2.98a 3.16_ 3.27o 3.42i 3.54e 3.67o 3.8o 3.92_',
  turn:'0_ .09_ .19o .34a .47a .61s .79o .95_ 1.11i 1.27u 1.41s 1.55_ 1.76v 1.9_ 2.04v 2.24i 2.36_ 2.48o 2.58v 2.66m 2.74o 2.86e 3.04o 3.16_',
  dawn:'0_ .09_ .22v .30v .36_ .6_ .71v .82i .96s 1.13a 1.28i 1.44e 1.61e 1.82_ 1.98_ 2.06m 2.19a 2.30e 2.44o 2.57s 2.66m 2.80a 2.90m 3.01i 3.08e 3.20o 3.37o 3.51_',
  spin:'0_ .16i .34u .48a .72_ .88i .99v 1.16e 1.32s 1.44s 1.59o 1.77o 1.9s 2.1v 2.29_ 2.50a 2.67v 2.83i 2.97a 3.09o 3.23e 3.39o 3.52o 3.66_',
  photo:'0_ .09u .22i .29m .40a .50s .62_ .79i .90u 1.04a 1.17i 1.34s 1.48_ 1.57a 1.66m 1.75v 1.84m 1.94o 2.12a 2.25o 2.36_'
}
const lipsAt=Object.fromEntries(Object.entries(words).map(([id,data])=>[id,path(
  data.split(' ').map(s=>[Number(s.slice(0,-1)),...sounds[s.at(-1)]])
)]))

// 자세 채널. B는 높이,몸 회전,기울기,발차기,좌우 이동. H는 턱,고개 돌림,기울기.
// G는 시선, E는 미소, 놀람, 눈웃음, 눈뜸. 양팔은 아래의 좌우 공용 T 자세에서 출발한다.
const idle={
 B:[.022,.08,-.026,.12,0], H:[-.012,-.065,.025],
 G:[0,0],E:[.62,0,0,1]
}
const wait={
 B:[.012,.23,.03,.07,.006],H:[.005,-.18,.078],
 G:[-.05,.03],E:[.74,0,0,1]
}
const wave={
 B:[.035,.08,-.056,.28,0],H:[-.032,-.057,-.084],
 G:[.0,.08],E:[.86,.05,0,1]
}
function cues(begin,end,until,data){
  const result={}
  for(const key in begin)result[key]=path([[0,...begin[key]],...(data[key]||[]),[until,...end[key]]])
  return result
}
const title=cues(wave,idle,3.15,{
 B:[[.60,.066,.063,-.051,.29,-.007],[1.64,-.019,.14,-.035,.15,.011],[2.69,.017,.134,.017,.055,0]],
 H:[[.28,-.055,-.004,-.104],[.85,.04,-.089,-.022],[1.35,-.005,-.07,.035],[2.18,-.10,.15,-.035],[2.49,-.081,.136,-.01]],
 G:[[1.62,0,0],[1.77,.67,.39],[2.53,.59,.28],[2.69,.015,.01]],
 E:[[.60,.94,.02,.92,.21],[.95,.92,0,0,1],[2.18,.32,.36,0,1.08]]
})
const hello=cues(idle,wait,8.24,{
 B:[[.13,-.016,.052,.006,.026,0],[.59,.057,.009,-.068,.28,-.014],[1.10,.065,.043,-.088,.48,-.024],
    [1.73,-.019,.114,.018,.17,.009],[2.15,.055,.047,-.047,.13,.018],[2.94,.028,.015,-.02,.22,-.009],
    [3.63,-.016,.135,.012,.12,.005],[4.47,.039,.36,-.081,.31,.036],[5.40,.025,.183,.03,.16,.005],
    [5.88,.012,.27,-.02,.20,.025],[6.57,.046,.383,-.084,.38,.038],[7.41,-.016,.197,.058,.16,.009],[7.93,.025,.213,.05,.14,0]],
 H:[[.14,.065,-.03,.071],[.42,-.05,-.038,-.104],[.87,-.02,-.018,-.082],[1.14,.018,-.049,.017],
    [1.60,.139,-.16,.006],[1.91,-.055,-.10,-.028],[2.35,-.034,.01,-.106],[2.88,-.017,-.005,-.054],
    [3.28,.067,-.19,.036],[3.71,-.035,-.073,-.032],[4.32,-.092,.193,-.083],[4.65,-.047,.173,-.036],
    [5.07,-.015,-.162,.085],[5.43,.007,-.183,.055],[5.79,-.045,.168,-.014],[6.42,-.091,.237,.016],
    [6.74,-.06,.13,-.021],[7.23,.052,-.205,.017],[7.66,.075,-.119,.047],[7.98,-.061,-.176,.125]],
 G:[[1.14,0,.05],[1.43,-.12,-.4],[1.67,-.096,-.32],[1.80,.02,.08],[3.62,.01,.04],
    [3.80,.73,.31],[4.5,.52,.27],[4.70,-.18,.02],[5.45,-.07,.055],[5.57,.83,.17],[6.57,.75,.23],[6.72,-.29,.07],[7.55,-.09,0],[7.90,-.05,.13]],
 E:[[.38,.90,.08,0,1.02],[.74,.98,0,.97,.13],[1.04,.87,0,0,1],[1.77,.70,.10,0,.98],
    [2.26,.96,.015,.06,.92],[2.61,.99,0,1,.12],[2.96,.80,0,.03,1],[3.60,.82,.08,0,.95],
    [4.25,.37,.37,0,1.08],[4.84,.76,0,0,1],[5.27,.93,0,.18,.90],[5.94,.53,.23,0,1.04],
    [6.55,.39,.3,0,1.09],[7.13,.74,.045,0,1],[7.66,.53,.19,0,.92],[7.99,.68,.085,0,1.07]]
})
const launch=cues(wait,idle,13.5,{
 B:[[.22,-.014,.24,.044,.10,0],[.90,.043,.43,-.057,.39,-.044],[2.11,.02,.37,-.055,.53,-.02],
    [4.92,.051,.43,-.014,.41,-.016],[5.27,.02,.46,.015,.34,0],[5.91,.066,.32,.048,.15,-.036],
    [6.60,.031,.334,.019,.33,-.013],[7.14,-.019,.373,-.075,.29,.016],[7.92,.032,.15,.062,.1,.007],
    [8.38,.036,.166,.078,.15,-.012],[9.05,-.004,.32,-.064,.29,0],[9.59,.046,.40,-.076,.34,.036],
    [10.47,.032,.2,.062,.14,.025],[11.05,.008,.28,-.012,.24,.018],[11.8,.059,.29,-.027,.26,-.018],
    [12.46,-.009,.097,.046,.08,.0],[12.94,.026,.056,.014,.09,.0]],
 H:[[.14,.08,.015,.056],[.53,-.075,.295,-.078],[1.40,-.015,.32,-.056],[4.72,.048,.33,-.035],
    [5.36,.012,.309,-.026],[5.93,-.164,.23,.051],[6.44,-.122,.276,.049],[6.88,-.012,.245,.014],
    [7.14,-.064,.17,-.088],[7.70,-.027,-.128,.080],[8.36,-.045,-.122,.089],
    [9.04,-.084,.191,-.005],[9.63,-.091,.20,-.071],[9.97,-.068,.04,-.014],
    [10.39,-.053,-.189,.108],[10.68,-.029,-.17,.082],[11.17,-.085,.19,.024],
    [11.86,.018,.093,-.043],[12.34,.095,-.167,.028],[12.73,-.043,-.068,-.02],[13.09,-.036,.055,.08]],
 G:[[.12,.72,.035],[.77,.89,.22],[1.63,.83,.09],[4.77,.84,-.016],[5.37,.77,.13],
    [5.68,.81,.37],[6.58,.77,.32],[6.83,.64,.169],[7.23,.62,.08],[7.41,-.28,.004],[7.86,-.08,.012],
    [8.48,-.12,.09],[8.68,.68,.28],[9.51,.77,.36],[9.90,.72,.09],[10.034,-.27,.025],
    [10.69,-.10,.08],[10.83,.72,.25],[11.77,.48,.04],[11.96,-.155,.04],[12.57,-.05,.06]],
 E:[[.81,.21,.32,0,1.08],[4.39,.12,.36,0,1.02],[5.41,.10,.45,0,.95],[5.71,.06,.92,0,1.13],
    [5.98,.05,1,0,1.135],[6.45,.32,.48,0,1.09],[6.87,.43,.31,0,1.03],[7.26,.77,.17,0,1.02],
    [7.98,.94,.015,.06,.93],[8.28,.99,.00,1,.14],[8.57,.74,0,0,1],[9.15,.48,.22,0,1.06],
    [10.10,.45,.24,0,1.04],[10.58,.78,.12,0,.99],[11.04,.46,.23,0,1.05],
    [11.73,.60,.14,0,1],[12.52,.72,.03,.01,1],[13.035,.92,0,.29,.78]]
})
const guide=(id,t,side)=>{
  const body=[...idle.B],head=[...idle.H],eye=[0,0],emotion=[...idle.E]
  let offer=0,curious=0,look=0,nod=0,tilt=0,grin=0
  if(id==='turn'){
    look=hold(.31,.58,2.65,2.96,t)
    offer=hold(.30,.97,2.46,3.38,t)
    tilt=-.096*look
    nod=.09*hold(2.28,2.68,2.76,3.12,t)
  }else if(id==='dawn'){
    curious=hold(.02,.15,.29,.66,t)
    look=hold(.39,.6,1.77,1.98,t)-.59*hold(2,2.19,2.65,2.96,t)
    offer=hold(.44,.79,1.23,1.78,t)-hold(1.97,2.40,2.89,3.6,t)
    tilt=.15*curious-.105*look
    nod=-.10*curious+.09*hold(2.62,2.89,3,3.39,t)
  }else if(id==='spin'){
    look=hold(.45,.67,1.92,2.23,t)
    offer=hold(.15,.86,2.17,3.0,t)
    tilt=-.08*look
    nod=.137*hold(2.32,2.58,2.65,3,t)
  }else if(id==='photo'){
    offer=hold(.10,.68,1.50,2.06,t)
    look=.65*hold(.17,.42,.88,1.15,t)
    tilt=.107*hold(1.05,1.56,1.90,2.33,t)
    grin=hold(2.06,2.20,2.30,2.46,t)
  }
  look*=side; offer*=side
  body[1]=.041+.167*look;body[2]=-.056*offer
  head[0]=-.045+nod;head[1]=-.044+.19*look;head[2]=tilt*side
  eye[0]=.71*look;eye[1]=.24*abs(look)
  emotion[1]=curious;emotion[2]=grin;emotion[3]=1-.85*grin+.13*curious
  return {B:body,H:head,G:eye,E:emotion}
}

function play(source,t){
  const x={}
  for(const k in idle)x[k]=source[k](t)
  return x
}
function blink(scene,clock,id,at){
  const marks=scene==='hello'?[3.90,6.86]:scene==='title'?[1.86,4.54]:scene==='launch'?[.20,2.43,4.18,6.57,9.99,11.97]:[]
  let a=1
  for(const c of marks)a*=1-hold(c-.068,c,c+.031,c+.153,clock)
  if(scene==='explore'){
    const c=({turn:1.63,dawn:1.86,spin:2.29,photo:.69})[id]
    if(c)a*=1-hold(c-.064,c,c+.026,c+.153,at)
  }
  if((scene==='hello'||scene==='title')&&clock>9){
    const c=(clock-9)%11.23
    for(const stamp of [1.89,6.14,6.50,10.46])a*=1-hold(stamp-.068,stamp,stamp+.025,stamp+.14,c)
  }
  return a
}
function acting(scene,clock,id,at,side,pose){
  if(scene==='explore')return guide(id,at,side)
  let v
  if(scene==='hello')v=play(hello,clock)
  else if(scene==='launch')v=play(launch,clock)
  else if(scene==='title')v=play(title,clock)
  else if(pose==='welcome')v=play(title,min(.17,clock))
  else if(pose==='look')v=play(launch,.89)
  else if(pose==='wonder')v=play(launch,5.89)
  else if(pose==='guide')v=play(hello,4.51)
  else v=play(title,3.15)
  if((scene==='title'&&clock>3.15)||(scene==='hello'&&clock>8.24)){
    const z=(clock-(scene==='title'?3.15:8.24))%10.06
    const by=scene==='hello'?.10:0
    const x=hold(.92,1.12,1.9,2.24,z)-.25*hold(4.7,4.92,5.35,5.55,z)+.74*hold(7.2,7.45,8.2,8.47,z)
    v.G[0]+=.73*x;v.G[1]+=(.21-by)*x
    const h=hold(1.08,1.52,1.92,2.59,z)+.82*hold(7.38,7.9,8.26,8.82,z)
    v.H[1]+=.23*h;v.H[0]-=.06*h;v.H[2]-=.06*h
    v.E[1]+=.16*h;v.B[1]+=.052*h
  }
  return v
}
// 태핑하거나 손을 내밀 때 질량중심과 떨어진 발이 늦게 반응한다.
// 왼발/오른발의 당김, 벌림, 회전, 옆으로 이동. 양발을 번갈아 흔드는 루프는 쓰지 않는다.
const welcomeLegs=path([
 [0,.24,.65,.37,-.12,-.05],[.35,.44,.95,.83,-.071,-.034],[.83,.94,.36,.77,.034,.024],
 [1.25,.88,.127,.42,.08,.04],[1.92,.304,.348,.21,-.02,.025],[2.66,.18,.832,.66,-.108,-.021],
 [3.35,.397,.27,.25,.023,0]
])
const helloLegs=path([
 [0,.16,.56,.29,.061,-.022],[.35,.42,.849,.78,-.034,-.016],[.81,.987,.363,.874,-.027,.021],
 [1.21,.784,.073,.534,.022,.013],[1.72,.288,.47,.19,.082,.031],[2.24,.117,.858,.661,.135,.044],
 [2.85,.424,.43,.28,.06,.028],[3.64,.46,.268,.309,-.08,-.034],
 [4.29,.934,.098,.892,-.125,-.049],[4.94,.68,.326,.42,-.077,-.028],
 [5.59,.254,.657,.262,.014,.018],[6.29,.097,.969,.59,.069,.044],
 [7.05,.423,.467,.17,.019,.021],[7.70,.756,.142,.517,-.054,-.028],[8.26,.46,.314,.26,-.018,.0]
])
const launchLegs=path([
 [0,.46,.314,.26,-.018,0],[.195,.612,.402,.28,-.054,.009],[.58,.278,.87,.386,.081,-.018],
 [1.08,.105,.74,.693,.19,-.067],[1.91,.37,.609,.653,.17,-.046],[2.52,.672,.444,.35,.134,-.019],
 [4.74,.47,.194,.367,.019,-.01],[5.59,.63,.259,.494,-.012,-.006],[6.31,.199,.767,.69,.012,.008],
 [7.36,.143,.76,.397,-.067,.023],[8.42,.634,.243,.406,-.033,-.021],
 [8.95,.952,.102,.704,.05,-.048],[9.69,.365,.529,.336,.083,-.033],[10.39,.166,.907,.792,.036,-.022],
 [11.18,.332,.491,.424,-.035,-.036],[11.88,.838,.21,.65,-.081,-.045],[12.76,.304,.663,.792,.078,.039],[13.5,.138,.421,.37,.062,.024]
])
const kicks={title:[.21,.73],hello:[.24,.70],launch:[.48,1.12,1.91,8.85,10.23,11.85,12.62]}
function impulse(scene,c) {
  let response=0
  for (const pulse of kicks[scene]||[]) {
    const u=c-pulse
    // Short compression, coasting, recoil. For the first pulse let the arms gather.
    response+=hold(-.13,.14,.18,.56,u)-.37*hold(-.28,-.12,-.095,.08,u)
  }
  return response
}
function balance(scene,c){
  const title=scene==='title',hello=scene==='hello'
  const legs=title?welcomeLegs:hello?helloLegs:launchLegs
  const idleStart=title?3.21:8.26
  if(scene==='explore'||!scene){
    const gesture=sin(c*1.77)
    return [.416+.241*gesture,.403-.304*gesture,.37+.19*sin(2.34*c),-.095*gesture,0]
  }
  const lower=legs(c)
  if((title||hello)&&c>idleStart){
    const x=c-idleStart,n=ease(0,1.18,x),s=sin(1.28*x+.58),a=sin(.851*x-.52)
    lower[0]+=n*(.14*s+.083*a)
    lower[1]+=n*(.08-.217*s+.03*a)
    lower[2]+=n*(.16+.19*sin(1.35*x+.67))
    lower[3]+=n*(.045*sin(.863*x))
    lower[4]+=n*(.015*a)
  }
  return lower
}
// T 자세 기준의 좌우 공용 손동작. 화면 왼팔의 바깥은 -X, 오른팔은 +X.
// 엄지, 검지, 중지, 약지 굽힘과 검지·중지 간격을 0~1로 보간한다.
const shapes={
  rest:  [.32,.34,.45,.55,.09],
  palm:  [0,.014,.018,.028,.245],
  fist:  [1,1,1,1,0],
  point: [.97,0,1,1,0],
  v:     [1,0,0,1,1],
  thumb: [0,1,1,1,0],
  cup:   [.245,.281,.352,.428,.04]
}
// 외전 각도(수평 0), 팔꿈치 굽힘, 전방 회전, 손바닥 회전,
// 아래팔의 전방 회전, 손목 기울기. 좌우에 같은 값을 사용한다.
const lowered=[-1.134,.15,.071,.922,.084,-.048]
const driftArm=[-1.008,.202,.083,.712,.119,-.065]
const floatArm=[-.904,.317,.128,.508,.134,-.094]
const startArm=[-.664,.387,.146,.345,.151,-.058]
const waveTop=[.072,.52,.044,.325,.052,.035]
const waveOut=[-.136,.196,.054,.192,.047,-.033]
const cheer=[-.533,.939,.061,.04,.193,.028]
const good=[-.591,.807,.068,-.443,.086,-.097]
const invite=[-.641,.542,.174,-.71,.288,.02]
const offer=[-.427,.544,.265,-.891,.196,.066]
const indicate=[-.197,.409,.227,.18,.064,.061]
const trace=[-.095,.382,.218,.24,.025,.059]
const raiseV=[-.019,.638,.042,.155,.065,.038]
const brace=[-1.079,.292,.043,.665,.23,-.093]
function score(...rows){
  const armAt=path(rows.map(([s,p])=>[s,...p]))
  const fingersAt=path(rows.map(([s,p,h='rest'])=>[s,...shapes[h]]))
  const end=rows[rows.length-1][0]
  return time=>{
    const pose=armAt(time)
    // 위팔, 팔꿈치, 손목이 순서대로 움직이고, 마지막 조건에서 양팔이 함께 멎는다.
    const lag=1-ease(end-.24,end,time)
    const follow=armAt(time-.019*lag),finish=armAt(time-.037*lag)
    pose[1]=follow[1]
    pose[4]=follow[4]
    pose[5]=finish[5]
    const fingers=fingersAt(time-.025*lag)
    return {pose,fingers}
  }
}
const curtain=[
 score([0,lowered],[.193,startArm,'palm'],[.432,waveTop,'palm'],[.674,waveOut,'palm'],
       [.96,[-.063,.616,.074,.319,.082,.043],'palm'],[1.45,floatArm,'palm'],[1.88,lowered],
       [2.53,driftArm],[3.13,lowered]),
 score([0,lowered],[.566,driftArm],[1.02,lowered],[1.55,driftArm],[2.24,offer,'cup'],
       [2.65,invite,'cup'],[3.13,lowered])
]
const cabin=[
 // 0.14초 인사. 손목이 꺾이지 않게 팔꿈치로 인사를 하고 자기소개에 맞춰 내린다.
 score([0,lowered],[.126,[-.781,.221,.128,.633,.164,-.071],'cup'],[.312,[-.203,.59,.103,.216,.118,.055],'palm'],
       [.465,waveTop,'palm'],[.659,waveOut,'palm'],[.896,[.046,.534,.053,.343,.058,.039],'palm'],
       [1.148,[-.196,.284,.102,.212,.103,-.033],'palm'],[1.38,[-.516,.443,.23,.319,.175,.067],'palm'],
       [1.824,driftArm],[2.23,floatArm],[2.88,lowered],[3.35,driftArm],[3.76,startArm,'palm'],
       [4.306,floatArm,'palm'],[4.636,driftArm],[4.986,cheer,'fist'],[5.188,cheer,'fist'],
       [5.618,lowered],[6.194,driftArm],[6.85,lowered],[7.353,floatArm,'cup'],
       [7.886,invite,'palm'],[8.25,lowered]),
 // 엄지로 인사에 답하고 지구가 있는 쪽을 가리킨다. 시선이 오른쪽으로 먼저 간다.
 score([0,lowered],[.396,floatArm],[.881,driftArm],[1.281,lowered],
       [1.686,brace,'fist'],[2.004,good,'thumb'],[2.388,[-.421,.551,.042,-.443,.14,-.035],'thumb'],
       [2.658,good,'thumb'],[3.061,driftArm],[3.409,brace,'cup'],[3.747,invite,'cup'],
       [4.194,offer,'cup'],[4.476,[-.354,.572,.185,-.562,.154,.069],'cup'],
       [4.992,driftArm],[5.38,lowered],[5.622,brace,'rest'],[6.012,indicate,'point'],
       [6.352,trace,'point'],[6.68,indicate,'point'],[7.103,startArm,'cup'],
       [7.536,invite,'cup'],[7.886,offer,'palm'],[8.25,lowered])
]
const sunrise=[
 score([0,lowered],[.204,brace,'fist'],[.51,[-.753,.279,.103,.43,.143,-.072],'fist'],
       [.982,[-.615,.246,.06,.601,.088,-.051],'fist'],[1.523,floatArm],[2.188,driftArm],
       [5.15,lowered],[5.53,driftArm],[6.035,startArm,'palm'],[6.41,floatArm,'palm'],
       [6.87,driftArm],[7.412,startArm,'palm'],[7.808,floatArm,'cup'],[8.272,driftArm],
       [8.739,floatArm],[9.224,driftArm],[9.627,lowered],[10.32,driftArm],
       [10.883,startArm,'cup'],[11.298,[-.576,.482,.395,-.412,.262,.034],'cup'],
       [11.694,[-.924,.228,.776,-.13,.475,.025],'cup'],
       [12.007,[-.993,.161,.871,-.064,.542,.008],'cup'],[12.589,driftArm],[12.977,lowered],[13.5,lowered]),
 score([0,lowered],[.209,brace,'fist'],[.53,floatArm,'fist'],[1.149,cheer,'fist'],
       [1.617,startArm,'fist'],[2.219,driftArm],[5.104,driftArm],[5.605,floatArm],
       [5.985,[-.281,.495,.26,-.16,.132,.007],'palm'],[6.379,startArm,'palm'],
       [6.799,floatArm,'cup'],[7.221,offer,'cup'],[7.618,[-.336,.523,.211,-.564,.168,.063],'cup'],
       [8.07,invite,'cup'],[8.45,floatArm],[8.773,startArm],[9.09,trace,'point'],
       [9.47,indicate,'point'],[9.814,[-.31,.331,.241,.275,.092,.012],'point'],
       [10.236,floatArm],[10.715,driftArm],[11.129,offer,'cup'],
       [11.574,[-.854,.282,.819,-.165,.472,.022],'cup'],[11.99,[-.934,.179,.959,-.126,.572,.02],'cup'],
       [12.51,floatArm,'cup'],[12.89,lowered],[13.5,lowered])
]
// 관찰 화면의 뚝딱봇은 기기 방향에 따라 지구 왼쪽이나 오른쪽에 선다.
const cuesNear={
 turn:score([0,lowered],[.432,floatArm],[.831,trace,'point'],
            [1.38,[-.347,.418,.379,.27,.241,.028],'point'],
            [2.022,[-.534,.89,.672,.257,.215,.047],'point'],
            [2.433,indicate,'point'],[3.108,lowered]),
 dawn:score([0,lowered],[.386,brace],[.857,offer,'cup'],[1.428,invite,'cup'],
            [1.883,lowered],[2.565,driftArm],[3.34,lowered]),
 spin:score([0,lowered],[.467,startArm],[.859,trace,'point'],
            [1.392,[-.457,.409,.186,.247,.21,-.034],'point'],
            [1.969,[-.467,.691,.562,.187,.24,.047],'point'],
            [2.291,indicate,'point'],[3.051,lowered]),
 photo:score([0,lowered],[.332,startArm,'palm'],[.676,raiseV,'v'],[1.178,[-.087,.717,.064,.173,.083,.026],'v'],
             [1.707,raiseV,'v'],[2.048,floatArm,'palm'],[2.34,lowered])
}
const cuesFar={
 dawn:score([0,lowered],[.638,driftArm],[1.661,lowered],[2.046,floatArm],[2.441,offer,'cup'],
            [2.928,invite,'cup'],[3.477,lowered]),
 photo:score([0,lowered],[.748,driftArm],[1.362,floatArm],[2.28,lowered])
}
const quiet=score([0,lowered],[.874,driftArm],[1.89,driftArm],[2.874,lowered])
function armsAt(scene,c,line,side,pose){
  const idle=()=>({pose:lowered,fingers:shapes.rest})
  if(scene==='explore'&&Object.hasOwn(cuesNear,line)){
    const near=cuesNear[line](c),far=(cuesFar[line]||quiet)(c)
    return side<0?[near,far]:[far,near]
  }
  const pair=scene==='title'?curtain:scene==='hello'?cabin:scene==='launch'?sunrise:null
  if(!pair){
    if(pose==='welcome')return curtain.map(f=>f(.44))
    if(pose==='look')return sunrise.map(f=>f(.85))
    return [idle(),idle()]
  }
  const actions=pair.map(f=>f(c))
  if(scene==='hello'||scene==='title'){
    // 손을 내리고 기다리되 작은 한숨과 자세 이동을 양팔에 함께 반영한다.
    const dt=max(0,c-(scene==='hello'?8.25:3.13))
    const pulse=ease(0,1.25,dt)*(.5+.5*sin(1.422*dt-.21))
    for(const {pose:a} of actions){
      a[0]+=.058*pulse
      a[1]+=.064*pulse
      a[2]+=.029*pulse
    }
  }
  return actions
}

// 6차 동행 연기. 몸의 방향은 항상 관측 대상이 오른쪽일 때를 기준으로 쓴다.
// 왼쪽을 보아야 하는 경우에는 소품이나 모자 글자를 뒤집지 않고 관절 신호만 교환한다.
const brake=[-.33,.375,.172,.428,.194,.015]
const reachOut=[-.292,.326,.178,-.601,.286,.042]
const pointUp=[.003,.367,.147,.24,.08,.033]
const pointDown=[-.55,.275,.214,.019,.109,-.045]
const glideBack=[-.707,.173,.073,.532,.078,-.07]
const handOver=[-.914,.45,.425,.813,.375,-.041]
const launchArms=[
 score([0,lowered],[.23,brace,'fist'],[.58,glideBack,'fist'],[1.27,brake,'palm'],[1.64,glideBack,'palm'],
       [2.26,floatArm,'cup'],[2.79,driftArm],[3.21,lowered]),
 score([0,lowered],[.23,cheer,'fist'],[.67,[-.19,.44,.25,.19,.189,.012],'fist'],
       [1.06,reachOut,'palm'],[1.37,invite,'cup'],[1.84,indicate,'point'],[2.44,offer,'cup'],[3.06,driftArm])
]
const touchdown=[
 score([0,floatArm],[.435,glideBack,'palm'],[.89,brake,'palm'],[1.38,startArm,'palm'],
       [1.97,brake,'palm'],[2.36,glideBack,'palm'],[2.56,brace,'fist'],[2.87,driftArm],[3.19,lowered]),
 score([0,driftArm],[.33,pointDown,'point'],[.83,reachOut,'palm'],[1.48,offer,'cup'],[1.96,brake,'palm'],
       [2.32,glideBack,'palm'],[2.54,brace,'fist'],[2.84,floatArm,'cup'],[3.18,driftArm])
]
const guideArms=[
 score([0,lowered],[.32,brace],[.79,glideBack],[1.34,driftArm],[1.92,handOver,'cup'],[2.58,floatArm],[3.27,lowered]),
 score([0,lowered],[.23,brace],[.46,offer,'cup'],[.81,trace,'point'],[1.225,pointUp,'point'],
       [1.76,indicate,'point'],[2.23,offer,'cup'],[2.86,invite,'cup'],[3.63,driftArm],[4.32,lowered])
]
const observeArms=[
 score([0,lowered],[.61,driftArm],[1.08,brace],[1.63,glideBack],[2.52,lowered],[3.27,driftArm],[4.30,lowered]),
 score([0,lowered],[.44,driftArm],[.914,offer,'cup'],[1.48,invite,'cup'],[2.13,floatArm,'cup'],
       [2.75,driftArm],[3.27,lowered])
]
const discovery=[
 score([0,driftArm],[.217,brace,'fist'],[.62,brake,'palm'],[1.07,glideBack,'palm'],[1.56,handOver,'cup'],
       [2.13,floatArm,'cup'],[2.78,driftArm],[3.36,lowered]),
 score([0,driftArm],[.22,handOver,'fist'],[.61,reachOut,'palm'],[.99,offer,'cup'],[1.57,invite,'cup'],
       [2.17,pointUp,'point'],[2.68,indicate,'point'],[3.24,offer,'cup'],[3.87,driftArm])
]
const approval=[
 score([0,driftArm],[.28,glideBack],[.60,cheer,'fist'],[.87,floatArm,'fist'],[1.48,driftArm],[2.10,lowered]),
 score([0,lowered],[.21,brace,'fist'],[.47,good,'thumb'],[.782,[-.394,.525,.065,-.443,.111,-.07],'thumb'],
       [1.069,good,'thumb'],[1.384,[-.405,.52,.098,-.414,.125,-.057],'thumb'],
       [1.89,good,'thumb'],[2.16,offer,'cup'],[2.71,lowered])
]
const snapshot=[
 score([0,driftArm],[.43,floatArm,'palm'],[.98,glideBack],[1.66,floatArm],[2.02,driftArm],
       [2.78,handOver,'cup'],[3.42,lowered]),
 score([0,lowered],[.38,startArm,'palm'],[.75,raiseV,'v'],[1.178,[-.087,.717,.064,.173,.083,.026],'v'],
       [1.735,raiseV,'v'],[2.13,[-.101,.698,.072,.186,.087,.032],'v'],[2.52,reachOut,'palm'],[3.03,invite,'cup'],[3.63,lowered])
]
const farewell=[
 score([0,lowered],[.19,floatArm,'palm'],[.413,waveTop,'palm'],[.66,waveOut,'palm'],
       [.944,waveTop,'palm'],[1.26,waveOut,'palm'],[1.621,startArm,'palm'],[1.931,lowered],[2.43,driftArm]),
 score([0,lowered],[.31,handOver,'cup'],[.68,driftArm],[1.03,floatArm],[1.76,brace,'cup'],[2.48,lowered])
]
// 귀환. 지금까지의 자전을 둥근 손동작으로 한 번 더 짚은 뒤
// “우리가 찍은 사진”이라는 안내가 들릴 때 카메라를 보며 V를 만든다.
const cradleHigh=[-.383,.452,.569,-.53,.308,.03]
const cradleLow=[-.961,.133,.79,-.141,.484,.017]
const rememberHands=[
 score([0,driftArm],[.437,offer,'cup'],[.847,cradleLow,'cup'],[1.574,cradleHigh,'cup'],
       [2.38,cradleLow,'cup'],[3.07,cradleHigh,'cup'],[3.654,invite,'cup'],[4.026,driftArm],
       [4.785,glideBack],[5.3,floatArm]),
 score([0,driftArm],[.393,floatArm,'cup'],[.847,cradleHigh,'cup'],[1.574,cradleLow,'cup'],
       [2.38,cradleHigh,'cup'],[3.07,cradleLow,'cup'],[3.624,offer,'cup'],[4.035,driftArm],
       [4.363,startArm,'palm'],[4.659,raiseV,'v'],[4.981,[-.094,.685,.075,.2,.075,.029],'v'],[5.3,raiseV,'v'])
]
const parting=[
 score([0,glideBack],[.391,lowered],[.896,brace,'cup'],[1.115,lowered],[1.484,driftArm]),
 score([0,raiseV,'v'],[.189,waveOut,'palm'],[.438,waveTop,'palm'],[.706,waveOut,'palm'],
       [.977,floatArm,'palm'],[1.214,lowered],[1.47,driftArm])
]
const gestures={remember:rememberHands,part:parting,welcome:curtain,board:cabin,fly:launchArms,land:touchdown,point:guideArms,
 watch:observeArms,wonder:discovery,praise:approval,photo:snapshot,bye:farewell}

// 시간, 시선 x/y, 놀람, 눈웃음, 상승, 몸 기울기, 끄덕임, 고개 기울기, 무릎 교차.
// 눈이 먼저 움직이고 고개와 몸통이 따라간다. 말의 시작과 제스처의 정점은 분리한다.
const still=[0,0,0,0,0,0,0,0,0,0]
const events={
 remember:path([still,[.18,-.39,-.19,.21,0,-.032,.049,.078,.071,.26],
   [.798,.53,.181,.23,0,.03,-.104,-.052,-.066,-.61],[1.485,-.46,.12,.28,0,.013,.104,-.015,.057,.43],
   [2.316,.454,.11,.21,0,-.009,-.072,-.04,-.067,-.55],[3.073,-.393,.103,.156,0,.026,.094,.024,.102,.614],
   [3.546,.029,.02,.04,0,.008,.013,.06,.047,.317],[4.07,.02,-.03,.04,.05,-.047,-.048,.126,.026,-.221],
   [4.591,.018,.021,.129,.01,.043,-.137,-.073,-.063,-.761],[4.973,.009,.028,.05,.927,.032,-.042,-.034,.103,-.249],
   [5.30,.009,.007,.002,.01,.011,.046,-.01,.089,.31]]),
 part:path([still,[.197,0,.023,.041,.03,.021,.043,-.043,.068,.596],
   [.454,0,.03,.024,.899,.047,.096,-.076,.096,-.34],[.794,.01,.058,.021,.03,.023,.007,.027,-.031,-.621],
   [1.112,0,-.24,.007,.925,-.049,-.034,.163,-.035,-.08],[1.416,.01,.07,.036,0,.019,-.041,-.047,.109,.26]]),
 welcome:path([still,[.23,.02,.055,.12,0,.018,-.092,-.08,.062,-.62],
   [.493,0,.02,.05,.78,.062,-.061,-.034,-.126,.38],[.89,0,0,.02,.1,.035,.07,.046,.064,.82],
   [1.47,-.01,-.07,0,0,-.05,.039,.14,-.009,-.38],[1.84,.68,.25,.34,0,.02,-.036,-.038,-.03,-.33],
   [2.42,.69,.27,.21,0,.048,-.086,-.03,-.061,.57],[2.83,0,.02,.06,0,-.029,.038,.08,.12,.24],
   [3.32,0,0,0,0,0,0,0,0,0]]),
 board:path([still,[.4,.04,.04,.14,0,.045,-.04,-.07,-.09,.49],[.755,0,.02,.06,.98,.069,-.088,-.029,-.097,.92],
   [1.04,.01,.06,0,0,.013,-.027,.054,.015,.42],[1.57,0,-.28,0,0,-.044,.066,.169,.01,-.39],
   [2.22,0,.09,.037,0,.05,.038,-.071,-.117,-.85],[2.625,0,.07,0,.988,.034,.018,.028,-.061,-.45],
   [2.98,-.02,0,.09,0,-.005,-.04,-.056,.13,.43],[3.72,.73,.33,.37,0,.028,-.064,-.085,-.042,.62],
   [4.36,.69,.21,.43,0,.052,-.095,-.07,-.03,.79],[4.773,.02,.01,.08,0,.02,.04,.061,.05,-.21],
   [5.34,0,0,0,0,-.002,.06,.007,.113,-.51],[5.684,.81,.26,.32,0,.035,-.007,-.064,.01,-.12],
   [6.42,.76,.25,.21,0,.04,-.061,-.06,0,-.78],[6.92,.08,.09,.08,0,.005,0,.01,.117,-.06],
   [7.54,0,0,.04,0,0,0,0,0,.42],[8.31,0,0,0,0,0,0,0,0,0]]),
 fly:path([still,[.18,.82,.33,.11,0,-.054,.103,.071,.097,.59],[.49,.76,.24,.36,0,.044,-.16,-.059,-.072,-.57],
   [.96,.76,.13,.27,0,.054,-.141,-.086,-.023,-.96],[1.39,.24,.04,.1,0,.011,.08,.064,.058,.47],
   [1.82,.81,.37,.57,0,.017,.08,-.042,.102,.64],[2.18,.8,.45,.98,0,.056,.10,-.11,.083,.15],
   [2.66,.67,.27,.38,0,.017,-.071,-.014,-.045,-.67],[3.17,.131,.08,.21,0,.001,-.036,.011,.127,-.166],
   [3.74,0,.04,.06,.91,.019,.042,-.03,-.01,.41],[4.23,.01,0,.018,0,.009,.056,.029,.021,.127],
   [5.11,.74,.36,.21,0,-.019,-.07,-.086,.012,-.51],[5.87,.79,.31,.29,0,.049,-.086,-.02,.01,-.83],
   [6.47,.01,0,.12,0,.009,.041,.038,.094,-.34],[7.23,.76,.173,.25,0,.03,.076,-.083,-.006,.49],
   [8.2,.66,.09,.21,0,.043,.023,-.017,-.06,.72],[8.56,0,0,0,0,.011,-.04,.05,.07,.28],
   [9.57,0,0,0,0,0,0,0,0,0]]),
 land:path([still,[.18,.42,-.62,.53,0,.047,.099,.07,-.06,.23],[.63,.55,-.43,.48,0,.046,-.14,.111,.013,-.88],
   [1.254,.19,-.28,.29,0,.004,-.045,.052,.045,-.51],[1.63,.54,-.36,.21,0,-.014,.1,.047,.116,.51],
   [2.15,.05,-.27,.22,0,-.026,.022,.091,-.038,.12],[2.45,0,-.17,.04,.73,-.073,0,.165,.035,-.11],
   [2.814,.09,.19,.157,0,.039,-.014,-.086,-.094,.04],[3.2,.58,.12,.15,0,0,.069,.015,.054,.37]]),
 point:path([still,[.129,.93,.32,.44,0,-.032,.111,.046,.04,.23],[.46,.76,.29,.38,0,.019,-.046,-.095,-.134,-.21],
   [.94,.73,.26,.21,0,.052,-.121,-.049,.04,-.79],[1.368,.69,.33,.138,0,.011,-.086,.011,.067,-.43],
   [1.627,.028,.011,.1,0,-.016,-.02,.064,.132,-.17],[2.351,0,.017,.035,0,.03,.101,-.04,.095,.68],
   [2.82,.63,.13,.171,0,.009,-.049,-.044,-.071,.44],[3.782,.48,.079,.094,0,-.026,-.01,.031,-.046,-.236],
   [4.4,.31,.033,.07,0,.006,.009,-.017,.037,.123]]),
 watch:path([still,[.21,.79,.43,.3,0,-.011,.036,-.039,.059,.22],[.77,.61,.23,.173,0,.035,-.077,-.091,-.083,-.5],
   [1.27,.57,.12,.097,0,.02,-.035,.04,.097,-.36],[1.58,.014,.029,.053,0,-.008,.066,.049,.124,.26],
   [2.36,.52,.121,.143,0,.013,-.045,-.07,-.026,.31],[3.33,.45,.04,.08,0,-.012,.016,-.017,.03,-.13]]),
 wonder:path([still,[.111,.66,.56,.24,0,-.054,.04,.032,-.033,.27],[.402,.69,.566,.91,0,.058,.111,-.123,.081,-.67],
   [.74,.47,.47,.97,0,.046,.067,-.13,.083,-.82],[1.21,.66,.32,.52,0,.021,-.096,-.04,-.075,-.42],
   [1.45,.039,.053,.187,0,-.027,-.04,.113,-.105,.07],[1.784,0,.09,.052,.73,.009,.035,-.016,.025,.43],
   [2.02,.71,.361,.417,0,.02,-.076,-.05,.05,.57],[2.627,.61,.29,.143,0,.03,-.068,-.073,-.092,.17],
   [3.43,.51,.12,.126,0,-.011,.067,.01,-.021,-.36],[4,.431,.108,.121,0,.01,.02,0,.04,.13]]),
 praise:path([still,[.21,.11,-.14,.104,0,-.055,.083,.128,.064,.51],[.513,0,.039,0,0,.059,-.08,-.098,-.101,-.24],
   [.84,0,.02,0,.991,.048,-.048,-.064,-.117,-.89],[1.051,.01,0,0,.88,-.028,.019,.12,.024,-.34],
   [1.37,0,.04,0,0,.048,-.051,-.079,.097,.57],[1.91,.22,.094,.11,0,-.017,.031,.041,.124,.16],
   [2.381,.61,.06,.17,0,.011,-.04,.018,-.027,-.21],[2.94,.42,.02,.09,0,0,0,0,0,0]]),
 photo:path([still,[.29,.21,.21,.21,0,-.041,.09,.043,-.051,.34],[.663,.06,.11,.14,0,.055,-.141,-.08,-.06,-.67],
   [1.07,0,.015,.02,0,.027,-.064,.004,.144,-.48],[1.48,.003,0,0,.95,.017,-.029,-.033,.12,.24],
   [1.95,0,0,0,.01,.04,.065,-.02,-.121,.66],[2.46,.36,.061,.13,0,-.009,-.034,.09,-.091,-.248],
   [3.264,.05,0,.03,0,.014,.042,-.03,.009,-.37],[3.834,0,0,0,0,0,0,0,0,0]]),
 bye:path([still,[.39,0,.062,.046,0,.057,.03,-.047,-.13,.6],[.71,.012,.06,.014,.1,.019,-.086,.01,-.068,.39],
   [.99,0,0,.018,.97,.043,-.082,-.015,-.112,-.41],[1.32,0,0,0,0,.019,.047,.026,.022,-.78],
   [1.79,0,-.34,0,.75,-.063,0,.167,.11,-.08],[2.18,0,.079,.081,.04,.016,.027,-.055,.107,.27],
   [2.65,0,0,.007,0,.012,.013,-.01,.03,.16]])
}

// 시선과 표정이 먼저 변하고, 목과 어깨가 새로운 관심 대상을 향한다.
// 전방을 고정 응시하는 지시 인형이 되지 않도록 아이 쪽으로 시선이 돌아온다.
function travel(p){
  const {role,scene,side,e,t,bank,jet,lift}=p
  const track=events[role],look=track(e),head=track(e-.082),torso=track(e-.177)
  const [gx,gy,surprise,grin,up,roll,nod,tilt,cross]=look
  const quietTime=max(0,e-(role==='fly'||role==='board'?9.5:role==='remember'?5.3:4.35))
  const quiet=ease(0,1.3,quietTime),stamp=quietTime%13.73
  const check=hold(.92,1.13,2.05,2.33,stamp)+hold(7.8,8.02,8.86,9.08,stamp)
  const above=scene==='collect'||scene==='lab'||scene==='reveal'
  const interest=role==='watch'||role==='wonder'||role==='point'||role==='praise'
  const target=interest?.47-.59*check:.67*check
  const energy=quiet*(.5+.5*sin(t*1.37))
  const glancing=mix(gx,target,quiet)
  const faceX=above?.27*glancing:glancing
  const faceY=above?.32+gy*.45:gy+.09*quiet*check
  const yaw=(above?.19:1)*mix(head[0],target,quiet),bodyX=(above?.27:1)*mix(torso[0],target,quiet)
  const fidget=sin(t*.82+.54)*.013
  const squeeze=quiet*hold(3.2,3.28,3.55,3.86,stamp)
  let eyeBlink=1
  for(const b of [3.672,8.17,12.936]){
    const c=e%14.79
    eyeBlink*=1-hold(b-.066,b,b+.038,b+.155,c)
  }
  const jump=role==='fly'?hold(.156,.71,1.25,2.02,e):0
  const settle=role==='land'?hold(1.64,2.25,2.47,3.08,e):0
  const swing=limit(cross+.107*sin(t*1.33-.42)+.163*quiet*sin(quietTime*1.13),-1,1)
  const knees=.441+.093*jump-.195*settle+.318*(role==='land'?hold(2.2,2.48,2.53,2.84,e):0)
  const ground=role==='land'?.4:1
  const arms=gestures[role].map((a,i)=>{
    const g=a(e)
    if(scene==='launch'&&role==='fly'&&e>1.02){
      // 비행 중 "우와"와 "파란 띠"에 이어지는 4차의 손길.
      const discovery=sunrise[i](e+3.62),k=ease(1.02,1.79,e)
      for(const key of ['pose','fingers'])g[key]=g[key].map((v,j)=>mix(v,discovery[key][j],k))
    }
    const w=i===0?-1:1
    // 손을 내릴 때 가운과, 손을 올릴 때 헤드셋과 간격을 유지한다.
    // 호흡에 따른 작은 흔들림을 더해도 두 자세 사이에서 갑자기 멎지 않게 한다.
    const down=1-ease(-1.135,-.93,g.pose[0])
    const high=ease(-.24,.02,g.pose[0])
    g.pose[0]+=ease(.12,1.5,e)*(.038*sin(t*1.88+w*.46)+.083*energy+.055*squeeze)+.063*jet
    g.pose[0]+=.065*down-.047*high
    g.pose[1]+=.037*sin(t*1.73-w*.28)+.041*energy+.062*squeeze
    g.pose[2]+=.017*cos(t*1.68+w*.41)
    return g
  })
  if(side<0)arms.reverse()
  const stance=side*swing*ground
  return {
    B:[up+lift,.04*side+.287*bodyX*side+.022*cos(t*1.08),
       side*roll+bank,.09+.31*jump,side*(-.039*swing+.027*sin(t*.86))],
    H:[nod-.13*faceY-.043*quiet*check+.007*sin(t*1.34),side*(.34*yaw-.041),
       side*tilt-.36*bank+fidget],
    G:[side*faceX,faceY],
    E:[limit(.76-.63*surprise+.21*grin+.046*cos(t*.97)),surprise,grin,1-grin*.87+.125*surprise],
    arms,
    balance:[limit(knees+.436*stance),limit(knees-.421*stance),.29+.31*abs(stance)+.18*jump,
      -.058*stance+.023*quiet*sin(t*.94),-.018*stance],
    blink:eyeBlink,thruster:jet,push:jump
  }
}
// 웃옷과 장갑은 각기 다른 장식이 있어도 관절 중심과 운동축은 좌우 대칭이다.
function mirroredArm(base,s,action){
  const [elevation,bend,forward,twist,reach,wrist]=action.pose
  const shoulder=joint(base,s*.355,-.218,.016,.455*twist,-s*forward,s*elevation)
  const elbow=joint(shoulder,s*.613,-.218,.016,.422*twist,-s*reach,s*bend)
  const hand=joint(elbow,s*.877,-.218,.016,.123*twist,-s*.024,s*wrist)
  return [shoulder,elbow,hand]
}
function perform(scene,c,v,jaw,line,side,pose){
  const [lift,yaw,roll,kick,slide]=v.B,[chin,turn,tilt]=v.H
  const actions=v.arms||armsAt(scene,c,line,side,pose)
  const offset=limit((actions[0].pose[0]-actions[1].pose[0])*.79,-1,1)
  const [tuckL,tuckR,apart,lean,sway]=v.balance||balance(scene,c)
  const rise=sin(c*1.39-.2),lag=sin(c*1.39-.93),wake=sin(c*1.39-1.34)
  const thrust=v.thruster??impulse(scene,c)
  const push=v.push??(scene==='launch'?hold(.155,.677,1.96,2.8,c):0)
  const reaction=thrust*(1-push)
  const bodyTurn=lean+.049*(tuckR-tuckL)+.045*push
  const liftX=sway+.013*sin(.71*c),liftY=.022*rise+.030*reaction-.024*(tuckR+tuckL-.86)
  const f=rest(slide*.61+liftX,lift*.79+liftY,.018*cos(.78*c))
  const base=joint(f,0,-.25,0,-.038+.019*lag-.035*kick+.041*reaction-.12*push,yaw+.033*sin(.71*c)+.084*offset,roll+bodyTurn+.015*lag)
  const head=joint(base,0,.2,0,chin+.011*rise+.018*jaw-.02*reaction+.08*push,
                      turn+.008*lag-.04*offset,tilt+.011*lag-.4*bodyTurn)
  const [l,foreL,lh]=mirroredArm(base,-1,actions[0])
  const [r,foreR,rh]=mirroredArm(base,1,actions[1])
  const fingers=actions.flatMap(a=>a.fingers.slice(0,4))
  const spread=actions.map(a=>a.fingers[4])
  const gloves=actions.map(a=>(a.fingers[1]+a.fingers[2]+a.fingers[3])/3)
  // The leading knee gathers first. The free boot lingers, then follows the shin.
  const leg=joint(base,-.148,-.773,0,.213-1.17*tuckL+.042*lag,-.15,-.092-.331*apart+.161*push-.044*tuckL)
  const knee=joint(leg,-.199,-.928,0,.076+.53*tuckL+.025*wake,.01,.047-.097*tuckL)
  const foot=joint(knee,-.242,-1.07,0,.102-.19*tuckL+.106*wake-.06*thrust,-.077,.065+.163*apart-.067*lag)
  const leg2=joint(base,.148,-.773,0,.19-1.13*tuckR-.073*lag,.168,.10+.275*apart+.191*push+.063*tuckR)
  const knee2=joint(leg2,.199,-.928,0,.092+.519*tuckR-.024*wake,-.01,-.041+.089*tuckR)
  const foot2=joint(knee2,.242,-1.07,0,.093-.193*tuckR-.125*wake-.061*thrust,.06,-.059-.166*apart+.051*lag)
  const bones=new Float32Array(224)
  ;[base,head,l,lh,r,rh,leg,foot,leg2,foot2,foreL,foreR,knee,knee2].forEach((matrix,i)=>bones.set(matrix,16*i))
  return {bones,gloves,rise,fingers,spread}
}
// 동작실에서 정면 대칭과 관절의 기준 자세를 따로 비교한다.
function referencePose(bind,sun){
  const bones=new Float32Array(224),I=rest()
  for(let b=0;b<14;b++)bones.set(I,16*b)
  const hand=bind?[0,0,0,0,0]:shapes.rest
  if(!bind){
    for(const [s,indices] of [[-1,[2,10,3]],[1,[4,11,5]]]){
      mirroredArm(I,s,{pose:lowered}).forEach((bone,i)=>bones.set(bone,16*indices[i]))
    }
  }
  const curl=(hand[1]+hand[2]+hand[3])/3
  return {bones,daylight:limit(Number.isFinite(sun)?sun:0),face:[0,0,1,0],mood:[0,.62,0,.38],
    lips:[0,0,0,0],gloves:[curl,curl],fingers:hand.slice(0,4).concat(hand.slice(0,4)),spread:[hand[4],hand[4]]}
}
export function spinup(){
  return ({t=0,level=0,sun=0,pose='idle',speaking=false,scene='',clock=t,line='',at=0,side=1,pilot=null}={})=>{
    if(scene==='bind'||pose==='bind')return referencePose(true,sun)
    if(scene==='rest'||pose==='rest')return referencePose(false,sun)
    const c=Number.isFinite(clock)?max(clock,0):0
    const energy=limit(Number.isFinite(level)?level:0)
    const v=pilot?travel(pilot):acting(scene,c,line,at,side,pose)
    const [gazeX,gazeY]=v.G,[joy,wonder,curve,alert]=v.E
    const [opening,round,wide,squeeze]=speaking&&Object.hasOwn(lipsAt,line)?lipsAt[line](at):[speaking?energy*.64:0,0,0,0]
    const jaw=opening*(.92+.08*energy)
    const {bones,gloves,rise,fingers,spread}=perform(scene,scene==='explore'?at:c,v,jaw,line,side,pose)
    return {bones,daylight:limit(Number.isFinite(sun)?sun:0),
      face:[gazeX,gazeY,alert*(v.blink??blink(scene,c,line,at)),jaw],
      mood:[wonder,joy,+speaking,.38+.07*rise+.45*jaw],lips:[round,wide,curve,squeeze],
      gloves,fingers,spread}
  }
}

