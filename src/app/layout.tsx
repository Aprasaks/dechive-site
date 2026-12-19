import Script from "next/script";
import type { Metadata } from "next";
import { Analytics } from "@vercel/analytics/next";

import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { body, editorial, handwriting } from "@/lib/fonts";
import {
  DEFAULT_SHARE_IMAGE,
  ogBase,
  SITE_DESCRIPTION,
  SITE_NAME,
  SITE_URL,
} from "@/lib/seo";

import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: SITE_NAME,
  description: SITE_DESCRIPTION,
  alternates: {
    types: {
      "application/rss+xml": [
        { url: "/knowledge/rss.xml", title: "DECHIVE Knowledge" },
        { url: "/ai-update/rss.xml", title: "DECHIVE AI Update" },
      ],
    },
  },
  openGraph: { ...ogBase, type: "website", images: [DEFAULT_SHARE_IMAGE] },
  twitter: { card: "summary_large_image", images: [DEFAULT_SHARE_IMAGE.url] },
  other: { "google-adsense-account": "ca-pub-4611005224374273" },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${body.variable} ${editorial.variable} ${handwriting.variable}`}
    >
      <body>
        <SiteHeader />
        <div className="flex min-h-[calc(100vh-var(--header-height))] flex-col">
          <div className="flex-1">{children}</div>
          <SiteFooter />
        </div>
        <Analytics />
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
