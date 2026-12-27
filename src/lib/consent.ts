/**
 * The visitor's cookie choice, and what we remember only when they accept.
 * Nothing here is stored before "Accept". "Reject", now or later, removes it all.
 */
const DAYS = 180
/** Read by HQ's visitor counter (t.js) too, so keep the name in step with it. */
const VISITOR = 'hq_visitor'
const CHOICE = 'cookie-choice'
const JOURNEY = 'journey'
/** What "Accept" is saved as. Change it when we start to collect more, so people who accepted less are asked again. */
const YES = 'yes-2'
/** A gap this long starts a new visit. */
const NEW_VISIT = 30 * 60_000

export type Choice = 'yes' | 'no' | ''
type Journey = {
  first: number
  last: number
  visits: number
  /** When the latest visits started. */
  when: number[]
  /** The website that sent them the first time, or the source named in our own link (utm_source). */
  from: string
  /** The advertisement or campaign, when the link says so. */
  campaign: string
  pages: string[]
  /** Seconds in use: on each page, and on each package or plant marked with data-look. */
  pageTime: Record<string, number>
  lookTime: Record<string, number>
  /** The same for each part of a page, by its heading. */
  partTime: Record<string, number>
  /** Contact links they tapped. */
  taps: string[]
}

const read = (name: string) => document.cookie.match(new RegExp(`(?:^|; )${name}=([^;]*)`))?.[1] ?? ''
const write = (name: string, value: string, days = DAYS) => {
  document.cookie = `${name}=${value}; path=/; max-age=${days * 86_400}; samesite=lax${location.protocol === 'https:' ? '; secure' : ''}`
}

const listeners = new Set<() => void>()
let reopened = false
const changed = () => listeners.forEach((l) => l())
export const watchChoice = (l: () => void) => {
  listeners.add(l)
  return () => {
    listeners.delete(l)
  }
}

export const choice = (): Choice => (({ [YES]: 'yes', no: 'no' }) as Record<string, Choice>)[read(CHOICE)] ?? ''
export const mustAsk = () => reopened || !choice()
/** Opens the question again, from the link in the footer. */
export const askAgain = () => {
  reopened = true
  changed()
}

export const choose = (yes: boolean) => {
  reopened = false
  write(CHOICE, yes ? YES : 'no')
  if (yes) {
    if (!read(VISITOR)) write(VISITOR, crypto.randomUUID().replaceAll('-', ''))
    notePage(location.pathname)
    dispatchEvent(new Event('hq-visitor'))
  } else {
    write(VISITOR, '', 0)
    try {
      localStorage.removeItem(JOURNEY)
    } catch {}
  }
  changed()
}

const journey = (): Journey | null => {
  try {
    const j = JSON.parse(localStorage.getItem(JOURNEY) ?? 'null')
    return j && Date.now() - j.last < DAYS * 86_400_000
      ? { campaign: '', when: [], pageTime: {}, lookTime: {}, partTime: {}, taps: [], ...j }
      : null
  } catch {
    return null
  }
}
const save = (j: Journey) => {
  try {
    localStorage.setItem(JOURNEY, JSON.stringify(j))
  } catch {}
}

const cameFrom = () => {
  const q = new URLSearchParams(location.search)
  const googleAd = ['gclid', 'gbraid', 'wbraid'].some((k) => q.has(k))
  let from = (q.get('utm_source') ?? '').slice(0, 60)
  try {
    const host = new URL(document.referrer).hostname.replace(/^www\./, '')
    if (host !== location.hostname.replace(/^www\./, '')) from ||= host
  } catch {}
  return {
    from: from || (googleAd ? 'google.com' : q.has('fbclid') ? 'facebook.com' : ''),
    campaign: (q.get('utm_campaign') ?? '').slice(0, 60) || (googleAd ? 'Google ad' : ''),
  }
}

/** Remembers a page in this browser, for people who accepted. It is sent only with their own enquiry. */
export function notePage(path: string) {
  if (choice() !== 'yes') return
  const now = Date.now()
  const j = journey() ?? {
    first: now,
    last: 0,
    visits: 0,
    when: [],
    ...cameFrom(),
    pages: [],
    pageTime: {},
    lookTime: {},
    partTime: {},
    taps: [],
  }
  if (now - j.last > NEW_VISIT) {
    j.visits++
    j.when = [...j.when, now].slice(-10)
  }
  j.last = now
  if (j.pages.at(-1) !== path) j.pages = [...j.pages, path].slice(-15)
  save(j)
}

const TICK = 5
/** Without a touch, key or scroll for this long, they are probably not reading. */
const IDLE = 60_000
const add = (times: Record<string, number>, key: string) => {
  if (key in times || Object.keys(times).length < 30) times[key] = (times[key] ?? 0) + TICK
}

/** Counts time in use and contact taps, for people who accepted. Returns a function that stops it. */
export function watchVisit() {
  let used = Date.now()
  let mouse: [number, number] | null = null
  const active = () => {
    used = Date.now()
  }
  const move = (e: PointerEvent) => {
    active()
    mouse = e.pointerType === 'mouse' ? [e.clientX, e.clientY] : null
  }
  const tap = (e: MouseEvent) => {
    const href = (e.target as Element | null)?.closest?.('a')?.getAttribute('href') ?? ''
    const name = /^tel:/.test(href) ? 'Call' : /wa\.me|whatsapp/.test(href) ? 'WhatsApp' : /^mailto:/.test(href) ? 'Email' : ''
    const j = name && choice() === 'yes' ? journey() : null
    if (j && !j.taps.includes(name)) save({ ...j, taps: [...j.taps, name] })
  }
  const timer = setInterval(() => {
    if (document.visibilityState !== 'visible' || Date.now() - used > IDLE || choice() !== 'yes') return
    const j = journey()
    if (!j) return
    j.last = Date.now()
    add(j.pageTime, location.pathname)
    // What the mouse is on, or the middle of the screen on phones
    const [x, y] = mouse ?? [innerWidth / 2, innerHeight / 2]
    const on = document.elementFromPoint(x, y)
    const look = on?.closest<HTMLElement>('[data-look]')?.dataset.look
    if (look) add(j.lookTime, look)
    const part = on?.closest('section')?.querySelector('h1, h2')?.textContent?.replace(/\s+/g, ' ').trim().slice(0, 80)
    if (part) add(j.partTime, part)
    save(j)
  }, TICK * 1000)
  addEventListener('pointermove', move, { passive: true })
  addEventListener('pointerdown', move, { passive: true })
  addEventListener('scroll', active, { passive: true })
  addEventListener('keydown', active)
  document.addEventListener('click', tap, true)
  return () => {
    clearInterval(timer)
    removeEventListener('pointermove', move)
    removeEventListener('pointerdown', move)
    removeEventListener('scroll', active)
    removeEventListener('keydown', active)
    document.removeEventListener('click', tap, true)
  }
}

const total = (times: Record<string, number>) => Object.values(times).reduce((a, b) => a + b, 0)
const most = (times: Record<string, number>, atLeast: number) =>
  Object.entries(times)
    .filter(([, s]) => s >= atLeast)
    .sort((a, b) => b[1] - a[1])
    .map(([k]) => k)

/** Their visits, to go with an enquiry. Nothing unless they accepted. */
export function visitTrail() {
  const j = choice() === 'yes' ? journey() : null
  if (!j) return undefined
  return {
    visits: j.visits,
    first: new Date(j.first).toISOString(),
    when: j.when.map((t) => new Date(t).toISOString()),
    from: j.from,
    campaign: j.campaign,
    pages: j.pages,
    seconds: total(j.pageTime),
    /** The page they spent the most time on. */
    longest: most(j.pageTime, 20)[0] ?? '',
    looks: most(j.lookTime, 10).slice(0, 4),
    parts: most(j.partTime, 10).slice(0, 4),
    taps: j.taps,
  }
}

/** The same in words, for the email. */
export function visitSummary() {
  const t = visitTrail()
  if (!t) return ''
  const page = (p: string) => (p === '/' ? 'Home' : p)
  return [
    `Visits: ${t.visits}, first on ${new Date(t.first).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}`,
    `Came from: ${t.from || 'typed the address or unknown'}${t.campaign ? ` (${t.campaign})` : ''}`,
    t.seconds >= 60 && `Time on the website: ${Math.round(t.seconds / 60)} min${t.longest ? `, most on ${page(t.longest)}` : ''}`,
    t.looks.length > 0 && `Looked longest at: ${t.looks.join(', ')}`,
    t.parts.length > 0 && `Sections read longest: ${t.parts.join('; ')}`,
    `Pages: ${t.pages.map(page).join(', ')}`,
    t.taps.length > 0 && `Also tapped: ${t.taps.join(', ')}`,
    `Visitor code in HQ: ${read(VISITOR).slice(0, 6)}`,
  ]
    .filter(Boolean)
    .join('\n')
}
