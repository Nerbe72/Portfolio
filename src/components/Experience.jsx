import { useState } from 'react'
import './Experience.css'

const technologies = [
  'Unity', 'C#', 'Git', 'Unity Version Control', 'Addressables',
  'ScriptableObject', 'xNode', 'UniTask', 'PrimeTween', 'Newtonsoft.Json',
]

const responsibilities = [
  {
    title: '기존 카메라 버그 수정과 수동 조작 추가',
    items: [
      {
        title: '카메라가 지면 아래로 파고드는 문제',
        description: '프로젝트에 이미 구현돼 있던 스프링 암의 충돌 처리 과정을 추적했습니다. 지면 충돌 결과를 거리순으로 정렬한 배열이 이후 단계에서 덮어써지고 있었습니다. 정렬된 결과가 카메라 위치 계산까지 유지되도록 수정했습니다.',
      },
      {
        title: '가상의 주시점을 이용한 수동 조작',
        description: '기존 스프링 암의 동작을 유지하면서 시점을 움직이기 위해 카메라가 바라볼 가상의 대상을 두었습니다. 이 대상을 기준으로 좌우 회전각(Yaw)과 상하 회전각(Pitch)을 조절하도록 구현했습니다.',
      },
    ],
  },
  {
    title: '스테이지 자동 생성과 스킬·이펙트 분리',
    items: [
      {
        title: '절차적 생성 기반 스테이지 자동화',
        description: '맵 환경, 스폰, 배치 건축물, 드롭 아이템 등의 조합이 자동으로 이루어지는 절차적 생성 시스템을 구현했습니다.',
      },
      {
        title: '스킬과 이펙트 분리 및 오브젝트 투명화',
        description: 'xNode 그래프 기반으로 스킬과 이펙트 로직을 분리하고, 오브젝트 투명화(Dither) 기능 등을 구현해 시각적 피드백을 개선했습니다.',
      },
    ],
  },
  {
    title: '아이템·인벤토리와 스탯 관리',
    items: [
      {
        title: '유연한 데이터 관리',
        description: 'ScriptableObject 기반 아이템·인벤토리 데이터 관리와 이벤트 기반 플레이어 스탯 관리 시스템을 설계했습니다. 신규 기능 추가 시 코드 결합도를 낮추고 유연하게 확장할 수 있는 기반을 마련했습니다.',
      },
    ],
  },
  {
    title: '몬스터 전투와 마을 NPC, 저장 기능',
    items: [
      {
        title: '전투 및 AI 로직',
        description: '몬스터 랜덤 위치 스폰 시스템을 개발했습니다. 1개 테마의 일반 몬스터 3종과 보스 몬스터 1종에 대한 공격 로직 및 투사체·레이저·스폰 스킬을 구현했습니다.',
      },
      {
        title: '환경 및 상호작용',
        description: '아웃게임 마을 전체 씬을 구성하고, RawImage 기반 UI와 데이터 시트 기반 NPC 상호작용 분기 로직을 구현했습니다.',
      },
      {
        title: '플레이어 세이브·로드',
        description: 'Newtonsoft를 활용한 JSON 기반 플레이어 세이브·로드 기능을 구현했습니다.',
      },
    ],
  },
  {
    title: '기타 경험',
    items: [
      {
        title: '클라이언트 프로그래머 기술 면접',
        description: '클라이언트 프로그래머 채용 시 1차 기술 면접을 전담하여 지원자의 기술 스택과 직무 적합성을 평가했습니다.',
      },
    ],
  },
]

function ResponsibilityItems({ items }) {
  return (
    <ul className="experience-items">
      {items.map(item => (
        <li key={item.title}>
          <h4>{item.title}</h4>
          <p>{item.description}</p>
        </li>
      ))}
    </ul>
  )
}

export default function Experience() {
  const [activeIndex, setActiveIndex] = useState(0)

  const handleTabKey = (event, index) => {
    let next
    if (event.key === 'ArrowDown') next = (index + 1) % responsibilities.length
    else if (event.key === 'ArrowUp') next = (index - 1 + responsibilities.length) % responsibilities.length
    else if (event.key === 'Home') next = 0
    else if (event.key === 'End') next = responsibilities.length - 1
    else return
    event.preventDefault()
    setActiveIndex(next)
    document.getElementById(`experience-tab-${next}`)?.focus()
  }

  return (
    <section id="experience" className="experience" aria-labelledby="experience-title">
      <div className="container">
        <p className="section-label">Experience</p>
        <h2 id="experience-title" className="section-title">실무 경험</h2>
        <div className="experience-overview">
          <div className="experience-role">
            <div>
              <h3>무브인터랙티브 <span>클라이언트 프로그래머</span></h3>
              <p className="experience-project">닌텐도 콘솔용 3D 게임 · 미출시<br />14인 팀 · 클라이언트 4명 · 4개월 근무</p>
            </div>
          </div>
          <div className="experience-tech">
            <h4 className="experience-tech-label">사용 기술 및 환경</h4>
            <ul className="experience-technologies">
              {technologies.map(technology => <li key={technology} className="tag">{technology}</li>)}
            </ul>
          </div>
        </div>
        <div className="experience-summary">
          <p>일반 몬스터 3종과 보스 1종의 공격 로직을 구현하고, 기존 스프링 암 카메라가 지면 아래로 파고드는 문제를 해결했습니다.</p>
          <p>스테이지 생성과 아이템·스탯 관리 구조를 설계했습니다. 마을 NPC 상호작용과 저장 기능을 구현하고, 팀원들과 반복 작업을 찾아 협업 도구로 일부 과정을 자동화했습니다.</p>
        </div>

        <div className="experience-desktop">
          <div className="experience-tabs" role="tablist" aria-label="주요 업무" aria-orientation="vertical">
            {responsibilities.map((group, index) => (
              <button
                key={group.title}
                id={`experience-tab-${index}`}
                className="experience-tab"
                type="button"
                role="tab"
                aria-selected={activeIndex === index}
                aria-controls={`experience-panel-${index}`}
                tabIndex={activeIndex === index ? 0 : -1}
                onPointerEnter={event => {
                  if (event.pointerType === 'mouse') setActiveIndex(index)
                }}
                onFocus={() => setActiveIndex(index)}
                onClick={() => setActiveIndex(index)}
                onKeyDown={event => handleTabKey(event, index)}
              >
                <span className="experience-number" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
                <span>{group.title}</span>
                <span className="experience-arrow" aria-hidden="true">→</span>
              </button>
            ))}
          </div>
          <div className="experience-panels">
            {responsibilities.map((group, index) => (
              <div
                key={group.title}
                id={`experience-panel-${index}`}
                className={`experience-panel${activeIndex === index ? ' is-active' : ''}`}
                role="tabpanel"
                aria-labelledby={`experience-tab-${index}`}
                aria-hidden={activeIndex !== index}
                inert={activeIndex !== index}
                tabIndex={activeIndex === index ? 0 : -1}
              >
                <p className="experience-panel-label">{String(index + 1).padStart(2, '0')} / RESPONSIBILITIES</p>
                <h3>{group.title}</h3>
                <ResponsibilityItems items={group.items} />
              </div>
            ))}
          </div>
        </div>

        <div className="experience-mobile">
          {responsibilities.map((group, index) => (
            <details key={group.title} className="experience-disclosure">
              <summary>
                <span className="experience-number" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
                <span>{group.title}</span>
                <span className="experience-arrow" aria-hidden="true">+</span>
              </summary>
              <ResponsibilityItems items={group.items} />
            </details>
          ))}
        </div>
      </div>
    </section>
  )
}
