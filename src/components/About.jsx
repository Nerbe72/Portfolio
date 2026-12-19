import { motion } from 'framer-motion'
import { useInView } from '../hooks/useInView'
import './About.css'

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: (i = 0) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.12, duration: 0.55, ease: 'easeOut' },
  }),
}

export default function About() {
  const [ref, inView] = useInView(0.2)

  return (
    <section id="about" className="about">
      <div className="container" ref={ref}>
        <motion.p className="section-label" variants={fadeUp} initial="hidden" animate={inView ? 'visible' : 'hidden'}>
          About
        </motion.p>
        <motion.h2 className="section-title" variants={fadeUp} custom={1} initial="hidden" animate={inView ? 'visible' : 'hidden'}>
          소개
        </motion.h2>

        <div className="about-grid">
          <motion.div
            className="about-text"
            variants={fadeUp} custom={2} initial="hidden" animate={inView ? 'visible' : 'hidden'}
          >
            <p>
              안녕하세요, 게임 클라이언트 개발자 <strong>이호진</strong>입니다.
              어릴 때부터 누군가에게 감동과 영감을 주는 작품을 만들고 싶었습니다.
            </p>
            <p>
              가장 자신 있고 즐거운 일은 <strong>액션 게임의 시스템을 설계하는 것</strong>입니다.
              Knight Ascendant 2에서는 플레이어의 연속 회피와 보스의 거리별 공격 패턴을 구현했습니다. Dice Knight에서는 주사위를 굴리는 경로에 따라 공격과 방어가 달라지는 규칙을 만들었습니다.
            </p>
            <p>
              스토리와 세계관을 만드는 일에도 관심이 많습니다. 게임 전체를 바라보며 어떤 경험에 어떤 시스템이 필요한지 빠르게 판단하는 개발자로 성장하고 싶습니다.
            </p>
            <p>
              아이디어를 구체화하고 구현하는 과정에서 <strong>AI Agent를 적극 활용</strong>합니다.
            </p>
            <p>
              최근에는 우리와 같은 시간대를 살아가며 자신만의 일상을 보내는 로컬 AI 친구 <strong>하루(ProjectF)</strong>를 만들고 있습니다.
              직접 대화를 나누며 하루의 기억과 일상이 자연스럽게 이어지는지 확인하고, 오래 기억에 남을 경험을 만드는 데 집중하고 있습니다.
            </p>
          </motion.div>

          <motion.div
            className="about-stats"
            variants={fadeUp} custom={3} initial="hidden" animate={inView ? 'visible' : 'hidden'}
          >
            {[
              { value: '6', label: '게임 4개 · 기술 데모 2개' },
              { value: 'Unity', label: '주 엔진' },
              { value: 'C#', label: '주 언어' },
              { value: 'PC · Console · Mobile', label: '주 플랫폼', isLong: true },
            ].map(stat => (
              <div key={stat.label} className="stat-card">
                <span className={`stat-value ${stat.isLong ? 'long' : ''}`}>{stat.value}</span>
                <span className="stat-label">{stat.label}</span>
              </div>
            ))}
            <p className="favorite-games"><strong>좋아하는 게임</strong><br />
               {['소울라이크 장르','할로우 나이트 시리즈','고스트 트릭','클레르 옵스퀴르: 33 원정대','리버스: 1999'].map((game,i)=><span key={game}><small>0{i+1}</small>{game}</span>)}
            </p>
          </motion.div>
        </div>
        <aside className="scent-story">
          <p className="section-label">Games &amp; Scent</p>
          <h3>게임 속 세계를 현실에서 향으로 기억할 수 있다면</h3>
          <p>좋아하는 게임의 향수를 사고 싶었지만 가격이 부담스러워 포기한 적이 있습니다.
            그때의 아쉬움이 ‘내가 좋아하는 향을 직접 만들어 보면 어떨까?’ 하는 기대로 바뀌면서 조향을 시작했습니다.</p>
          <p>언젠가는 플레이어가 현실에서 어떤 향을 맡았을 때 게임 속에서 오래 머문 장소나 마음에 남은 장면을 떠올리게 하고 싶습니다.
            <strong> 향으로 게임 속 세계와 현실의 플레이어를 잇는 것</strong>이 제 목표입니다.</p>
          <button className="btn btn-ghost" onClick={() => window.dispatchEvent(new Event('atelier'))}>나만의 잔향 만들기 ↗</button>
        </aside>
      </div>
    </section>
  )
}
