import { fileURLToPath } from 'node:url';
import type { NextConfig } from 'next';
import { API_URL } from './src/lib/api-url.ts';

const config: NextConfig = {
  turbopack: { root: fileURLToPath(new URL('.', import.meta.url)) },
  poweredByHeader: false,
  // The Docker image runs the smaller standalone server.
  ...(process.env.STANDALONE && { output: 'standalone' as const }),
  // The default corner covers the user menu.
  devIndicators: { position: 'bottom-right' },
  // Sign-in only accepts one address, so send the other local one there.
  redirects: async () =>
    process.env.NODE_ENV === 'development'
      ? [
          {
            source: '/:path*',
            has: [{ type: 'host', value: '127.0.0.1' }],
            destination: 'http://localhost:3000/:path*',
            permanent: false,
          },
        ]
      : [],
  rewrites: async () => [{ source: '/api/:path*', destination: `${API_URL}/api/:path*` }],
  headers: async () => [
    {
      source: '/:path*',
      headers: [
        { key: 'X-Frame-Options', value: 'DENY' },
        { key: 'X-Content-Type-Options', value: 'nosniff' },
        { key: 'Referrer-Policy', value: 'same-origin' },
      ],
    },
  ],
};
export default config;
