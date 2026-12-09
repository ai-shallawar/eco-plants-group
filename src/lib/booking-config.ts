import type { BookingConfig } from '@/components/booking/slots'

/** Eco Plants Group booking rules. Change hours, closed days or holidays here. */
export const BOOKING: BookingConfig = {
  timeZone: 'Asia/Kolkata',
  startHour: 9, // first slot 9:00 am
  endHour: 18, // last slot 5:00–6:00 pm
  slotMinutes: 60,
  daysAhead: 60,
  leadMinutes: 120, // no bookings for slots starting within 2 hours
  closedWeekdays: [0], // Sunday is the weekly off
  closedDates: [], // holidays and leave are blocked from the admin page (/billing/bookings)
  capacity: 1,
  locale: 'en-IN',
  weekStartsOn: 1,
}

/** What the visit is for. `needsAddress` asks for the customer's address. */
export const BOOKING_PURPOSES = [
  { value: 'farm', label: 'Visit our farm & nursery', needsAddress: false },
  { value: 'site', label: 'Site visit at my place (landscaping)', needsAddress: true },
  { value: 'care', label: 'Garden care / repotting visit at my place', needsAddress: true },
  { value: 'call', label: 'Phone call with our team', needsAddress: false },
] as const

export type BookingPurpose = (typeof BOOKING_PURPOSES)[number]['value']

export interface Booking {
  id: string
  date: string
  time: string
  purpose: BookingPurpose
  name: string
  phone: string
  email: string
  address: string
  note: string
  createdAt: string
}

export const purposeLabel = (p: string) => BOOKING_PURPOSES.find((x) => x.value === p)?.label ?? p
