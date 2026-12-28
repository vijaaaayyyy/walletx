import { Nfc, WalletCards } from 'lucide-react'
import { formatMoney, formatSignedMoney, type CardSelection } from '@/lib/data'
import { ChipIcon, EyeIcon, EyeOffIcon } from './icons'

const cards = [
  { id: 'all', label: 'All accounts', expiry: '' },
  { id: '8026', label: 'Debit', expiry: '08/30' },
  { id: '4417', label: 'Credit', expiry: '11/31' },
] as const

type WalletCardProps = {
  selected: CardSelection
  onSelect: (card: CardSelection) => void
  moneyIn: number
  moneyOut: number
  matchCount: number
  totalCount: number
  masked: boolean
  onToggleMasked: () => void
}

export function WalletCard({
  selected, onSelect, moneyIn, moneyOut, matchCount, totalCount, masked, onToggleMasked,
}: WalletCardProps) {
  const index = cards.findIndex(card => card.id === selected)
  const current = cards[index]
  const next = cards[(index + 1) % cards.length]
  const back = cards[(index + 2) % cards.length]
  const net = moneyIn - moneyOut

  return (
    <div className="mb-5 mt-4">
      <div className="wallet-stack relative pt-5">
        <div aria-hidden="true" data-card={back.id} className="wallet-back absolute inset-x-10 top-0 h-24 rounded-3xl" />
        <div aria-hidden="true" data-card={next.id} className="wallet-middle absolute inset-x-5 top-2.5 h-24 rounded-3xl" />
        <section
          key={selected}
          aria-label="Wallet summary"
          data-card={selected}
          className="wallet-front relative isolate flex min-h-[192px] flex-col justify-between overflow-hidden rounded-3xl p-5 text-white shadow-lg"
        >
          <svg aria-hidden="true" viewBox="0 0 340 210" preserveAspectRatio="none" className="pointer-events-none absolute inset-0 -z-10 size-full">
            {Array.from({ length: 29 }, (_, i) => (
              <path key={i} d={`M -5 ${165 + i * 4} C 170 ${270 + i * 2}, 210 ${45 - i * 5}, 360 ${75 + i * 4}`}
                stroke="white" strokeOpacity=".16" strokeWidth=".8" fill="none" />
            ))}
          </svg>
          <button type="button" aria-label={`Switch to ${next.label}`} onClick={() => onSelect(next.id)}
            className="absolute inset-0 z-10 cursor-pointer rounded-3xl focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-white" />
          <div className="flex items-center justify-between">
            <span className="text-lg font-bold tracking-tight">WalletX</span>
            <span className="ml-auto text-xs font-semibold uppercase tracking-widest">{current.label}</span>
            {selected === 'all' ? (
              <button type="button" onClick={onToggleMasked} aria-pressed={masked}
                aria-label={masked ? 'Show amounts' : 'Hide amounts'}
                className="relative z-20 ml-2 grid size-9 place-items-center rounded-full bg-white/15">
                {masked ? <EyeOffIcon className="size-5" /> : <EyeIcon className="size-5" />}
              </button>
            ) : <Nfc aria-hidden="true" className="ml-2 size-6" />}
          </div>
          {selected === 'all' ? (
            <>
              <div>
                <p className="text-xs uppercase tracking-widest text-white/80">Net flow</p>
                <p className="text-3xl font-semibold tabular-nums">{masked ? '••••••' : formatSignedMoney(net)}</p>
              </div>
              <div className="flex justify-between text-sm">
                <span>Out {masked ? '••••' : formatMoney(moneyOut)}</span>
                <span>In {masked ? '••••' : formatMoney(moneyIn)}</span>
              </div>
            </>
          ) : (
            <>
              <ChipIcon className="h-8 w-10 text-amber-200" />
              <p className="flex justify-between font-mono text-xl tracking-wider" aria-label={`Card ending ${selected}`}>
                <span>••••</span><span>••••</span><span>••••</span><span>{selected}</span>
              </p>
              <div className="flex items-end justify-between text-xs font-medium uppercase tracking-widest">
                <span>Vijay Peddinti</span>
                <span><span className="mr-2 text-[9px]">Valid thru</span>{current.expiry}</span>
              </div>
            </>
          )}
        </section>
      </div>
      <div role="group" aria-label="Select account" className="mt-4 grid grid-cols-3 gap-1 rounded-2xl bg-fill p-1">
        {cards.map(card => (
          <button key={card.id} type="button" aria-pressed={selected === card.id} onClick={() => onSelect(card.id)}
            className="flex min-h-14 flex-col items-center justify-center gap-0.5 rounded-xl text-xs font-medium text-muted-foreground hover:bg-surface/60 aria-pressed:bg-surface aria-pressed:text-brand-ink aria-pressed:shadow-sm">
            {card.id === 'all' && <WalletCards size={16} aria-hidden="true" />}
            {card.label}
            {card.id !== 'all' && <span className="font-mono">•• {card.id}</span>}
          </button>
        ))}
      </div>
      <div className="mt-2 flex items-center justify-between text-xs text-muted-foreground" aria-live="polite">
        <span>{matchCount} of {totalCount} transactions</span>
        {selected !== 'all' && (
          <button type="button" onClick={onToggleMasked} aria-pressed={masked} aria-label={masked ? 'Show amounts' : 'Hide amounts'}
            className="inline-flex min-h-10 items-center gap-1 font-semibold text-foreground">
            Net {masked ? '••••' : formatSignedMoney(net)}
            {masked ? <EyeOffIcon className="size-4" /> : <EyeIcon className="size-4" />}
          </button>
        )}
      </div>
    </div>
  )
}
