'use client'

import { useEffect, useState, useRef, type KeyboardEvent } from 'react'
import { cn } from "@/lib/utils"
import { SEED_TRANSACTIONS, formatDate, SORT_OPTIONS, TYPE_OPTIONS, type Filters } from '@/lib/data'
import { XIcon } from './icons'

type FilterSheetProps = {
  transactions: typeof SEED_TRANSACTIONS
  open: boolean
  filters: Filters
  resultCount: number
  onChange: (patch: Partial<Filters>) => void
  onReset: () => void
  onClose: () => void
}

const activity = new Set(SEED_TRANSACTIONS.map(tx => tx.date.slice(0, 10)))
const months = [...new Set([...activity].map(day => day.slice(0, 7)))].sort()
const monthTitle = new Intl.DateTimeFormat('en-IN', { month: 'short', year: 'numeric' })

function DateFilter({ transactions, filters: { from, to }, onChange }: Pick<FilterSheetProps, 'transactions' | 'filters' | 'onChange'>) {
  const activity = new Set(transactions.map(tx => tx.date.slice(0, 10)))
  const [range, setRange] = useState(from !== to)
  const [month, setMonth] = useState((from || to).slice(0, 7) || months[months.length - 1])
  const first = new Date(month + '-01T12:00:00')
  const days = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate()
  const choice = 'rounded-lg px-2 py-2 text-sm font-medium aria-pressed:bg-brand aria-pressed:text-brand-foreground'
  const clear = () => onChange({ from: '', to: '' })

  function select(day: string) {
    if (!range) onChange({ from: day, to: day })
    else if (!from || to) onChange({ from: day, to: '' })
    else onChange(day < from ? { from: day, to: from } : { to: day })
  }

  return (
    <fieldset className="rounded-2xl bg-surface p-3">
      <div className="flex items-center justify-between gap-1">
        <div className="flex rounded-xl bg-fill p-1">
          {['Single day', 'Date range'].map((label, index) => (
            <button key={label} className={choice} aria-pressed={range === Boolean(index)}
              onClick={() => {
                if (range !== Boolean(index)) {
                  clear()
                  setRange(Boolean(index))
                }
              }}>{label}</button>
          ))}
        </div>
        <button className="text-sm font-medium text-brand-ink" onClick={clear}>Clear</button>
      </div>
      <div className="my-2 grid grid-cols-2 gap-1 sm:grid-cols-4">
        {months.map(m => (
          <button key={m} className={choice} aria-pressed={m === month} onClick={() => setMonth(m)}>
            {monthTitle.format(new Date(m + '-01T12:00:00'))}
          </button>
        ))}
      </div>
      <div className="grid grid-cols-7 text-center text-sm">
        {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map(d =>
          <span key={d} className="pb-1 text-xs text-muted-foreground">{d}</span>
        )}
        {Array.from({ length: days }, (_, i) => {
          const day = month + '-' + String(i + 1).padStart(2, '0')
          const selected = day === from || day === to
          return (
            <button key={day} style={i === 0 ? { gridColumnStart: first.getDay() + 1 } : undefined}
              aria-label={formatDate(day + 'T12:00:00')}
              aria-pressed={selected}
              className={cn('relative h-10 rounded-lg hover:bg-fill-strong focus-visible:outline-brand',
                !activity.has(day) && 'text-muted-foreground',
                from && day > from && day < to && 'bg-brand-soft text-brand-ink',
                selected && 'bg-brand text-brand-foreground hover:bg-brand')}
              onClick={() => select(day)}>
              {i + 1}
              {activity.has(day) && <span className="absolute bottom-1 left-1/2 size-1 -translate-x-1/2 rounded-full bg-current" />}
            </button>
          )
        })}
      </div>
      <p aria-live="polite" className="mt-2 text-center text-xs text-muted-foreground">
        {!from ? (range ? 'Choose a start date' : 'Dots show days with transactions') :
          formatDate(from + 'T12:00:00') + (range ? to ? ' – ' + formatDate(to + 'T12:00:00') : ' · Choose an end date' : '')}
      </p>
    </fieldset>
  )
}

function parseAmount(raw: string): number | null {
  const trimmed = raw.trim()
  if (!trimmed) return null
  const value = Number(trimmed)
  return Number.isFinite(value) && value >= 0 ? value : null
}

export function FilterSheet({ transactions, open, filters, resultCount, onChange, onReset, onClose }: FilterSheetProps) {
  const sheetRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    sheetRef.current?.focus()

    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        onClose()
      }
    }
    document.addEventListener('keydown', onKeyDown)

    return () => {
      document.body.style.overflow = previousOverflow
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [open, onClose])

  if (!open) return null

  function trapFocus(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key !== 'Tab' || !sheetRef.current) return
    const focusable = Array.from(
      sheetRef.current.querySelectorAll<HTMLElement>('button:not([disabled]), input:not([disabled]), a[href]'),
    )
    if (focusable.length === 0) return
    const first = focusable[0]
    const last = focusable[focusable.length - 1]
    const active = document.activeElement

    if (event.shiftKey && (active === first || active === sheetRef.current)) {
      event.preventDefault()
      last.focus()
    } else if (!event.shiftKey && active === last) {
      event.preventDefault()
      first.focus()
    }
  }

  const fieldClass =
    'h-11 w-full min-w-0 rounded-xl bg-fill px-3 text-[16px] tabular-nums text-foreground placeholder:text-faint focus:outline-2 focus:outline-brand'

  return (
    <>
      <div
        aria-hidden="true"
        onClick={onClose}
        className="fixed inset-0 z-50 bg-scrim backdrop-blur-[2px] duration-150 animate-in fade-in"
      />

      <div
        ref={sheetRef}
        id="filter-sheet"
        role="dialog"
        aria-modal="true"
        aria-labelledby="filter-title"
        tabIndex={-1}
        onKeyDown={trapFocus}
        className="fixed inset-x-0 bottom-0 lg:inset-y-0 lg:my-auto lg:h-fit lg:rounded-3xl z-50 mx-auto flex max-h-[88dvh] w-full max-w-[560px] flex-col rounded-t-3xl bg-background shadow-[0_-12px_40px_rgba(0,0,0,0.18)] outline-none duration-200 animate-in fade-in slide-in-from-bottom"
      >
        <div className="flex justify-center pt-2">
          <span aria-hidden="true" className="h-1 w-9 rounded-full bg-fill-strong" />
        </div>

        <div className="flex items-center justify-between px-4 pb-2 pt-1.5">
          <h2 id="filter-title" className="text-[20px] font-bold tracking-[-0.02em]">
            Filters
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close filters"
            className="grid size-8 place-items-center rounded-full bg-fill text-muted-foreground transition-colors hover:text-foreground active:bg-fill-strong"
          >
            <XIcon className="size-4" />
          </button>
        </div>

        <div className="flex-1 space-y-5 overflow-y-auto px-4 pb-4 pt-1">
          <DateFilter transactions={transactions} filters={filters} onChange={onChange} />
          <fieldset>
            <legend className="mb-1.5 text-[13px] text-muted-foreground">Type</legend>
            <div className="grid grid-cols-3 gap-0.5 rounded-[10px] bg-fill p-0.5">
              {TYPE_OPTIONS.map((option) => (
                <label key={option.value} className="cursor-pointer">
                  <input
                    type="radio"
                    name="filter-type"
                    value={option.value}
                    checked={filters.type === option.value}
                    onChange={() => onChange({ type: option.value })}
                    className="peer sr-only"
                  />
                  <span className="flex h-8 items-center justify-center rounded-[8px] text-[13.5px] font-medium text-muted-foreground transition-colors peer-checked:bg-surface peer-checked:font-semibold peer-checked:text-foreground peer-checked:shadow-sm peer-focus-visible:outline-2 peer-focus-visible:outline-brand">
                    {option.label}
                  </span>
                </label>
              ))}
            </div>
          </fieldset>

          <fieldset>
            <legend className="mb-1.5 text-[13px] text-muted-foreground">Amount (₹)</legend>
            <div className="grid grid-cols-2 gap-2.5">
              <label className="block min-w-0">
                <span className="mb-1 block text-[12px] text-muted-foreground">Minimum</span>
                <input
                  type="number"
                  inputMode="numeric"
                  min={0}
                  step={1}
                  placeholder="0"
                  value={filters.min === null ? '' : String(filters.min)}
                  onChange={(event) => onChange({ min: parseAmount(event.target.value) })}
                  className={fieldClass}
                />
              </label>
              <label className="block min-w-0">
                <span className="mb-1 block text-[12px] text-muted-foreground">Maximum</span>
                <input
                  type="number"
                  inputMode="numeric"
                  min={0}
                  step={1}
                  placeholder="Any"
                  value={filters.max === null ? '' : String(filters.max)}
                  onChange={(event) => onChange({ max: parseAmount(event.target.value) })}
                  className={fieldClass}
                />
              </label>
            </div>
          </fieldset>

          <fieldset>
            <legend className="mb-1.5 text-[13px] text-muted-foreground">Sort by</legend>
            <div className="flex flex-wrap gap-2">
              {SORT_OPTIONS.map((option) => (
                <label key={option.value} className="cursor-pointer">
                  <input
                    type="radio"
                    name="filter-sort"
                    value={option.value}
                    checked={filters.sort === option.value}
                    onChange={() => onChange({ sort: option.value })}
                    className="peer sr-only"
                  />
                  <span className="inline-flex h-8 items-center rounded-full bg-fill px-3 text-[13px] font-medium text-muted-foreground transition-colors peer-checked:bg-brand peer-checked:text-brand-foreground peer-focus-visible:outline-2 peer-focus-visible:outline-brand">
                    {option.label}
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
        </div>

        <div className="flex gap-2.5 border-t border-hairline bg-background px-4 pb-[max(env(safe-area-inset-bottom),1rem)] pt-3">
          <button
            type="button"
            onClick={onReset}
            className="inline-flex h-11 flex-1 items-center justify-center rounded-xl bg-fill text-[15px] font-semibold text-foreground transition-colors hover:bg-fill-strong active:bg-fill-strong"
          >
            Reset
          </button>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-11 flex-[1.6] items-center justify-center rounded-xl bg-brand text-[15px] font-semibold text-brand-foreground transition-colors hover:bg-brand-strong active:bg-brand-strong"
          >
            Show {resultCount} {resultCount === 1 ? 'result' : 'results'}
          </button>
        </div>
      </div>
    </>
  )
}
