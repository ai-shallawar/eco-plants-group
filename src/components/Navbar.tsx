'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import { NAVIGATION, SITE, waLink } from '@/lib/constants'
import { PhoneIcon, WhatsAppIcon } from './Icons'
import { Logo } from './Logo'

/** Desktop: these go under "More"; the booking link becomes a button. Mobile menu and footer list everything. */
const MORE = ['/blog', '/about', '/contact']
const BOOK = '/book'
const main = NAVIGATION.filter((n) => !MORE.includes(n.href) && n.href !== BOOK)
const more = NAVIGATION.filter((n) => MORE.includes(n.href))

/** "More ▾" menu: opens on click (and hover with a mouse), closes on Escape, outside click or choosing a link. */
function MoreMenu({ pathname }: { pathname: string }) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const active = more.some((n) => pathname.startsWith(n.href))

  useEffect(() => {
    if (!open) return
    const onDown = (e: PointerEvent) => !ref.current?.contains(e.target as Node) && setOpen(false)
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      setOpen(false)
      ref.current?.querySelector('button')?.focus()
    }
    document.addEventListener('pointerdown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  return (
    <div
      ref={ref}
      className="relative"
      onPointerEnter={(e) => e.pointerType === 'mouse' && setOpen(true)}
      onPointerLeave={(e) => e.pointerType === 'mouse' && setOpen(false)}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget as Node) && setOpen(false)}
    >
      <button
        type="button"
        aria-expanded={open}
        aria-controls="nav-more"
        onClick={() => setOpen(!open)}
        className={`flex items-center gap-1 whitespace-nowrap text-[15px] font-medium transition-colors hover:text-leaf-dark ${active ? 'text-leaf-dark' : 'text-forest'}`}
      >
        More
        <svg
          viewBox="0 0 20 20"
          className={`h-4 w-4 transition-transform ${open ? 'rotate-180' : ''}`}
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          aria-hidden
        >
          <path d="m5 8 5 5 5-5" />
        </svg>
      </button>
      {/* pt-3 bridges the gap so the menu stays open while the mouse moves down to it */}
      <div id="nav-more" hidden={!open} className="absolute left-1/2 top-full -translate-x-1/2 pt-3">
        <ul className="min-w-44 rounded-2xl border border-forest/10 bg-cream p-2 shadow-lg">
          {more.map((n) => (
            <li key={n.href}>
              <Link
                href={n.href}
                onClick={() => setOpen(false)}
                aria-current={pathname === n.href ? 'page' : undefined}
                className={`nav-keep block rounded-xl px-4 py-2.5 text-[15px] font-medium hover:bg-leaf-soft ${pathname.startsWith(n.href) ? 'text-leaf-dark' : 'text-forest'}`}
              >
                {n.name}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}

export function Navbar() {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)

  return (
    <header className={`z-50 border-b border-forest/10 bg-cream/90 backdrop-blur ${pathname === '/' ? `nav-home ${open ? 'is-open' : ''}` : 'sticky top-0'}`}>
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 md:h-20 md:px-6">
        <Link href="/" className="flex shrink-0 items-center" onClick={() => setOpen(false)}>
          <Logo className="h-9 w-54 md:h-11 md:w-66" />
        </Link>

        <nav className="hidden items-center gap-6 lg:flex">
          {main.map((item) => (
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
          <MoreMenu pathname={pathname} />
        </nav>

        <div className="hidden items-center gap-2 lg:flex">
          <a
            href={`tel:${SITE.phoneRaw}`}
            className="hidden items-center gap-2 whitespace-nowrap rounded-full px-3 py-2 text-sm font-medium text-forest hover:bg-forest/5 xl:flex"
          >
            <PhoneIcon className="h-4 w-4" /> {SITE.phone}
          </a>
          <Link
            href={BOOK}
            className={`whitespace-nowrap rounded-full border px-4 py-2.5 text-sm font-semibold transition-colors ${
              pathname === BOOK ? 'border-leaf-dark bg-leaf-soft text-forest' : 'border-forest/25 text-forest hover:border-forest hover:bg-forest/5'
            }`}
          >
            Book a consultation
          </Link>
          <a
            href={waLink('Hi Eco Plants Group, I have an enquiry.')}
            target="_blank"
            rel="noopener"
            className="nav-keep flex items-center gap-2 whitespace-nowrap rounded-full bg-forest px-4 py-2.5 text-sm font-semibold text-cream hover:bg-forest-deep"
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
