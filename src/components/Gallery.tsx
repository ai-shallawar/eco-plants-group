'use client'

import { useState } from 'react'
import Image from 'next/image'
import { Card } from '@/components/ui/Card'

const GALLERY_ITEMS = [
  {
    title: 'Balcony Garden',
    image: '/images/gallery/balcony-garden.jpg',
    category: 'Garden',
    gradient: 'from-green-400 to-emerald-500',
  },
  {
    title: 'Terrace Garden',
    image: '/images/gallery/terrace-garden.jpg',
    category: 'Garden',
    gradient: 'from-teal-400 to-green-500',
  },
  {
    title: 'Vertical Garden Wall',
    image: '/images/gallery/vertical-garden.jpg',
    category: 'Garden',
    gradient: 'from-emerald-400 to-teal-500',
  },
  {
    title: 'Areca Palm Plantation',
    image: '/images/gallery/areca-palm.jpg',
    category: 'Plants',
    gradient: 'from-green-500 to-teal-600',
  },
  {
    title: 'Villa Landscaping',
    image: '/images/gallery/villa-landscaping.jpg',
    category: 'Landscaping',
    gradient: 'from-teal-500 to-green-600',
  },
  {
    title: 'Hardscape Pathway',
    image: '/images/gallery/hardscape.jpg',
    category: 'Hardscape',
    gradient: 'from-emerald-500 to-green-700',
  },
  {
    title: 'Indoor Office Plants',
    image: '/images/gallery/indoor-plants.jpg',
    category: 'Office',
    gradient: 'from-green-400 to-teal-600',
  },
  {
    title: 'Hotel Garden Design',
    image: '/images/gallery/hotel-garden.jpg',
    category: 'Landscaping',
    gradient: 'from-teal-400 to-emerald-600',
  },
]

const CATEGORIES = [
  'All',
  'Garden',
  'Landscaping',
  'Plants',
  'Hardscape',
  'Office',
]

export const Gallery = () => {
  const [activeCategory, setActiveCategory] = useState('All')

  const filteredItems =
    activeCategory === 'All'
      ? GALLERY_ITEMS
      : GALLERY_ITEMS.filter((item) => item.category === activeCategory)

  return (
    <section
      id="gallery"
      className="relative py-24 bg-gradient-to-b from-gray-50 via-white to-gray-50 overflow-hidden"
    >
      {/* Background decorative elements */}
      <div className="absolute inset-0 opacity-20">
        <div className="absolute top-20 left-10 w-96 h-96 bg-green-200/40 rounded-full blur-3xl" />
        <div className="absolute bottom-20 right-10 w-80 h-80 bg-teal-200/30 rounded-full blur-3xl" />
      </div>

      <div className="container mx-auto px-4 relative z-10">
        {/* Section Header with decorative element */}
        <div className="text-center mb-12 animate-fade-in">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-green-100/80 rounded-full text-green-700 text-sm font-medium mb-6">
            <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
            Our Work Speaks
          </div>
          <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6 tracking-tight">
            Project{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-green-600 to-teal-600">
              Gallery
            </span>
          </h2>
          <div className="w-24 h-1.5 bg-gradient-to-r from-green-500 to-teal-500 rounded-full mx-auto mb-6" />
          <p className="text-lg text-gray-600 max-w-2xl mx-auto leading-relaxed">
            See our beautiful landscaping projects and garden installations
          </p>
        </div>

        {/* Category Filter with glassmorphism */}
        <div className="flex flex-wrap justify-center gap-3 mb-12 animate-fade-in">
          {CATEGORIES.map((category) => (
            <button
              key={category}
              onClick={() => setActiveCategory(category)}
              className={`px-5 py-2.5 rounded-full text-sm font-semibold transition-all duration-300 ${
                activeCategory === category
                  ? 'bg-gradient-to-r from-green-600 to-teal-600 text-white shadow-lg shadow-green-500/20'
                  : 'bg-white/80 backdrop-blur-sm text-gray-600 hover:bg-green-50 border border-gray-200/50 hover:border-green-300/50'
              }`}
            >
              {category}
            </button>
          ))}
        </div>

        {/* Gallery Grid with glassmorphism */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-16">
          {filteredItems.map((item, index) => (
            <div
              key={index}
              className="group relative animate-fade-in"
              style={{ animationDelay: `${index * 100}ms` }}
            >
              {/* Card background glow */}
              <div className="absolute -inset-0.5 bg-gradient-to-r from-green-400 to-teal-400 rounded-2xl opacity-0 group-hover:opacity-20 blur-lg transition-all duration-500" />

              <Card className="relative overflow-hidden hover:shadow-2xl hover:shadow-green-100/50 transition-all duration-500 hover:-translate-y-2">
                {/* Image container with gradient placeholder */}
                <div className="relative aspect-[4/3] bg-gradient-to-br from-gray-100 to-gray-200 overflow-hidden">
                  <Image
                    src={item.image}
                    alt={item.title}
                    fill
                    className="object-cover transition-all duration-700 group-hover:scale-110 group-hover:rotate-1"
                  />
                  {/* Gradient overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-black/10 to-transparent opacity-60 group-hover:opacity-80 transition-opacity duration-300" />

                  {/* Category badge */}
                  <div className="absolute top-4 left-4">
                    <span className="px-3 py-1.5 bg-white/20 backdrop-blur-md border border-white/30 rounded-full text-white text-xs font-semibold">
                      {item.category}
                    </span>
                  </div>

                  {/* Hover overlay with zoom icon */}
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-all duration-300 flex items-center justify-center">
                    <div className="w-12 h-12 rounded-full bg-white/0 group-hover:bg-white/20 backdrop-blur-sm border border-white/0 group-hover:border-white/40 flex items-center justify-center transition-all duration-300 group-hover:w-12 group-hover:h-12 opacity-0 group-hover:opacity-100">
                      <svg
                        className="w-5 h-5 text-white"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M21 21l-6-6m6-6v10a4 4 0 01-4 4h-2a4 4 0 01-4-4V8a4 4 0 014-4h2a4 4 0 014 4v2"
                        />
                      </svg>
                    </div>
                  </div>
                </div>

                {/* Card content */}
                <div className="px-6 py-5 bg-white/90 backdrop-blur-sm">
                  <h3 className="font-bold text-gray-900 text-lg group-hover:text-green-700 transition-colors duration-300">
                    {item.title}
                  </h3>
                  <div className="flex items-center justify-between mt-2">
                    <span className="text-xs text-gray-500 uppercase tracking-wider font-medium">
                      {item.category}
                    </span>
                    <span className="inline-flex items-center text-green-600 text-sm font-semibold group-hover/link:text-teal-600 transition-colors">
                      View Details
                      <span className="ml-1 group-hover/link:translate-x-1 transition-transform duration-300">
                        →
                      </span>
                    </span>
                  </div>
                </div>
              </Card>
            </div>
          ))}
        </div>

        {/* CTA section */}
        <div className="text-center animate-fade-in">
          <div className="relative bg-gradient-to-r from-green-600 via-emerald-600 to-teal-600 rounded-3xl p-10 md:p-12 overflow-hidden">
            {/* Background pattern */}
            <div className="absolute inset-0 opacity-10">
              <div
                className="w-full h-full"
                style={{
                  backgroundImage:
                    'radial-gradient(circle at 2px 2px, white 1px, transparent 0)',
                  backgroundSize: '24px 24px',
                }}
              />
            </div>
            {/* Glow effects */}
            <div className="absolute top-0 right-0 w-48 h-48 bg-white/10 rounded-full blur-3xl" />
            <div className="absolute bottom-0 left-0 w-64 h-64 bg-teal-300/10 rounded-full blur-3xl" />

            <div className="relative z-10">
              <h3 className="text-2xl md:text-3xl font-bold text-white mb-4 tracking-tight">
                Love What You See?
              </h3>
              <p className="text-green-100 mb-8 max-w-xl mx-auto leading-relaxed">
                Let us create a similar masterpiece for your space. Get a free
                design consultation today.
              </p>
              <div className="flex flex-wrap justify-center gap-4">
                <a
                  href="/contact"
                  className="inline-flex items-center px-8 py-4 bg-white text-green-700 rounded-xl font-bold shadow-2xl shadow-black/10 transition-all duration-300 hover:shadow-white/20 hover:-translate-y-1 hover:scale-105"
                >
                  Get Free Design Consultation
                  <span className="ml-2">→</span>
                </a>
                <a
                  href="/projects"
                  className="inline-flex items-center px-8 py-4 bg-green-500/20 backdrop-blur-sm border border-white/20 text-white rounded-xl font-bold transition-all duration-300 hover:bg-green-500/30 hover:-translate-y-1"
                >
                  View All Projects
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
