import type { NextConfig } from 'next';

const isDesktop = process.env.DESKTOP_MODE === 'true';

const nextConfig: NextConfig = {
  output: 'standalone',

  // Ensure these packages are bundled into the standalone output
  serverExternalPackages: ['bcryptjs', 'better-sqlite3'],

  // Expose the desktop flag to both server & client components
  env: {
    NEXT_PUBLIC_DESKTOP: isDesktop ? 'true' : '',
  },

  // In desktop mode the app is always accessed via localhost — skip image optimisation CDN checks
  ...(isDesktop && {
    images: { unoptimized: true },
  }),
};

export default nextConfig;
