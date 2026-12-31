// 잎배만 따로 띄워 보는 시험 화면. 본판에는 없는 파일이다.
// 본판의 stroll.js(그리기·손가락·저장)와 walk.js(하늘·빛)에서 잎배에 필요한 만큼만 옮겼다.
import * as T from './lib/three.module.js'
import {buildTown} from './town/world.js'
import {makeRiver} from './river/play.js'
import {createJournal} from './journal.js'
import {makeField} from './outdoors.js'
const $=id=>document.getElementById(id)
const world=$('world'),reduced=matchMedia('(prefers-reduced-motion:reduce)').matches
let timer
function notify(msg){
 $('toast').textContent=msg;$('toast').hidden=false
 clearTimeout(timer);timer=setTimeout(()=>$('toast').hidden=true,2500)
}
const journal=createJournal(window),field=makeField($('foley'),notify)

const scene=new T.Scene()
scene.background=new T.Color(0xa4d5e6)
scene.fog=new T.FogExp2(0xc6e2e4,.017)
scene.add(new T.HemisphereLight(0xfff9ee,0xcdbbb4,2.06))
const key=new T.DirectionalLight(0xffedcc,2.35)
key.position.set(-10,19,15);key.target.position.set(0,0,5)
key.castShadow=true;key.shadow.mapSize.set(2048,2048)
Object.assign(key.shadow.camera,{left:-19,right:19,top:19,bottom:-19,near:.2,far:60})
key.shadow.bias=-.00023;key.shadow.normalBias=.017
scene.add(key,key.target)
const town=buildTown(scene,true)

// 본판은 여기에 fabrics(내 보자기로 돛 만들기)도 넘긴다. cloth.js 화면이 있어야 해서 뺐다.
const river=makeRiver({scene,THREE:T,ui:$('riverUI'),notify,save:journal.save,cue:field.cue})
const renderer=new T.WebGLRenderer({canvas:world,antialias:true,powerPreference:'high-performance'})
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap
const camera=new T.PerspectiveCamera(50,1,.025,160)
function resize(){
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.5))
 renderer.setSize(innerWidth,innerHeight,false)
 camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix()
}
addEventListener('resize',resize);resize()

const at=e=>[e.clientX/innerWidth,e.clientY/innerHeight]
world.onpointerdown=e=>{world.setPointerCapture(e.pointerId);river.tap(...at(e))}
world.onpointermove=e=>river.move(...at(e))
world.onpointerup=world.onpointercancel=()=>river.up()

river.enter({})
let previous=0,frames=0
function frame(ms){
 const t=ms/1000,dt=Math.min(.1,t-previous);previous=t
 town.update(reduced?0:t)
 river.tick(dt,t,camera,reduced)
 field.frame({x:1.27,z:8.02},'river')
 river.waterImage(renderer,camera)
 renderer.render(scene,camera)
 frames++
 requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
// 자동 시험에서 상태를 읽는 창구: leaf → sail / drift → ducks
window.leafboat={river,record:journal.record,get frames(){return frames}}
