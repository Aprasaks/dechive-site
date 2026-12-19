import codes from "@/data/knowledge-codes.json";
import type { KnowledgeSummary } from "@/lib/content/types";

// 2026-12-04 이어 읽기: Knowledge는 K01-01 → K01-02처럼 순서가 있는 커리큘럼이다.
// 옛 글은 고유 slug라 코드표(knowledge-codes.json)로, 새 글은 slug(knowledge-k03-12) 자체에서 코드를 읽는다.
const slugCodes: Record<string, string> = codes;

export function knowledgeCode(slug: string): string | null {
  if (slugCodes[slug]) return slugCodes[slug];
  const match = /^knowledge-(k\d{2}-\d{2})$/u.exec(slug);
  return match ? match[1].toUpperCase() : null;
}

function orderKey(post: KnowledgeSummary): string {
  // 코드가 없는 글은 맨 뒤, 발행 순
  return knowledgeCode(post.slug) ?? "Z" + post.publishedAt;
}

export type KnowledgeNeighbors = {
  previous: KnowledgeSummary | null;
  next: KnowledgeSummary | null;
  related: KnowledgeSummary[];
};

export function knowledgeNeighbors(
  posts: KnowledgeSummary[],
  slug: string,
  relatedCount = 3,
): KnowledgeNeighbors {
  const ordered = [...posts].sort((a, b) =>
    orderKey(a).localeCompare(orderKey(b)),
  );
  const index = ordered.findIndex((post) => post.slug === slug);
  if (index < 0) return { previous: null, next: null, related: [] };
  const current = ordered[index];
  const previous = index > 0 ? ordered[index - 1] : null;
  const next = index < ordered.length - 1 ? ordered[index + 1] : null;
  const taken = new Set([slug, previous?.slug, next?.slug]);
  // 같은 분야에서 순서가 가까운 글부터
  const related = ordered
    .map((post, i) => ({ post, distance: Math.abs(i - index) }))
    .filter(
      ({ post }) =>
        !taken.has(post.slug) &&
        current.category &&
        post.category === current.category,
    )
    .sort((a, b) => a.distance - b.distance)
    .slice(0, relatedCount)
    .map(({ post }) => post);
  return { previous, next, related };
}
