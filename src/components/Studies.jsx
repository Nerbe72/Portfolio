import Dice from './DiceStudy'
import {MatchStudy, PortalStudy, Pathfinder} from './Experiments'
import {useState} from 'react'

export function MemoryStudy(){
 const [step,set]=useState(0)
 const memories=['지난 토요일 오후, 함께 카페 창가에 앉아 따뜻한 커피를 마셨다.','토요일에 카페 창가에서 함께 커피를 마셨다.','지난 주말에 함께 카페에 갔다.','함께 카페에 간 적이 있다.','카페에 대한 어렴풋한 기억만 남았다.']
 return <div className="study memory"><small>기억 풍화 · 설명을 위한 가상 예시</small><p aria-live="polite">{memories[step]}</p>
 <label>회상 단계 {step} / 4<input type="range" min="0" max="4" value={step} onChange={e=>set(+e.target.value)}/></label></div>
}

export function TargetStudy(){
 const [fixed,set]=useState(true)
 return <div className="study"><small>추적 대상 선택 · 개념도</small>
 <svg viewBox="0 0 320 78" role="img" aria-label={fixed?'가까운 두 번째 플레이어를 추적':'먼 호스트만 추적'}>
 <path d={fixed?'M206 17L271 49l-12 1m12-1-7-10':'M206 17L47 49l10-8m-10 8 13 4'} fill="none" stroke="currentColor" strokeWidth="2"/>
 <circle cx="206" cy="17" r="7" fill="#db7056"/><text x="222" y="16">적</text>
 <text x="10" y="70">P1 · 호스트</text><text x="245" y="70">P2 · 합류</text></svg>
 <button onClick={()=>set(!fixed)}>{fixed?'수정 전 보기':'수정 후 보기'}</button> {fixed?'현재 · 최단 거리':'이전 · 호스트 고정'}</div>
}

function Network(){
 const [node,set]=useState(1)
 return <div className="study"><small>데이터의 흐름 · 각 역할을 선택해 보세요</small>
 <div className="nodes">{['HTTP 서버','마스터 클라이언트','개별 클라이언트'].map((name,i)=><button key={name} aria-pressed={node===i} onClick={()=>set(i)}>{name}</button>)}</div>
 <p aria-live="polite">{['로그인 → JWT 발급 · 퀘스트와 배너, 서버 시각 제공','Photon 룸 → 몬스터 생성과 AI → 전투 판정 → 처치 보상 전달','플레이어 입력 → 상태 동기화 · 로컬 JSON과 PlayerPrefs에 진행 상황과 설정 저장'][node]}</p></div>
}

function MapStudy(){
 const [seed,set]=useState(1)
 const [stage,show]=useState(3)
 let x=0,y=0
 const path=[0],branches=new Set(),rooms=new Set()
 while(x<10||y<6){
   if(y===6||(x<10&&Math.sin(seed*413+path.length*71.63)>-.22))x++
   else y++
   path.push(y*11+x)
   const dy=Math.cos(seed+x*y)>0?1:-1
   if(y+dy>=0&&y+dy<7){
     const cell=(y+dy)*11+x
     branches.add(cell)
     if(x>0&&x<10){rooms.add(cell+1);rooms.add(cell-1)}
   }
 }
 return <div className="study"><small>경로 생성 원리 · 단순화한 예시 · SEED {seed}</small>
 <div className="map-study" role="img" aria-label="왼쪽 위에서 오른쪽 아래까지 이어지는 경로와 주변 공간">{Array.from({length:77},(_,i)=><i key={i} className={path.includes(i)?'route':stage>=2&&branches.has(i)?'branch':stage===3&&rooms.has(i)?'room':''}>{i===0?'S':i===76?'E':''}</i>)}</div>
 <div className="nodes">{['경로','분기','방 배치'].map((s,i)=><button key={s} aria-pressed={stage===i+1} onClick={()=>show(i+1)}>{s}</button>)}<button onClick={()=>set(seed+1)}>시드 변경 ↻</button></div></div>
}
export function Study({slug}){
 if(slug==='network')return <Network/>
 if(slug==='dice-knight')return <Dice/>
 if(slug==='procedural-gen')return <><MapStudy/><Pathfinder/></>
 if(slug==='non-euclidean')return <PortalStudy/>
 if(slug==='crystal-match')return <MatchStudy/>
 return null
}
