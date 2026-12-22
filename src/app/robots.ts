import type { MetadataRoute } from "next";

import { SITE_URL } from "@/lib/seo";

// Closed old addresses answer 410; they are not disallowed, so crawlers can see that.
// DECHIVE wants to be read and cited by search and AI answer engines, so their
// crawlers are allowed by name (same rules as everyone). Listed so a change of
// policy is one edit here.
const AI_CRAWLERS = [
  "GPTBot",
  "OAI-SearchBot",
  "ChatGPT-User",
  "ClaudeBot",
  "Claude-SearchBot",
  "Claude-User",
  "PerplexityBot",
  "Perplexity-User",
  "Google-Extended",
  "Applebot-Extended",
  "Bingbot",
  "CCBot",
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: "*", allow: "/" },
      { userAgent: AI_CRAWLERS, allow: "/" },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
