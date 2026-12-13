import test from 'node:test'
import assert from 'node:assert/strict'
import { createServer } from 'node:http'
import { execFile } from 'node:child_process'
import { promisify } from 'node:util'
import { inspect } from './preflight.mjs'

const contract = {flag:'checkout_express', profiles:[
  {name:'Anonymous', expected:'unchanged'},
  {name:'Trial', identity:'demo-trial', traits:{plan:'trial'}, expected:{enabled:true,value:'express'}},
  {name:'Subscriber', identity:'demo-subscriber', traits:{plan:'subscriber'}, expected:'unchanged'}
]}
test('SDK snapshots catch unintended access', async () => {
  const bad = await inspect(contract, {demo:'drift'})
  assert.equal(bad.status,'blocked')
  assert.deepEqual(bad.rows.filter(r=>r.issue).map(r=>r.name),['Anonymous'])
  assert.equal((await inspect(contract,{demo:'fixed'})).status,'ready for review')
})

test('gate checks two files and keeps values out of CI logs', async t => {
  let calls = 0
  const server = createServer((req,res)=>{
    calls++
    const key = req.headers['x-environment-key']
    if (key === 'error') res.statusCode = 503
    const flags = [{feature:{name:'show_demo_button'},enabled:key==='changed',feature_state_value:'private-data'}]
    res.end(JSON.stringify(req.method==='POST'?{flags}:flags))
  })
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
  t.after(()=>server.close())
  async function run(key, code) {
    const env = {...process.env,FLAGSMITH_BASELINE_KEY:'base-secret', FLAGSMITH_CANDIDATE_KEY:key,
      FLAGSMITH_API_URL:'http://127.0.0.1:'+server.address().port}
    const result = await promisify(execFile)(process.execPath,['gate.mjs','example.json','example.json'],{env}).catch(e=>e)
    assert.equal(result.code ?? 0,code)
    assert.doesNotMatch(result.stdout+result.stderr,/private-data|base-secret|preflight-example-trial/)
  }
  await run('other',0)
  assert.equal(calls,8)
  await run('base-secret',2)
  await run('changed',2)
  await run('error',1)
})
