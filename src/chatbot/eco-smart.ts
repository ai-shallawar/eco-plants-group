import { addDays, formatDate, hasOpenSlot, lastDate, nowIn, slotsFor, type Taken } from '@/components/booking/slots'
import { BOOKING, purposeOf, serviceOf, type BookingService } from '@/lib/booking-config'
import { PLANTS, SERVICES, SITE } from '@/lib/constants'
import {
  inrPrice,
  MAINTENANCE_EXTRAS,
  MAINTENANCE_MIN_SQFT,
  MAINTENANCE_SLABS,
  MONTHLY_ABOVE,
  MONTHLY_PLANS,
  MONTHLY_VISITS,
  REPOT_PACKAGE,
} from '@/lib/prices'
import type { BookingDay, BotOption, Smart } from './types'

/** Works out prices and free times from plain rules. No AI, so it costs nothing to run. */

const count = (n: number) => new Intl.NumberFormat('en-IN').format(n)
const CALL: BotOption = { label: 'Call me back', step: 'call' }
const MENU: BotOption = { label: 'Main menu', step: 'menu' }

const SPACE_WORDS: Record<string, RegExp> = {
  vertical: /vertical|green wall|living wall/,
  terrace: /terrace|balcon|roof ?top/,
  indoor: /indoor|inside/,
  hotel: /hotel|resort|restaurant/,
  office: /office|corporate|campus/,
  villa: /villa|home|house|bungalow|backyard|front ?yard/,
}
const PLANT_WORDS: Record<string, RegExp> = {
  areca: /areca|palm/,
  snake: /snake/,
  spider: /spider/,
  'peace-lily': /peace|lily/,
  'money-plant': /money/,
  fern: /fern/,
  'ribbon-grass': /ribbon/,
}
const find = (list: Record<string, RegExp>, text: string) => Object.keys(list).find((id) => list[id].test(text))

/** Reads a size in sq ft from words such as "300 sq ft", "20x15" or "2 guntas". */
function readSize(text: string, bare: boolean): number | undefined {
  const t = text.replace(/(\d),(?=\d)/g, '$1')
  const sides = t.match(/(\d+(?:\.\d+)?)\s*(?:ft|feet|foot|m|meters?|metres?)?\s*(?:x|×|\*|by)\s*(\d+(?:\.\d+)?)\s*(m\b|meters?|metres?)?/)
  if (sides) return Number(sides[1]) * Number(sides[2]) * (sides[3] ? 10.764 : 1)
  const units: [RegExp, number][] = [
    [/(\d+(?:\.\d+)?)\s*(?:sq\.?\s*(?:ft|feet|foot)|sqft|sft|square\s*(?:ft|feet|foot)|ft2|ft²)/, 1],
    [/(\d+(?:\.\d+)?)\s*(?:sq\.?\s*(?:m|mt|meters?|metres?)\b|sqm|square\s*(?:meters?|metres?)|m2|m²)/, 10.764],
    [/(\d+(?:\.\d+)?)\s*(?:sq\.?\s*(?:yd|yards?)|square\s*yards?)/, 9],
    [/(\d+(?:\.\d+)?)\s*cents?\b/, 435.6],
    [/(\d+(?:\.\d+)?)\s*guntas?\b/, 1089],
    [/(\d+(?:\.\d+)?)\s*acres?\b/, 43560],
  ]
  for (const [pattern, size] of units) {
    const found = t.match(pattern)
    if (found) return Number(found[1]) * size
  }
  // A number alone counts only as the reply to "How big is it?"
  return bare ? Number(t.match(/\d+(?:\.\d+)?/)?.[0]) || undefined : undefined
}

type Job = 'landscaping' | 'maintenance' | 'maintenance-monthly' | 'repot' | 'plants'

function readJob(text: string): Job | undefined {
  if (/\bgift/.test(text)) return 'plants'
  if (/re-?\s?pot/.test(text)) return 'repot'
  const care = /maint[ae]?i?n|clean|mow|trim|prun|weed|garden care/.test(text)
  if (/month/.test(text) && (care || /plan|visit/.test(text))) return 'maintenance-monthly'
  if (care) return 'maintenance'
  if (/bulk|wholesale|nursery|sapling/.test(text) || find(PLANT_WORDS, text)) return 'plants'
  if (find(SPACE_WORDS, text) || /landscap|garden|lawn/.test(text)) return 'landscaping'
}

const spaceOptions = (): BotOption[] => SERVICES.map((s) => ({ label: s.title, ask: s.id === 'indoor' ? 'indoor' : s.title }))

const ASKING = /\b(is|are|how|why|do you|where|when)\b/g

function estimate(text: string, remember: string, latest: string): Smart | null {
  const job = readJob(text)
  const bare = remember !== '' && !/pots?\b|inch|"/.test(latest)
  const area = readSize(latest, bare) ?? readSize(text, false)
  const again: BotOption = { label: 'Book a free call', ask: `Book ${text.replace(ASKING, '')}` }
  const askSize = (what: string): Smart => ({
    say: [`How big is the ${what}? Type the size, for example 300 sq ft or 20 x 15.`],
    options: [CALL, MENU],
    remember: text,
  })
  const show = (title: string, amount: string, note: string): Smart => ({
    say: ['Here is your estimate. The final price comes in a written quotation.'],
    cards: [{ kind: 'estimate', title, amount, note }],
    options: [again, CALL, MENU],
  })

  if (job === 'repot') {
    const pots = Number(text.match(/(\d+)\s*(?:\w+\s+)?pots?\b/)?.[1]) || undefined
    const inches = Math.max(0, ...[...text.matchAll(/(\d+)\s*(?:"|”|-?inch|in\b)/g)].map((m) => Number(m[1])))
    if (!pots) return null
    if (pots > REPOT_PACKAGE.maxPots || inches > REPOT_PACKAGE.maxPotInches)
      return {
        say: ['That is more than our set package covers, so it gets a custom quote. Start with a free phone call.'],
        options: [again, CALL, MENU],
      }
    return show(
      `Repotting, ${count(pots)} pots`,
      inrPrice(REPOT_PACKAGE.price),
      `One fixed price for up to ${REPOT_PACKAGE.maxPots} pots of up to ${REPOT_PACKAGE.maxPotInches} inches, before 18% GST.`,
    )
  }
  if (area !== undefined && (area < 1 || area > 1_000_000))
    return { say: [`Please call us on ${SITE.phone} for that size.`], options: [CALL, MENU] }
  const size = area && Math.round(area)

  if (job === 'maintenance' || job === 'maintenance-monthly') {
    if (!size) return /estimate/.test(text) ? askSize('garden') : null
    if (job === 'maintenance-monthly') {
      const plan = [100, 200, 300].findIndex((max) => size <= max)
      if (plan < 0) return { say: [`${MONTHLY_ABOVE}.`], options: [again, CALL, MENU] }
      return show(
        `Monthly maintenance, ${count(size)} sq ft`,
        `${inrPrice(MONTHLY_PLANS[plan].price)} a month`,
        `${MONTHLY_VISITS} visits a month, before 18% GST. ${MAINTENANCE_EXTRAS}`,
      )
    }
    if (size < MAINTENANCE_MIN_SQFT)
      return { say: [`The smallest garden we take for maintenance is ${MAINTENANCE_MIN_SQFT} sq ft.`], options: [CALL, MENU] }
    const slab = MAINTENANCE_SLABS.find((s) => size <= s.upTo)!
    return show(
      `One-time garden maintenance, ${count(size)} sq ft`,
      inrPrice(size * slab.rate),
      `At ${inrPrice(slab.rate)} per sq ft, before 18% GST. ${MAINTENANCE_EXTRAS}`,
    )
  }
  if (job === 'plants') return null

  const space = SERVICES.find((s) => s.id === find(SPACE_WORDS, text))
  const wantsPrice = remember !== '' || /price|cost|\brates?\b|charge|estimate|how much|quote|budget/.test(text)
  if (!space)
    return size || /estimate/.test(text)
      ? {
          say: ['What kind of space is it?'],
          options: [...spaceOptions(), { label: 'Garden maintenance', ask: 'maintenance' }],
          remember: `${text} estimate`,
        }
      : null
  if (size)
    return show(
      `${space.title}, ${count(size)} sq ft`,
      `${inrPrice(size * space.rate.min)} to ${inrPrice(size * space.rate.max)}`,
      `Based on ${inrPrice(space.rate.min)} to ${inrPrice(space.rate.max)} per sq ft, before 18% GST. The final price follows a site visit.`,
    )
  if (!wantsPrice) return null
  const ask = askSize('space')
  return {
    ...ask,
    say: [`${space.title} costs ${inrPrice(space.rate.min)} to ${inrPrice(space.rate.max)} per sq ft, before 18% GST.`, ...ask.say],
  }
}

/** The next days with free times, up to four, from the same calendar as the booking page. */
async function freeDays(from: string, span: number): Promise<BookingDay[]> {
  const until = [addDays(from, 13), lastDate(BOOKING)].sort()[0]
  const res = await fetch(`/api/booking?from=${from}&to=${until}`)
  if (!res.ok) throw new Error('Free times did not load')
  const { taken } = (await res.json()) as { taken: Taken }
  const days: BookingDay[] = []
  for (let d = from; d <= until && days.length < 4; d = addDays(d, 1)) {
    if (!hasOpenSlot(BOOKING, d, taken, undefined, span)) continue
    const times = slotsFor(BOOKING, d, taken, undefined, span).filter((s) => s.status === 'open')
    days.push({
      date: d,
      label: formatDate(BOOKING, d, { weekday: 'short', day: 'numeric', month: 'short' }),
      times: times.map(({ time, label }) => ({ time, label })),
    })
  }
  return days
}

async function book(text: string): Promise<Smart> {
  const job = readJob(text)
  if (!job)
    return {
      say: ['What do you need help with?'],
      options: [
        { label: 'A new garden', ask: 'landscaping' },
        { label: 'Garden maintenance', ask: 'maintenance' },
        { label: 'Repotting', ask: 'repotting' },
        { label: 'Bulk plants', ask: 'bulk plants' },
        MENU,
      ],
      remember: text,
    }
  const space = find(SPACE_WORDS, text)
  const plants = Object.keys(PLANT_WORDS).filter((id) => PLANT_WORDS[id].test(text) && PLANTS.some((p) => p.id === id))
  if (job === 'landscaping' && !space) return { say: ['What kind of space is it?'], options: spaceOptions(), remember: text }
  if (job === 'plants' && !plants.length)
    return { say: ['Which plants do you want?'], options: PLANTS.map((p) => ({ label: p.name, ask: p.name })), remember: text }

  const pots = Number(text.match(/(\d+)\s*(?:\w+\s+)?pots?\b/)?.[1]) || 0
  const service: BookingService = job === 'repot' && pots > REPOT_PACKAGE.maxPots ? 'repot-custom' : job
  const purpose = purposeOf(/site visit|visit (my|our)/.test(text) && job !== 'plants' ? 'site' : 'consult')!
  const today = nowIn(BOOKING.timeZone).date
  const days = await freeDays(/tomorrow/.test(text) ? addDays(today, 1) : today, purpose.slots)
  if (!days.length) return { say: ['There are no free times in the next two weeks. We can call you instead.'], options: [CALL, MENU] }

  const area = readSize(text, false)
  const what = [
    SERVICES.find((s) => s.id === space)?.title,
    PLANTS.filter((p) => plants.includes(p.id))
      .map((p) => p.name)
      .join(', '),
    area && `about ${count(Math.round(area))} sq ft`,
    pots && `${pots} pots`,
  ].filter(Boolean)
  return {
    say: [
      purpose.value === 'site'
        ? 'Pick a day and time for the site visit.'
        : 'Pick a day and time, and we’ll call you. The phone consultation is free.',
    ],
    cards: [
      {
        kind: 'booking',
        title: `${purpose.label}: ${serviceOf(service)?.menu ?? 'Garden care'}`,
        days,
        needsAddress: purpose.needsAddress,
        summary: what.join(', '),
        booking: {
          purpose: purpose.value,
          service,
          note: `From the website chat${what.length ? `: ${what.join(', ')}` : ''}`,
          gardenTypes: job === 'landscaping' ? [space] : [],
          area: job === 'landscaping' && area ? Math.round(area) : undefined,
          plants,
        },
      },
    ],
    options: [CALL, MENU],
  }
}

export async function ecoSmart(question: string, remember: string): Promise<Smart | null> {
  const latest = question.toLowerCase()
  if (/cancel|resched|postpone|(change|move) (my|the) (booking|appointment|visit|call|time)/.test(latest))
    return {
      say: [`To change or cancel a booking, message us on WhatsApp below or call ${SITE.phone}. Keep your booking ID ready.`],
      options: [CALL, MENU],
    }

  const answersUs = remember !== '' && (/\d/.test(latest) || readJob(latest) !== undefined)
  const text = answersUs ? `${remember} ${latest}` : latest
  const asksAbout = !answersUs && latest.search(ASKING) >= 0
  const wantsBooking = /\b(book|booking|appointment|schedule|consultation|slots?)\b|(want|need|arrange|fix) (a |an )?(site )?visit/.test(
    text,
  )
  if (wantsBooking && !asksAbout) return book(text)
  return estimate(text, answersUs ? remember : '', latest)
}
