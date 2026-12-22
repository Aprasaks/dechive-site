import type { Metadata } from "next";
import Link from "next/link";

import { formatPublishedDate } from "@/lib/knowledge";
import {
  getKnowledgePosts,
  knowledgeCategories,
} from "@/lib/content/knowledge";
import { pieceLang } from "@/lib/content/lang";
import { knowledgeCode, sortByCourseOrder } from "@/lib/knowledge-order";
import { FeaturedPiece } from "@/components/featured-piece";
import { pageMetadata } from "@/lib/seo";

const page = pageMetadata({
  title: "Knowledge | DECHIVE",
  description:
    "The concepts behind AI, explained step by step and checked by a person before they are published.",
  path: "/knowledge",
});

export const metadata: Metadata = {
  ...page,
  alternates: {
    ...page.alternates,
    types: { "application/rss+xml": "/knowledge/rss.xml" },
  },
};

export default async function KnowledgePage() {
  const posts = await getKnowledgePosts();
  const [featured] = posts;

  if (!featured) {
    return (
      <main className="mx-auto flex min-h-[60vh] w-full max-w-[1320px] items-center px-5 text-[var(--navy)] sm:px-7 lg:px-10">
        <div>
          <p className="text-xs font-bold tracking-[0.16em] text-[var(--accent)]">
            KNOWLEDGE
          </p>
          <h1 className="font-editorial mt-4 text-4xl">
            Nothing published yet
          </h1>
          <p className="mt-4 text-sm opacity-70">
            Pieces appear here once they are checked and published.
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto w-full max-w-[1320px] px-5 pt-4 pb-8 text-[var(--navy)] sm:px-7 lg:px-10">
      <FeaturedPiece
        href={`/knowledge/${featured.slug}`}
        label={featured.category ?? "Knowledge"}
        cta="Read the explainer"
        piece={featured}
      />

      <nav
        aria-label="Knowledge sections"
        className="flex flex-wrap gap-x-5 gap-y-2 border-b border-[color:rgb(15_31_46_/_14%)] py-4 text-xs"
      >
        {knowledgeCategories.map((category) => (
          <a
            key={category.slug}
            href={`#${category.slug}`}
            className="transition-colors hover:text-[var(--accent)]"
          >
            {category.title}{" "}
            <span className="opacity-70">
              {posts.filter((p) => p.categorySlug === category.slug).length}
            </span>
          </a>
        ))}
      </nav>

      {(["foundations", "topics"] as const).map((layer) => (
        <section
          key={layer}
          className="border-b border-[color:rgb(15_31_46_/_14%)] py-7 last:border-b-0"
        >
          <h2 className="font-editorial text-[1.75rem] leading-tight tracking-[-0.03em] lg:text-[2rem]">
            {layer === "foundations" ? "Foundations" : "Topics"}
          </h2>
          <p className="mt-2 max-w-2xl text-xs leading-5 opacity-70 sm:text-[13px]">
            {layer === "foundations"
              ? "A course to read in order, from what AI is to how machine learning works."
              : "Standalone pieces on what is happening in AI, grouped by subject. Newest first."}
          </p>
          <div className="mt-5 grid gap-x-10 gap-y-8 lg:grid-cols-2">
            {knowledgeCategories
              .filter((category) => category.layer === layer)
              .map((category) => {
                const inCategory = posts.filter(
                  (p) => p.categorySlug === category.slug,
                );
                const items =
                  layer === "foundations"
                    ? sortByCourseOrder(inCategory)
                    : inCategory;
                return (
                  <section
                    key={category.slug}
                    id={category.slug}
                    className="scroll-mt-20"
                  >
                    <h3 className="font-editorial text-xl">
                      {category.title}{" "}
                      <span className="text-sm font-normal opacity-70">
                        {items.length}
                      </span>
                    </h3>
                    <p className="mt-1 text-xs leading-5 opacity-70">
                      {category.description}
                    </p>
                    <ol className="mt-3 divide-y divide-[color:rgb(15_31_46_/_11%)] border-y border-[color:rgb(15_31_46_/_14%)]">
                      {items.map((post) => (
                        <li key={post._id}>
                          <Link
                            href={`/knowledge/${post.slug}`}
                            lang={pieceLang(post.title)}
                            className="grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-4 py-2.5 text-sm leading-6 transition-colors hover:text-[var(--accent)]"
                          >
                            <span className="break-keep">{post.title}</span>
                            <span className="text-xs whitespace-nowrap opacity-70">
                              {layer === "foundations"
                                ? (knowledgeCode(post.slug) ?? "")
                                : formatPublishedDate(post.publishedAt)}
                            </span>
                          </Link>
                        </li>
                      ))}
                    </ol>
                  </section>
                );
              })}
          </div>
        </section>
      ))}
    </main>
  );
}
