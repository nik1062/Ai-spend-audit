import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: 'export',
  images: {
    unoptimized: true,
  },
  // Ensure the base path matches your repo name if not using a custom domain
  basePath: '/Ai-spend-audit', 
};

export default nextConfig;
