// Illustrations are laid out on a 320 by 166 sheet. No external images or fonts.
export const leaf=(scene)=>'<svg viewBox="0 0 320 166" aria-hidden="true" focusable="false" stroke-linejoin="round" stroke-linecap="round">'+scene+'</svg>'
export const p=(d,c,s='none',w=1)=>'<path d="'+d+'" fill="'+c+'" stroke="'+s+'" stroke-width="'+w+'"/>'
export const pen=(d,c='#356956',w=4,dash='')=>'<path d="'+d+'" fill="none" stroke="'+c+'" stroke-width="'+w+'"'+(dash?' stroke-dasharray="'+dash+'"':'')+'/>'
export const oval=(x,y,w,h,c,s='none',b=1)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+w+'" ry="'+h+'" fill="'+c+'" stroke="'+s+'" stroke-width="'+b+'"/>'
export const dot=(x,y,w,c,s='none',b=1)=>oval(x,y,w,w,c,s,b)
export const box=(x,y,w,h,r,c,s='none',d=1)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+c+'" stroke="'+s+'" stroke-width="'+d+'"/>'
export const g=(x,y,s,d,r=0,sy=s)=>'<g transform="translate('+x+' '+y+') rotate('+r+') scale('+s+' '+sy+')">'+d+'</g>'
export const repeat=(n,f)=>Array.from({length:n},(_,j)=>f(j)).join('')
export const arrow=(x,y,angle=0,size=1,c='#23776b')=>g(x,y,size,pen('M-17 0H16M5-11 16 0 5 11',c,5),angle)
export const sun=(x,y,r=.99)=>g(x,y,r,repeat(8,j=>g(0,0,1,pen('M0 -21V-27','#da702c',4),j*45))+dot(0,0,16,'#ffbe43')+p('M-12 -5Q0 -15 10 -7Q0 -19-12-5','#fff4c9'))
export const petal=(x,y,r=1,c='#f5bf3f',m='#bd5b2a')=>g(x,y,r,repeat(5,j=>g(0,0,1,oval(0,-12,8.5,10,c),72*j))+dot(0,0,7,m))
export const trace=(x,y,r=1,c='#427c86')=>g(x,y,r,pen('M-33 -5H7Q18-6 17-15C17-24 6-24 5-17M-19 5H28C39 5 40 18 31 21Q24 22 23 16M-26 15H10',c,4))
export const glint=(x,y,r=1,c='#ee9327')=>g(x,y,r,p('M0-18Q1-1 13 0Q1 1 0 18Q-1 1-13 0Q-1-1 0-18',c))
export const dark='#62412e',russet='#b25a2d',brick='#973918',cloth='#ebac47',reed='#286752',sky='#70b6b8'
