import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import './Navbar.css'

const navLinks = [
  { label: '소개', href: '#about' },
  { label: '실무 경험', href: '#experience' },
  { label: '프로젝트', href: '#projects' },
  { label: '기술 스택', href: '#skills' },
  { label: '연락처', href: '#contact' },
]

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => {
    const escape = event => {
      if (event.key === 'Escape' && menuOpen) {
        setMenuOpen(false)
        document.querySelector('.hamburger')?.focus()
      }
    }
    document.addEventListener('keydown', escape)
    return () => document.removeEventListener('keydown', escape)
  }, [menuOpen])

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40)
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <motion.header
      className={`navbar${scrolled ? ' scrolled' : ''}`}
      initial={{ y: -80, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.6, ease: 'easeOut' }}
    >
      <div className="container navbar-inner">
        <a href="#hero" className="navbar-logo">
          <span className="navbar-brand-serif">HOJIN</span>
          <span className="navbar-brand-sub">/ GAME CLIENT &amp; SCENT</span>
        </a>

        {/* 데스크톱 메뉴 */}
        <nav className="navbar-links" style={{ alignItems: 'center' }}>
          {navLinks.map(link => (
            <a key={link.href} href={link.href} className="navbar-link">
              {link.label}
            </a>
          ))}
        </nav>

        <button type="button" className="atelier-link" onClick={() => window.dispatchEvent(new Event('atelier'))} aria-label="조향실 열기"><svg viewBox="0 0 24 24" width="19" fill="none" stroke="currentColor" strokeWidth="1.4"><path d="M8 2h8v3H8zM10 5v3L4 12v8l2 2h12l2-2v-8l-6-4V5M4 15h16M12 10v9"/></svg>조향실</button>
        {/* 모바일 액션 (데스크톱에선 숨김) */}
        <div className="mobile-nav-actions">
          <button
            className={`hamburger${menuOpen ? ' open' : ''}`}
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label={menuOpen ? '메뉴 닫기' : '메뉴 열기'}
            aria-expanded={menuOpen}
            aria-controls={menuOpen ? 'mobile-menu' : undefined}
          >
            <span /><span /><span />
          </button>
        </div>
      </div>

      {/* 모바일 드로어 */}
      <AnimatePresence>
        {menuOpen && (
          <motion.nav
            id="mobile-menu" className="mobile-menu"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25 }}
          >
            {navLinks.map(link => (
              <a
                key={link.href}
                href={link.href}
                className="mobile-link"
                onClick={() => setMenuOpen(false)}
              >
                {link.label}
              </a>
            ))}
          </motion.nav>
        )}
      </AnimatePresence>
    </motion.header>
  )
}
