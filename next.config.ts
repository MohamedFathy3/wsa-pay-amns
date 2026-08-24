import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  allowedDevOrigins: ["3000-ia7gy8l5c7zg01rs8ahea-8062c3d9.sg1.manus.computer", "127.0.0.1"],
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "*.manus.computer" },
      { protocol: "https", hostname: "apipay.wsa-elite.com" },
    ],
  },
};

export default nextConfig;
