'use client'

import { PROCESS_STEPS } from '@/lib/constants'
import { Icon } from '@/components/ui/Icon'

export const Process = () => {
  return (
    <section id="process" className="py-16 bg-green-50">
      <div className="container mx-auto px-4">
        {/* Section Header */}
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
            Our Process
          </h2>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            From site visit to maintenance, we handle everything for you
          </p>
        </div>

        {/* Process Steps */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {PROCESS_STEPS.map((step) => (
            <div key={step.step} className="relative">
              {/* Step Number */}
              <div className="absolute -left-4 top-0 w-8 h-8 bg-green-700 rounded-full flex items-center justify-center text-white font-bold z-1">
                {step.step}
              </div>

              <div className="ml-4 p-6 bg-white rounded-xl shadow-lg">
                <h3 className="text-lg font-bold text-gray-900 mb-2">
                  {step.title}
                </h3>
                <p className="text-gray-600 text-sm leading-relaxed">
                  {step.description}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* CTA */}
        <div className="text-center mt-12">
          <a
            href="/contact"
            className="inline-flex items-center px-6 py-3 bg-green-700 hover:bg-green-800 text-white rounded-lg font-semibold transition-all duration-300"
          >
            Start Your Project
            <Icon name="chevronRight" className="ml-2" />
          </a>
        </div>
      </div>
    </section>
  )
}
