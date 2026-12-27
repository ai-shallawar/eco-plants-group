'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useSyncExternalStore } from 'react'
import { askAgain, choose, mustAsk, notePage, watchChoice, watchVisit } from '@/lib/consent'

/** Asks once about cookies. Both answers are equally easy, and nothing is stored before "Accept". */
export function CookieChoice() {
  const path = usePathname()
  const ask = useSyncExternalStore(watchChoice, mustAsk, () => false)
  useEffect(() => notePage(path), [path])
  useEffect(watchVisit, [])
  if (!ask) return null
  return (
    <section
      aria-label="Cookies"
      className="cookies fixed inset-x-4 bottom-[calc(76px+env(safe-area-inset-bottom))] z-[47] rounded-2xl border border-forest/10 bg-white p-5 text-ink shadow-2xl md:inset-x-auto md:bottom-6 md:left-6 md:w-[440px]"
    >
      <p className="leading-relaxed">
        <strong className="text-forest">Can we use cookies?</strong> They show us which pages you visit and for how long, if you come back, how you found
        us and your city. We use this to improve our website and to help you better.{' '}
        <Link href="/privacy#cookies" className="font-semibold text-forest underline underline-offset-4">
          Read more
        </Link>
      </p>
      <div className="mt-4 grid grid-cols-2 gap-3">
        <button type="button" className="btn btn-solid" onClick={() => choose(false)}>
          Reject
        </button>
        <button type="button" className="btn btn-solid" onClick={() => choose(true)}>
          Accept
        </button>
      </div>
    </section>
  )
}

/** In the footer, so people can change their answer. */
export const CookieSettings = () => (
  <button type="button" onClick={askAgain} className="cursor-pointer hover:text-cream">
    Cookie settings
  </button>
)
