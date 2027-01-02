import * as T from '../lib/three.module.js'
import {tau,clamp} from './clay.js'
import {lathe,directions,foot} from './form.js'
import {glaze,grain} from './glaze.js'
function wood(){
 const cv=document.createElement('canvas')
 const n=768;cv.width=cv.height=n
 const c=cv.getContext('2d')
 const g=c.createRadialGradient(n*.32,n*.38,n*.04,n*.50,n*.5,n*.58)
 for(const [at,tint] of [[0,'#e0ad6f'],[.65,'#b46f39'],[.85,'#a75827'],[1,'#713613']])g.addColorStop(at,tint)
 c.fillStyle=g;c.fillRect(0,0,n,n)
 let seed=195
 const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 c.lineCap='round'
 for(let j=0;j<800;j++){
  const v=rnd()*n
  c.strokeStyle=rnd()<.5?'rgba(255,230,169,.103)':'rgba(72,35,17,.134)'
  c.lineWidth=rnd()*2+.3
  c.beginPath()
  const a=rnd()*n-n*.2,b=a+n*rnd()*.94
  for(let x=a;x<b;x+=7)c.lineTo(x,v+Math.sin(.028*x+v*.025)*4+Math.sin(x*.067+v*.013)*.81)
  c.stroke()
 }
 c.translate(n/2,n/2)
 for(let k=0;k<190;k++){
  const a=rnd()*tau,r=80+rnd()*293
  c.lineWidth=rnd()*2.5;c.strokeStyle='rgba(81,31,10,.12)'
  c.beginPath();c.arc(0,0,r,a,a+1.9*rnd());c.stroke()
 }
 for(let r of [90,144,201,255,302,346,355,377]){
  c.strokeStyle='#602916';c.lineWidth=r>340?3:1.6;c.beginPath();c.arc(0,0,r,0,tau);c.stroke()
  c.strokeStyle='#f1c282';c.lineWidth=r>340?2:1;c.beginPath();c.arc(0,0,r+2,0,tau);c.stroke()
 }
 for(let j=0;j<24;j++){
  c.rotate(tau/24)
  if(j%3===0){
   c.fillStyle='#eeb87a';c.strokeStyle='#6f3717';c.lineWidth=3
   c.beginPath();c.arc(0,323,7,0,tau);c.fill();c.stroke()
  }else{
   c.strokeStyle='#73371d';c.lineWidth=3;c.beginPath();c.moveTo(0,333);c.lineTo(0,341);c.stroke()
  }
 }
 const tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace
 return tex
}
function blob(w,z,y,opacity){
 const c=document.createElement('canvas');c.width=c.height=192
 const ctx=c.getContext('2d'),grad=ctx.createRadialGradient(96,96,10,96,96,95)
 grad.addColorStop(0,'rgba(23,7,2,1)');grad.addColorStop(.52,'rgba(32,12,4,.88)');grad.addColorStop(1,'rgba(30,12,1,0)')
 ctx.fillStyle=grad;ctx.fillRect(0,0,192,192)
 const a=new T.Mesh(new T.PlaneGeometry(2,2),new T.MeshBasicMaterial({map:new T.CanvasTexture(c),transparent:true,depthWrite:false,opacity}))
 a.rotation.x=-Math.PI/2;a.scale.set(w,z,1);a.position.y=y
 return a
}
function buildWheel(){
 const wheel=new T.Group(),base=new T.Group()
 const rim=new T.MeshStandardMaterial({color:0x86401e,roughness:.67})
 const brass=new T.MeshStandardMaterial({color:0xe9ac56,roughness:.43,metalness:.28})
 const patina=new T.MeshStandardMaterial({color:0x28534d,roughness:.63})
 const dark=new T.MeshStandardMaterial({color:0x532915,roughness:.73})
 const add=(a,points,mat)=>{
  const mesh=new T.Mesh(new T.LatheGeometry(points.map(x=>new T.Vector2(...x)),96),mat)
  a.add(mesh)
 }
 add(wheel,[[1.22,-.181],[1.40,-.175],[1.493,-.148],[1.515,-.118],[1.512,-.047],[1.493,-.016],[1.48,0]],rim)
 add(wheel,[[1.509,-.113],[1.52,-.106],[1.518,-.087],[1.513,-.086]],brass)
 add(wheel,[[1.511,-.083],[1.517,-.08],[1.517,-.045],[1.506,-.04]],dark)
 const plate=new T.Mesh(new T.CircleGeometry(1.485,112),new T.MeshStandardMaterial({map:wood(),roughness:.76}))
 plate.rotation.x=-Math.PI*.5
 wheel.add(plate)
 add(base,[[1.18,-.414],[1.22,-.4],[1.21,-.376],[1.15,-.345],[1.05,-.32],[.93,-.262],[.93,-.226],[1.11,-.192],[1.12,-.163]],dark)
 add(base,[[1.173,-.358],[1.18,-.345],[1.178,-.317],[1.131,-.309],[1.102,-.31],[1.07,-.29]],patina)
 add(base,[[1.2,-.38],[1.205,-.375],[1.2,-.357],[1.173,-.35]],brass)
 return {base,wheel}
}
function fireBrick(u){
 // Same grains as the slip. Keep a warm, uneven edge under the work.
 const shape=[[1.39,-.179],[1.48,-.163],[1.505,-.13],[1.50,-.091],[1.475,-.039],[1.444,-.018],[1.398,-.006],[1.35,-.004],[.02,-.004],[0,-.004]]
 const geo=new T.LatheGeometry(shape.map(a=>new T.Vector2(...a)),80)
 const plate=new T.ShaderMaterial({
  uniforms:{stone:u.stone,heat:u.heat},
  vertexShader:`varying vec3 p;varying float up;
    void main(){ p=position; up=normal.y; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
  fragmentShader:`uniform sampler2D stone;uniform float heat;varying vec3 p;varying float up;
    void main(){
      vec4 grain=texture2D(stone,p.xz*.53+p.y*.3);
      vec4 coarse=texture2D(stone,p.xz*.23+p.y*.1);
      float edge=smoothstep(1.26,1.52,length(p.xz));
      float border=smoothstep(-.15,-.03,p.y);
      float ash=(grain.r-.52)*.56+(grain.g-.51)*.08+(coarse.r-.5)*.31+(grain.b-1.)*.34;
      vec3 clay=mix(vec3(.31,.117,.073),vec3(.70,.335,.176),up*.51+border*.45);
      clay+=(.62+.48*edge)*ash*vec3(1.,.71,.48);
      clay+=vec3(.22,.135,.05)*edge*border;
      clay+=vec3(.19,.074,.013)*heat*(.41+edge);
      gl_FragColor=vec4(clay,1.);
    }`})
 return new T.Mesh(geo,plate)
}
export function studio(canvas,p){
 const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'high-performance'})
 renderer.outputColorSpace=T.SRGBColorSpace
 renderer.setClearColor(0,0)
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-2,2,2,-2,.1,45)
 const caster=new T.Raycaster(),mouse=new T.Vector2()
 const {base,wheel}=buildWheel()
 const lamp=new T.DirectionalLight(0xffe3c2,2.12);lamp.position.set(-5,6,3)
 const fill=new T.DirectionalLight(0xffdaad,.75);fill.position.set(5,1,-2)
 const sky=new T.HemisphereLight(0xfff6e2,0xf2ae73,1.52)
 const mesh=lathe(p),paint=glaze(grain())
 const body=new T.Mesh(mesh.geometry,paint.material)
 const ground=blob(2.28,1.7,-.411,.78),contact=blob(1,1,.006,.85)
 ground.position.x=.16;contact.renderOrder=1
 const hearthStand=fireBrick(paint.u)
 hearthStand.visible=false
 scene.add(lamp,sky,fill,ground,base,wheel,body,contact,hearthStand)
 let unit=1,cx=1,cy=1,width=1,height=1,tilt=.204
 const camEye=new T.Vector3()
 function updateEye(){
  camEye.set(0,Math.sin(tilt),Math.cos(tilt))
  camera.position.copy(camEye).multiplyScalar(12)
  camera.lookAt(0,0,0);camera.updateMatrixWorld(true)
  paint.u.colEye.value.copy(camEye)
 }
 function size(rect,focusX,originY,scale){
  const w=Math.round(rect.width),h=Math.round(rect.height)
  if(w!==width||h!==height||renderer.getPixelRatio()!==window.devicePixelRatio){
   width=w;height=h
   renderer.setDrawingBufferSize(w,h,window.devicePixelRatio)
  }
  unit=scale;cx=focusX;cy=originY
  camera.left=-cx/unit;camera.right=(w-cx)/unit;camera.top=cy/unit;camera.bottom=(cy-h)/unit
  camera.updateProjectionMatrix();updateEye()
 }
 function model(piece){
  mesh.reshape(piece);paint.tint(piece)
  const r=piece.r[0]
  contact.scale.set(r*1.82,r*1.44,1);contact.position.x=.084
 }
 function ray(x,y){
  mouse.set(x/width*2-1,1-y/height*2)
  body.updateMatrixWorld(true)
  return directions(body,camera,mouse,caster)
 }
 function rot(angle){
  wheel.rotation.y=body.rotation.y=angle
 }
 function kiln(on){
  base.visible=wheel.visible=!on;hearthStand.visible=on
  ground.position.y=on?-.19:-.411
 }
 function render(){renderer.render(scene,camera)}
 function thumbnail(piece){
  const old=[base.visible,wheel.visible,ground.visible,contact.visible]
  base.visible=wheel.visible=ground.visible=contact.visible=false
  render()
  const cv=document.createElement('canvas');cv.width=cv.height=168
  const c=cv.getContext('2d'),d=renderer.getPixelRatio()
  const len=(Math.max(...piece.r)*2>piece.height+.26?Math.max(...piece.r)*2:piece.height+.26)*unit*1.125
  c.drawImage(canvas,(cx-len*.5)*d,(cy-(foot+piece.height*.5)*unit-len*.5)*d,len*d,len*d,0,0,168,168)
  ;[base.visible,wheel.visible,ground.visible,contact.visible]=old;render()
  return cv.toDataURL('image/webp',.87)
 }
 model(p);paint.redraw(p)
 return {paint,model,ray,rot,size,render,kiln,thumbnail,
  get unit(){return unit},get cx(){return cx},get cy(){return cy},
  y(t,piece){return cy-(foot+t*piece.height)*unit*Math.cos(tilt)},
  t(y,piece){return clamp(((cy-y)/unit/Math.cos(tilt)-foot)/piece.height,0,1)},
  tilt(x){tilt=x;updateEye()}
 }
}
