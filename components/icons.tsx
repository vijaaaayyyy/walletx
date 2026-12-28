import type { ReactNode, SVGProps } from 'react'

type IconProps = SVGProps<SVGSVGElement>

function Svg({ children, ...props }: IconProps & { children: ReactNode }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      {children}
    </svg>
  )
}

export const SearchIcon = (p: IconProps) => (
  <Svg {...p}>
    <circle cx="11" cy="11" r="7" />
    <path d="m16.5 16.5 4.5 4.5" />
  </Svg>
)

export const SlidersIcon = (p: IconProps) => (
  <Svg {...p}>
    <path d="M3 7h9M15 7h6M3 12h3M9 12h12M3 17h6M12 17h9" />
    <circle cx="13.5" cy="7" r="2" />
    <circle cx="7.5" cy="12" r="2" />
    <circle cx="10.5" cy="17" r="2" />
  </Svg>
)

export const XIcon = (p: IconProps) => (
  <Svg {...p}>
    <path d="m6 6 12 12M18 6 6 18" />
  </Svg>
)

export const XCircleIcon = (p: IconProps) => (
  <Svg {...p}>
    <circle cx="12" cy="12" r="8.5" />
    <path d="m9.5 9.5 5 5M14.5 9.5l-5 5" />
  </Svg>
)

export const EyeIcon = (p: IconProps) => (
  <Svg {...p}>
    <path d="M2.5 12S6 5.8 12 5.8 21.5 12 21.5 12 18 18.2 12 18.2 2.5 12 2.5 12Z" />
    <circle cx="12" cy="12" r="2.8" />
  </Svg>
)

export const EyeOffIcon = (p: IconProps) => (
  <Svg {...p}>
    <path d="m4 4 16 16" />
    <path d="M9.9 6.3A9.9 9.9 0 0 1 12 6c6 0 9.5 6 9.5 6a16.5 16.5 0 0 1-3.3 4M6.6 7.4C4.2 9.2 2.5 12 2.5 12s3.5 6 9.5 6c1.5 0 2.9-.3 4.2-.9" />
    <path d="M9.9 10a3 3 0 0 0 4.2 4.2" />
  </Svg>
)

export const ChevronDownIcon = (p: IconProps) => (
  <Svg {...p}>
    <path d="m6 9.5 6 6 6-6" />
  </Svg>
)

export const BarsIcon = (p: IconProps) => (
  <Svg {...p}>
    <path d="M5 20v-6M10 20V9M15 20v-4.5M20 20V4" strokeWidth={2.2} />
  </Svg>
)

export const WalletIcon = (p: IconProps) => (
  <Svg {...p}>
    <rect x="3" y="6" width="18" height="13" rx="3.5" />
    <path d="M3 10.5h18" />
    <circle cx="16.5" cy="14.75" r="1.1" fill="currentColor" stroke="none" />
  </Svg>
)

export const ShieldIcon = (p: IconProps) => (
  <Svg {...p}>
    <path d="M12 3 19 5.8v6.1c0 4.1-2.9 7.2-7 9.1-4.1-1.9-7-5-7-9.1V5.8L12 3Z" />
    <path d="m9 11.9 2.2 2.2 4-4.2" />
  </Svg>
)

export const InfoIcon = (p: IconProps) => (
  <Svg {...p}>
    <circle cx="12" cy="12" r="8.5" />
    <path d="M12 11v5" />
    <circle cx="12" cy="8" r="1" fill="currentColor" stroke="none" />
  </Svg>
)

export function ChipIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 34 26" fill="none" aria-hidden="true" className={className}>
      <rect x="0.75" y="0.75" width="32.5" height="24.5" rx="5.5" fill="currentColor" />
      <path
        d="M0.75 9.5h11M22.25 9.5h11M0.75 16.5h5.5M13 16.5h20.25M9.5 0.75v8.75M24.5 16.5v8.75"
        stroke="var(--card-dark)"
        strokeWidth="1.3"
      />
    </svg>
  )
}

const CupIcon = (p: IconProps) => (
  <Svg {...p}>
    <path d="M5 9h11v5.5A4.5 4.5 0 0 1 11.5 19h-2A4.5 4.5 0 0 1 5 14.5V9Z" />
    <path d="M16 10.5h1.3a2.25 2.25 0 0 1 0 4.5H16" />
    <path d="M8.5 3.5v2M12 3.5v2" />
  </Svg>
)

const BoltIcon = (p: IconProps) => (
  <Svg {...p}>
    <path d="M13 3 5.5 13.5H11L10 21l7.5-10.5H12L13 3Z" />
  </Svg>
)

const BagIcon = (p: IconProps) => (
  <Svg {...p}>
    <path d="M5.5 8.5h13l.8 11.5a1.5 1.5 0 0 1-1.5 1.6H6.2a1.5 1.5 0 0 1-1.5-1.6L5.5 8.5Z" />
    <path d="M9 8.5V7a3 3 0 0 1 6 0v1.5" />
  </Svg>
)

const TrainIcon = (p: IconProps) => (
  <Svg {...p}>
    <rect x="6" y="3.5" width="12" height="13" rx="3" />
    <path d="M6 10.5h12M9 20l1.5-3.5M15 20l-1.5-3.5M9.5 14h.01M14.5 14h.01" strokeWidth={2.2} />
  </Svg>
)

const TransferIcon = (p: IconProps) => (
  <Svg {...p}>
    <path d="M4 8h14l-3.5-3.5M20 16H6l3.5 3.5" />
  </Svg>
)

const MusicIcon = (p: IconProps) => (
  <Svg {...p}>
    <path d="M9 17.5V6.5l10-2v11" />
    <circle cx="6.5" cy="17.5" r="2.5" />
    <circle cx="16.5" cy="15.5" r="2.5" />
  </Svg>
)

const ArrowDownLeftIcon = (p: IconProps) => (
  <Svg {...p}>
    <path d="M17 7 7 17M7 9v8h8" />
  </Svg>
)

export function categoryIcon(category: string, className?: string) {
  switch (category) {
    case 'Food & Drink':
      return <CupIcon className={className} />
    case 'Bills & Utilities':
      return <BoltIcon className={className} />
    case 'Shopping':
      return <BagIcon className={className} />
    case 'Transport':
      return <TrainIcon className={className} />
    case 'Transfer':
      return <TransferIcon className={className} />
    case 'Subscriptions':
      return <MusicIcon className={className} />
    case 'Income':
      return <ArrowDownLeftIcon className={className} />
    default:
      return <WalletIcon className={className} />
  }
}
