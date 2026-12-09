'use client'

import Link from 'next/link'
import { useCallback, useEffect, useState } from 'react'
import { addDays, daySlots, formatDate, formatTime, nowIn, timeToMinutes, type DateKey, type TimeKey } from '@/components/booking/slots'
import { BOOKING } from '@/lib/booking-config'
import type { Block, Schedule, ScheduledBooking } from '@/lib/booking-server'

const DAYS = 14

/** Admin: see the next two weeks slot by slot; tap to block or unblock. */
export function BookingsAdmin({ email }: { email: string }) {
  const [start, setStart] = useState<DateKey | null>(null)
  const [data, setData] = useState<Schedule | null>(null)
  const [note, setNote] = useState('')
  const [busy, setBusy] = useState('') // key of the slot/day being saved
  const [error, setError] = useState('')

  const load = useCallback(async (from: DateKey) => {
    setError('')
    const res = await fetch(`/api/booking/admin?from=${from}&to=${addDays(from, DAYS - 1)}`, { cache: 'no-store' })
    const out = await res.json().catch(() => ({}))
    if (res.status === 401) return window.location.assign('/billing')
    if (!res.ok) return setError(out.error ?? 'Could not load bookings.')
    setData(out)
  }, [])

  // Dates depend on "today" in India time, so work them out in the browser.
  useEffect(() => {
    const today = nowIn(BOOKING.timeZone).date
    setStart(today)
    load(today)
  }, [load])

  async function send(key: string, body: Record<string, unknown>) {
    if (!start) return
    setBusy(key)
    setError('')
    try {
      const res = await fetch('/api/booking/admin', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
      const out = await res.json().catch(() => ({}))
      if (!res.ok) setError(out.error ?? 'Could not save. Please try again.')
      await load(start)
    } finally {
      setBusy('')
    }
  }

  const block = (date: DateKey, time: TimeKey | null) => send(`${date} ${time ?? 'day'}`, { action: 'block', date, time, note })
  const unblock = (b: Block) => send(`${b.date} ${b.time ?? 'day'}`, { action: 'unblock', id: b.id })

  function move(days: number) {
    if (!start) return
    const today = nowIn(BOOKING.timeZone).date
    const next = addDays(start, days) < today ? today : addDays(start, days)
    setStart(next)
    setData(null)
    load(next)
  }

  const dates = start ? Array.from({ length: DAYS }, (_, i) => addDays(start, i)) : []
  const today = start ? nowIn(BOOKING.timeZone).date : ''

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 md:px-6 md:py-10">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl text-forest md:text-3xl">Bookings</h1>
          <p className="text-xs text-bark">
            {email} · <Link href="/billing" className="underline">Billing</Link>
          </p>
        </div>
        <div className="flex gap-2">
          <button type="button" onClick={() => move(-DAYS)} disabled={!start || start <= today} className="rounded-full border border-forest/15 bg-white px-4 py-2 text-sm font-semibold text-forest disabled:opacity-40">
            ← Earlier
          </button>
          <button type="button" onClick={() => move(DAYS)} className="rounded-full border border-forest/15 bg-white px-4 py-2 text-sm font-semibold text-forest">
            Later →
          </button>
        </div>
      </div>

      <div className="mt-5 rounded-2xl bg-white p-4 text-sm text-forest shadow-sm">
        <p>
          <b>Tap a free time to block it</b> (e.g. a WhatsApp or phone customer, site work). Tap a blocked time to free it again. Customers see blocked times as
          booked. Sunday is the weekly off.
        </p>
        <label className="mt-3 block font-medium">
          Note for new blocks <span className="font-normal text-bark">(optional)</span>
          <input
            value={note}
            onChange={(e) => setNote(e.target.value)}
            maxLength={200}
            placeholder="e.g. Mr Rao – WhatsApp, or Team at site"
            className="mt-1 w-full rounded-xl border border-forest/15 px-3 py-2 outline-none focus:border-leaf focus:ring-2 focus:ring-leaf/30"
          />
        </label>
        <Legend />
      </div>

      {error && (
        <p className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">
          {error}
        </p>
      )}

      {!data ? (
        <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }, (_, i) => (
            <div key={i} className="h-64 animate-pulse rounded-2xl bg-sand/60" />
          ))}
        </div>
      ) : (
        <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {dates.map((d) => (
            <Day key={d} date={d} data={data} busy={busy} onBlock={block} onUnblock={unblock} />
          ))}
        </div>
      )}
    </div>
  )
}

function Day({
  date,
  data,
  busy,
  onBlock,
  onUnblock,
}: {
  date: DateKey
  data: Schedule
  busy: string
  onBlock: (d: DateKey, t: TimeKey | null) => void
  onUnblock: (b: Block) => void
}) {
  const weeklyOff = BOOKING.closedWeekdays.includes(new Date(`${date}T00:00:00Z`).getUTCDay())
  const dayBlock = data.blocks.find((b) => b.date === date && b.time === null)
  const bookings = data.bookings.filter((b) => b.date === date)
  const label = formatDate(BOOKING, date, { weekday: 'short', day: 'numeric', month: 'short' })

  if (weeklyOff)
    return (
      <section className="flex items-center justify-between rounded-2xl bg-sand/50 px-4 py-3 text-sm text-bark">
        <span className="font-semibold">{label}</span> Weekly off
      </section>
    )

  return (
    <section className={`rounded-2xl p-4 shadow-sm ${dayBlock ? 'bg-red-50' : 'bg-white'}`}>
      <div className="mb-3 flex items-center justify-between gap-2">
        <h2 className="font-semibold text-forest">{label}</h2>
        {dayBlock ? (
          <button
            type="button"
            disabled={!dayBlock.id || !!busy}
            onClick={() => onUnblock(dayBlock)}
            className="rounded-full bg-red-600 px-3 py-1.5 text-xs font-semibold text-white disabled:opacity-50"
            title={dayBlock.id ? '' : 'Added in the sheet – remove it there'}
          >
            {busy === `${date} day` ? 'Saving…' : 'Day blocked · Unblock'}
          </button>
        ) : (
          <button
            type="button"
            disabled={!!busy}
            onClick={() => onBlock(date, null)}
            className="rounded-full border border-forest/20 px-3 py-1.5 text-xs font-semibold text-forest hover:bg-sand disabled:opacity-50"
          >
            {busy === `${date} day` ? 'Saving…' : 'Block whole day'}
          </button>
        )}
      </div>
      {dayBlock?.note && <p className="mb-2 text-xs text-red-700">{dayBlock.note}</p>}
      {dayBlock && bookings.length > 0 && (
        <p className="mb-2 text-xs font-semibold text-red-700">⚠ {bookings.length} customer booking(s) on this day – please contact them.</p>
      )}

      <div className="grid grid-cols-1 gap-1.5">
        {daySlots(BOOKING).map((t) => (
          <Slot key={t} date={date} time={t} data={data} dayBlocked={!!dayBlock} busy={busy === `${date} ${t}`} disabled={!!busy} onBlock={onBlock} onUnblock={onUnblock} />
        ))}
      </div>
    </section>
  )
}

function Slot({
  date,
  time,
  data,
  dayBlocked,
  busy,
  disabled,
  onBlock,
  onUnblock,
}: {
  date: DateKey
  time: TimeKey
  data: Schedule
  dayBlocked: boolean
  busy: boolean
  disabled: boolean
  onBlock: (d: DateKey, t: TimeKey | null) => void
  onUnblock: (b: Block) => void
}) {
  const label = formatTime(BOOKING, time)
  const booked: ScheduledBooking[] = data.bookings.filter((b) => b.date === date && b.time === time)
  const blocked = data.blocks.find((b) => b.date === date && b.time === time)
  const now = nowIn(BOOKING.timeZone)
  const past = date < now.date || (date === now.date && timeToMinutes(time) < now.minutes)
  const row = 'flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left text-sm'

  if (booked.length)
    return (
      <div className={`${row} bg-leaf-soft text-forest`}>
        <span className="w-16 shrink-0 font-semibold">{label}</span>
        <span className="min-w-0 flex-1 truncate">
          <b>{booked[0].name}</b> · {booked[0].purpose}
        </span>
        <a href={`tel:${booked[0].phone}`} className="shrink-0 text-xs font-semibold text-leaf-dark underline">
          Call
        </a>
      </div>
    )

  if (blocked)
    return (
      <button
        type="button"
        disabled={disabled || !blocked.id}
        onClick={() => onUnblock(blocked)}
        title={blocked.id ? 'Tap to free this time' : 'Added in the sheet – remove it there'}
        className={`${row} bg-red-100 text-red-800 hover:bg-red-200 disabled:cursor-not-allowed`}
      >
        <span className="w-16 shrink-0 font-semibold">{label}</span>
        <span className="min-w-0 flex-1 truncate">{busy ? 'Saving…' : `Blocked${blocked.note ? ` · ${blocked.note}` : ''}`}</span>
        {blocked.id && !busy && <span className="shrink-0 text-xs font-semibold underline">Unblock</span>}
      </button>
    )

  if (past || dayBlocked)
    return (
      <div className={`${row} text-bark/60`}>
        <span className="w-16 shrink-0 font-semibold">{label}</span>
        <span>{dayBlocked ? 'Blocked (whole day)' : 'Past'}</span>
      </div>
    )

  return (
    <button type="button" disabled={disabled} onClick={() => onBlock(date, time)} className={`${row} border border-forest/10 text-forest hover:border-red-300 hover:bg-red-50 disabled:opacity-60`}>
      <span className="w-16 shrink-0 font-semibold">{label}</span>
      <span className="flex-1 text-bark">{busy ? 'Saving…' : 'Free'}</span>
      {!busy && <span className="shrink-0 text-xs font-semibold text-red-700">Block</span>}
    </button>
  )
}

function Legend() {
  const item = (cls: string, text: string) => (
    <span className="flex items-center gap-1.5">
      <span className={`h-3 w-3 rounded ${cls}`} /> {text}
    </span>
  )
  return (
    <div className="mt-3 flex flex-wrap gap-4 text-xs text-bark">
      {item('border border-forest/20 bg-white', 'Free')}
      {item('bg-leaf-soft', 'Customer booking')}
      {item('bg-red-100', 'Blocked')}
    </div>
  )
}
