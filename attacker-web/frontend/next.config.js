/** @type {import('next').NextConfig} */
const nextConfig = {
  // Pure static export: the frontend is plain React, built to /out and served
  // by the NestJS backend. No Next.js server runs in the container.
  output: 'export',
  trailingSlash: true,
  images: { unoptimized: true },
  reactStrictMode: true,
};

module.exports = nextConfig;
