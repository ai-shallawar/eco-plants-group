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
      <Link href="/book" className="flex flex-col items-center gap-0.5 py-2.5 text-xs font-medium text-forest">
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
          <rect x="3.5" y="5" width="17" height="15.5" rx="2" />
          <path d="M3.5 10h17M8 3v4M16 3v4" />
        </svg>
        Book
      </Link>
    </div>
  )
}
