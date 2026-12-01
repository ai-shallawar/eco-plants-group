import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  async redirects() {
    return [
      { source: '/services', destination: '/landscaping', permanent: true },
      { source: '/pricing', destination: '/landscaping#estimate', permanent: true },
      { source: '/wholesale-plants', destination: '/plants', permanent: true },
    ]
  },
}

export default nextConfig
