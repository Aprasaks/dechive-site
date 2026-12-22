import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // 2026-12-04: 9월 개편 전 옛 사이트 주소 중 지금 같은 자리가 있는 것은 영구 이동한다 (구글 404 74건).
  // 2026-12-22: 같은 자리가 없는 이동(/lecture, /ai-updates/<글>)은 없애고 410으로 닫았다.
  async redirects() {
    return [
      { source: "/ai-updates", destination: "/ai-update", permanent: true },
      { source: "/privacy-policy", destination: "/privacy", permanent: true },
      {
        source: "/knowledge/training-vs-inference",
        destination: "/knowledge/ai-training-vs-inference",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
