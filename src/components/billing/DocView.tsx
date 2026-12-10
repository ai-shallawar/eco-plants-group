import {
  BILLING_BUSINESS as B,
  computeTotals,
  DOC_LABELS,
  inr,
  prettyDate,
  qtyUnit,
  rupees,
  GST_NOTE,
  TERMS,
  validTill,
  type BillDoc,
} from '@/lib/billing'

/**
 * The printable document: rough estimate, quotation or invoice.
 * Plain markup (no hooks) so it renders on the server for customer links and in the form preview.
 * Uses container queries, so it lays out the same in a phone screen, the preview and the 794px PDF export.
 */
export function DocView({ doc, id = 'bill-doc' }: { doc: BillDoc; id?: string }) {
  const t = computeTotals(doc)
  const label = DOC_LABELS[doc.type]
  const isInvoice = doc.type === 'invoice'
  const title = isInvoice && !doc.gst ? 'Invoice' : label.title
  const showHsn = isInvoice && doc.lines.some((l) => l.hsn)
  const single = t.rows.length === 1 ? t.rows[0] : null
  const balance = single ? single.total - (doc.amountReceived || 0) : 0

  return (
    <div id={id} className="@container bg-white">
      <article
        className="bill-doc mx-auto w-full max-w-[794px] bg-white px-5 py-6 text-[13px] leading-relaxed text-[#1f2a1f] @[600px]:px-12 @[600px]:py-10"
        style={{ fontFamily: '"Helvetica Neue", Helvetica, Arial, sans-serif' }}
      >
        <header className="flex flex-col gap-3 border-b-[3px] border-[#2f6b2f] pb-3 @[600px]:flex-row @[600px]:items-start @[600px]:justify-between">
          {/* eslint-disable-next-line @next/next/no-img-element -- exported to PDF, must be a plain img */}
          <img src="/brand/logo-full.png" alt="Eco Plants Group" width={276} height={46} className="h-10 w-auto self-start @[600px]:h-[46px]" />
          <div className="text-[11.5px] leading-snug text-[#444] @[600px]:text-right">
            <b className="text-[13px] text-[#1f2a1f]">{B.name}</b>
            <br />
            {B.address}
            <br />
            {B.phone} · {B.email}
            <br />
            {B.website}
            {doc.type !== 'estimate' && (
              <>
                <br />
                GSTIN: {B.gstin}
              </>
            )}
          </div>
        </header>

        <h1 className="mt-5 text-[24px] font-bold uppercase tracking-wide" style={{ fontFamily: 'inherit' }}>
          {title}
        </h1>
        <p className="mb-4 text-[12px] text-[#666]">
          {doc.type === 'estimate' && 'Not a final invoice'}
          {doc.type === 'quotation' && 'Final quotation – valid as per the terms below'}
          {isInvoice && `Place of supply: ${B.placeOfSupply}`}
        </p>

        <div className="mb-4 grid gap-2.5 @[600px]:grid-cols-2">
          <div className="rounded-md border border-[#d5e2d5] bg-[#f7fbf6] px-3.5 py-2.5">
            <p className="text-[10.5px] font-bold uppercase tracking-wider text-[#2f6b2f]">{isInvoice ? 'Billed to' : 'Prepared for'}</p>
            <p className="font-semibold">{doc.customer.name}</p>
            {doc.customer.work && <p>{doc.customer.work}</p>}
            {doc.customer.address && <p className="text-[12px] text-[#555]">{doc.customer.address}</p>}
            {doc.customer.phone && <p className="text-[12px] text-[#555]">{doc.customer.phone}</p>}
          </div>
          <div className="rounded-md border border-[#d5e2d5] bg-[#f7fbf6] px-3.5 py-2.5">
            <p className="text-[10.5px] font-bold uppercase tracking-wider text-[#2f6b2f]">{label.title} details</p>
            <p>No: {doc.number || '—'}</p>
            <p>Date: {prettyDate(doc.date)}</p>
            {!isInvoice && <p>Valid till: {prettyDate(validTill(doc))}</p>}
            {isInvoice && doc.quoteRef && <p>Against quotation: {doc.quoteRef}</p>}
          </div>
        </div>

        {/* Items */}
        <div className="overflow-hidden rounded-md">
          <div className="hidden grid-cols-[1fr_70px_80px_90px] gap-2 bg-[#2f6b2f] px-3 py-2 text-[11.5px] font-bold text-white @[600px]:grid">
            <span>Description</span>
            <span className="text-center">Qty</span>
            <span className="text-right">Rate (₹)</span>
            <span className="text-right">Amount (₹)</span>
          </div>
          {doc.lines.map((l, i) => (
            <div
              key={i}
              className="grid grid-cols-[1fr_auto] gap-x-2 border-b border-[#e3e3e3] px-3 py-2.5 @[600px]:grid-cols-[1fr_70px_80px_90px]"
            >
              <div>
                <p className="font-semibold">{l.desc}</p>
                {l.detail && <p className="mt-0.5 text-[11.5px] leading-snug text-[#555]">{l.detail}</p>}
                {showHsn && l.hsn && <p className="text-[11px] text-[#777]">HSN/SAC: {l.hsn}</p>}
                <p className="mt-0.5 text-[12px] text-[#555] @[600px]:hidden">
                  {qtyUnit(l.qty, l.unit)} × ₹{inr(l.rate)}
                </p>
              </div>
              <span className="hidden text-center @[600px]:block">{qtyUnit(l.qty, l.unit)}</span>
              <span className="hidden text-right @[600px]:block">{inr(l.rate)}</span>
              <span className="text-right font-semibold">{inr(l.qty * l.rate)}</span>
            </div>
          ))}
          {t.discount > 0 && (
            <>
              <Row label={doc.discount.kind === 'pct' ? `Discount (${doc.discount.value}%)` : 'Discount'} value={`– ${inr(t.discount)}`} />
              <Row label="After discount" value={inr(t.afterDiscount)} strong />
            </>
          )}
        </div>

        {/* Totals: either option boxes or one total box */}
        {t.rows.length > 1 ? (
          <div className="my-4 grid gap-2.5 @[600px]:grid-cols-2">
            {t.rows.map((r, i) => (
              <div key={i} className={`rounded-lg border-2 px-3.5 py-3 ${i === 0 ? 'border-[#2f6b2f]' : 'border-[#8bb88b] bg-[#f7fbf6]'}`}>
                <p className="mb-1.5 text-[14px] font-bold">
                  {r.title}
                  {r.delta < 0 && (
                    <span className="ml-2 rounded-full bg-[#e3f1e3] px-2 py-0.5 text-[11px] text-[#2f6b2f]">Save {rupees(-r.delta)}</span>
                  )}
                </p>
                <Line2 label={t.discount > 0 ? 'Amount after discount' : 'Amount'} value={rupees(t.afterDiscount)} />
                {r.delta !== 0 && <Line2 label={r.note} value={`${r.delta > 0 ? '+' : '–'} ${rupees(Math.abs(r.delta))}`} />}
                {doc.gst && (
                  <>
                    <Line2 label="CGST 9%" value={rupees(r.cgst)} />
                    <Line2 label="SGST 9%" value={rupees(r.sgst)} />
                  </>
                )}
                <div className="mt-1.5 flex justify-between border-t border-[#c9d9c9] pt-1.5 text-[16px] font-bold">
                  <span>{isInvoice ? 'Total' : 'Estimated total'}</span>
                  <span>{rupees(r.total)}</span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          single && (
            <div className="my-4 ml-auto w-full rounded-lg border-2 border-[#2f6b2f] px-3.5 py-3 @[600px]:w-[60%]">
              {doc.gst && (
                <>
                  <Line2 label="Taxable value" value={rupees(single.taxable)} />
                  <Line2 label="CGST 9%" value={rupees(single.cgst)} />
                  <Line2 label="SGST 9%" value={rupees(single.sgst)} />
                </>
              )}
              <div className="flex justify-between text-[16px] font-bold">
                <span>{isInvoice ? 'Grand total' : doc.type === 'estimate' ? 'Estimated total' : 'Total'}</span>
                <span>{rupees(single.total)}</span>
              </div>
              {isInvoice && doc.amountReceived > 0 && (
                <>
                  <Line2 label="Less: amount received" value={`– ${rupees(doc.amountReceived)}`} />
                  <div className="mt-1.5 flex justify-between border-t border-[#c9d9c9] pt-1.5 font-bold">
                    <span>Balance due</span>
                    <span>{rupees(balance)}</span>
                  </div>
                </>
              )}
            </div>
          )
        )}

        {!doc.gst && !isInvoice && (
          <p className="-mt-2 mb-3 text-right text-[12px] text-[#555]">Plus 18% GST (9% CGST + 9% SGST), applicable on all our services.</p>
        )}
        {doc.gst && !doc.terms && <p className="-mt-2 mb-3 text-right text-[12px] text-[#555]">{GST_NOTE}</p>}

        {doc.notIncluded.length > 0 && <List title="Not included" items={doc.notIncluded} />}
        {doc.nextSteps.length > 0 && <List title="Next steps" items={doc.nextSteps} ordered />}
        {doc.terms && <List title="Terms & conditions" items={TERMS} ordered small />}

        {doc.note && <p className="mt-4 border-t border-dashed border-[#bbb] pt-2.5 text-[11.5px] text-[#555]">{doc.note}</p>}

        {isInvoice && (
          <div className="mt-8 flex justify-end">
            <div className="text-center text-[12px]">
              <div className="mb-1 h-10 w-44 border-b border-[#999]" />
              For {B.name} – Authorised signatory
            </div>
          </div>
        )}

        <footer className="mt-5 flex flex-wrap justify-between gap-2 text-[11.5px] text-[#555]">
          <span>Thank you for choosing {B.name} 🌿 Since 2007</span>
          <span>
            {B.phone} · {B.website}
          </span>
        </footer>
      </article>
    </div>
  )
}

function Row({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className="flex justify-between border-b border-[#e3e3e3] px-3 py-2">
      <span className={strong ? 'font-semibold' : ''}>{label}</span>
      <span className="font-semibold">{value}</span>
    </div>
  )
}

function Line2({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-3 text-[12.5px]">
      <span>{label}</span>
      <span className="whitespace-nowrap">{value}</span>
    </div>
  )
}

function List({ title, items, ordered, small }: { title: string; items: string[]; ordered?: boolean; small?: boolean }) {
  const Tag = ordered ? 'ol' : 'ul'
  return (
    <section className="mt-3">
      <h2 className="mb-1 text-[13.5px] font-bold text-[#2f6b2f]" style={{ fontFamily: 'inherit' }}>
        {title}
      </h2>
      <Tag className={`${ordered ? 'list-decimal' : 'list-disc'} pl-5 ${small ? 'text-[10.5px] leading-snug' : 'text-[12.5px]'}`}>
        {items.map((x, i) => (
          <li key={i} className="mb-0.5">
            {x}
          </li>
        ))}
      </Tag>
    </section>
  )
}
