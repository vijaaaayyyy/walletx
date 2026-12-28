import { LedgerGate } from './ledger-lock'
import type { ChainBlock } from '@/lib/ledger'
import { cn } from '@/lib/utils'

export type LedgerStatus = {
  kind: 'idle' | 'ok' | 'fail'
  title: string
  lines: string[]
}

type LedgerSectionProps = {
  chain: ChainBlock[]
  brokenBlocks: Set<number>
  firstBroken: number
  status: LedgerStatus
  onVerify: () => void
  onTamper: () => void
  onRebuild: () => void
  onReset: () => void
}

const ACTION_CLASS =
  'inline-flex h-10 items-center justify-center rounded-xl px-4 text-[14px] font-semibold transition-colors'

export function LedgerSection({
  chain,
  brokenBlocks,
  firstBroken,
  status,
  onVerify,
  onTamper,
  onRebuild,
  onReset,
}: LedgerSectionProps) {
  return (
    <section id="ledger" aria-labelledby="ledger-title" className="mt-14 scroll-mt-2">
      <h2 id="ledger-title" className="text-[34px] font-bold leading-tight tracking-[-0.022em]">
        Ledger
      </h2>
      <LedgerGate>
        <p className="mt-1.5 text-[15px] leading-relaxed text-muted-foreground">
          Every transaction is sealed into a hash chain. Edit a record, then check whether the chain notices.
        </p>

        <div className="mt-4 flex flex-wrap gap-2">
          <button type="button" onClick={onVerify} className={cn(ACTION_CLASS, 'bg-brand text-brand-foreground hover:bg-brand-strong active:bg-brand-strong')}>
            Verify ledger
          </button>
          <button type="button" onClick={onTamper} className={cn(ACTION_CLASS, 'bg-danger-soft text-danger active:opacity-70')}>
            Tamper with a transaction
          </button>
          <button type="button" onClick={onRebuild} className={cn(ACTION_CLASS, 'bg-fill text-foreground hover:bg-fill-strong active:bg-fill-strong')}>
            Rebuild chain
          </button>
          <button type="button" onClick={onReset} className={cn(ACTION_CLASS, 'bg-fill text-foreground hover:bg-fill-strong active:bg-fill-strong')}>
            Reset sample data
          </button>
        </div>

        <div
          role="status"
          aria-live="polite"
          className={cn(
            'mt-4 rounded-2xl border p-4',
            status.kind === 'ok' && 'border-brand/30 bg-brand-soft',
            status.kind === 'fail' && 'border-danger/30 bg-danger-soft',
            status.kind === 'idle' && 'border-hairline bg-surface',
          )}
        >
          <p className="flex items-start gap-2.5 text-[15px] font-semibold tracking-[-0.01em]">
            <span
              aria-hidden="true"
              className={cn(
                'mt-[7px] size-2 shrink-0 rounded-full',
                status.kind === 'ok' && 'bg-brand',
                status.kind === 'fail' && 'bg-danger',
                status.kind === 'idle' && 'bg-faint',
              )}
            />
            <span>{status.title}</span>
          </p>
          {status.lines.length > 0 ? (
            <ul className="mt-1.5 list-disc space-y-1 pl-[18px] text-[13.5px] leading-relaxed text-muted-foreground marker:text-faint">
              {status.lines.map((line, index) => (
                <li key={index} className="break-words">
                  {line}
                </li>
              ))}
            </ul>
          ) : null}
        </div>

        <div className="mt-5">
          <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-faint">
            Chain · {chain.length} blocks
          </p>
          <ol tabIndex={0} aria-label="Ledger blocks" className="mt-2 grid max-h-72 grid-cols-3 gap-1.5 overflow-y-auto p-1 sm:grid-cols-5 lg:grid-cols-6">
            {chain.map((rec, index) => {
              const broken = brokenBlocks.has(index)
              return (
                <li
                  key={rec.id}
                  title={`Block ${index} · ${rec.id}\nhash: ${rec.hash}\nprev: ${rec.prevHash}`}
                  className={cn(
                    'min-w-0 rounded-lg border px-2 py-1.5 font-mono',
                    broken ? 'border-danger bg-danger-soft' : 'border-hairline bg-surface',
                    index === firstBroken && 'ring-2 ring-danger/40',
                  )}
                >
                  <span className={cn('block text-[9.5px] leading-tight', broken ? 'text-danger' : 'text-faint')}>
                    block {index}{broken ? ' !' : ''}
                  </span>
                  <span
                    className={cn(
                      'block break-all text-[11px] leading-tight',
                      broken ? 'font-semibold text-danger' : 'text-muted-foreground',
                    )}
                  >
                    {rec.hash.slice(0, 8)}…
                  </span>
                </li>
              )
            })}
          </ol>
        </div>

        <p className="mt-4 rounded-2xl bg-surface p-3.5 text-[12.5px] leading-relaxed text-muted-foreground">
          <span className="font-semibold text-foreground">How the hashes are made.</span> SHA-256, computed locally
          in your browser. Each block hashes the previous block&apos;s hash plus its own fields as JSON, so changing
          any field changes that block&apos;s hash.
        </p>
      </LedgerGate>
    </section>
  )
}
