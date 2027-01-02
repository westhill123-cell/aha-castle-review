// Market entrance material pass. The gnomon still points to the original sun.
// The walking camera can keep the daylight past the gate. Shadow frusta and
// picking keep the original matrices. All lighting is restored after each draw.
import * as T from '../lib/three.module.js'
import {canopy,weep} from './sprays.js'
import {eaves,marker} from './eaves.js'
import {merchants} from './merchant.js'
import {edges} from './fleece.js'
import {nest} from './plumage.js'
import {footLight} from './contacts.js'
import {windings} from './yarn.js'
import {coat,fineFibres} from './coat.js'
import {groundPass,smallDetails} from './silt.js'

function paint(material,name,fn){
 const before=material.onBeforeCompile,tag=material.customProgramCacheKey()
 material.onBeforeCompile=function(shader,renderer){
  before.call(this,shader,renderer)
  fn(shader)
 }
 material.customProgramCacheKey=()=>tag+'|autumn-entrance-'+name
}
function at(shader,which,key,insert,before=false){
 const src=shader[which]
 if(src.split(key).length!==2)throw Error('Material anchor '+key)
 shader[which]=src.replace(key,before?insert+'\n'+key:key+'\n'+insert)
}
function block(shader,key,insert,before=false){at(shader,'fragmentShader','#include <'+key+'>',insert,before)}
function seeded(k){return ()=>((k=Math.imul(1664525,k)+1013904223>>>0)/4294967296)}
function atmosphere({scene,sky,fill,key},power){
 // Keep the original sun bearings, size and movement. Use a cool blue upper sky,
 // warm horizon and thinner high clouds with smaller sunlit edges.
 const m=sky.material
 m.uniforms.market=power
 const end='gl_FragColor=vec4(sky+'
 m.fragmentShader=m.fragmentShader.replace(end,`
  if(market>0.){
   float dome=clamp(d.y,0.,1.);
   float wash=smoothstep(.005,.53,pow(dome,.84));
   vec3 air=mix(vec3(1.,.924,.751),vec3(.259,.615,1.0),wash);
   air=mix(air,vec3(.096,.385,.8),smoothstep(.56,.97,dome)*.56);
   float haze=pow(max(0.,dot(d,normalize(source))),9.);
   air+=vec3(.55,.36,.16)*haze;
   vec2 w=p*vec2(1.31,1.32);
   float f=n(w*.83)*.44+n(w*2.6)*.29+n(w*5.4)*.155+n(w*11.7)*.077+n(w*19.3)*.038;
   float layer=smoothstep(.506,.671,f-.103*pow(v,5.))*smoothstep(.055,.19,dome);
   vec3 cumulus=mix(vec3(.84,.857,.946),vec3(1.052,1.027,1.0),smoothstep(.47,.65,f+n(w*9.1)*.09));
   air=mix(air,cumulus,.893*layer);
   sky=mix(sky,air,market*(1.-smoothstep(.962,.988,v))*.96);
  }
  `+end)
 m.fragmentShader='uniform float market;\n'+m.fragmentShader
 const mountains=scene.getObjectByName('산과 숲')
 paint(mountains.material,'ridge',s=>{
  s.uniforms.market=power
  s.vertexShader='varying vec3 ridge;\n'+s.vertexShader
  at(s,'vertexShader','#include <begin_vertex>','ridge=position;')
  s.uniforms.talus=scene.getObjectByName('혜정교 물결').material.uniforms.grain
  s.fragmentShader='varying vec3 ridge; uniform float market; uniform sampler2D talus;\n'+s.fragmentShader
  block(s,'fog_fragment',`
    float h=smoothstep(2.5,19.,ridge.y);
    float band=smoothstep(35.,70.,length(ridge.xz-vec2(0.,5.)));
    // Mineral folds and little dark dashes of trees follow the original ridges.
    vec2 ledge=vec2(dot(ridge.xz,vec2(.132,.083)),ridge.y*.136);
    vec3 pines=texture2D(talus,ledge*.52).rgb-.5;
    vec2 valley=vec2(ledge.x+ledge.y*.29+pines.x*.107,ledge.y*.826);
    vec3 fold=texture2D(talus,valley).rgb-.5;
    vec3 fleck=texture2D(talus,valley*2.9).rgb-.5;
    float ridgeW=.29*pines.x+.231*fold.x+.086*fold.y+.086*fleck.g+.053*fleck.b;
    vec3 hill=mix(vec3(.205,.367,.358),vec3(.348,.535,.704),band);
    hill+=vec3(.092,.105,.131)*h+vec3(.035,.075,.082)*(1.-h);
    hill+=vec3(1.,1.,.89)*ridgeW*(.75-.19*band);
    gl_FragColor.rgb=mix(gl_FragColor.rgb,hill*.758+.242*gl_FragColor.rgb,market);
  `)
 })
}
export function marketLight(env,rim,sign){
 const {scene,key,fill,cam}=env
 const power={value:0}
 const brush={paint,at,block,seeded,power}
 atmosphere(env,power)
 // GROUND
 const ground=scene.getObjectByName('다진 흙길')
 groundPass(ground.material,brush)
 // TREES
 const extra=canopy(scene.getObjectByName('가을 가지의 잎과 바람'),brush)
 extra.push(...weep(scene.getObjectByName('가을 가지의 잎과 바람'),brush))
 extra.push(smallDetails(ground,brush))
 // FRIENDS
 const fibres=fineFibres(seeded)
 coat(scene,brush,fibres)
 windings(scene,brush)
 const castPaws=footLight(scene,power)
 let fluff=null
 function prepareBirds(){
  if(!fluff){
   const yard=scene.getObjectByName('한양 장터 · 닭 가족')
   if(yard){
    nest(yard,brush,fibres)
    fluff=edges(scene,yard,brush)
   }
  }
 }
 // STORES
 merchants(scene,brush,fibres)
 eaves(scene,brush)
 marker(sign,brush,fibres,scene.getObjectByName('혜정교 물결').material.uniforms.grain)
 const warm=new T.Color(0xffede4),zenith=new T.Color(0xccdeff),earth=new T.Color(0xffc199),edge=new T.Color(0xffd5a0)
 const base=scene.onBeforeRender,finish=scene.onAfterRender
 const saved={key:new T.Color(),dome:new T.Color(),soil:new T.Color(),rim:new T.Color(),back:new T.Vector3(),fog:new T.Color()}
 const mist=new T.Color(0xc3dcff),back=new T.Vector3(-8,6.8,-6)
 let lit=false
 scene.onBeforeRender=function(renderer,sceneArg,camera,...rest){
  base.call(this,renderer,sceneArg,camera,...rest)
  const distance=T.MathUtils.smoothstep(camera.position.z,9.6,15.04)
  const q=camera===cam||camera.userData.looking ? .825+.175*distance:0
  power.value=q
  lit=q>0
  for(const mesh of extra)mesh.visible=lit
  prepareBirds()
  fluff?.()
  castPaws()
  if(!lit)return
  saved.key.copy(key.color);saved.dome.copy(fill.color);saved.soil.copy(fill.groundColor)
  saved.rim.copy(rim.color);saved.back.copy(rim.position);saved.fog.copy(scene.fog.color)
  saved.k=key.intensity;saved.f=fill.intensity;saved.r=rim.intensity;saved.haze=scene.fog.density
  key.color.lerp(warm,.18*q)
  key.intensity*=1+.336*q
  fill.color.lerp(zenith,q);fill.groundColor.lerp(earth,.59*q)
  fill.intensity*=1-.397*q
  rim.position.lerp(back,q);rim.color.lerp(edge,q);rim.intensity+=.61*q
  scene.fog.color.lerp(mist,.72*q);scene.fog.density*=1-.231*q
 }
 scene.onAfterRender=function(...args){
  if(lit){
   key.intensity=saved.k;key.color.copy(saved.key)
   fill.intensity=saved.f;fill.color.copy(saved.dome);fill.groundColor.copy(saved.soil)
   rim.intensity=saved.r;rim.position.copy(saved.back);rim.color.copy(saved.rim)
   scene.fog.color.copy(saved.fog);scene.fog.density=saved.haze
   lit=false
  }
  finish.apply(this,args)
 }
 // Run after all 5th-edition actors have been built and before the existing
 // pilot loads. Program preparation only: no drawing, animation or I/O.
 const stage=renderer=>{
  prepareBirds()
  const unique=new Set(),list=new T.Group()
  scene.traverseVisible(o=>{
   if(!o.isMesh||!o.material||unique.has(o.material))return
   unique.add(o.material)
   list.children.push(o)
  })
  renderer.compile(list,cam,scene)
  list.children.length=0
 }
 return stage
}
