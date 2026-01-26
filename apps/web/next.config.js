/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    appDir: true,
  },
  env: {
    API_GATEWAY_URL: process.env.API_GATEWAY_URL || 'http://localhost:3000',
    PRICE_SERVICE_URL: process.env.PRICE_SERVICE_URL || 'http://localhost:3001',
    USER_SERVICE_URL: process.env.USER_SERVICE_URL || 'http://localhost:3002',
    LANGUAGE_SERVICE_URL: process.env.LANGUAGE_SERVICE_URL || 'http://localhost:3003',
    NEGOTIATION_SERVICE_URL: process.env.NEGOTIATION_SERVICE_URL || 'http://localhost:3004',
  },
}

module.exports = nextConfig