'use client'

import { useMemo, useState } from 'react'
import { formatMoney, type Transaction } from '@/lib/data'
import { GROVER_QUBITS, GROVER_SLOTS, groverSimulate } from '@/lib/grover'
import { cn } from '@/lib/utils'
import { BarsIcon } from './icons'


type GroverPanelProps = {
  tx: Transaction
  slot: number
  totalTxs: number
}

export function GroverPanel({ tx, slot, totalTxs }: GroverPanelProps) {
  const sim = useMemo(() => groverSimulate(slot), [slot])
  const [iteration, setIteration] = useState(sim.iterations)
  const probabilities = iteration === 0
    ? Array<number>(GROVER_SLOTS).fill(1 / GROVER_SLOTS)
    : sim.steps[iteration - 1].probs

  const paddingSlots = GROVER_SLOTS - totalTxs
  const finalPct = (sim.success * 100).toFixed(2)
  const failPct = (100 - sim.success * 100).toFixed(2)

  const comparison: [string, string][] = [
    [`Uniform scan of ${GROVER_SLOTS} slots`, `${(GROVER_SLOTS + 1) / 2} checks on average`],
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

      <figure className="mt-3 rounded-xl bg-surface p-3">
        <figcaption className="mb-2 text-xs font-semibold">Target probability by iteration</figcaption>
        {[1 / GROVER_SLOTS, ...sim.steps.map(step => step.probs[slot])].map((prob, i) => (
          <button
            key={i}
            type="button"
            aria-pressed={iteration === i}
            onClick={() => setIteration(i)}
            className="grid min-h-8 w-full grid-cols-[3rem_1fr_4rem] items-center gap-1 rounded-md px-1 text-xs tabular-nums hover:bg-fill aria-pressed:bg-brand-soft"
          >
            <span>{i ? `Step ${i}` : 'Start'}</span>
            <span className="h-2 overflow-hidden rounded-full bg-fill">
              <span className="block h-full rounded-full bg-brand transition-[width]" style={{ width: `${prob * 100}%` }} />
            </span>
            <span className="text-right">{(prob * 100).toFixed(2)}%</span>
          </button>
        ))}
        <p className="mt-3 text-xs text-muted-foreground">Step {iteration} · Slots 0–{GROVER_SLOTS - 1} in row order</p>
        <div className="mt-2 grid grid-cols-[repeat(16,minmax(0,1fr))] gap-1" aria-hidden="true">
          {probabilities.map((prob, i) => (
            <span key={i} title={`Slot ${i} · ${(prob * 100).toFixed(3)}%`}
              className={cn('h-3 rounded-sm', i === slot && 'outline-2 outline-foreground')}
              style={{ backgroundColor: `color-mix(in srgb, var(--brand) ${Math.sqrt(prob) * 100}%, var(--fill))` }} />
          ))}
        </div>
        <p className="mt-2 text-xs" aria-live="polite">
          Outlined slot {slot} · {(probabilities[slot] * 100).toFixed(2)}% probability
        </p>
      </figure>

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
            <b className="text-right font-semibold tabular-nums text-foreground">{value}</b>
          </li>
        ))}
      </ul>

      <p className="mt-2.5 text-[12px] leading-relaxed text-faint">
        <b className="font-semibold text-muted-foreground">Simulated on a classical computer.</b> The chart shows probability amplification for a selected record. The search box uses ordinary filtering.
      </p>
    </div>
  )
}
