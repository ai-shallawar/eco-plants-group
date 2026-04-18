import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Eco Plants Group | Areca Palm Landscaping Services in Bengaluru',
  description:
    'Professional landscaping company in Bengaluru specializing in Areca Palm cultivation, balcony garden, terrace garden, vertical garden and per sqft garden development services.',
  keywords:
    'landscaping Bangalore, areca palm supplier Bangalore, terrace garden Bangalore, balcony garden Bangalore, vertical garden Bangalore',
}

import { Hero } from '@/components/Hero'
import { Services } from '@/components/Services'
import { Pricing } from '@/components/Pricing'
import { ContactFormSection } from '@/components/ContactFormSection'

export default function HomePage() {
  return (
    <>
      <Hero />

      {/* Core Expertise Section */}
      <section className="py-16 bg-white">
        <div className="container mx-auto px-4 max-w-3xl text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-6">
            India&rsquo;s Trusted Areca Palm Landscaping Experts
          </h2>
          <p className="text-lg text-gray-600 mb-8 leading-relaxed">
            Areca Palm (Dypsis lutescens) is widely used in modern landscaping
            due to its elegant appearance and air-purifying properties.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[
              'Indoor spaces',
              'Villa landscapes',
              'Office interiors',
              'Balcony gardens',
              'Terrace gardens',
              'Commercial landscapes',
            ].map((item, index) => (
              <div key={index} className="flex items-center gap-2">
                <span className="text-green-600">✓</span>
                <p className="text-gray-700">{item}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <Services />

      {/* Per Sqft Pricing Section */}
      <Pricing />

      {/* Call To Action */}
      <section className="py-16 bg-linear-to-r from-green-700 to-teal-600 text-white">
        <div className="container mx-auto px-4 text-center max-w-3xl">
          <h2 className="text-3xl md:text-4xl font-bold mb-6">
            Get Professional Landscaping Consultation
          </h2>
          <p className="text-green-100 mb-8 text-lg">
            Transform your spaces with our expert landscaping services
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <a
              href={`tel:+918660039954`}
              className="inline-flex items-center px-6 py-3 bg-white text-green-700 rounded-lg font-semibold transition-all duration-300 hover:scale-105 shadow-lg"
            >
              <span className="mr-2">📞</span> Call Now
            </a>
            <a
              href="https://wa.me/8660039954"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center px-6 py-3 bg-green-500 hover:bg-green-400 text-white rounded-lg font-semibold transition-all duration-300 hover:scale-105 shadow-lg"
            >
              <span className="mr-2">💬</span> WhatsApp
            </a>
            <a
              href="/contact"
              className="inline-flex items-center px-6 py-3 bg-teal-700 hover:bg-teal-600 text-white rounded-lg font-semibold transition-all duration-300 hover:scale-105 shadow-lg"
            >
              <span className="mr-2">📝</span> Get Quote
            </a>
          </div>
        </div>
      </section>

      <ContactFormSection />
    </>
  )
}
