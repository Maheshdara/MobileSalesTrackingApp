import type { NextConfig } from 'next';

const rawEnv = (process.env.BACKEND_URL || '').trim().replace(/\/+$/, '');
const normalizedEnv =
  rawEnv && !/^https?:\/\//i.test(rawEnv) ? `https://${rawEnv}` : rawEnv;
const isSuspendedRender = normalizedEnv.includes(
  'mobilesalestrackingapp.onrender.com'
);

const backendOrigin =
  normalizedEnv && !isSuspendedRender
    ? normalizedEnv
    : process.env.NODE_ENV === 'production'
    ? 'https://mobile-sales-tracking-app-1uql.vercel.app'
    : 'http://localhost:5000';

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      '*.css': {
        loaders: ['@tailwindcss/turbopack'],
        as: '*.css',
      },
    },
  },
  async rewrites() {
    return [
      {
        source: '/api/:path*',
        destination: `${backendOrigin}/api/:path*`,
      },
    ];
  },
};

export default nextConfig;
