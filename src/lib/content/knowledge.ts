import categoryData from "@/content/categories.json";
import data from "@/content/knowledge.json";

import type { KnowledgePost, KnowledgeSummary } from "./types";

export type KnowledgeCategory = {
  slug: string;
  layer: "foundations" | "topics";
  title: string;
  description: string;
};

// The map's categories in their fixed order (vault: 분류 지도.md).
export const knowledgeCategories = categoryData as KnowledgeCategory[];

// Built from the Obsidian vault by scripts/build-from-vault.mjs (newest first).
const posts = data as unknown as KnowledgePost[];

export async function getKnowledgePosts(): Promise<KnowledgeSummary[]> {
  return posts;
}

export async function getKnowledgePost(
  slug: string,
): Promise<KnowledgePost | null> {
  return posts.find((post) => post.slug === slug) ?? null;
}
