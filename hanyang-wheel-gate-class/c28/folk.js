// A playful reading of the opening of the traditional folk tale. The two
// puppets have different reactions to the same dried fruit. All shapes are new.
import {carved} from './puppets.js'
import {fruit,lattice} from './harvest.js'
const {PI,sin,cos,min,max,sqrt,abs}=Math
const limit=x=>min(1,max(0,x))
const smooth=x=>limit(x)**2*(3-2*limit(x))
const wink=(t,speed=1)=>1-.93*smooth((cos(t*speed*2.1)-.988)*90)
function stripedFriend(T,tools,stage){
 const {g,part,orb,rod,ribbon,glossy,ink,merge}=tools
 const fur=0xf89626,cream=0xffebc9,orange=0xfc9a20,brown=0x461f18
 const root=g(stage,.274,-.317,-.016),neck=g(root,0,.375,.014)
 const chest=g(root)
 orb(chest,fur,0,.126,0,.16,.184,.136)
 orb(chest,cream,0,.127,.067,.124,.153,.086)
 const tail=g(root,.083,.054,-.088)
 ribbon(tail,fur,[[0,0,0],[.14,.046,-.062],[.173,.123,0],[.245,.18,.052],[.282,.158,.074]],.028)
 for(const [x,y,z,s] of [[.127,.038,-.054,-.56],[.164,.102,-.014,-.54],[.21,.164,.031,-1.02]]){
  orb(tail,brown,x,y,z,.028,.012,.029).rotation.z=s
 }
 orb(tail,brown,.286,.158,.073,.039,.032,.036)
 const noggin=g(neck)
 orb(noggin,orange,0,0,0,.226,.193,.18,undefined,48)
 // Stripes painted on the curved forehead. The narrower ends stay on the surface.
 function stripe(x0,y0,x1,y1,width){
  const a=lattice(T,4,17),v=Math.atan2(y1-y0,x1-x0)
  for(let j=0;j<18;j++)for(let i=0;i<5;i++){
   const t=j/17,k=(i/2-1)*width*(.04+sin(.26+2.87*t)**.72)*(1-.5*t)
   let x=x0+(x1-x0)*t-k*sin(v),y=y0+(y1-y0)*t+k*cos(v)
   const r=max(1,sqrt((x/.226)**2+(y/.193)**2))
   x/=r;y/=r
   const z=.18*sqrt(max(.00001,1-(x/.226)**2-(y/.193)**2))
   a.pos.setXYZ(j*5+i,x*1.009,y*1.009,z+.002)
  }
  a.refit();part(noggin,a.mesh,brown,0,0,0)
 }
 stripe(0,.194,0,.082,.019)
 const ears=[],eyes=[],paws=[],brows=[]
 for(const s of [-1,1]){
  const ear=g(neck,s*.157,.128,-.024)
  orb(ear,brown,.013*s,.018,-.008,.068,.074,.046)
  orb(ear,cream,.011*s,.019,.007,.055,.06,.04)
  orb(ear,0xc56c46,.01*s,.021,.019,.036,.043,.034)
  ears.push({s,ear})
  stripe(s*.086,.183,s*.041,.114,.015)
  stripe(s*.227,.016,s*.154,.031,.014)
  stripe(s*.222,-.033,s*.153,-.015,.016)
  stripe(s*.206,-.079,s*.141,-.052,.011)
  const brow=g(neck,s*.088,.064,.147)
  orb(brow,cream,0,0,0,.033,.008,.012);brows.push({brow,s})
  const eye=g(neck,s*.086,.02,.158)
  eye.rotation.y=s*.34
  orb(eye,0xffeccc,0,0,0,.047,.052,.021)
  orb(eye,0x7c401e,-s*.004,-.001,.011,.037,.043,.019,glossy)
  const pupil=g(eye,-s*.004,-.001,.02)
  orb(pupil,0x241b1c,0,0,0,.029,.036,.015,glossy)
  orb(pupil,0xfffdec,-.011,.015,.015,.009,.011,.004,ink)
  orb(pupil,0xffd597,.014,-.012,.015,.004,.005,.002,ink)
  eyes.push({eye,pupil,s})
  const pad=orb(noggin,cream,s*.044,-.061,.146,.071,.049,.052)
  pad.rotation.z=.058*s
  const blush=orb(noggin,0xf06b41,s*.129,-.039,.135,.024,.012,.007)
  blush.rotation.y=s*.65
  for(let i=0;i<3;i++){
   orb(noggin,0x884427,s*(.055+.014*(i===2?2:i)),i%2?-.072:-.057,.197-.0035*i,.0034,.0037,.0028)
   const w=.02*(i-1)
   ribbon(noggin,brown,[[s*.084,-.063+w*.49,.171],[s*.149,-.064+w,.158],[s*(.225-.008*i),-.072+w*1.87,.16]],.002)
  }
  const paw=g(root,s*.137,.16,.106)
  paw.rotation.z=s*.34
  orb(paw,fur,0,.034,0,.051,.084,.054)
  orb(paw,brown,0,.062,0,.047,.014,.053)
  orb(paw,cream,0,.113,.008,.059,.054,.05)
  orb(paw,0xb95544,0,.105,.054,.028,.019,.008)
  for(let i=-1;i<=1;i++)orb(paw,0xcc7354,i*.025,.135-i*i*.009,.049,.009,.009,.006)
  paws.push({s,paw})
 }
 const jaw=g(neck,0,-.105,.16)
 orb(jaw,0x542124,0,-.009,0,.057,.05,.018)
 orb(jaw,0xe5655b,0,-.032,.012,.039,.019,.008)
 for(const s of [-1,1])rod(jaw,0xfffae3,s*.032,.004,.022,.009,.002,.022,undefined,8)
 orb(noggin,brown,0,-.033,.192,.036,.021,.021,glossy)
 orb(noggin,0xffbc92,-.01,-.025,.211,.009,.004,.003)
 const fuzz=g(root,0,.205,.083)
 orb(fuzz,0x16807a,0,0,0,.159,.042,.102)
 orb(fuzz,0xffbf33,0,-.028,.106,.028,.026,.012)
 merge(root)
 function act(t,age,roar,scared,calm,gaze){
  const jump=calm?0:scared*sin(PI*limit(age/.65)),startle=calm?0:scared*sin(min(1,age/.19)*PI)
  const step=calm?0:sin(t*3.34)
  root.position.x=.275+scared*.057-.05*roar
  root.position.y=-.301+step*.005-.047*scared+.111*jump+.028*roar
  root.rotation.y=-.33-.25*scared+.06*roar
  root.rotation.z=.078*(1-roar)-.18*scared+.046*roar*step
  tail.rotation.z=-.12+.25*step+.7*scared
  neck.rotation.z=.084*step+.19*scared-.125*roar
  neck.rotation.y=-.057+gaze*.29+.24*scared
  neck.rotation.x=.073+.094*scared-.2*roar
  jaw.scale.y=.24+.87*roar+.43*scared
  jaw.scale.x=.73+.29*roar-.33*scared
  for(const {s,ear} of ears)ear.rotation.z=s*(-.24+.18*roar-.64*scared-.4*startle)
  for(const {s,brow} of brows){brow.rotation.z=s*(.32*roar-.36*scared);brow.position.y=.075+.014*scared-.012*roar}
  for(const {s,eye,pupil} of eyes){
   eye.scale.y=(calm?1:wink(t+.648))*(1-.32*roar+.142*scared)
   eye.rotation.z=s*.255*roar;pupil.position.x=-s*.004+.009*gaze
   pupil.scale.setScalar(1-.19*scared)
  }
  // A short flinch and an open pose. Leave both eyes and mouth visible
  // after the surprise so the two pupils' reactions are easy to compare.
  const flinch=calm?0:scared*(1-smooth((age-.085)/.286))
  for(const {s,paw} of paws){
   paw.position.x=s*(.147+.044*roar+.006*scared-.059*flinch)
   paw.position.y=.113+roar*.149+scared*(.056+.012*s)+flinch*.071
   paw.position.z=.124+scared*.014+flinch*.073
   paw.rotation.z=s*(-.58-.084*step-.13*roar+.183*scared+.864*flinch)
   paw.rotation.x=.44+.23*scared-.08*flinch
  }
 }
 return {root,act,eyes:eyes.map(e=>e.eye),jaw}
}
function littleOne(T,tools,stage){
 const {g,orb,ribbon,merge,ink,glossy}=tools
 const skin=0xffc593,hair=0x382225,root=g(stage,-.313,-.316,.026),head=g(root,0,.309,.021)
 orb(root,0xc74538,0,.09,0,.143,.148,.112)
 orb(root,0xf9b33a,.022,.099,.034,.132,.124,.104)
 for(const s of [-1,1]){
  const scarf=orb(root,s===1?0x107675:0xf3d896,-.014*s,.14,.078,.155,.037,.049)
  scarf.rotation.z=s*.445
 }
 orb(root,0xbb4c38,-.003,.065,.125,.04,.032,.016)
 orb(head,hair,0,.026,-.009,.16,.142,.136)
 orb(head,skin,0,-.007,.023,.164,.141,.142,undefined,42)
 orb(head,hair,0,.128,-.018,.107,.054,.105)
 orb(head,hair,0,.17,-.022,.047,.053,.048)
 orb(head,0xb72e36,0,.15,-.018,.057,.014,.066)
 for(const s of [-1,1]){
  const fringe=orb(head,hair,.053*s,.099,.075,.072,.026,.051);fringe.rotation.z=-.29*s
  orb(head,skin,s*.158,-.024,.02,.025,.038,.018)
  orb(head,0xed8062,s*.099,-.049,.132,.026,.015,.009).rotation.y=s*.65
 }
 const cry=g(head),smile=g(head),arms=[],tears=[]
 orb(cry,0x7b2d2d,0,-.067,.15,.032,.031,.01)
 orb(cry,0xe66562,0,-.081,.159,.021,.012,.006)
 ribbon(smile,hair,[[-.022,-.061,.157],[0,-.072,.151],[.022,-.061,.157]],.0045)
 for(const s of [-1,1]){
  const x=s*.064
  ribbon(cry,hair,[[x+s*.017,0,.153],[x-s*.016,-.015,.163],[x+s*.022,-.024,.15]],.0052)
  ribbon(cry,hair,[[x-s*.02,.034,.154],[x,.025,.157],[x+s*.018,.022,.15]],.004)
  orb(smile,hair,x,-.003,.155,.015,.022,.009,glossy)
  orb(smile,0xffffff,x-.002,.004,.164,.005,.006,.002,ink)
  const tear=g(head,x+s*.021,-.032,.153)
  orb(tear,0x5ac2cd,0,0,0,.012,.018,.008);orb(tear,0xe8ffff,0,.006,.007,.005,.006,.003)
  tears.push({s,tear})
  const arm=g(root,s*.103,.074,.055)
  orb(arm,0xc33a3c,0,.044,0,.04,.07,.035)
  orb(arm,0xfff0cf,0,.08,0,.041,.019,.039)
  orb(arm,skin,0,.114,0,.034,.036,.033)
  orb(arm,skin,-s*.024,.105,.008,.013,.019,.02)
  arms.push({s,arm})
 }
 merge(root)
 return {root,head,act(t,happy,calm,shown){
  const bounce=calm?0:sin(t*(happy?4.2:8)),amount=happy?.007:.014
  root.position.y=-.304+amount*bounce;root.rotation.y=.32+.26*shown
  cry.visible=!happy;smile.visible=happy
  head.rotation.z=happy?-.106+.055*bounce:.11*bounce;head.rotation.x=happy?.07:-.078-.043*bounce
  smile.scale.y=calm?1:wink(t,1.16)
  for(const {s,arm} of arms){
   arm.rotation.z=-s*(happy?.65:.43+.13*bounce)
   arm.rotation.x=.5+.16*s*bounce
  }
  for(const {s,tear} of tears){
   const age=calm?.28:(t*1.27+s*.215+.5)%1
   tear.visible=!happy
   tear.position.y=-.035-.063*age;tear.scale.setScalar(1.1-.66*age)
  }
 }}
}
function backdrop(T,tools,stage){
 const {g,orb,rod,box,ring,ribbon,merge,ink}=tools
 const frame=g(stage,0,0,-.21),gold=0xf3bc55
 const cloth=document.createElement('canvas');cloth.width=1200;cloth.height=720
 const c=cloth.getContext('2d'),dusk=c.createLinearGradient(0,0,0,720)
 dusk.addColorStop(0,'#172b51');dusk.addColorStop(.52,'#624c80');dusk.addColorStop(.89,'#ef8a65')
 c.fillStyle=dusk;c.fillRect(0,0,1200,720)
 for(let i=0;i<146;i++){
  c.fillStyle=['#fff5d4','#ffd87fcc','#d2edffaa'][i%3]
  const x=600+596*sin(i*6.72),y=223+222*cos(i*17.4)
  c.fillRect(x,y,i%4+1,i%4+1)
 }
 const haze=c.createRadialGradient(526,143,41,526,143,140)
 haze.addColorStop(0,'#fcd78366');haze.addColorStop(1,'#ffe99a00')
 c.fillStyle=haze;c.fillRect(372,0,315,307)
 c.fillStyle='#ffefb5';c.beginPath();c.arc(526,143,54,0,2*PI);c.fill()
 for(let j=0;j<4;j++){
  c.beginPath();c.moveTo(0,720)
  for(let i=0;i<=85;i++)c.lineTo(i*15,380+j*73+84*sin(.14*i+4*j)+45*sin(.33*i+2*j)+15*cos(i*.86))
  c.lineTo(1240,720);c.closePath()
  c.fillStyle=['#594e7d','#384368','#283a58','#102f49'][j];c.fill()
 }
 for(const [x,y,r] of [[392,157,1],[860,196,1.4],[588,356,.6]]){
  c.save();c.translate(x,y);c.scale(r,r);c.strokeStyle='#ffcd9573';c.lineWidth=10;c.lineCap='round';c.beginPath()
  c.moveTo(-42,0);c.bezierCurveTo(79,0,58,0,82,0);c.bezierCurveTo(103,-17,58,-34,63,-12);c.stroke();c.restore()
 }
 const map=new T.CanvasTexture(cloth);map.colorSpace=T.SRGBColorSpace
 const sky=new T.Mesh(new T.PlaneGeometry(1.498,1.048),new T.MeshBasicMaterial({map}))
 sky.position.set(0,-.029,-.15);frame.add(sky)
 const silkWall=new T.Mesh(new T.PlaneGeometry(24,24),new T.ShaderMaterial({
  vertexShader:`varying vec2 v;
   void main(){v=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec2 v;
   void main(){
    vec2 w=vec2(abs(v.x),v.y);
    float silk=.5+.26*cos(w.x*39.+sin(w.y*3.))+.17*cos(45.*w.x+.44)+.07*sin(17.*w.x+w.y);
    float gloss=.15+.85*max(0.,1.-length(w*vec2(.37,.85)));
    float shadow=smoothstep(.55,1.,length(vec2(.93*w.x,w.y*1.3)));
    vec3 color=mix(vec3(.028,.0035,.022),vec3(.18,.013,.037),silk*gloss);
    color*=.53+.57*shadow;
    vec2 p=fract(v*vec2(3.9,4.5)+.5)-.5;
    float star=abs(p.x)+abs(p.y);
    color+=vec3(.36,.137,.027)*smoothstep(.22,.9,silk)*(1.-smoothstep(.063,.071,star))*.45;
    gl_FragColor=vec4(color,1.);
    #include <colorspace_fragment>
   }`
 }))
 silkWall.position.z=-.19;frame.add(silkWall)
 for(const s of [-1,1]){
  box(frame,0x7a2723,s*.639,.05,.077,.112,1.14,.08)
  for(let i=0;i<4;i++){
   const k=orb(frame,i%2===1?0x7e1c2e:0xa12c35,s*(.554+.044*i),.023,.103,.046,.496,.041)
   k.rotation.z=s*.051
  }
  for(let j=0;j<3;j++)orb(frame,gold,s*.591,-.112+.012*j,.115,.092,.009,.052)
  // Twin paper lanterns on the front of the stage.
  const lanternX=s*.76
  rod(frame,gold,lanternX,.326,.11,.0058,.0058,.32)
  rod(frame,0x432826,lanternX,.267,.114,.039,.052,.052)
  orb(frame,0xffc968,lanternX,.183,.118,.081,.101,.082,ink)
  for(const k of [-1,1])orb(frame,0xaa3926,lanternX+k*.059,.186,.131,.026,.086,.063)
  for(let j=0;j<5;j++){
   const r=.082*sqrt(1-((j-2)/3)**2)
   ring(frame,0xdb6228,lanternX,.183+.031*(j-2),.118,r,.0021).rotation.x=PI/2
  }
  rod(frame,0x351d1a,lanternX,.091,.118,.051,.044,.029)
  rod(frame,0xffcf6e,lanternX,.058,.118,.006,.006,.054)
  rod(frame,0xd8482a,lanternX,-.001,.118,.012,.019,.074)
  ribbon(frame,gold,[[s*.627,-.096,.16],[s*.558,-.154,.147],[s*.506,-.188,.099]],.007)
  orb(frame,gold,s*.506,-.19,.094,.018,.021,.019)
 }
 box(frame,0x7b2724,0,.491,.102,1.415,.167,.088)
 for(let j=-4;j<=4;j++){
  orb(frame,j%2?0x9f2132:0xb8252f,j*.151,.423,.118,.079,.055,.042)
  ring(frame,gold,j*.151,.402,.159,.012,.0036)
 }
 for(const h of [.435,.449,.564])box(frame,gold,0,h,.163,1.395,.006,.006)
 const edge=g(stage)
 box(edge,0x563123,0,-.375,.21,1.58,.207,.092)
 box(edge,gold,0,-.292,.21,1.61,.024,.107)
 box(edge,0x7a3026,0,-.263,.21,1.63,.052,.118)
 box(edge,0x12706c,0,-.357,.261,1.48,.09,.014)
 for(let j=-8;j<=8;j++){
  ring(edge,gold,.088*j,-.356,.272,.021,.0038)
  box(edge,0xffdb93,.088*j,-.356,.271,.016,.016,.007).rotation.z=PI/4
 }
 merge(frame);merge(edge)
}
// Each scene is driven by touch. Allow a slow reader to hold any page.
export function theatre(T,root){
 const stage=new T.Group();root.add(stage)
 const tools=carved(T)
 backdrop(T,tools,stage)
 const tiger=stripedFriend(T,tools,stage),baby=littleOne(T,tools,stage)
 const dried=fruit(T,true).group,stick=tools.g(stage)
 stick.add(dried);dried.scale.setScalar(.406)
 tools.rod(stick,0xd9a865,0,-.133,-.025,.0075,.009,.207)
 tools.merge(stick)
 const hem=new T.HemisphereLight(0xfff2e4,0xf7b497,1.73);stage.add(hem)
 const key=new T.DirectionalLight(0xffe4ba,1.92)
 key.position.set(-1.1,1.3,2.3);key.target=stage;stage.add(key)
 const rim=new T.DirectionalLight(0xffc068,1.42)
 rim.position.set(1.7,1.8,-1.5);rim.target=stage;stage.add(rim)
 stage.traverse(k=>k.layers.set(5))
 stage.visible=false
 function pose(t,age,line,place,calm){
  const high=line>=2,roar=line===1?(calm?.83:.69+.26*cos(4*age)):0
  const shy=line<2?0:line===2?.7:smooth((place+.104)*4.31)
  const lift=calm?1:smooth(age*2.65)
  stick.visible=high;stick.position.set(place,-.151-(1-lift)*.32+.006*sin(3.17*t),.246)
  stick.rotation.z=calm?0:.083*cos(3*t)
  tiger.act(t,age,roar,shy,calm,high?max(-1,min(.18,place*4-.91)):-1)
  baby.act(t,high,calm,high?1:0)
 }
 return {stage,pose}
}
