/** @type {import('next').NextConfig} */
const nextConfig = {
  // Allow images from external domains (useful for AI-generated images)
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '**',
      },
    ],
  },
}

module.exports = nextConfig
