'use client'

import { useEffect, useMemo, useState } from 'react'
import { formatMoney, type Transaction } from '@/lib/data'
import { GROVER_QUBITS, GROVER_SLOTS, groverSimulate } from '@/lib/grover'
import { cn } from '@/lib/utils'
import { BarsIcon } from './icons'

const BAR_AREA = 88

type GroverPanelProps = {
  tx: Transaction
  slot: number
  totalTxs: number
}

export function GroverPanel({ tx, slot, totalTxs }: GroverPanelProps) {
  const sim = useMemo(() => groverSimulate(slot), [slot])
  const [grown, setGrown] = useState(false)

  useEffect(() => {
    const frame = requestAnimationFrame(() => setGrown(true))
    return () => cancelAnimationFrame(frame)
  }, [])

  const paddingSlots = GROVER_SLOTS - totalTxs
  const finalPct = (sim.success * 100).toFixed(1)
  const failPct = (100 - sim.success * 100).toFixed(1)

  const comparison: [string, string][] = [
    ['Classical search (16 unsorted slots)', 'about 8 checks on average'],
    ['Grover (this simulation)', `${sim.iterations} iterations`],
    ['Success probability', `${finalPct}%`],
  ]

  return (
    <div className="rounded-2xl bg-background p-3">
      <p className="flex items-center gap-2 text-[14px] font-semibold tracking-[-0.01em]">
        <BarsIcon className="size-4 text-brand" />
        Grover search — simulated
      </p>
      <p className="mt-1 font-mono text-[11px] leading-relaxed text-muted-foreground">
        {GROVER_QUBITS} qubits · {GROVER_SLOTS} slots ({totalTxs} transactions + {paddingSlots} empty padding
        slots) · target = slot {slot} ({tx.id}) · {sim.iterations} iterations
      </p>

      <div className="mt-3 grid gap-2">
        {sim.steps.map((step) => {
          const pct = (step.probs[slot] * 100).toFixed(1)
          return (
            <figure key={step.iteration} className="rounded-xl border border-hairline bg-surface p-2.5">
              <figcaption className="mb-1.5 flex items-baseline justify-between gap-2 text-[11.5px] text-muted-foreground">
                <span>
                  Iteration {step.iteration} of {sim.iterations}
                </span>
                <b className="font-mono text-[11px] font-semibold text-foreground">p(target) {pct}%</b>
              </figcaption>

              <div
                role="img"
                aria-label={`Bar chart of 16 slot probabilities after iteration ${step.iteration}. Target slot ${slot} has probability ${pct} percent.`}
                className="flex h-[104px] gap-[2px]"
              >
                {step.probs.map((probability, index) => {
                  const isTarget = index === slot
                  const isPadding = index >= totalTxs
                  const height = Math.max(2, Math.round(probability * BAR_AREA))
                  return (
                    <div key={index} className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-[2px]">
                      <span
                        className={cn(
                          'h-[12px] text-[9px] font-semibold leading-[12px] text-brand-ink',
                          isTarget ? 'visible' : 'invisible',
                        )}
                      >
                        {(probability * 100).toFixed(0)}%
                      </span>
                      <div
                        style={{ height: grown ? `${height}px` : '2px' }}
                        className={cn(
                          'w-full rounded-t-[3px] transition-[height] duration-500 ease-out',
                          isTarget ? 'bg-brand' : isPadding ? 'bg-hairline' : 'bg-fill-strong',
                        )}
                      />
                    </div>
                  )
                })}
              </div>

              <div className="mt-1 grid gap-[2px]" style={{ gridTemplateColumns: `repeat(${GROVER_SLOTS}, minmax(0, 1fr))` }}>
                {sim.steps[0].probs.map((_, index) => (
                  <span
                    key={index}
                    aria-hidden="true"
                    className={cn(
                      'text-center font-mono text-[9px] leading-[15px]',
                      index === slot ? 'font-bold text-brand-ink' : 'text-faint',
                    )}
                  >
                    {index}
                  </span>
                ))}
              </div>
            </figure>
          )
        })}
      </div>

      <div className="mt-2.5 rounded-xl border border-hairline bg-surface p-3">
        <p className="text-[10.5px] font-semibold uppercase tracking-[0.1em] text-faint">
          Result after {sim.iterations} iterations
        </p>
        <p className="mt-1 text-[15px] font-semibold tracking-[-0.01em]">
          Slot {slot} → {tx.id} · {tx.merchant} · {formatMoney(tx.amount)}
        </p>
        <p className="mt-1 text-[12.5px] leading-relaxed text-muted-foreground">
          The target holds {finalPct}% of the probability. A real run measures the register and repeats if it
          lands somewhere else; there is a {failPct}% chance of that here.
        </p>
      </div>

      <ul className="mt-2 divide-y divide-hairline overflow-hidden rounded-xl border border-hairline bg-surface">
        {comparison.map(([label, value]) => (
          <li key={label} className="flex items-baseline justify-between gap-3 px-3 py-2 text-[13px] text-muted-foreground">
            <span>{label}</span>
            <b className="shrink-0 text-right font-semibold tabular-nums text-foreground">{value}</b>
          </li>
        ))}
      </ul>

      <p className="mt-2.5 text-[12px] leading-relaxed text-faint">
        <b className="font-semibold text-muted-foreground">Simulated on a classical computer.</b> A real speedup
        only matters for huge unsorted data. For 12 items a normal search is faster.
      </p>
    </div>
  )
}
