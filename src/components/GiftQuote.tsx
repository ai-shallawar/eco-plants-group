'use client'

import { useState } from 'react'
import { SITE, waLink } from '@/lib/constants'
import { GIFT_MIN, GIFT_OCCASIONS, GIFT_PACKS, GIFT_PLANTS } from '@/lib/gifting'
import { WhatsAppIcon } from './Icons'

const field =
  'mt-1 w-full rounded-xl border border-forest/15 bg-white px-4 py-3 text-ink outline-none focus:border-leaf focus:ring-2 focus:ring-leaf/30'
const chip = (on: boolean) =>
  `rounded-full border px-4 py-2.5 text-sm font-semibold transition ${on ? 'border-forest bg-forest text-cream' : 'border-forest/15 bg-white text-forest hover:border-forest'}`

const QUANTITIES = [GIFT_MIN, 100, 250, 500]
const day = (iso: string) => new Date(`${iso}T00:00`).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })

/** Builds one clear message with the whole order in it. Nothing is stored or bought here: we reply with a quotation. */
export function GiftQuote() {
  const [plants, setPlants] = useState<string[]>([])
  const [pack, setPack] = useState<string>(GIFT_PACKS[0].name)
  const [qty, setQty] = useState('100')
  const [occasion, setOccasion] = useState('')
  const [date, setDate] = useState('')

  const few = qty !== '' && Number(qty) < GIFT_MIN
  const toggle = (name: string) => setPlants((p) => (p.includes(name) ? p.filter((x) => x !== name) : [...p, name]))
  const lines = [
    'Hi Eco Plants Hub, please send a quotation for gift plants.',
    `Plants: ${plants.join(', ') || 'please suggest'}`,
    `Pack: ${pack}`,
    `Quantity: ${qty || 'not decided'}`,
    occasion && `Occasion: ${occasion}`,
    date && `Needed by: ${day(date)}`,
  ]
    .filter(Boolean)
    .join('\n')

  return (
    <div className="rounded-3xl bg-white p-6 text-ink shadow-sm md:p-8">
      <fieldset>
        <legend className="text-sm font-medium text-forest">Plants (pick one or more)</legend>
        <div className="mt-2 flex flex-wrap gap-2">
          {GIFT_PLANTS.map((p) => (
            <button key={p.id} type="button" aria-pressed={plants.includes(p.name)} onClick={() => toggle(p.name)} className={chip(plants.includes(p.name))}>
              {p.name}
            </button>
          ))}
        </div>
      </fieldset>

      <fieldset className="mt-6">
        <legend className="text-sm font-medium text-forest">Pack</legend>
        <div className="mt-2 flex flex-wrap gap-2">
          {GIFT_PACKS.map((p) => (
            <button key={p.id} type="button" aria-pressed={pack === p.name} onClick={() => setPack(p.name)} className={chip(pack === p.name)}>
              {p.name}
            </button>
          ))}
        </div>
      </fieldset>

      <div className="mt-6">
        <label className="text-sm font-medium text-forest">
          How many?
          <input
            inputMode="numeric"
            value={qty}
            onChange={(e) => setQty(e.target.value.replace(/\D/g, '').slice(0, 6))}
            aria-describedby="gift-min"
            className={field}
          />
        </label>
        <div className="mt-2 flex flex-wrap gap-2">
          {QUANTITIES.map((n) => (
            <button key={n} type="button" aria-pressed={qty === String(n)} onClick={() => setQty(String(n))} className={chip(qty === String(n))}>
              {n}
            </button>
          ))}
        </div>
        <p id="gift-min" className={`mt-2 text-sm ${few ? 'font-semibold text-forest' : 'text-bark'}`}>
          The smallest gift order is {GIFT_MIN} plants.
        </p>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <label className="text-sm font-medium text-forest">
          Occasion
          <select value={occasion} onChange={(e) => setOccasion(e.target.value)} className={field}>
            <option value="">Choose…</option>
            {GIFT_OCCASIONS.map((o) => (
              <option key={o}>{o}</option>
            ))}
          </select>
        </label>
        <label className="text-sm font-medium text-forest">
          Needed by
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className={field} />
        </label>
      </div>

      <a
        href={waLink(lines)}
        target="_blank"
        rel="noopener"
        className="mt-6 flex items-center justify-center gap-2 rounded-full bg-forest py-3.5 font-semibold text-cream hover:bg-forest-deep"
      >
        <WhatsAppIcon /> Get my gift price
      </a>
      <p className="mt-3 text-center text-sm text-bark">
        Prefer email?{' '}
        <a
          href={`mailto:${SITE.email}?subject=${encodeURIComponent('Gift plants quotation')}&body=${encodeURIComponent(lines)}`}
          className="font-semibold text-forest underline underline-offset-4"
        >
          Send it to {SITE.email}
        </a>
      </p>
    </div>
  )
}
