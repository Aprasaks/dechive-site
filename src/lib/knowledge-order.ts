import codes from "@/data/knowledge-codes.json";
import type { KnowledgeSummary } from "@/lib/content/types";

// Foundations pieces carry a course code (K01-01 …). Older pieces have their
// own slugs, so the code comes from knowledge-codes.json; newer ones carry it in
// the slug itself (knowledge-k03-12).
const slugCodes: Record<string, string> = codes;

export function knowledgeCode(slug: string): string | null {
  if (slugCodes[slug]) return slugCodes[slug];
  const match = /^knowledge-(k\d{2}-\d{2})$/u.exec(slug);
  return match ? match[1].toUpperCase() : null;
}

function orderKey(post: KnowledgeSummary): string {
  // Course pieces without a code go last in their course, by publish date.
  return knowledgeCode(post.slug) ?? "Z" + post.publishedAt;
}

export type KnowledgeNeighbors = {
  previous: KnowledgeSummary | null;
  next: KnowledgeSummary | null;
  related: KnowledgeSummary[];
};

// Foundations is one ordered course (K01 → K02 → K03), so Previous / Next walk
// it in code order. Topic pieces stand alone: no Previous / Next, only the
// nearest pieces (by date) from the same category.
export function knowledgeNeighbors(
  posts: KnowledgeSummary[],
  slug: string,
  relatedCount = 3,
): KnowledgeNeighbors {
  const current = posts.find((post) => post.slug === slug);
  if (!current) return { previous: null, next: null, related: [] };

  if (current.layer === "foundations") {
    const course = posts
      .filter((post) => post.layer === "foundations")
      .sort((a, b) => orderKey(a).localeCompare(orderKey(b)));
    const index = course.findIndex((post) => post.slug === slug);
    return {
      previous: index > 0 ? course[index - 1] : null,
      next: index < course.length - 1 ? course[index + 1] : null,
      related: [],
    };
  }

  const time = (post: KnowledgeSummary) => Date.parse(post.publishedAt);
  const related = posts
    .filter(
      (post) =>
        post.slug !== slug &&
        current.categorySlug &&
        post.categorySlug === current.categorySlug,
    )
    .sort(
      (a, b) =>
        Math.abs(time(a) - time(current)) - Math.abs(time(b) - time(current)),
    )
    .slice(0, relatedCount);
  return { previous: null, next: null, related };
}

/** Course pieces in reading order (for the Knowledge index). */
export function sortByCourseOrder(posts: KnowledgeSummary[]) {
  return [...posts].sort((a, b) => orderKey(a).localeCompare(orderKey(b)));
}
