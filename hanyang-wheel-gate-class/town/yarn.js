// Several overlapping spools. The bands use local normals, including their
// twist and relief. The original mesh, rolling pivot and dye determine all
// positions and the pigment, including on a return visit with a fresh colour.
export function windings(scene,{paint,power,at,block}){
 const ball=scene.getObjectByName('도르르 실뭉치')
 const line=scene.getObjectByName('옷감집에 닿은 실')
 const dyestuff={value:line.material.color}
 paint(ball.material,'twisted',s=>{
  Object.assign(s.uniforms,{market:power,dyestuff})
  const common='varying vec3 radial; varying mat3 ballAxes;\n'
  s.vertexShader=common+s.vertexShader
  at(s,'vertexShader','#include <begin_vertex>','radial=position;ballAxes=normalMatrix;')
  s.fragmentShader=common+`
    uniform float market;
    uniform vec3 dyestuff;
    vec4 yarnFilament(vec3 ballP,vec3 tangent,float count){
      float wave=count*6.2831853;
      float strand=cos(wave);
      float thread=sin(wave);
      float grain=dot(ballP,vec3(45.72,146.3,74.9))+wave*1.6;
      float twist=sin(grain)*(.056+.025*strand);
      vec3 normalShift=tangent*.32*thread+cross(ballP,tangent)*twist;
      float body=.856+.307*strand-.072*cos(wave*2.)+twist;
      return vec4(normalShift,body);
    }
    void crossing(in vec3 ballP,in vec3 axis,in float bias,in float span,in float phase,
                  inout vec4 row,inout float relief){
      vec3 n=normalize(axis);
      float offset=dot(n,ballP);
      float d=offset-bias;
      float a=abs(d);
      float aa=clamp(fwidth(offset)*.7,.011,.072);
      float edge=smoothstep(span+.014,span+.134,a);
      relief*=.791+.209*edge;
      float weight=1.-smoothstep(span-aa,span+aa,a);
      vec3 tangent=normalize(n-dot(n,ballP)*ballP+vec3(.0001));
      float count=d/.161+phase+.061*sin(dot(ballP,vec3(5.3,-11.46,6.)))
                      +.017*sin(dot(ballP,vec3(14.8,14.2,-8.61)));
      row=mix(row,yarnFilament(ballP,tangent,count),weight);
      relief=mix(relief,1.,weight);
    }
  `+s.fragmentShader
  block(s,'color_fragment',`
    vec3 ballP=normalize(radial);
    vec3 baseline=normalize(vec3(.62,.64,-.681));
    vec4 row=yarnFilament(ballP,normalize(baseline-dot(baseline,ballP)*ballP+vec3(.0001)),
                     asin(clamp(dot(ballP,baseline),-.986,.986))/.167);
    float relief=.876;
    crossing(ballP,vec3(-.41,.812,-.173),.431,.322,.5,row,relief);
    crossing(ballP,vec3(.935,.37,-.406),-.435,.326,.5,row,relief);
    crossing(ballP,vec3(.674,-.772,.103),-.583,.238,.0,row,relief);
    crossing(ballP,vec3(.564,.755,-.334),.121,.321,.5,row,relief);
    crossing(ballP,vec3(-.849,.617,.271),.317,.242,.0,row,relief);
    crossing(ballP,vec3(.162,.97,.263),.207,.239,.0,row,relief);
    float pixel=length(fwidth(ballP));
    float fineWool=1.-smoothstep(.042,.171,pixel);
    float groove=row.w;
    float cord=smoothstep(.61,1.21,groove);
    vec3 pigment=dyestuff;
    vec3 spool=pigment*vec3(1.08,.915,1.)*(groove*relief);
    spool+=vec3(.171,.061,.069)*cord*cord+vec3(.025,.004,.006)*groove;
    vec3 cordColor=mix(pigment*.81,spool,fineWool);
    diffuseColor.rgb=mix(diffuseColor.rgb,cordColor,market);
  `)
  block(s,'normal_fragment_maps',`
    vec3 lay=normalize(ballP+row.xyz*fineWool);
    normal=normalize(mix(normal,normalize(ballAxes*lay),market));
  `)
  block(s,'opaque_fragment',`
    float openFace=clamp(dot(normalize(ballAxes*ballP),normalize(vViewPosition)),0.,1.);
    vec3 fleece=outgoingLight*(1.+.071*cord*fineWool);
    fleece+=vec3(.204,.076,.047)*pow(1.-openFace,3.)*smoothstep(-.63,.53,normal.y);
    fleece+=cordColor*vec3(.031,.017,.008);
    outgoingLight=mix(outgoingLight,fleece,market);
  `,true)
 })
 // The moving 15 mm strand deliberately reuses the street's existing program.
}
