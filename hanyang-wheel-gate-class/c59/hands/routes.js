const paths={
 drive:'sample=drive',haul:'sample=haul',wheel:'sample=wheel',
 grain:'sample=rice&hands=grain',ledger:'sample=rice&hands=ledger',
 cake:'sample=flowers&hands=cake',offices:'sample=wheel&council=all'
}
export const lessons=['gong','hojo','yejo',null,'yi','byeong','hyeong']
export function fieldTrip(key,age){
 const direct=lessons.includes(key)&&key?'sample=wheel&council='+key:paths[key]
 if(!direct)throw Error('Unknown place')
 return '/road/?feast=1&start=cart&'+direct+'&level='+age
}
export const shortcuts=[
 ['offices','gong','육조거리','관리 만나기','거리 양쪽에서 관리 여섯 명을 만나요'],
 ['drive','ox','꽃수레','황소 이끌기','노란 잎과 빨간 잎을 헤치며 호조로 가요'],
 ['grain','rice','호조','바가지로 쌀 뜨기','두 손님의 잔칫떡에 쓸 쌀을 덜어요'],
 ['ledger','ledger','호조','붓으로 장부 쓰기','그릇에 담은 쌀을 장부에 기록하고 도장을 찍어요'],
 ['cake','mold','예조','잔칫떡 빚기','떡메를 치고 무늬를 찍어요']
]
export const playChapters={ox:['drive','황소 이끌기'],wheel:['wheel','바퀴 끼우기'],rice:['grain','쌀 뜨기'],ledger:['ledger','장부 쓰기']}
