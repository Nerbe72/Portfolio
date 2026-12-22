import { createPortal } from 'react-dom'
import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useInView } from '../hooks/useInView'
import ScentMixer from './ScentMixer'
import {
  isDefaultScent,
  getBlendTitle,
} from '../utils/scentTheme'
import './Footer.css'

export default function Footer({scentValues,onChange,previous,onSelect}) {
  const [ref, inView] = useInView(0.3)
  const [mixerOpen, setMixerOpen] = useState(false)
  const lastTrigger=useRef(null)
  useEffect(()=>{
    function open(){
      lastTrigger.current=document.activeElement
      setMixerOpen(true)
    }
    window.addEventListener('atelier',open)
    return ()=>window.removeEventListener('atelier',open)
  },[])
  useEffect(() => {
    if (!mixerOpen) return
    const trigger = lastTrigger.current || document.querySelector('.scent-trigger-btn')
    const escape = event => {
      if (event.key === 'Escape') setMixerOpen(false)
    }
    document.addEventListener('keydown', escape)
    return () => {
      document.removeEventListener('keydown', escape)
      trigger?.focus({ preventScroll: true }); lastTrigger.current=null
    }
  }, [mixerOpen])

  const activeLabel = isDefaultScent(scentValues) ? 'Atelier' : getBlendTitle(scentValues)

  return (
    <footer id="contact" className="footer">
      <div className="container footer-inner" ref={ref}>
        <motion.div
          className="footer-top"
          initial={{ opacity: 0, y: 20 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.5 }}
        >
          <p className="section-label">Contact</p>
          <h2 className="footer-heading">함께할 수 있기를 기대합니다.</h2>
          <p className="footer-sub">
            게임 개발, 협업, 또는 궁금한 것이 있다면 언제든지 연락해주세요.
          </p>

          <div className="footer-links">
            <a href="mailto:nerb0702@gmail.com" className="footer-link">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="2" y="4" width="20" height="16" rx="2"/>
                <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>
              </svg>
              nerb0702@gmail.com
            </a>
            <a href="tel:01021272107" className="footer-link">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 12a19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 3.6 1.27h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L7.91 8.91a16 16 0 0 0 6.08 6.08l.91-.91a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/>
              </svg>
              010-2127-2107
            </a>
            <a
              href="https://github.com/Nerbe72"
              target="_blank"
              rel="noopener noreferrer"
              className="footer-link"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 0C5.374 0 0 5.373 0 12c0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23A11.509 11.509 0 0 1 12 5.803c1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576C20.566 21.797 24 17.3 24 12c0-6.627-5.373-12-12-12z"/>
              </svg>
              GitHub
            </a>
          </div>
        </motion.div>

        <motion.div
          className="footer-bottom"
          initial={{ opacity: 0 }}
          animate={inView ? { opacity: 1 } : {}}
          transition={{ delay: 0.3, duration: 0.5 }}
        >
          <span>© 2025–2026 이호진. All rights reserved.</span>
          <span className="footer-made">Built with Vite + React</span>
        </motion.div>

        {/* 미니멀 향수병 아이콘 버튼 — 현재 적용된 배합 이름 표시 및 조향실 토글 */}
        <div className="scent-trigger-wrap">
          <button
            type="button"
            className={`scent-trigger-btn${mixerOpen || !isDefaultScent(scentValues) ? ' active' : ''}`}
            onClick={() => setMixerOpen((v) => !v)}
            aria-label={mixerOpen ? "조향실 닫기" : "배경 조향실 열기"}
            aria-expanded={mixerOpen}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <rect x="9" y="2" width="6" height="3" rx="0.8" />
              <path d="M10.5 5v2.5h3V5" />
              <rect x="5" y="7.5" width="14" height="14.5" rx="3" />
              <line x1="8.5" y1="12.5" x2="15.5" y2="12.5" />
              <line x1="9.5" y1="15.5" x2="14.5" y2="15.5" />
            </svg>
            <span>조향실 · {activeLabel}</span>
          </button>
        </div>
      </div>

      <p className="afterword">게임이 끝난 뒤에도, 그 세계의 잔향이 남도록.</p>
      <p className="footer-credit">Created by AI, Designed by 이호진</p>
      {import.meta.env.PROD && import.meta.env.VITE_VISIT_ENDPOINT && (
        <p className="footer-credit">방문 통계를 위해 방문 일시, 화면을 열어 둔 시간, 프로젝트별 열람 횟수를 기록합니다.</p>
      )}

      {createPortal(<AnimatePresence>
        {mixerOpen && (
          <ScentMixer
            values={scentValues}
            onChange={onChange}
            previous={previous}
            onSelect={onSelect}
            onClose={() => setMixerOpen(false)}
          />
        )}
      </AnimatePresence>,document.body)}
    </footer>
  )
}
