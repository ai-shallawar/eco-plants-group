import Link from 'next/link'
import { SITE, waLink } from '@/lib/constants'
import { PhoneIcon, WhatsAppIcon } from './Icons'

/** Sticky Call · WhatsApp · Quote bar on phones. */
export function MobileActionBar() {
  return (
    <div className="fixed inset-x-0 bottom-0 z-50 grid grid-cols-3 border-t border-forest/10 bg-cream/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden">
      <a href={`tel:${SITE.phoneRaw}`} className="flex flex-col items-center gap-0.5 py-2.5 text-xs font-medium text-forest">
        <PhoneIcon /> Call
      </a>
      <a
        href={waLink('Hi Eco Plants Group, I have an enquiry.')}
        target="_blank"
        rel="noopener"
        className="flex flex-col items-center gap-0.5 bg-[#25D366] py-2.5 text-xs font-semibold text-white"
      >
        <WhatsAppIcon /> WhatsApp
      </a>
      <Link href="/contact" className="flex flex-col items-center gap-0.5 py-2.5 text-xs font-medium text-forest">
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8">
          <path d="M7 3h10l3 3v15H4V3h3M8 11h8M8 15h8M8 7h4" />
        </svg>
        Free quote
      </Link>
    </div>
  )
}
