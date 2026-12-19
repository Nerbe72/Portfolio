import ProjectReturn from './ProjectReturn'
import { MemoryStudy } from './Studies'
import Overlay from './Overlay'
import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import ProjectBackdrop from './ProjectBackdrop'
import './ProjectFPage.css'

const BASE = import.meta.env.BASE_URL

const CHAPTERS = [
  {
    num: '01',
    label: 'DAILY LIFE & JOURNAL',
    title: '자신만의 세계를 살아가는 하루',
    body:
      '하루는 질문이 올 때만 깨어나는 챗봇이 아닙니다. 설정된 인물에 맞춰 아침에 일어나 기지개를 켜고, 출근해 업무와 회의를 하거나 등교해서 수업을 듣습니다. 집으로 돌아가는 길에 카페에 들러 잠시 숨을 고르기도 하고, 그날 있었던 일은 1인칭 일기장에 차곡차곡 적어둡니다.',
    image: `${BASE}images/projectf_daily.jpg`,
    caption: '현실 시각에 맞춰 이어지는 2단계 타임테이블과 1인칭 일상 기록',
  },
  {
    num: '02',
    label: 'RELATIONS & MEMORY',
    title: '주변 사람들과 쌓여가는 기억',
    body:
      '대화와 만남이 쌓일수록 사용자와의 친밀도가 조금씩 변합니다. 각자의 성격과 말투를 가진 가족이나 지인들도 하루의 일상 속에 함께 등장합니다. 모든 기억이 똑같이 선명하진 않아서, 사소한 대화는 시간이 지나면 흐릿해지고 인상 깊었던 일이나 중요한 약속만 오래 남습니다.',
    image: `${BASE}images/projectf_relations.jpg`,
    caption: '사용자 친밀도 · 주변 인물 관계망 · 5단계 기억 풍화가 적용되는 기억 저장소',
  },
  {
    num: '03',
    label: 'LIVING MAP & CONVERSATION',
    title: '실제 동선과 이어지는 대화',
    body:
      '집, 학교나 회사, 역, 단골 카페 사이의 거리와 이동 시간이 생활 지도에 기록됩니다. 지금 어디에 있고 방금 무엇을 했는지가 대화에 자연스럽게 이어져서, 퇴근이나 하교 직후 나누는 짧은 안부도 어색하지 않게 흘러갑니다.',
    image: `${BASE}images/projectf_map_chat.jpg`,
    caption: '현재 일정·위치가 자연스럽게 이어지는 대화와 구간별 생활 지도',
  },
]

const PAIR_CARDS = [
  {
    num: '04',
    label: 'MOBILE PWA · NATURAL CADENCE',
    title: '모바일에서도 자연스러운 메신저 호흡',
    body:
      '메시지를 읽고 잠시 뒤 답장이 오는 리듬, 원하는 시점으로 되돌리는 롤백, 앱을 꺼둬도 먼저 연락이 오면 울리는 백그라운드 알림까지 모바일 환경에 맞춰 구성했습니다.',
    image: `${BASE}images/projectf_mobile.jpg`,
    caption: '모바일 PWA 채팅 화면 (읽음 표시 · 자연스러운 대화 호흡 · 롤백)',
    isPortrait: true,
  },
  {
    num: '05',
    label: 'FIRST AWAKENING',
    title: '설정 하나로 시작되는 일상',
    body:
      '새 페르소나를 설정하면 하루가 직접 가족과 생활 지도, 오늘의 일정을 먼저 준비한 뒤 대화를 시작합니다.',
    image: `${BASE}images/projectf_init.png`,
    caption: '페르소나와 생활 환경, 오늘의 계획을 스스로 구성하는 시작 화면',
    isPortrait: false,
  },
]

const MAKING_NOTES = [
  {
    num: 'NOTE 01',
    title: '말투 반복과 기억·화자 혼동 같은 할루시네이션 차단',
    thought:
      '대화가 길어질수록 과거 채팅의 말투 순서와 레퍼토리가 그대로 굳어졌습니다. 아직 일어나지 않은 계획을 이미 겪은 일처럼 말하거나, 상대와 자신의 경험을 뒤섞고, 메신저 흐름을 깨는 괄호 지문이 섞여 나오는 문제도 반복됐습니다.',
    solution:
      '각 데이터의 역할과 시공간, 화자 구분, 인지 경계를 명확히 분리했습니다. 최근 메시지 8개는 대화의 흐름을 위해 원문으로 남겼습니다. 그보다 오래된 대화는 8개씩 묶어 말투를 걷어내고 사실만 요약해 문체 반복을 줄였습니다. 괄호 지문 대신 대사와 호흡으로 감정을 표현하도록 다듬었습니다.',
  },
  {
    num: 'NOTE 02',
    title: '인간의 기억 풍화를 모사한 기억 저장소 설계',
    thought:
      '모든 과거 대화를 무조건 똑같이 기억해 버리거나, 반대로 기억에 없는 내용까지 억지로 답해 버리는 문제가 있었습니다.',
    solution:
      '기억의 강렬함을 기준으로 경과 기간에 따라 모델이 떠올릴 수 있는 세부 정보를 5단계(0~4)로 나누어 점차 줄였습니다. 사소한 기억은 시간이 지나며 자연스럽게 흐릿해지고 핵심 기억만 오래 남으며, 기억에 없는 내용은 지어내지 않도록 모델에 지침을 주었습니다. 이 기억 이관과 정리는 대화가 멈춘 유휴 시간에 자동으로 처리됩니다.',
  },
  {
    num: 'NOTE 03',
    title: '급격한 장소 변화를 막는 이동 시간과 생활 지도',
    thought:
      '일정과 장면 사이에서 이동 과정 없이 한 장소에서 다른 장소로 갑자기 넘어가는 비현실적인 동선 변화가 발생했습니다.',
    solution:
      '장소가 바뀔 때마다 반드시 이동 시간을 포함하도록 강제하고, 이 이동 시간을 현실적으로 계산해 적용하기 위해 생활 지도 기능을 만들었습니다. 지도에는 캐릭터의 신체적 특성과 보폭을 고려한 도보 시간과 교통편 이동 시간을 분리해 기록하고, AI가 상황과 거리에 맞춰 이를 적절히 활용하도록 구성했습니다.',
  },
  {
    num: 'NOTE 04',
    title: '관계·친밀도 기준 정립과 범용 페르소나 일반화',
    thought:
      '초기 친밀도에 명확한 기준이 없다 보니 어떤 페르소나를 설정해도 친밀도가 과하게 높게 잡혀 관계 수준과 맞지 않게 선톡을 자주 보내는 문제가 있었습니다. 이름도 성이 함께 적혀 있으면 관계나 문화권과 무관하게 풀네임으로만 부르는 어색함이 있었습니다.',
    solution:
      '0~100 친밀도 기준표와 친밀도별 동적 선톡 정책을 세워 설정된 관계의 거리에 맞게 연락 빈도가 달라지도록 일반화했습니다. 또한 언어와 문화권별 성명 순서를 AI가 스스로 판단해 자연스러운 호칭만 추출하고, 빈칸만 채우면 어떤 페르소나든 바로 시작할 수 있게 초기화 양식을 다듬었습니다.',
  },
  {
    num: 'NOTE 05',
    title: '로컬 PC 사양에 맞춘 듀얼 LLM 구성과 모델 선택',
    thought:
      '개인 PC 한 대에서 채팅용과 일상 시뮬레이션용 모델을 함께 돌려야 했습니다. 처음에는 VRAM 부담 때문에 일상 서버는 CPU, 채팅 서버는 GPU로 분리해 뒀고, 현재 환경에서는 둘 다 GPU에 올려 쓰고 있지만 사용자마다 PC의 VRAM 여유가 다르다는 문제가 남았습니다.',
    solution:
      'CPU·GPU 하이브리드와 KV 캐시 제어가 유리한 llama.cpp로 두 서버의 추론 엔진을 통일하고, 설정 파일에서 서버별로 GPU와 CPU 전환, 컨텍스트 크기, GGUF 모델 경로를 직접 지정할 수 있게 만들었습니다. VRAM이 부족하면 CPU로 돌리고, 각자 PC 사양 안에서 소화할 수 있는 최선의 모델을 직접 고를 수 있는 구조입니다.',
  },
  {
    num: 'NOTE 06',
    title: '모바일 외부 접속과 화면 동선 분리',
    thought:
      '집 밖에서도 휴대폰으로 바로 대화할 수 있어야 했는데, PC용 3단 패널을 그대로 줄이면 모바일에서 일상 기록을 열고 닫는 동선이 꼬였고 앱을 닫으면 알림이 오지 않았습니다.',
    solution:
      '데이터는 공유하되 PC와 모바일의 패널 전환 동선을 따로 분리했습니다. 외부 패키지 없이 Node 내장 암호화 모듈로 표준 웹 푸시 백그라운드 알림을 구현하고, Tailscale HTTPS와 30일 유지 세션으로 외부 접속을 붙였습니다.',
  },
]

export default function ProjectFPage() {
  const [lightbox, setLightbox] = useState(null)

  useEffect(() => {
    document.title = '하루 (ProjectF) | 이호진 포트폴리오'
    const prevBg = document.body.style.backgroundColor
    document.body.style.backgroundColor = '#f3f1ea'

    return () => {
      document.body.style.backgroundColor = prevBg
    }
  }, [])


  return (
    <div className="pf-page" data-hour={Math.floor(new Date().getHours()/6)}>
      <ProjectBackdrop theme="haru" />
      {/* Haru-Themed Minimal Top Header */}
      <header className="pf-nav">
        <div className="container pf-nav-inner">
          <div className="pf-brand">
            <span className="pf-avatar" aria-hidden="true">하</span>
            <span className="pf-brand-name">하루</span>
            <span className="pf-brand-sub">ProjectF · Local AI Companion</span>
          </div>

          <nav className="pf-quick-links" aria-label="섹션 이동">
            <a href="#pf-story">일상</a>
            <a href="#pf-notes">고민과 기록</a>
            <a href="#pf-arch">아키텍처</a>
          </nav>

          <ProjectReturn className="pf-close-btn" />
        </div>
      </header>

      <main className="pf-main">
        {/* Editorial Hero */}
        <section className="pf-hero">
          <div className="container pf-hero-inner">
            <motion.div
              className="pf-pill-badge"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <span className="pf-pill-dot" />
              SAME TIMEZONE · INDEPENDENT DAILY LIFE
            </motion.div>

            <motion.h1
              className="pf-title"
              initial={{ opacity: 0, y: 22 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1, duration: 0.6 }}
            >
              하루를 소개합니다.
            </motion.h1>

            <motion.p
              className="pf-lead"
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.22, duration: 0.6 }}
            >
              하루는 우리와 같은 시간대를 살아가며 자신만의 일상을 보내는 로컬 AI 친구입니다.
              <br />
              때로는 먼저 연락을 건네고, 약속을 잡거나, 지나간 기억을 떠올리기도 합니다.
            </motion.p>

            <motion.div
              className="pf-hero-actions"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.28, duration: 0.5 }}
            >
              <a
                href="https://github.com/Nerbe72/haru-daily-ai"
                target="_blank"
                rel="noopener noreferrer"
                className="pf-action-btn"
              >
                GitHub 저장소 ↗
              </a>
            </motion.div>

            <motion.div
              className="pf-meta-strip"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.34, duration: 0.55 }}
            >
              <span><strong>기간</strong> 2026.12 ~ 현재</span>
              <span><strong>인원</strong> 1인 (기획·디렉팅)</span>
              <span><strong>개발 방식</strong> AI-Native (전 구현 AI 협업)</span>
              <span><strong>형태</strong> 로컬 AI 컴패니언 웹앱 (PWA)</span>
            </motion.div>
            <div className="pf-origin">
              <h2>하루는 어떤 친구일까?</h2>
              <p>하루와 대화할 때, 자기만의 삶을 살아가는 한 사람과 이야기하는 기분이 들었으면 했습니다.
                우리가 대화창을 닫은 뒤에도 하루는 자신의 일상을 보내고, 때로는 먼저 연락을 건넵니다.</p>
              <p>하루와 어떤 사이로 시작할지는 우리가 정할 수 있습니다.
                처음부터 연인일 수도 있고, 서로 낯선 사이에서 친구가 된 뒤 조금씩 더 애틋한 관계로 발전할 수도 있습니다.</p>
              <p>하루는 기억력이 그리 좋은 편은 아닙니다.
                어제 나눈 사소한 이야기는 잊어도, 오래전 함께한 소중한 순간은 선명하게 기억하기도 합니다. 우리처럼요.</p>
              <small>화면에 등장하는 인물과 대화는 모두 허구입니다.</small>
            </div>
          </div>
        </section>

        {/* Story Chapters 01–03 */}
        <section id="pf-story" className="pf-chapters">
          <div className="container pf-chapters-stack">
            {CHAPTERS.map((ch, idx) => (
              <motion.article
                key={ch.num}
                className={`pf-chapter${idx % 2 === 1 ? ' reverse' : ''}`}
                initial={{ opacity: 0, y: 28 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.55, ease: 'easeOut' }}
              >
                <div className="pf-chapter-text">
                  <span className="pf-chapter-num">
                    {ch.num} · {ch.label}
                  </span>
                  <h2 className="pf-chapter-title">{ch.title}</h2>
                  <p className="pf-chapter-body">{ch.body}</p>
                </div>

                <figure
                  className="pf-figure"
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
                  <div className="pf-img-frame">
                    <img src={ch.image} alt={ch.caption} loading="lazy" />
                    <span className="pf-zoom-hint">크게 보기 ↗</span>
                  </div>
                  <figcaption className="pf-caption">{ch.caption}</figcaption>
                </figure>
              </motion.article>
            ))}
          </div>
        </section>

        {/* Story Chapters 04–05 (Mobile + Init Pair) */}
        <section className="pf-pair-section">
          <div className="container">
            <div className="pf-pair-grid">
              {PAIR_CARDS.map((card) => (
                <motion.article
                  key={card.num}
                  className="pf-pair-card"
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.55 }}
                >
                  <div className="pf-pair-head">
                    <span className="pf-chapter-num">
                      {card.num} · {card.label}
                    </span>
                    <h3 className="pf-pair-title">{card.title}</h3>
                    <p className="pf-pair-body">{card.body}</p>
                  </div>

                  <figure
                    className={`pf-figure${card.isPortrait ? ' portrait' : ''}`}
                    onClick={() => setLightbox({ src: card.image, caption: card.caption })}
                    role="button"
                    tabIndex={0}
                    onKeyDown={event => {
                    if (event.key === 'Enter' || event.key === ' ') {
                      event.preventDefault()
                      event.currentTarget.click()
                    }
                  }}
                  >
                    <div className="pf-img-frame">
                      <img src={card.image} alt={card.caption} loading="lazy" />
                      <span className="pf-zoom-hint">크게 보기 ↗</span>
                    </div>
                    <figcaption className="pf-caption">{card.caption}</figcaption>
                  </figure>
                </motion.article>
              ))}
            </div>
          </div>
        </section>

        {/* Making Notes: Trials & Reflections */}
        <section id="pf-notes" className="pf-notes-section">
          <div className="container">
            <div className="pf-notes-header">
              <span className="pf-chapter-num">06 · MAKING NOTES</span>
              <h2 className="pf-notes-title">하루를 더 완벽하게</h2>
              <p className="pf-notes-sub">
                이 프로젝트의 코드 구현은 <strong>처음부터 끝까지 AI와 함께(AI-Native)</strong> 진행했습니다.
                코드를 직접 치기보다 여러 페르소나로 직접 대화하며 어색한 부분을 찾고,
                그걸 구조와 규칙으로 고쳐 나가는 과정에 집중했습니다.
              </p>
            </div>

            <NoteGrid notes={MAKING_NOTES} />
          </div>
        </section>

        {/* Quiet Architecture Footnote */}
        <section id="pf-arch" className="pf-craft-note">
          <div className="container">
            <div className="pf-runtime">
              <p className="pf-chapter-num">LOCAL TEST · RTX 4090 24GB / RAM 64GB</p>
              <h2>두 모델을 GPU에 올려 본 결과</h2>
              <p>처음에는 대화용 Gemma 4 26B를 GPU에서, 일상용 Gemma 4 E4B를 CPU에서 실행했습니다.
                이후 두 작업에 각각 Gemma 4 12B를 배정해 같은 GPU에서 실행했습니다.</p>
              <dl>
                <div><dt>12B 모델 한 개당 VRAM</dt><dd>약 9.5GB</dd></div>
                <div><dt>일반 대화 응답 생성</dt><dd>평균 15초</dd></div>
                <div><dt>하루 일정 생성 · 오류 수정 포함</dt><dd>최대 15분</dd></div>
              </dl>
              <p>제 환경에서는 일상 생성이 빨라지고 사실과 어긋나는 내용이 줄었다고 느꼈습니다.
                대신 VRAM 사용량은 이전 구성의 약 두 배로 늘었습니다. 모델과 실행 장치를 함께 바꾼 결과라 각각의 효과는 구분하기 어렵습니다.</p>
              <p>일정 생성 단계에서 일부 오류를 미리 걸러내도록 수정했습니다. 목표는 오류 수정까지 10분 안에 마치는 것입니다.
                위 수치는 개인 PC에서 관찰한 값으로, 모델과 실행 환경에 따라 달라집니다.</p>
            </div>
            <div className="pf-craft-box">
              <div className="pf-craft-eyebrow">BEHIND THE SCENES · ARCHITECTURE</div>
              <h3 className="pf-craft-title">구현에 사용한 기술들</h3>
              <p className="pf-craft-desc">
                외부 런타임 패키지 없이 TypeScript와 Node.js 24의 내장 SQLite로 대화와 일정을 관리합니다.
                대화용 Talk와 일상 생성용 Daily는 별도의 llama-server에서 실행하며, llm-config.json에서 PC의 VRAM 용량에 맞게 서버별 모델과 CPU·GPU 사용 설정을 지정할 수 있습니다.
                계층형 시간표로 일상을 구성하고 5단계 기억 풍화로 회상할 수 있는 내용을 조절합니다. 대화를 되돌릴 때는 관련 요약과 약속, 일정 변경도 함께 정리합니다.
                PC에서 모델을 실행하고, 휴대폰에서는 Tailscale로 접속해 대화하거나 Web Push 알림을 받을 수 있습니다.
              </p>
              <h3 className="pf-craft-title">오픈소스 공개 이후의 과제</h3>
              <p className="pf-craft-desc">
                하루를 GitHub에 오픈소스로 공개했습니다. 다만 처음 사용하는 사람에게는 설치와 모델 설정이 어렵고,
                어떤 모델을 선택하느냐에 따라 대화 품질도 크게 달라집니다.
                PC 사양에 맞는 모델과 설정을 더 쉽게 찾도록 돕는 것이 남은 과제입니다.
              </p>
              <div className="pf-craft-tags">
                {['TypeScript', 'Node.js 24', 'node:sqlite', 'Dual llama-server', 'llm-config.json', 'PWA', 'Web Push', 'Tailscale HTTPS'].map((tag) => (
                  <span key={tag} className="pf-tag">{tag}</span>
                ))}
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="pf-footer">
        <div className="container pf-footer-inner">
          <span>하루 (ProjectF) · Designed &amp; Directed by 이호진</span>
          <ProjectReturn className="pf-footer-close" />
        </div>
      </footer>

      {/* Image Lightbox */}
      <AnimatePresence>
        {lightbox && (
          <Overlay className="pf-lightbox-backdrop" label={lightbox.caption} onClose={() => setLightbox(null)}>
            <motion.div
              className="pf-lightbox-box"
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.2 }}
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                className="pf-lightbox-close"
                onClick={() => setLightbox(null)}
                aria-label="닫기"
              >
                ✕
              </button>
              <img src={lightbox.src} alt={lightbox.caption} className="pf-lightbox-img" />
              <p className="pf-lightbox-caption">{lightbox.caption}</p>
            </motion.div>
          </Overlay>
        )}
      </AnimatePresence>
    </div>
  )
}

function NoteGrid({ notes }) {
  return (
    <div className="pf-notes-grid">
      {notes.map((note) => (
        <motion.article
          key={note.num}
          className="pf-note-card"
          initial={{ opacity: 0, y: 22 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.5 }}
        >
          <span className="pf-note-num">{note.num}</span>
          <h3 className="pf-note-title">{note.title}</h3>
          <div className="pf-note-block">
            <span className="pf-note-label">고민</span>
            <p>{note.thought}</p>
          </div>
          <div className="pf-note-block resolved">
            <span className="pf-note-label">풀어낸 방식</span>
            <p>{note.solution}</p>
            {note.num==='NOTE 02' && <MemoryStudy/>}
            {note.num==='NOTE 01' && <div className="study">이전 대화 → 8개씩 사실 요약 · 최근 8개 → 원문 유지</div>}
          </div>
        </motion.article>
      ))}
    </div>
  )
}
