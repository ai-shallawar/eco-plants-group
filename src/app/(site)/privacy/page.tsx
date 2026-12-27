import type { Metadata } from 'next'
import { Container, PageHero } from '@/components/Blocks'
import { SITE } from '@/lib/constants'

export const metadata: Metadata = {
  title: 'Privacy Policy',
  description: 'How Eco Plants Group uses the details you share through our website, phone and WhatsApp.',
  alternates: { canonical: '/privacy' },
}

const SECTIONS: { h: string; id?: string; p: string[] }[] = [
  {
    h: 'What we collect',
    p: [
      'When you send an enquiry we receive the details you type in: your name, phone number, email (if given), the kind of project or plants you need, and any message.',
      'When you contact us on WhatsApp or by phone, we see your number and the messages you send.',
      'For everyone, we count website visits without cookies, with Vercel Web Analytics and our own visitor counter: the pages opened, the website or advertisement that sent you, your country, device type and the time, and taps on our call, WhatsApp, email and booking links. This does not tell us who you are.',
      'We do not use advertising cookies or sell any data.',
    ],
  },
  {
    h: 'Cookies',
    id: 'cookies',
    p: [
      'On your first visit we ask if we may use cookies. You can accept or reject them, and the website works fully either way. We only keep your answer, for 180 days.',
      'If you accept, a cookie with a random visitor code, kept for 180 days, lets us see that the same browser came back. With it we see the pages you open, the times, how you found us, your device type, your country and approximate city, and taps on our contact links. After 180 days we remove the code and city from our visit records.',
      'If you accept, your browser also keeps a short list: how you found us, including the advertisement, how many times and when you visited, the last 15 pages you opened, how long you spent on them, which plants, services and parts of a page you looked at longest, and whether you tapped our call, WhatsApp or email links. It is sent to us only if you send an enquiry or a booking, and is then kept with it, together with your device type and approximate city.',
      'We use this to understand what you need, to answer the enquiries that look most urgent first, and to learn which websites and advertisements bring us customers. A person always decides how we reply to you.',
      'You can change your answer at any time with “Cookie settings” at the bottom of every page. Rejecting there removes the code and the list from your browser. Write to us if you also want us to delete visits already recorded.',
      'The chat keeps your messages in your browser until you refresh the page or close the tab.',
    ],
  },
  {
    h: 'How we use it',
    p: [
      'To reply to your enquiry, prepare a quote, arrange a site visit or delivery, and follow up on your order, and to improve our website and service.',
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
        text="Short and simple: what we collect, why, and the choices you have."
      />
      <section className="py-14 md:py-20">
        <Container className="max-w-3xl">
          {SECTIONS.map((s) => (
            <div key={s.h} id={s.id} className="mb-10 scroll-mt-28">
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
