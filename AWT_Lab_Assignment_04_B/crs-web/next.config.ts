import type { NextConfig } from 'next';

const API = process.env.API_URL ?? 'http://localhost:3000';

const config: NextConfig = {
  // proxy the CRS API so the browser needs no CORS (Lab 9)
  async rewrites() { return [{ source: '/crs/:path*', destination: `${API}/:path*` }]; },
};
export default config;
