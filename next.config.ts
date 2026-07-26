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
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          {
            key: "Content-Security-Policy",
            value: `default-src 'self'; connect-src 'self' https://generativelanguage.googleapis.com https://stream.mux.com; media-src 'self' https://stream.mux.com; img-src 'self' data: blob: https://lh3.googleusercontent.com https://avatars.githubusercontent.com; script-src 'self' 'unsafe-inline'${process.env.NODE_ENV === "development" ? " 'unsafe-eval'" : ""}; style-src 'self' 'unsafe-inline'; frame-ancestors 'none'`,
          },
          {
            key: "X-Frame-Options",
            value: "DENY",
          },
          {
            key: "X-Content-Type-Options",
            value: "nosniff",
          },
          {
            key: "Referrer-Policy",
            value: "strict-origin-when-cross-origin",
          },
          {
            key: "Permissions-Policy",
            value: "camera=(self), microphone=(), geolocation=()",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
