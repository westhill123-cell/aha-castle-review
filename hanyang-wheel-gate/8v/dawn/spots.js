// The same four shapes appear in the time strip and on the garden page.
const art=[
 [
  ['#63a943','M5 58Q13 29 54 34Q57 67 5 58Z','#235732',3],
  ['none','M7 58L51 36M25 47L19 42M33 43L43 48','#b9df57',2.5],
  ['#fbd45e','M19 37Q21 8 33 5Q45 7 46 37Q46 49 33 49Q19 49 19 37Z','#663c18',3],
  ['none','M31 10Q22 36 28 44M36 11Q43 36 37 44','#fffbd8',3.2]
 ],
 [
  ['#6ca935','M6 42Q9 33 17 34L26 24Q34 16 43 21L52 27Q61 32 58 41Q51 56 40 45L32 39Q26 56 11 52Q4 51 6 42Z','#1a4b31',3],
  ['none','M11 40Q20 44 26 31Q36 18 45 35','#f7dc53',4.2],
  ['#bdd342','M38 31Q38 18 50 18Q61 19 61 31Q61 43 50 43Q38 43 38 31Z','#2c552b',3],
  ['#413428','M50 30A3 3 0 1 0 50 24A3 3 0 1 0 50 30']
 ],
 [
  ['#6e8845','M17 8L20 4L48 58L44 61Z','#40512a',2],
  ['#98c042','M22 52L16 32L23 24L26 8L36 15L42 13L46 28L40 46L30 57Z','#344528',3],
  ['none','M30 17L34 34L25 46M20 37L31 40M27 54L36 46','#f0e58f',3.4],
  ['none','M14 11Q15 33 32 33L54 46','#fffde1',2]
 ],
 [
  ['#fff9e4','M31 34Q6 -3 3 16Q1 27 13 37Q5 50 17 55Q29 57 32 40Q37 57 47 55Q59 49 51 37Q64 27 61 16Q59 -3 33 34Z','#3b3530',3],
  ['#34332c','M4 24Q6 13 15 12L8 10Q1 11 4 24M49 12Q60 12 60 24Q65 10 54 10Z'],
  ['#322f2b','M17 29a3 3 0 1 1 0-6a3 3 0 1 1 0 6M48 29a3 3 0 1 1 0-6a3 3 0 1 1 0 6M22 35a2.6 2.6 0 1 1 0-5.2a2.6 2.6 0 1 1 0 5.2M42 35a2.6 2.6 0 1 1 0-5.2a2.6 2.6 0 1 1 0 5.2'],
  ['none','M24 10Q32 18 32 35Q31 17 42 10','#292730',2.6],
  ['#614735','M29 29Q32 20 35 29L33 48Q32 53 31 48Z','#2b241c',1.4]
 ]
]
export function growArt(i){
 const k=art[i].map(([f,d,b,n])=>'<path d="'+d+'" fill="'+f+'"'+(b?' stroke="'+b+'" stroke-width="'+n+'"':'')+'/>')
 return '<svg viewBox="0 0 64 64" width="48" height="48" aria-hidden="true" stroke-linecap="round" stroke-linejoin="round">'+k.join('')+'</svg>'
}
export function butterflyInk(c){
 c.save()
 c.translate(0,7)
 c.rotate(-.149)
 c.fillStyle='#fff3c9';c.beginPath();c.arc(0,0,70,0,Math.PI*2);c.fill()
 c.strokeStyle='#bc7421';c.lineWidth=2.3;c.stroke()
 for(const [i,x,y,s] of [[0,-117,28,1.04],[1,-68,-30,1],[2,98,1,1.24],[3,14,-6,2.145]]){
  c.save();c.translate(x,y);c.scale(s,s);c.translate(-32,-32)
  c.lineJoin='round';c.lineCap='round'
  for(const [f,d,b,n] of art[i]){
   const path=new Path2D(d)
   if(f!=='none'){c.fillStyle=f;c.fill(path)}
   if(b){c.strokeStyle=b;c.lineWidth=n;c.stroke(path)}
  }
  c.restore()
 }
 c.restore()
}
