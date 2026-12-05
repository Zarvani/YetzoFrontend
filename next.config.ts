import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  skipTrailingSlashRedirect: true,
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: 'res.cloudinary.com' },
      { protocol: 'https', hostname: 'sak.yetzo.com' },
      { protocol: 'https', hostname: 'yetzo.com' },
      { protocol: 'https', hostname: 'www.yetzo.com' },
      { protocol: 'https', hostname: 'images.unsplash.com' },
      { protocol: 'http', hostname: '127.0.0.1' },
      { protocol: 'http', hostname: 'localhost' },
    ],
  },
  experimental: {
    agentUpgrade: "security",
  },
  async redirects() {
    return [
      { source: '/login', destination: '/auth/login', permanent: true },
      { source: '/register', destination: '/auth/register', permanent: true },
      { source: '/home', destination: '/', permanent: true },
      { source: '/pro', destination: '/professional/pro', permanent: true },
      { source: '/ops', destination: '/operations/ops', permanent: true },
    ];
  },
};

export default nextConfig;
