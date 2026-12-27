import { after, NextRequest } from 'next/server'
import { addDays, formatSlot, nowIn } from '@/components/booking/slots'
import { BOOKING, purposeLabel, serviceOf } from '@/lib/booking-config'
import { createBooking, getTaken, sendBookingEmails, SlotTakenError, validateBooking } from '@/lib/booking-server'
import { sendToHq, trailOf } from '@/lib/hq'

const isDate = (v: string | null): v is string => !!v && /^\d{4}-\d{2}-\d{2}$/.test(v)

/** GET /api/booking?from=YYYY-MM-DD&to=YYYY-MM-DD → which slots are full (no personal details). */
export async function GET(req: NextRequest) {
  const today = nowIn(BOOKING.timeZone).date
  const sp = req.nextUrl.searchParams
  const from = isDate(sp.get('from')) && sp.get('from')! > today ? sp.get('from')! : today
  const max = addDays(today, BOOKING.daysAhead)
  const to = isDate(sp.get('to')) && sp.get('to')! < max ? sp.get('to')! : max
  try {
    return Response.json({ taken: await getTaken(from, to) }, { headers: { 'Cache-Control': 'no-store' } })
  } catch (e) {
    console.error('Booking availability error:', e)
    return Response.json({ error: 'Could not load available times.' }, { status: 502 })
  }
}

/** POST /api/booking → save the booking and email the owner and the customer. */
export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null)
  if (!body || typeof body !== 'object') return Response.json({ error: 'Bad request' }, { status: 400 })
  // Spam trap: bots fill hidden fields. Pretend success, save nothing.
  if (body.company_site) return Response.json({ ok: true })

  const input = validateBooking(body)
  if (typeof input === 'string') return Response.json({ error: input }, { status: 400 })

  try {
    const booking = await createBooking(input)
    const inHq = sendToHq(req, {
      name: booking.name,
      phone: booking.phone,
      email: booking.email,
      wants: (booking.service && serviceOf(booking.service)?.label) || 'Booking',
      facts: [
        [purposeLabel(booking.purpose), formatSlot(BOOKING, booking.date, booking.time)],
        ['Address', booking.address],
        ['Booking ID', booking.id],
      ],
      message: booking.note,
      address: booking.address,
      visit: booking.purpose === 'site' ? `${booking.date}T${booking.time}` : undefined,
      trail: trailOf(req, body.trail),
    })
    after(() => inHq)
    const emailed = await sendBookingEmails(booking)
    return Response.json({ ok: true, booking: { id: booking.id, date: booking.date, time: booking.time, purpose: booking.purpose }, emailed })
  } catch (e) {
    if (e instanceof SlotTakenError) return Response.json({ error: 'Sorry, that time was just taken. Please pick another.', taken: true }, { status: 409 })
    console.error('Booking error:', e)
    return Response.json({ error: 'Could not save your booking. Please try again or WhatsApp us.' }, { status: 502 })
  }
}
