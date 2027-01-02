import {openBook} from './book.js'
import {ico} from './icons.js'
import {pages} from './pages.js'
import {alleyLinks} from './markets.js'
import {storedAge} from '../journey/lessons.js'
const related={yard:{find:'peck'},river:{drift:'current',ducks:'current'},gam:{tie:'dried',dry:'dried',tale:'dried'},
 jar:{kiln:'kiln',dry:'kiln',hot:'kiln',glaze:'kiln',again:'kiln',ready:'kiln'},garden:{cucumber:'cucumber'},
 sun:{stick:'shadow',compare:'shadow',sky:'shadow'},woodcut:{rub:'print',art:'print',shop:'print'},
 kites:{fly:'reel',ground:'reel',high:'reel',calm:'reel'},chime:{inside:'chime'}}
const short={chime:'풍경',carving:'목판',print:'찍기',knot:'보자기',potWheel:'물레',chick:'닭 가족',peck:'부리',gate:'성문',bar:'빗장',octagon:'팔각정',tale:'다솜이',sunClock:'해시계',cucumber:'오이',wrap:'보따리',fruit:'감',dried:'곶감',arch:'홍예'}
export function laneTags(getAge,setAge,pause){
 const list=document.createElement('div');list.id='lmTags';list.setAttribute('role','group');list.setAttribute('aria-label','움직이는 그림과 음성')
 document.getElementById('readLead').after(list)
 let prev=''
 return (key,leaf)=>{
  const items=[...(alleyLinks[key]||[])]
  const pick=related[key]?.[leaf],first=items.indexOf(pick)
  if(first>0)items.unshift(...items.splice(first,1))
  if(prev===items.join('/'))return
  prev=items.join('/');list.replaceChildren()
  for(const id of items){
   const b=document.createElement('button')
   b.type='button';b.dataset.alley=id
   b.setAttribute('aria-label',pages[id].name+' 움직이는 그림과 음성')
   b.innerHTML=ico('lens',18)+'<span>'+(short[id]||pages[id].name)+'</span>'
   b.onclick=()=>{pause();openBook({id,age:getAge()??storedAge()??1,onAge:setAge,exitLabel:'놀이로'})}
   list.append(b)
  }
 }
}
