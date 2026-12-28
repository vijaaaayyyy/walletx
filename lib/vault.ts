import type { Transaction } from './data'

export const vaultKey = 'walletx.vault.v1'
const encoder = new TextEncoder()

export type VaultData = { entries: Transaction[]; hidden: string[] }
export type Session = { key: CryptoKey; salt: number[]; data: VaultData }
type Envelope = { salt: number[]; iv: number[]; hidden: string[]; ciphertext: number[] }

export function publicMask(raw: string | null): string[] {
  if (raw === null) return []
  const { hidden } = JSON.parse(raw)
  if (!Array.isArray(hidden) || !hidden.every(id => typeof id === 'string')) throw Error()
  return hidden
}

async function derive(password: string, salt: number[]) {
  const secret = await crypto.subtle.importKey('raw', encoder.encode(password), 'PBKDF2', false, ['deriveKey'])
  return crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt: new Uint8Array(salt), iterations: 600000, hash: 'SHA-256' },
    secret, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt'],
  )
}

export async function createSession(password: string, data: VaultData): Promise<Session> {
  const salt = Array.from(crypto.getRandomValues(new Uint8Array(16)))
  return { salt, data, key: await derive(password, salt) }
}

// The public mask must be readable before unlock. Authenticate it with the ciphertext.
function params(iv: Uint8Array<ArrayBuffer>, hidden: string[]) {
  return { name: 'AES-GCM', iv, additionalData: encoder.encode(JSON.stringify(hidden)) }
}

export async function unlock(password: string, raw: string): Promise<Session> {
  const { salt, iv, hidden, ciphertext }: Envelope = JSON.parse(raw)
  const key = await derive(password, salt)
  const bytes = await crypto.subtle.decrypt(params(new Uint8Array(iv), hidden), key, new Uint8Array(ciphertext))
  return { key, salt, data: { hidden, entries: JSON.parse(new TextDecoder().decode(bytes)) } }
}

export async function save(session: Session, expected: string | null, active: () => boolean) {
  const { key, salt, data: { entries, hidden } } = session
  const iv = crypto.getRandomValues(new Uint8Array(12))
  const encrypted = await crypto.subtle.encrypt(params(iv, hidden), key, encoder.encode(JSON.stringify(entries)))
  const raw = JSON.stringify({ salt, hidden, iv: Array.from(iv), ciphertext: Array.from(new Uint8Array(encrypted)) })
  return navigator.locks.request(vaultKey, () => {
    if (!active() || localStorage.getItem(vaultKey) !== expected) throw Error()
    localStorage.setItem(vaultKey, raw)
    return raw
  })
}
