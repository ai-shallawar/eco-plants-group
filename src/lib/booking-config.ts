import type { BookingConfig } from '@/components/booking/slots'

/** Eco Plants Group booking rules. Change hours, closed days or holidays here. */
export const BOOKING: BookingConfig = {
  timeZone: 'Asia/Kolkata',
  startHour: 9, // first slot 9:00 am
  endHour: 18, // last slot 5:00–6:00 pm
  slotMinutes: 60,
  daysAhead: 60,
  leadMinutes: 120, // no bookings for slots starting within 2 hours
  closedWeekdays: [], // open every day (e.g. [0] would close Sundays)
  closedDates: [], // holidays and leave are blocked from the admin page (/billing/bookings)
  capacity: 1,
  locale: 'en-IN',
  weekStartsOn: 1,
}

/**
 * What can be booked online:
 *   consult – new customers: a phone call first (step 1)
 *   site    – customers who already spoke to us: the site visit (step 2). The team blocks extra time if needed.
 * `slots` = how many hourly slots it takes. `needsAddress` makes the site address required.
 * `step` = which of BOOKING_STEPS it is (0-based), for the "You are here" marker.
 */
export const BOOKING_PURPOSES = [
  { value: 'consult', label: 'Phone consultation', slots: 1, needsAddress: false, step: 0 },
  { value: 'site', label: 'Site visit', slots: 1, needsAddress: true, step: 1 },
] as const

/**
 * "What do you need help with?" on the booking form.
 * `menu` = its name in the dropdown (null = not listed on its own: it is the second choice inside the box of the
 * entry above it, e.g. monthly plan under "Garden maintenance", custom under "Repotting"). `label` is what the emails, sheet and admin page show.
 * `prices` picks the price box; `noteRequired` makes the "Tell us what you need" box required (hint: `notePrompt`).
 */
export const BOOKING_SERVICES = [
  { value: 'maintenance', menu: 'Garden maintenance', label: 'Garden maintenance – one-time visit', prices: 'maintenance', noteRequired: false, notePrompt: '' },
  { value: 'maintenance-monthly', menu: null, label: 'Garden maintenance – monthly plan', prices: 'maintenance', noteRequired: false, notePrompt: '' },
  { value: 'repot', menu: 'Repotting', label: 'Repotting package (up to 35 pots)', prices: 'repot', noteRequired: false, notePrompt: '' },
  {
    value: 'repot-custom',
    menu: null,
    label: 'Repotting – custom (more pots or bigger pots)',
    prices: 'repot',
    noteRequired: true,
    notePrompt: 'How many pots, and their sizes across the top (e.g. 50 pots: 40 small, 10 of 16")',
  },
  {
    value: 'landscaping',
    menu: 'Landscaping',
    label: 'Landscaping',
    prices: 'landscaping',
    noteRequired: false,
    notePrompt: '',
  },
  { value: 'plants', menu: 'Bulk plants', label: 'Bulk plants', prices: 'plants', noteRequired: false, notePrompt: '' },
  { value: 'other', menu: 'Others', label: 'Others', prices: null, noteRequired: true, notePrompt: 'Please mention what you need' },
] as const

/** Services that share one dropdown entry: monthly sits under "Garden maintenance", custom under "Repotting". */
const MENU_PARENT: Record<string, string> = { 'maintenance-monthly': 'maintenance', 'repot-custom': 'repot' }
export const menuValueOf = (service: string) => MENU_PARENT[service] ?? service

export type BookingService = (typeof BOOKING_SERVICES)[number]['value']
export const serviceOf = (v: string) => BOOKING_SERVICES.find((s) => s.value === v)

/** Site visits are free within this distance of the farm; beyond it they're chargeable. */
export const FREE_VISIT_KM = 5

/** The steps a customer goes through, shown on /book and in the emails. */
export const BOOKING_STEPS = [
  { title: 'Phone consultation', text: 'Book a time below. We call you to understand your space and what you need.' },
  {
    title: 'Site visit',
    text: `Our team visits to measure and check the site. Free within ${FREE_VISIT_KM} km of our farm; visits beyond ${FREE_VISIT_KM} km are chargeable.`,
  },
  { title: 'Quotation', text: 'We send you a quotation (draft or final) before any work starts.' },
  { title: 'Start date', text: 'Once you agree, we suggest a start date or you pick one that suits you.' },
  { title: 'Work done', text: 'Our team comes and completes the work.' },
] as const

type Step = { title: string; text: string }
const call = (what: string): Step => ({ title: 'Phone consultation', text: `Book a time below. We call you to ${what}.` })
const visit = (what: string): Step => ({
  title: 'Site visit',
  text: `${what} Free within ${FREE_VISIT_KM} km of our farm; visits beyond ${FREE_VISIT_KM} km are chargeable.`,
})
const startDate: Step = { title: 'Start date', text: 'Once you agree, we suggest a start date or you pick one that suits you.' }

/**
 * "How it works" for each service (keyed by BOOKING_SERVICES value); BOOKING_STEPS before one is chosen.
 * Steps 1 and 2 must stay the phone call and the site visit, to match BOOKING_PURPOSES `step`.
 * Bulk plants have no site visit (see `needsSiteVisit`).
 */
const MAINTENANCE_STEPS = (last: Step, start: Step = startDate): Step[] => [
  call('understand your garden and what it needs'),
  visit('Our team checks the garden and measures its size in sq ft.'),
  { title: 'Quotation', text: 'We send you the price based on your garden size.' },
  start,
  last,
]
const REPOT_STEPS: Step[] = [
  call('understand how many pots you have and their sizes'),
  visit('Our team checks your pots and plants, including whether older mud pots can be repotted safely.'),
  { title: 'Final quotation', text: 'We send you the final quotation after the visit.' },
  startDate,
  { title: 'Repotting done', text: 'Our team of 3 comes with transport, repots your plants and cleans up.' },
]
export const SERVICE_STEPS: Record<string, Step[]> = {
  maintenance: MAINTENANCE_STEPS({ title: 'Maintenance done', text: 'Weeding, trimming, feeding, watering check and clean-up.' }),
  'maintenance-monthly': MAINTENANCE_STEPS(
    { title: '2 visits a month', text: 'Our team visits twice a month to keep your garden in shape.' },
    { title: 'Plan starts', text: 'Once you agree, we fix the date of your first visit.' },
  ),
  repot: REPOT_STEPS,
  'repot-custom': REPOT_STEPS,
  landscaping: [
    call('understand your space and the garden you want'),
    visit('We see the space, measure it and listen to what you want.'),
    { title: 'Design & quotation', text: 'A clear design and a per-sq-ft quote. No surprises.' },
    startDate,
    { title: 'We build it', text: 'Our own team plants with stock from our own farm.' },
  ],
  plants: [
    call('understand which plants, sizes and quantity you need'),
    { title: 'Quotation', text: 'We send you the price for the plants, sizes and quantity you need.' },
    { title: 'Confirm order', text: 'Once you agree, we fix the delivery date.' },
    { title: 'Delivery', text: 'Delivered across Bengaluru, and further for large orders.' },
  ],
}
export const stepsFor = (service: string): readonly Step[] => SERVICE_STEPS[service] ?? BOOKING_STEPS
/** Bulk plant orders are settled on the phone; no site visit. */
export const needsSiteVisit = (service: string) => service !== 'plants'

export type BookingPurpose = (typeof BOOKING_PURPOSES)[number]['value']

export interface Booking {
  id: string
  date: string
  /** Start 'HH:MM'. */
  time: string
  /** End 'HH:MM' (start + the purpose's slots). */
  end: string
  purpose: BookingPurpose
  service: BookingService
  name: string
  phone: string
  email: string
  address: string
  note: string
  createdAt: string
}

export const purposeOf = (p: string) => BOOKING_PURPOSES.find((x) => x.value === p)
export const purposeLabel = (p: string) => purposeOf(p)?.label ?? p
