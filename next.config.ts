import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  // Billing pages and customer quote links must never appear in search results.
  async headers() {
    const noindex = [{ key: 'X-Robots-Tag', value: 'noindex, nofollow, noarchive' }]
    return [
      { source: '/billing', headers: noindex },
      { source: '/billing/:path*', headers: noindex },
      { source: '/q/:id', headers: noindex },
    ]
  },
  async redirects() {
    return [
      { source: '/services', destination: '/landscaping', permanent: true },
      { source: '/pricing', destination: '/landscaping#estimate', permanent: true },
      { source: '/wholesale-plants', destination: '/plants', permanent: true },
      // pages from the old ecoplantsgroup.in site
      { source: '/gallery', destination: '/projects', permanent: true },
    ]
  },
}

export default nextConfig
