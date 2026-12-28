'use server'

import { createHash, timingSafeEqual } from 'node:crypto'

function digest(value: string) {
  return createHash('sha256').update(value).digest()
}

export async function checkLedgerPassword(input: string) {
  const expected = process.env.LEDGER_PASSWORD
  if (!expected?.trim()) return 'unconfigured'
  // Accept existing long deployment secrets during the transition to a PIN.
  if (!/^[0-9]{6}$/.test(expected.trim()) && expected.trim().length < 12) return 'misconfigured'
  const secret = expected.trim().length >= 12 ? expected : expected.trim()
  if (typeof input !== 'string' || !timingSafeEqual(digest(input), digest(secret))) return 'invalid'
  return 'ok'
}
