import { getAiUpdates } from "@/lib/content/ai-update";
import { getKnowledgePosts } from "@/lib/content/knowledge";
import { pieceLang } from "@/lib/content/lang";
import { SITE_DESCRIPTION, SITE_URL } from "@/lib/seo";

// llms.txt (llmstxt.org): a plain map of the site for AI assistants and answer engines.
// Built from the same content as the pages, so it never drifts from them.
const line = (title: string, url: string, summary: string) =>
  `- [${title.replace(/[[\]]/gu, "")}](${url}): ${summary.replace(/\s+/gu, " ")}`;

export async function GET() {
  const [knowledge, updates] = await Promise.all([
    getKnowledgePosts(),
    getAiUpdates(),
  ]);
  // English pieces first: the site is moving every piece to English at the same address.
  const english = <T extends { title: string }>(items: T[]) => [
    ...items.filter((item) => pieceLang(item.title) === "en"),
    ...items.filter((item) => pieceLang(item.title) !== "en"),
  ];

  const text = [
    "# DECHIVE",
    "",
    `> ${SITE_DESCRIPTION}`,
    "",
    "DECHIVE is an independent research and engineering archive run by Dechive AI Center (Korea).",
    "Every piece is drafted with AI and checked by a person before it is published; each one lists the sources it checked.",
    "The site is in English. Every piece that was first written in Korean was rewritten in English in December 2026, at the same address.",
    "",
    `- [About](${SITE_URL}/about): who makes DECHIVE and how pieces are checked`,
    `- [Contact](${SITE_URL}/contact): corrections and questions`,
    "",
    "## Knowledge",
    "",
    ...english(knowledge).map((post) =>
      line(post.title, `${SITE_URL}/knowledge/${post.slug}`, post.summary),
    ),
    "",
    "## AI Updates",
    "",
    ...english(updates).map((update) =>
      line(
        update.title,
        `${SITE_URL}/ai-update/${update.slug}`,
        update.summary,
      ),
    ),
    "",
  ].join("\n");

  return new Response(text, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}
