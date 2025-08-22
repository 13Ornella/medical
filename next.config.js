/** @type {import('next').NextConfig} */
const nextConfig = {
  // Configuration de base
  eslint: {
    ignoreDuringBuilds: true,
  },
  images: {
    unoptimized: true, 
  },

  // Solution CORS pour le développement
  async headers() {
    return [
      {
        source: '/api/:path*',
        headers: [
          { key: 'Access-Control-Allow-Credentials', value: 'true' },
          { key: 'Access-Control-Allow-Origin', value: '*' },
          { key: 'Access-Control-Allow-Methods', value: 'GET,OPTIONS,PATCH,DELETE,POST,PUT' },
          { key: 'Access-Control-Allow-Headers', value: 'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version, Authorization' }
        ]
      }
    ]
  },

  // Proxy pour contourner CORS en développement
  async rewrites() {
    return {
      beforeFiles: [
        {
          source: '/backend/:path*',
          destination: 'https://medical.nigerdev.com/:path*'
        }
      ]
    }
  },

  // Configuration pour les API routes
  async apiRoutes() {
    return {
      '/api/proxy/:path*': {
        target: 'https://medical.nigerdev.com',
        pathRewrite: { '^/api/proxy': '' },
        changeOrigin: true,
        secure: false
      }
    }
  }
};

module.exports = nextConfig;