import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    unoptimized: true,
  },
  // Client-side-only app: no server actions, no backend.
  reactStrictMode: true,
};

export default nextConfig;