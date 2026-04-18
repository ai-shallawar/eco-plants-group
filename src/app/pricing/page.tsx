import type { Metadata } from 'next'
import Link from 'next/link'

export const metadata: Metadata = {
  title: 'Pricing | Eco Plants Group - Landscaping Cost per Sqft in Bengaluru',
  description:
    'Transparent pricing for landscaping services from Eco Plants Group. All projects priced per square foot.',
}

import { Calculator } from '@/components/Calculator'
import styles from './PricingPage.module.css'

export default function PricingPage() {
  return (
    <div className="min-h-screen bg-white">
      {/* Hero Section */}
      <section className={styles.heroSection}>
        <div className={styles.container}>
          <h1 className={styles.heroTitle}>Pricing</h1>
          <p className={styles.heroSubtitle}>
            All projects priced per square foot
          </p>
        </div>
      </section>

      {/* Pricing Explanation */}
      <section className={styles.explanationSection}>
        <div className={styles.container}>
          <h2 className={styles.explanationTitle}>Per Sqft Pricing Model</h2>
          <div className={styles.explanationContent}>
            <p>
              All our landscaping projects are priced based on the square
              footage of the area to be landscaped. This ensures transparency
              and helps you understand the cost based on their project size.
            </p>
            <p>The final cost depends on several factors including:</p>
            <ul>
              <li>Site condition and accessibility</li>
              <li>Design complexity</li>
              <li>Plant selection</li>
              <li>Irrigation system requirements</li>
              <li>Materials and equipment used</li>
            </ul>
          </div>
        </div>
      </section>

      {/* Pricing Table */}
      <section className={styles.pricingTableSection}>
        <div className={styles.container}>
          {/* Pricing Grid */}
          <div className={styles.pricingGrid}>
            {[
              {
                id: 'balcony-garden',
                name: 'Balcony Garden',
                min: 150,
                max: 350,
              },
              {
                id: 'terrace-garden',
                name: 'Terrace Garden',
                min: 200,
                max: 450,
              },
              {
                id: 'landscaping',
                name: 'Landscaping',
                min: 180,
                max: 500,
              },
              {
                id: 'vertical-garden',
                name: 'Vertical Garden',
                min: 220,
                max: 600,
              },
              {
                id: 'hardscaping',
                name: 'Hardscaping',
                min: 250,
                max: 700,
              },
            ].map((project) => (
              <div key={project.id} className={styles.pricingCard}>
                <div className={styles.cardHeader}>
                  <h3 className={styles.cardTitle}>{project.name}</h3>
                </div>
                <div className={styles.cardContent}>
                  <h4 className={styles.priceRangeTitle}>Price Range</h4>
                  <div className={styles.priceRange}>
                    <span className={styles.minPrice}>₹{project.min}</span>
                    <span className={styles.priceSeparator}>to</span>
                    <span className={styles.maxPrice}>₹{project.max}</span>
                  </div>
                  <p className={styles.pricePerFoot}>per square foot</p>
                </div>
              </div>
            ))}
          </div>

          {/* Pricing Factors */}
          <div className={styles.factorsSection}>
            <h3 className={styles.factorsTitle}>Final Cost Depends On:</h3>
            <div className={styles.factorsGrid}>
              {[
                'Site condition and accessibility',
                'Design complexity and customization',
                'Plant selection and quality',
                'Irrigation system requirements',
                'Materials and infrastructure used',
              ].map((factor, index) => (
                <div key={index} className={styles.factorItem}>
                  <span className={styles.checkmark}>✓</span>
                  <p className={styles.factorText}>{factor}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Calculator Section */}
      <section className={styles.calculatorSection}>
        <div className={styles.container}>
          <h2 className={styles.calculatorTitle}>Calculate Your Estimate</h2>
          <Calculator />
        </div>
      </section>

      {/* FAQ */}
      <section className={styles.faqSection}>
        <div className={styles.container}>
          <h2 className={styles.faqTitle}>Frequently Asked Questions</h2>

          <div className={styles.faqList}>
            {[
              {
                question: 'How do you calculate the cost?',
                answer:
                  'We calculate cost based on the square footage of the area to be landscaped, multiplied by the appropriate rate for your project type.',
              },
              {
                question: 'What factors affect the final cost?',
                answer:
                  'Site condition, design complexity, plant selection, irrigation system requirements, and materials used all affect the final cost.',
              },
              {
                question: 'Do you offer installation services?',
                answer:
                  'Yes, we provide complete installation services along with maintenance guidance.',
              },
            ].map((faq, index) => (
              <div key={index} className={styles.faqItem}>
                <h3 className={styles.faqQuestion}>{faq.question}</h3>
                <p className={styles.faqAnswer}>{faq.answer}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Contact CTA */}
      <section className={styles.contactSection}>
        <div className={styles.container}>
          <h2 className={styles.contactTitle}>
            Ready to Transform Your Space?
          </h2>
          <p className={styles.contactSubtitle}>
            Get a free quote for your landscaping project
          </p>
          <div className={styles.contactButtons}>
            <Link href="/contact" className={styles.contactButton}>
              <span>📞</span> Call Us
            </Link>
            <a
              href="https://wa.me/8660039954"
              target="_blank"
              rel="noopener noreferrer"
              className={styles.contactButton}
            >
              <span>💬</span> WhatsApp
            </a>
          </div>
        </div>
      </section>
    </div>
  )
}
