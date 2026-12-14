import test from 'node:test'
import assert from 'node:assert/strict'
import { amounts, price, readBoard, appendLocal, storageKey } from '../src/board.js'

function memoryStorage() {
  const data = new Map()
  return {
    getItem: key => data.get(key) ?? null,
    setItem: (key, value) => data.set(key, value),
  }
}

const gift = { name: 'Ану', message: '<b>Амжилт!</b>', cups: 2 }

test('amounts match the seminar price list', () => {
  assert.deepEqual(amounts.map(price), ['5,000₮', '10,000₮', '20,000₮'])
})

test('saved donations load newest first with the same unmodified text and total', () => {
  const storage = memoryStorage()
  assert.deepEqual(readBoard(storage), [])
  for (const cups of amounts) appendLocal(storage, { ...gift, cups })
  const entries = readBoard(storage)
  assert.deepEqual(entries.map(item => item.cups), [4, 2, 1])
  assert.equal(entries[1].message, gift.message)
  assert.equal(price(entries.reduce((sum, item) => sum + item.cups, 0)), '35,000₮')
})

test('bad donations cannot overwrite an existing entry', () => {
  const storage = memoryStorage()
  appendLocal(storage, gift)
  for (const change of [{ name: '' }, { name: '  ' }, { cups: 3 }, { message: 'x'.repeat(281) }]) {
    assert.throws(() => appendLocal(storage, { ...gift, ...change }))
  }
  assert.deepEqual(readBoard(storage), [gift])
})

test('invalid stored data is not silently overwritten', () => {
  const storage = memoryStorage()
  for (const raw of ['invalid json', '{}', '[null]']) {
    storage.setItem(storageKey, raw)
    assert.throws(() => appendLocal(storage, gift))
    assert.equal(storage.getItem(storageKey), raw)
  }
})

test('a failed public write rejects without pretending a donation was saved', async t => {
  const { appendShared } = await import('../src/board.js')
  const send = t.mock.method(globalThis, 'fetch', async () => new Response(null, { status: 403 }))
  await assert.rejects(appendShared(gift), /HTTP 403/)
  assert.equal(send.mock.callCount(), 1)
})

test('the shared board reads more than one page and rejects invalid responses', async t => {
  const { loadShared } = await import('../src/board.js')
  const first = Array.from({ length: 500 }, (_, i) => ({ ...gift, id: 501 - i }))
  const responses = [first, [{ ...gift, id: 1 }], {}]
  const get = t.mock.method(globalThis, 'fetch', async () => Response.json(responses.shift()))
  const entries = await loadShared()
  assert.equal(entries.length, 501)
  assert.match(get.mock.calls[1].arguments[0], /id=lt\.2$/)
  await assert.rejects(loadShared(), /Invalid board response/)
})
