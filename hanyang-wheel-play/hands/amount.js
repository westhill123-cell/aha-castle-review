// Save the child’s marks locally. A practice trip never writes this snapshot.
// Keep even the longest brush drawing below the pre-existing 28,000-character
// parcel-reader limit. Each point uses 9+9+4 bits for x, y and pressure.
export function packed(d){
 if(!d)return null
 const chunks=[]
 const triple=n=>chunks.push(String.fromCharCode(n>>>16,(n>>>8)&255,n&255))
 for(const [mark,...row] of d.strokes){
  triple(mark*65536+(mark?1:row.length/3))
  for(let j=0;j<row.length;j+=3)triple((row[j]<<13)|(row[j+1]<<4)|(row[j+2]||0))
 }
 return {...d,strokes:btoa(chunks.join(''))}
}
function unpack(text){
 if(text.length>23500)return null
 const data=atob(text)
 if(data.length%3)return null
 let i=0
 const triple=()=>data.charCodeAt(i++)*65536+data.charCodeAt(i++)*256+data.charCodeAt(i++)
 const rows=[]
 while(i<data.length){
  const h=triple(),mark=h>>>16,count=h&65535
  if(mark>2||count<1||count>540||mark&&count!==1||i+count*3>data.length)return null
  const row=[mark]
  for(let n=0;n<count;n++){
   const packed=triple()
   row.push(packed>>>13,(packed>>>4)&511)
   if(!mark)row.push(packed&15)
  }
  rows.push(row)
 }
 return rows
}
export function kept(d){
 if(typeof d?.strokes==='string'){
  try{d={...d,strokes:unpack(d.strokes)}}catch{return null}
 }
 if(!d||d.v!==1||!Number.isInteger(d.age)||d.age<0||d.age>3||d.target!==d.age+2)return null
 if(!['rice','pack','ledger','done'].includes(d.step)||!Array.isArray(d.strokes)||d.strokes.length>180)return null
 if((d.step==='rice'||d.step==='pack')&&d.strokes.length)return null
 if(d.step==='pack'&&![0,1,2,3].includes(d.fill))return null
 if(!Number.isInteger(d.amount)||d.amount<0||d.amount>d.target+2)return null
 if(d.step!=='rice'&&d.amount!==d.target||d.step==='done'&&!d.strokes.length)return null
 if(!['sack','bowl','none'].includes(d.held)||d.step!=='rice'&&d.held!=='none')return null
 let total=0,icons=0
 const strokes=[]
 for(const row of d.strokes){
  if(!Array.isArray(row)||row.length>1621||!row.every(Number.isInteger))return null
  const mark=row[0]===1||row[0]===2
  if(mark?(row.length!==3||++icons>d.target):(row[0]!==0||row.length<4||row.length%3!==1))return null
  for(let j=1;j<row.length;j+=3){
   if(row[j]<107||row[j]>488||row[j+1]<44||row[j+1]>311)return null
   if(!mark&&(row[j+2]<2||row[j+2]>11||++total>5600))return null
  }
  strokes.push(row.slice())
 }
 return {v:1,age:d.age,step:d.step,target:d.target,amount:d.amount,held:d.held,strokes,...(d.step==='pack'?{fill:d.fill}:{})}
}
// The tally travels as a count. Later edits to a notebook never fill the earlier cart.
export function loadedScoops(cart){
 const h=kept(cart?.harvest)
 if(h?.step!=='done'||cart.stage!==2)return 0
 return cart.departed===undefined||cart.departed===h.amount?h.amount:0
}
