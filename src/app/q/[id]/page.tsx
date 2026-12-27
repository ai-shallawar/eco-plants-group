import Image from 'next/image'
import { notFound } from 'next/navigation'
import { DocView } from '@/components/billing/DocView'
import { ExportButtons } from '@/components/billing/ExportButtons'
import { WhatsAppIcon } from '@/components/Icons'
import { companyOf, DOC_LABELS, isExpired, prettyDate, validTill } from '@/components/billing/doc'
import { getDoc } from '@/lib/billing-server'
import { waLink } from '@/lib/constants'

/** Read-only estimate/quotation for the customer, with a PDF download. Expires after its validity. */
export default async function QuotePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const doc = await getDoc(id)
  // The sheet also holds Shallavar Technologies' documents, which have their own link.
  if (!doc || doc.type === 'invoice' || companyOf(doc) !== 'eco') notFound()

  const label = DOC_LABELS[doc.type].short

  if (isExpired(doc)) {
    return (
      <div className="mx-auto flex min-h-screen max-w-md flex-col items-center justify-center px-6 text-center">
        <Image src="/brand/logo-butterfly.png" alt="" width={80} height={76} className="h-16 w-auto" />
        <h1 className="mt-5 text-3xl text-forest">This {label} has expired</h1>
        <p className="mt-3 text-bark">
          {doc.number} was valid till {prettyDate(validTill(doc))}. Prices and plant availability may have changed – message us for an
          updated {label}.
        </p>
        <a
          href={waLink(`Hi Eco Plants Group, my ${label} ${doc.number} has expired. Please send an updated one.`)}
          className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#25D366] px-6 py-3.5 font-semibold text-white"
        >
          <WhatsAppIcon /> Message us on WhatsApp
        </a>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-[860px] px-3 py-4 md:py-8">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3 px-1">
        <p className="text-sm text-bark">
          {DOC_LABELS[doc.type].title} {doc.number} · valid till {prettyDate(validTill(doc))}
        </p>
        <ExportButtons filename={`Eco-Plants-Group-${doc.number}`} />
      </div>
      <div id="bill-doc" className="overflow-hidden rounded-2xl shadow-sm ring-1 ring-black/5">
        <DocView doc={doc} />
      </div>
      <div className="mt-5 flex flex-col items-center gap-3 pb-8 text-center">
        <a
          href={waLink(`Hi Eco Plants Group, regarding ${label} ${doc.number}: `)}
          className="inline-flex items-center gap-2 rounded-full bg-[#25D366] px-6 py-3 font-semibold text-white"
        >
          <WhatsAppIcon /> Questions? WhatsApp us
        </a>
      </div>
    </div>
  )
}
