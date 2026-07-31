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
  transpilePackages: ['react-quill-new', 'quill', 'lodash-es'],
  async redirects() {
    return [
      {
        source: '/events/:eventId/dashboard',
        destination: '/dashboard/events/:eventId',
        permanent: true,
      },
    ];
  },
  async headers() {
    return [
      {
        source: "/api/auth/mobile/:path*",
        headers: [
          { key: "Access-Control-Allow-Credentials", value: "true" },
          { key: "Access-Control-Allow-Origin", value: "*" },
          { key: "Access-Control-Allow-Methods", value: "GET,OPTIONS,PATCH,DELETE,POST,PUT" },
          { key: "Access-Control-Allow-Headers", value: "X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version" },
        ]
      },
      {
        source: "/api/students",
        headers: [
          { key: "Access-Control-Allow-Credentials", value: "true" },
          { key: "Access-Control-Allow-Origin", value: "*" },
          { key: "Access-Control-Allow-Methods", value: "GET,OPTIONS,PATCH,DELETE,POST,PUT" },
          { key: "Access-Control-Allow-Headers", value: "X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version" },
        ]
      },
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
