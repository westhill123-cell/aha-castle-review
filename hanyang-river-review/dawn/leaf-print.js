// Four kitchen-garden woodcuts. One set of paths is used on dyed hemp,
// the map and the garden controls, including in the non-reading route.
import * as T from '../lib/three.module.js'
export const species=['eggplant','mu','baechu','cucumber']
export const noun={eggplant:'가지',mu:'무',baechu:'배추',cucumber:'오이'}
const strokes={
 mu:[
  ['a','M68 56 Q67 45 53 41C44 39 36 27 42 22C47 18 53 23 55 20C60 15 73 26 70 38L77 51Z'],
  ['b','M72 51Q67 32 78 23Q75 14 86 12Q95 2 106 11Q114 16 104 28Q109 35 96 40L89 39Q81 45 79 56Z'],
  ['a','M81 50Q95 36 105 43Q119 39 119 50Q128 58 115 63C113 71 102 71 97 65Q93 58 80 59Z'],
  ['g','M64 47Q74 50 81 44L82 53L76 60Z'],
  ['-','M80 50Q86 32 98 18M70 50L55 30M87 54L109 55',3.6],
  ['r','M22 91C29 74 38 57 52 49Q68 41 80 52Q96 66 79 83C60 102 39 99 29 103Q19 106 9 119Q11 109 22 99Z'],
  ['s','M24 99Q51 95 69 80Q81 70 82 58C101 78 65 99 29 103L15 112Z'],
  ['b','M52 49Q69 41 80 52Q91 62 86 70Q67 69 62 60Z'],
  ['~','M39 68L47 73M27 88L34 90M61 86L56 82M31 99Q32 110 24 114',3],
  ['-','M49 58L43 63',5]
 ],
 eggplant:[
  ['v','M91 28C120 48 97 96 62 110C27 125 5 107 10 86C16 63 46 63 61 42Q73 25 91 28Z'],
  ['p','M15 75C31 53 52 67 77 33Q75 60 53 70Q32 82 15 75Z'],
  ['s','M17 100Q40 113 78 79Q51 115 17 100Z'],
  ['-','M24 84Q26 78 42 75M50 73L55 71',5],
  ['a','M78 34Q90 19 100 26Q103 20 105 9L116 13L109 33Q117 41 106 53L105 65L96 52L82 59L82 44L64 48Z'],
  ['b','M90 36Q80 28 67 30Q53 23 60 15C68 8 83 15 90 36Z'],
  ['-','M106 25L110 16M72 20L84 28',3]
 ],
 baechu:[
  ['a','M58 111Q26 107 20 82Q6 78 11 61Q1 44 21 37Q22 14 41 23Q47 6 61 16Q73 5 86 20C99 17 106 27 104 37C119 36 125 52 116 62Q124 79 110 84Q109 101 81 111Z'],
  ['b','M61 97Q49 85 46 72Q30 65 39 47Q37 34 53 31Q66 14 75 34Q93 30 87 49Q98 58 84 70L72 94Z'],
  ['r','M47 111Q35 97 29 81Q51 92 61 102L53 63L64 78L75 46Q78 81 69 100Q82 75 104 65Q96 91 76 111Q72 122 47 111Z'],
  ['-','M57 104L31 50M43 75L22 64M48 85L45 65M73 102L96 51M85 78L104 62M89 74L87 57',3.6],
  ['s','M46 111Q69 113 82 105L76 115Q57 121 46 111']
 ],
 cucumber:[
  ['a','M24 76Q57 81 84 32C97 11 120 20 116 42Q99 102 27 110Q8 112 8 96Q6 80 24 76Z'],
  ['b','M17 86Q56 91 94 33Q98 27 107 30Q77 88 22 96Z'],
  ['-','M15 89Q24 91 40 86M94 48L101 37M67 79L70 76M89 67L92 65M53 97L56 96',3],
  ['~','M110 27Q114 13 104 10Q94 6 95 15Q98 21 103 18',3.8],
  ['g','M24 82Q7 91 8 80Q9 75 15 76Q2 70 11 66Q15 63 21 73Q22 59 29 64Q32 66 27 75Q41 76 30 82Z'],
  ['d','M19 74Q22 71 25 75Q26 81 21 80Q16 80 19 74Z']
 ]
}
const full={a:'#368552',b:'#90bc45',r:'#fff7da',s:'#dbc484',g:'#ffd257',d:'#be6425',v:'#713c8d',p:'#9966b2','-':'#fffad8','~':'#9c7143'}
const dye={a:'#e3cd7f',b:'#fff4c0',r:'#fff9d7',s:'#ecd896',g:'#efb35c',d:'#f9e7a2',v:'#fff1bc',p:'#ead499','-':'#256944','~':'#27694e'}
export function sprig(id,ink=false){
 const pal=ink?dye:full
 return strokes[id].map(([role,d,w])=>'<path d="'+d+'" '+(w?'fill="none" stroke="'+pal[role]+'" stroke-width="'+w+'" stroke-linecap="round"':'fill="'+pal[role]+'"')+'/>').join('')
}
export function vignette(id){
 return '<svg viewBox="0 0 128 128" aria-hidden="true" focusable="false">'+sprig(id)+'</svg>'
}
export function cutout(ctx,id,ink=true){
 const pal=ink?dye:full
 ctx.lineCap='round'
 for(const [role,d,w] of strokes[id]){
  const path=new Path2D(d)
  if(w){ctx.strokeStyle=pal[role];ctx.lineWidth=w;ctx.stroke(path)}
  else{ctx.fillStyle=pal[role];ctx.fill(path)}
 }
}
export function herbal(){
 const c=document.createElement('canvas');c.width=1024;c.height=256
 const ctx=c.getContext('2d')
 ctx.scale(2,2)
 for(let i=0;i<4;i++){
  ctx.save()
  ctx.translate(64+128*i,64)
  ctx.strokeStyle='#ffe4a5'
  ctx.lineWidth=1.75
  for(let j=0;j<8;j++){
   ctx.save()
   ctx.rotate(Math.PI*j/4+.042)
   ctx.beginPath();ctx.moveTo(-17,-49);ctx.quadraticCurveTo(-9,-55,-5,-53)
   ctx.quadraticCurveTo(0,-63,5,-53);ctx.quadraticCurveTo(9,-55,17,-49)
   ctx.stroke();ctx.restore()
  }
  ctx.scale(.62,.62);ctx.translate(-64,-64)
  cutout(ctx,species[i])
  ctx.restore()
 }
 const tex=new T.CanvasTexture(c)
 tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
 return tex
}
