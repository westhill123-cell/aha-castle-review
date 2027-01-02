import {alleyText} from './alleyText.js'
import {gardenText} from './gardenText.js'
import {bazaar,streetReadings} from './markets.js'
import {woodText} from './woodText.js'
import {lifeText} from './lifeText.js'
import {readingsForObjects} from './observations.js'
import {roofText} from './roofText.js'
import {streetText} from './streetText.js'
import {councilText} from './councilText.js'

import {hallText} from './hallText.js'
import {treatText} from './treatText.js'
import {portalText} from './portalText.js'
import {roomText} from './roomText.js'
import {nowText} from './nowText.js'
import {dutyText} from './dutyText.js'
import {errandText} from './errandText.js'
import {roomSources} from './roomSources.js'
import {palaceSources} from './palaceSources.js'
for(const p of Object.values(hallText))p.art='hall'
for(const p of Object.values(treatText))p.art='treat'
for(const p of Object.values(portalText))p.art='portal'
for(const p of Object.values(roomText))p.art='room'
export const pages={...roofText,...streetText,...councilText,...hallText,...treatText,...portalText,...roomText,...dutyText,...errandText,...woodText,...lifeText,...alleyText,...gardenText}
pages.ridge.alias='지붕 맨 위 기와'
pages.corner.alias='처마 지붕 모서리'
pages.path.alias='홍례문 흥례문 광화문 근정문'
pages.seat.alias='왕 의자 임금'
pages.book.alias='제본 실 책등 선장'
pages.ink.alias='먹물 벼루'
pages.bedding.alias='잠 잠자리 이불 베개'
pages.meal.alias='수라상 임금 밥상 부엌'
pages.cushion.alias='돗자리 앉기'
pages.stud.alias='광화문 문판 나무판 못 대문'
pages.am.alias='기와 지붕 기왓골'
pages.su.alias='기와 지붕'
pages.end.alias='기와 지붕 끝'
pages.bracket.alias='궁궐 처마 받침'
pages.ox.alias='소 수레'
pages.rank.alias='공무원 관리 신하'
pages.siru.alias='떡 찜'
pages.mold.alias='떡 도장 수레'
pages.doors.alias='궁궐 빗장'
pages.waterway.alias='개울 물길'
pages.feast.alias='경회루 사신'
pages.dish.alias='접시'
pages.pillars.alias='주추'
export const shelves={
 ...bazaar,
 gong:{name:'공조',line:'수레바퀴를 찾아요',theme:'바퀴와 황소',ids:[],hidden:true},
 seat:{name:'근정전 안',line:'어좌에서 뜰을 봐요',theme:'큰 의식을 열어요',room:7,ids:['seat','screen','incense']},
 desk:{name:'사정전',line:'책과 붓을 찾아요',theme:'나랏일을 의논해요',room:8,ids:['book','ink','brush','lattice','scroll']},
 sleep:{name:'강녕전',line:'왕의 방을 살펴봐요',theme:'왕의 하루',room:9,ids:['bedding','meal','ondol','threshold']},
 upstairs:{name:'경회루 안',line:'마루에서 밖을 봐요',theme:'연못 위의 마루',room:10,ids:['cushion','maru','railingWood']},
 facade:{name:'광화문',line:'앞에서 올려다봐요',theme:'대문과 문루',ids:['pavilion','triple','ridge','corner'],hidden:true},
 doors:{name:'광화문',line:'아래쪽 대문을 살펴요',theme:'돌문과 나무문',ids:['arch','doors','knocker','stud'],hidden:true},
 bridge:{name:'영제교',line:'물길을 건너요',theme:'다리 아래 물길',ids:['railing','waterway','path','stream'],hidden:true},
 throne:{name:'근정전',line:'뜰에서 올려다봐요',theme:'큰 의식이 열리는 곳',ids:['dais','rank','pillars','bracket','plaque'],hidden:true},
 kitchen:{name:'손님맞이 떡전',line:'잔칫떡을 빚어요',theme:'절편 만들기',ids:['siru','pound','flavor','mold'],hidden:true},
 banquet:{name:'경회루',line:'연못 위 누각을 봐요',theme:'두 사신 맞이',ids:['wrap','share','cup','dish','tray'],hidden:true},
 pond:{name:'경회루 연못',line:'연잎 곁을 살펴봐요',theme:'물결과 생명',ids:['reflection','fish'],hidden:true},
 clock:{name:'빛과 물',line:'그림자와 구슬을 봐요',theme:'세종 때의 시계',ids:['sunClock','shadow','waterClock','bead','bell'],hidden:true},
 letters:{name:'집현전',line:'1446년으로 건너가요',theme:'1446년 시간 여행',ids:['hangul'],hidden:true},
 offices:{name:'육조거리',line:'양쪽 관청을 찾아가요',theme:'함께 하는 나랏일',ids:['gong','yi','byeong','hyeong'],view:'offices'},
 cart:{name:'꽃수레',line:'황소를 따라가요',theme:'힘과 움직임',ids:['ox','wheel'],hidden:true},
 gate:{name:'광화문',line:'지붕을 올려다봐요',theme:'지붕의 비밀',ids:Object.keys(roofText)},
 hojo:{name:'호조',line:'쌀이 어디로 갈까요?',theme:'나라 살림',ids:['hojo','rice','ledger']},
 yejo:{name:'예조',line:'먼 길 온 손님을 맞아요',theme:'손님맞이',ids:['yejo','guest','feast']}
}
for(const [key,group] of Object.entries(shelves)){
 for(const id of group.ids)pages[id].shelf=key
}
// Short visitor comparisons. Keep each narrated paragraph and the six recorded requests intact.
export const officeGuide={
 yi:{
  label:'사람과 일',role:'관리 뽑고 일 맡기기',like:'우리 반에서 당번을 정하듯, 나랏일에 맞는 사람을 뽑아요.',
  why:'맡을 사람이 없으면 일이 멈춰요.',see:'맡은 일 보기',
  walk:'우리 반 당번처럼 맡을 사람을 정해야 일이 멈추지 않아요.',task:'누가 어떤 일을 맡을까요?',
  cards:{post:['선생님이 반을 알려 주듯 일할 곳을 알려 줘요.','일할 고을을 안 알려 주면 엉뚱한 곳으로 가요.'],seal:['학교 이름을 찍은 도장을 본 적 있나요?','누가 보낸 글인지 모르면 믿기 어려워요.']}
 },
 hojo:{
  label:'나라 살림',role:'세금과 나라 살림',like:'용돈을 적듯 세금으로 받은 쌀과 물건을 장부에 적어요.',
  why:'안 적으면 떡을 만들 쌀이 얼마나 남았는지 몰라요.',see:'쌀 창고 보기',
  walk:'용돈을 적듯 쌀도 적어야 남은 양을 알아요.',task:'쌀이 몇 자루 남을까요?',
  cards:{measure:['급식 때 같은 국자로 밥을 나눠 봐요.','한쪽만 수북하게 담으면 양이 달라요.'],rice:['급식실에서도 쌀을 얼마나 썼는지 세요.','꺼낸 양을 모르면 내일 쓸 쌀이 모자랄 수 있어요.'],ledger:['용돈을 쓸 때마다 적는 것과 닮았어요.','한 줄을 빼먹으면 장부와 쌀의 양이 달라져요.']}
 },
 yejo:{
  label:'학교·시험·예절',role:'학교·시험·예식과 손님맞이',like:'학교 운동회를 준비하듯 나라의 큰 행사와 손님맞이를 챙겨요.',
  why:'자리를 안 정하면 먼 나라 손님이 어디 앉을지 몰라요.',see:'손님 자리 보기',
  walk:'학교 행사처럼 미리 준비해야 손님이 헤매지 않아요.',task:'두 손님의 자리를 마련해요.',
  cards:{bow:['새 친구를 처음 만나면 인사를 하지요.','아무도 인사하지 않으면 손님이 어색할 수 있어요.'],letter:['학교 알림장에 준비물을 적는 것과 닮았어요.','말로만 전하면 먼 나라의 부탁을 잊을 수 있어요.'],guest:['친구의 편지를 대신 전해 본 적 있나요?','편지가 도착하지 않으면 어떤 부탁인지 몰라요.']}
 },
 byeong:{
  label:'나라 지키기',role:'군사를 맡아 나라 지키기',like:'오늘날 군대처럼 군사들이 지킬 곳을 정해요.',
  why:'신호가 없으면 군사들이 움직일 때를 몰라요.',see:'신호 보기',
  walk:'군대에서처럼 미리 신호를 정해야 함께 움직여요.',task:'깃발로 알려 볼까요?',
  cards:{flag:['운동회 출발 신호를 떠올려 봐요.','신호가 없으면 군사들이 따로 출발해요.'],beacon:['친구에게 차례로 소식을 전하는 것과 닮았어요.','한 산에서 멈추면 다음 마을은 소식을 못 들어요.'],night:['밤에 학교를 지키는 일과 닮았어요.','문을 비우면 누가 드나드는지 몰라요.']}
 },
 hyeong:{
  label:'법과 재판',role:'법에 따라 잘못 가리기',like:'오늘날 재판처럼 법에 따라 누구의 잘못인지 살펴요.',
  why:'한쪽 말만 들으면 엉뚱한 사람이 혼날 수 있어요.',see:'두 사람 보기',
  walk:'오늘날 재판처럼 양쪽 말을 들어야 억울한 일이 줄어요.',task:'두 이야기를 들어 봐요.',
  cards:{hearing:['친구들이 다투면 둘 다 이야기할 차례가 필요해요.','한쪽 말만 들으면 다른 사람이 억울할 수 있어요.'],clue:['잃어버린 가방의 이름표를 찾는 것과 닮았어요.','겉만 보면 보따리를 잘못 돌려줄 수 있어요.']}
 },
 gong:{
  label:'길과 건물',role:'길·건물과 물건 만드는 기술',like:'오늘날 공사팀처럼 길과 건물을 만들고 고치는 일을 맡아요.',
  why:'다리가 끊기면 쌀을 실은 수레가 못 건너요.',see:'다리 보기',
  walk:'공사팀처럼 길을 고쳐야 수레가 다닐 수 있어요.',task:'빠진 널을 끼워 봐요.',
  cards:{bridgeFix:['동네 길에 난 구멍도 이렇게 고쳐요.','돌판이 하나라도 빠지면 짐을 지고 못 건너요.'],joint:['블록을 꼭 맞게 끼우는 것과 닮았어요.','나무가 헐겁게 맞물리면 흔들려요.'],axle:['장난감 자동차에도 바퀴를 잇는 막대가 있어요.','바퀴를 이을 막대가 빠지면 수레가 멈춰요.']}
 }
}

const taskOffices={}
export function officeFor(id){ return officeGuide[id]?id:taskOffices[id] }
export const workScenes={
 gong:[['bridgeFix','돌다리'],['joint','장부이음'],['axle','굴대']],
 hyeong:[['hearing','두 이야기'],['clue','보따리']],
 hojo:[['measure','한 되'],['rice','쌀자루'],['ledger','장부']],
 byeong:[['flag','깃발'],['beacon','봉수'],['night','성문']],
 yi:[['post','임명장'],['seal','관인']],
 yejo:[['bow','인사'],['letter','문서'],['guest','사신']]
}
for(const [office,items] of Object.entries(workScenes)){
 const home=pages[office].shelf
 for(const [topic] of items){
  taskOffices[topic]=office
  if(!pages[topic].shelf){
   pages[topic].bureau=office
   pages[topic].shelf=home
   shelves[home].ids.push(topic)
  }
 }
}
pages.gong.links=['bridgeFix','joint']
pages.hyeong.links=['hearing','clue']
pages.yi.links=['post','seal']
pages.byeong.links=['flag','beacon']
pages.wheel.links=['axle','ox']
pages.yejo.links=['bow','letter']
pages.rice.links=['measure','ledger']
pages.ledger.links=['joint','rice']
pages.hojo.links=['rice','measure']
export const readingBands=['6~7세','초1~2','초3~4','초5~6']
pages.seat.links=['screen','incense']
pages.bedding.links=['ondol','meal']
pages.brush.links=['ink','scroll']
pages.book.links=['brush','hangul']
pages.cushion.links=['maru','railingWood']
pages.cup.links=['tray','dish']
pages.feast.links=['guest','reflection']
export const level=n=>Number.isInteger(n)&&n>=0&&n<4?n:1
export function fieldLink(key,age,id=''){
 const shop=shelves[key]?.street
 if(shop)return '/stroll.html?glass='+shop+'&level='+level(age)+(id&&shelves[key].ids.includes(id)?'&spot='+id:'')
 if(['pond','clock'].includes(key))return '/road/?feast=1&at=arch&practice=banquet&first='+(key==='pond'?'pond':['bead','waterClock','bell'].includes(id)?'water':'clock')+'&level='+level(age)
 if(key==='letters')return '/road/?at=arch&find=library&level='+level(age)
 const visit=shelves[key]?.room
 if(visit){
  const focus=id&&shelves[key].ids.includes(id)&&id!=='meal'?'&spot='+encodeURIComponent(id):''
  return '/road/?feast=1&at=arch&visit='+visit+'&fromBook=1&level='+level(age)+focus
 }
 if(['facade','doors','bridge','throne','studyHall','chamber','library','banquet'].includes(key))return '/road/?at=arch&find='+key+'&level='+level(age)
 if(key==='gong')return '/road/?feast=1&start=cart&sample=wheel&find=gong&level='+level(age)
 if(key==='offices')return '/road/?feast=1&start=cart&sample=wheel&council=all&level='+level(age)
 if(key==='cart')return '/road/?feast=1&start=cart&sample=drive&level='+level(age)
 const base=key==='gate'?'at=arch':'feast=1&start=cart&sample='+(key==='hojo'?'rice':'flowers')
 return '/road/?'+base+'&find='+key+'&level='+level(age)
}
const encyclopedia=(key,title)=>[title,'https://encykorea.aks.ac.kr/Article/'+key,'한국학중앙연구원']
const annals=(key,title)=>[title,'https://sillok.history.go.kr/id/'+key,'국사편찬위원회']
export const sources={
 ...palaceSources,...roomSources,...readingsForObjects,...streetReadings,
 joinery:encyclopedia('E0071921','이음맞춤'),
 appoint:encyclopedia('E0005587','임명 문서 교첩'),
 oldPaper:encyclopedia('E0003574','고문서'),
 sealTool:encyclopedia('E0047000','인장'),
 receive1434:annals('kda_11610012_001','1434년 사신을 맞고 배웅하다'),
 beacon1433:annals('kda_11506023_001','1433년 봉수를 살피는 일'),
 beacon:encyclopedia('E0023945','봉수'),
 night:encyclopedia('E0035247','야간 통행 금지와 성문'),
 sungnye:encyclopedia('E0028017','서울 숭례문'),
 measures:['말과 되의 밀대','https://folkency.nfm.go.kr/topic/detail/8769','국립민속박물관'],
 eaves:encyclopedia('E0055708','처마'),
 hanok:['한옥과 빗물','https://hanok.seoul.go.kr/home/data/scw/bbs/BBS_202304290258571630.pdf#page=5','서울시 한옥포털 · PDF'],
 tile:['기와 이야기','https://contents.history.go.kr/front/tt/view.do?levelId=tt_b05','국사편찬위원회'],
 am:encyclopedia('E0035162','암키와'),su:encyclopedia('E0031748','수키와'),
 end:encyclopedia('E0038928','와당과 막새'),rafter:encyclopedia('E0027666','서까래'),
 paint:encyclopedia('E0013680','단청'),pattern:encyclopedia('E0067111','단청장'),
 ministries:encyclopedia('E0042158','육조'),hojo:encyclopedia('E0063856','호조'),
 store:encyclopedia('E0055335','창고'),yejo:encyclopedia('E0038019','예조'),
 official:encyclopedia('E0076444','외교 문서를 살피는 일'),
 letter:annals('kda_11610020_003','1434년 근정전과 사신의 편지'),
 feast:annals('kda_10504019_002','1423년 경회루 연회'),
 hall:encyclopedia('E0002438','경복궁 경회루'),
 bridge1421:annals('kda_10307003_003','1421년 일곱 다리 · 큰비가 오면 무너지는 나무다리를 돌다리로 고치자는 건의에 세종이 공조에 일을 맡겼어요.'),
 drill1424:annals('kda_10609024_002','1424년 군사 훈련 · 깃발을 들면 말에 오르거나 일어나서 행진하는 절차가 있었어요.'),
 guard:encyclopedia('E0006736','군호와 성문 경계'),gong:encyclopedia('E0004443','공조'),yi:encyclopedia('E0045885','이조'),
 select:encyclopedia('E0019518','문선사'),byeong:encyclopedia('E0023162','병조'),
 hyeong:encyclopedia('E0063559','형조'),lawsuit:encyclopedia('E0030137','소송'),
 cart:encyclopedia('E0031306','수레'),
 wagon:['달구지와 쳇대','https://folkency.nfm.go.kr/topic/detail/8895','국립민속박물관'],
 yoke:['소와 멍에','https://www.nfm.go.kr/user/planexhibition/home/20/selectPlanExhibitionLView.do?page=1&planExhibitionIdx=830','국립민속박물관'],
 pin:['굵은 못 비녀장','https://www.korean.go.kr/front/onlineQna/onlineQnaView.do?mn_id=27&pageIndex=1&qna_seq=327845&searchCondition=&searchKeyword=','국립국어원'],
 road:['광화문과 육조거리','https://www.seoul.go.kr/story/seoulhistory/pc.html','서울특별시'],
 sites:['육조거리 발굴','https://uri.seoul.go.kr/ghm/contents/6.do?mid=1027','서울특별시']
}
// All narration is opt-in. The offline files are made directly from these same passages.
export function readings(id){
 const p=pages[id]
 return Object.fromEntries([...p.text.map((t,i)=>[i,t+(p.today?' '+p.today:'')]),
  ['more',p.more+' '+p.note],['aha',p.after],...(nowText[id]?[['today',nowText[id].after+' '+nowText[id].detail]]:[])])
}
