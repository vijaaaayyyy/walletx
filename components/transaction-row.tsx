import { LedgerGate } from './ledger-lock'
import { useState } from 'react'
import { Tabs } from '@base-ui/react/tabs'
import { formatMoney, formatSignedAmount, type Transaction } from '@/lib/data'
import type { ChainBlock } from '@/lib/ledger'
import { cn } from '@/lib/utils'
import { GroverPanel } from './grover-panel'
import { Highlight } from './highlight'
import { ChevronDownIcon, categoryIcon } from './icons'
import { TransactionDetails, TransactionLedger } from './transaction-details'

const monthLabel = new Intl.DateTimeFormat('en-IN', { month: 'short' })
const monthName = new Intl.DateTimeFormat('en-IN', { month: 'long' })

function TransactionDate({ iso, terms }: { iso: string; terms: string[] }) {
  const date = new Date(iso)
  const day = iso.slice(0, 10)
  const month = monthLabel.format(date)
  const label = `${day.slice(8)} ${month} ${day.slice(0, 4)}`
  const matches = terms.flatMap(term => {
    if (/^(?:\d{4})?-\d{2}-\d{2}$/.test(term) && day.endsWith(term)) {
      return [term.startsWith('-') ? label.slice(0, -5) : label]
    }
    if (term === day.slice(0, 7)) return [label.slice(3)]
    if (term === day.slice(0, 4)) return [term]
    const name = monthName.format(date).toLowerCase()
    return term === name || term === name.slice(0, 3) ? [month] : []
  })
  return <Highlight text={label} terms={matches} />
}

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
  const amountTerms = terms.map(term =>
    term.replace(/^₹/, '') === String(tx.amount) ? formatMoney(tx.amount) : term,
  )
  const metadata = [tx.category, tx.type, tx.id, tx.ref].filter(value =>
    terms.some(term => value.toLowerCase().includes(term)),
  )

  return (
    <article className={cn(tx.tampered && 'bg-danger-soft/50')}>
      <button
        type="button"
        onClick={() => onToggle(tx.id)}
        aria-expanded={expanded}
        className="flex w-full items-start gap-3 px-3.5 py-3 text-left transition-colors active:bg-fill lg:hover:bg-brand-soft lg:items-center lg:px-5 lg:py-4"
      >
        <span
          className={cn(
            'mt-0.5 grid size-10 shrink-0 place-items-center rounded-xl',
            tx.type === 'credit' ? 'bg-brand-soft text-brand-ink' : 'bg-fill text-muted-foreground',
          )}
        >
          {categoryIcon(tx.category, 'size-5')}
        </span>

        <span className="min-w-0 flex-1 lg:grid lg:grid-cols-[minmax(0,1fr)_134px_94px] lg:items-center lg:gap-x-3">
          <span className="flex items-baseline justify-between gap-3 lg:contents">
            <span className="truncate text-[16px] font-semibold tracking-[-0.01em]">
              <Highlight text={tx.merchant} terms={terms} />
            </span>
            <span
              className={cn(
                'lg:col-start-3 lg:row-span-2 lg:row-start-1 lg:text-right shrink-0 text-[16px] font-semibold tabular-nums',
                tx.type === 'credit' ? 'text-brand' : 'text-foreground',
              )}
            >
              <Highlight text={formatSignedAmount(tx)} terms={amountTerms} />
            </span>
          </span>

          <span className="lg:col-start-1 lg:row-start-2 mt-0.5 block truncate text-[13.5px] text-muted-foreground">
            <Highlight text={tx.note} terms={terms} />
          </span>

          <span className="lg:col-start-2 lg:row-start-1 lg:row-span-2 lg:mt-0 lg:text-muted-foreground mt-1 flex items-center gap-1.5 text-[12px] text-faint">
            <span className="truncate">
              <TransactionDate iso={tx.date} terms={terms} /><span className="lg:hidden"> · </span>
              <span className="lg:block lg:truncate"><Highlight text={tx.method} terms={terms} /></span>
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

          {metadata.length > 0 && (
            <span className="mt-1 block text-xs text-muted-foreground break-all lg:col-span-3">
              <Highlight text={metadata.join(' · ')} terms={terms} />
            </span>
          )}

          {tx.tampered ? (
            <span className="mt-1 block text-[12px] font-medium text-danger">
              Was {formatMoney(tx.tampered.oldAmount)} before the edit
            </span>
          ) : null}
        </span>
      </button>

      <div id={`tx-panel-${tx.id}`} hidden={!expanded} className="border-t border-hairline px-3.5 pb-4 pt-3">
        {expanded ? (
          <TransactionTabs
            tx={tx}
            slot={slot}
            totalTxs={totalTxs}
            record={record}
            groverOpen={groverOpen}
            onToggleGrover={onToggleGrover}
          />
        ) : null}
      </div>
    </article>
  )
}

function TransactionTabs({
  tx,
  slot,
  totalTxs,
  record,
  groverOpen,
  onToggleGrover,
}: Pick<TransactionRowProps, 'tx' | 'slot' | 'totalTxs' | 'record' | 'groverOpen' | 'onToggleGrover'>) {
  const [section, setSection] = useState<'Details' | 'Ledger'>('Details')

  return (
    <Tabs.Root
      value={groverOpen ? 'Grover' : section}
      onValueChange={(value) => {
        if (value === 'Ledger' || value === 'Details') setSection(value)
        if ((value === 'Grover') !== groverOpen) onToggleGrover(tx.id)
      }}
    >
      <Tabs.List
        aria-label={`Transaction ${tx.id}`}
        className="mb-3 grid grid-cols-3 rounded-xl bg-fill p-1"
      >
        {['Details', 'Ledger', 'Grover'].map((tab) => (
          <Tabs.Tab
            key={tab}
            value={tab}
            className="min-h-10 rounded-lg text-sm font-medium text-muted-foreground focus-visible:outline-2 focus-visible:outline-brand data-active:bg-surface data-active:text-brand-ink data-active:shadow-sm"
          >
            {tab}
          </Tabs.Tab>
        ))}
      </Tabs.List>
      <Tabs.Panel value="Details">
        <TransactionDetails tx={tx} />
      </Tabs.Panel>
      <Tabs.Panel value="Ledger">
        <LedgerGate>
          <TransactionLedger tx={tx} slot={slot} record={record} />
        </LedgerGate>
      </Tabs.Panel>
      <Tabs.Panel value="Grover">
        {groverOpen && <GroverPanel tx={tx} slot={slot} totalTxs={totalTxs} />}
      </Tabs.Panel>
    </Tabs.Root>
  )
}
