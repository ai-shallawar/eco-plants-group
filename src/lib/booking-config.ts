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

export type BookingPurpose = (typeof BOOKING_PURPOSES)[number]['value']

export interface Booking {
  id: string
  date: string
  /** Start 'HH:MM'. */
  time: string
  /** End 'HH:MM' (start + the purpose's slots). */
  end: string
  purpose: BookingPurpose
  name: string
  phone: string
  email: string
  address: string
  note: string
  createdAt: string
}

export const purposeOf = (p: string) => BOOKING_PURPOSES.find((x) => x.value === p)
export const purposeLabel = (p: string) => purposeOf(p)?.label ?? p
