'use client'

import { useEffect, useState } from 'react'
import { cn } from '@/lib/utils'
import { InfoIcon, ShieldIcon, WalletIcon } from './icons'

const TABS = [
  { id: 'wallet', label: 'Wallet', Icon: WalletIcon },
  { id: 'ledger', label: 'Ledger', Icon: ShieldIcon },
  { id: 'about', label: 'About', Icon: InfoIcon },
] as const

export function TabBar() {
  const [active, setActive] = useState<string>('wallet')

  useEffect(() => {
    const onScroll = () => {
      let current: string = 'wallet'
      for (const tab of TABS) {
        const section = document.getElementById(tab.id)
        if (section && section.getBoundingClientRect().top <= 160) current = tab.id
      }
      setActive(current)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <nav
      aria-label="Sections"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-hairline bg-background/85 backdrop-blur-xl"
    >
      <div className="mx-auto grid max-w-[560px] grid-cols-3 px-4 pb-[max(env(safe-area-inset-bottom),0.5rem)] pt-1">
        {TABS.map(({ id, label, Icon }) => {
          const isActive = active === id
          return (
            <a
              key={id}
              href={`#${id}`}
              aria-current={isActive ? 'location' : undefined}
              className={cn(
                'flex flex-col items-center gap-0.5 rounded-xl py-1.5 text-[10.5px] font-medium transition-colors',
                isActive ? 'text-brand' : 'text-faint hover:text-muted-foreground',
              )}
            >
              <Icon className="size-[22px]" />
              {label}
            </a>
          )
        })}
      </div>
    </nav>
  )
}
