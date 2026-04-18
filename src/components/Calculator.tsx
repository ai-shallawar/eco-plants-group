'use client'

import { useState } from 'react'
import styles from './Calculator.module.css'
import { PROJECT_TYPES, PRICING } from '@/lib/constants'
import { formatCurrency } from '@/lib/pricing'

interface PricingResult {
  projectName: string
  areaSqFt: number
  lowEstimate: number
  highEstimate: number
  formattedLow: string
  formattedHigh: string
}

export const Calculator = () => {
  const [projectId, setProjectId] = useState<string>('balcony-garden')
  const [areaSqFt, setAreaSqFt] = useState<string>('')
  const [result, setResult] = useState<PricingResult | null>(null)
  const [error, setError] = useState<string>('')

  const handleCalculate = () => {
    if (!areaSqFt || parseFloat(areaSqFt) <= 0) {
      setError('Please enter a valid area (greater than 0)')
      setResult(null)
      return
    }

    const project = PROJECT_TYPES.find((p) => p.id === projectId)
    if (!project) {
      setError('Invalid project type')
      setResult(null)
      return
    }

    const rates = PRICING.baseRates[projectId as keyof typeof PRICING.baseRates]
    const area = parseFloat(areaSqFt)

    const lowEstimate = area * rates.min
    const highEstimate = area * rates.max

    setResult({
      projectName: project.name,
      areaSqFt: area,
      lowEstimate,
      highEstimate,
      formattedLow: formatCurrency(lowEstimate),
      formattedHigh: formatCurrency(highEstimate),
    })
    setError('')
  }

  return (
    <section id="calculator" className={styles.calculatorSection}>
      <div className={styles.calculatorContainer}>
        <div className={styles.calculatorCard}>
          <h2 className={styles.calculatorTitle}>Project Cost Calculator</h2>

          {/* Project Type */}
          <div className={styles.formGroup}>
            <label className={styles.label}>Project Type</label>
            <select
              value={projectId}
              onChange={(e) => setProjectId(e.target.value)}
              className={styles.selectInput}
            >
              {PROJECT_TYPES.map((project) => (
                <option key={project.id} value={project.id}>
                  {project.name}
                </option>
              ))}
            </select>
          </div>

          {/* Area Input */}
          <div className={styles.formGroup}>
            <label className={styles.label}>Area (in sqft)</label>
            <input
              type="number"
              value={areaSqFt}
              onChange={(e) => setAreaSqFt(e.target.value)}
              placeholder="Enter area in square feet"
              className={`${styles.inputField} ${error ? styles.error : ''}`}
            />
            {error && <p className={styles.disclaimer}>{error}</p>}
          </div>

          {/* Calculate Button */}
          <button onClick={handleCalculate} className={styles.calculateButton}>
            Calculate Estimated Cost
          </button>

          {/* Result */}
          {result && (
            <div className={styles.resultContainer}>
              <h3 className={styles.resultTitle}>Estimated Cost:</h3>
              <div className={styles.resultValue}>
                {result.formattedLow} – {result.formattedHigh}
              </div>
              <p className={styles.resultDescription}>
                For {result.areaSqFt} sqft {result.projectName}
              </p>

              <div className={styles.resultDetails}>
                <p className={styles.disclaimer}>
                  * Final price depends on design complexity, site conditions,
                  plant selection, and materials used.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
