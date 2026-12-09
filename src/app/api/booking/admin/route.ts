import { cookies } from 'next/headers'
import { NextRequest } from 'next/server'
import { addDays, daySlots, nowIn } from '@/components/booking/slots'
import { readSession, SESSION_COOKIE } from '@/lib/billing-server'
import { BOOKING } from '@/lib/booking-config'
import { blockTime, getSchedule, unblockTime } from '@/lib/booking-server'

/* Admin only (same sign-in as billing): see bookings and block / unblock time. */

const isDate = (v: unknown): v is string => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v)
const signedIn = async () => readSession((await cookies()).get(SESSION_COOKIE)?.value)
const denied = () => Response.json({ error: 'Please sign in again.' }, { status: 401 })

/** GET ?from=&to= → bookings (with names) and blocks. Max 62 days at a time. */
export async function GET(req: NextRequest) {
  if (!(await signedIn())) return denied()
  const today = nowIn(BOOKING.timeZone).date
  const sp = req.nextUrl.searchParams
  const from = isDate(sp.get('from')) ? sp.get('from')! : today
  const to = isDate(sp.get('to')) && sp.get('to')! >= from && sp.get('to')! <= addDays(from, 62) ? sp.get('to')! : addDays(from, 13)
  try {
    return Response.json(await getSchedule(from, to), { headers: { 'Cache-Control': 'no-store' } })
  } catch (e) {
    console.error('Booking admin schedule error:', e)
    return Response.json({ error: 'Could not load bookings from the sheet.' }, { status: 502 })
  }
}

/** POST { action: 'block', date, time|null, note } or { action: 'unblock', id }. */
export async function POST(req: NextRequest) {
  if (!(await signedIn())) return denied()
  const body = await req.json().catch(() => null)
  try {
    if (body?.action === 'block') {
      const today = nowIn(BOOKING.timeZone).date
      if (!isDate(body.date) || body.date < today || body.date > addDays(today, 365)) return Response.json({ error: 'Pick a date from today on.' }, { status: 400 })
      const time = body.time ?? null
      if (time !== null && !daySlots(BOOKING).includes(time)) return Response.json({ error: 'Unknown time slot.' }, { status: 400 })
      const block = await blockTime(body.date, time, String(body.note ?? ''))
      return Response.json({ ok: true, block })
    }
    if (body?.action === 'unblock' && typeof body.id === 'string' && /^BL-[A-Z2-9]{6}$/.test(body.id)) {
      await unblockTime(body.id)
      return Response.json({ ok: true })
    }
    return Response.json({ error: 'Bad request' }, { status: 400 })
  } catch (e) {
    console.error('Booking admin error:', e)
    return Response.json({ error: 'Could not update the sheet. Please try again.' }, { status: 502 })
  }
}
