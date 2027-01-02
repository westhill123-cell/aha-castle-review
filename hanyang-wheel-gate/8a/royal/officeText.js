// Venue note only on a visit. The stand-alone illustration retains its four reading levels.
export const counsel={
 id:'book',name:'사정전',title:'어떤 소식이 궁궐에 왔을까?',
 text:[
  '사정전은 왕과 신하들이 만나 나라의 일을 이야기하던 곳이에요. 들은 말을 잊지 않으려면 어떻게 할까요? 그림 속 책을 열어 봐요.',
  '사정전에서 왕과 신하들은 여러 곳의 소식을 듣고 나랏일을 의논했어요. 지난 일을 살펴볼 때는 기록이 도움이 돼요. 그림 속 책을 넘겨 봐요.',
  '사정전은 왕이 신하들과 나랏일을 의논하던 편전이에요. 여러 곳의 사정을 살피려면 먼저 소식을 모아야 해요. 글로 적어 두면 나중에 다시 찾아볼 수 있어요.',
  '사정전은 왕이 신하들과 자주 만나 보고를 받고 나랏일을 의논하던 편전이에요. 큰 의례가 열리던 근정전과 쓰임이 달랐지요. 기록을 남기면 서로 다른 시기의 사정도 견줄 수 있어요.'
 ],
 voice:i=>'/royal/council/desk'+i+'.mp3'
}
export const readings=()=>counsel.text.map((msg,i)=>({id:'desk'+i,msg:counsel.title+' '+msg}))
