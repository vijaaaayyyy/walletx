import { useEffect, useState } from 'react'
import { formatDateTime, formatMoney, type Transaction } from '@/lib/data'
import { recordPayload, type ChainBlock } from '@/lib/ledger'
import { cn } from '@/lib/utils'

function DetailItem({
  label,
  children,
  wide,
}: {
  label: string
  children: React.ReactNode
  wide?: boolean
}) {
  return (
    <div className={cn('min-w-0', wide && 'col-span-2')}>
      <dt className="text-[10.5px] font-medium uppercase tracking-[0.08em] text-faint">{label}</dt>
      <dd className="mt-0.5 break-words text-[13.5px] leading-relaxed">{children}</dd>
    </div>
  )
}

export function TransactionDetails({ tx }: { tx: Transaction }) {
  return (
    <dl className="mt-2 grid grid-cols-2 gap-x-4 gap-y-2.5">
      <DetailItem label="Date &amp; time">{formatDateTime(tx.date)}</DetailItem>
      <DetailItem label="Type">{tx.type === 'debit' ? 'Debit (money out)' : 'Credit (money in)'}</DetailItem>
      <DetailItem label="Category">{tx.category}</DetailItem>
      <DetailItem label="Method">{tx.method}</DetailItem>
      <DetailItem label="Reference">{tx.ref}</DetailItem>
      <DetailItem label="Transaction ID">{tx.id}</DetailItem>
      <DetailItem label="Note" wide>
        {tx.note}
      </DetailItem>
    </dl>
  )
}

function HashValue({ label, value }: { label: string; value: string }) {
  const [status, setStatus] = useState<'Copy' | 'Copied' | 'Retry'>('Copy')

  useEffect(() => {
    if (status === 'Copy') return
    const timer = window.setTimeout(() => setStatus('Copy'), 2500)
    return () => window.clearTimeout(timer)
  }, [status])

  async function copy() {
    try {
      await navigator.clipboard.writeText(value)
      setStatus('Copied')
    } catch {
      setStatus('Retry')
    }
  }

  return (
    <DetailItem label={label}>
      <div className="flex items-center justify-between gap-2">
        <code>{value.slice(0, 8)}…{value.slice(-6)}</code>
        <button
          type="button"
          onClick={copy}
          aria-label={`Copy ${label.toLowerCase()}`}
          className="min-h-10 rounded-lg bg-brand-soft px-3 text-sm font-medium text-brand-ink"
        >
          <span aria-live="polite">{status}</span>
        </button>
      </div>
      {status === 'Retry' && (
        <span role="alert" className="text-xs text-danger">Clipboard unavailable. Select the hash to copy it.</span>
      )}
      {status === 'Retry' && <code className="block select-all break-all">{value}</code>}
    </DetailItem>
  )
}

export function TransactionLedger({ tx, slot, record }: { tx: Transaction; slot: number; record: ChainBlock }) {
  const [showJson, setShowJson] = useState(false)
  return (
    <div>
      <h4 className="text-sm font-semibold">Ledger record · slot {slot}</h4>
      <dl className="my-3 grid gap-2 sm:grid-cols-2 sm:gap-4">
        <HashValue key={record.hash} label="Stored block hash" value={record.hash} />
        <HashValue key={record.prevHash} label="Previous hash" value={record.prevHash} />
      </dl>
      {tx.tampered && (
        <p className="mb-3 rounded-xl bg-danger-soft px-3 py-2 text-sm text-danger">
          <strong>Edited record.</strong> The amount changed from {formatMoney(tx.tampered.oldAmount)} to{' '}
          {formatMoney(tx.amount)}. The stored hash belongs to the original record.
        </p>
      )}
      <button
        type="button"
        aria-expanded={showJson}
        aria-controls={`json-${tx.id}`}
        onClick={() => setShowJson(!showJson)}
        className="min-h-10 text-sm font-semibold text-brand-ink"
      >
        {showJson ? 'Hide full JSON' : 'Show full JSON'}
      </button>
      <div id={`json-${tx.id}`} hidden={!showJson}>
        <p className="mb-2 text-xs text-muted-foreground">Hash input uses the previous hash followed by this JSON.</p>
        <pre tabIndex={0} aria-label="Transaction JSON" className="max-w-full overflow-x-auto rounded-xl bg-fill p-3 text-xs whitespace-pre">
          <code>{showJson && recordPayload(tx)}</code>
        </pre>
      </div>
    </div>
  )
}
