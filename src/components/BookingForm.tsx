'use client'

import { visitTrail } from '@/lib/consent'
import { useCallback, useEffect, useState } from 'react'
import { BookingPicker, formatSlot, formatTime, nowIn, parseDateKey, toDateKey, type BookingValue, type Taken } from '@/components/booking'
import { BOOKING, BOOKING_SERVICES, FREE_VISIT_KM, menuValueOf, needsSiteVisit, purposeOf, serviceOf, stepsFor, type BookingPurpose } from '@/lib/booking-config'
import { SITE, waLink } from '@/lib/constants'
import { CheckIcon, WhatsAppIcon } from './Icons'
import { ServicePrices, type PickAnswer } from './ServicePrices'

const field = 'mt-1 w-full rounded-xl border border-forest/15 bg-white px-4 py-3 text-ink outline-none focus:border-leaf focus:ring-2 focus:ring-leaf/30'

type Done = { id: string; date: string; time: string; purpose: BookingPurpose; service: string; emailed: { customer: boolean } }

/** Eco Plants booking form: the reusable picker + contact details + submit. `purpose` and `service` are shared with the steps strip (BookingSection). */
export function BookingForm({
  purpose,
  onPurposeChange,
  service,
  onServiceChange,
  initialPlants = [],
  initialLandscape = { types: [], extra: '' },
}: {
  purpose: BookingPurpose
  onPurposeChange: (p: BookingPurpose) => void
  service: string
  onServiceChange: (s: string) => void
  /** Plants ticked when the page opens (from the link) */
  initialPlants?: string[]
  /** Landscaping spaces and area filled in when the page opens (from the calculator's link) */
  initialLandscape?: PickAnswer
}) {
  const [mounted, setMounted] = useState(false)
  const [slot, setSlot] = useState<BookingValue>({ date: null, time: null })
  const [taken, setTaken] = useState<Taken>({})
  const [loading, setLoading] = useState(false)
  const [status, setStatus] = useState<'idle' | 'sending' | 'error'>('idle')
  const [error, setError] = useState('')
  const [done, setDone] = useState<Done | null>(null)
  const [landscape, setLandscape] = useState<PickAnswer>(initialLandscape)
  const [plants, setPlants] = useState<PickAnswer>({ types: initialPlants, extra: '' })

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

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!service) {
      setError('Please choose what you need help with.')
      setStatus('error')
      return
    }
    if (service === 'landscaping' && !landscape.types.length) {
      setError('Please choose at least one space.')
      setStatus('error')
      return
    }
    if (service === 'plants' && !plants.types.length) {
      setError('Please choose at least one plant.')
      setStatus('error')
      return
    }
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
        body: JSON.stringify({ ...data, purpose, service, gardenTypes: landscape.types, area: landscape.extra, plants: plants.types, plantQty: plants.extra, date: slot.date, time: slot.time, trail: visitTrail() }),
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

  /** Picking a service with no site visit (bulk plants) moves a site-visit booking back to a phone call. */
  const setService = (s: string) => {
    onServiceChange(s)
    if (!needsSiteVisit(s) && purpose === 'site') {
      onPurposeChange('consult')
      setSlot({ date: slot.date, time: null })
    }
  }

  const p = purposeOf(purpose)!
  const isVisit = purpose === 'site'
  const svc = serviceOf(service)

  if (done) {
    const dp = purposeOf(done.purpose)!
    return (
      <div className="rounded-3xl bg-white p-8 text-center shadow-sm" role="status">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-leaf-soft text-leaf-dark">
          <CheckIcon className="h-7 w-7" />
        </div>
        <h2 className="mt-4 text-2xl text-forest">Your {dp.label.toLowerCase()} is booked!</h2>
        <p className="mt-2 font-semibold text-forest">{formatSlot(BOOKING, done.date, done.time, dp.slots)}</p>
        <p className="mt-4 text-sm text-bark">
          {done.purpose === 'site' ? 'Our team will come to your site at this time.' : 'Our team will call you at this time.'}{' '}
          {done.emailed?.customer ? 'A confirmation with a calendar invite is on its way to your email. ' : ''}
          Booking ID: <b>{done.id}</b>
        </p>
        <div className="mx-auto mt-6 max-w-md rounded-2xl bg-cream p-5 text-left">
          <p className="text-sm font-semibold text-forest">After the {done.purpose === 'site' ? 'visit' : 'call'}</p>
          <ol start={dp.step + 2} className="mt-2 list-decimal space-y-1 pl-5 text-sm text-bark">
            {stepsFor(done.service).slice(dp.step + 1).map((s) => (
              <li key={s.title}>
                <b className="text-forest">{s.title}</b> – {s.text}
              </li>
            ))}
          </ol>
        </div>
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
        <legend className="font-display text-xl text-forest">1. Have you already spoken to our team?</legend>
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          {(
            [
              ['consult', 'No, I’m new', 'Book a phone consultation'],
              ['site', 'Yes, I’ve already called', needsSiteVisit(service) ? 'Book your site visit' : 'Not needed for bulk plants – we call you'],
            ] as const
          ).map(([value, title, sub]) => {
            const off = value === 'site' && !needsSiteVisit(service)
            return (
              <label
                key={value}
                className={`flex items-start gap-3 rounded-xl border px-4 py-3 transition ${
                  off
                    ? 'cursor-not-allowed border-forest/10 opacity-60'
                    : purpose === value
                      ? 'cursor-pointer border-forest bg-leaf-soft'
                      : 'cursor-pointer border-forest/15 hover:border-leaf'
                }`}
              >
              <input
                type="radio"
                name="purpose_choice"
                value={value}
                checked={purpose === value}
                disabled={off}
                onChange={() => {
                  onPurposeChange(value)
                  setSlot({ date: slot.date, time: null })
                }}
                className="mt-1 accent-forest"
              />
              <span>
                <span className="block text-sm font-semibold text-forest">{title}</span>
                <span className="block text-sm text-bark">{sub}</span>
              </span>
            </label>
            )
          })}
        </div>
        {isVisit && (
          <p className="mt-3 rounded-xl bg-cream px-4 py-3 text-sm text-bark">
            Site visits are <b className="text-forest">free within {FREE_VISIT_KM} km</b> of our farm. Visits beyond {FREE_VISIT_KM} km are chargeable.
          </p>
        )}
      </fieldset>

      <fieldset>
        <legend className="font-display text-xl text-forest">2. What do you need help with?</legend>
        <label className="relative mt-3 block text-sm font-medium text-forest">
          <span className="sr-only">Service</span>
          <select name="service_choice" required value={menuValueOf(service)} onChange={(e) => setService(e.target.value)} className={`${field} appearance-none pr-10`}>
            <option value="" disabled>
              Choose a service…
            </option>
            {BOOKING_SERVICES.filter((x) => x.menu).map((x) => (
              <option key={x.value} value={x.value}>
                {x.menu}
              </option>
            ))}
          </select>
          <svg viewBox="0 0 20 20" className="pointer-events-none absolute right-4 top-1/2 mt-0.5 h-5 w-5 -translate-y-1/2 text-forest" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
            <path d="m5 8 5 5 5-5" />
          </svg>
        </label>
        {svc?.prices && <ServicePrices box={svc.prices} choice={service} onChoice={setService} landscape={landscape} onLandscape={setLandscape} plants={plants} onPlants={setPlants} />}
      </fieldset>

      <fieldset>
        <legend className="font-display text-xl text-forest">3. Pick a time for your {isVisit ? 'site visit' : 'call'}</legend>
        <p className="mb-4 text-sm text-bark">
          {formatTime(BOOKING, `${String(BOOKING.startHour).padStart(2, '0')}:00`)} – {formatTime(BOOKING, `${BOOKING.endHour}:00`)}, every day.{' '}
          {isVisit ? 'Our team will come to your site at the time you pick.' : 'We’ll call you at the time you pick.'}
        </p>
        {mounted ? (
          <BookingPicker config={BOOKING} span={p.slots} value={slot} onChange={setSlot} taken={taken} loading={loading} onMonthChange={loadMonth} />
        ) : (
          <div className="h-80 animate-pulse rounded-2xl bg-sand/60" aria-hidden />
        )}
      </fieldset>

      <fieldset className="space-y-4">
        <legend className="font-display text-xl text-forest">4. Your details</legend>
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
        {isVisit ? (
          <label className="block text-sm font-medium text-forest">
            Full site address*
            <textarea name="address" required rows={2} autoComplete="street-address" className={field} placeholder="House / building, street, area, landmark" />
          </label>
        ) : (
          <label className="block text-sm font-medium text-forest">
            Site location / area <span className="font-normal text-bark">(optional)</span>
            <input name="address" autoComplete="address-level2" className={field} placeholder="E.g. Whitefield, Bengaluru" />
          </label>
        )}
        <label className="block text-sm font-medium text-forest">
          {svc?.noteRequired ? (
            'Tell us what you need*'
          ) : (
            <>
              What do you need? <span className="font-normal text-bark">(optional)</span>
            </>
          )}
          <textarea
            name="note"
            rows={3}
            required={svc?.noteRequired}
            className={field}
            placeholder={svc?.notePrompt || 'E.g. garden size in sq ft, number of pots, what you’d like done…'}
          />
        </label>
        {/* Spam trap – hidden from people */}
        <input name="company_site" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
      </fieldset>

      {slot.date && slot.time && (
        <p className="rounded-xl bg-leaf-soft px-4 py-3 text-sm text-forest">
          {p.label}
          {svc ? ` – ${svc.label}` : ''} on <b>{formatSlot(BOOKING, slot.date, slot.time, p.slots)}</b>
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
        {status === 'sending' ? 'Booking…' : `Book ${p.label.toLowerCase()}`}
      </button>
    </form>
  )
}
