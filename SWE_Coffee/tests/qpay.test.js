import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import test from 'node:test'
import handler from '../api/qpay.js'

async function call(body, query = {}) {
  const res = {
    setHeader() {},
    status(code) { this.code = code; return this },
    json(result) { this.result = result },
    send(result) { this.result = result },
  }
  await handler({ method: 'POST', body, headers: { 'content-type': 'application/json' }, query }, res)
  return res
}

function sandbox(t) {
  const previous = process.env
  process.env = { ...previous, QPAY_CLIENT_ID: randomUUID(), QPAY_CLIENT_SECRET: randomUUID() }
  t.after(() => { process.env = previous })
  const gateway = { invoices: [], checks: [], rows: [] }
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    const auth = options.headers.Authorization
    assert.equal(options.method, 'POST')
    if (url === 'https://merchant-sandbox.qpay.mn/v2/auth/token') {
      assert.ok(auth.startsWith('Basic '))
      return Response.json({ access_token: 'test-only' })
    }
    assert.equal(auth, 'Bearer test-only')
    const data = JSON.parse(options.body)
    if (url === 'https://merchant-sandbox.qpay.mn/v2/invoice') {
      gateway.invoices.push(data)
      return Response.json({ invoice_id: 'invoice-A', qr_image: 'data:image/png;base64,dGVzdA==' })
    }
    assert.equal(url, 'https://merchant-sandbox.qpay.mn/v2/payment/check')
    gateway.checks.push(data)
    return Response.json({ rows: gateway.rows })
  })
  return gateway
}

test('unconfigured sandbox stays disabled', async t => {
  sandbox(t)
  delete process.env.QPAY_CLIENT_SECRET
  assert.equal((await call({ action: 'invoice', cups: 1 })).code, 503)
  assert.equal(fetch.mock.callCount(), 0)
})

test('only valid cup counts create invoices, with server-calculated prices', async t => {
  const gateway = sandbox(t)
  assert.equal((await call({ action: 'invoice', cups: 3 })).code, 400)
  for (const cups of [1, 2, 4]) {
    const { result, code } = await call({ action: 'invoice', cups, amount: 1 })
    assert.equal(code, 200)
    assert.deepEqual(Object.keys(result).sort(), ['qr', 'ticket'])
    assert.equal(result.qr, 'dGVzdA==')
  }
  assert.deepEqual(gateway.invoices.map(i => i.amount), [5000, 10000, 20000])
  assert.equal(new Set(gateway.invoices.map(i => i.sender_invoice_no)).size, 3)
})

test('verification uses the signed invoice and requires PAID in MNT for the correct amount', async t => {
  const gateway = sandbox(t)
  const { result: { ticket } } = await call({ action: 'invoice', cups: 2 })
  const check = { action: 'check', ticket, id: 'invoice-B', amount: 1 }
  assert.equal((await call(check)).result.paid, false)
  assert.equal(gateway.checks[0].object_id, 'invoice-A')
  const paid = { payment_status: 'PAID', payment_currency: 'MNT', payment_amount: '10000.00' }
  for (const change of [{ payment_amount: 1 }, { payment_currency: 'USD' }, { payment_status: 'PENDING' }]) {
    gateway.rows = [{ ...paid, ...change }]
    assert.equal((await call(check)).result.paid, false)
  }
  gateway.rows = [paid]
  assert.equal((await call(check)).result.paid, true)
})

test('forged and expired tickets and callback notifications cannot confirm a payment', async t => {
  const gateway = sandbox(t)
  const { result: { ticket } } = await call({ action: 'invoice', cups: 4 })
  assert.equal((await call({ action: 'check', ticket: ticket + 'x' })).code, 400)
  const later = Date.now() + 21 * 60000
  t.mock.method(Date, 'now', () => later)
  assert.equal((await call({ action: 'check', ticket })).code, 400)
  assert.equal((await call({ paid: true }, { callback: '1' })).result, 'SUCCESS')
  assert.equal(gateway.checks.length, 0)
})

test('provider failures do not expose credentials or raw responses', async t => {
  sandbox(t)
  fetch.mock.mockImplementation(async () => new Response('sensitive upstream data', { status: 401 }))
  const res = await call({ action: 'invoice', cups: 1 })
  assert.equal(res.code, 502)
  assert.deepEqual(res.result, { error: 'sandbox_unavailable' })
})
