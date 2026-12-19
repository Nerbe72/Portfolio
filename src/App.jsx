import ScentBackground from './components/ScentBackground'
import Navbar from './components/Navbar'
import Hero from './components/Hero'
import About from './components/About'
import Experience from './components/Experience'
import Skills from './components/Skills'
import Projects from './components/Projects'
import Footer from './components/Footer'
import { DEFAULT_SCENT_VALUES, loadSavedScent, saveScent, applyScentToSite, worldIndex, worldBlend } from './utils/scentTheme'
import { lazy, Suspense, useState, useRef, useEffect } from 'react'

import { PROJECT_PAGES } from './data/projectPages'

const ProjectFPage = lazy(() => import('./components/ProjectFPage'))
const ProjectDetailPage = lazy(() => import('./components/ProjectDetailPage'))

export default function App() {
  const projectParam = new URLSearchParams(window.location.search).get('project')

  if (projectParam === 'projectf') {
    return <Suspense fallback={<p role="status">하루를 불러오는 중…</p>}><ProjectFPage /></Suspense>
  }

  if (projectParam && Object.hasOwn(PROJECT_PAGES, projectParam)) {
    return <Suspense fallback={<p role="status">프로젝트를 불러오는 중…</p>}><ProjectDetailPage data={PROJECT_PAGES[projectParam]} /></Suspense>
  }

  return <Portfolio />
}

function Portfolio(){
  const [scentValues, setScentValues] = useState(() => {
    const shared=new URLSearchParams(location.search).get('scent')?.split(',')
    if(shared?.length===4 && shared.every(x=>/^(100|[0-9]{1,2})$/.test(x)))
      return Object.fromEntries(Object.keys(DEFAULT_SCENT_VALUES).map((key,i)=>[key,Number(shared[i])]))
    return loadSavedScent() || DEFAULT_SCENT_VALUES
  })

  const [previous, setPrevious] = useState(null)
  const blends = useRef(new Map())
  useEffect(() => {
    applyScentToSite(scentValues, false)
  }, [scentValues])

  function changeBlend(next, before = scentValues) {
    setPrevious(before)
    setScentValues(next)
    saveScent(next)
    // Keep hand-tuned blends when browsing back through the carousel.
    if (Object.values(scentValues).some(Boolean)) {
      blends.current.set(worldIndex(scentValues), scentValues)
    }
  }

  function selectWorld(index) {
    changeBlend(blends.current.get(index) ?? worldBlend(index))
  }

  return (
    <>
      <ScentBackground />
      <Navbar />
      <main className="portfolio-main">
        <Hero values={scentValues} onSelect={selectWorld} />
        <About />
        <Experience />
        <Projects />
        <Skills />
      </main>
      <Footer scentValues={scentValues} onChange={changeBlend} previous={previous} onSelect={selectWorld} />
    </>
  )
}
