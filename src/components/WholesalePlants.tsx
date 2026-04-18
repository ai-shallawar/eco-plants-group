'use client'

import { WHOLESALE_PLANTS } from '@/lib/constants'

// Plant-specific icon mapping
const PLANT_ICONS: Record<string, { emoji: string; gradient: string }> = {
  'areca-palm': {
    emoji: '🌴',
    gradient: 'from-green-500 to-emerald-600',
  },
  'red-dracaena': {
    emoji: '🌺',
    gradient: 'from-red-500 to-rose-600',
  },
  fern: {
    emoji: '🌿',
    gradient: 'from-teal-500 to-green-600',
  },
  'peace-lily': {
    emoji: '🤍',
    gradient: 'from-purple-400 to-pink-400',
  },
}

export const WholesalePlants = () => {
  return (
    <section
      id="wholesale-plants"
      className="relative py-24 bg-gradient-to-b from-white via-green-50/30 to-white overflow-hidden"
    >
      {/* Background decorative elements */}
      <div className="absolute inset-0 opacity-20">
        <div className="absolute top-20 right-20 w-80 h-80 bg-teal-200/40 rounded-full blur-3xl" />
        <div className="absolute bottom-20 left-20 w-96 h-96 bg-green-200/30 rounded-full blur-3xl" />
      </div>

      <div className="container mx-auto px-4 relative z-10">
        {/* Section Header with decorative element */}
        <div className="text-center mb-16 animate-fade-in">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-teal-100/80 rounded-full text-teal-700 text-sm font-medium mb-6">
            <span className="w-2 h-2 bg-teal-500 rounded-full animate-pulse" />
            Bulk Plant Supply
          </div>
          <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6 tracking-tight">
            Wholesale{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-teal-600 to-green-600">
              Plant Supply
            </span>
          </h2>
          <div className="w-24 h-1.5 bg-gradient-to-r from-teal-500 to-green-500 rounded-full mx-auto mb-6" />
          <p className="text-lg text-gray-600 max-w-2xl mx-auto leading-relaxed">
            We supply premium quality plants in bulk for professional
            landscaping projects across Bengaluru and surrounding areas
          </p>
        </div>

        {/* Plants Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-20">
          {WHOLESALE_PLANTS.map((plant, index) => {
            const iconData = PLANT_ICONS[plant.id] || PLANT_ICONS['areca-palm']
            const isMain = plant.type === 'main'

            return (
              <div
                key={plant.id}
                className="group relative"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                {/* Card background glow */}
                <div
                  className={`absolute -inset-0.5 bg-gradient-to-r ${iconData.gradient.replace('from-', 'from-').replace('to-', ' to-')} rounded-2xl opacity-0 group-hover:opacity-20 blur-lg transition-all duration-500`}
                />

                <div className="relative h-full bg-white/90 backdrop-blur-sm rounded-2xl border border-gray-200/50 hover:border-teal-300/50 hover:shadow-2xl hover:shadow-green-100/50 transition-all duration-500 hover:-translate-y-2 overflow-hidden">
                  {/* Top gradient bar */}
                  <div
                    className={`h-1.5 bg-gradient-to-r ${iconData.gradient} rounded-t-2xl`}
                  />

                  {/* Icon section */}
                  <div className="px-6 pt-8 pb-4">
                    {/* Icon circle */}
                    <div className="relative w-24 h-24 mx-auto mb-5">
                      {/* Glow effect */}
                      <div
                        className={`absolute inset-0 rounded-full bg-gradient-to-br ${iconData.gradient} opacity-10 blur-xl group-hover:opacity-20 transition-opacity duration-300`}
                      />
                      {/* Main icon */}
                      <div
                        className={`relative w-full h-full rounded-full bg-gradient-to-br ${iconData.gradient} flex items-center justify-center shadow-lg border-4 border-white group-hover:scale-110 transition-transform duration-300`}
                      >
                        <span className="text-4xl filter drop-shadow-md">
                          {iconData.emoji}
                        </span>
                      </div>
                      {/* Badge for main plant */}
                      {isMain && (
                        <div className="absolute -top-1 -right-1 bg-amber-400 text-white text-[10px] font-bold px-2 py-0.5 rounded-full shadow-md border border-white">
                          #1
                        </div>
                      )}
                    </div>

                    {/* Plant name */}
                    <h3 className="text-lg font-bold text-gray-900 text-center mb-2 group-hover:text-teal-700 transition-colors duration-300 leading-tight">
                      {plant.name}
                    </h3>

                    {/* Description */}
                    <p className="text-gray-500 text-center leading-relaxed text-sm">
                      {plant.description}
                    </p>
                  </div>

                  {/* Bottom divider */}
                  <div className="mx-6 my-4 border-t border-gray-100" />

                  {/* Tags */}
                  <div className="px-6 pb-6">
                    <div className="flex flex-wrap gap-2 justify-center">
                      {isMain && (
                        <span className="px-3 py-1 bg-amber-50 text-amber-700 text-xs font-semibold rounded-full border border-amber-200">
                          Best Seller
                        </span>
                      )}
                      <span className="px-3 py-1 bg-green-50 text-green-700 text-xs font-semibold rounded-full border border-green-200">
                        Wholesale
                      </span>
                      <span className="px-3 py-1 bg-teal-50 text-teal-700 text-xs font-semibold rounded-full border border-teal-200">
                        Bulk Only
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            )
          })}
        </div>

        {/* Wholesale Info with glassmorphism */}
        <div className="animate-fade-in relative">
          <div className="relative bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 rounded-3xl p-10 md:p-12 overflow-hidden">
            {/* Background pattern */}
            <div className="absolute inset-0 opacity-5">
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
            <div className="absolute top-0 right-0 w-64 h-64 bg-teal-500/10 rounded-full blur-3xl" />
            <div className="absolute bottom-0 left-0 w-48 h-48 bg-green-500/10 rounded-full blur-3xl" />

            <div className="relative z-10">
              <div className="text-center mb-10">
                <h3 className="text-2xl md:text-3xl font-bold text-white mb-3 tracking-tight">
                  Wholesale Available For:
                </h3>
                <p className="text-gray-400">
                  We partner with professionals to deliver quality landscaping
                </p>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-10">
                {[
                  { icon: '🏗️', name: 'Builders' },
                  { icon: '🔨', name: 'Contractors' },
                  { icon: '📐', name: 'Architects' },
                  { icon: '🏢', name: 'Commercial' },
                ].map((item, index) => (
                  <div
                    key={index}
                    className="text-center p-6 rounded-2xl bg-white/5 backdrop-blur-sm border border-white/10 hover:bg-white/10 hover:border-teal-400/30 transition-all duration-300 hover:-translate-y-1"
                  >
                    <div className="text-4xl mb-3 filter drop-shadow-lg">
                      {item.icon}
                    </div>
                    <p className="text-white font-semibold text-sm">
                      {item.name}
                    </p>
                  </div>
                ))}
              </div>

              <div className="bg-teal-500/10 backdrop-blur-sm border border-teal-400/20 rounded-2xl p-6">
                <div className="flex items-start gap-3">
                  <span className="text-xl mt-0.5">ℹ️</span>
                  <div>
                    <p className="text-gray-300 text-sm leading-relaxed italic">
                      No individual plant retail sales. Plants are supplied only
                      in bulk or along with service projects. Contact us for
                      wholesale inquiries.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* CTA section */}
        <div className="text-center mt-12 animate-fade-in">
          <a
            href="/contact"
            className="inline-flex items-center px-8 py-4 bg-gradient-to-r from-teal-600 to-green-600 text-white rounded-xl font-bold shadow-2xl shadow-teal-500/20 transition-all duration-300 hover:shadow-teal-500/40 hover:-translate-y-1 hover:scale-105"
          >
            Request Wholesale Catalog
            <span className="ml-2">
              <svg
                className="w-5 h-5 inline"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M17 8l4 4m0 0l-4 4m4-4H3"
                />
              </svg>
            </span>
          </a>
        </div>
      </div>
    </section>
  )
}
