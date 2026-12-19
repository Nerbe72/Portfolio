const home = import.meta.env.BASE_URL

// Capture the entry state before section links add history entries.
function parseReferrer() {
  if (!document.referrer) return null
  try {
    return new URL(document.referrer)
  } catch {
    return null
  }
}

const from = parseReferrer()
const openedFromPortfolio = from && from.origin === location.origin &&
  from.pathname === home && !from.searchParams.has('project') && history.length === 1

export default function ProjectReturn({ className }) {
  function closeTab(event) {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    window.close()
    // Some browsers refuse to close a user-opened tab.
    window.setTimeout(() => location.replace(home + '#projects'), 250)
  }

  return (
    <a className={className} href={home + '#projects'} onClick={openedFromPortfolio ? closeTab : undefined}>
      {openedFromPortfolio ? '탭 닫기 ✕' : '← 프로젝트 목록'}
    </a>
  )
}
