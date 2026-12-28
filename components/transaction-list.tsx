import type { Transaction } from '@/lib/data'
import type { ChainBlock } from '@/lib/ledger'
import { TransactionRow } from './transaction-row'

type TransactionListProps = {
  query: string
  rows: Transaction[]
  terms: string[]
  chain: ChainBlock[]
  slotById: Map<string, number>
  totalTxs: number
  expandedIds: Set<string>
  groverIds: Set<string>
  onToggle: (id: string) => void
  onToggleGrover: (id: string) => void
}

export function TransactionList({
  rows,
  query,
  terms,
  chain,
  slotById,
  totalTxs,
  expandedIds,
  groverIds,
  onToggle,
  onToggleGrover,
}: TransactionListProps) {
  if (rows.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-hairline bg-surface px-4 py-10 text-center break-words">
        <p className="text-[15px] font-semibold">No transactions found{query && ` for “${query}”`}</p>
        <p className="mt-1 text-[13.5px] text-muted-foreground">
          Try Dec 9 or Nov 14, or reset the filters.
        </p>
      </div>
    )
  }

  return (
    <div className="overflow-hidden rounded-2xl bg-surface">
      {rows.map((tx) => {
        const slot = slotById.get(tx.id) ?? 0
        return (
          <div key={tx.id} className="border-t border-hairline first:border-t-0">
            <TransactionRow
              tx={tx}
              slot={slot}
              totalTxs={totalTxs}
              record={chain[slot]}
              terms={terms}
              expanded={expandedIds.has(tx.id)}
              groverOpen={groverIds.has(tx.id)}
              onToggle={onToggle}
              onToggleGrover={onToggleGrover}
            />
          </div>
        )
      })}
    </div>
  )
}
