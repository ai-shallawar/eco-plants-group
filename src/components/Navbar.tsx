'use client'

import Image from 'next/image'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState } from 'react'
import { NAVIGATION, SITE, waLink } from '@/lib/constants'
import { PhoneIcon, WhatsAppIcon } from './Icons'

export function Navbar() {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)

  return (
    <header className="sticky top-0 z-50 border-b border-forest/10 bg-cream/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 md:h-20 md:px-6">
        <Link href="/" className="flex shrink-0 items-center" onClick={() => setOpen(false)}>
          <Image
            src="/brand/logo-full.png"
            alt={SITE.name}
            width={1344}
            height={224}
            priority
            className="h-9 w-auto md:h-11"
          />
        </Link>

        <nav className="hidden items-center gap-6 lg:flex">
          {NAVIGATION.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`whitespace-nowrap text-[15px] font-medium transition-colors hover:text-leaf-dark ${
                pathname === item.href ? 'text-leaf-dark' : 'text-forest'
              }`}
            >
              {item.name}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-2 lg:flex">
          <a
            href={`tel:${SITE.phoneRaw}`}
            className="hidden items-center gap-2 whitespace-nowrap rounded-full px-3 py-2 text-sm font-medium text-forest hover:bg-forest/5 xl:flex"
          >
            <PhoneIcon className="h-4 w-4" /> {SITE.phone}
          </a>
          <a
            href={waLink('Hi Eco Plants Group, I have an enquiry.')}
            target="_blank"
            rel="noopener"
            className="flex items-center gap-2 whitespace-nowrap rounded-full bg-forest px-4 py-2.5 text-sm font-semibold text-cream hover:bg-forest-deep"
          >
            <WhatsAppIcon className="h-4 w-4" /> WhatsApp us
          </a>
        </div>

        <button
          className="flex h-10 w-10 items-center justify-center rounded-full text-forest hover:bg-forest/5 lg:hidden"
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        >
          <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2">
            {open ? <path d="M6 6l12 12M18 6 6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
          </svg>
        </button>
      </div>

      {open && (
        <nav className="border-t border-forest/10 bg-cream px-4 pb-6 pt-2 lg:hidden">
          {NAVIGATION.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setOpen(false)}
              className="block border-b border-forest/5 py-3.5 font-display text-xl text-forest"
            >
              {item.name}
            </Link>
          ))}
        </nav>
      )}
    </header>
  )
}
