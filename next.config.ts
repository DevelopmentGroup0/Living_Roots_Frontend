import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  output: 'standalone',
  images: {
    localPatterns: [{ pathname: '/images/**' }],
  },
  typescript: {
    ignoreBuildErrors: true,
  },
}

export default nextConfig
