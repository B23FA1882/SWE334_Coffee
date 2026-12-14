import { createHmac, randomUUID, timingSafeEqual } from 'node:crypto'

// The seminar uses the test merchant. Never send these requests to a live gateway.
const sandbox = 'https://merchant-sandbox.qpay.mn/v2'
const callback = 'https://swe-334-coffee.vercel.app/api/qpay?callback=1'
const price = cups => [1, 2, 4].includes(cups) ? cups * 5000 : 0

async function post(path, authorization, data, signal) {
  const response = await fetch(sandbox + path, {
    method: 'POST',
    redirect: 'error',
    headers: { Authorization: authorization, 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
    signal,
  })
  if (!response.ok) throw Error('QPay request failed')
  return response.json()
}

// Bind status requests to invoices issued here, including their original amount.
function sign(payload, secret) {
  return createHmac('sha256', secret).update('swe334-sandbox:' + payload).digest('base64url')
}

function verify(ticket, secret) {
  if (typeof ticket !== 'string' || ticket.length > 1024) return null
  const parts = ticket.split('.')
  if (parts.length !== 2) return null
  const [payload, signature] = parts
  const a = Buffer.from(signature)
  const b = Buffer.from(sign(payload, secret))
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null
  const invoice = JSON.parse(Buffer.from(payload, 'base64url').toString())
  return invoice.expires > Date.now() ? invoice : null
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store')
  const { QPAY_CLIENT_ID, QPAY_CLIENT_SECRET, QPAY_INVOICE_CODE = 'TEST_INVOICE' } = process.env
  if (!QPAY_CLIENT_ID || !QPAY_CLIENT_SECRET) return res.status(503).json({ error: 'not_configured' })
  // Callbacks are notifications only. They never change the board or mark a payment paid.
  if (req.query?.callback === '1') return res.status(200).send('SUCCESS')
  if (req.method !== 'POST') return res.status(405).json({ error: 'method' })
  if (req.headers['content-type']?.split(';')[0] !== 'application/json') {
    return res.status(415).json({ error: 'json_required' })
  }
  const { action, cups, ticket } = req.body ?? {}
  const invoice = action === 'check' ? verify(ticket, QPAY_CLIENT_SECRET) : null
  if (!(action === 'invoice' && price(cups)) && !invoice) {
    return res.status(400).json({ error: 'invalid_request' })
  }

  try {
    const signal = AbortSignal.timeout(12000)
    const basic = Buffer.from(QPAY_CLIENT_ID + ':' + QPAY_CLIENT_SECRET).toString('base64')
    const token = await post('/auth/token', 'Basic ' + basic, undefined, signal)
    if (!token.access_token) throw Error('No token')
    const auth = 'Bearer ' + token.access_token

    if (invoice) {
      const result = await post('/payment/check', auth, {
        object_type: 'INVOICE',
        object_id: invoice.id,
        offset: { page_number: 1, page_limit: 100 },
      }, signal)
      if (!Array.isArray(result.rows)) throw Error('Missing payment rows')
      const paid = result.rows.some(row =>
        row.payment_status === 'PAID' && row.payment_currency === 'MNT' &&
        Number(row.payment_amount) === invoice.amount
      )
      return res.status(200).json({ paid })
    }

    const amount = price(cups)
    const data = await post('/invoice', auth, {
      invoice_code: QPAY_INVOICE_CODE,
      sender_invoice_no: randomUUID().replaceAll('-', ''),
      invoice_receiver_code: '83',
      invoice_description: 'SWE334 тест · ' + cups + ' кофе',
      amount,
      callback_url: callback,
    }, signal)
    if (!data.invoice_id || typeof data.qr_image !== 'string' || !data.qr_image) {
      throw Error('Missing invoice data')
    }
    const payload = Buffer.from(JSON.stringify({
      id: data.invoice_id, amount, expires: Date.now() + 20 * 60 * 1000,
    })).toString('base64url')
    return res.status(200).json({
      ticket: payload + '.' + sign(payload, QPAY_CLIENT_SECRET),
      qr: data.qr_image.replace(/^data:image\/png;base64,/, ''),
    })
  } catch {
    return res.status(502).json({ error: 'sandbox_unavailable' })
  }
}
