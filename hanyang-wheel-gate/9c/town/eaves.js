// A three-byte coord on a few existing eave triangles. The discs are
// triangle fans already in the release mesh. No change of index buffers,
// gable silhouette, district bounds or moving shadow frustum.
import * as T from '../lib/three.module.js'
import {grainFn} from './merchant.js'
function endRings(source){
 const g=source.geometry,{position:p,fabric:kind,normal}=g.attributes
 const stamp=new Int8Array(p.count*3)
 for(let i=0;i<p.count;i+=3){
  if(p.getY(i)<2.74||Math.abs(normal.getY(i))>.014)continue
  const material=kind.getX(i)
  if(!(material===6||material===0))continue
  const x=p.getX(i),z=p.getZ(i),y=p.getY(i)
  const d1=p.getX(i+1)-x+p.getZ(i+1)-z,d2=p.getX(i+2)-x+p.getZ(i+2)-z
  const h1=p.getY(i+1)-y,h2=p.getY(i+2)-y
  const a=d1*d1+h1*h1,b=d2*d2+h2*h2
  if(Math.abs(a-b)>.0000021||a>.0064)continue
  const r=Math.sqrt(a)
  const id=material===6?
   Math.abs(r-.074)<.0001?1:Math.abs(r-.057)<.0001?2:Math.abs(r-.021)<.0001?3:0:
   Math.abs(r-.062)<.0001?4:Math.abs(r-.043)<.0001?5:0
  if(!id)continue
  const k=i*3,unit=125/(id>=4?.062:.074)
  stamp[k+2]=stamp[k+5]=stamp[k+8]=id
  stamp[k+3]=Math.round(unit*d1);stamp[k+4]=Math.round(unit*h1)
  stamp[k+6]=Math.round(unit*d2);stamp[k+7]=Math.round(unit*h2)
 }
 const attr=new T.Int8BufferAttribute(stamp,3)
 g.setAttribute('axisEnd',attr)
 for(const part of source.children)if(part.isMesh)part.geometry.setAttribute('axisEnd',attr)
}
function architecture(source,{at,paint,block,power},isGate=false){
 if(!isGate)endRings(source)
 paint(source.material,isGate?'distantArch':'eaves',s=>{
  s.uniforms.market=power
  s.fragmentShader='uniform float market;\n'+s.fragmentShader
  if(!isGate){
   s.vertexShader='attribute vec3 axisEnd;varying vec3 seal;\n'+s.vertexShader
   s.fragmentShader='varying vec3 seal;\n'+s.fragmentShader
   at(s,'vertexShader','#include <begin_vertex>','seal=vec3(axisEnd.xy/125.,axisEnd.z);')
  }
  block(s,'color_fragment',`
   vec3 cladding=diffuseColor.rgb;
   vec2 wall=vec2(board.x+board.z,board.y);
   vec3 rough=texture2D(grain,wall*vec2(.269,.653)+board.zx*.244).rgb-.5;
   float eave=0.;
   float inset=0.;
   float enamel=0.;
   if(craft>5.5){
    vec3 firing=texture2D(grain,board.xz*.91).rgb-.5;
    cladding*=vec3(1.01,1.068,1.17)*(1.+dot(firing,vec3(.221,.172,.195)));
    cladding*=1.+.151*rough.x;
    enamel=.093;
   }
   if(craft>.5&&craft<2.5){
    float grainLine=texture2D(grain,vec2(wall.x*2.01,wall.y*.23)).z;
    cladding*=vec3(1.134,1.042,.949)*(.919+.18*grainLine);
   }
   if(craft>2.5&&craft<3.5){
    cladding*=vec3(1.013,1.071,1.138);
    cladding*=1.-.162*smoothstep(2.19,2.63,wall.y);
    eave=.123;
   }
   if(craft>4.5&&craft<5.5)cladding*=1.+dot(rough,vec3(.151,.211,.212));
   `+(isGate?`
    if(craft>4.5&&craft<5.5){
     cladding*=.83+.17*smoothstep(.07,.63,board.y);
     cladding*=vec3(1.087,1.051,1.061);
    }
   `:`
    if(seal.z>.5){
     float r=length(seal.xy);
     float phi=atan(seal.y+.0001,seal.x+.0001);
     if(seal.z<3.5){
      float rim=1.-smoothstep(.016,.107,abs(r-.798));
      float centre=1.-smoothstep(.199,.315,r);
      float angle=smoothstep(-.036,.831,cos(6.*phi));
      float petal=(1.-smoothstep(.052,.171,abs(r-.415-.126*angle)))*smoothstep(.24,.32,r);
      float sun=.52+.3*seal.y-.23*seal.x;
      cladding=vec3(.065,.074,.104)*(.431+.983*sun);
      cladding+=vec3(.234,.21,.19)*(rim+.983*centre+.73*petal)*(.49+.86*sun);
      cladding*=1.-.341*(1.-smoothstep(.03,.09,abs(.63-r)));
      enamel=.164*sun;
      inset=.061*rim;
     }else{
      float swirl=r+.059*sin(4.*phi)*r;
      float grain=.1*sin(24.*swirl)*(.4+.6*seal.y);
      cladding=mix(vec3(.476,.193,.082),vec3(.179,.048,.033),smoothstep(.588,.88,r));
      cladding*=.998+grain+.244*seal.y-.068*seal.x;
      eave=.361;
     }
    }else if(board.y>2.82&&board.y<3.88&&craft<2.51){
     eave=.328;
     cladding*=vec3(1.188,.992,.906)*(1.+.34*rough.y+.219*rough.z);
    }
   `)+`
   diffuseColor.rgb=mix(diffuseColor.rgb,cladding,market);
  `)
  block(s,'opaque_fragment',`
   float toward=clamp(dot(normal,normalize(vViewPosition)),0.,1.);
   vec3 porcelain=vec3(.837,.821,.799)*pow(1.-toward,2.)*enamel;
   vec3 warm=diffuseColor.rgb*vec3(1.027,.843,.791);
   vec3 surface=outgoingLight+warm*eave+porcelain+vec3(inset);
   `+(isGate?`
    float lower=smoothstep(1.69,4.,board.y);
    surface+=mix(vec3(.013,.012,.011),vec3(.009,.008,.012),lower);
    surface+=diffuseColor.rgb*vec3(.151,.124,.108);
    surface=mix(surface,vec3(.246,.354,.429),.022);
   `:`
    surface+=vec3(.013,.016,.019)*smoothstep(2.32,3.17,board.y);
    if(enamel>.01)surface+=vec3(.021,.026,.041)*smoothstep(.12,.6,normal.y);
   `)+`
   outgoingLight=mix(outgoingLight,surface,market);
  `,true)
 })
}
export function eaves(scene,brush){
 architecture(scene.getObjectByName('한옥과 창살'),brush)
 architecture(scene.getObjectByName('단청과 아치 누각'),brush,true)
}

// The original hangers, cloth vertices, arrow and hand-painted icon are
// reused on both sides. The reverse of the hanging sign stays readable.
export function marker(sign,brush,fibres,pores){
 const {paint,at,block,power}=brush
 const seen=new Set()
 sign.traverse(o=>{
  if(!o.isMesh||o.material.isShaderMaterial||seen.has(o.material))return
  const m=o.material;seen.add(m)
  if(m.map){
   paint(m,'clothMarker',s=>{
    Object.assign(s.uniforms,{market:power,fibres,pores})
    s.fragmentShader='uniform float market; uniform sampler2D fibres,pores;\n'+grainFn+s.fragmentShader
    block(s,'map_fragment',`
      vec2 u=vMapUv;
      vec2 b=min(u,1.-u);
      float selvedge=min(b.x,b.y);
      float seam=1.-smoothstep(.001,.005,abs(selvedge-.055));
      float stitching=.54+.46*cos((b.y<b.x?u.x:u.y)*271.);
      float ripple=sin(u.x*21.+.486*sin(u.y*6.))+sin(37.*u.x+3.46*u.y)*.33;
      vec3 rich=mix(texture2D(map,u,-.55).rgb,diffuseColor.rgb,.13);
      // Soften the old horizontal yarn strokes behind the icon. The original
      // anti-aliased glyph and arrow coverage still determine every edge.
      float burgundy=(1.-smoothstep(.024,.071,rich.g))*(1.-smoothstep(.241,.43,rich.r));
      rich=mix(rich,vec3(.162,.014,.054),.76*burgundy);
      float letter=smoothstep(.21,.682,rich.g);
      if(u.y<.443)rich=mix(rich,vec3(.926,.775,.443),.73*letter);
      float textile=.46*thread(u)+.205*(texture2D(fibres,u.yx*vec2(.945,.671)).r-.5);
      rich*=mix(vec3(1.185,.958,.969),vec3(1.059,1.03,1.015),letter);
      rich*=1.+(.096*ripple+textile)*(1.-.85*letter);
      rich*=1.-.2*smoothstep(.928,.981,u.y);
      rich+=vec3(.569,.137,.03)*seam*stitching*.393;
      diffuseColor.rgb=mix(diffuseColor.rgb,rich,market);
    `)
    block(s,'opaque_fragment',`
     vec3 colour=outgoingLight+diffuseColor.rgb*(.182+.096*letter)+vec3(.009,.002,.003);
     outgoingLight=mix(outgoingLight,colour,market);
    `,true)
   })
  }else{
   const band=m.metalness>.1
   paint(m,band?'markerBrass':'markerPost',s=>{
    Object.assign(s.uniforms,{market:power,fibres,pores})
    s.vertexShader='varying vec3 beam;\n'+s.vertexShader
    at(s,'vertexShader','#include <begin_vertex>','beam=position;')
    s.fragmentShader='varying vec3 beam;uniform float market; uniform sampler2D fibres,pores;\n'+grainFn+s.fragmentShader
    block(s,'color_fragment',`
     float spin=atan(beam.x,beam.z);
     vec2 palm=vec2(.136*spin,beam.y*1.591);

    `+(band?`
     float side=sin(spin*27.+beam.y*12.);
     float rim=smoothstep(.011,.028,abs(beam.y));
     vec3 metal=diffuseColor.rgb*vec3(1.44,1.162,1.025);
     metal*=1.+.066*side+.21*rim;
     diffuseColor.rgb=mix(diffuseColor.rgb,metal,market);
    `:`
     vec3 post=diffuseColor.rgb*saw(palm)*vec3(1.348,1.056,.964);
     post*=1.-.263*smoothstep(.243,.31,abs(beam.y));
     diffuseColor.rgb=mix(diffuseColor.rgb,post,market);
    `))
    block(s,'opaque_fragment',`
     float t=max(.0,dot(normal,normalize(vViewPosition)));
     float polish=pow(1.-t,2.);
    `+(band?`
     float shine=pow(max(.0,cos(spin*3.22-.431)),11.);
     vec3 reflected=vec3(1.0,.64,.162)*(.092+.517*shine+.207*polish+.116*rim);
     outgoingLight+=market*reflected;
    `:`
     outgoingLight+=market*(diffuseColor.rgb*vec3(.261,.204,.192)+vec3(.055,.025,.016)*polish);
    `),true)
   })
  }
 })
}
