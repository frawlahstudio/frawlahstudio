/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '**.tile.openstreetmap.org',
      },
      {
        protocol: 'https',
        hostname: 'api.mapbox.com',
      },
    ],
  },
  experimental: {
    // Tree-shake barrel-file packages per import instead of pulling the whole package.
    optimizePackageImports: [
      'lucide-react',
      'date-fns',
      '@radix-ui/react-accordion',
      '@radix-ui/react-dialog',
      '@radix-ui/react-dropdown-menu',
      '@radix-ui/react-label',
      '@radix-ui/react-progress',
      '@radix-ui/react-select',
      '@radix-ui/react-separator',
      '@radix-ui/react-slot',
      '@radix-ui/react-tabs',
      '@radix-ui/react-tooltip',
    ],
  },
  webpack(config, { isServer, dev }) {
    if (!isServer && !dev) {
      const splitChunks = config.optimization.splitChunks || {};
      const cacheGroups = splitChunks.cacheGroups || {};

      config.optimization.splitChunks = {
        ...splitChunks,
        cacheGroups: {
          ...cacheGroups,
          // Dynamically imported third-party code lives in its own long-cacheable chunk.
          thirdPartyAsync: {
            test: /[\\/]node_modules[\\/]/,
            name: 'third-party-async',
            chunks: 'async',
            priority: -20,
            reuseExistingChunk: true,
          },
        },
      };
    }
    return config;
  },
};

module.exports = nextConfig;