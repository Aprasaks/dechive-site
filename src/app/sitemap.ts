import type { MetadataRoute } from "next";

import { getAiUpdates } from "@/lib/content/ai-update";
import { getKnowledgePosts } from "@/lib/content/knowledge";

const SITE_URL = "https://dechive.dev";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const content = {
    knowledge: (await getKnowledgePosts()).map((p) => ({
      slug: p.slug,
      lastModified: p.updatedAt,
    })),
    aiUpdates: (await getAiUpdates()).map((p) => ({
      slug: p.slug,
      lastModified: p.updatedAt,
    })),
  };

  const staticPages: MetadataRoute.Sitemap = [
    { url: SITE_URL, changeFrequency: "daily", priority: 1 },
    {
      url: `${SITE_URL}/knowledge`,
      changeFrequency: "daily",
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/ai-update`,
      changeFrequency: "daily",
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/books`,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${SITE_URL}/about`,
      changeFrequency: "monthly",
      priority: 0.5,
    },
    {
      url: `${SITE_URL}/contact`,
      changeFrequency: "monthly",
      priority: 0.5,
    },
    {
      url: `${SITE_URL}/privacy`,
      changeFrequency: "yearly",
      priority: 0.3,
    },
    {
      url: `${SITE_URL}/terms`,
      changeFrequency: "yearly",
      priority: 0.3,
    },
  ];

  const knowledgePages: MetadataRoute.Sitemap = content.knowledge.map(
    (post) => ({
      url: `${SITE_URL}/knowledge/${post.slug}`,
      lastModified: post.lastModified,
      changeFrequency: "weekly",
      priority: 0.8,
    }),
  );

  const aiUpdatePages: MetadataRoute.Sitemap = content.aiUpdates.map(
    (post) => ({
      url: `${SITE_URL}/ai-update/${post.slug}`,
      lastModified: post.lastModified,
      changeFrequency: "daily",
      priority: 0.8,
    }),
  );

  return [...staticPages, ...knowledgePages, ...aiUpdatePages];
}
