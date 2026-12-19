// Shared search metadata: one place for the site URL, publisher and share defaults,
// so every page tells search engines and AI answer engines the same thing.
import type { Metadata } from "next";

import { pieceLang } from "@/lib/content/lang";

export const SITE_URL = "https://dechive.dev";
export const SITE_NAME = "DECHIVE";
export const SITE_DESCRIPTION =
  "AI creates. Humans verify. What changes in AI, how to use it, and the knowledge behind it.";

export const DEFAULT_SHARE_IMAGE = {
  url: "/brand/dechive-og.png",
  width: 1200,
  height: 630,
  alt: "DECHIVE — AI creates. Humans verify.",
};

export const absoluteUrl = (path: string) =>
  path.startsWith("http") ? path : `${SITE_URL}${path}`;

// Next replaces a parent's openGraph object instead of merging it, so every page
// that sets openGraph spreads these in.
export const ogBase = { siteName: SITE_NAME, locale: "en_US" } as const;

export function pageMetadata({
  title,
  description,
  path,
}: {
  title: string;
  description: string;
  path: string;
}): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      ...ogBase,
      type: "website",
      title,
      description,
      url: path,
      images: [DEFAULT_SHARE_IMAGE],
    },
    twitter: { card: "summary_large_image", images: [DEFAULT_SHARE_IMAGE.url] },
  };
}

export const organization = {
  "@type": "Organization",
  "@id": `${SITE_URL}/#organization`,
  name: SITE_NAME,
  legalName: "Dechive AI Center",
  url: SITE_URL,
  logo: {
    "@type": "ImageObject",
    url: `${SITE_URL}/brand/dechive-logo.png`,
    width: 1400,
    height: 1021,
  },
};

export const website = {
  "@type": "WebSite",
  "@id": `${SITE_URL}/#website`,
  name: SITE_NAME,
  url: SITE_URL,
  description: SITE_DESCRIPTION,
  inLanguage: "en",
  publisher: { "@id": `${SITE_URL}/#organization` },
};

export function breadcrumbs(items: { name: string; path: string }[]) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}

// Article data shared by Knowledge (Article) and AI Updates (NewsArticle).
export function articleLd(piece: {
  type: "Article" | "NewsArticle";
  title: string;
  summary: string;
  path: string;
  publishedAt: string;
  updatedAt: string;
  image: string;
  extra?: Record<string, unknown>;
}) {
  const url = absoluteUrl(piece.path);
  return {
    "@type": piece.type,
    headline: piece.title,
    description: piece.summary,
    datePublished: piece.publishedAt,
    dateModified: laterDate(piece.publishedAt, piece.updatedAt),
    image: absoluteUrl(piece.image),
    url,
    mainEntityOfPage: url,
    inLanguage: pieceLang(piece.title),
    author: { "@id": `${SITE_URL}/#organization` },
    publisher: { "@id": `${SITE_URL}/#organization` },
    ...piece.extra,
  };
}

export const laterDate = (a: string, b?: string) =>
  b && Date.parse(b) > Date.parse(a) ? b : a;

export function jsonLdScript(...nodes: object[]) {
  return JSON.stringify({
    "@context": "https://schema.org",
    "@graph": [organization, ...nodes],
  }).replace(/</g, "\\u003c");
}
