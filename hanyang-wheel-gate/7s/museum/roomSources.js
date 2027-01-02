const aks=(id,title)=>[title,'https://encykorea.aks.ac.kr/Article/'+id,'한국학중앙연구원']
const year=(id,title)=>[title,'https://sillok.history.go.kr/id/'+id,'국사편찬위원회']
export const roomSources={
 seat1433:year('kda_11505001_003','1433년 근정전 어좌의 방향'),
 royalSeat:aks('E0002442','경복궁 근정전'),canopy:aks('E0071930','닫집'),
 screen:aks('E0023170','병풍'),workHall:aks('E0002445','경복궁 사정전'),
 stitch:aks('E0028894','선장'),medicalBook:aks('E0078468','1478년 향약집성방의 다섯 구멍'),
 brush:aks('E0025058','붓'),fourThings:aks('E0019481','문방사우'),blackInk:aks('E0018103','먹'),inkStone:aks('E0022807','벼루'),
 cushion:aks('E0021717','방석'),blanket:aks('E0044486','이부자리'),
 kitchen1421:year('kda_10311028_004','1421년 사옹방의 이름'),
 food1438:year('kda_12012013_001','1438년 사옹방의 음식 준비'),
 palaceFood:year('wga_10311015_001','실록 풀이 · 사옹방의 일'),
 officer:aks('E0025831','뒤에 생긴 사옹원'),
 gateNames:year('kda_10810026_003','1426년 경복궁의 문과 다리 이름'),
 gateRite:year('wda_20005003','세종실록 오례 · 의식 때 지나는 문'),
 handle:['문고리','https://folkency.nfm.go.kr/topic/detail/8340','국립민속박물관'],
 gatePanel:aks('E0019374','옛 문의 구조'),metal:aks('E0048634','문에 쓰인 쇠 장식'),
 palaceTown:aks('E0002434','경복궁의 물길'),ridge:aks('E0039458','용마루'),corner:aks('E0057827','추녀')
}
