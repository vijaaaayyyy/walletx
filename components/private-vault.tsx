'use client'

import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react'
import { LockKeyhole, X } from 'lucide-react'
import { DEFAULT_FILTERS, SEED_TRANSACTIONS, filterTransactions, formatDate, formatSignedAmount, type Transaction } from '@/lib/data'
import { createSession, publicMask, save, unlock, vaultKey, type Session } from '@/lib/vault'
import { WalletApp } from './wallet-app'

const field = 'w-full min-w-0 rounded-xl bg-fill px-3 py-3 text-base focus:outline-brand'
const action = 'rounded-xl bg-brand px-4 py-3 font-semibold text-brand-foreground disabled:opacity-50'

export function PrivateWallet() {
  const [raw, setRaw] = useState<string | null>()
  const [hidden, setHidden] = useState<string[]>([])
  const [failed, setFailed] = useState(false)
  const [open, setOpen] = useState(false)
  const [session, setSession] = useState<Session>()
  const [mode, setMode] = useState<'browse' | 'add' | 'password' | 'samples'>('browse')
  const [query, setQuery] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const dialog = useRef<HTMLDialogElement>(null)
  const epoch = useRef(0)

  const lock = useCallback(() => {
    epoch.current++
    dialog.current?.close()
    setOpen(false)
    setSession(undefined)
    setMode('browse')
    setQuery('')
    setBusy(false)
    setError('')
  }, [])

  useEffect(() => {
    function load() {
      lock()
      try {
        const value = localStorage.getItem(vaultKey)
        setHidden(publicMask(value))
        setRaw(value)
        setFailed(false)
      } catch { setFailed(true) }
    }
    function sync(event: StorageEvent) {
      if (event.key === vaultKey || event.key === null) load()
    }
    load()
    window.addEventListener('storage', sync)
    window.addEventListener('pageshow', load)
    return () => {
      window.removeEventListener('storage', sync)
      window.removeEventListener('pageshow', load)
    }
  }, [lock])

  useEffect(() => {
    if (!open) return
    dialog.current?.showModal()
    let timer: number
    function reset() {
      window.clearTimeout(timer)
      timer = window.setTimeout(lock, 60000)
    }
    function visibility() { if (document.hidden) lock() }
    const events = ['keydown', 'pointerdown', 'input', 'scroll']
    reset()
    events.forEach(name => document.addEventListener(name, reset, true))
    document.addEventListener('visibilitychange', visibility)
    window.addEventListener('pagehide', lock)
    return () => {
      window.clearTimeout(timer)
      events.forEach(name => document.removeEventListener(name, reset, true))
      document.removeEventListener('visibilitychange', visibility)
      window.removeEventListener('pagehide', lock)
    }
  }, [open, lock])

  if (failed) return (
    <div className="mx-auto max-w-md space-y-3 p-6">
      <p role="alert">Vault storage could not be read. Enable site storage and reload. Do not clear site data, as that deletes your vault.</p>
      <button className={action} onClick={() => window.location.reload()}>Retry</button>
    </div>
  )
  if (raw === undefined) return <p role="status" className="p-6">Opening wallet…</p>

  const creating = raw === null
  const passwordForm = !session || mode === 'password'
  const changing = mode === 'password'
  const entries = session ? [...session.data.entries, ...SEED_TRANSACTIONS.filter(t => hidden.includes(t.id))] : []
  const results = filterTransactions(entries, { ...DEFAULT_FILTERS, query })

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy || raw === undefined) return
    const form = new FormData(event.currentTarget)
    const get = (name: string) => String(form.get(name) ?? '')
    const token = epoch.current
    const active = () => token === epoch.current && !document.hidden
    setBusy(true)
    setError('')
    try {
      if (!window.isSecureContext || !crypto.subtle || !navigator.locks) {
        setError('Open the HTTPS deployment directly in a modern browser, outside an embedded preview, or use localhost.')
        return
      }
      let next: Session
      if (creating || changing) {
        if (!/^[0-9]{6}$/.test(get('password'))) {
          setError('Enter exactly six digits.')
          return
        }
        if (get('password') !== get('confirm')) {
          setError('PINs do not match.')
          return
        }
        if (changing && raw !== null) {
          try {
            await unlock(get('current'), raw)
          } catch {
            if (active()) setError('Incorrect current PIN or password.')
            return
          }
        }
        next = await createSession(get('password'), session?.data ?? { entries: [], hidden: [] })
      } else if (!session) {
        next = await unlock(get('password'), raw)
        if (active() && localStorage.getItem(vaultKey) === raw) setSession(next)
        return
      } else if (mode === 'samples') {
        next = { ...session, data: { ...session.data, hidden: form.getAll('hide').map(String) } }
      } else {
        const merchant = get('merchant').trim()
        if (!merchant) { setError('Enter a name.'); return }
        const entry: Transaction = {
          id: crypto.randomUUID(), merchant, amount: Number(get('amount')), date: get('date') + 'T12:00:00',
          type: get('type') === 'credit' ? 'credit' : 'debit', note: get('note').trim(),
          category: 'Private', method: '', ref: '',
        }
        next = { ...session, data: { ...session.data, entries: [...session.data.entries, entry] } }
      }
      const saved = await save(next, raw, active)
      if (!active()) return
      setRaw(saved)
      setHidden(next.data.hidden)
      setSession(next)
      setQuery('')
      setMode('browse')
    } catch (err) {
      if (!active()) return
      if (err instanceof DOMException && ['SecurityError', 'QuotaExceededError'].includes(err.name)) {
        setError('Browser storage is blocked or full. Enable site storage without deleting the vault.')
        return
      }
      setError(!session && !creating ? 'Incorrect vault PIN or password, or damaged vault.' :
        'Could not save. Check site storage permissions and available space, then reopen the vault.')
    } finally {
      if (active()) setBusy(false)
    }
  }

  return (
    <>
      <WalletApp key={hidden.join(',')} hiddenIds={hidden} vaultButton={
        <button onClick={() => setOpen(true)} className="ml-auto mr-2 inline-flex items-center gap-1.5 rounded-xl bg-brand-soft px-3 py-2 text-sm font-semibold text-brand-ink">
          <LockKeyhole size={16} /> Vault
        </button>
      } />
      {open && (
        <dialog ref={dialog} aria-labelledby="vault-title" onCancel={lock}
          className="fixed inset-0 m-auto max-h-[90dvh] w-[min(94vw,480px)] rounded-3xl bg-surface text-foreground shadow-xl backdrop:bg-black/50">
          <header className="sticky top-0 flex items-center justify-between border-b border-hairline bg-surface p-4">
            <h2 id="vault-title" className="text-xl font-bold">Private vault</h2>
            <button onClick={lock} className="flex items-center gap-1 rounded-lg bg-fill px-3 py-2 text-sm">
              {session ? 'Lock now' : 'Close'} <X size={16} />
            </button>
          </header>
          <div className="space-y-4 p-4 text-sm">
            <p className="text-muted-foreground">This browser only. Locks when you leave the tab or after 60 seconds of inactivity.</p>
            {session && mode === 'browse' ? (
              <>
                <div className="flex flex-wrap gap-2">
                  <button className={action} onClick={() => setMode('add')}>Add private entry</button>
                  <button className="rounded-xl bg-fill px-3 py-2" onClick={() => setMode('samples')}>Hide samples</button>
                </div>
                <input type="search" aria-label="Search vault" autoComplete="off" className={field}
                  placeholder="Search vault by name, amount or date" value={query} onChange={e => setQuery(e.target.value)} />
                <ul className="divide-y divide-hairline">
                  {results.map(tx => (
                    <li key={tx.id} className="py-3 break-words">
                      <div className="flex flex-wrap justify-between gap-2 font-semibold">
                        <span className="min-w-0">{tx.merchant}</span><span>{formatSignedAmount(tx)}</span>
                      </div>
                      <p className="text-xs text-muted-foreground">{formatDate(tx.date)} · {hidden.includes(tx.id) ? 'Public sample' : 'Private entry'}</p>
                      {tx.note}
                    </li>
                  ))}
                </ul>
                {!results.length && <p>{query ? 'No matches' : 'Your vault is empty.'}</p>}
                <button className="py-2 font-medium text-brand-ink" onClick={() => setMode('password')}>Change PIN</button>
              </>
            ) : (
              <form onSubmit={submit} autoComplete="off">
                <fieldset disabled={busy} className="min-w-0 space-y-3">
                  {passwordForm ? (
                    <>
                      {(creating || changing) && <p className="rounded-xl bg-fill p-3">Choose a six-digit vault PIN. Use fictional data only. Short PINs are weak and there is no recovery if you forget yours or clear browser data.</p>}
                      {!creating && !changing && <p>Enter your vault PIN or previous password. Use Change PIN after unlocking to switch to six digits.</p>}
                      {changing && <input required className={field} name="current" type="password" autoComplete="current-password" placeholder="Current PIN or old password" aria-label="Current password" />}
                      <input required className={field} type="password" name="password" inputMode={creating || changing ? 'numeric' : undefined}
                        pattern={creating || changing ? '[0-9]{6}' : undefined}
                        title={creating || changing ? 'Enter exactly six digits' : undefined}
                        autoComplete={creating || changing ? 'new-password' : 'current-password'}
                        aria-label="Vault password" placeholder={creating || changing ? 'New 6-digit PIN' : 'Vault PIN or old password'} />
                      {(creating || changing) && <input required className={field} type="password" name="confirm" autoComplete="new-password" inputMode="numeric" placeholder="Confirm PIN" aria-label="Confirm PIN" />}
                    </>
                  ) : mode === 'samples' ? (
                    <>
                      <p>Checked samples move out of the public view. Their original values remain public in the source. Changing the selection resets wallet filters and the ledger demo.</p>
                      <div className="max-h-[40dvh] space-y-3 overflow-y-auto rounded-xl bg-fill p-3">
                      {SEED_TRANSACTIONS.map(tx => (
                        <label key={tx.id} className="flex items-center gap-3">
                          <input className="size-5 shrink-0" type="checkbox" name="hide" value={tx.id} defaultChecked={hidden.includes(tx.id)} />
                          {tx.merchant} · {formatDate(tx.date)} · {formatSignedAmount(tx)}
                        </label>
                      ))}
                      </div>
                    </>
                  ) : (
                    <>
                      <input className={field} required name="merchant" maxLength={80} placeholder="Merchant or name" aria-label="Merchant or name" />
                      <input className={field} required type="number" name="amount" min="1" max="999999999" placeholder="Amount in whole rupees" aria-label="Amount" />
                      <select name="type" className={field} aria-label="Type"><option value="debit">Money out</option><option value="credit">Money in</option></select>
                      <label className="block">Date<input className={field} required name="date" type="date" /></label>
                      <textarea className={field} name="note" placeholder="Optional note" aria-label="Note" maxLength={500} />
                    </>
                  )}
                  <div className="flex gap-3">
                    <button className={action}>{busy ? 'Working…' : creating ? 'Create vault' : !session ? 'Unlock vault' : changing ? 'Update PIN' : 'Save'}</button>
                    {session && <button type="button" onClick={() => { setMode('browse'); setError('') }}>Cancel</button>}
                  </div>
                </fieldset>
              </form>
            )}
            {error && <p role="alert" className="text-danger">{error}</p>}
          </div>
        </dialog>
      )}
    </>
  )
}
