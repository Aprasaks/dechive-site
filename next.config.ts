import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // 2026-12-04: 9월 개편 전 옛 사이트 주소 중 지금 같은 자리가 있는 것은 영구 이동한다 (구글 404 74건).
  async redirects() {
    return [
      { source: "/ai-updates", destination: "/ai-update", permanent: true },
      {
        source: "/ai-updates/:path*",
        destination: "/ai-update",
        permanent: true,
      },
      { source: "/privacy-policy", destination: "/privacy", permanent: true },
      { source: "/book", destination: "/books", permanent: true },
      { source: "/book/:path*", destination: "/books", permanent: true },
      { source: "/lecture", destination: "/practice", permanent: true },
      {
        source: "/knowledge/training-vs-inference",
        destination: "/knowledge/ai-training-vs-inference",
        permanent: true,
      },
    ];
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "contents.kyobobook.co.kr",
        pathname: "/sih/fit-in/**",
      },
      {
        protocol: "https",
        hostname: "cdn.sanity.io",
        pathname: "/images/5e2ms6sb/production/**",
      },
    ],
  },
};

export default nextConfig;
