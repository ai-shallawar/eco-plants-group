import type { Metadata } from 'next'
import Link from 'next/link'

export const metadata: Metadata = {
  title: 'Wholesale Plants | Eco Plants Group - Bulk Plant Supply in Bengaluru',
  description:
    'Bulk plant supply from Eco Plants Group. We supply Areca Palm, Red Dracaena, Fern, and Peace Lily plants for commercial projects.',
}

export default function WholesalePlantsPage() {
  return (
    <div className="min-h-screen bg-white">
      {/* Hero Section */}
      <section className="bg-green-700 text-white py-16">
        <div className="container mx-auto px-4 text-center max-w-3xl">
          <h1 className="text-4xl md:text-5xl font-bold mb-6">
            Wholesale Plant Supply
          </h1>
          <p className="text-xl text-green-100">
            Bulk plant supply for builders, contractors, and commercial projects
          </p>
        </div>
      </section>

      {/* Important Notice */}
      <section className="py-16 bg-red-50 border-b border-red-200">
        <div className="container mx-auto px-4 max-w-3xl text-center">
          <h2 className="text-xl font-bold text-red-700 mb-4">
            Important Notice
          </h2>
          <p className="text-gray-700">
            We supply plants in bulk only for landscaping projects. Individual
            plant retail sales are not available.
          </p>
        </div>
      </section>

      {/* Our Plants */}
      <section className="py-16 bg-white">
        <div className="container mx-auto px-4 max-w-5xl">
          <h2 className="text-3xl font-bold text-gray-900 mb-12 text-center">
            Our Plants
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {[
              {
                name: 'Areca Palm (Dypsis lutescens)',
                description:
                  'The most popular plant for modern landscaping. Elegant appearance with air-purifying properties.',
                image: '🌿',
              },
              {
                name: 'Red Dracaena',
                description:
                  'Vibrant red-colored plant ideal for adding color to garden designs.',
                image: '🔴',
              },
              {
                name: 'Fern',
                description:
                  'Natural-looking green plant for realistic garden aesthetics.',
                image: '🌿',
              },
              {
                name: 'Peace Lily',
                description:
                  'Elegant white plant that adds a touch of sophistication to any garden.',
                image: '⚪',
              },
            ].map((plant, index) => (
              <div
                key={index}
                className="bg-green-50 rounded-xl shadow-sm hover:shadow-lg transition-all duration-300 overflow-hidden"
              >
                <div className="p-6">
                  <span className="text-4xl mb-4 block">{plant.image}</span>
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">
                    {plant.name}
                  </h3>
                  <p className="text-gray-600 mb-4">{plant.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Target Customers */}
      <section className="py-16 bg-green-50">
        <div className="container mx-auto px-4 max-w-5xl">
          <h2 className="text-3xl font-bold text-gray-900 mb-8">
            Target Customers
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[
              'Villa Owners',
              'Apartment Owners',
              'Builders',
              'Architects',
              'Interior Designers',
              'Commercial Offices',
              'Hotels',
              'Resorts',
              'Gated Communities',
            ].map((customer, index) => (
              <div
                key={index}
                className="bg-white p-6 rounded-xl shadow-sm flex items-center gap-4"
              >
                <span className="text-green-700 text-xl">✓</span>
                <span className="font-medium text-gray-800">{customer}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How to Order */}
      <section className="py-16 bg-white">
        <div className="container mx-auto px-4 max-w-5xl">
          <h2 className="text-3xl font-bold text-gray-900 mb-8">
            How to Order
          </h2>

          <div className="space-y-6">
            {[
              {
                title: '1. Contact Us',
                description:
                  'Send us your plant requirements and project details.',
              },
              {
                title: '2. Get Quote',
                description:
                  'We will provide a quote based on your requirements.',
              },
              {
                title: '3. Confirm Order',
                description: 'Confirm the order with your approved quote.',
              },
              {
                title: '4. Delivery',
                description: 'Plants will be delivered to your location.',
              },
            ].map((step, index) => (
              <div key={index} className="flex items-start gap-4">
                <span className="bg-green-700 text-white rounded-lg w-8 h-8 flex items-center justify-center flex-shrink-0">
                  {step.title.split('.')[0]}
                </span>
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-1">
                    {step.title}
                  </h3>
                  <p className="text-gray-600">{step.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 bg-green-700 text-white">
        <div className="container mx-auto px-4 max-w-3xl text-center">
          <h2 className="text-3xl font-bold mb-6">
            Ready to Start Your Project?
          </h2>
          <p className="text-lg text-green-100 mb-8">
            Contact us for bulk plant supply for your landscaping project.
          </p>

          <div className="flex flex-wrap justify-center gap-4">
            <Link
              href="/contact"
              className="inline-flex items-center px-6 py-3 bg-white text-green-700 rounded-lg font-semibold"
            >
              <span className="mr-2">📝</span> Get Quote
            </Link>
            <a
              href="tel:+918660039954"
              className="inline-flex items-center px-6 py-3 bg-green-500 hover:bg-green-400 text-white rounded-lg font-semibold"
            >
              <span className="mr-2">📞</span> Call Now
            </a>
          </div>
        </div>
      </section>
    </div>
  )
}
