import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Allow host in development
  allowedDevOrigins: ['10.22.51.185'],
  images: {
    // avif first, webp fallback - the card art is flat gradient work and
    // compresses far better than the source png
    formats: ["image/avif", "image/webp"],
    minimumCacheTTL: 31536000,
  },
};

export default nextConfig;
