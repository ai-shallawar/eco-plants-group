import { businessOf, companyOf, computeTotals, DOC_LABELS, GST_NOTE, GSTIN, inr, inWords, PLACE_OF_SUPPLY, prettyDate, qtyUnit, rupees, termsFor, updatedOn, validTill, type BillDoc } from './doc'
import './bill.css'

/** The document itself. It is paper: always dark on white. It lays itself out by its own width, so it fits a phone, a preview or A4. */
export function DocView({ doc }: { doc: BillDoc }) {
  const B = businessOf(doc)
  const t = computeTotals(doc)
  const isInvoice = doc.type === 'invoice'
  const title = isInvoice && !doc.gst ? 'Invoice' : DOC_LABELS[doc.type].title
  const one = t.rows.length === 1 ? t.rows[0] : null
  const balance = one ? one.total - doc.amountReceived : 0
  const paid = isInvoice && doc.amountReceived > 0 && balance <= 0
  const [bigLabel, big] = !one ? ['From', Math.min(...t.rows.map((r) => r.total))]
    : paid ? ['Paid in full', one.total]
    : isInvoice && doc.amountReceived > 0 ? ['Balance due', balance]
    : [doc.type === 'estimate' ? 'Estimated total' : 'Total', one.total]
  const facts: [string, string][] = [
    ['Date', prettyDate(doc.date)],
    ...(doc.updated ? [['Updated', prettyDate(updatedOn(doc))] as [string, string]] : []),
    ...(!isInvoice ? [['Valid till', prettyDate(validTill(doc))] as [string, string]] : []),
    ...(isInvoice && doc.quoteRef ? [['Against', doc.quoteRef] as [string, string]] : []),
    ...(isInvoice ? [['Place of supply', PLACE_OF_SUPPLY] as [string, string]] : []),
    ...(doc.type !== 'estimate' ? [['Our GSTIN', GSTIN] as [string, string]] : []),
  ]

  return (
    <div className="billBox">
      <article className={companyOf(doc) === 'shallavar' ? 'bill billTech' : 'bill'}>
        <header className="billTop">
          {/* A plain img, so it is included in the PDF. The key stops one company’s logo showing while the other loads. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img key={B.logo.src} src={B.logo.src} alt={B.name} width={B.logo.width} height={B.logo.height} />
          <p>{B.address}<br />{B.phone}, {B.email}</p>
        </header>

        <div className="billBand">
          <div><h1>{title}</h1><p>{doc.number || 'Number comes when you create it'}</p></div>
          <div className="billBig"><p>{bigLabel}</p><b>{rupees(big)}</b></div>
        </div>

        <div className="billWho">
          <div>
            <p className="billCap">{isInvoice ? 'Billed to' : 'Prepared for'}</p>
            <p className="billName">{doc.customer.name || 'Customer name'}</p>
            {doc.customer.address && <p>{doc.customer.address}</p>}
            {doc.customer.phone && <p>{doc.customer.phone}</p>}
            {doc.customer.work && <p className="billWork">{doc.customer.work}</p>}
          </div>
          <dl>{facts.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
        </div>

        <div className="billItems">
          <div className="billRow billHead"><span>Item</span><span>Quantity</span><span>Rate</span><span>Amount</span></div>
          {doc.lines.map((l, i) => (
            <div key={i} className="billRow">
              <div>
                <p className="billItem">{l.desc}</p>
                {l.detail && <p className="billSmall">{l.detail}</p>}
                {isInvoice && l.hsn && <p className="billSmall">HSN/SAC {l.hsn}</p>}
                <p className="billSmall billNarrow">{qtyUnit(l.qty, l.unit)} at ₹{inr(l.rate)}</p>
              </div>
              <span>{qtyUnit(l.qty, l.unit)}</span>
              <span>{inr(l.rate)}</span>
              <span>{inr(l.qty * l.rate)}</span>
            </div>
          ))}
        </div>

        {one ? (
          <div className="billEnd">
            <div className="billWords">
              {doc.type !== 'estimate' && one.total > 0 && <p>{inWords(one.total)}</p>}
              <p>{doc.gst ? GST_NOTE : !isInvoice && 'Plus 18% GST (9% CGST + 9% SGST), applicable on all our services.'}</p>
            </div>
            <dl className="billSums">
              {t.discount > 0 && <><Pair k="Subtotal" v={rupees(t.subtotal)} /><Pair k={doc.discount.kind === 'pct' ? `Discount ${doc.discount.value}%` : 'Discount'} v={`– ${rupees(t.discount)}`} /></>}
              {doc.gst && <><Pair k="Taxable value" v={rupees(one.taxable)} /><Pair k="CGST 9%" v={rupees(one.cgst)} /><Pair k="SGST 9%" v={rupees(one.sgst)} /></>}
              <Pair k={doc.type === 'estimate' ? 'Estimated total' : 'Total'} v={rupees(one.total)} strong />
              {isInvoice && doc.amountReceived > 0 && <><Pair k="Received" v={`– ${rupees(doc.amountReceived)}`} /><Pair k={paid ? 'Paid in full' : 'Balance due'} v={rupees(Math.max(0, balance))} strong /></>}
            </dl>
          </div>
        ) : (
          <>
            <div className="billOptions">
              {t.rows.map((r, i) => (
                <div key={i}>
                  <p className="billName">{r.title}</p>
                  <b>{rupees(r.total)}</b>
                  <dl>
                    <Pair k="Items" v={rupees(t.subtotal)} />
                    {t.discount > 0 && <Pair k={doc.discount.kind === 'pct' ? `Discount ${doc.discount.value}%` : 'Discount'} v={`– ${rupees(t.discount)}`} />}
                    {r.delta !== 0 && <Pair k={r.note} v={`${r.delta > 0 ? '+' : '–'} ${rupees(Math.abs(r.delta))}`} />}
                    {doc.gst && <><Pair k="CGST 9%" v={rupees(r.cgst)} /><Pair k="SGST 9%" v={rupees(r.sgst)} /></>}
                  </dl>
                </div>
              ))}
            </div>
            <p className="billSmall billTax">{doc.gst ? GST_NOTE : 'Plus 18% GST (9% CGST + 9% SGST), applicable on all our services.'}</p>
          </>
        )}

        {(doc.nextSteps.length > 0 || doc.notIncluded.length > 0) && (
          <div className="billNotes">
            {doc.nextSteps.length > 0 && <section><h2>Next steps</h2><ol>{doc.nextSteps.map((x, i) => <li key={i}>{x}</li>)}</ol></section>}
            {doc.notIncluded.length > 0 && <section><h2>Not included</h2><ul>{doc.notIncluded.map((x, i) => <li key={i}>{x}</li>)}</ul></section>}
          </div>
        )}
        {doc.note && <p className="billNote">{doc.note}</p>}
        {isInvoice && <div className="billSign"><i />Authorised signatory<br />{B.name}</div>}
        {doc.terms && <section className="billTerms"><h2>Terms and conditions</h2><ol>{termsFor(doc).map((x, i) => <li key={i}>{x}</li>)}</ol></section>}
        <footer>{B.thanks} {B.website}</footer>
      </article>
    </div>
  )
}

const Pair = ({ k, v, strong }: { k: string; v: string; strong?: boolean }) => <div className={strong ? 'strong' : undefined}><dt>{k}</dt><dd>{v}</dd></div>
