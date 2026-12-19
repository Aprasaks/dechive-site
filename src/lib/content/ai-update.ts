import data from "@/content/ai-update.json";

import type { AiUpdatePost, AiUpdateSummary } from "./types";

// Built from the Obsidian vault by scripts/build-from-vault.mjs (newest first).
const updates = data as unknown as AiUpdatePost[];

export async function getAiUpdates(): Promise<AiUpdateSummary[]> {
  return updates;
}

export async function getAiUpdate(slug: string): Promise<AiUpdatePost | null> {
  return updates.find((update) => update.slug === slug) ?? null;
}
