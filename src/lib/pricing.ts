// Eco Plants Group Pricing Logic

import { PRICING, PROJECT_TYPES } from '@/lib/constants'

export interface ProjectPricing {
  projectId: string
  projectName: string
  minRate: number
  maxRate: number
}

export interface PricingResult {
  projectId: string
  projectName: string
  areaSqFt: number
  lowEstimate: number
  highEstimate: number
  formattedLow: string
  formattedHigh: string
}

export const getProjectPricing = (): ProjectPricing[] => {
  return PROJECT_TYPES.map((project) => ({
    projectId: project.id,
    projectName: project.name,
    minRate:
      PRICING.baseRates[project.id as keyof typeof PRICING.baseRates].min,
    maxRate:
      PRICING.baseRates[project.id as keyof typeof PRICING.baseRates].max,
  }))
}

export const calculatePricing = (
  projectId: string,
  areaSqFt: number,
): PricingResult | null => {
  const project = PROJECT_TYPES.find((p) => p.id === projectId)

  if (!project || !areaSqFt || areaSqFt <= 0) {
    return null
  }

  const rates = PRICING.baseRates[project.id as keyof typeof PRICING.baseRates]

  const lowEstimate = areaSqFt * rates.min
  const highEstimate = areaSqFt * rates.max

  return {
    projectId: project.id,
    projectName: project.name,
    areaSqFt,
    lowEstimate,
    highEstimate,
    formattedLow: formatCurrency(lowEstimate),
    formattedHigh: formatCurrency(highEstimate),
  }
}

export const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR' as string,
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount)
}

export const getEstimatedRange = (low: number, high: number): string => {
  return `${formatCurrency(low)} – ${formatCurrency(high)}`
}

export const calculateFromForm = (
  projectId: string,
  areaSqFtStr: string,
): { result: PricingResult | null; error?: string } => {
  const areaSqFt = parseFloat(areaSqFtStr)

  if (isNaN(areaSqFt) || areaSqFt <= 0) {
    return { result: null, error: 'Please enter a valid area (greater than 0)' }
  }

  const result = calculatePricing(projectId, areaSqFt)

  if (!result) {
    return { result: null, error: 'Invalid project type' }
  }

  return { result }
}
