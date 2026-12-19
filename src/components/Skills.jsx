import { motion } from 'framer-motion'
import { useInView } from '../hooks/useInView'
import './Skills.css'

const skills = [
  {
    category: '언어 및 앱 개발',
    example: 'Ratio-Mixer · 모바일 앱과 펌프 제어',
    items: ['C#', 'Python', 'Dart · Flutter'],
  },
  {
    category: '엔진 & 프레임워크',
    example: '무브인터랙티브 · xNode 스킬과 이펙트 분리',
    items: ['Unity 3D / 2D', 'xNode', 'UniTask', 'PrimeTween', 'Newtonsoft.Json'],
  },
  {
    category: '게임 시스템 설계',
    example: 'Knight Ascendant 2 · 보스 AI와 회피 판정',
    items: [
      'Addressables / AssetBundle',
      'ScriptableObject',
      'FSM / Behaviour Tree',
      'uGUI / UnityAction',
    ],
  },
  {
    category: '네트워크 & 백엔드',
    example: 'Knight Ascendant 2 · 2인 전투 동기화',
    items: ['Photon (PUN2)', 'Node.js', 'Firebase Realtime Database'],
  },
  {
    category: 'ProjectF · 로컬 AI',
    example: '하루 · 장기 기억과 일상 관리',
    items: ['TypeScript / Node.js', 'SQLite', 'llama.cpp', 'PWA / Web Push'],
  },
  {
    category: '툴 & 협업',
    example: '무브인터랙티브 · Unity Version Control',
    items: ['Git / GitHub', 'Unity Version Control', 'AI Agent 활용'],
  },
]

export default function Skills() {
  const [ref, inView] = useInView(0.1)

  return (
    <section id="skills" className="skills">
      <div className="container" ref={ref}>
        <motion.p
          className="section-label"
          initial={{ opacity: 0, y: 20 }} animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.5 }}
        >
          Skills
        </motion.p>
        <motion.h2
          className="section-title"
          initial={{ opacity: 0, y: 20 }} animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ delay: 0.1, duration: 0.5 }}
        >
          기술 스택
        </motion.h2>

        <div className="skills-grid">
          {skills.map((group, gi) => (
            <motion.div
              key={group.category}
              className="skill-group"
              initial={{ opacity: 0, y: 25 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ delay: gi * 0.08 + 0.2, duration: 0.5 }}
            >
              <h3 className="skill-category">{group.category}</h3>
              <ul className="skill-list">
                {group.items.map(item => (
                  <li key={item} className="skill-item">{item}</li>
                ))}
              </ul>
              <p className="skill-example">{group.example}</p>
            </motion.div>
          ))}
        </div>
      </div>
      <aside className="container mixer-project" aria-label="졸업 작품">
        <div>
          <p className="section-label">Graduation Project</p>
          <h3>스마트 칵테일 믹서 · Ratio-Mixer</h3>
        </div>
        <p>Flutter 앱에서 레시피를 선택하면 제조 요청이 Firebase Realtime Database의 대기열에 등록됩니다.
          라즈베리 파이에서 실행되는 Python 프로그램이 요청을 읽고 GPIO로 재료별 펌프를 제어합니다.</p>
      </aside>
    </section>
  )
}
