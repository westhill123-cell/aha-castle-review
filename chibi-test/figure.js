// 종이접기 인물: 한 사람 = 메시 1개·재질 1개. 입·턱·볼·수염·눈꺼풀이 모두 같은 메시의 표정(morph)이라 따로 놀 수 없다
export const KEYS=['a','o','i','smile','blink'];
const V='ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ';
export function script(text){const q=[];let e=0;const add=(k,d)=>{e+=d;q.push([k,e])};for(const c of text.normalize()){const n=c.codePointAt(0)-0xac00;if(n>=0&&n<11172){if([6,7,8].includes(Math.floor(n/588)))add('',.05);const v=V[Math.floor(n/28)%21];add('ㅗㅛㅜㅠㅚㅟ'.includes(v)?'o':'ㅣㅡㅔㅐㅖㅒㅢㅙㅞ'.includes(v)?'i':'a',.135)}else add('',/\s/.test(c)?.05:.24)}add('',.2);return q}
export function make(T,d,mat){
 const n=d.p.length/3,g=new T.BufferGeometry(),at=(k,a,s)=>g.setAttribute(k,new T.BufferAttribute(a,s));at('position',new Float32Array(d.p),3);
 const col=new Float32Array(d.c.length);for(let i=0;i<col.length;i++)col[i]=(d.c[i]/255)**2;at('color',col,3);
 const si=new Uint8Array(n*4),sw=new Float32Array(n*4);for(let i=0;i<n;i++){si[i*4]=d.b[i];sw[i*4]=1}at('skinIndex',si,4);at('skinWeight',sw,4);g.computeVertexNormals();
 g.morphTargetsRelative=true;g.morphAttributes.position=KEYS.map(k=>{const a=new Float32Array(n*3);d.mi.forEach((v,j)=>{for(let c=0;c<3;c++)a[v*3+c]=d.m[k][j*3+c]});return new T.BufferAttribute(a,3)});
 const B=d.J.map((j,i)=>{const b=new T.Bone(),p=d.par[i];b.position.set(...(p<0?j:j.map((v,k)=>v-d.J[p][k])));b.home=b.position.clone();return b});d.par.forEach((p,i)=>p<0||B[p].add(B[i]));
 const root=new T.Group();root.add(B[0]);root.updateMatrixWorld(true);const m=new T.SkinnedMesh(g,mat);m.bind(new T.Skeleton(B),new T.Matrix4());m.castShadow=m.receiveShadow=true;m.frustumCulled=false;root.add(m);
 const w=[0,0,0,0,0],F={root,mesh:m,b:B,d,force:null,mood:'',cues:[],t:0,blink:1.5,say(s){F.cues=script(s);F.t=0},get talking(){return F.cues.length>0},
  step(dt,time){let k='';if(F.cues.length){F.t+=dt;const c=F.cues.find(q=>q[1]>F.t);if(c)k=c[0];else F.cues=[]}if(!F.cues.length&&F.mood)k=F.mood;if(F.force!==null)k=F.force;
   const s=1-Math.exp(-24*dt);KEYS.forEach((q,i)=>{if(q!=='blink')w[i]+=((q===k?(q==='a'&&F.cues.length?.82:1):0)-w[i])*s});F.blink-=dt;if(F.blink<-.14)F.blink=1.6+Math.random()*3;w[4]=F.shut??(F.blink<0?1:0);for(let i=0;i<5;i++)m.morphTargetInfluences[i]=w[i];
   const t=F.cues.length>0,br=Math.sin(time*1.9);if(!F.still){B[1].rotation.x=.012*br;B[2].rotation.set(t?.05*Math.sin(time*5):.015*br,.05*Math.sin(time*.7),t?.05*Math.sin(time*2.3):0);B[5].rotation.x=t?-.22-.16*Math.sin(time*3.1):0;B[3].rotation.x=t?-.05*Math.sin(time*2.2):0}}};
 return F}
export const paper=T=>new T.MeshStandardMaterial({vertexColors:true,flatShading:true,roughness:.92,metalness:0});
// 은은한 스튜디오 조명
export function studio(T,scene,size=1024){scene.background=new T.Color('#e9e2d6');scene.add(new T.HemisphereLight('#fdf8f2','#dccab8',1.75));const k=new T.DirectionalLight('#fff3e4',1.75);k.position.set(-1.7,3.2,2.8);k.castShadow=true;k.shadow.mapSize.set(size,size);Object.assign(k.shadow.camera,{left:-1.6,right:1.6,top:2,bottom:-1,near:.5,far:9});k.shadow.camera.updateProjectionMatrix();k.shadow.radius=6;k.shadow.normalBias=.012;scene.add(k);const r=new T.DirectionalLight('#dfe8f5',.7);r.position.set(2.5,1.6,-1.8);scene.add(r);
 const f=new T.Mesh(new T.CircleGeometry(6,40).rotateX(-Math.PI/2),new T.ShadowMaterial({color:'#8a7358',opacity:.26}));f.receiveShadow=true;scene.add(f);return k}
