import {useState} from 'react'

function findRoute(walls){
 const open=new Set([0]),cost=new Map([[0,0]]),parent=new Map()
 const score=i=>cost.get(i)+Math.hypot(6-i%7,4-Math.floor(i/7))
 while(open.size){
  const i=[...open].sort((a,b)=>score(a)-score(b))[0]
  if(i===34){
   const path=[i]
   while(parent.has(path[0]))path.unshift(parent.get(path[0]))
   return path
  }
  open.delete(i)
  for(const j of [i-7,i+7,i-1,i+1]){
   if(j<0||j>34||Math.abs(i%7-j%7)>1||walls.includes(j))continue
   const next=cost.get(i)+1
   if(next>=(cost.get(j)??Infinity))continue
   parent.set(j,i);cost.set(j,next);open.add(j)
  }
 }
 return []
}
export function Pathfinder(){
 const initial=[2,9,16,18,25,32]
 const [walls,set]=useState(initial)
 const path=findRoute(walls)
 return <div className="study"><small>A* 탐색 · 칸을 눌러 장애물을 놓거나 지워 보세요</small>
 <div className="board maze">{Array.from({length:35},(_,i)=><button key={i} disabled={!i||i===34} aria-label={(Math.floor(i/7)+1)+'행 '+(i%7+1)+'열'} aria-pressed={walls.includes(i)} onClick={()=>set(walls.includes(i)?walls.filter(j=>j!==i):[...walls,i])}>{i===0?'S':i===34?'E':walls.includes(i)?'■':path.includes(i)?'·':''}</button>)}</div>
 <p aria-live="polite">{path.length?'최단 경로 '+(path.length-1)+'칸':'출구로 가는 길이 막혔습니다.'}</p>
 <button onClick={()=>set(initial)}>장애물 초기화</button></div>
}

export function PortalStudy(){
 const [progress,set]=useState(30)
 const x=progress<25?progress*2:progress>75?100+progress*2:progress+25
 return <div className="study"><small>통로 연결 개념도 · 카메라를 이동해 보세요</small>
 <svg viewBox="0 0 320 130" aria-label="긴 복도 중간을 짧은 통로로 연결한 평면도" role="img">
 <path d="M10 25H310M10 49H310M60 25V90H110V25M260 49L110 114H60V49" fill="none" stroke="currentColor" strokeDasharray="3 3"/>
 <text x="112" y="17">화면에 보이는 통로</text><text x="126" y="118">실제로 지나는 통로</text>
 <circle cx={10+progress*3} cy="37" r="5" opacity=".55"/><circle cx={10+x} cy={progress>=25&&progress<=75?102:37} r="6"/></svg>
 <label>이동 위치 {progress}%<input type="range" min="0" max="100" value={progress} onChange={e=>set(+e.target.value)}/></label></div>
}

export function MatchStudy(){
 const [stage,set]=useState(0)
 const boards=['BDACAACABCDB','BDACAAACBCDB','BDAC   CBCDB','   CBDACBCDB','DABCBDACBCDB']
 return <div className="study"><small>타일 처리 순서 · 축소 예시</small>
 <div className="tiles">{boards[stage].split('').map((v,i)=><i key={i} style={{color:{A:'#e99571',B:'#69bfa9',C:'#ba96ee',D:'#7bb1ef'}[v]}}>{{A:'◆',B:'●',C:'▲',D:'✦'}[v]}</i>)}</div>
 <div className="nodes">{['처음','교환','제거','낙하','보충'].map((v,i)=><button key={v} aria-pressed={i===stage} onClick={()=>set(i)}>{v}</button>)}</div>
 <p aria-live="polite">{['가운데 줄 오른쪽 두 타일을 교환합니다.','가로로 같은 보석 세 개가 이어집니다.','세 보석을 한 번에 제거합니다.','위의 보석이 빈자리로 떨어집니다.','맨 위를 채운 뒤 연쇄 매칭을 확인합니다.'][stage]}</p></div>
}
