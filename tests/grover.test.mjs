import assert from 'node:assert/strict'
import test from 'node:test'
import { GROVER_SLOTS, groverSimulate } from '../lib/grover.ts'
import { SEED_TRANSACTIONS } from '../lib/data.ts'

test('every wallet slot fits the register and retains normalized probabilities', () => {
  assert.equal(GROVER_SLOTS, 128)
  for (const slot of SEED_TRANSACTIONS.keys()) {
    const sim = groverSimulate(slot)
    assert.equal(sim.iterations, 8)
    assert.ok(sim.success > 0.99)
    for (const { probs } of sim.steps) {
      assert.ok(Math.abs(probs.reduce((a, b) => a + b, 0) - 1) < 1e-10)
    }
  }
})
