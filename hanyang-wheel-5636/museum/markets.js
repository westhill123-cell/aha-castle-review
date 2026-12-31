// Places on the existing walk. Page ids are distinct from the palace gate and court workshop.
export const lanes={
 yard:['닭 가족','모이 찾기','병아리의 하루',['chick','peck']],
 cloth:['옷감집','보자기 꾸미기','천과 무늬',['knot']],
 garden:['채소가게','텃밭 가기','밭에서 자라요',['radish','cucumber']],
 jar:['그릇집','흙 빚기','흙에서 그릇으로',['potWheel','kiln']],
 gam:['감 가게','곶감 만들기','감나무와 가을볕',['fruit','dried','awning']],
 tale:['다솜이','이야기 속으로','한낮의 약속',['tale']],
 river:['개울가','잎배 띄우기','물 위의 작은 배',['leafBoat','current']],
 sun:['해시계','해 움직이기','혜정교 해시계',[]],
 gate:['성문','천장 보기','성문을 여닫아요',['bar']],
 woodcut:['그림전','목판화 찍기','찍어서 그려요',['carving','print']],
 kites:['연 가게','연 만들기','바람을 잡아요',['kiteHole','reel']],
 chime:['팔각정','풍경 울리기','바람에 딸랑',['octagon','chime']]
}
export const streetKey=key=>'m'+key[0].toUpperCase()+key.slice(1)
export const bazaar=Object.fromEntries(Object.entries(lanes).map(([street,[name,line,theme,ids]])=>[streetKey(street),{name,line,theme,ids,street,hidden:true}]))
export const alleyLinks={
 yard:['chick','peck'],cloth:['knot','wrap'],garden:['radish','cucumber'],jar:['potWheel','kiln'],gam:['fruit','dried','awning'],river:['leafBoat','current'],sun:['sunClock','shadow','tale'],gate:['bar','arch'],woodcut:['carving','print'],kites:['kiteHole','reel'],chime:['chime','octagon'],tale:['tale','sunClock']
}
const aks=(id,title)=>[title,'https://encykorea.aks.ac.kr/Article/'+id,'한국학중앙연구원']
const folk=(id,title)=>[title,'https://folkency.nfm.go.kr/topic/detail/'+id,'국립민속박물관']
export const streetReadings={
 flying:folk('4522','연날리기와 방구멍'),kite:aks('E0036663','연과 얼레'),
 pottery:['분청사기를 만드는 순서','https://modu.museum.go.kr/explore/video/20896','국립중앙박물관'],
 glaze:aks('E0041641','유약'),blocks:aks('E0018719','목판본과 판각'),rubbing:aks('E0080212','인쇄 도구 마렵'),
 windBell:aks('E0060338','풍경'),crossbar:aks('E0025297','빗장과 장군목'),
 clothBag:aks('E0023523','보자기'),wrapper:folk('11985','보자기와 귀'),shadeCloth:folk('8532','차양'),
 chicken:['닭과 병아리의 행동 · 영어','https://www.aces.edu/blog/topics/poultry/common-backyard-chicken-behaviors/','앨라배마 협동 지도 사업단'],
 floating:['배와 부력','https://www.scienceall.com/brd/board/390/L/menu/317?bbsSn=25675&brdCodeValue=&brdType=R&thisPage=1','사이언스올'],
 streamflow:['띄운 물체로 흐름 살피기 · 영어 PDF','https://pubs.usgs.gov/tm/tm3-a8/tm3a8.pdf#page=101','미국 지질조사국'],
 fruitTree:['감나무속의 꽃받침 · 영어','https://landscapeplants.oregonstate.edu/diospyros','오리건 주립대'],
 gifts:['세종실록 지리지 · 홍시와 곶감','https://sillok.history.go.kr/id/kda_400060','국사편찬위원회'],
 driedFruit:aks('E0004560','곶감'),rootVeg:aks('E0018911','무'),
 summerVeg:folk('7900','오이를 먹는 철'),tendril:folk('8938','오이의 덩굴손'),
 eightSides:aks('E0058836','훗날의 탑골공원 팔각정')
}
