/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    unoptimized: true,
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '**',
      },
    ],
  },
  async rewrites() {
    const sbUrl =
      process.env.NEXT_PUBLIC_SUPABASE_URL ||
      'https://shfbnjnowbdzbncvetla.supabase.co';
    return [
      {
        source: '/media/:path*',
        destination: `${sbUrl.replace(/\/$/, '')}/storage/v1/object/public/posts-media/:path*`,
      },
    ];
  },
};

export default nextConfig;
