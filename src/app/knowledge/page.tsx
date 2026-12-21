import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

import { formatPublishedDate, splitKnowledgeTitle } from "@/lib/knowledge";
import {
  getKnowledgePosts,
  knowledgeCategories,
} from "@/lib/content/knowledge";
import { pieceLang } from "@/lib/content/lang";
import { knowledgeCode, sortByCourseOrder } from "@/lib/knowledge-order";
import { knowledgeImageUrl } from "@/lib/content/image";
import type { KnowledgeSummary } from "@/lib/content/types";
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

function KnowledgeImage({
  post,
  priority = false,
}: {
  post: KnowledgeSummary;
  priority?: boolean;
}) {
  return (
    <Image
      src={knowledgeImageUrl(post.thumbnail, 1600, 900)}
      alt={post.thumbnail.alt}
      fill
      loading={priority ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : "auto"}
      sizes="(min-width: 1024px) 58vw, 100vw"
      className="object-contain"
    />
  );
}

export default async function KnowledgePage() {
  const posts = await getKnowledgePosts();
  const [featured] = posts;

  if (!featured) {
    return (
      <main className="mx-auto flex min-h-[60vh] w-full max-w-[1440px] items-center px-5 text-[var(--navy)] sm:px-7 lg:px-10 xl:px-12">
        <div>
          <p className="text-xs font-bold tracking-[0.16em] text-[var(--terracotta)]">
            KNOWLEDGE
          </p>
          <h1 className="font-editorial mt-4 text-4xl font-semibold">
            Nothing published yet
          </h1>
          <p className="mt-4 text-sm opacity-60">
            Pieces appear here once they are checked and published.
          </p>
        </div>
      </main>
    );
  }

  const { headline, subheading } = splitKnowledgeTitle(featured.title);

  return (
    <main className="mx-auto w-full max-w-[1440px] px-5 pt-4 pb-8 text-[var(--navy)] sm:px-7 lg:px-10 xl:px-12">
      <section className="grid gap-6 border-b border-[color:rgb(9_41_68_/_18%)] pb-6 lg:grid-cols-[minmax(0,0.45fr)_minmax(0,0.55fr)] lg:items-stretch lg:gap-10">
        <div className="flex flex-col justify-center py-5 lg:pr-3">
          <div className="flex items-center gap-4 text-xs tracking-[0.08em]">
            <span className="font-bold text-[var(--terracotta)]">
              {featured.category?.toUpperCase() ?? "KNOWLEDGE"}
            </span>
            <span className="h-px w-5 bg-[var(--terracotta)]" />
            <time className="opacity-50" dateTime={featured.publishedAt}>
              {formatPublishedDate(featured.publishedAt)}
            </time>
          </div>

          <h1 className="font-editorial mt-5 break-keep">
            <span className="block text-[2rem] leading-[1.2] font-semibold tracking-[-0.035em] text-balance sm:text-[2.25rem] lg:text-[2.5rem]">
              {headline}
            </span>
            {subheading ? (
              <span className="mt-3 block text-xl leading-snug font-medium tracking-[-0.025em] opacity-68 sm:text-[1.4rem] lg:text-2xl">
                {subheading}
              </span>
            ) : null}
          </h1>
          <p className="mt-5 max-w-xl text-sm leading-7 opacity-68 sm:text-[15px]">
            {featured.summary}
          </p>
          <Link
            href={`/knowledge/${featured.slug}`}
            className="mt-7 w-fit border-b border-[var(--terracotta)] pb-1 text-sm font-semibold text-[var(--terracotta)] transition-opacity hover:opacity-60"
          >
            Read →
          </Link>
        </div>

        <Link
          href={`/knowledge/${featured.slug}`}
          className="relative block aspect-[16/9] w-full self-center overflow-hidden border border-[color:rgb(9_41_68_/_14%)] bg-[var(--background)]"
          aria-label={`Read: ${featured.title}`}
        >
          <KnowledgeImage post={featured} priority />
        </Link>
      </section>

      <nav
        aria-label="Knowledge sections"
        className="flex flex-wrap gap-x-5 gap-y-2 border-b border-[color:rgb(9_41_68_/_14%)] py-4 text-xs"
      >
        {knowledgeCategories.map((category) => (
          <a
            key={category.slug}
            href={`#${category.slug}`}
            className="transition-colors hover:text-[var(--terracotta)]"
          >
            {category.title}{" "}
            <span className="opacity-45">
              {posts.filter((p) => p.categorySlug === category.slug).length}
            </span>
          </a>
        ))}
      </nav>

      {(["foundations", "topics"] as const).map((layer) => (
        <section
          key={layer}
          className="border-b border-[color:rgb(9_41_68_/_14%)] py-7 last:border-b-0"
        >
          <h2 className="text-sm font-bold tracking-[0.24em] sm:text-base">
            {layer === "foundations" ? "FOUNDATIONS" : "TOPICS"}
          </h2>
          <p className="mt-2 max-w-2xl text-xs leading-5 opacity-60 sm:text-[13px]">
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
                    <h3 className="font-editorial text-xl font-semibold">
                      {category.title}{" "}
                      <span className="text-sm font-normal opacity-45">
                        {items.length}
                      </span>
                    </h3>
                    <p className="mt-1 text-xs leading-5 opacity-58">
                      {category.description}
                    </p>
                    <ol className="mt-3 divide-y divide-[color:rgb(9_41_68_/_11%)] border-y border-[color:rgb(9_41_68_/_14%)]">
                      {items.map((post) => (
                        <li key={post._id}>
                          <Link
                            href={`/knowledge/${post.slug}`}
                            lang={pieceLang(post.title)}
                            className="grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-4 py-2.5 text-sm leading-6 transition-colors hover:text-[var(--terracotta)]"
                          >
                            <span className="break-keep">{post.title}</span>
                            <span className="text-[11px] whitespace-nowrap opacity-45">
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
