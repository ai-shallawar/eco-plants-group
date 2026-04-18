'use client'

import { PRICING, PROJECT_TYPES } from '@/lib/constants'
import styles from './Pricing.module.css'
import { Calculator } from './Calculator'

export const Pricing = () => {
  // Icon mapping for each project type
  const projectIcons: Record<string, string> = {
    'balcony-garden': '🏡',
    'terrace-garden': '🌤️',
    landscaping: '🌳',
    'vertical-garden': '🌱',
    hardscaping: '🪨',
  }

  // Feature lists specific to each project type for more relevant info
  const projectFeatures: Record<string, string[]> = {
    'balcony-garden': [
      'Weight-safe planting system',
      'Anti-rust mesh containers',
      'Premium soil & fertilizer',
      'Auto drip irrigation option',
      'Seasonal plant replacement',
    ],
    'terrace-garden': [
      'Waterproofing protection',
      'Heavy-duty mesh barriers',
      'Premium potting mix blend',
      'Complete irrigation setup',
      'Sun-resistant plant selection',
    ],
    landscaping: [
      'Complete ground preparation',
      'Premium plant varieties',
      'Automated irrigation system',
      'Professional landscape design',
      '3D visualization included',
      'Maintenance for 3 months',
    ],
    'vertical-garden': [
      'Modular planter panels',
      'Geotextile fabric layers',
      'Drip irrigation integrated',
      'Shade-resistant plants',
      'Structural mounting hardware',
    ],
    hardscaping: [
      'Natural stone selection',
      'Paver installation',
      'Drainage optimization',
      'Plant integration design',
      'Long-lasting materials',
    ],
  }

  return (
    <section
      id="pricing"
      className={`${styles.pricingSection} relative overflow-hidden`}
    >
      {/* Background decorative elements */}
      <div className="absolute inset-0 opacity-20">
        <div className="absolute top-10 right-10 w-72 h-72 bg-green-200/50 rounded-full blur-3xl" />
        <div className="absolute bottom-10 left-10 w-96 h-96 bg-teal-200/40 rounded-full blur-3xl" />
      </div>

      <div className={`${styles.container} relative z-10`}>
        {/* Section Header */}
        <div className={`${styles.sectionHeader} animate-fade-in`}>
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-green-100/80 rounded-full text-green-700 text-sm font-medium mb-6">
            <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
            Transparent Pricing
          </div>
          <h2 className={`${styles.pricingTitle} text-4xl md:text-5xl`}>
            Per Sqft{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-green-600 to-teal-600">
              Pricing Model
            </span>
          </h2>
          <p className={`${styles.pricingSubtitle} max-w-2xl mx-auto`}>
            All projects are priced based on square feet area with transparent
            pricing. We provide the best value for your money with no hidden
            costs.
          </p>
          <div className="w-24 h-1.5 bg-gradient-to-r from-green-500 to-teal-500 rounded-full mx-auto mt-6" />
        </div>

        {/* Pricing Grid */}
        <div className={`${styles.pricingGrid} mb-16`}>
          {PROJECT_TYPES.map((project) => {
            const rates =
              PRICING.baseRates[project.id as keyof typeof PRICING.baseRates]
            const isPopular = project.id === 'landscaping'
            const features =
              projectFeatures[project.id] || projectFeatures['landscaping']

            return (
              <div
                key={project.id}
                className={`${styles.pricingCard} group relative flex flex-col ${isPopular ? styles.popularCard : ''}`}
              >
                {/* Popular badge - fixed with proper padding to prevent text breaking */}
                {isPopular && (
                  <div className="absolute -top-4 left-1/2 -translate-x-1/2 z-10">
                    <span className="px-6 py-2.5 bg-gradient-to-r from-amber-400 via-orange-400 to-amber-500 text-white text-sm font-bold rounded-full shadow-xl whitespace-nowrap border-2 border-white/30">
                      ✨ Most Popular
                    </span>
                  </div>
                )}

                {/* Card Header with Icon */}
                <div
                  className={`${styles.cardHeader} relative overflow-hidden`}
                  style={{
                    background: isPopular
                      ? 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)'
                      : 'linear-gradient(135deg, #059669 0%, #0d9483 100%)',
                  }}
                >
                  {/* Pattern overlay */}
                  <div className="absolute inset-0 opacity-10">
                    <div
                      className="w-full h-full"
                      style={{
                        backgroundImage:
                          'radial-gradient(circle at 2px 2px, white 1px, transparent 0)',
                        backgroundSize: '20px 20px',
                      }}
                    />
                  </div>
                  {/* Shine effect */}
                  <div className="absolute top-0 -right-full w-1/2 h-full bg-gradient-to-r from-transparent via-white/10 to-transparent skew-x-12 group-hover:animate-shine" />

                  <div className="relative z-10 flex flex-col items-center gap-3 pb-4 pt-5">
                    {/* Large Icon Container */}
                    <div className="w-20 h-20 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center shadow-lg border border-white/20 group-hover:scale-110 transition-transform duration-300">
                      <span className="text-4xl">
                        {projectIcons[project.id]}
                      </span>
                    </div>
                    {/* Project Name */}
                    <div className="text-center">
                      <h3
                        className={`${styles.cardTitle} text-lg text-white font-bold tracking-tight`}
                      >
                        {project.name}
                      </h3>
                      {isPopular && (
                        <span className="text-amber-100 text-xs font-medium mt-1 block">
                          Trusted by 500+ customers
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Card Content */}
                <div className={`${styles.cardContent} flex flex-col flex-1`}>
                  {/* Price Section */}
                  <div className="mb-6 pb-6 border-b border-gray-100">
                    <p className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-2">
                      Starting from
                    </p>
                    <div
                      className={`${styles.priceRange} flex items-baseline justify-center gap-2 mb-2`}
                    >
                      <span
                        className={`${styles.minPrice} text-3xl font-extrabold text-green-700`}
                      >
                        ₹{rates.min}
                      </span>
                      <span className="text-gray-400 font-medium">–</span>
                      <span
                        className={`${styles.maxPrice} text-3xl font-extrabold text-green-700`}
                      >
                        ₹{rates.max}
                      </span>
                    </div>
                    <p
                      className={`${styles.pricePerFoot} text-sm text-gray-500 font-medium text-center`}
                    >
                      per square foot
                    </p>
                  </div>

                  {/* Features Section */}
                  <div className="mb-6 flex-1">
                    <p className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-3">
                      {'What' + String.fromCharCode(39) + 's Included'}
                    </p>
                    <ul className={styles.featureList}>
                      {features.map((feature, index) => (
                        <li
                          key={index}
                          className={`${styles.featureItem} flex items-start gap-2.5`}
                        >
                          <span
                            className={`${styles.checkmark} w-5 h-5 rounded-full bg-green-100 text-green-600 flex items-center justify-center text-xs flex-shrink-0 mt-0.5`}
                          >
                            ✓
                          </span>
                          <span className="text-gray-700 text-sm leading-relaxed">
                            {feature}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* CTA Button */}
                  <div className="pt-4 border-t border-gray-100">
                    <a
                      href="/contact"
                      className={`block w-full text-center py-3.5 px-6 rounded-xl font-semibold transition-all duration-300 ${
                        isPopular
                          ? 'bg-gradient-to-r from-amber-400 to-orange-400 text-white hover:from-amber-500 hover:to-orange-500 shadow-lg hover:shadow-xl hover:-translate-y-0.5'
                          : 'bg-gradient-to-r from-green-50 to-emerald-50 text-green-700 hover:from-green-100 hover:to-emerald-100 border border-green-200 hover:-translate-y-0.5'
                      }`}
                    >
                      Get Free Quote <span className="ml-1">→</span>
                    </a>
                  </div>
                </div>
              </div>
            )
          })}
        </div>

        {/* Pricing Factors */}
        <div className={`${styles.pricingFactors} animate-fade-in`}>
          <h3 className={`${styles.factorsTitle} text-center mb-8`}>
            Final Cost Depends On:
          </h3>
          <div className={styles.factorsGrid}>
            {PRICING.factors.map((factor, index) => (
              <div key={index} className={styles.factorItem}>
                <span className={styles.checkmark}>✓</span>
                <p className={styles.factorText}>{factor}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Calculator Section */}
        <div className={`${styles.calculatorSection} animate-fade-in`}>
          <div className="text-center mb-8">
            <h3 className="text-3xl md:text-4xl font-bold text-gray-900 mb-3">
              Estimate Your{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-green-600 to-teal-600">
                Project Cost
              </span>
            </h3>
            <p className="text-gray-600 max-w-xl mx-auto">
              Use our interactive calculator to get an instant estimate for your
              project
            </p>
          </div>
          <Calculator />
        </div>
      </div>
    </section>
  )
}
