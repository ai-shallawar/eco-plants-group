'use client'

import Link from 'next/link'
import { useState } from 'react'
import { visitTrail } from '@/lib/consent'
import { CARE_SERVICES, PLANTS, SERVICES, waLink } from '@/lib/constants'
import { GIFT_MIN, GIFT_OCCASIONS, GIFT_PLANTS } from '@/lib/gifting'
import { CheckIcon, WhatsAppIcon } from './Icons'

type Kind = 'landscaping' | 'plants' | 'gifts'

const field =
  'mt-1 w-full rounded-xl border border-forest/15 bg-white px-4 py-3 text-ink outline-none focus:border-leaf focus:ring-2 focus:ring-leaf/30'

export function EnquiryForm({ defaultKind = 'landscaping' }: { defaultKind?: Kind }) {
  const [kind, setKind] = useState<Kind>(defaultKind)
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle')

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const data = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>
    setStatus('sending')
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...data, kind, trail: visitTrail() }),
      })
      setStatus(res.ok ? 'sent' : 'error')
    } catch {
      setStatus('error')
    }
  }

  if (status === 'sent') {
    return (
      <div className="rounded-3xl bg-white p-8 text-center shadow-sm">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-leaf-soft text-leaf-dark">
          <CheckIcon className="h-7 w-7" />
        </div>
        <h3 className="mt-4 text-2xl text-forest">Thank you!</h3>
        <p className="mt-2 text-bark">We&apos;ll call you back within one working day.</p>
      </div>
    )
  }

  return (
    <form onSubmit={onSubmit} className="rounded-3xl bg-white p-6 shadow-sm md:p-8">
      {/* Spam trap: hidden from people, bots fill it in */}
      <input type="text" name="company_site" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" />
      <div className="grid grid-cols-3 gap-1 rounded-full bg-cream p-1">
        {(
          [
            ['landscaping', 'Landscaping'],
            ['plants', 'Bulk plants'],
            ['gifts', 'Gifts'],
          ] as const
        ).map(([k, label]) => (
          <button
            type="button"
            key={k}
            onClick={() => setKind(k)}
            className={`rounded-full py-2.5 text-sm font-semibold transition ${
              kind === k ? 'bg-forest text-cream' : 'text-forest'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <label className="text-sm font-medium text-forest">
          Name*
          <input name="name" required className={field} autoComplete="name" />
        </label>
        <label className="text-sm font-medium text-forest">
          Phone / WhatsApp*
          <input name="phone" required type="tel" className={field} autoComplete="tel" />
        </label>

        {kind === 'landscaping' ? (
          <>
            <label className="text-sm font-medium text-forest">
              Type of space
              <select name="projectType" className={field}>
                {SERVICES.map((s) => (
                  <option key={s.id}>{s.title}</option>
                ))}
                <optgroup label="Garden care">
                  {CARE_SERVICES.map((c) => (
                    <option key={c.id}>{c.title}</option>
                  ))}
                </optgroup>
              </select>
            </label>
            <label className="text-sm font-medium text-forest">
              Approx. area (sq ft)
              <input name="areaSqFt" inputMode="numeric" className={field} />
            </label>
          </>
        ) : (
          <>
            <label className="text-sm font-medium text-forest">
              Plant
              <select key={kind} name="plant" className={field}>
                {(kind === 'gifts' ? GIFT_PLANTS : PLANTS).map((p) => (
                  <option key={p.id}>{p.name}</option>
                ))}
                <option>Mixed / not sure</option>
              </select>
            </label>
            <label className="text-sm font-medium text-forest">
              Quantity
              <input name="quantity" inputMode="numeric" placeholder={kind === 'gifts' ? `From ${GIFT_MIN}` : 'e.g. 100'} className={field} />
            </label>
            {kind === 'gifts' && (
              <label className="text-sm font-medium text-forest sm:col-span-2">
                Occasion
                <select name="occasion" className={field}>
                  {GIFT_OCCASIONS.map((o) => (
                    <option key={o}>{o}</option>
                  ))}
                </select>
              </label>
            )}
          </>
        )}

        <label className="text-sm font-medium text-forest sm:col-span-2">
          Location & details
          <textarea name="message" rows={3} className={field} placeholder={kind === 'gifts' ? 'Delivery place, date, Classic or Premium pack…' : 'Area / city, sizes, timeline…'} />
        </label>
      </div>

      <button
        disabled={status === 'sending'}
        className="mt-6 w-full rounded-full bg-forest py-3.5 font-semibold text-cream hover:bg-forest-deep disabled:opacity-60"
      >
        {status === 'sending' ? 'Sending…' : kind === 'plants' ? 'Get bulk price' : kind === 'gifts' ? 'Get gift price' : 'Get free estimate'}
      </button>

      {status === 'error' && (
        <p className="mt-3 text-center text-sm text-red-700">
          Couldn&apos;t send right now.{' '}
          <a href={waLink('Hi Eco Plants Group, I have an enquiry.')} className="underline" target="_blank" rel="noopener">
            Message us on WhatsApp instead
          </a>
          .
        </p>
      )}

      <p className="mt-4 flex items-center justify-center gap-2 text-xs text-bark">
        <WhatsAppIcon className="h-4 w-4 text-[#25D366]" /> Faster? WhatsApp us — we reply in minutes.
      </p>
      <p className="mt-2 text-center text-xs text-bark/80">
        We use your details to help with your enquiry.{' '}
        <Link href="/privacy" className="underline hover:text-forest">
          Privacy policy
        </Link>
      </p>
    </form>
  )
}
