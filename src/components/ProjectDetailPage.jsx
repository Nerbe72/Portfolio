import PlayPreview from './PlayPreview'
import ProjectReturn from './ProjectReturn'
import { Study, TargetStudy } from './Studies'
import Overlay from './Overlay'
import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import PdfModal from './PdfModal'
import YoutubeModal from './YoutubeModal'
import ProjectBackdrop from './ProjectBackdrop'
import './ProjectDetailPage.css'


const THEME_BODY_BG = {
  soulslike: '#161413',
  tabletop: '#1b2622',
  noneuc: '#171c26',
  pcg: '#ebe6dc',
  crystal: '#211e2a',
  hollow: '#181e29',
  paris: '#f3ede4',
}

export default function ProjectDetailPage({ data }) {
  const [lightbox, setLightbox] = useState(null)
  const [showPdf, setShowPdf] = useState(false)
  const [showYt, setShowYt] = useState(false)

  useEffect(() => {
    document.title = data.documentTitle
    const prevBg = document.body.style.backgroundColor
    document.body.style.backgroundColor = THEME_BODY_BG[data.theme] || '#181818'

    return () => {
      document.body.style.backgroundColor = prevBg
    }
  }, [data])


  const { links = {} } = data

  return (
    <div className={`pd-page pd-theme-${data.theme}`}>
      <ProjectBackdrop theme={data.theme} />
      {/* Dedicated Top Bar */}
      <header className="pd-nav">
        <div className="container pd-nav-inner">
          <div className="pd-brand">
            <span className="pd-mark" aria-hidden="true">{data.brandMark}</span>
            <span className="pd-brand-name">{data.brandName}</span>
            <span className="pd-brand-sub">{data.brandSub}</span>
          </div>

          <nav className="pd-quick-links" aria-label="섹션 이동">
            <a href="#pd-chapters">구현 내용</a>
            <a href="#pd-notes">개발 기록</a>
            <a href="#pd-tech">기술 요약</a>
          </nav>

          <ProjectReturn className="pd-close-btn" />
        </div>
      </header>

      <main className="pd-main">
        {/* Hero */}
        <section className="pd-hero">
          <div className="container pd-hero-inner">
            <div>
            <motion.div
              className="pd-eyebrow"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <span className="pd-eyebrow-dot" />
              {data.eyebrow}
            </motion.div>

            <motion.h1
              className="pd-title"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1, duration: 0.6 }}
            >
              {data.title}
            </motion.h1>

            <motion.p
              className="pd-lead"
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2, duration: 0.55 }}
            >
              {data.lead}
            </motion.p>

            {/* Direct Resource Buttons */}
            <motion.div
              className="pd-hero-actions"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.28, duration: 0.5 }}
            >
              {links.pdf && (
                <button type="button" className="pd-action-btn primary" onClick={() => setShowPdf(true)}>
                  포트폴리오 PDF 보기
                </button>
              )}
              {links.youtube && (
                <button type="button" className="pd-action-btn" onClick={() => setShowYt(true)}>
                  ▶ 플레이 영상 보기
                </button>
              )}
              {links.github && (
                <a href={links.github} target="_blank" rel="noopener noreferrer" className="pd-action-btn">
                  GitHub {links.serverGithub ? '(클라이언트)' : ''} ↗
                </a>
              )}
              {links.serverGithub && (
                <a href={links.serverGithub} target="_blank" rel="noopener noreferrer" className="pd-action-btn">
                  GitHub (서버) ↗
                </a>
              )}
              {links.blog && (
                <a href={links.blog} target="_blank" rel="noopener noreferrer" className="pd-action-btn primary">
                  네이버 블로그 배포 글 ↗
                </a>
              )}
            </motion.div>

            {/* Metadata Strip */}
            <motion.div
              className="pd-meta-strip"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.36, duration: 0.5 }}
            >
              {data.meta.map((m) => (
                <span key={m.label}>
                  <strong>{m.label}</strong> {m.value}
                </span>
              ))}
            </motion.div>
            </div>
            {links.youtube ? <button className="cover-play" onClick={()=>setShowYt(true)} aria-label="플레이 영상 열기"><PlayPreview card={data.card} cover/><span>▶</span></button> : <img className="still" src={data.card.thumbnail} alt={data.title}/>}
          </div>
        </section>
        <div className="container work-study"><Study slug={data.slug}/></div>

        {/* Feature Chapters */}
        <section id="pd-chapters" className="pd-chapters">
          <div className="container pd-chapters-stack">
            {data.chapters.map((ch, idx) => (
              <motion.article
                key={ch.num}
                className={`pd-chapter${idx % 2 === 1 ? ' reverse' : ''}`}
                initial={{ opacity: 0, y: 26 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.18 }}
                transition={{ duration: 0.55 }}
              >
                <div className="pd-chapter-text">
                  <span className="pd-chapter-num">
                    {ch.num} · {ch.label}
                  </span>
                  <h2 className="pd-chapter-title">{ch.title}</h2>
                  <p className="pd-chapter-body">{ch.body}</p>
                  {ch.sources && <div className="code-refs">{ch.sources.map(([label,path])=>
                    <a key={path} href={links.github+'/blob/main/Assets/'+path} target="_blank" rel="noopener noreferrer">{label} ↗</a>
                  )}</div>}
                </div>

                {ch.study ? <div className="pd-figure"><Study slug={ch.study}/></div> : <figure
                  className="pd-figure"
                  onClick={() => setLightbox({ src: ch.image, caption: ch.caption })}
                  role="button"
                  tabIndex={0}
                  onKeyDown={event => {
                    if (event.key === 'Enter' || event.key === ' ') {
                      event.preventDefault()
                      event.currentTarget.click()
                    }
                  }}
                >
                  <div className="pd-img-frame">
                    <img src={ch.image} alt={ch.caption} loading="lazy" />
                    <span className="pd-zoom-hint">크게 보기 ↗</span>
                  </div>
                  <figcaption className="pd-caption">{ch.caption}</figcaption>
                </figure>}
              </motion.article>
            ))}
          </div>
        </section>

        {/* Optional Extra Gallery */}
        {data.gallery && data.gallery.length > 0 && (
          <section className="pd-gallery-section">
            <div className="container">
              <div className="pd-section-eyebrow">ADDITIONAL CAPTURES</div>
              <div className={`pd-gallery-grid count-${Math.min(data.gallery.length, 2)}`}>
                {data.gallery.map((item) => (
                  <figure
                    key={item.src}
                    className="pd-figure"
                    onClick={() => setLightbox(item)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={event => {
                    if (event.key === 'Enter' || event.key === ' ') {
                      event.preventDefault()
                      event.currentTarget.click()
                    }
                  }}
                  >
                    <div className="pd-img-frame">
                      <img src={item.src} alt={item.caption} loading="lazy" />
                      <span className="pd-zoom-hint">크게 보기 ↗</span>
                    </div>
                    <figcaption className="pd-caption">{item.caption}</figcaption>
                  </figure>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* Troubleshooting & Engineering Notes */}
        <section id="pd-notes" className="pd-notes-section">
          <div className="container">
            <div className="pd-notes-header">
              <span className="pd-section-eyebrow">ENGINEERING &amp; TROUBLESHOOTING</span>
              <h2 className="pd-notes-title">개발 중 마주한 문제와 해결 과정</h2>
            </div>

            <div className="pd-notes-grid">
              {data.notes.map((note) => (
                <motion.article
                  key={note.num}
                  className="pd-note-card"
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{ duration: 0.5 }}
                >
                  <span className="pd-note-num">{note.num}</span>
                  <h3 className="pd-note-title">{note.title}</h3>
                  <div className="pd-note-block">
                    <span className="pd-note-label">{note.thoughtLabel || '문제 · 고민'}</span>
                    <p>{note.thought}</p>
                  </div>
                  <div className="pd-note-block resolved">
                    <span className="pd-note-label">{note.solutionLabel || '해결'}</span>
                    <p>{note.solution}</p>
                    {note.num==='MULTIPLAYER' && <TargetStudy/>}
                  </div>
                </motion.article>
              ))}
            </div>
          </div>
        </section>

        {/* Bottom Technical Summary Banner */}
        <section id="pd-tech" className="pd-tech-section">
          <div className="container">
            <div className="pd-tech-box">
              <div className="pd-tech-eyebrow">TECHNICAL OVERVIEW</div>
              <h3 className="pd-tech-title">핵심 기술 스택 및 구현 요약</h3>
              <p className="pd-tech-desc">{data.techSummary}</p>
              <div className="pd-tech-tags">
                {data.tags.map((tag) => (
                  <span key={tag} className="pd-tag">{tag}</span>
                ))}
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="pd-footer">
        <div className="container pd-footer-inner">
          <span>{data.title} · 이호진 포트폴리오</span>
          <ProjectReturn className="pd-footer-close" />
        </div>
      </footer>

      {/* Image Lightbox */}
      <AnimatePresence>
        {lightbox && (
          <Overlay className="pd-lightbox-backdrop" label={lightbox.caption} onClose={() => setLightbox(null)}>
            <motion.div
              className="pd-lightbox-box"
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.2 }}
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                className="pd-lightbox-close"
                onClick={() => setLightbox(null)}
                aria-label="닫기"
              >
                ✕
              </button>
              <img src={lightbox.src} alt={lightbox.caption} className="pd-lightbox-img" />
              <p className="pd-lightbox-caption">{lightbox.caption}</p>
            </motion.div>
          </Overlay>
        )}
      </AnimatePresence>

      {/* Integrated PDF & YouTube Modals */}
      <AnimatePresence>
        {showPdf && links.pdf && (
          <PdfModal pdf={links.pdf} title={data.title} onClose={() => setShowPdf(false)} />
        )}
        {showYt && links.youtube && (
          <YoutubeModal url={links.youtube} title={data.title} onClose={() => setShowYt(false)} />
        )}
      </AnimatePresence>
    </div>
  )
}
