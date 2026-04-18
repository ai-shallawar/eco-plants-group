'use client'

import { SERVICES } from '@/lib/constants'
import { Card, CardContent, CardTitle } from '@/components/ui/Card'
import { Icon } from '@/components/ui/Icon'

export const Services = () => {
  return (
    <section
      id="services"
      className="relative py-24 bg-gradient-to-b from-gray-50 via-white to-gray-50 overflow-hidden"
    >
      {/* Background decorative elements */}
      <div className="absolute inset-0 opacity-30">
        <div className="absolute top-20 left-10 w-96 h-96 bg-green-200/30 rounded-full blur-3xl" />
        <div className="absolute bottom-20 right-10 w-80 h-80 bg-teal-200/30 rounded-full blur-3xl" />
      </div>

      {/* Section header with decorative line */}
      <div className="container mx-auto px-4 relative z-10">
        <div className="text-center mb-16 animate-fade-in">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-green-100/80 rounded-full text-green-700 text-sm font-medium mb-6">
            <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
            What We Offer
          </div>
          <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6 tracking-tight">
            Our Premium{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-green-600 to-teal-600">
              Services
            </span>
          </h2>
          <div className="w-24 h-1.5 bg-gradient-to-r from-green-500 to-teal-500 rounded-full mx-auto mb-6" />
          <p className="text-lg text-gray-600 max-w-2xl mx-auto leading-relaxed">
            Comprehensive gardening and landscaping solutions crafted with
            expertise and passion for your perfect space
          </p>
        </div>

        {/* Services Grid with glassmorphism */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-20">
          {SERVICES.map((service, index) => (
            <div
              key={service.id}
              className="group relative"
              style={{ animationDelay: `${index * 100}ms` }}
            >
              {/* Card background glow */}
              <div className="absolute -inset-0.5 bg-gradient-to-r from-green-400 to-teal-400 rounded-2xl opacity-0 group-hover:opacity-20 blur-lg transition-all duration-500" />

              <Card className="relative h-full bg-white/80 backdrop-blur-sm border border-gray-200/50 hover:border-green-300/50 hover:shadow-2xl hover:shadow-green-100/50 transition-all duration-500 hover:-translate-y-2 overflow-hidden">
                {/* Top gradient bar */}
                <div className="h-1 bg-gradient-to-r from-green-500 via-emerald-500 to-teal-500 rounded-t-2xl" />

                {/* Icon section with glassmorphism */}
                <div className="px-8 pt-8 pb-4">
                  <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-green-500/10 to-teal-500/10 backdrop-blur-sm border border-green-200/30 flex items-center justify-center mb-5 group-hover:from-green-500/20 group-hover:to-teal-500/20 group-hover:scale-110 transition-all duration-300">
                    <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-green-600 to-teal-700 flex items-center justify-center shadow-lg shadow-green-500/20">
                      <Icon
                        name={service.icon}
                        className="text-white"
                        size={28}
                      />
                    </div>
                  </div>
                  <CardTitle className="text-xl text-gray-900 mb-3 group-hover:text-green-700 transition-colors duration-300">
                    {service.title}
                  </CardTitle>
                </div>

                {/* Content */}
                <CardContent className="px-8 pb-8">
                  <p className="text-gray-600 leading-relaxed mb-6">
                    {service.description}
                  </p>
                  <a
                    href="/contact"
                    className="inline-flex items-center text-green-600 font-semibold hover:text-teal-600 transition-colors group/link"
                  >
                    <span className="relative">
                      Learn More
                      <span className="absolute -bottom-0.5 left-0 w-0 h-0.5 bg-gradient-to-r from-green-500 to-teal-500 group-hover/link:w-full transition-all duration-300" />
                    </span>
                    <span className="ml-2 group-hover/link:translate-x-1 transition-transform duration-300">
                      <Icon name="arrowRight" size={16} className="inline" />
                    </span>
                  </a>
                </CardContent>
              </Card>
            </div>
          ))}
        </div>

        {/* CTA with glassmorphism */}
        <div className="text-center animate-fade-in relative">
          <div className="relative bg-gradient-to-r from-green-600 via-emerald-600 to-teal-600 rounded-3xl p-12 md:p-16 overflow-hidden">
            {/* Background pattern */}
            <div className="absolute inset-0 opacity-10">
              <div
                className="w-full h-full"
                style={{
                  backgroundImage: `radial-gradient(circle at 2px 2px, white 1px, transparent 0)`,
                  backgroundSize: '30px 30px',
                }}
              />
            </div>
            {/* Glow effects */}
            <div className="absolute top-0 left-1/4 w-64 h-64 bg-white/10 rounded-full blur-3xl" />
            <div className="absolute bottom-0 right-1/4 w-48 h-48 bg-teal-300/10 rounded-full blur-3xl" />

            <div className="relative z-10">
              <div className="inline-flex items-center gap-2 px-4 py-2 bg-white/10 backdrop-blur-sm rounded-full text-white/90 text-sm font-medium mb-6">
                <span>✨</span> Custom Solutions Available
              </div>
              <h3 className="text-3xl md:text-4xl font-bold text-white mb-4 tracking-tight">
                Need a Custom Garden Solution?
              </h3>
              <p className="text-green-100 mb-10 max-w-xl mx-auto leading-relaxed text-lg">
                We have the right service for every requirement. Let us help you
                create the perfect garden for your space.
              </p>
              <div className="flex flex-wrap justify-center gap-4">
                <a
                  href="/contact"
                  className="inline-flex items-center px-8 py-4 bg-white text-green-700 rounded-xl font-bold shadow-2xl shadow-black/10 transition-all duration-300 hover:shadow-white/20 hover:-translate-y-1 hover:scale-105"
                >
                  Get Professional Quote
                  <Icon name="chevronRight" className="ml-2" size={20} />
                </a>
                <a
                  href="https://wa.me/8660039954"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center px-8 py-4 bg-green-500/20 backdrop-blur-sm border border-white/20 text-white rounded-xl font-bold transition-all duration-300 hover:bg-green-500/30 hover:-translate-y-1"
                >
                  <span className="mr-2">💬</span> WhatsApp Us
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
