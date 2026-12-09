'use client'

import { useCallback, useEffect, useState } from 'react'
import { BookingPicker, formatSlot, formatTime, nowIn, parseDateKey, toDateKey, type BookingValue, type Taken } from '@/components/booking'
import { BOOKING, BOOKING_PURPOSES, purposeLabel, type BookingPurpose } from '@/lib/booking-config'
import { SITE, waLink } from '@/lib/constants'
import { CheckIcon, WhatsAppIcon } from './Icons'

const field =
  'mt-1 w-full rounded-xl border border-forest/15 bg-white px-4 py-3 text-ink outline-none focus:border-leaf focus:ring-2 focus:ring-leaf/30'

type Done = { id: string; date: string; time: string; purpose: string; emailed: { customer: boolean } }

/** Eco Plants booking form: the reusable picker + contact details + submit. */
export function BookingForm() {
  const [mounted, setMounted] = useState(false)
  const [slot, setSlot] = useState<BookingValue>({ date: null, time: null })
  const [taken, setTaken] = useState<Taken>({})
  const [loading, setLoading] = useState(false)
  const [purpose, setPurpose] = useState<BookingPurpose>('farm')
  const [status, setStatus] = useState<'idle' | 'sending' | 'error'>('idle')
  const [error, setError] = useState('')
  const [done, setDone] = useState<Done | null>(null)

  const loadMonth = useCallback(async (y: number, m: number) => {
    setLoading(true)
    try {
      const last = new Date(Date.UTC(y, m, 0)).getUTCDate()
      const res = await fetch(`/api/booking?from=${toDateKey(y, m, 1)}&to=${toDateKey(y, m, last)}`, { cache: 'no-store' })
      const data = await res.json()
      if (res.ok) setTaken((t) => ({ ...t, ...data.taken }))
    } finally {
      setLoading(false)
    }
  }, [])

  // Slots depend on the current time, so render the picker only in the browser (no hydration mismatch).
  useEffect(() => {
    setMounted(true)
    const { y, m } = parseDateKey(nowIn(BOOKING.timeZone).date)
    loadMonth(y, m)
  }, [loadMonth])

  const needsAddress = BOOKING_PURPOSES.find((p) => p.value === purpose)?.needsAddress

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!slot.date || !slot.time) {
      setError('Please pick a date and time above.')
      setStatus('error')
      return
    }
    const data = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>
    setStatus('sending')
    setError('')
    try {
      const res = await fetch('/api/booking', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...data, purpose, date: slot.date, time: slot.time }),
      })
      const out = await res.json().catch(() => ({}))
      if (res.ok && out.booking) {
        setDone({ ...out.booking, emailed: out.emailed })
        return
      }
      if (out.taken) {
        setTaken((t) => ({ ...t, [slot.date!]: [...(t[slot.date!] ?? []), slot.time!] }))
        setSlot({ date: slot.date, time: null })
      }
      setError(out.error ?? 'Something went wrong. Please try again.')
      setStatus('error')
    } catch {
      setError('Could not connect. Please check your internet and try again.')
      setStatus('error')
    }
  }

  if (done) {
    return (
      <div className="rounded-3xl bg-white p-8 text-center shadow-sm" role="status">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-leaf-soft text-leaf-dark">
          <CheckIcon className="h-7 w-7" />
        </div>
        <h2 className="mt-4 text-2xl text-forest">You&apos;re booked!</h2>
        <p className="mt-2 font-semibold text-forest">{formatSlot(BOOKING, done.date, done.time)}</p>
        <p className="text-bark">{purposeLabel(done.purpose)}</p>
        <p className="mt-4 text-sm text-bark">
          {done.emailed?.customer ? 'A confirmation with a calendar invite is on its way to your email. ' : ''}
          Our team will WhatsApp you before the visit. Booking ID: <b>{done.id}</b>
        </p>
        <a
          href={waLink(`Hi ${SITE.name}, I'd like to change my booking ${done.id}.`)}
          target="_blank"
          rel="noopener"
          className="mt-6 inline-flex items-center gap-2 rounded-full border border-forest/15 px-5 py-3 text-sm font-semibold text-forest"
        >
          <WhatsAppIcon className="h-4 w-4" /> Need to change it? WhatsApp us
        </a>
      </div>
    )
  }

  return (
    <form onSubmit={onSubmit} className="space-y-6 rounded-3xl bg-white p-5 shadow-sm sm:p-8" noValidate>
      <fieldset>
        <legend className="font-display text-xl text-forest">1. What is the visit for?</legend>
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          {BOOKING_PURPOSES.map((p) => (
            <label
              key={p.value}
              className={`flex cursor-pointer items-center gap-3 rounded-xl border px-4 py-3 text-sm font-medium transition ${
                purpose === p.value ? 'border-forest bg-leaf-soft text-forest' : 'border-forest/15 text-ink hover:border-leaf'
              }`}
            >
              <input type="radio" name="purpose_choice" value={p.value} checked={purpose === p.value} onChange={() => setPurpose(p.value)} className="accent-forest" />
              {p.label}
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend className="font-display text-xl text-forest">2. Pick a date &amp; time</legend>
        <p className="mb-4 text-sm text-bark">
          {formatTime(BOOKING, `${String(BOOKING.startHour).padStart(2, '0')}:00`)} – {formatTime(BOOKING, `${BOOKING.endHour}:00`)}, {BOOKING.slotMinutes}-minute slots.
        </p>
        {mounted ? (
          <BookingPicker config={BOOKING} value={slot} onChange={setSlot} taken={taken} loading={loading} onMonthChange={loadMonth} />
        ) : (
          <div className="h-80 animate-pulse rounded-2xl bg-sand/60" aria-hidden />
        )}
      </fieldset>

      <fieldset className="space-y-4">
        <legend className="font-display text-xl text-forest">3. Your details</legend>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block text-sm font-medium text-forest">
            Name*
            <input name="name" required autoComplete="name" className={field} />
          </label>
          <label className="block text-sm font-medium text-forest">
            Phone / WhatsApp*
            <input name="phone" required type="tel" inputMode="tel" autoComplete="tel" className={field} />
          </label>
        </div>
        <label className="block text-sm font-medium text-forest">
          Email* <span className="font-normal text-bark">(for your confirmation)</span>
          <input name="email" required type="email" autoComplete="email" className={field} />
        </label>
        {needsAddress && (
          <label className="block text-sm font-medium text-forest">
            Address for the visit*
            <textarea name="address" required rows={2} autoComplete="street-address" className={field} />
          </label>
        )}
        <label className="block text-sm font-medium text-forest">
          Anything we should know? <span className="font-normal text-bark">(optional)</span>
          <textarea name="note" rows={3} className={field} placeholder="E.g. balcony garden, 20 pots to repot, plants you're looking for…" />
        </label>
        {/* Spam trap – hidden from people */}
        <input name="company_site" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
      </fieldset>

      {slot.date && slot.time && (
        <p className="rounded-xl bg-leaf-soft px-4 py-3 text-sm text-forest">
          <b>{purposeLabel(purpose)}</b> on <b>{formatSlot(BOOKING, slot.date, slot.time)}</b>
        </p>
      )}
      {status === 'error' && error && (
        <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">
          {error}
        </p>
      )}
      <button
        type="submit"
        disabled={status === 'sending'}
        className="w-full rounded-full bg-forest px-6 py-4 font-semibold text-cream transition hover:bg-forest-deep disabled:opacity-60"
      >
        {status === 'sending' ? 'Booking…' : 'Confirm booking'}
      </button>
    </form>
  )
}
