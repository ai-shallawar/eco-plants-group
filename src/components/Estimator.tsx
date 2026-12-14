'use client'

import { useState } from 'react'
import { SERVICES, waLink, type ServiceId } from '@/lib/constants'
import Link from 'next/link'
import { PhoneIcon, WhatsAppIcon } from './Icons'

const inr = (n: number) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n)

export function Estimator() {
  const [serviceId, setServiceId] = useState<ServiceId>('villa')
  const [area, setArea] = useState(1000)
  const service = SERVICES.find((s) => s.id === serviceId)!
  const low = area * service.rate.min
  const high = area * service.rate.max

  return (
    <div className="rounded-3xl bg-forest p-6 text-cream shadow-xl md:p-10">
      <p className="text-sm font-semibold uppercase tracking-wider text-leaf">Quick estimate</p>
      <h3 className="mt-2 text-2xl md:text-3xl">What will my garden cost?</h3>

      <label className="mt-6 block text-sm text-cream/70">Type of space</label>
      <div className="mt-2 flex flex-wrap gap-2">
        {SERVICES.map((s) => (
          <button
            key={s.id}
            onClick={() => setServiceId(s.id)}
            className={`rounded-full border px-4 py-2 text-sm transition ${
              s.id === serviceId ? 'border-leaf bg-leaf text-forest-deep font-semibold' : 'border-cream/20 hover:border-cream/50'
            }`}
          >
            {s.title}
          </button>
        ))}
      </div>

      <label htmlFor="area" className="mt-6 flex justify-between text-sm text-cream/70">
        <span>Area</span>
        <span className="font-semibold text-cream">{area.toLocaleString('en-IN')} sq ft</span>
      </label>
      <input
        id="area"
        type="range"
        min={100}
        max={10000}
        step={100}
        value={area}
        onChange={(e) => setArea(Number(e.target.value))}
        className="mt-3 w-full accent-[#76b83b]"
      />

      <div className="mt-6 rounded-2xl bg-cream/5 p-5">
        <p className="text-sm text-cream/60">Estimated range</p>
        <p className="mt-1 font-display text-3xl text-cream md:text-4xl">
          {inr(low)} – {inr(high)}
        </p>
        <p className="mt-1 text-xs text-cream/50">
          ₹{service.rate.min}–{service.rate.max} per sq ft. Final quote after a site visit (free within 5 km).
        </p>
      </div>

      <a
        href={waLink(
          `Hi Eco Plants Group, I'd like a quote for ${service.title} — about ${area} sq ft. Please arrange a site visit.`,
        )}
        target="_blank"
        rel="noopener"
        className="mt-6 flex items-center justify-center gap-2 rounded-full bg-leaf px-6 py-3.5 font-semibold text-forest-deep hover:bg-[#8bc853]"
      >
        <WhatsAppIcon /> Book site visit on WhatsApp
      </a>
      <Link
        href={`/book?service=landscaping&space=${serviceId}&area=${area}`}
        className="mt-3 flex items-center justify-center gap-2 rounded-full border border-cream/30 px-6 py-3.5 font-semibold text-cream hover:border-cream/60"
      >
        <PhoneIcon /> Book free phone consultation
      </Link>
    </div>
  )
}
