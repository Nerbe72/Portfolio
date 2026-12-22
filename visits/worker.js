import { SCENT_WORLDS } from '../src/utils/scentTheme.js'
import { openInbox } from './notify.js'

const names = new Map(SCENT_WORLDS.map(w => [w.slug,w.title]))
const integer = n => Number.isSafeInteger(n) && n >= 0
const uuid = /^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/

export function valid(data) {
  return data && typeof data.id === 'string' && uuid.test(data.id)
    && integer(data.duration) && integer(data.revision) && data.revision > 0
    && data.opens && typeof data.opens === 'object' && !Array.isArray(data.opens)
    && Object.entries(data.opens).every(([slug,n]) => names.has(slug) && integer(n) && n > 0)
}

export function summary(row) {
  const time = new Date((row.started + 32400)*1000).toISOString().slice(0,19).replace('T',' ')
  const seconds = Math.floor(row.duration_ms/1000)
  const items = Object.entries(JSON.parse(row.opens)).map(([slug,n]) => names.get(slug)+' · '+n+'회')
  return ['포트폴리오 방문 요약', time+' (한국 시간)',
    '체류 시간 '+Math.floor(seconds/60)+'분 '+seconds%60+'초',
    ...items.length ? items : ['열람한 프로젝트 없음']].join('\n')
}

async function receive(request, env) {
  const origin = request.headers.get('Origin')
  if (!origin || origin !== env.SITE_ORIGIN || request.method !== 'POST'
    || new URL(request.url).pathname !== '/visit') return new Response(null,{status:403})
  const headers = { 'Access-Control-Allow-Origin': origin }
  const size = Number(request.headers.get('content-length'))
  if (!size || size > 1024) return new Response(null,{status:413,headers})
  const data = await request.json().catch(() => null)
  if (!valid(data)) return new Response(null,{status:400,headers})
  await env.DB.prepare(`
    INSERT INTO visits(id, started, last_seen, duration_ms, opens, revision)
    VALUES (?,unixepoch(),unixepoch(),?,?,?)
    ON CONFLICT(id) DO UPDATE SET last_seen=unixepoch(), duration_ms=excluded.duration_ms,
      opens=excluded.opens, revision=excluded.revision
    WHERE visits.state='open' AND visits.revision < excluded.revision
  `).bind(data.id,data.duration,JSON.stringify(data.opens),data.revision).run()
  return new Response(null,{status:204,headers})
}

async function scheduled(_,env) {
  if (!env.DISCORD_BOT_TOKEN) return
  const db=env.DB
  // Claim a small batch. If interrupted, the lease expires after five minutes.
  const {results} = await db.prepare(`
    UPDATE visits SET state='sending',retry_at=unixepoch()+300
    WHERE id IN (SELECT id FROM visits WHERE state IN ('open','sending')
      AND last_seen <= unixepoch()-1800 AND retry_at <= unixepoch()
      ORDER BY last_seen LIMIT 20)
    RETURNING id, started, duration_ms, opens
  `).all()
  if (!results.length) return
  const send = await openInbox(env)
  for (const row of results) {
    await send(summary(row))
    await db.prepare("UPDATE visits SET state='sent' WHERE id=?").bind(row.id).run()
  }
}
export default { fetch: receive, scheduled }
