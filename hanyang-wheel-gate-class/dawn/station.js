// Props shared by the street window and the close-up printing table.
import {TAU,rng} from './atelier.js'
import {block,post,W} from './cedar.js'
const {PI,cos,sin}=Math
const dark=0x4c2418,elm=0x9c4d24,ochre=0xb9612f,black=0x26202a
const gold=0xefab3a,jade=0x126b62,verm=0xb52b18,paper=0xffe2b2
const dyes=[0xb32622,0x17585e,0x233b5d,0xe69122,0x67405a,0x398887,0xe2a134]

export function account(g,w,d,h,c,cover=false){
 block(g,0,h*.46,0,w*.989,h*.91,d*.99,paper,W.hanji,.002)
 for(let k=1;k<4;k++)block(g,.004,h*k*.208,d*.499,w*.933,.0016,.004,0xc8a673,W.cedar)
 for(let s of [0,1])block(g,0,h*s,0,w+.007,.006,d+.006,c,W.hanji,.002)
 if(cover){
  block(g,w*.293,h+.004,-.024,w*.135,.005,d*.689,0xffe3b3,W.hanji)
  for(let i=0;i<5;i++){
   const z=(i-2)*d*.194
   block(g,w*.317,h+.007,z*.511,w*.049,.003,d*.027,0x674523)
   block(g,-w*.49,h*.509,z,.009,h+.012,.007,0xffe4bc,W.hanji)
   block(g,-w*.465,h+.005,z,.038,.006,.005,0xffe4bc,W.hanji)
  }
  block(g,-w*.431,h+.004,0,.005,.006,d*.791,paper,W.hanji)
 }
}

export function brushes(g,seed,full=false){
 const r=rng(seed)
 // A crackled blue-green cup. Bristles point up in the resting pot.
 const R=[.069,.073,.074,.083,.081,.087,.089,.092,.082,.076,.039,.001]
 const H=[0,.013,.022,.039,.217,.234,.248,.255,.261,.247,.107,.105]
 g.lathe(full?32:14,R.length-1,W.jade,(v,i)=>[R[i],H[i],[0x5a3a26,0x4e7858,0x356260,0x559982,0x97c3a2,0x3c857c,jade,gold,jade,0x315553,0x1a211f,0x140e0b][i]])
 for(let i=0;i<(full?5:4);i++){
  const a=TAU*i/5,t=i%2
  const w=.009+r()*.004
  g.at([.023*cos(a),.186,.024*sin(a)],[.32*sin(a),0,-.329*cos(a),'XYZ'],1,()=>{
   const L=.242+r()*.174
   post(g,0,0,0,w,L,.52>r()?ochre:0x4c2016,W.cedar,full?10:6)
   post(g,0,L,0,w+.002,.038,black,W.iron,7)
   post(g,0,L+.013,0,w+.004,.006,gold,W.gilt,7)
   g.lathe(full?12:6,5,W.cedar,(v,j)=>[w*[.916,1.284,1.34,1.05,.59,.07][j],L+.037+v*(t?.061:.077),t?0xe6c192:0x442525,1.-v*.469,.011*v*v])
  })
 }
}
export function inkstone(g){
 block(g,0,.016,0,.254,.037,.153,black,W.iron,.01)
 block(g,0,.029,0,.242,.035,.14,0x403647,W.iron,.01)
 g.bulb(.059,.047,0,.051,.005,.058,0x100b16,18,5,W.iron)
 g.at([-.052,.078,0],[0,-.081,-.094],1,()=>{
  block(g,0,0,0,.046,.056,.153,0x262235,W.iron,.003)
  block(g,0,0,.075,.032,.041,.005,gold,W.gilt,.001)
  block(g,0,0,.077,.024,.032,.005,0x423134,W.iron)
 })
}
export function woodblock(g,width,depth,height){
 const w=width,d=depth,h=height
 block(g,0,-h*.5,0,w,h,d,0x97401e,W.cedar,.0085)
 for(let i of [-1,1]){
  block(g,i*(w*.5+.018),-.49*h,0,.041,h+.013,d+.042,0x5a2e21,1,.004)
  block(g,i*(w*.5+.026),-.41*h,.5*d+.021,.021,.018,.004,0xb47a47,1)
  for(let s of [-1,1]){
   block(g,i*.5*w,-h*.503,s*(.5*d-.011),.076,h*.41,.018,0x48332a,W.iron)
   if(s>0)g.bulb(i*(.5*w+.008),-h*.493,s*(.5*d+.025),.006,.006,.003,0xe5af5b,6,3,W.gilt)
  }
 }
}
export function shelving(g,r,blue=false){
 const colors=blue?[0xab3122,0xffca44,0x346658,0xf1b46f,0x2b4661]:dyes
 for(let i=0;i<4;i++){
  const y=.638+.403*i
  for(let s of [-1,0,1]){
   const x=s*.79
   if(s===1&&i===2||s===-1&&i===1){
    const n=i===1?4:3
    for(let j=0;j<n;j++)g.at([x+(j-(n-1)*.5)*.097,y+.013,.05-r()*.123],[.976,0,.15*(r()-.5)],1,()=>{
     post(g,0,0,0,.043,.397,paper,6,7)
     post(g,0,.195,0,.047,.039,colors[j],6,6)
    })
   }else{
    let y0=y
    const count=3+Math.floor(r()*3)
    for(let j=0;j<count;j++){
     const h=.023+.024*r()
     const w=s?.27+r()*.11:.42+.111*r()
     const c=colors[Math.floor(r()*colors.length)]
     g.at([x+r()*.04-.02,y0+.003,.021-.066*r()],[0,(r()-.5)*.341],1,()=>{
      block(g,0,.415*h,0,w,h,.24,blue?c:0xd5ae79,blue?6:1,.004)
      block(g,0,.971*h,0,w+.012,h*.397,.26,c,1)
      if(!blue)block(g,-w*.412,.53*h,.12,.025,h+.005,.009,0xe9bc7b,6)
     })
     y0+=h*1.193
    }
   }
  }
 }
}
export function bench(g,w=2.13,d=.73,h=.766){
 const sx=w*.5-.108,sz=d*.5-.086
 const face=.5*d
 block(g,0,h-.068,0,w,.062,d,0x682f1b,1,.012)
 block(g,0,h-.018,0,w+.037,.043,d+.015,0xab5729,1,.007)
 for(let s of [-1,1]){
  for(let z of [-sz,sz]){
   block(g,s*sx,h*.45,z,.112,h*.9,.113,0x7c2f1b,1,.01)
   block(g,s*sx,.059,z,.14,.071,.135,0x553323,2,.016)
   if(z>0){
    block(g,s*sx,.504,z+.033,.131,.15,.081,0x482523,2,.005)
    g.bulb(s*sx,.513,z+.078,.017,.017,.013,gold,7,4,W.gilt)
   }
  }
  block(g,s*sx,.184,0,.065,.087,sz*2,elm,W.cedar,.007)
  block(g,0,.223,s*sz,2*sx,.079,.077,dark,W.cedar)
  block(g,0,h-.16,s*sz,2*sx,.148,.093,0x80371b,W.cedar,.014)
 }
 block(g,0,.201,0,sx*1.991,.043,d-.091,0xa34622,W.cedar,.013)
 block(g,0,h-.172,face-.034,w-.388,.053,.024,dark,W.cedar,.009)
 for(let j=0;j<5;j++){
  const x=(j-2)*(w-.404)*.185
  g.at([x,h-.17,face-.017],[0,0,PI/4],1,()=>{
   block(g,0,0,0,.081,.081,.016,gold,W.gilt)
   block(g,0,0,.006,.052,.052,.015,j%2?jade:verm,7)
  })
 }
}

export function lamp(g,x,y,z,size=1,kind=0){
 g.at([x,y,z],[],size,()=>{
  const paper=kind?[0x214863,0x168672,0xe1bd59]:[0xb53225,0xeb4b2e,0xf67c33]
  const d=[.042,.146,.166,.176,.186,.174,.153,.116,.04]
  g.lathe(16,8,10,(v,i)=>[d[i],.521*(v-.5),paper[i===2||i===6?2:i===7?0:1]],
   (u,v)=>1.-.036*cos(v*PI*12))
  for(let s of [-1,1]){
   post(g,0,.232*s-.033,0,.105,.072,0x461e1a,1,12)
   g.hoop(0,s*.209,0,.147,.147,.011,gold,14,4,3)
  }
  g.hoop(0,0,0,.185,.185,.009,0xffdfa9,14,4,6)
  g.bulb(0,-.301,0,.039,.053,.039,gold,9,5,3)
  for(let i=0;i<5;i++){
   const a=TAU*i/5
   g.strand([[0,-.319,0],[.019*cos(a),-.412,.019*sin(a)],[.033*cos(a),-.564,.031*sin(a)]],v=>.008+.008*v,verm,4,3,W.coral)
  }
 })
}
