import test from 'node:test'
import assert from 'node:assert/strict'
import { DatabaseSync } from 'node:sqlite'
import { readFileSync } from 'node:fs'
import worker from './worker.js'
import { startVisitLog } from '../src/utils/visitLog.js'

test('pages, overlapping timers, refresh, inactivity and a single private summary', async t=>{
  const db=new DatabaseSync(':memory:')
  db.exec(readFileSync(new URL('./schema.sql',import.meta.url),'utf8'))
  const env={SITE_ORIGIN:'https://example.test',DISCORD_BOT_TOKEN:'mock',DB:{
    prepare(sql){
      const statement=db.prepare(sql)
      return {bind:(...values)=>({run:()=>statement.run(...values)}),all:()=>({results:statement.all()})}
    }
  }}
  const sent=[], pending=[]
  let stored,now=10000000
  t.mock.method(Date,'now',()=>now)
  const endpoint='https://server.test/visit'
  const send=data=>{
    const body=JSON.stringify(data)
    return worker.fetch(new Request(endpoint,{method:'POST',body,headers:{Origin:env.SITE_ORIGIN,'Content-Length':String(body.length)}}),env)
  }
  t.mock.method(globalThis,'fetch',async(url,opts)=>{
    const body=opts.body && JSON.parse(opts.body)
    if(url.startsWith('https://discord.com/api/v10/')){
      assert.equal(opts.headers.Authorization,'Bot mock')
      if(url.endsWith('/oauth2/applications/@me'))return Response.json({owner:{id:'123456789012345678'}})
      if(url.endsWith('/users/@me/channels')){
        assert.equal(body.recipient_id,'123456789012345678')
        return Response.json({type:1,id:'222222222222222222'})
      }
      assert.ok(url.endsWith('/channels/222222222222222222/messages'))
      sent.push(body.content)
      return Response.json({id:'mock-message'})
    }
    assert.equal(url,endpoint)
    assert.equal(opts.referrerPolicy,'no-referrer')
    assert.deepEqual(Object.keys(body).sort(),['duration','id','opens','revision'])
    pending.push(send(body))
  })
  t.mock.method(globalThis,'setInterval',()=>0)
  globalThis.localStorage={getItem:()=>stored,setItem:(_,s)=>stored=s}
  function tab(project,type='navigate'){
    globalThis.window=Object.assign(new EventTarget(),{isSecureContext:true})
    globalThis.document=new EventTarget()
    globalThis.location={search:'?project='+project}
    globalThis.performance={getEntriesByType:()=>[{type}]}
    startVisitLog(endpoint)
    const w=window
    return ()=>w.dispatchEvent(new Event('pagehide'))
  }
  const main=tab('')
  now+=5000
  const dice=tab('dice-knight')
  now+=4000
  main()
  now+=2000
  dice()
  tab('dice-knight','reload')()
  tab('dice-knight')()
  tab('projectf')()
  await Promise.all(pending)
  const row=db.prepare('SELECT * FROM visits').get()
  assert.equal(row.duration_ms,11000)
  assert.deepEqual(JSON.parse(row.opens),{'dice-knight':2,projectf:1})
  assert.equal((await send({...row,opens:{bad:1},duration:1})).status,400)
  await worker.scheduled(null,env)
  assert.equal(sent.length,0)
  db.exec('UPDATE visits SET last_seen=last_seen-1801')
  await worker.scheduled(null,env)
  await worker.scheduled(null,env)
  assert.equal(sent.length,1)
  assert.match(sent[0],/Dice Knight · 2회/)
  assert.match(sent[0],/11초/)
  now+=1800001
  tab('projectf')()
  await Promise.all(pending)
  assert.equal(db.prepare('SELECT count(*) AS n FROM visit_log').get().n,2)
  assert.equal(db.prepare("SELECT opens FROM project_totals WHERE project='projectf'").get().opens,2)
})
