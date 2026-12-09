/*
 * Date and time-slot helpers for the booking picker.
 * No dependencies and no app imports, so the whole `components/booking` folder can be reused elsewhere.
 *
 * Dates are plain 'YYYY-MM-DD' strings and times are 'HH:MM' strings, always meant in the
 * business's own time zone (config.timeZone). That avoids the usual bugs where a visitor
 * in another time zone sees the wrong day or slot.
 */

export type DateKey = string // 'YYYY-MM-DD'
export type TimeKey = string // 'HH:MM' (24 h)

export interface BookingConfig {
  /** IANA time zone the slots are in, e.g. 'Asia/Kolkata'. */
  timeZone: string
  /** First slot start, 24 h clock. 9 = 9:00 am. */
  startHour: number
  /** Time the day ends. 18 = last slot ends at 6:00 pm. */
  endHour: number
  /** Slot length and spacing in minutes. */
  slotMinutes: number
  /** How many days ahead people can book (today counts as day 0). */
  daysAhead: number
  /** Slots starting sooner than this many minutes from now can't be booked. */
  leadMinutes: number
  /** Weekdays that are closed, 0 = Sunday … 6 = Saturday. */
  closedWeekdays: number[]
  /** Specific closed dates, e.g. holidays. */
  closedDates: DateKey[]
  /** Bookings allowed per slot. */
  capacity: number
  /** Locale for month and weekday names. */
  locale: string
  /** 0 = weeks start on Sunday, 1 = Monday. */
  weekStartsOn: 0 | 1
  /** 12-hour times like "2:00 pm" (default) or 24-hour "14:00". */
  hour12?: boolean
}

/** Map of date → times already full. */
export type Taken = Record<DateKey, TimeKey[]>

const pad = (n: number) => String(n).padStart(2, '0')

export const toDateKey = (y: number, m: number, d: number): DateKey => `${y}-${pad(m)}-${pad(d)}`

export function parseDateKey(key: DateKey) {
  const [y, m, d] = key.split('-').map(Number)
  return { y, m, d }
}

/** Add days to a date key (calendar arithmetic in UTC, so no DST surprises). */
export function addDays(key: DateKey, days: number): DateKey {
  const { y, m, d } = parseDateKey(key)
  const t = new Date(Date.UTC(y, m - 1, d + days))
  return toDateKey(t.getUTCFullYear(), t.getUTCMonth() + 1, t.getUTCDate())
}

export const weekday = (key: DateKey) => {
  const { y, m, d } = parseDateKey(key)
  return new Date(Date.UTC(y, m - 1, d)).getUTCDay()
}

/** Current date and minutes-since-midnight in the given time zone. */
export function nowIn(timeZone: string, now = new Date()) {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('en-CA', {
      timeZone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hourCycle: 'h23',
    })
      .formatToParts(now)
      .map((p) => [p.type, p.value]),
  )
  return { date: `${parts.year}-${parts.month}-${parts.day}`, minutes: Number(parts.hour) * 60 + Number(parts.minute) }
}

export const timeToMinutes = (t: TimeKey) => {
  const [h, m] = t.split(':').map(Number)
  return h * 60 + m
}

/** All slot start times for a day, e.g. ['09:00', '10:00', … '17:00']. */
export function daySlots(c: Pick<BookingConfig, 'startHour' | 'endHour' | 'slotMinutes'>): TimeKey[] {
  const out: TimeKey[] = []
  for (let m = c.startHour * 60; m + c.slotMinutes <= c.endHour * 60; m += c.slotMinutes) out.push(`${pad(Math.floor(m / 60))}:${pad(m % 60)}`)
  return out
}

/** Last bookable date. */
export const lastDate = (c: BookingConfig, now = new Date()) => addDays(nowIn(c.timeZone, now).date, c.daysAhead)

/** Is the whole day closed (weekday, holiday or outside the booking window)? */
export function isDayClosed(c: BookingConfig, key: DateKey, now = new Date()) {
  const today = nowIn(c.timeZone, now).date
  if (key < today || key > lastDate(c, now)) return true
  return c.closedWeekdays.includes(weekday(key)) || c.closedDates.includes(key)
}

/** Can this slot still be booked, ignoring how many bookings it already has? */
export function isSlotOpen(c: BookingConfig, date: DateKey, time: TimeKey, now = new Date()) {
  if (isDayClosed(c, date, now) || !daySlots(c).includes(time)) return false
  const n = nowIn(c.timeZone, now)
  return date > n.date || timeToMinutes(time) >= n.minutes + c.leadMinutes
}

/** Minutes → 'HH:MM'. */
export const minutesToTime = (m: number): TimeKey => `${pad(Math.floor(m / 60))}:${pad(m % 60)}`

/** The `span` back-to-back slot starts beginning at `time`, e.g. ('10:00', 2) → ['10:00', '11:00']. */
export const slotRun = (c: Pick<BookingConfig, 'slotMinutes'>, time: TimeKey, span = 1): TimeKey[] =>
  Array.from({ length: span }, (_, i) => minutesToTime(timeToMinutes(time) + i * c.slotMinutes))

/** End time of a booking of `span` slots starting at `time`. */
export const runEnd = (c: Pick<BookingConfig, 'slotMinutes'>, time: TimeKey, span = 1): TimeKey => minutesToTime(timeToMinutes(time) + span * c.slotMinutes)

/** Can a booking of `span` slots start here – every slot open and inside opening hours? (Ignores bookings.) */
export const isRunOpen = (c: BookingConfig, date: DateKey, time: TimeKey, span = 1, now = new Date()) =>
  slotRun(c, time, span).every((t) => isSlotOpen(c, date, t, now))

export interface SlotState {
  time: TimeKey
  label: string
  /** 'open' | 'full' (already booked) | 'past' (too soon or gone). */
  status: 'open' | 'full' | 'past'
}

/**
 * The day's start times with labels and state, ready for the slot buttons.
 * `span` = how many back-to-back slots one booking needs (e.g. 2 for a 2-hour visit):
 * a start time is open only if all of them are free and the run ends within opening hours.
 */
export function slotsFor(c: BookingConfig, date: DateKey, taken: Taken = {}, now = new Date(), span = 1): SlotState[] {
  const full = taken[date] ?? []
  return daySlots(c).map((time) => ({
    time,
    label: formatTime(c, time),
    status: !isRunOpen(c, date, time, span, now) ? 'past' : slotRun(c, time, span).some((t) => full.includes(t)) ? 'full' : 'open',
  }))
}

/** Does the day have at least one open start time (for a booking of `span` slots)? */
export const hasOpenSlot = (c: BookingConfig, date: DateKey, taken: Taken = {}, now = new Date(), span = 1) =>
  !isDayClosed(c, date, now) && slotsFor(c, date, taken, now, span).some((s) => s.status === 'open')

/** '14:00' → '2:00 pm' (or '14:00' with hour12: false). Same output on server and browser. */
export function formatTime(c: Pick<BookingConfig, 'hour12'>, time: TimeKey) {
  if (c.hour12 === false) return time
  const [h, m] = time.split(':').map(Number)
  return `${((h + 11) % 12) + 1}:${pad(m)} ${h < 12 ? 'am' : 'pm'}`
}

export function formatDate(
  c: Pick<BookingConfig, 'locale'>,
  key: DateKey,
  opts: Intl.DateTimeFormatOptions = { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' },
) {
  const { y, m, d } = parseDateKey(key)
  return new Intl.DateTimeFormat(c.locale, { ...opts, timeZone: 'UTC' }).format(new Date(Date.UTC(y, m - 1, d)))
}

/** "Monday, 15 December 2026, 10:00 am – 11:00 am" style label for a booking of `span` slots. */
export function formatSlot(c: Pick<BookingConfig, 'locale' | 'slotMinutes' | 'hour12'>, date: DateKey, time: TimeKey, span = 1) {
  return `${formatDate(c, date)}, ${formatTime(c, time)} – ${formatTime(c, runEnd(c, time, span))}`
}

/** The exact moment (UTC) a slot starts, for calendar invites. */
export function slotToUtc(timeZone: string, date: DateKey, time: TimeKey) {
  const { y, m, d } = parseDateKey(date)
  const [hh, mm] = time.split(':').map(Number)
  const guess = Date.UTC(y, m - 1, d, hh, mm)
  // Offset of the zone at that moment: format the guess in the zone and compare.
  const z = nowIn(timeZone, new Date(guess))
  const zd = parseDateKey(z.date)
  const offset = Date.UTC(zd.y, zd.m - 1, zd.d, 0, z.minutes) - guess
  return new Date(guess - offset)
}

/** Weeks of the month as rows of date keys (null = padding cell). */
export function monthGrid(year: number, month: number, weekStartsOn: 0 | 1): (DateKey | null)[][] {
  const first = toDateKey(year, month, 1)
  const days = new Date(Date.UTC(year, month, 0)).getUTCDate()
  const lead = (weekday(first) - weekStartsOn + 7) % 7
  const cells: (DateKey | null)[] = [...Array(lead).fill(null), ...Array.from({ length: days }, (_, i) => toDateKey(year, month, i + 1))]
  while (cells.length % 7) cells.push(null)
  const rows: (DateKey | null)[][] = []
  for (let i = 0; i < cells.length; i += 7) rows.push(cells.slice(i, i + 7))
  return rows
}
