import { SCENT_WORLDS } from './scentTheme.js'

const idle = 30 * 60_000
const key = 'portfolio:visit:v1'
const pages = SCENT_WORLDS.map(w => w.slug)

export function startVisitLog(endpoint) {
  if (!endpoint || !window.isSecureContext) return
  const project = new URLSearchParams(location.search).get('project')
  const page = pages.includes(project) ? project : null
  const navigation = performance.getEntriesByType('navigation')[0]?.type
  let opening = navigation !== 'reload' && navigation !== 'back_forward'
  let shownAt = null
  let memory
  let timer

  function record(now, since) {
    let visit = memory
    try { visit = JSON.parse(localStorage.getItem(key)) ?? memory } catch { /* storage unavailable */ }
    const fresh = !visit || now - visit.last >= idle || !visit.opens || !Array.isArray(visit.intervals)
    if (fresh) visit = { id: crypto.randomUUID(), last: now, duration: 0, opens: {}, revision: 0, intervals: [] }
    // A second tab can open before the first tab has reported its visible time.
    // Merge recent intervals even when the reports arrive in reverse order.
    if (!fresh && now > since && now-since < idle) {
      let start = since
      let end = now
      const keep = []
      for (const [a,b] of visit.intervals) {
        if (b < start || a > end) {
          if (b > now-idle) keep.push([a,b])
          continue
        }
        visit.duration -= b-a
        start = Math.min(a,start)
        end = Math.max(b,end)
      }
      visit.intervals = [...keep,[start,end]]
      visit.duration += end-start
    }
    visit.last = Math.max(visit.last, now)
    visit.revision++
    if (page && (fresh || opening)) visit.opens[page] = (visit.opens[page] || 0) + 1
    opening = false
    memory = visit
    try { localStorage.setItem(key, JSON.stringify(visit)) } catch { /* use memory */ }
    const { id, duration, opens, revision } = visit
    fetch(endpoint, {
      method: 'POST', body: JSON.stringify({ id, duration, opens, revision }),
      keepalive: true, credentials: 'omit', referrerPolicy: 'no-referrer',
    }).catch(() => {}) // The next snapshot includes earlier counts.
  }

  function tick(closing=false) {
    if (shownAt === null) return
    const now = Date.now()
    const since = shownAt
    shownAt = now
    const save = () => record(now, since)
    if (!closing && since!==now && navigator.locks) navigator.locks.request(key, save).catch(()=>{})
    else save()
  }

  function show() {
    if (document.hidden || shownAt !== null) return
    shownAt = Date.now()
    tick()
    timer = setInterval(tick, 30000)
  }
  function hide() {
    tick(true)
    shownAt = null
    clearInterval(timer)
  }
  document.addEventListener('visibilitychange', () => document.hidden ? hide() : show())
  window.addEventListener('pagehide', hide)
  window.addEventListener('pageshow', show)
  show()
}
