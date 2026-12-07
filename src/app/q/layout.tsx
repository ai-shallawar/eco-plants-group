import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Your estimate',
  robots: { index: false, follow: false, nocache: true },
}

/** Customer links: a plain page with only the document. */
export default function QuoteLayout({ children }: { children: React.ReactNode }) {
  return <div className="min-h-screen bg-sand/40">{children}</div>
}
