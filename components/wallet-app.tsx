'use client'

import { useCallback, useMemo, useRef, useState } from 'react'
import {
  CATEGORIES,
  DEFAULT_FILTERS,
  SEARCH_SUGGESTIONS,
  SEED_TRANSACTIONS,
  filterTransactions,
  formatMoney,
  formatDate,
  transactionTerms,
  SORT_OPTIONS,
  type CardSelection,
  transactionsForCard,
  type Filters,
  type Transaction,
} from '@/lib/data'
import { buildChain, verifyLedger, type ChainBlock } from '@/lib/ledger'
import { cn } from '@/lib/utils'
import { AboutSection } from './about-section'
import { FilterSheet } from './filter-sheet'
import { InfoIcon, SearchIcon, SlidersIcon, WalletIcon, XCircleIcon } from './icons'
import { LedgerAccess } from './ledger-lock'
import { LedgerSection, type LedgerStatus } from './ledger-section'
import { TabBar } from './tab-bar'
import { TransactionList } from './transaction-list'
import { WalletCard } from './wallet-card'

const PAGE_SIZE = 10

const IDLE_STATUS: LedgerStatus = {
  kind: 'idle',
  title: 'Not verified yet.',
  lines: [
    'Press Verify ledger to check every visible sample record.',
  ],
}

export function WalletApp({ hiddenIds, vaultButton }: { hiddenIds: string[]; vaultButton: React.ReactNode }) {
  const seedTransactions = () => SEED_TRANSACTIONS.filter(tx => !hiddenIds.includes(tx.id)).map(tx => ({ ...tx }))
  const [txs, setTxs] = useState<Transaction[]>(seedTransactions)
  const [chain, setChain] = useState<ChainBlock[]>(() => buildChain(seedTransactions()))
  const [filters, setFilters] = useState<Filters>({ ...DEFAULT_FILTERS })
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set())
  const [groverIds, setGroverIds] = useState<Set<string>>(new Set())
  const [masked, setMasked] = useState(false)
  const [sheetOpen, setSheetOpen] = useState(false)
  const [status, setStatus] = useState<LedgerStatus>(IDLE_STATUS)
  const [brokenBlocks, setBrokenBlocks] = useState<Set<number>>(new Set())
  const [firstBroken, setFirstBroken] = useState(-1)

  const filterButtonRef = useRef<HTMLButtonElement>(null)
  const searchInputRef = useRef<HTMLInputElement>(null)

  const [pageIndex, setPageIndex] = useState(0)
  const [card, setCard] = useState<CardSelection>('all')
  const accountRows = useMemo(() => transactionsForCard(txs, card), [txs, card])
  const rows = useMemo(() => filterTransactions(accountRows, filters), [accountRows, filters])
  const pageCount = Math.ceil(rows.length / PAGE_SIZE)
  const page = Math.min(pageIndex, Math.max(0, pageCount - 1))
  const start = page * PAGE_SIZE
  const pageRows = rows.slice(start, start + PAGE_SIZE)
  const listTitle = useRef<HTMLHeadingElement>(null)

  function goToPage(next: number) {
    setPageIndex(next)
    listTitle.current?.focus({ preventScroll: true })
    listTitle.current?.scrollIntoView({ block: 'start' })
  }

  const terms = useMemo(() => transactionTerms(filters.query), [filters.query])
  const slotById = useMemo(() => new Map(txs.map((tx, index) => [tx.id, index])), [txs])
  const totals = useMemo(() => {
    let moneyIn = 0
    let moneyOut = 0
    for (const tx of rows) {
      if (tx.type === 'credit') moneyIn += tx.amount
      else moneyOut += tx.amount
    }
    return { moneyIn, moneyOut }
  }, [rows])

  const activeSheetFilters =
    (filters.type !== 'all' ? 1 : 0) +
    (filters.min !== null || filters.max !== null ? 1 : 0) +
    (filters.from || filters.to ? 1 : 0)

  const patchFilters = useCallback((patch: Partial<Filters>) => {
    setPageIndex(0)
    setFilters((current) => ({ ...current, ...patch }))
  }, [])

  const resetFilters = useCallback(() => {
    setPageIndex(0)
    setCard('all')
    setFilters({ ...DEFAULT_FILTERS })
  }, [])

  const closeSheet = useCallback(() => {
    setSheetOpen(false)
    filterButtonRef.current?.focus()
  }, [])

  function toggleExpanded(id: string) {
    const expanding = !expandedIds.has(id)
    const nextExpanded = new Set(expandedIds)
    if (expanding) nextExpanded.add(id)
    else nextExpanded.delete(id)
    setExpandedIds(nextExpanded)

    if (!expanding && groverIds.has(id)) {
      const nextGrover = new Set(groverIds)
      nextGrover.delete(id)
      setGroverIds(nextGrover)
    }
  }

  function toggleGrover(id: string) {
    const next = new Set(groverIds)
    if (next.has(id)) next.delete(id)
    else next.add(id)
    setGroverIds(next)
  }

  function handleVerify() {
    const result = verifyLedger(txs, chain)

    if (result.broken.length === 0) {
      setBrokenBlocks(new Set())
      setFirstBroken(-1)
      setStatus({
        kind: 'ok',
        title: `Verified — all ${result.total} blocks match.`,
        lines: [
          "Each block's hash was recomputed from the previous block's stored hash plus the block's own fields, and it matched the stored hash.",
        ],
      })
      return
    }

    const first = result.broken[0]
    setBrokenBlocks(new Set(result.broken.map((block) => block.index)))
    setFirstBroken(first.index)

    const lines: string[] = [
      `Stored hash: ${first.rec.hash.slice(0, 16)}…  ·  Recomputed: ${first.recomputed.slice(0, 16)}…`,
    ]
    for (const change of first.changes) {
      const from = typeof change.from === 'number' ? formatMoney(change.from) : String(change.from)
      const to = typeof change.to === 'number' ? formatMoney(change.to) : String(change.to)
      lines.push(`Field changed: ${change.key} ${from} → ${to}`)
    }
    lines.push(
      `Blocks after it still match, because this check walks the stored chain: block ${first.index + 1} still points at block ${first.index}'s stored hash. Rewriting every later hash is what Rebuild chain does.`,
    )

    setStatus({
      kind: 'fail',
      title: `Verification failed at block ${first.index} — ${first.tx.id} (${first.tx.merchant})`,
      lines,
    })
  }

  function handleTamper() {
    const candidates = txs.filter((tx) => !tx.tampered)
    if (candidates.length === 0) return

    const target = candidates[Math.floor(Math.random() * candidates.length)]
    const oldAmount = target.amount
    const newAmount = oldAmount * 3 + 137

    setTxs(
      txs.map((tx) => (tx.id === target.id ? { ...tx, amount: newAmount, tampered: { oldAmount } } : tx)),
    )
    setBrokenBlocks(new Set())
    setFirstBroken(-1)
    setStatus({
      kind: 'idle',
      title: `Ledger edited: ${target.id} (${target.merchant}).`,
      lines: [
        `Amount changed ${formatMoney(oldAmount)} → ${formatMoney(newAmount)}. The stored hashes were not updated.`,
        'The list now shows the edited amount. Press Verify ledger to see the chain catch it.',
      ],
    })
  }

  function handleRebuild() {
    const cleaned = txs.map((tx) => {
      const copy = { ...tx }
      delete copy.tampered
      return copy
    })
    setTxs(cleaned)
    setChain(buildChain(cleaned))
    setBrokenBlocks(new Set())
    setFirstBroken(-1)
    setStatus({
      kind: 'idle',
      title: 'Chain rebuilt for the edited data.',
      lines: [
        'Every stored hash was recomputed from the edited amounts, so Verify ledger would now pass.',
        'That is the honest limit of a plain hash chain: it detects edits only while the newest hash is stored somewhere the editor cannot rewrite. Real systems anchor or sign that head hash.',
      ],
    })
  }

  function handleReset() {
    const fresh = seedTransactions()
    setTxs(fresh)
    setChain(buildChain(fresh))
    setExpandedIds(new Set())
    setGroverIds(new Set())
    setBrokenBlocks(new Set())
    setFirstBroken(-1)
    setStatus(IDLE_STATUS)
  }

  return (
    <div className="min-h-dvh bg-background pb-28">
      <div className="mx-auto w-full max-w-[560px] px-4 lg:max-w-7xl lg:px-10">
        <header className="flex items-center justify-between pt-4">
          <span className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-faint lg:text-lg lg:text-brand-ink">
            <WalletIcon className="size-4" />
            WalletX <span className="text-xs font-medium text-muted-foreground">· Quantum Club demo</span>
          </span>
          {vaultButton}
          <a
            href="#about"
            aria-label="About this demo"
            className="grid size-8 place-items-center rounded-full bg-fill text-muted-foreground transition-colors hover:text-foreground"
          >
            <InfoIcon className="size-[18px]" />
          </a>
        </header>

        <LedgerAccess>
        <main id="wallet" className="scroll-mt-2 lg:grid lg:grid-cols-[340px_minmax(0,1fr)] lg:items-start lg:gap-10 lg:mt-5">
          <aside aria-labelledby="wallet-title" className="lg:sticky lg:top-6">
            <div className="mt-3 lg:mt-0">
              <h1 id="wallet-title" className="text-[34px] font-bold leading-tight tracking-[-0.022em]">
                Wallet
              </h1>
              <p className="mt-0.5 text-[15px] text-muted-foreground">Select a demo card to view its payments</p>
            </div>

            <WalletCard
              moneyIn={totals.moneyIn}
              moneyOut={totals.moneyOut}
              matchCount={rows.length}
              selected={card}
              onSelect={selection => {
                setCard(selection)
                setPageIndex(0)
              }}
              totalCount={accountRows.length}
              masked={masked}
              onToggleMasked={() => setMasked((value) => !value)}
            />

            <TabBar />
          </aside>

          <div className="min-w-0">
            <section aria-label="Transaction search">
              <h2 className="hidden text-[34px] font-bold leading-tight tracking-tight lg:block">{card === 'all' ? 'Transaction history' : `${card === '8026' ? 'Debit' : 'Credit'} card · ${card}`}</h2>
              <p className="mt-1 mb-5 hidden text-sm text-muted-foreground lg:block">
                Type a date like Dec 9 or combine it with a merchant, like Swiggy Dec 9.
              </p>
              <div className="sticky top-0 z-30 -mx-4 bg-background/80 px-4 pb-2 pt-2 backdrop-blur-xl lg:mx-0 lg:rounded-2xl lg:border lg:border-hairline lg:bg-surface lg:p-4 lg:shadow-sm">
                <div className="flex gap-2">
                  <div className="relative min-w-0 flex-1 rounded-xl ring-1 ring-brand/40 focus-within:ring-4 focus-within:ring-brand/25">
                    <SearchIcon className="pointer-events-none absolute left-3 top-1/2 size-[18px] -translate-y-1/2 text-brand" />
                    <input
                      ref={searchInputRef}
                      type="search"
                      inputMode="search"
                      enterKeyHint="search"
                      autoComplete="off"
                      autoCapitalize="off"
                      spellCheck={false}
                      value={filters.query}
                      onChange={(event) => {
                        const query = event.target.value
                        const hasDate = transactionTerms(query).some(term => /^(?:\d{4})?-\d{2}-\d{2}$/.test(term))
                        patchFilters(hasDate ? { query, from: '', to: '' } : { query })
                        const section = event.target.closest('section')
                        if (section && section.getBoundingClientRect().top < 0) section.scrollIntoView()
                      }}
                      aria-label="Search transactions"
                      placeholder="Search by name, amount or Dec 9"
                      className="h-11 lg:h-12  lg:bg-background w-full min-w-0 rounded-xl bg-fill pl-10 pr-10 text-[16px] text-foreground placeholder:text-faint focus:outline-2 focus:outline-brand [&::-webkit-search-cancel-button]:hidden"
                    />
                    {filters.query ? (
                      <button
                        type="button"
                        onClick={() => {
                          patchFilters({ query: '' })
                          searchInputRef.current?.focus()
                        }}
                        aria-label="Clear search"
                        className="absolute right-2 top-1/2 grid size-7 -translate-y-1/2 place-items-center rounded-full text-faint transition-colors hover:text-muted-foreground"
                      >
                        <XCircleIcon className="size-[18px]" />
                      </button>
                    ) : null}
                  </div>

                  <button
                    ref={filterButtonRef}
                    type="button"
                    onClick={() => setSheetOpen(true)}
                    aria-haspopup="dialog"
                    aria-controls="filter-sheet"
                    aria-label={activeSheetFilters > 0 ? `Filters, ${activeSheetFilters} active` : 'Filters'}
                    className="relative grid size-11 lg:flex lg:h-12 lg:w-auto lg:items-center lg:gap-2 lg:bg-brand lg:px-5 lg:font-medium lg:text-brand-foreground lg:hover:bg-brand lg:hover:opacity-90 shrink-0 place-items-center rounded-xl bg-fill text-foreground transition-colors hover:bg-fill-strong active:bg-fill-strong"
                  >
                    <SlidersIcon className="size-5" />
                    <span className="hidden lg:inline">Filters</span>
                    {activeSheetFilters > 0 ? (
                      <span
                        aria-hidden="true"
                        className="absolute -right-1 -top-1 grid size-5 place-items-center rounded-full bg-brand text-[11px] font-semibold leading-none text-brand-foreground"
                      >
                        {activeSheetFilters}
                      </span>
                    ) : null}
                  </button>
                </div>
                <div className="mt-2 flex flex-wrap items-center gap-2 text-sm lg:mt-3">
                  <select
                    aria-label="Category"
                    className="hidden rounded-lg bg-fill px-2 py-2 lg:block"
                    value={filters.category}
                    onChange={event => patchFilters({ category: event.target.value })}
                  >
                    <option value="all">All categories</option>
                    {CATEGORIES.map(category => <option key={category}>{category}</option>)}
                  </select>
                  <select
                    aria-label="Sort transactions"
                    className="hidden rounded-lg bg-fill px-2 py-2 lg:block"
                    value={filters.sort}
                    onChange={event => patchFilters({ sort: event.target.value as Filters['sort'] })}
                  >
                    {SORT_OPTIONS.map(option => <option key={option.value} value={option.value}>{option.label}</option>)}
                  </select>
                  <button className="rounded-lg bg-fill px-3 py-2 text-sm font-medium hover:bg-fill-strong"
                    aria-haspopup="dialog" onClick={() => setSheetOpen(true)}>
                    {filters.from ? formatDate(filters.from + 'T12:00:00') : 'Select date'}
                    {filters.from !== filters.to && (filters.to ? ' – ' + formatDate(filters.to + 'T12:00:00') : ' onwards')}
                  </button>
                  {filters.from || filters.to ? (
                    <button className="py-2 text-brand-ink" onClick={() => patchFilters({ from: '', to: '' })}>
                      Clear date
                    </button>
                  ) : (
                    <span className="text-xs text-muted-foreground lg:hidden">Sep – Dec 2026</span>
                  )}
                  {(card !== 'all' || activeSheetFilters || filters.query || filters.category !== 'all' || filters.sort !== 'newest') ? (
                    <button className="ml-auto py-2 font-medium text-brand-ink" onClick={resetFilters}>Reset all</button>
                  ) : null}
                </div>
              </div>

              <div
                className="no-scrollbar lg:hidden -mx-4 flex gap-2 overflow-x-auto px-4 pb-0.5 pt-1"
                role="group"
                aria-label="Filter by category"
              >
                {['all', ...CATEGORIES].map((category) => {
                  const isActive = filters.category === category
                  return (
                    <button
                      key={category}
                      type="button"
                      aria-pressed={isActive}
                      onClick={() => patchFilters({ category })}
                      className={cn(
                        'h-8 shrink-0 rounded-full px-3.5 text-[13.5px] font-medium transition-colors',
                        isActive
                          ? 'bg-brand text-brand-foreground'
                          : 'bg-fill text-muted-foreground hover:text-foreground active:bg-fill-strong',
                      )}
                    >
                      {category === 'all' ? 'All' : category}
                    </button>
                  )
                })}
              </div>

              <p className="mt-2.5 flex lg:hidden flex-wrap items-center gap-x-1.5 gap-y-1.5 text-[13px] text-faint">
                <span>Try</span>
                {SEARCH_SUGGESTIONS.map((suggestion) => (
                  <button
                    key={suggestion}
                    type="button"
                    onClick={() => patchFilters({ query: suggestion })}
                    className="rounded-full bg-brand-soft px-2.5 py-0.5 text-[12.5px] font-medium text-brand-ink transition-opacity active:opacity-70"
                  >
                    {suggestion}
                  </button>
                ))}
              </p>

              <section aria-labelledby="tx-list-title" className="mt-4">
                <div className="mb-2 flex flex-wrap items-baseline justify-between gap-1">
                  <h2 id="tx-list-title" ref={listTitle} tabIndex={-1} className="scroll-mt-52 text-[20px] font-bold tracking-[-0.02em]">
                    {filters.query.trim() ? 'Search results' : 'Transactions'}
                  </h2>
                  <p role="status" aria-live="polite" className="text-[13px] text-faint">
                    {pageCount > 1 ? `${start + 1}–${start + pageRows.length} of ` : 'Showing '}
                    <span className="font-semibold tabular-nums text-muted-foreground">{rows.length}</span>
                    {rows.length !== accountRows.length && (rows.length === 1 ? ' match' : ' matches')}
                  </p>
                </div>

                <TransactionList
                  rows={pageRows}
                  query={filters.query.trim()}
                  terms={terms}
                  chain={chain}
                  slotById={slotById}
                  totalTxs={txs.length}
                  expandedIds={expandedIds}
                  groverIds={groverIds}
                  onToggle={toggleExpanded}
                  onToggleGrover={toggleGrover}
                />
                {pageCount > 1 && (
                  <nav aria-label="Transaction pages" className="mt-3 flex items-center justify-between gap-1 text-sm">
                    <button disabled={page === 0} onClick={() => goToPage(page - 1)}
                      className="h-11 rounded-xl bg-surface px-3 font-medium text-brand-ink disabled:opacity-40">Previous</button>
                    <select aria-label="Transaction page" className="min-w-0 rounded-xl bg-fill p-2"
                      value={page} onChange={event => goToPage(Number(event.target.value))}>
                      {Array.from({ length: pageCount }, (_, i) => (
                        <option key={i} value={i}>Page {i + 1} of {pageCount}</option>
                      ))}
                    </select>
                    <button disabled={page + 1 === pageCount} onClick={() => goToPage(page + 1)}
                      className="h-11 rounded-xl bg-surface px-3 font-medium text-brand-ink disabled:opacity-40">Next</button>
                  </nav>
                )}
              </section>
            </section>

            <LedgerSection
              chain={chain}
              brokenBlocks={brokenBlocks}
              firstBroken={firstBroken}
              status={status}
              onVerify={handleVerify}
              onTamper={handleTamper}
              onRebuild={handleRebuild}
              onReset={handleReset}
            />

            <AboutSection />
          </div>
        </main>
        </LedgerAccess>

        <footer className="mt-10 flex flex-wrap items-center justify-between gap-3 border-t border-hairline pb-2 pt-5">
          <div className="text-sm text-muted-foreground">
            Built by{' '}
            <a
              href="https://github.com/vijaaaayyyy"
              className="font-semibold text-brand-ink underline-offset-4 hover:underline"
            >
              Vijay Peddinti (VJ)
            </a>
            <p className="mt-1 text-xs leading-relaxed">All sample names, amounts and references are fictional.</p>
          </div>
          <a
            href="https://github.com/vijaaaayyyy/walletx"
            className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-brand-soft px-4 text-sm font-medium text-brand-ink hover:underline"
          >
            WalletX on GitHub <span aria-hidden="true">↗</span>
          </a>
        </footer>
      </div>

      <FilterSheet
        transactions={accountRows}
        open={sheetOpen}
        filters={filters}
        resultCount={rows.length}
        onChange={patchFilters}
        onReset={resetFilters}
        onClose={closeSheet}
      />
    </div>
  )
}
