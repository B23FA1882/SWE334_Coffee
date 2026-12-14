export const amounts = [1, 2, 4]
export const storageKey = 'swe334:coffee:v1'
const money = new Intl.NumberFormat('en-US')
export const price = cups => money.format(cups * 5000) + '₮'

function valid(entry) {
  return entry && typeof entry.name === 'string' && entry.name.trim().length > 0 &&
    entry.name.length <= 50 && typeof entry.message === 'string' &&
    entry.message.length <= 280 && amounts.includes(entry.cups)
}

export function readBoard(storage) {
  const data = JSON.parse(storage.getItem(storageKey) ?? '[]')
  if (!Array.isArray(data) || !data.every(valid)) throw Error('Invalid board')
  return data
}

export function appendLocal(storage, entry) {
  if (!valid(entry)) throw Error('Invalid entry')
  const updated = [entry, ...readBoard(storage)]
  storage.setItem(storageKey, JSON.stringify(updated))
  return updated
}

// Only public client credentials may be exposed by Vite.
const url = import.meta.env?.VITE_SUPABASE_URL?.replace(/\/$/, '')
const apiKey = import.meta.env?.VITE_SUPABASE_PUBLISHABLE_KEY
export const shared = Boolean(url && apiKey)

async function request(query, options = {}) {
  const response = await fetch(url + '/rest/v1/supporters' + query, {
    headers: { apikey: apiKey, 'Content-Type': 'application/json' },
    signal: AbortSignal.timeout(12000),
    ...options,
  })
  if (!response.ok) throw Error('HTTP ' + response.status)
  return response
}

export async function loadShared() {
  const entries = []
  // Use keyset pagination to include older donations beyond the API row limit.
  let cursor = ''
  while (true) {
    const response = await request('?select=id,name,cups,message&order=id.desc&limit=500' + cursor)
    const page = await response.json()
    if (!Array.isArray(page)) throw Error('Invalid board response')
    entries.push(...page)
    if (page.length < 500) return entries
    cursor = '&id=lt.' + page.at(-1).id
  }
}

export async function appendShared(entry) {
  if (!valid(entry)) throw Error('Invalid entry')
  await request('', { method: 'POST', body: JSON.stringify(entry) })
}
