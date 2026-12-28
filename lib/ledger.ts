import type { Transaction } from './data'
import { sha256Hex } from './hash'

export const GENESIS = '0'.repeat(64)

export type ChainBlock = {
  id: string
  prevHash: string
  payload: string
  hash: string
}

export type PayloadChange = {
  key: string
  from: string | number
  to: string | number
}

export type BrokenBlock = {
  index: number
  tx: Transaction
  rec: ChainBlock
  recomputed: string
  changes: PayloadChange[]
}

export type VerifyResult = {
  broken: BrokenBlock[]
  total: number
}

// Fixed key order so the same record always produces the same JSON text.
export function recordPayload(tx: Transaction): string {
  return JSON.stringify({
    id: tx.id,
    date: tx.date,
    type: tx.type,
    category: tx.category,
    merchant: tx.merchant,
    amount: tx.amount,
    method: tx.method,
    ref: tx.ref,
    note: tx.note,
  })
}

export function buildChain(txs: Transaction[]): ChainBlock[] {
  const chain: ChainBlock[] = []
  let prev = GENESIS
  for (const tx of txs) {
    const payload = recordPayload(tx)
    const hash = sha256Hex(prev + payload)
    chain.push({ id: tx.id, prevHash: prev, payload, hash })
    prev = hash
  }
  return chain
}

function diffPayloads(storedJson: string, currentJson: string): PayloadChange[] {
  const stored = JSON.parse(storedJson) as Record<string, string | number>
  const current = JSON.parse(currentJson) as Record<string, string | number>
  const changes: PayloadChange[] = []
  for (const key of Object.keys(stored)) {
    if (stored[key] !== current[key]) changes.push({ key, from: stored[key], to: current[key] })
  }
  return changes
}

// Walks the stored chain from block 0 and recomputes every hash, reporting every
// broken block in order so the caller can name the first one.
export function verifyLedger(txs: Transaction[], chain: ChainBlock[]): VerifyResult {
  const broken: BrokenBlock[] = []
  let prev = GENESIS
  for (let i = 0; i < txs.length; i++) {
    const rec = chain[i]
    const payload = recordPayload(txs[i])
    const recomputed = sha256Hex(prev + payload)
    const hashOk = rec.hash === recomputed
    const linkOk = rec.prevHash === prev
    if (!hashOk || !linkOk) {
      broken.push({
        index: i,
        tx: txs[i],
        rec,
        recomputed,
        changes: diffPayloads(rec.payload, payload),
      })
    }
    // Keep walking along the stored chain, not the recomputed one.
    prev = rec.hash
  }
  return { broken, total: txs.length }
}
