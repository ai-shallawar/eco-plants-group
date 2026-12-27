import { useCallback, useEffect, useRef, useState } from 'react'

/** In milliseconds: first wait, how long the bubble stays, first reminder, later reminders, and how long without activity counts as away. */
const HELLO = { wait: 3000, stay: 14_000, soon: 30_000, every: 60_000, away: 30_000 }
const USED = 'chat-used'
const NEXT = 'chat-next'

// Private windows can refuse storage, so keep a copy in memory
const memory = new Map<string, string>()
export const keep = (key: string, value: string) => {
  memory.set(key, value)
  try {
    sessionStorage.setItem(key, value)
  } catch {}
}
export const kept = (key: string) => {
  try {
    return sessionStorage.getItem(key) ?? memory.get(key) ?? null
  } catch {
    return memory.get(key) ?? null
  }
}

// A refresh starts the chat from the beginning. Moving between pages keeps it.
try {
  const [page] = performance.getEntriesByType('navigation') as PerformanceNavigationTiming[]
  if (page?.type === 'reload') [USED, NEXT, 'chat-seen', 'chat-messages'].forEach((key) => sessionStorage.removeItem(key))
} catch {}

/** Invites the visitor to chat, then reminds them after 30 seconds and each minute after that, until they open it. Quiet while they type or are away. */
export function useHello() {
  const [shown, setShown] = useState<false | 'first' | 'again'>(false)
  const used = useRef(false)

  useEffect(() => {
    if (kept(USED)) return
    let active = Date.now()
    const touch = () => (active = Date.now())
    const events = ['pointerdown', 'pointermove', 'keydown', 'scroll', 'touchstart'] as const
    events.forEach((e) => addEventListener(e, touch, { passive: true }))
    if (!kept(NEXT)) keep(NEXT, String(Date.now() + HELLO.wait))
    let hide: ReturnType<typeof setTimeout> | undefined
    const every = setInterval(() => {
      if (used.current) return
      const now = Date.now()
      const next = Number(kept(NEXT))
      const typing = document.activeElement?.matches('input,textarea,select')
      // Wait until the cookie question is answered, so two boxes never compete
      const asking = document.querySelector('.cookies')
      if (now < next || document.hidden || typing || asking || now - active > HELLO.away) return
      const again = kept('chat-seen') !== null
      setShown(again ? 'again' : 'first')
      keep('chat-seen', '1')
      keep(NEXT, String(now + (again ? HELLO.every : HELLO.soon)))
      clearTimeout(hide)
      hide = setTimeout(() => setShown(false), HELLO.stay)
    }, 1000)
    return () => {
      clearInterval(every)
      clearTimeout(hide)
      events.forEach((e) => removeEventListener(e, touch))
    }
  }, [])

  const finish = useCallback(() => {
    used.current = true
    keep(USED, '1')
    setShown(false)
  }, [])
  return { shown, hide: () => setShown(false), finish }
}
