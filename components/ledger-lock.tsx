'use client'

import { createContext, useContext, useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { LockKeyhole } from 'lucide-react'
import { checkLedgerPassword } from '@/app/check-ledger'

const Access = createContext<{
  unlocked: boolean
  lock: () => void
  unlock: (password: string) => ReturnType<typeof checkLedgerPassword>
} | null>(null)

export function LedgerAccess({ children }: { children: ReactNode }) {
  const [unlocked, setUnlocked] = useState(false)
  const generation = useRef(0)

  function lock() {
    generation.current++
    setUnlocked(false)
  }

  async function unlock(password: string) {
    const request = ++generation.current
    const result = await checkLedgerPassword(password)
    if (result === 'ok' && request === generation.current && !document.hidden) setUnlocked(true)
    return result
  }

  useEffect(() => {
    function hide() { if (document.hidden) lock() }
    document.addEventListener('visibilitychange', hide)
    window.addEventListener('pagehide', lock)
    const timer = unlocked ? window.setTimeout(lock, 60000) : undefined
    return () => {
      window.clearTimeout(timer)
      document.removeEventListener('visibilitychange', hide)
      window.removeEventListener('pagehide', lock)
    }
  }, [unlocked])

  return <Access.Provider value={{ unlocked, lock, unlock }}>{children}</Access.Provider>
}

export function LedgerGate({ children }: { children: ReactNode }) {
  const access = useContext(Access)!
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy) return
    const form = event.currentTarget
    const password = String(new FormData(form).get('password'))
    form.reset()
    setBusy(true)
    setError('')
    try {
      const result = await access.unlock(password)
      if (result === 'invalid') setError('Incorrect ledger PIN or password.')
      if (result === 'unconfigured') setError('Ledger disabled. Set LEDGER_PASSWORD in this Vercel environment and redeploy. For localhost, set it in .env.local and restart.')
      if (result === 'misconfigured') setError('Set LEDGER_PASSWORD to six digits and redeploy. Keep leading zeros.')
    } catch {
      setError('The server could not check the PIN. Refresh this page to load the latest deployment and try again.')
    } finally {
      setBusy(false)
    }
  }

  if (access.unlocked) return (
    <>
      <div className="my-2 flex items-center justify-between gap-2 text-xs text-muted-foreground">
        Ledger unlocked for up to 60 seconds
        <button type="button" onClick={access.lock} className="shrink-0 rounded-xl bg-fill px-3 py-2 text-sm font-semibold text-brand-ink">Lock now</button>
      </div>
      {children}
    </>
  )

  return (
    <form method="post" onSubmit={submit} className="mt-3 space-y-3 rounded-2xl bg-fill p-4">
      <p className="flex items-center gap-2 font-semibold"><LockKeyhole size={17} /> Ledger locked</p>
      <p className="text-sm text-muted-foreground">Enter the site owner’s ledger PIN or existing password to show hashes and JSON for 60 seconds. The vault has a separate PIN.</p>
      <div className="flex flex-wrap gap-2">
        <input required type="password" name="password" aria-label="Ledger password" placeholder="6-digit ledger PIN" inputMode="numeric"
          autoComplete="off" disabled={busy} className="h-11 min-w-0 flex-[1_1_180px] rounded-xl bg-surface px-3 text-base focus:outline-brand" />
        <button disabled={busy} className="h-11 rounded-xl bg-brand px-4 text-sm font-semibold text-brand-foreground">
          {busy ? 'Checking…' : 'Unlock ledger'}
        </button>
      </div>
      {error && <p role="alert" className="text-sm text-danger">{error}</p>}
    </form>
  )
}
