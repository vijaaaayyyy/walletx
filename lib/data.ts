export type TxType = 'debit' | 'credit'

export type Transaction = {
  id: string
  date: string
  type: TxType
  category: string
  merchant: string
  amount: number
  method: string
  ref: string
  note: string
  tampered?: { oldAmount: number }
}

export type SortKey = 'newest' | 'oldest' | 'amountDesc' | 'amountAsc' | 'merchant'

export type Filters = {
  query: string
  type: 'all' | TxType
  category: string
  min: number | null
  max: number | null
  from: string
  to: string
  sort: SortKey
}

export const DEFAULT_FILTERS: Filters = {
  query: '',
  type: 'all',
  category: 'all',
  min: null,
  max: null,
  from: '',
  to: '',
  sort: 'newest',
}

export const SEED_TRANSACTIONS: Transaction[] = [
  { id: 'TX-1001', date: '2026-11-02T15:12:00', type: 'debit', category: 'Food & Drink', merchant: 'Blue Tokai Coffee', amount: 450, method: 'UPI', ref: 'UPI-8821340', note: 'Cold brew plus a bag of beans, Indiranagar outlet' },
  { id: 'TX-1002', date: '2026-11-08T09:05:00', type: 'debit', category: 'Bills & Utilities', merchant: 'Airtel Postpaid', amount: 749, method: 'Auto-debit', ref: 'AIR-4471920', note: 'Monthly mobile bill' },
  { id: 'TX-1003', date: '2026-11-14T18:40:00', type: 'credit', category: 'Income', merchant: 'Quantum Club Stipend', amount: 5000, method: 'Bank transfer', ref: 'NEFT-9903112', note: 'Travel reimbursement for the workshop' },
  { id: 'TX-1004', date: '2026-11-21T12:26:00', type: 'debit', category: 'Shopping', merchant: 'Amazon', amount: 1299, method: 'Card ending 4417', ref: 'AMZ-7730219', note: 'Keyboard switches and keycaps' },
  { id: 'TX-1005', date: '2026-11-27T23:48:00', type: 'debit', category: 'Food & Drink', merchant: 'Swiggy', amount: 238, method: 'UPI', ref: 'UPI-5510994', note: 'Late night biryani order' },
  { id: 'TX-1006', date: '2026-12-01T08:15:00', type: 'debit', category: 'Transport', merchant: 'Namma Metro', amount: 60, method: 'Metro card', ref: 'MTR-2201845', note: 'Metro card top-up for December' },
  { id: 'TX-1007', date: '2026-12-03T19:30:00', type: 'debit', category: 'Transfer', merchant: 'Rahul (hostel rent)', amount: 6500, method: 'UPI', ref: 'UPI-3301277', note: 'November room rent share' },
  { id: 'TX-1008', date: '2026-12-05T21:10:00', type: 'credit', category: 'Transfer', merchant: 'Rahul (hostel rent)', amount: 500, method: 'UPI', ref: 'UPI-3308812', note: 'Returned his share of the pizza' },
  { id: 'TX-1009', date: '2026-12-09T20:02:00', type: 'debit', category: 'Food & Drink', merchant: 'Swiggy', amount: 483, method: 'UPI', ref: 'UPI-5511803', note: 'Group order for four people' },
  { id: 'TX-1010', date: '2026-12-12T00:30:00', type: 'debit', category: 'Subscriptions', merchant: 'Spotify Premium', amount: 119, method: 'Card ending 4417', ref: 'SPT-1004517', note: 'Student plan, auto-renewed' },
  { id: 'TX-1011', date: '2026-12-18T16:05:00', type: 'debit', category: 'Food & Drink', merchant: 'Blue Tokai Coffee', amount: 450, method: 'UPI', ref: 'UPI-8829971', note: 'Cold brew, Koramangala outlet' },
  { id: 'TX-1012', date: '2026-12-22T11:52:00', type: 'credit', category: 'Income', merchant: 'Freelance invoice 014', amount: 3500, method: 'Bank transfer', ref: 'NEFT-9907754', note: 'Logo redesign for a club poster' },
]

export const CATEGORIES: string[] = [...new Set(SEED_TRANSACTIONS.map((tx) => tx.category))].sort()

export const SORT_OPTIONS: { value: SortKey; label: string }[] = [
  { value: 'newest', label: 'Newest first' },
  { value: 'oldest', label: 'Oldest first' },
  { value: 'amountDesc', label: 'Amount: high to low' },
  { value: 'amountAsc', label: 'Amount: low to high' },
  { value: 'merchant', label: 'Merchant: A to Z' },
]

export const TYPE_OPTIONS: { value: 'all' | TxType; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'debit', label: 'Money out' },
  { value: 'credit', label: 'Money in' },
]

export const SEARCH_SUGGESTIONS = ['Dec 9', 'Nov 14', 'Swiggy', 'Blue Tokai 450']

const moneyFormatter = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 })
const dateFormatter = new Intl.DateTimeFormat('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
const timeFormatter = new Intl.DateTimeFormat('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true })

export const formatMoney = (amount: number) => `₹${moneyFormatter.format(amount)}`

export const formatSignedMoney = (amount: number) => {
  if (amount > 0) return `+${formatMoney(amount)}`
  if (amount < 0) return `−${formatMoney(-amount)}`
  return formatMoney(0)
}

export const formatSignedAmount = (tx: Transaction) => `${tx.type === 'credit' ? '+' : '−'}${formatMoney(tx.amount)}`

export const formatDate = (iso: string) => dateFormatter.format(new Date(iso))

export const formatDateTime = (iso: string) => `${formatDate(iso)}, ${timeFormatter.format(new Date(iso))}`

export function searchTerms(query: string): string[] {
  return query.trim().toLowerCase().split(/\s+/).filter(Boolean)
}

function haystack(tx: Transaction): string {
  return [
    tx.id,
    tx.merchant,
    tx.note,
    tx.category,
    tx.type,
    tx.method,
    tx.ref,
    String(tx.amount),
    `₹${tx.amount}`,
  ]
    .join(' ')
    .toLowerCase()
}

const SORTERS: Record<SortKey, (a: Transaction, b: Transaction) => number> = {
  newest: (a, b) => b.date.localeCompare(a.date),
  oldest: (a, b) => a.date.localeCompare(b.date),
  amountDesc: (a, b) => b.amount - a.amount,
  amountAsc: (a, b) => a.amount - b.amount,
  merchant: (a, b) => a.merchant.localeCompare(b.merchant) || b.date.localeCompare(a.date),
}

const months = 'january february march april may june july august september october november december'.split(' ')

const monthNames = months.flatMap(name => [name, name.slice(0, 3)]).join('|')
const namedDate = new RegExp(
  String.raw`\b(?:(${monthNames})\s+(\d{1,2})|(\d{1,2})\s+(${monthNames}))(?:st|nd|rd|th)?\b(?:,?\s+(\d{4})\b)?`,
  'g',
)

export function transactionTerms(query: string) {
  const normalized = query.toLowerCase()
    .replace(/\b(\d{1,2})[/-](\d{1,2})[/-](\d{4})\b/g,
      (_, d, m, y) => `${y}-${m.padStart(2, '0')}-${d.padStart(2, '0')}`)
    .replace(namedDate, (_, firstMonth, lastDay, firstDay, lastMonth, year) => {
      const name = firstMonth || lastMonth
      const month = months.findIndex(m => m === name || m.slice(0, 3) === name) + 1
      return `${year ?? ''}-${String(month).padStart(2, '0')}-${(firstDay || lastDay).padStart(2, '0')}`
    })
  return searchTerms(normalized)
}

export function filterTransactions(txs: Transaction[], filters: Filters): Transaction[] {
  const terms = transactionTerms(filters.query)
  const list = txs.filter((tx) => {
    const day = tx.date.slice(0, 10)
    if (terms.length) {
      const text = haystack(tx)
      const month = months[Number(day.slice(5, 7)) - 1]
      if (!terms.every(term => {
        if (/^(?:\d{4})?-\d{2}-\d{2}$/.test(term)) return day.endsWith(term)
        if (months.some(name => name === term || name.slice(0, 3) === term)) {
          return term === month || term === month.slice(0, 3)
        }
        return text.includes(term) || (/^\d{4}(?:-\d{2})?$/.test(term) && day.startsWith(term))
      })) return false
    }
    if (filters.type !== 'all' && tx.type !== filters.type) return false
    if (filters.category !== 'all' && tx.category !== filters.category) return false
    if (filters.min !== null && tx.amount < filters.min) return false
    if (filters.max !== null && tx.amount > filters.max) return false
    if (filters.from && day < filters.from) return false
    if (filters.to && day > filters.to) return false
    return true
  })
  list.sort(SORTERS[filters.sort])
  return list
}
