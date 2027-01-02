const aks=(key,name)=>[name,'https://encykorea.aks.ac.kr/Article/'+key,'한국학중앙연구원']
const annals=(key,name)=>[name,'https://sillok.history.go.kr/id/kda_'+key,'국사편찬위원회']
const folk=(key,name)=>[name,'https://folkency.nfm.go.kr/topic/detail/'+key,'국립민속박물관']
export const readingsForObjects={
 windows:aks('E0055558','창호'),banister:aks('E0011677','난간'),
 hanokBuild:['한옥의 시공','https://www.hanokdb.kr/theology/sub_04','국가한옥센터'],
 house:['한옥의 가치','https://www.hanokdb.kr/theology/sub_01','국가한옥센터'],
 doorstep:folk(8344,'문지방'),woodFloor:folk(8320,'마루'),
 plaque:aks('E0059847','편액'),ondol:aks('E0005703','구들'),
 pond1425:annals('10712014_001','1425년 경회루 못가의 기록'),
 mirror:['평면거울과 빛의 반사','https://www.scienceall.com/brd/board/390/L/menu/317?bbsSn=35037&brdCodeValue=&brdType=R&thisPage=1','사이언스올'],
 lotus:aks('E0036723','연꽃'),swim:['물고기의 헤엄 · 영어','https://www.floridamuseum.ufl.edu/discover-fish/fish/how-fish-swim/','플로리다 자연사박물관'],
 lever:['물체의 무게와 받침까지의 거리','https://www.scienceall.com/brd/board/510/L/menu/289?bbsSn=45034&brdCodeValue=&brdType=R&thisPage=1','사이언스올'],
 incense1432:annals('11405013_001','1432년 근정전 의식의 두 향로'),
 bronzeScent:['고려 청자 사자 장식 향로','https://www.museum.go.kr/MUSEUM/contents/M0504000000.do?relicId=857&schM=view','국립중앙박물관'],
 scroll:aks('E0007045','두루마리'),read1428:annals('11003019_002','1428년 조서를 맞는 의식'),
 sun1434:annals('11610002_004','1434년 혜정교와 종묘 앞 해시계'),sundial:aks('E0035192','앙부일구'),
 clock1434:annals('11607001_004','1434년 물시계의 살대와 구슬'),
 letters1443:annals('12512030_002','1443년 새 글자를 만들다'),
 letters1446:annals('12809029_004','1446년 훈민정음을 펴내다'),
 scholars:['세종과 집현전 학사','https://www.hangeul.go.kr/news/newsDetail.do?bbs_id=9928&bbs_no=2&curr_menu_cd=0107000000&pageIndex=1','국립한글박물관']
}
