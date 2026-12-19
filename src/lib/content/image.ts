import type { KnowledgeImage } from "./types";

// Images are pre-sized by scripts/build-from-vault.mjs into public/media:
// <stem>-640.webp (cards), <stem>-1600.webp (pages), <stem>-og.jpg (1200x630 share image).
export function knowledgeImageUrl(
  image: KnowledgeImage,
  width: number,
  height?: number,
) {
  const base = image.asset.url;
  if (width === 1200 && height === 630) return `${base}-og.jpg`;
  return width <= 800 ? `${base}-640.webp` : `${base}-1600.webp`;
}
