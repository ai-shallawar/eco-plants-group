import type { Metadata } from 'next'
import { Container, PageHero } from '@/components/Blocks'
import { SITE } from '@/lib/constants'

export const metadata: Metadata = {
  title: 'Privacy Policy',
  description: 'How Eco Plants Group uses the details you share through our website, phone and WhatsApp.',
  alternates: { canonical: '/privacy' },
}

const SECTIONS: { h: string; p: string[] }[] = [
  {
    h: 'What we collect',
    p: [
      'When you send an enquiry we receive the details you type in: your name, phone number, email (if given), the kind of project or plants you need, and any message.',
      'When you contact us on WhatsApp or by phone, we see your number and the messages you send.',
      'We count website visits anonymously with Vercel Web Analytics (pages viewed, country, device type). It uses no cookies and does not identify you.',
      'We do not use advertising cookies or sell any data.',
    ],
  },
  {
    h: 'How we use it',
    p: [
      'Only to reply to your enquiry, prepare a quote, arrange a site visit or delivery, and follow up on your order.',
      'We will not add you to marketing lists without asking you first.',
    ],
  },
  {
    h: 'Who can see it',
    p: [
      'Our own team. Enquiries are delivered to our business email and saved in our private staff dashboard, which needs a sign-in. The website is hosted by Vercel, and the dashboard’s database by Neon. We share delivery details with a transporter only when needed to deliver your order.',
    ],
  },
  {
    h: 'How long we keep it',
    p: ['Only as long as needed for your enquiry, order and our accounts. You can ask us to delete it at any time.'],
  },
  {
    h: 'Your choices',
    p: [
      `You can ask to see, correct or delete your details by writing to ${SITE.email} or calling ${SITE.phone}. We will reply within a reasonable time.`,
    ],
  },
]

export default function PrivacyPage() {
  return (
    <>
      <PageHero
        eyebrow="Privacy"
        title="Privacy policy"
        text="Short and simple: we use your details only to help with your enquiry."
      />
      <section className="py-14 md:py-20">
        <Container className="max-w-3xl">
          {SECTIONS.map((s) => (
            <div key={s.h} className="mb-10">
              <h2 className="text-2xl text-forest">{s.h}</h2>
              {s.p.map((t) => (
                <p key={t} className="mt-3 text-lg leading-relaxed text-ink/80">
                  {t}
                </p>
              ))}
            </div>
          ))}
          <p className="text-sm text-bark">
            {SITE.name}, {SITE.address.street}, {SITE.address.city} {SITE.address.pincode}, {SITE.address.region}.
            Last updated December 2026.
          </p>
        </Container>
      </section>
    </>
  )
}
