import type { Metadata } from 'next'
import Link from 'next/link'
import styles from './AboutPage.module.css'

const APOSTROPHE = "'"

export const metadata: Metadata = {
  title:
    'About Us | Eco Plants Group - Areca Palm Landscaping Services in Bengaluru',
  description:
    'Learn about Eco Plants Group - Professional landscaping company since 2007 specializing in Areca Palm cultivation and garden design services.',
}

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-white">
      {/* Hero Section */}
      <section className={styles.heroSection}>
        <div className={styles.container}>
          <h1 className={styles.heroTitle}>About Eco Plants Group</h1>
          <p className={styles.heroSubtitle}>
            Professional landscaping company since 2007
          </p>
        </div>
      </section>

      {/* Our Story */}
      <section className={styles.storySection}>
        <div className={styles.container}>
          <h2 className={styles.storyTitle}>Our Story</h2>
          <div className={styles.storyContent}>
            <p>
              Eco Plants Group was established in 2007 in Bengaluru with a
              vision to bring professional landscaping services to the city.
              {'Over the years, we have evolved into India' +
                APOSTROPHE +
                's trusted Areca Palm'}
              landscaping experts.
            </p>
            <p>
              Our journey began with a simple idea: to create beautiful,
              sustainable garden environments for people who want to enhance
              their living and working spaces. We specialize in Areca Palm
              cultivation and project-based landscaping services.
            </p>
            <p>
              With 15+ years of experience, we have perfected our craft and now
              offer comprehensive gardening solutions for villas, apartments,
              commercial spaces, and more.
            </p>
          </div>
        </div>
      </section>

      {/* Our Values */}
      <section className={styles.valuesSection}>
        <div className={styles.container}>
          <h2 className={styles.valuesTitle}>Our Values</h2>

          <div className={styles.valuesGrid}>
            {[
              {
                title: 'Expertise',
                description:
                  'Deep knowledge of Areca Palm cultivation and landscaping techniques.',
              },
              {
                title: 'Quality',
                description:
                  'Premium plants and materials for long-lasting garden solutions.',
              },
              {
                title: 'Service',
                description:
                  'End-to-end support from design to maintenance guidance.',
              },
            ].map((value, index) => (
              <div key={index} className={styles.valueCard}>
                <h3 className={styles.valueTitle}>{value.title}</h3>
                <p className={styles.valueDescription}>{value.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Our Specialization */}
      <section className={styles.specializationSection}>
        <div className={styles.container}>
          <h2 className={styles.specializationTitle}>Our Specialization</h2>

          <div className={styles.specializationList}>
            {[
              {
                title: 'Areca Palm Cultivation',
                description:
                  'Expertise in cultivating and supplying Areca Palm (Dypsis lutescens) for landscaping projects.',
              },
              {
                title: 'Project-Based Landscaping',
                description:
                  'Pricing per square foot for comprehensive garden solutions.',
              },
              {
                title: 'Bulk Plant Supply',
                description:
                  'Wholesale supply of premium plants for builders and commercial projects.',
              },
            ].map((item, index) => (
              <div key={index} className={styles.specializationItem}>
                <span className={styles.numberBadge}>{index + 1}</span>
                <div>
                  <h3 className={styles.specializationTitle}>{item.title}</h3>
                  <p className={styles.specializationDescription}>
                    {item.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className={styles.ctaSection}>
        <div className={styles.container}>
          <h2 className={styles.ctaTitle}>Ready to Transform Your Space?</h2>
          <p className={styles.ctaSubtitle}>
            Get a professional quote for your balcony garden, terrace garden, or
            full landscaping project.
          </p>

          <div className={styles.ctaButtons}>
            <Link
              href="/contact"
              className={`${styles.ctaButton} ${styles.primary}`}
            >
              <span>📝</span> Get Quote
            </Link>
            <a
              href="tel:+918660039954"
              className={`${styles.ctaButton} ${styles.secondary}`}
            >
              <span>📞</span> Call Now
            </a>
          </div>
        </div>
      </section>
    </div>
  )
}
