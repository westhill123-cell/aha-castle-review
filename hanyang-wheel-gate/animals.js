// Twelve independent silhouettes for the picture clock. Coordinates are local
// to each 100 × 100 seal. Their mouths, ears, whiskers and horns are separate.
const pal=[
 ['#d3dbe5','#8d99b4','#494866'],['#efbf80','#bb6d3e','#773c21'],
 ['#ffd063','#ec842e','#6c3820'],['#fffef4','#f3d5b6','#966147'],
 ['#9be0ae','#28a68f','#155952'],['#cfdf62','#66aa60','#345632'],
 ['#df9653','#ab573c','#73381e'],['#fffef5','#eae1cf','#996342'],
 ['#c9895c','#965330','#673323'],['#ffeb9d','#e7993a','#964715'],
 ['#ffc779','#d78638','#874215'],['#ffcebf','#f3938f','#a85758']
]
const dot=(x,y,r,f,s='none',w=2.6)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+f+'" stroke="'+s+'" stroke-width="'+w+'"/>'
const egg=(x,y,w,h,f,s='none',a=0,l=2.6)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+w+'" ry="'+h+'" fill="'+f+'" transform="rotate('+a+' '+x+' '+y+')" stroke="'+s+'" stroke-width="'+l+'"/>'
const path=(d,f='none',s='none',w=2.6)=>'<path d="'+d+'" fill="'+f+'" stroke="'+s+'" stroke-width="'+w+'"/>'
const pair=s=>s+'<g transform="translate(100 0) scale(-1 1)">'+s+'</g>'
const pink='#fa927c',milk='#fff1ca',choc='#4b231b',ink='#392121'
const shine=(x,y,r)=>egg(x-r*.26,y-r*.36,r*.36,r*.3,'white')
const eyes=(x,y,r=5.5)=>'<g class="hourEyes">'+pair(egg(x,y,r,r*1.19,ink)+egg(x+.5,y+2.7,r*.55,r*.39,'#804628')+shine(x,y,r)+dot(x+2.36,y+1.96,r*.17,'#fff'))+'</g>'
const blush=(x=24,y=66)=>pair(egg(x,y,6.7,3.56,'#ff756680','none',12))
const nose=(x=50,y=65,f=choc)=>egg(x,y,5.3,4.1,f)+shine(x,y,4.4)
const grin=(y=70)=>pair(path('M50 '+y+'q-3 7-8 2','none',choc,2.48))
const dome='M13 60C11 37 27 21 50 21C74 21 89 38 87 62C86 80 68 89 50 89C31 89 13 79 13 60Z'
const round='M14 55C14 36 30 24 50 24S86 36 86 55Q95 85 50 87Q5 85 14 55Z'
const mouth=(x,y)=>egg(x,y,7,6,choc)+egg(x,y+2,4,2.6,'#ffab9a')
const light=path('M29 35Q36 28 47 28','none','#ffffff63',3)
export function animalFace(j,prefix){
 const [sky,base,line]=pal[j],id=prefix+'-fur-'+j,fur='url(#'+id+')'
 const face=(d=round)=>path(d,fur,line,3.2)
 let behind='',cheeks='',front='',eye=eyes(33,55)
 if(j===0){
  behind=pair(dot(24,31,19,fur,line,3.2)+dot(24,31,12,'#efacaa'))
  cheeks=face(dome)+light+egg(50,72,22,14,'#fff3dd')+blush(23,65)
  front=pair(path('M29 66L9 62M30 71L11 74','none',line,2.3))+grin(68)+nose(50,64,'#86414a')
 }else if(j===1){
  behind=pair(path('M37 28Q24 26 20 10C12 22 15 37 32 39Z',milk,line,3)+egg(17,44,14,10,base,line,-18,3)+egg(15,46,7,4,pink,'none',-18))
  cheeks=face(dome)+path('M37 24Q54 19 61 24Q53 34 58 43Q51 50 41 44Q45 33 37 24',milk)
  front=egg(50,73,25,16,'#ffcbad',line)+pair(egg(40,69,3.4,3.9,'#934d41'))+path('M45 78Q50 82 55 78','none',choc,2.2)+blush(21,59)
  eye=eyes(31,50)
 }else if(j===2){
  behind=pair(dot(24,32,15,base,choc,3)+dot(24,32,9,'#78422d')+dot(24,36,6,'#f4a590'))
  cheeks=face()+pair(path('M15 51l10 4L14 58M15 66l10-3-8 9M32 29l9 11-3-14',choc))+path('M44 25Q50 24 56 25L50 41Z',choc)
  front=pair(egg(42,71,14,12,milk))+grin(69)+nose(50,64)+blush(26,65)+pair(dot(34,71,1.45,line)+dot(37,75,1.1,line))
 }else if(j===3){
  behind=pair(egg(32,29,12,26,fur,line,-14,3)+egg(32,29,6,20,'#ffacac','none',-14))
  cheeks=face('M14 64C14 42 29 33 50 33C72 33 86 43 86 64C89 79 73 90 50 90C28 90 10 79 14 64Z')+blush(24,72)
  front=grin(72)+nose(50,68,'#be6260')+path('M59 35Q64 19 74 26Q77 30 70 36Q84 35 76 44Q69 47 63 39Z','#de4745','#9c3927',2)+dot(64,36,4,'#ffc848')
  eye=eyes(33,59)
 }else if(j===4){
  behind=pair(path('M39 34Q28 24 31 7L24 11L23 21Q16 19 12 14Q10 29 30 36Z','#ffcb55','#ac5f2b')+
   path('M35 28Q24 35 7 31L13 47L5 50L14 64L12 75L31 73Z','#008578',line))
  cheeks=face('M18 58C13 35 31 21 50 21S88 35 82 58L74 70H26Z')+path('M39 28L34 19L45 22L53 10L62 23L56 36Z','#e86931','#b3471d')+blush(27,57)
  front=egg(50,72,24,16,milk,line)+pair(dot(41,68,3,line))+pair(path('M31 73Q22 63 12 73Q6 79 12 82','none','#e89035',3))+path('M43 78Q50 82 57 78','none',line,2.2)
  eye=eyes(33,48)
 }else if(j===5){
  behind=path('M34 81C10 68 17 28 32 16Q51 2 68 16C82 32 85 63 66 81Z',base,line)
  cheeks=face('M12 52Q9 29 36 25Q50 20 64 25Q91 29 88 52Q88 71 50 75Q12 71 12 52Z')+path('M26 60Q56 67 74 59Q75 92 50 92Q26 92 26 60',milk,line)+blush(24,56)
  front=pair(dot(46,53,1.9,line))+path('M22 58Q50 72 78 58','none',line,2.4)+path('M50 66V79L45 84M50 79L55 84','none','#dc4c56',4)+pair(egg(31,22,5,2.8,milk,'none',-30))
  eye=eyes(31,43,6.5)
 }else if(j===6){
  behind=pair(egg(29,30,11,22,base,line,-20)+egg(29,29,5,13,'#ffc7a9','none',-20))
  cheeks=face('M19 51Q18 20 50 20Q82 20 81 51L77 73H23Z')+path('M45 25H58L56 66H44Z',milk)
  front=path('M30 35Q29 13 52 11Q68 10 72 26L63 23Q61 37 41 38L44 30Z','#75412c',choc)+egg(50,74,27,17,'#f3bf91',line)+pair(egg(37,71,3.6,3,'#885147'))+path('M43 79Q50 84 57 79','none',choc)
  eye=eyes(33,50)
 }else if(j===7){
  behind=pair(egg(18,50,14,9,'#e5a87e',line,-13)+path('M18 51C1 47 4 23 20 23C38 23 35 43 24 43Q16 43 18 36','none',line,8)+path('M18 51C1 47 4 23 20 23C38 23 35 43 24 43Q16 43 18 36','none','#ffc865',4))
  cheeks=face('M24 31Q23 16 37 19Q49 7 61 18Q75 15 78 32Q91 36 84 51Q95 64 80 74Q79 90 62 86Q50 99 36 86Q20 90 20 74Q5 68 16 51Q9 38 24 31Z')+egg(50,58,27,24,'#efc499','#cb865b')+blush(30,65)
  front=grin(68)+nose(50,63)+egg(49,32,11,8,sky)+egg(37,34,9,6,sky)
  eye=eyes(36,54,4.9)
 }else if(j===8){
  behind=pair(dot(18,56,14,base,line)+dot(18,56,9,'#fdac86'))
  cheeks=face(dome)+path('M50 43C25 23 15 49 27 64Q22 82 50 84Q78 82 73 64C85 49 75 23 50 43Z','#ffdaa9')+blush(30,65)+path('M35 25Q35 15 56 13L51 20L68 16L59 29',sky,line)
  eye=eyes(36,55,5.2)
  front=mouth(50,73)+egg(50,63,4.4,3,choc)
 }else if(j===9){
  behind=path('M31 33C20 24 28 13 38 17C39 1 57 4 56 17C71 5 80 21 66 36Z','#ef4630','#943321',3.3)
  cheeks=face(dome)+blush(24,64)
  front=path('M38 65Q50 52 62 65L50 74Z','#fd9a29','#af531b')+path('M39 65H61','none','#b8541c',2.5)+path('M50 73Q47 77 49 85C53 96 68 82 53 72Z','#ea4731','#943321',1.9)
 }else if(j===10){
  behind=pair(path('M12 55Q7 23 17 15Q28 15 42 32Z','#98512c',line)+path('M18 45L19 23L33 37Z',pink))
  cheeks=face()+path('M15 65Q31 70 43 57Q49 51 57 57Q70 70 85 65Q82 83 50 85Q18 84 15 65',milk)+pair(egg(33,42,5.7,3.04,milk,'none',-13))+blush(24,64)
  front=path('M45 71V76Q50 87 55 76V71Z','#ed7064',choc,2)+grin(68)+nose(50,64)
 }else{
  behind=pair(path('M16 48Q6 18 18 16Q34 14 42 32Z',fur,line)+path('M18 38L18 22L31 30Z','#dc726a'))
  cheeks=face(dome)+light+blush(24,65)
  front=egg(50,68,16,11,'#f28b83',line)+pair(egg(44,68,2.4,4,line))
 }
 return '<svg viewBox="0 0 100 100" aria-hidden="true" stroke-linecap="round" stroke-linejoin="round"><defs><radialGradient cy="31%" cx="39%" r="75%" id="'+id+'"><stop stop-color="'+sky+'"/><stop offset=".6" stop-color="'+sky+'"/><stop offset="1" stop-color="'+base+'"/></radialGradient></defs>'+behind+cheeks+eye+front+'</svg>'
}
