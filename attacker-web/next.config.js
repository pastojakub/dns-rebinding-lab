/** @type {import('next').NextConfig} */
const nextConfig = {
  // Served via a custom server (server.js) to control HTTP keep-alive.
  // The exploit must run on every page load regardless of caching.
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [{ key: 'Cache-Control', value: 'no-store' }],
      },
    ];
  },
};

module.exports = nextConfig;
