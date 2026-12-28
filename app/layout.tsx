import type { Metadata, Viewport } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
})

const title = 'Mock Wallet — search, Grover search & hash-chain demo'
const description =
  'Search 100 sample wallet transactions, run a simulated Grover search over a 128-slot register, and test a hash-chained ledger that catches edits.'

export const metadata: Metadata = {
  title: {
    default: title,
    template: '%s · Mock Wallet',
  },
  description,
  applicationName: 'Mock Wallet',
  keywords: ['demo', 'wallet', 'transactions', 'Grover', 'quantum computing', 'hash chain', 'Next.js'],
  openGraph: {
    title,
    description,
    type: 'website',
    siteName: 'Mock Wallet',
  },
  twitter: {
    card: 'summary',
    title,
    description,
  },
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  colorScheme: 'light dark',
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#f2f2f7' },
    { media: '(prefers-color-scheme: dark)', color: '#000000' },
  ],
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className={`${inter.variable} bg-background`}>
      <body className="font-sans antialiased">{children}</body>
    </html>
  )
}
