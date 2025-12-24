import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  images: {
    dangerouslyAllowSVG: true,
    contentDispositionType: "attachment",
    contentSecurityPolicy: "default-src 'self'; script-src 'none'; sandbox;",
    remotePatterns: [
      {
        hostname: "plus.unsplash.com",
      },
      {
        hostname: "images.unsplash.com",
      },
      {
        hostname: "media.istockphoto.com",
      },
      {
        hostname: "localhost",
      },
      {
        hostname: "127.0.0.1", // 測試用
      },
    ],
  },
};

export default nextConfig;
