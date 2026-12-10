'use client'

import Link from 'next/link'
import { useMemo, useState } from 'react'
import {
  blankDoc,
  computeTotals,
  DEFAULT_NEXT_STEPS,
  DEFAULT_NOT_INCLUDED,
  DOC_LABELS,
  HOME_FARM_OPTIONS,
  PRESETS,
  rupees,
  TERMS,
  whatsappMessage,
  type BillDoc,
  type DocType,
  type Line,
} from '@/lib/billing'
import { DocView } from './DocView'
import { ExportButtons } from './ExportButtons'

const field =
  'mt-1 w-full rounded-xl border border-forest/15 bg-white px-3 py-2.5 text-[15px] text-ink outline-none focus:border-leaf focus:ring-2 focus:ring-leaf/30'
const label = 'block text-sm font-medium text-forest'
const card = 'rounded-2xl border border-forest/10 bg-white p-4 md:p-5'

const groups = Array.from(new Set(PRESETS.map((p) => p.group)))
const lines2text = (a: string[]) => a.join('\n')
const text2lines = (s: string) => s.split('\n').map((x) => x.trim()).filter(Boolean)

/** Switching type keeps the customer and items, and resets the type-specific defaults. */
function retype(doc: BillDoc, type: DocType): BillDoc {
  const fresh = blankDoc(type)
  return {
    ...fresh,
    customer: doc.customer,
    lines: doc.lines,
    discount: doc.discount,
    options: type === 'invoice' ? [] : doc.options,
    quoteRef: doc.quoteRef,
  }
}

export function BillingApp({ email }: { email: string }) {
  const [doc, setDoc] = useState<BillDoc>(() => blankDoc('estimate'))
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [created, setCreated] = useState<{ doc: BillDoc; link: string } | null>(null)
  const [showPreview, setShowPreview] = useState(false)
  const [copied, setCopied] = useState('')

  const totals = useMemo(() => computeTotals(doc), [doc])
  const set = (patch: Partial<BillDoc>) => setDoc((d) => ({ ...d, ...patch }))
  const setCustomer = (patch: Partial<BillDoc['customer']>) => setDoc((d) => ({ ...d, customer: { ...d.customer, ...patch } }))
  const setLine = (i: number, patch: Partial<Line>) =>
    setDoc((d) => ({ ...d, lines: d.lines.map((l, j) => (j === i ? { ...l, ...patch } : l)) }))

  function addPreset(index: string) {
    const p = PRESETS[Number(index)]
    if (!p) return
    set({ lines: [...doc.lines, { desc: p.desc, detail: p.detail ?? '', qty: 1, unit: p.unit, rate: p.rate, hsn: p.hsn ?? '' }] })
  }

  async function create() {
    setSaving(true)
    setError('')
    try {
      const res = await fetch('/api/billing/docs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(doc),
      })
      const data = await res.json().catch(() => ({}))
      if (!data.ok) {
        setError(data.error ?? 'Something went wrong.')
        return
      }
      setCreated({ doc: data.doc, link: data.link })
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } finally {
      setSaving(false)
    }
  }

  async function copy(text: string, what: string) {
    await navigator.clipboard.writeText(text)
    setCopied(what)
    setTimeout(() => setCopied(''), 2000)
  }

  async function signOut() {
    await fetch('/api/billing/session', { method: 'DELETE' })
    window.location.reload()
  }

  const top = (
    <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
      <h1 className="text-2xl text-forest md:text-3xl">Eco Plants Billing</h1>
      <p className="text-xs text-bark">
        {email} ·{' '}
        <Link href="/billing/bookings" className="font-semibold underline">
          Bookings
        </Link>{' '}
        ·{' '}
        <button type="button" onClick={signOut} className="underline">
          Sign out
        </button>
      </p>
    </div>
  )

  // ── After creating: link, message and downloads ──
  if (created) {
    const msg = whatsappMessage(created.doc, created.link)
    const isInvoice = created.doc.type === 'invoice'
    return (
      <div className="mx-auto max-w-[900px] px-3 py-5 md:py-8">
        {top}
        <div className={`${card} mb-4 border-leaf`}>
          <p className="text-lg font-semibold text-forest">
            ✅ {DOC_LABELS[created.doc.type].title} {created.doc.number} saved to your billing sheet
          </p>
          {!isInvoice && (
            <div className="mt-3">
              <p className={label}>Customer link (read-only, with PDF download)</p>
              <div className="mt-1 flex flex-wrap gap-2">
                <input readOnly value={created.link} className={`${field} mt-0 flex-1`} onFocus={(e) => e.target.select()} />
                <button type="button" onClick={() => copy(created.link, 'link')} className="rounded-xl bg-forest px-4 py-2.5 text-sm font-semibold text-cream">
                  {copied === 'link' ? 'Copied ✓' : 'Copy link'}
                </button>
              </div>
            </div>
          )}
          <div className="mt-4">
            <p className={label}>WhatsApp message</p>
            <textarea readOnly value={msg} rows={isInvoice ? 7 : 11} className={`${field} font-[inherit] text-sm`} />
            <div className="mt-2 flex flex-wrap gap-2">
              <button type="button" onClick={() => copy(msg, 'msg')} className="rounded-full bg-[#25D366] px-5 py-3 text-sm font-semibold text-white">
                {copied === 'msg' ? 'Copied ✓' : 'Copy message'}
              </button>
              {created.doc.customer.phone && (
                <a
                  href={`https://wa.me/${created.doc.customer.phone.replace(/\D/g, '').replace(/^(\d{10})$/, '91$1')}?text=${encodeURIComponent(msg)}`}
                  target="_blank"
                  rel="noopener"
                  className="rounded-full border border-[#25D366] px-5 py-3 text-sm font-semibold text-[#128C7E]"
                >
                  Open in WhatsApp
                </a>
              )}
            </div>
          </div>
          <div className="mt-4">
            <p className={`${label} mb-1`}>{isInvoice ? 'Invoice file – attach this in WhatsApp' : 'File (optional)'}</p>
            <ExportButtons filename={`Eco-Plants-Group-${created.doc.number}`} />
          </div>
          <div className="mt-5 flex flex-wrap gap-2 border-t border-forest/10 pt-4">
            <button type="button" onClick={() => { setCreated(null); setDoc(blankDoc(doc.type)) }} className="rounded-full bg-forest px-5 py-3 text-sm font-semibold text-cream">
              + New document
            </button>
            {created.doc.type !== 'invoice' && (
              <button
                type="button"
                onClick={() => {
                  const next: DocType = created.doc.type === 'estimate' ? 'quotation' : 'invoice'
                  setDoc({ ...retype(created.doc, next), quoteRef: created.doc.number })
                  setCreated(null)
                }}
                className="rounded-full border border-forest/20 px-5 py-3 text-sm font-semibold text-forest"
              >
                Make {created.doc.type === 'estimate' ? 'final quotation' : 'invoice'} from this
              </button>
            )}
          </div>
        </div>
        <div className="overflow-hidden rounded-2xl shadow-sm ring-1 ring-black/5">
          <DocView doc={created.doc} />
        </div>
      </div>
    )
  }

  // ── Form ──
  const form = (
    <div className="space-y-4">
      <div className={card}>
        <p className={label}>Document</p>
        <div className="mt-2 grid grid-cols-3 gap-1.5 rounded-full bg-sand/60 p-1">
          {(['estimate', 'quotation', 'invoice'] as DocType[]).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setDoc((d) => retype(d, t))}
              className={`rounded-full px-2 py-2 text-sm font-semibold ${doc.type === t ? 'bg-forest text-cream' : 'text-forest'}`}
            >
              {t === 'estimate' ? 'Rough estimate' : t === 'quotation' ? 'Quotation' : 'Invoice'}
            </button>
          ))}
        </div>
        <div className="mt-3 grid grid-cols-2 gap-3">
          <label className={label}>
            Date
            <input type="date" value={doc.date} onChange={(e) => set({ date: e.target.value })} className={field} />
          </label>
          {doc.type !== 'invoice' ? (
            <label className={label}>
              Valid for (days)
              <input type="number" min={1} max={60} value={doc.validDays} onChange={(e) => set({ validDays: Number(e.target.value) })} className={field} />
            </label>
          ) : (
            <label className={label}>
              Against quotation no.
              <input value={doc.quoteRef} onChange={(e) => set({ quoteRef: e.target.value })} placeholder="QT-2026-001" className={field} />
            </label>
          )}
        </div>
      </div>

      <div className={card}>
        <p className="mb-2 font-display text-lg text-forest">Customer</p>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className={label}>
            Name*
            <input value={doc.customer.name} onChange={(e) => setCustomer({ name: e.target.value })} placeholder="Mrs Athreya" className={field} />
          </label>
          <label className={label}>
            Phone / WhatsApp
            <input value={doc.customer.phone} onChange={(e) => setCustomer({ phone: e.target.value })} inputMode="tel" placeholder="98xxxxxxxx" className={field} />
          </label>
          <label className={label}>
            Work
            <input value={doc.customer.work} onChange={(e) => setCustomer({ work: e.target.value })} placeholder="Balcony garden – repotting" className={field} />
          </label>
          <label className={label}>
            Area / address
            <input value={doc.customer.address} onChange={(e) => setCustomer({ address: e.target.value })} placeholder="JP Nagar, Bengaluru" className={field} />
          </label>
        </div>
      </div>

      <div className={card}>
        <p className="mb-2 font-display text-lg text-forest">Items</p>
        <div className="space-y-3">
          {doc.lines.map((l, i) => (
            <div key={i} className="rounded-xl border border-forest/10 bg-cream/40 p-3">
              <div className="flex gap-2">
                <input value={l.desc} onChange={(e) => setLine(i, { desc: e.target.value })} placeholder="Item" className={`${field} mt-0 font-semibold`} />
                <button
                  type="button"
                  onClick={() => set({ lines: doc.lines.filter((_, j) => j !== i) })}
                  className="shrink-0 rounded-xl px-3 text-xl text-bark hover:text-red-700"
                  aria-label="Remove item"
                >
                  ×
                </button>
              </div>
              <textarea value={l.detail} onChange={(e) => setLine(i, { detail: e.target.value })} placeholder="Details (optional)" rows={2} className={`${field} text-sm`} />
              <div className={`mt-1 grid gap-2 ${doc.type === 'invoice' ? 'grid-cols-4' : 'grid-cols-3'}`}>
                <label className="text-xs text-bark">
                  Qty
                  <input type="number" min={0} value={l.qty} onChange={(e) => setLine(i, { qty: Number(e.target.value) })} className={field} />
                </label>
                <label className="text-xs text-bark">
                  Unit
                  <input value={l.unit} onChange={(e) => setLine(i, { unit: e.target.value })} className={field} />
                </label>
                <label className="text-xs text-bark">
                  Rate ₹
                  <input
                    type="number"
                    min={0}
                    value={l.rate || ''}
                    placeholder="0"
                    onChange={(e) => setLine(i, { rate: Number(e.target.value) })}
                    className={`${field} ${!l.rate ? 'border-amber-400 bg-amber-50' : ''}`}
                  />
                </label>
                {doc.type === 'invoice' && (
                  <label className="text-xs text-bark">
                    HSN/SAC
                    <input value={l.hsn} onChange={(e) => setLine(i, { hsn: e.target.value })} className={field} />
                  </label>
                )}
              </div>
              <p className="mt-1.5 text-right text-sm font-semibold text-forest">{rupees(l.qty * l.rate)}</p>
            </div>
          ))}
        </div>
        <div className="mt-3 flex flex-col gap-2 sm:flex-row">
          <select value="" onChange={(e) => addPreset(e.target.value)} className={`${field} mt-0 flex-1`}>
            <option value="">+ Add from price list…</option>
            {groups.map((g) => (
              <optgroup key={g} label={g}>
                {PRESETS.map((p, i) =>
                  p.group === g ? (
                    <option key={i} value={i}>
                      {p.desc} {p.rate ? `– ₹${p.rate}/${p.unit}` : ''}
                    </option>
                  ) : null,
                )}
              </optgroup>
            ))}
          </select>
          <button
            type="button"
            onClick={() => set({ lines: [...doc.lines, { desc: '', detail: '', qty: 1, unit: 'job', rate: 0, hsn: '' }] })}
            className="rounded-xl border border-forest/20 px-4 py-2.5 text-sm font-semibold text-forest"
          >
            + Custom item
          </button>
        </div>
      </div>

      <div className={card}>
        <p className="mb-2 font-display text-lg text-forest">Price</p>
        <div className="grid grid-cols-2 gap-3">
          <label className={label}>
            Discount
            <div className="mt-1 flex gap-1.5">
              <input
                type="number"
                min={0}
                value={doc.discount.value || ''}
                placeholder="0"
                onChange={(e) => set({ discount: { ...doc.discount, value: Number(e.target.value) } })}
                className={`${field} mt-0`}
              />
              <select
                value={doc.discount.kind}
                onChange={(e) => set({ discount: { ...doc.discount, kind: e.target.value as 'pct' | 'amt' } })}
                className={`${field} mt-0 w-20`}
              >
                <option value="pct">%</option>
                <option value="amt">₹</option>
              </select>
            </div>
          </label>
          <label className="mt-6 flex items-center gap-2 text-sm font-medium text-forest">
            <input type="checkbox" checked={doc.gst} onChange={(e) => set({ gst: e.target.checked })} className="h-5 w-5 accent-[#2f6b2f]" />
            Add 18% GST (CGST 9% + SGST 9%)
          </label>
        </div>

        {doc.type !== 'invoice' && (
          <div className="mt-4">
            <label className="flex items-center gap-2 text-sm font-medium text-forest">
              <input
                type="checkbox"
                checked={doc.options.length > 0}
                onChange={(e) => set({ options: e.target.checked ? HOME_FARM_OPTIONS.map((o) => ({ ...o })) : [] })}
                className="h-5 w-5 accent-[#2f6b2f]"
              />
              Show options: at home / at our farm
            </label>
            {doc.options.map((o, i) => (
              <div key={i} className="mt-2 grid grid-cols-[1fr_110px] gap-2">
                <input
                  value={o.title}
                  onChange={(e) => set({ options: doc.options.map((x, j) => (j === i ? { ...x, title: e.target.value } : x)) })}
                  className={`${field} mt-0`}
                />
                <input
                  type="number"
                  value={o.delta}
                  onChange={(e) => set({ options: doc.options.map((x, j) => (j === i ? { ...x, delta: Number(e.target.value) } : x)) })}
                  className={`${field} mt-0`}
                  aria-label="Add (+) or subtract (−) ₹"
                />
              </div>
            ))}
          </div>
        )}

        {doc.type === 'invoice' && (
          <label className={`${label} mt-3`}>
            Amount already received ₹
            <input type="number" min={0} value={doc.amountReceived || ''} placeholder="0" onChange={(e) => set({ amountReceived: Number(e.target.value) })} className={field} />
          </label>
        )}

        <div className="mt-4 rounded-xl bg-cream/60 p-3 text-sm">
          <div className="flex justify-between">
            <span>Subtotal</span>
            <span>{rupees(totals.subtotal)}</span>
          </div>
          {totals.discount > 0 && (
            <div className="flex justify-between text-bark">
              <span>Discount</span>
              <span>– {rupees(totals.discount)}</span>
            </div>
          )}
          {totals.rows.map((r, i) => (
            <div key={i} className="mt-1 flex justify-between font-semibold text-forest">
              <span>{r.title || 'Total'}</span>
              <span>{rupees(r.total)}</span>
            </div>
          ))}
        </div>
      </div>

      <details className={card}>
        <summary className="cursor-pointer font-display text-lg text-forest">Notes, next steps &amp; terms</summary>
        <div className="mt-3 space-y-3">
          <label className={label}>
            Not included (one per line)
            <textarea
              rows={3}
              value={lines2text(doc.notIncluded)}
              onChange={(e) => set({ notIncluded: text2lines(e.target.value) })}
              placeholder={DEFAULT_NOT_INCLUDED.join('\n')}
              className={`${field} text-sm`}
            />
          </label>
          <label className={label}>
            Next steps (one per line)
            <textarea
              rows={4}
              value={lines2text(doc.nextSteps)}
              onChange={(e) => set({ nextSteps: text2lines(e.target.value) })}
              placeholder={DEFAULT_NEXT_STEPS.join('\n')}
              className={`${field} text-sm`}
            />
          </label>
          <label className={label}>
            Note at the bottom
            <textarea rows={2} value={doc.note} onChange={(e) => set({ note: e.target.value })} className={`${field} text-sm`} />
          </label>
          <label className="flex items-center gap-2 text-sm font-medium text-forest">
            <input type="checkbox" checked={doc.terms} onChange={(e) => set({ terms: e.target.checked })} className="h-5 w-5 accent-[#2f6b2f]" />
            {`Include the ${TERMS.length} terms & conditions`}
          </label>
        </div>
      </details>

      {error && <p className="rounded-xl bg-red-50 p-3 text-sm text-red-800">{error}</p>}
      <div className="sticky bottom-0 -mx-3 flex gap-2 border-t border-forest/10 bg-sand/95 px-3 py-3 backdrop-blur lg:static lg:mx-0 lg:border-0 lg:bg-transparent lg:p-0">
        <button type="button" onClick={() => setShowPreview(true)} className="rounded-full border border-forest/20 bg-white px-5 py-3.5 text-sm font-semibold text-forest lg:hidden">
          Preview
        </button>
        <button
          type="button"
          onClick={create}
          disabled={saving || !doc.customer.name.trim() || !doc.lines.length}
          className="flex-1 rounded-full bg-forest px-6 py-3.5 font-semibold text-cream disabled:opacity-50"
        >
          {saving ? 'Saving…' : `Create ${DOC_LABELS[doc.type].short}${doc.type === 'invoice' ? '' : ' & link'}`}
        </button>
      </div>
    </div>
  )

  return (
    <div className="mx-auto max-w-[1400px] px-3 py-5 md:px-5 md:py-8">
      {top}
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
        {form}
        <div
          className={`${showPreview ? 'fixed inset-0 z-50 overflow-y-auto bg-black/60 p-3' : 'hidden'} lg:sticky lg:top-4 lg:block lg:max-h-[calc(100vh-2rem)] lg:overflow-y-auto lg:bg-transparent lg:p-0`}
        >
          <div className="mb-2 flex items-center justify-between lg:hidden">
            <span className="text-sm font-semibold text-white">Preview</span>
            <button type="button" onClick={() => setShowPreview(false)} className="rounded-full bg-white px-4 py-2 text-sm font-semibold text-forest">
              Close
            </button>
          </div>
          <p className="mb-2 hidden text-sm text-bark lg:block">Preview – the number is added when you create it</p>
          <div className="overflow-hidden rounded-2xl shadow-sm ring-1 ring-black/5">
            <DocView doc={doc} id="bill-preview" />
          </div>
        </div>
      </div>
    </div>
  )
}
