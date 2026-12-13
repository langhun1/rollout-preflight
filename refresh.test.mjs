import test from 'node:test'
import assert from 'node:assert/strict'
import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { Flagsmith } from 'flagsmith-nodejs'

test('a cached checkout decision does not prove a successful refresh', async t => {
  const key = 'ser.synthetic-local-only'
  const requests = [], events = []
  let response
  const api = createServer((req, res) => {
    requests.push([req.method, req.url, req.headers['x-environment-key']])
    res.writeHead(response ? 200 : 503, {'Content-Type':'application/json'})
    res.end(response ?? '{}')
  })
  await new Promise(resolve => api.listen(0, '127.0.0.1', resolve))
  t.after(() => api.close())
  const sdk = new Flagsmith({
    apiUrl: 'http://127.0.0.1:' + api.address().port + '/api/v1/',
    environmentKey: key, enableLocalEvaluation: true, enableAnalytics: false,
    environmentRefreshIntervalSeconds: -1, retries: 0,
    // The simulated outage is asserted through the callback below.
    logger: {warn() {}, error() {}},
    onEnvironmentChange: error => events.push(error ? 'error' : 'ok')
  })
  t.after(() => sdk.close())
  for (const scenario of ['fixed', 'unavailable', 'drift', 'fixed']) {
    response = scenario === 'unavailable' ? null :
      await readFile(new URL('./demo-environments/' + scenario + '.json', import.meta.url))
    await sdk.updateEnvironment()
    const flags = [
      await sdk.getEnvironmentFlags(),
      await sdk.getIdentityFlags('demo-trial', {plan:'trial'}),
      await sdk.getIdentityFlags('demo-subscriber', {plan:'subscriber'})
    ]
    const result = flags.map(group => {
      const flag = group.getFlag('checkout_express')
      assert.equal(Boolean(flag.isDefault), false)
      return [flag.enabled, flag.value]
    })
    const off = [false, null], on = [true, 'express']
    assert.deepEqual(result, [scenario === 'drift' ? on : off, on, off])
    t.diagnostic([scenario, events.at(-1), ...result.map(([enabled]) => enabled ? 'on' : 'off')].join(' | '))
  }
  assert.deepEqual(events, ['ok','error','ok','ok'])
  assert.deepEqual(requests, Array(4).fill(['GET','/api/v1/environment-document/',key]))
})
