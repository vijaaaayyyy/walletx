import { formatDate, formatMoney, formatSignedAmount, type Transaction } from '@/lib/data'
import type { ChainBlock } from '@/lib/ledger'
import { cn } from '@/lib/utils'
import { GroverPanel } from './grover-panel'
import { Highlight } from './highlight'
import { BarsIcon, ChevronDownIcon, categoryIcon } from './icons'
import { TransactionDetails } from './transaction-details'

type TransactionRowProps = {
  tx: Transaction
  slot: number
  totalTxs: number
  record: ChainBlock
  terms: string[]
  expanded: boolean
  groverOpen: boolean
  onToggle: (id: string) => void
  onToggleGrover: (id: string) => void
}

export function TransactionRow({
  tx,
  slot,
  totalTxs,
  record,
  terms,
  expanded,
  groverOpen,
  onToggle,
  onToggleGrover,
}: TransactionRowProps) {
  return (
    <article className={cn(tx.tampered && 'bg-danger-soft/50')}>
      <button
        type="button"
        onClick={() => onToggle(tx.id)}
        aria-expanded={expanded}
        className="flex w-full items-start gap-3 px-3.5 py-3 text-left transition-colors active:bg-fill"
      >
        <span
          className={cn(
            'mt-0.5 grid size-10 shrink-0 place-items-center rounded-xl',
            tx.type === 'credit' ? 'bg-brand-soft text-brand-ink' : 'bg-fill text-muted-foreground',
          )}
        >
          {categoryIcon(tx.category, 'size-5')}
        </span>

        <span className="min-w-0 flex-1">
          <span className="flex items-baseline justify-between gap-3">
            <span className="truncate text-[16px] font-semibold tracking-[-0.01em]">
              <Highlight text={tx.merchant} terms={terms} />
            </span>
            <span
              className={cn(
                'shrink-0 text-[16px] font-semibold tabular-nums',
                tx.type === 'credit' ? 'text-brand' : 'text-foreground',
              )}
            >
              <Highlight text={formatSignedAmount(tx)} terms={terms} />
            </span>
          </span>

          <span className="mt-0.5 block truncate text-[13.5px] text-muted-foreground">
            <Highlight text={tx.note} terms={terms} />
          </span>

          <span className="mt-1 flex items-center gap-1.5 text-[12px] text-faint">
            <span className="truncate">
              {formatDate(tx.date)} · <Highlight text={tx.method} terms={terms} />
            </span>
            {tx.tampered ? (
              <span className="ml-auto shrink-0 rounded-md bg-danger px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-on-dark">
                Edited
              </span>
            ) : null}
            <ChevronDownIcon
              className={cn(
                'size-4 shrink-0 transition-transform duration-200',
                expanded && 'rotate-180',
                !tx.tampered && 'ml-auto',
              )}
            />
          </span>

          {tx.tampered ? (
            <span className="mt-1 block text-[12px] font-medium text-danger">
              Was {formatMoney(tx.tampered.oldAmount)} before the edit
            </span>
          ) : null}
        </span>
      </button>

      <div id={`tx-panel-${tx.id}`} hidden={!expanded} className="border-t border-hairline px-3.5 pb-4 pt-3">
        {expanded ? (
          <>
            <TransactionDetails tx={tx} slot={slot} record={record} />

            <button
              type="button"
              onClick={() => onToggleGrover(tx.id)}
              aria-expanded={groverOpen}
              aria-controls={`tx-grover-${tx.id}`}
              className="mt-3.5 inline-flex h-9 items-center gap-2 rounded-xl bg-brand-soft px-3.5 text-[13.5px] font-semibold text-brand-ink transition-opacity active:opacity-70"
            >
              <BarsIcon className="size-4" />
              {groverOpen ? 'Hide Grover demo' : 'Find with Grover (simulated)'}
            </button>

            <div id={`tx-grover-${tx.id}`} hidden={!groverOpen} className="mt-3">
              {groverOpen ? <GroverPanel tx={tx} slot={slot} totalTxs={totalTxs} /> : null}
            </div>
          </>
        ) : null}
      </div>
    </article>
  )
}
