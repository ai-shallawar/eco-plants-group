'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { NAVIGATION, SITE, waLink } from '@/lib/constants'
import { PhoneIcon, WhatsAppIcon } from './Icons'
import { Logo } from './Logo'

/** Bulk plants and gifts share one menu item: a switch at the top of both pages leads from one to the other. The footer lists both. */
const GIFTS = '/gifting'
const PLANTS = '/plants'
const MENU = NAVIGATION.filter((n) => n.href !== GIFTS).map((n) => (n.href === PLANTS ? { ...n, name: 'Plants & Gifts' } : n))
/** Desktop: these go under "More"; the booking link becomes a button. The mobile menu lists everything. */
const MORE = ['/blog', '/about', '/contact']
const BOOK = '/book'
const main = MENU.filter((n) => !MORE.includes(n.href) && n.href !== BOOK)
/** Which menu item a page belongs to; none for the homepage. */
const tabOf = (path: string) =>
  path.startsWith(BOOK) ? BOOK : path.startsWith(GIFTS) ? PLANTS : MORE.some((m) => path.startsWith(m)) ? 'more' : main.find((n) => path.startsWith(n.href))?.href

const more = MENU.filter((n) => MORE.includes(n.href))

/** "More ▾" menu: opens on click (and hover with a mouse), closes on Escape, outside click or choosing a link. */
function MoreMenu({ pathname, onGo }: { pathname: string; onGo: (e: React.MouseEvent, tab: string) => void }) {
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
      data-tab="more"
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
        className={`flex items-center gap-1 whitespace-nowrap text-[15px] font-medium transition-colors hover:text-forest-deep ${active ? 'text-forest-deep' : 'text-forest'}`}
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
                onClick={(e) => {
                  setOpen(false)
                  onGo(e, 'more')
                }}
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
  const [scrolled, setScrolled] = useState(false)
  const [clicked, setClicked] = useState<string | null>(null)
  const row = useRef<HTMLDivElement>(null)
  const drop = useRef<HTMLSpanElement>(null)
  const [over, setOver] = useState<string | null>(null)
  const tab = clicked ?? over ?? tabOf(pathname)

  // The highlight sets off on the click itself, without waiting for the next page
  const go = (e: React.MouseEvent, to: string) => {
    if (!e.metaKey && !e.ctrlKey && !e.shiftKey) setClicked(to)
  }
  useEffect(() => () => setClicked(null), [pathname])

  // It follows the mouse from item to item, waits in the gaps between them, and goes home when the mouse leaves
  const follow = (e: React.PointerEvent) => {
    const at = e.target as Element
    if (e.pointerType === 'mouse' && at.closest('a, button')) setOver(at.closest<HTMLElement>('[data-tab]')?.dataset.tab ?? null)
  }

  useEffect(() => {
    const onScroll = () => setScrolled(scrollY > 4)
    onScroll()
    addEventListener('scroll', onScroll, { passive: true })
    return () => removeEventListener('scroll', onScroll)
  }, [pathname])

  useLayoutEffect(() => {
    const place = (slide: boolean) => {
      const [bar, d] = [row.current!, drop.current!]
      const r = tab && bar.querySelector(`[data-tab="${tab}"]`)!.getBoundingClientRect()
      if (!r || !r.width) return void (d.style.opacity = '0')
      const home = bar.getBoundingClientRect()
      const room = tab === BOOK ? 0 : 14
      const left = r.left - home.left - room
      d.dataset.way = left < parseFloat(d.style.left) ? 'left' : 'right'
      // If it was not showing, it appears in place instead of sliding in from its last spot
      if (!slide || d.style.opacity !== '1') d.style.transition = 'none'
      d.style.left = `${left}px`
      d.style.right = `${home.right - r.right - room}px`
      void d.offsetWidth
      d.style.transition = ''
      d.style.opacity = '1'
    }
    place(true)
    const settle = () => place(false)
    addEventListener('resize', settle)
    document.fonts?.ready.then(() => drop.current && place(true))
    return () => removeEventListener('resize', settle)
  }, [tab])

  return (
    <header className={`nav-glass ${pathname === '/' ? 'is-home' : scrolled ? '' : 'is-top'} ${open ? 'is-open' : ''}`}>
      <div ref={row} className="nav-row" onPointerOver={follow} onPointerLeave={() => setOver(null)}>
        <span ref={drop} className="nav-drop" aria-hidden />
        <Link href="/" className="flex shrink-0 items-center" onClick={() => setOpen(false)}>
          <Logo className="h-9 w-54 md:h-11 md:w-66" />
        </Link>

        <nav className="hidden items-center gap-6 lg:flex">
          {main.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              data-tab={item.href}
              aria-current={pathname === item.href ? 'page' : undefined}
              onClick={(e) => go(e, item.href)}
              className={`whitespace-nowrap text-[15px] font-medium transition-colors hover:text-forest-deep ${
                pathname === item.href ? 'text-forest-deep' : 'text-forest'
              }`}
            >
              {item.name}
            </Link>
          ))}
          <MoreMenu pathname={pathname} onGo={go} />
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
            data-tab={BOOK}
            onClick={(e) => go(e, BOOK)}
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
        <nav className="border-t border-forest/10 px-4 pb-6 pt-2 lg:hidden">
          {MENU.map((item) => (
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
