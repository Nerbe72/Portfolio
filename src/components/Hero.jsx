import { motion } from 'framer-motion'
import './Hero.css'
import Showcase from './Showcase'

export default function Hero({values,onSelect}) {
  return (
    <section id="hero" className="hero">
      <div className="container hero-content">
        <div className="intro-copy">
        <motion.p
          className="hero-eyebrow"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.6 }}
        >
          UNITY 6 · C# · GAME ARCHITECTURE
        </motion.p>

        <motion.h1
          className="hero-title"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35, duration: 0.7 }}
        >
          <span className="hero-name">이호진 / GAME CLIENT DEVELOPER</span>
          플레이를 만들고,<br />
          <span className="hero-highlight">경험을 설계합니다.</span>
        </motion.h1>

        <motion.p
          className="hero-desc"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5, duration: 0.6 }}
        >
          Unity와 C#으로 액션 게임의 전투와 멀티플레이를 구현합니다.{' '}
          <br />
          회피 한 번의 타이밍부터 보스가 다음 공격을 고르는 규칙까지 설계합니다.
        </motion.p>

        <motion.div
          className="hero-actions"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.65, duration: 0.6 }}
        >
          <a href="#projects" className="btn btn-primary">작업물 둘러보기 <span aria-hidden="true">↓</span></a>
          <a href="#contact" className="btn btn-ghost">연락하기</a>
        </motion.div>

        </div><Showcase values={values} onSelect={onSelect} />
        <motion.div
          className="hero-scroll"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.2, duration: 0.8 }}
        >
          <span className="scroll-line" />
          <span className="scroll-label">스크롤</span>
        </motion.div>
      </div>
    </section>
  )
}
