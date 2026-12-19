import { SCENT_WORLDS } from '../utils/scentTheme'
import PlayPreview from './PlayPreview'
import { PROJECT_PAGES } from '../data/projectPages'
import { dispatchScentMood } from '../utils/scentEvents'
import './Projects.css'

const PROJECT_MOODS = {
  9: { tintA: [0.4,0.8,0.59], tintB: [0.82,0.74,0.57] }, // ProjectF (Warm Incense & Amber)
  1: { tintA: [0.86,0.35,0.22], tintB: [0.58, 0.44, 0.30] }, // Knight Ascendant 2
  2: { tintA: [0.35,0.55,0.96], tintB: [0.62, 0.48, 0.34] }, // Dice Knight
  3: { tintA: [0.39,0.72,0.78], tintB: [0.80, 0.65, 0.48] }, // Non-Euclidean
  4: { tintA: [0.56, 0.62, 0.52], tintB: [0.76, 0.61, 0.44] }, // Procedural Gen
  5: { tintA: [0.79,0.47,0.85], tintB: [0.78, 0.64, 0.48] }, // CrystalMatch
  6: { tintA: [0.58, 0.58, 0.62], tintB: [0.72, 0.58, 0.44] }, // HollowKnight
  8: { tintA: [0.72, 0.54, 0.40], tintB: [0.64, 0.48, 0.36] }, // Rhythm Thief
}

const BASE = import.meta.env.BASE_URL

const haru = {
  slug: 'projectf',
  title: 'ProjectF — 하루',
  meta: [{ value: '2026.12 ~ 현재' }],
  links: {
    github: 'https://github.com/Nerbe72/haru-daily-ai',
  },
  card: {
    mood: 9,
    summary: '하루는 우리와 같은 시간대를 살아가며 자신만의 일상을 보내는 로컬 AI 친구입니다. 때로는 먼저 연락을 건네고, 약속을 잡거나, 지나간 기억을 떠올리기도 합니다.',
    tags: ['TypeScript', 'Node.js', 'SQLite', 'Local LLM', 'PWA'],
    thumbnail: BASE + 'images/projectf_daily.jpg',
  },
}

function ProjectCard({ project, number }) {
  const { slug, title, meta, links, card } = project
  const mood = PROJECT_MOODS[card.mood]
  const preview = () => dispatchScentMood(mood.tintA, mood.tintB)
  const restore = () => dispatchScentMood()
  return (
    <article
      className="project-card"
      style={{'--work': ['','#ef8059','#89acff','#a196ed','#aacb8b','#d495de','#83bcd9','','#ee9b85','#b4dfbb'][card.mood]}}
      onMouseEnter={preview}
      onMouseLeave={restore}
      onFocus={preview}
      onBlur={restore}
    >
      <div className={'card-thumb' + (project === haru || links.blog ? ' top-align' : '')}>
        <PlayPreview card={card} />
      </div>
      <div className="card-body">
        <p className="card-meta"><b>0{number}</b>{meta[0].value} · {links.blog ? meta.find(item => item.label === '담당 역할')?.value : project === haru ? '1인 개발 중' : '1인 개발'}</p>
        <h3 className="project-title">
          <a className="card-detail" href={BASE + '?project=' + slug} target="_blank" rel="noopener" referrerPolicy="same-origin">
            {title} <span aria-hidden="true">↗</span><span className="sr-only"> (새 탭)</span>
          </a>
        </h3>
        <p className="project-desc">{card.summary}</p>
        <div className="project-tags">
          {card.tags.map(tag => <span key={tag} className="tag">{tag}</span>)}
        </div>
        <div className="card-links">
          <span className="card-hint">자세히 보기 ↗</span>
          {links.youtube && <a href={links.youtube} target="_blank" rel="noopener noreferrer" className="card-link" aria-label={title + ' YouTube'}><YoutubeIconSmall /></a>}
          {links.github && <a href={links.github} target="_blank" rel="noopener noreferrer" className="card-link" aria-label={title + ' GitHub'}><GitHubIconSmall /></a>}
          {links.blog && <a href={links.blog} target="_blank" rel="noopener noreferrer" className="card-link" aria-label="한글 패치 배포 글"><BlogIconSmall /></a>}
        </div>
      </div>
    </article>
  )
}

export default function Projects() {
  return (
    <section id="projects" className="projects">
      <div className="container">
        <p className="section-label">Projects</p>
        <h2 className="section-title">프로젝트</h2>
        <div className="projects-grid">
          {SCENT_WORLDS.filter(w => w.slug !== 'rhythm-thief').map(({slug}, i) => (
            <ProjectCard key={slug} number={i+1} project={slug===haru.slug ? haru : PROJECT_PAGES[slug]} />
          ))}
        </div>
        <h2 className="section-title project-category">번역 프로젝트</h2>
        <div className="projects-grid">
          <ProjectCard number={SCENT_WORLDS.length} project={PROJECT_PAGES['rhythm-thief']} />
        </div>
      </div>
    </section>
  )
}

const GitHubIconSmall = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
    <path d="M12 0C5.374 0 0 5.373 0 12c0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23A11.509 11.509 0 0 1 12 5.803c1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576C20.566 21.797 24 17.3 24 12c0-6.627-5.373-12-12-12z"/>
  </svg>
)

const YoutubeIconSmall = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
    <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>
  </svg>
)

const BlogIconSmall = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
    <path d="M16.273 12.845L7.376 0H0v24h7.727V11.155L16.624 24H24V0h-7.727v12.845z"/>
  </svg>
)

