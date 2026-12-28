import assert from 'node:assert/strict'
import test from 'node:test'
import { DEFAULT_FILTERS, SEED_TRANSACTIONS, filterTransactions, transactionsForCard } from '../lib/data.ts'

function find(query, filters = {}) {
  return filterTransactions(SEED_TRANSACTIONS, { ...DEFAULT_FILTERS, ...filters, query }).map(tx => tx.id)
}

test('dates combine with merchant names and amounts', () => {
  for (const date of ['2026-12-09', '9/12/2026', '09-12-2026', '9 Dec', '09 December 2026']) {
    assert.deepEqual(find('swiggy 483 ' + date), ['TX-1009'])
  }
  assert.deepEqual(find('swiggy 31/11/2026'), [])
  assert.deepEqual(find('November'), find('2026-11'))
  assert.deepEqual(find('blue tokai 450'), ['TX-1011', 'TX-1001'])
})

test('calendar boundaries include the full day and respect other filters', () => {
  const day = { from: '2026-11-27', to: '2026-11-27' }
  assert.deepEqual(find('', day), ['TX-1005'])
  assert.deepEqual(find('', { ...day, type: 'credit' }), [])
  assert.deepEqual(find('swiggy', { ...day, to: '2026-12-09' }), ['TX-1009', 'TX-1005'])
})

test('month-first dates match every record on that day, independent of its ID', () => {
  const records = ['00:01', '23:59'].map(time => ({
    ...SEED_TRANSACTIONS[0], id: time, date: `2026-12-10T${time}:00`,
  }))
  for (const query of ['dec 10', 'December 10, 2026', '10 Dec', 'Dec 10th']) {
    assert.deepEqual(filterTransactions(records, { ...DEFAULT_FILTERS, query }), records.slice().reverse())
  }
  assert.equal(find('Dec 10').length, 3)
  assert.deepEqual(find('Swiggy Dec 9'), ['TX-1009'])
})

test('progressively narrow similar transactions across the full wallet', () => {
  assert.equal(new Set(SEED_TRANSACTIONS.map(tx => tx.id)).size, 100)
  assert.equal(new Set(SEED_TRANSACTIONS.map(tx => tx.ref)).size, 100)
  assert.deepEqual(find('Sept 1'), find('September 1'))
  assert.equal(find('Swiggy').length, 15)
  assert.equal(find('Swiggy Dec').length, 8)
  assert.equal(find('Swiggy Dec 10').length, 3)
  assert.deepEqual(find('Swiggy Dec 10 450'), ['TX-1020'])
})

test('selecting a card scopes payment history independently of cash flow', () => {
  const all = transactionsForCard(SEED_TRANSACTIONS, 'all')
  const debit = transactionsForCard(all, '8026')
  const credit = transactionsForCard(all, '4417')
  assert.equal(all.length, 100)
  assert.equal(debit.length, 22)
  assert.equal(credit.length, 22)
  assert.ok(credit.some(tx => tx.type === 'credit'))
  assert.ok(credit.some(tx => tx.type === 'debit'))
  const meals = txs => filterTransactions(txs, { ...DEFAULT_FILTERS, query: 'Swiggy Dec 10' }).map(tx => tx.amount)
  assert.deepEqual(meals(debit), [450])
  assert.deepEqual(meals(credit), [165])
  assert.deepEqual(meals(all), [329, 450, 165])
})
