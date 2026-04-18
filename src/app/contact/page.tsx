import type { Metadata } from 'next'
import { ContactForm } from '@/components/ContactForm'

export const metadata: Metadata = {
  title: 'Contact | Eco Plants Group - Landscaping Services in Bengaluru',
  description:
    'Contact Eco Plants Group for landscaping services, Areca Palm supply, and garden installation in Bengaluru.',
}

export default function ContactPage() {
  return (
    <div className="min-h-screen bg-white">
      {/* Hero Section */}
      <section className="bg-green-700 text-white py-16">
        <div className="container mx-auto px-4 text-center max-w-3xl">
          <h1 className="text-4xl md:text-5xl font-bold mb-6">Contact Us</h1>
          <p className="text-xl text-green-100">
            Get professional landscaping consultation
          </p>
        </div>
      </section>

      {/* Contact Information */}
      <section className="py-16 bg-white">
        <div className="container mx-auto px-4 max-w-5xl">
          <h2 className="text-3xl font-bold text-gray-900 mb-12 text-center">
            Contact Information
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                title: 'Location',
                value: 'Kaggalipura, Bengaluru',
                icon: '📍',
              },
              {
                title: 'Phone',
                value: '+91 8660039954',
                icon: '📞',
              },
              {
                title: 'Email',
                value: 'eco@plants.group',
                icon: '📧',
              },
            ].map((item, index) => (
              <div
                key={index}
                className="bg-green-50 p-6 rounded-xl text-center"
              >
                <span className="text-4xl mb-4 block">{item.icon}</span>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  {item.title}
                </h3>
                <p className="text-gray-700 font-medium">{item.value}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Contact Form */}
      <ContactForm />

      {/* CTA */}
      <section className="py-16 bg-white">
        <div className="container mx-auto px-4 max-w-3xl text-center">
          <h2 className="text-3xl font-bold text-gray-900 mb-6">
            Need Immediate Help?
          </h2>
          <p className="text-lg text-gray-600 mb-8">
            Call us directly or WhatsApp us for quick response.
          </p>

          <div className="flex flex-wrap justify-center gap-4">
            <a
              href="tel:+918660039954"
              className="inline-flex items-center px-6 py-3 bg-green-700 hover:bg-green-800 text-white rounded-lg font-semibold"
            >
              <span className="mr-2">📞</span> Call Now
            </a>
            <a
              href="https://wa.me/8660039954"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center px-6 py-3 bg-green-700 hover:bg-green-800 text-white rounded-lg font-semibold"
            >
              <span className="mr-2">💬</span> WhatsApp
            </a>
          </div>
        </div>
      </section>
    </div>
  )
}
