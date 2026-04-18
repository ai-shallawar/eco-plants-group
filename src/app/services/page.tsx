import type { Metadata } from 'next'
import Link from 'next/link'

export const metadata: Metadata = {
  title: 'Services | Eco Plants Group - Landscaping Services in Bengaluru',
  description:
    'Professional landscaping services from Eco Plants Group including indoor gardening, balcony garden, terrace garden, vertical garden, and hardscaping.',
}

export default function ServicesPage() {
  return (
    <div className="min-h-screen bg-white">
      {/* Hero Section */}
      <section className="bg-green-700 text-white py-16">
        <div className="container mx-auto px-4 text-center max-w-3xl">
          <h1 className="text-4xl md:text-5xl font-bold mb-6">Our Services</h1>
          <p className="text-xl text-green-100">
            Comprehensive gardening and landscaping solutions
          </p>
        </div>
      </section>

      {/* Services Grid */}
      <section className="py-16 bg-white">
        <div className="container mx-auto px-4 max-w-5xl">
          <h2 className="text-3xl font-bold text-gray-900 mb-12 text-center">
            Our Services
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {[
              {
                title: 'Indoor Gardening',
                description:
                  'Professional indoor plant installation and maintenance for offices, homes, and commercial spaces.',
                icon: '🌿',
              },
              {
                title: 'Balcony Gardening',
                description:
                  'Transform your balcony into a beautiful garden with our complete setup service.',
                icon: ' balcon',
              },
              {
                title: 'Terrace Gardening',
                description:
                  'Complete terrace garden design and installation for your perfect outdoor space.',
                icon: '屋顶',
              },
              {
                title: 'Vertical Gardening',
                description:
                  'Wall-mounted garden solutions for space-efficient plant cultivation.',
                icon: '垂直',
              },
              {
                title: 'Landscaping',
                description:
                  'Full-scale garden design and installation for villas, apartments, and commercial spaces.',
                icon: ' landscaping',
              },
              {
                title: 'Hardscaping',
                description:
                  'Professional hardscape solutions for elegant garden boundaries and pathways.',
                icon: '硬化',
              },
              {
                title: 'Irrigation Setup',
                description:
                  'Automatic irrigation systems for consistent plant health and growth.',
                icon: '💧',
              },
            ].map((service, index) => (
              <div
                key={index}
                className="bg-green-50 rounded-xl shadow-sm hover:shadow-lg transition-all duration-300 overflow-hidden"
              >
                <div className="p-6">
                  <span className="text-4xl mb-4 block">{service.icon}</span>
                  <h3 className="text-xl font-semibold text-gray-900 mb-3">
                    {service.title}
                  </h3>
                  <p className="text-gray-600 mb-4">{service.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="py-16 bg-green-700 text-white">
        <div className="container mx-auto px-4 max-w-5xl">
          <h2 className="text-3xl font-bold mb-8">
            Why Choose Eco Plants Group?
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                title: 'Expertise',
                description:
                  '15+ years of experience in landscaping and plant cultivation.',
              },
              {
                title: 'Quality',
                description:
                  'Premium plants and materials for long-lasting results.',
              },
              {
                title: 'Service',
                description: 'End-to-end support from design to maintenance.',
              },
            ].map((item, index) => (
              <div key={index} className="bg-white/10 p-6 rounded-xl">
                <h3 className="text-lg font-semibold mb-2">{item.title}</h3>
                <p className="text-green-100">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 bg-white">
        <div className="container mx-auto px-4 max-w-3xl text-center">
          <h2 className="text-3xl font-bold text-gray-900 mb-6">
            Ready to Start Your Project?
          </h2>
          <p className="text-lg text-gray-600 mb-8">
            Get a professional quote for your balcony garden, terrace garden, or
            full landscaping project.
          </p>

          <div className="flex flex-wrap justify-center gap-4">
            <Link
              href="/contact"
              className="inline-flex items-center px-6 py-3 bg-green-700 hover:bg-green-800 text-white rounded-lg font-semibold"
            >
              <span className="mr-2">📝</span> Get Quote
            </Link>
            <a
              href="tel:+918660039954"
              className="inline-flex items-center px-6 py-3 bg-green-700 hover:bg-green-800 text-white rounded-lg font-semibold"
            >
              <span className="mr-2">📞</span> Call Now
            </a>
          </div>
        </div>
      </section>
    </div>
  )
}
