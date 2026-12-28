'use server'

import { createHash, timingSafeEqual } from 'node:crypto'

function digest(value: string) {
  return createHash('sha256').update(value).digest()
}

export async function checkLedgerPassword(input: string) {
  const expected = process.env.LEDGER_PASSWORD
  if (!expected || expected.trim().length < 12) return 'unconfigured'
  if (typeof input !== 'string' || !timingSafeEqual(digest(input), digest(expected))) return 'invalid'
  return 'ok'
}
