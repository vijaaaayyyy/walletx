import { useEffect, useState } from 'react'
import { formatMoney, formatSignedMoney } from '@/lib/data'
import { ChipIcon, EyeIcon, EyeOffIcon } from './icons'

type WalletCardProps = {
  moneyIn: number
  moneyOut: number
  matchCount: number
  totalCount: number
  masked: boolean
  onToggleMasked: () => void
}

export function WalletCard({ moneyIn, moneyOut, matchCount, totalCount, masked, onToggleMasked }: WalletCardProps) {
  const [spread, setSpread] = useState(false)

  useEffect(() => {
    if (!spread) return
    const timer = window.setTimeout(() => setSpread(false), 1100)
    return () => window.clearTimeout(timer)
  }, [spread])

  const net = moneyIn - moneyOut
  const netText = masked ? '••••••' : formatSignedMoney(net)
  const caption =
    matchCount === totalCount
      ? `All ${totalCount} sample transactions`
      : `${matchCount} of ${totalCount} transactions match`

  return (
    <div className="wallet-stack relative mb-6 mt-5 pt-5" data-spread={spread}>
      <div aria-hidden="true" className="wallet-back absolute inset-x-10 top-0 h-24 rounded-3xl bg-card-coral" />
      <div aria-hidden="true" className="wallet-middle absolute inset-x-5 top-[10px] h-24 rounded-3xl bg-card-teal" />

      <section
        aria-label="Wallet summary"
        className="wallet-front relative overflow-hidden rounded-3xl bg-card-dark p-5 text-on-dark shadow-[0_18px_30px_-18px_rgba(0,0,0,0.55),0_2px_6px_rgba(0,0,0,0.16)]"
      >
        <button
          type="button"
          aria-label="Fan out wallet cards"
          onClick={() => setSpread(true)}
          className="wallet-trigger absolute inset-0 z-10 rounded-3xl focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-white motion-reduce:hidden"
        />
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-2.5">
            <ChipIcon className="h-[26px] w-[34px] text-on-dark/80" />
            <span className="text-[13px] font-semibold tracking-wide text-on-dark/80">Mock Wallet</span>
          </div>
          <button
            type="button"
            onClick={onToggleMasked}
            aria-pressed={masked}
            aria-label={masked ? 'Show amounts' : 'Hide amounts'}
            className="relative z-20 grid size-9 place-items-center rounded-full bg-on-dark/12 text-on-dark transition-colors hover:bg-on-dark/20 active:bg-on-dark/25"
          >
            {masked ? <EyeOffIcon className="size-[18px]" /> : <EyeIcon className="size-[18px]" />}
          </button>
        </div>

        <div className="mt-6">
          <p className="text-[11.5px] font-medium uppercase tracking-[0.16em] text-on-dark/70">Net flow</p>
          <p className="mt-1 text-[34px] font-semibold leading-none tracking-[-0.01em] tabular-nums">{netText}</p>
          <p className="mt-2 text-[13px] text-on-dark/75">{caption}</p>
        </div>

        <div className="mt-5 flex items-end gap-8 border-t border-on-dark/12 pt-3.5">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-on-dark/70">Money out</p>
            <p className="mt-0.5 text-[15px] font-semibold tabular-nums">
              {masked ? '••••' : formatMoney(moneyOut)}
            </p>
          </div>
          <div>
            <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-on-dark/70">Money in</p>
            <p className="mt-0.5 text-[15px] font-semibold tabular-nums">
              {masked ? '••••' : formatMoney(moneyIn)}
            </p>
          </div>
        </div>
      </section>
    </div>
  )
}
