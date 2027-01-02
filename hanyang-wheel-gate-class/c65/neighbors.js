// The only thing kept about a conversation is which fictitious inhabitant
// answered. Repeated greetings can lead to different observations.
export const stalls={
 gam:['감 가게 주인','gam','감 말리기',
  '주황빛 감이 왔어요! 껍질을 벗기고 줄에 걸어 볼까요?',
  '바람이 통하는 곳에 걸어 두면 감이 조금씩 말라요.'],
 jar:['그릇집 주인','jar','그릇 빚기',
  '여기 놓인 그릇들을 보세요. 물레를 돌리며 흙으로 빚었어요.',
  '나비 도장을 꾹! 흙에 찍은 무늬가 굽고 나서도 보여요.'],
 root:['채소 가게 주인','garden','텃밭으로',
  '이 무는 가게 뒤에서 길렀어요. 함께 뽑아 볼까요?',
  '이 무를 썰어 말리면 무말랭이가 돼요. 감도 말려 볼까요?'],
 silk:['옷감집 주인','cloth','도장 찍기',
  '제 손에 든 천이 하늘하늘 흔들려요. 보자기에 무늬를 찍어 볼까요?',
  '‘양쪽’을 고르고 왼쪽에 오리를 찍어 봐요. 오른쪽 오리는 어디를 볼까요?'],
 maple:['단풍잎을 든 아이','river','잎배 띄우기',
  '빨간 잎, 노란 잎! 개울물에 잎이 둥둥 떠다녀요.',
  '배 옆에 빨간 잎도 띄워 봤어요? 누가 먼저 다리를 지날까요?'],
 breeze:['바람개비를 든 아이','river','바람 만나기',
  '바람이 솔솔 불면 바람개비가 뱅글뱅글! 잎배도 바람을 탈 수 있어요.',
  '개울에서 돛을 접어 봐요. 이번에는 펴고 가 볼까요?'],
 scroll:['두루마리를 든 선비','tale','다솜이 만나기',
  '제가 든 건 두루마리예요. 기다란 종이를 돌돌 말아 두었어요.',
  '장터에서 다솜이를 봤어요. 한낮에 누구를 만나기로 했대요.'],
 watch:['옷감집을 구경하는 아이','cloth','보자기 꾸미기',
  '천을 한 번 접었다가 또 접으면 몇 겹일까요? 손으로 접어 봐요.',
  '보자기에 무늬를 찍으면 저기 옷감집 앞에 걸어 둘 수 있어요.'],
 bundle:['보따리를 멘 사람','cloth','보자기 보기',
  '천으로 물건을 싸서 묶었어요. 이게 제 보따리예요.',
  '이 천이 보자기예요. 어떤 무늬를 넣으면 제 보따리를 금방 찾을까요?'],
 fan:['부채를 든 선비','river','개울가로',
  '손을 살랑살랑. 이 부채로 시원한 바람을 만들어요.',
  '다리 밑 개울에 가 봤어요? 작은 물고기들이 함께 헤엄쳐요.'],
 bridgeChild:['다리 건너편 아이','river','오리 만나기',
  '다리 밑에 놀러 온 오리 가족을 봤어요. 배를 띄워 만나러 갈까요?',
  '오리 가족을 한 마리씩 살짝 눌러 봐요. 다들 뭐라고 할까요?'],
 chat:['이야기꾼','gam','곶감 이야기',
  '호랑이가 무서워한 과일이 있대요. 감 가게에서 인형극으로 볼 수 있어요.',
  '그게 뭔지 알아요? 바로 곶감이래요. 호랑이는 왜 놀랐을까요?'],
 listen:['이야기를 듣는 사람','gam','감 가게로',
  '옛이야기 속 호랑이는 어떤 얼굴일까요? 감 가게에 같이 가 봐요.',
  '아기는 곶감을 보고 뚝 그쳤대요. 호랑이는 깜짝 놀랐고요.'],
 inkkeeper:['그림을 찍는 장인','woodcut','그림 찍기',
  '나무판에 새긴 호랑이를 종이로 옮겨 볼까요?',
  '한 장 더 찍어 보세요. 이번엔 어떤 동물이 좋을까요?'],
 reel:['연 가게 주인','kites','연 고르기',
  '연실을 감고 푸는 도구를 얼레라고 해요. 연을 하나 골라 볼까요?',
  '저기 나무 그늘 너머에 연 날리기 좋은 마당이 있어요.'],
 windboy:['산들바람을 찾는 아이','kites','연 가게로',
  '바람이 불어요! 바람개비가 뱅글뱅글 돌아요.',
  '연을 들고 나무 그늘 너머 넓은 마당으로 놀러 가요.'],
 porter:['짐을 나르는 사람','jar','그릇집으로',
  '다리 건너 장터에 가요. 그릇집에 들러 새 그릇을 보고 싶어요.',
  '이렇게 큰 짐은 등에 지고 나르면 두 손이 자유로워요.']
}
const valid=new Set(Object.keys(stalls))
export const acquaintances=a=>Array.isArray(a)?[...new Set(a.slice(0,32).filter(k=>valid.has(k)))]:[]
export function conversation(id,record,count){
 if(!valid.has(id))return null
 const [name,to,verb,first,second]=stalls[id]
 let text=count%2?second:first,button=verb
 if(id==='bridgeChild'&&count%2)return {name,text:'저기 막대 그림자 보여요? 아침과 한낮에 길이가 달라요.',to:'sun',button:'그림자 보러 가기'}
 if(id==='scroll'&&count%3===2)return {name,text:'길을 가는 사람들도 시각을 알 수 있게 여기에 해시계를 놓았대요.',to:'sun',button:'해시계 보러 가기'}
 if(id==='root'&&count%2)return {name,text,to:'gam',button:'감 말리기'}
 if(id==='gam'&&record.dried&&!record.tiger){text='이제 곶감이 됐네요! 호랑이도 궁금한가 봐요.';button='호랑이 만나기'}
 if(id==='reel'&&record.pressProof){text='그림전에서 찍은 그림이네요! 연에 붙여서 같이 날려 볼까요?';button='내 그림연 보기'}
 if(id==='inkkeeper'&&record.pressProof){text='그림을 가게에 걸었어요. 건너편에서 이 그림을 붙인 연도 찾아볼까요?';return {name,text,to:'kites',button:'내 그림연 보기'}}
 if(id==='jar'&&record.pot){text=count%2?'다음 그릇엔 무슨 무늬를 남길까요?':'여기 우리 가게 앞에 직접 빚은 그릇을 놓았어요.';button='내 그릇 보기'}
 if(id==='silk'&&record.pattern){text=count%2?second:'예쁜 보자기를 걸어 뒀어요. 다음에는 무슨 색으로 꾸밀까요?'}
 if(id==='maple'&&record.pattern&&!record.sailMade){text='내가 만든 보자기를 돛으로 쓰면 어떨까요? 배에 달아 봐요.';button='돛 달러 가기'}
 if(id==='breeze'&&record.windTrial){text=count%2?first:'돛을 올렸을 때와 내렸을 때, 내 잎배는 언제 더 빨랐어요?'}
 return {name,text,to,button}
}
