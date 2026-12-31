const folk=(id,title)=>[title,'https://folkency.nfm.go.kr/topic/detail/'+id,'국립민속박물관']
const aks=(id,title)=>[title,'https://encykorea.aks.ac.kr/Article/'+id,'한국학중앙연구원']
const royal=(id,title)=>[title,'https://royal.khs.go.kr/ROYAL/contents/'+id,'궁능유적본부']
const year=(id,title)=>[title,'https://sillok.history.go.kr/id/'+id,'국사편찬위원회']
export const palaceSources={
 siru:folk(7814,'시루'),siruCake:folk(7815,'시루떡과 시룻번'),jeol:folk(7999,'절편'),
 pound:folk(7545,'떡메'),anban:folk(7852,'안반'),mold:folk(7547,'떡살과 무늬'),
 tteokTool:aks('E0017202','떡살의 쓰임'),suri:aks('E0049806','절식과 수레바퀴 무늬'),
 wrap:folk(11985,'보자기'),clothWrap:aks('E0023523','보자기의 쓰임'),
 gwanghwa:aks('E0002439','경복궁 광화문'),bar:aks('E0025297','빗장과 근정문 사진'),
 archBuild:['돌 아치를 쌓는 순서 · 영어 그림 자료','https://www.english-heritage.org.uk/siteassets/home/learn/teaching-resources/cross-curricular-learning/amazing-arches-pages-55-59-richborough-teachers-kit-ks2.pdf#page=4','English Heritage · PDF'],
 bridge1433:year('kda_11504023_001','1433년 홍례문 안 영제교'),
 palaceLayout:aks('E0006768','궁궐의 구조'),stoneBridge:aks('E0064271','홍예를 쌓은 돌다리'),
 streams:aks('E0055380','영제교와 금천교의 물길 비교'),
 dais:royal('R404000000.do?id=&page=1&schBdcode=gbg&schGroupCode=gbg&schM=list&viewCount=200','경복궁 안내 · 근정전의 두 단'),
 palacePlan:royal('R311040000.do','궁궐의 짜임새'),palaceParts:royal('R311050000.do','궁궐의 건축'),
 stoneFoot:aks('E0053449','주추와 기둥'),bracket:aks('E0004540','공포의 짜임'),
 rankBook:year('wda_20011026','세종실록 오례 · 근정전 뜰의 자리'),
 invest:year('kda_11405013_001','1432년 근정전의 의식')
}
