import Script from "next/script";
import type { Metadata } from "next";
import { Analytics } from "@vercel/analytics/next";

import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { body, editorial, handwriting } from "@/lib/fonts";
import { SanityLive } from "@/sanity/lib/live";

import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://dechive.dev"),
  title: "DECHIVE",
  description: "AI가 만들고 인간이 검증하는 지식 아카이브, DECHIVE",
  alternates: {
    types: {
      "application/rss+xml": [
        { url: "/knowledge/rss.xml", title: "DECHIVE Knowledge" },
        { url: "/ai-update/rss.xml", title: "DECHIVE AI Update" },
      ],
    },
  },
  openGraph: { siteName: "DECHIVE", locale: "ko_KR" },
  other: { "google-adsense-account": "ca-pub-4611005224374273" },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="ko"
      className={`${body.variable} ${editorial.variable} ${handwriting.variable}`}
    >
      <body>
        <SiteHeader />
        <div className="flex min-h-[calc(100vh-var(--header-height))] flex-col">
          <div className="flex-1">{children}</div>
          <SiteFooter />
        </div>
        <SanityLive />
        <Analytics />
        {/* DECHIVE 사이트 공통 방문 기록 (2026-12-05, 쿠키·IP 저장 없음) */}
        <script src="/t.js" defer />
        {/* Google Analytics 4 (dechive.dev property), described at /privacy */}
        <Script
          src="https://www.googletagmanager.com/gtag/js?id=G-Y08SJBLW8G"
          strategy="afterInteractive"
        />
        <Script id="ga4" strategy="afterInteractive">
          {`if(!/^(localhost|127\\.)/.test(location.hostname)){window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config','G-Y08SJBLW8G');}`}
        </Script>
      </body>
    </html>
  );
}
