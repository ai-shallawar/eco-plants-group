import 'server-only'
import { randomBytes } from 'node:crypto'
import { promises as fs } from 'node:fs'
import path from 'node:path'
import { addDays, daySlots, formatSlot, isSlotOpen, slotToUtc, type DateKey, type Taken, type TimeKey } from '@/components/booking/slots'
import { BOOKING, BOOKING_PURPOSES, purposeLabel, type Booking } from './booking-config'
import { SITE, waLink } from './constants'
import { esc, oneLine, OWNER_EMAIL, sendMail } from './mailer'
import { callScript, sheetConfigured } from './sheet-script'

/*
 * Everything lives in the "Bookings" tab of the owner's Google Sheet (same Apps Script as billing):
 *   Status "Booked"  – website bookings
 *   Status "Blocked" – time the team is busy (blocked from /billing/bookings, or a row added by hand)
 *   Status "Cancelled" frees the slot again.
 * Locally without the script, .booking-dev.json is used.
 */

const DEV_FILE = path.join(process.cwd(), '.booking-dev.json')
const isProd = process.env.NODE_ENV === 'production'

export class SlotTakenError extends Error {}

const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
const randomId = (prefix: string) => prefix + Array.from(randomBytes(6), (b) => ALPHABET[b % 32]).join('')

/** A booked visit, as the admin page sees it. */
export interface ScheduledBooking {
  id: string
  date: DateKey
  time: TimeKey
  purpose: string
  name: string
  phone: string
  status: string
}

/** Blocked time. `time` null = the whole day. Rows added by hand in the sheet may have no id. */
export interface Block {
  id: string
  date: DateKey
  time: TimeKey | null
  note: string
}

export interface Schedule {
  bookings: ScheduledBooking[]
  blocks: Block[]
}

type DevStore = { bookings: (Booking & { status: string })[]; blocks: Block[] }

async function readDev(): Promise<DevStore> {
  try {
    const data = JSON.parse(await fs.readFile(DEV_FILE, 'utf8'))
    return Array.isArray(data) ? { bookings: data, blocks: [] } : data
  } catch {
    return { bookings: [], blocks: [] }
  }
}
const writeDev = (d: DevStore) => fs.writeFile(DEV_FILE, JSON.stringify(d, null, 2))

function devOnly() {
  if (isProd) throw new Error('Booking storage is not configured (BILLING_SCRIPT_URL).')
}

/** Bookings and blocked time between two dates (inclusive). Private – server and admin page only. */
export async function getSchedule(from: DateKey, to: DateKey): Promise<Schedule> {
  if (sheetConfigured()) {
    const data = await callScript<Schedule>({ action: 'schedule', from, to })
    return { bookings: data.bookings, blocks: data.blocks }
  }
  devOnly()
  const dev = await readDev()
  return {
    bookings: dev.bookings
      .filter((b) => b.status !== 'Cancelled' && b.date >= from && b.date <= to)
      .map(({ id, date, time, purpose, name, phone, status }) => ({ id, date, time, purpose: purposeLabel(purpose), name, phone, status })),
    blocks: dev.blocks.filter((b) => b.date >= from && b.date <= to),
  }
}

/** Is this slot taken – booked up to capacity, or blocked (the slot or the whole day)? */
export const isTaken = (s: Schedule, date: DateKey, time: TimeKey) =>
  s.blocks.some((b) => b.date === date && (b.time === null || b.time === time)) ||
  s.bookings.filter((b) => b.date === date && b.time === time).length >= BOOKING.capacity

/** Which slots are taken, for the public calendar. Dates and times only – no personal details. */
export async function getTaken(from: DateKey, to: DateKey): Promise<Taken> {
  const s = await getSchedule(from, to)
  const taken: Taken = {}
  for (let d = from; d <= to; d = addDays(d, 1)) for (const t of daySlots(BOOKING)) if (isTaken(s, d, t)) (taken[d] ??= []).push(t)
  return taken
}

export type BookingInput = Omit<Booking, 'id' | 'createdAt'>

/** Check and clean what the form sent. Returns the cleaned booking or an error message. */
export function validateBooking(raw: Record<string, unknown>): BookingInput | string {
  const s = (k: string, max: number) => String(raw[k] ?? '').trim().slice(0, max)
  const b: BookingInput = {
    date: s('date', 10),
    time: s('time', 5),
    purpose: s('purpose', 20) as BookingInput['purpose'],
    name: s('name', 80),
    phone: s('phone', 20),
    email: s('email', 120).toLowerCase(),
    address: s('address', 300),
    note: s('note', 1000),
  }
  const purpose = BOOKING_PURPOSES.find((p) => p.value === b.purpose)
  if (!/^\d{4}-\d{2}-\d{2}$/.test(b.date) || !/^\d{2}:\d{2}$/.test(b.time)) return 'Please pick a date and time.'
  if (!isSlotOpen(BOOKING, b.date, b.time)) return 'That time is no longer available. Please pick another.'
  if (!purpose) return 'Please choose what the visit is for.'
  if (b.name.length < 2) return 'Please enter your name.'
  if (b.phone.replace(/\D/g, '').length < 10) return 'Please enter a valid phone number.'
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(b.email)) return 'Please enter a valid email address.'
  if (purpose.needsAddress && b.address.length < 5) return 'Please enter the address for the visit.'
  return b
}

/** Save the booking. Throws SlotTakenError if the slot is full or blocked (the script re-checks under a lock). */
export async function createBooking(input: BookingInput): Promise<Booking> {
  const booking: Booking = { ...input, id: randomId('BK-'), createdAt: new Date().toISOString() }
  if (sheetConfigured()) {
    try {
      await callScript({ action: 'book', booking, capacity: BOOKING.capacity })
    } catch (e) {
      if ((e as { code?: string }).code === 'TAKEN') throw new SlotTakenError()
      throw e
    }
    return booking
  }
  devOnly()
  if (isTaken(await getSchedule(booking.date, booking.date), booking.date, booking.time)) throw new SlotTakenError()
  const dev = await readDev()
  dev.bookings.push({ ...booking, status: 'Booked' })
  await writeDev(dev)
  return booking
}

/* ---------- Admin: block / unblock time ---------- */

/** Block one slot (time given) or the whole day (time null). */
export async function blockTime(date: DateKey, time: TimeKey | null, note: string): Promise<Block> {
  const block: Block = { id: randomId('BL-'), date, time, note: note.trim().slice(0, 200) }
  if (sheetConfigured()) {
    await callScript({ action: 'block', block })
    return block
  }
  devOnly()
  const dev = await readDev()
  dev.blocks.push(block)
  await writeDev(dev)
  return block
}

export async function unblockTime(id: string) {
  if (sheetConfigured()) return void (await callScript({ action: 'unblock', id }))
  devOnly()
  const dev = await readDev()
  dev.blocks = dev.blocks.filter((b) => b.id !== id)
  await writeDev(dev)
}

/* ---------- Emails ---------- */

const when = (b: Booking) => formatSlot(BOOKING, b.date, b.time)
const isAtFarm = (b: Booking) => b.purpose === 'farm'
const farmAddress = `${SITE.address.street}, ${SITE.address.city} ${SITE.address.pincode}`

function where(b: Booking) {
  if (isAtFarm(b)) return farmAddress
  if (b.purpose === 'call') return `We'll call you on ${b.phone}`
  return b.address
}

/** Calendar invite (.ics) so the visit lands in both calendars. */
function icsFor(b: Booking) {
  const start = slotToUtc(BOOKING.timeZone, b.date, b.time)
  const end = new Date(start.getTime() + BOOKING.slotMinutes * 60_000)
  const fmt = (d: Date) => d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '')
  const text = (v: string) => v.replace(/\\/g, '\\\\').replace(/[,;]/g, (c) => `\\${c}`).replace(/\r?\n/g, '\\n')
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Eco Plants Group//Booking//EN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${b.id}@ecoplantsgroup.in`,
    `DTSTAMP:${fmt(new Date())}`,
    `DTSTART:${fmt(start)}`,
    `DTEND:${fmt(end)}`,
    `SUMMARY:${text(`${purposeLabel(b.purpose)} – ${SITE.name}`)}`,
    `LOCATION:${text(where(b))}`,
    `DESCRIPTION:${text(`Booking ${b.id}\nName: ${b.name}\nPhone: ${b.phone}\nQuestions or changes: WhatsApp ${SITE.phone}`)}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n')
}

const row = (k: string, v: string) =>
  `<tr><td style="padding:8px 12px 8px 0;color:#7a6e66;vertical-align:top;white-space:nowrap">${k}</td><td style="padding:8px 0;color:#1c2420;white-space:pre-wrap">${v || '—'}</td></tr>`

const shell = (title: string, body: string) => `<div style="font-family:Helvetica,Arial,sans-serif;max-width:560px;margin:auto;color:#1c2420">
  <div style="border-bottom:3px solid #2f6b2f;padding-bottom:10px;margin-bottom:16px"><strong style="font-size:18px;color:#1f3a2b">${SITE.name}</strong></div>
  <h2 style="color:#1f3a2b;margin:0 0 12px">${title}</h2>${body}
  <p style="color:#888;font-size:12px;margin-top:24px">${SITE.name} · ${SITE.phone} · ${SITE.url.replace('https://', '')}</p></div>`

function ownerMail(b: Booking) {
  const wa = `https://wa.me/${b.phone.replace(/\D/g, '').replace(/^(\d{10})$/, '91$1')}`
  const html = shell(
    `📅 New booking – ${esc(when(b))}`,
    `<table style="border-collapse:collapse;font-size:14px">
      ${row('Visit', esc(purposeLabel(b.purpose)))}
      ${row('When', `<strong>${esc(when(b))}</strong>`)}
      ${row('Name', esc(b.name))}
      ${row('Phone', `${esc(b.phone)} · <a href="${esc(wa)}">WhatsApp</a>`)}
      ${row('Email', `<a href="mailto:${esc(b.email)}">${esc(b.email)}</a>`)}
      ${row('Address', esc(b.address))}
      ${row('Note', esc(b.note))}
      ${row('Booking ID', esc(b.id))}
    </table>
    <p style="font-size:13px;color:#555">Saved in the Bookings tab of your billing sheet. To free the slot, set its Status to "Cancelled".</p>`,
  )
  return { to: OWNER_EMAIL, replyTo: b.email, subject: `📅 Booking: ${oneLine(b.name, 60)} – ${when(b)}`, html }
}

function customerMail(b: Booking) {
  const change = waLink(`Hi ${SITE.name}, I'd like to change my booking ${b.id} (${when(b)}).`)
  const bring = isAtFarm(b)
    ? `<p style="font-size:14px">📍 <a href="${SITE.google.maps}">Get directions to our farm</a></p>`
    : ''
  const html = shell(
    `Your visit is booked 🌿`,
    `<p style="font-size:14px">Namaskara ${esc(b.name)}, thank you for booking with us.</p>
    <table style="border-collapse:collapse;font-size:14px">
      ${row('Visit', esc(purposeLabel(b.purpose)))}
      ${row('When', `<strong>${esc(when(b))}</strong>`)}
      ${row('Where', esc(where(b)))}
      ${row('Booking ID', esc(b.id))}
    </table>
    ${bring}
    <p style="font-size:14px">Our team will WhatsApp you before the visit. The calendar invite is attached.</p>
    <p style="font-size:14px">Need to change or cancel? <a href="${esc(change)}">WhatsApp us</a> or call ${SITE.phone}.</p>`,
  )
  return { to: b.email, replyTo: OWNER_EMAIL.split(',')[0].trim(), subject: `Booking confirmed – ${when(b)} | ${SITE.name}`, html }
}

/** Send the owner notification and the customer confirmation (with calendar invite). */
export async function sendBookingEmails(b: Booking) {
  const ics = icsFor(b)
  const invite = { filename: 'booking.ics', content: ics, contentType: 'text/calendar; charset=utf-8; method=PUBLISH' }
  const results = await Promise.allSettled([
    sendMail({ ...ownerMail(b), attachments: [invite] }),
    sendMail({ ...customerMail(b), attachments: [invite] }),
  ])
  results.forEach((r, i) => r.status === 'rejected' && console.error(`Booking email ${i ? 'customer' : 'owner'} failed:`, r.reason))
  return { owner: results[0].status === 'fulfilled', customer: results[1].status === 'fulfilled' }
}
