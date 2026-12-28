import { formatDateTime, formatMoney, type Transaction } from '@/lib/data'
import { recordPayload, type ChainBlock } from '@/lib/ledger'
import { cn } from '@/lib/utils'

function DetailItem({
  label,
  children,
  wide,
  mono,
}: {
  label: string
  children: React.ReactNode
  wide?: boolean
  mono?: boolean
}) {
  return (
    <div className={cn('min-w-0', wide && 'col-span-2')}>
      <dt className="text-[10.5px] font-medium uppercase tracking-[0.08em] text-faint">{label}</dt>
      <dd
        className={cn(
          'mt-0.5 text-[13.5px] leading-relaxed',
          mono ? 'break-all font-mono text-[11.5px] text-muted-foreground' : 'break-words',
        )}
      >
        {children}
      </dd>
    </div>
  )
}

type TransactionDetailsProps = {
  tx: Transaction
  slot: number
  record: ChainBlock
}

export function TransactionDetails({ tx, slot, record }: TransactionDetailsProps) {
  return (
    <div>
      <h4 className="text-[11px] font-semibold uppercase tracking-[0.1em] text-faint">Details</h4>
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

      <h4 className="mt-4 text-[11px] font-semibold uppercase tracking-[0.1em] text-faint">
        Ledger record · slot {slot}
      </h4>
      <dl className="mt-2 grid grid-cols-1 gap-y-2.5">
        <DetailItem label="Stored block hash" mono>
          {record.hash}
          {tx.tampered ? (
            <span className="mt-1 block font-sans text-[12px] font-semibold text-danger">
              Does not match the fields above — verify the ledger.
            </span>
          ) : null}
        </DetailItem>
        <DetailItem label="Previous hash used as input" mono>
          {record.prevHash}
        </DetailItem>
        <DetailItem label="Hash input (previous hash + this JSON)" mono>
          {recordPayload(tx)}
        </DetailItem>
      </dl>

      {tx.tampered ? (
        <p className="mt-2.5 rounded-xl bg-danger-soft px-3 py-2 text-[12.5px] leading-relaxed text-danger">
          <span className="font-semibold">Edited record.</span> This row was changed from{' '}
          {formatMoney(tx.tampered.oldAmount)} to {formatMoney(tx.amount)}. The stored hash above still belongs to
          the original record.
        </p>
      ) : null}
    </div>
  )
}
