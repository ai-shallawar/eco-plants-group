import type { Metadata } from 'next'
import Link from 'next/link'

export const metadata: Metadata = {
  title: 'Projects | Eco Plants Group - Landscaping Projects in Bengaluru',
  description:
    'Showcase of landscaping projects by Eco Plants Group including balcony gardens, terrace gardens, and vertical gardens.',
}

export default function ProjectsPage() {
  return (
    <div className="min-h-screen bg-white">
      {/* Hero Section */}
      <section className="bg-green-700 text-white py-16">
        <div className="container mx-auto px-4 text-center max-w-3xl">
          <h1 className="text-4xl md:text-5xl font-bold mb-6">Our Projects</h1>
          <p className="text-xl text-green-100">
            Showcase of our landscaping projects
          </p>
        </div>
      </section>

      {/* Project Gallery */}
      <section className="py-16 bg-white">
        <div className="container mx-auto px-4 max-w-5xl">
          <h2 className="text-3xl font-bold text-gray-900 mb-12 text-center">
            Project Gallery
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              {
                title: 'Balcony Garden',
                description: 'Complete balcony garden setup for villa owners.',
                image: ' balcon',
              },
              {
                title: 'Terrace Garden',
                description: 'Beautiful terrace garden for apartment owners.',
                image: '屋顶',
              },
              {
                title: 'Vertical Garden Wall',
                description:
                  'Wall-mounted garden for space-efficient plant cultivation.',
                image: '垂直',
              },
              {
                title: 'Areca Palm Plantation',
                description:
                  'Large-scale Areca Palm cultivation for commercial projects.',
                image: '🌿',
              },
              {
                title: 'Villa Landscaping',
                description:
                  'Complete villa landscaping with integrated garden design.',
                image: '别墅',
              },
              {
                title: 'Hardscape Pathway',
                description:
                  'Elegant hardscape solution for garden boundaries.',
                image: '硬化',
              },
            ].map((project, index) => (
              <div
                key={index}
                className="group rounded-xl overflow-hidden shadow-sm hover:shadow-lg transition-all duration-300"
              >
                <div className="aspect-video bg-green-50 flex items-center justify-center text-6xl">
                  {project.image}
                </div>
                <div className="p-4">
                  <h3 className="text-lg font-semibold text-gray-900 mb-1">
                    {project.title}
                  </h3>
                  <p className="text-gray-600 text-sm">{project.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Project Types */}
      <section className="py-16 bg-green-50">
        <div className="container mx-auto px-4 max-w-5xl">
          <h2 className="text-3xl font-bold text-gray-900 mb-8">
            Project Types
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                title: 'Indoor Gardening',
                description: 'Perfect for offices and commercial spaces.',
              },
              {
                title: 'Balcony Gardening',
                description: 'Transform your balcony into a beautiful garden.',
              },
              {
                title: 'Terrace Gardening',
                description:
                  'Complete terrace garden for your perfect outdoor space.',
              },
            ].map((item, index) => (
              <div key={index} className="bg-white p-6 rounded-xl shadow-sm">
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  {item.title}
                </h3>
                <p className="text-gray-600 text-sm">{item.description}</p>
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
