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
