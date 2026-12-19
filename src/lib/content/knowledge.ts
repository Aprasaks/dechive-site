import data from "@/content/knowledge.json";

import type { KnowledgePost, KnowledgeSummary } from "./types";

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
