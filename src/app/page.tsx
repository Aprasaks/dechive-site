import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

import { formatUpdateDate } from "@/lib/ai-update";
import {
  formatPublishedDate,
  readingTime,
  splitKnowledgeTitle,
} from "@/lib/knowledge";
import { getAiUpdates } from "@/lib/content/ai-update";
import { getKnowledgePosts } from "@/lib/content/knowledge";
import { knowledgeImageUrl } from "@/lib/content/image";
import { pieceLang } from "@/lib/content/lang";
import type { KnowledgeSummary } from "@/lib/content/types";
import {
  jsonLdScript,
  pageMetadata,
  SITE_DESCRIPTION,
  website,
} from "@/lib/seo";

const home = pageMetadata({
  title: "DECHIVE — AI creates. Humans verify.",
  description: SITE_DESCRIPTION,
  path: "/",
});

export const metadata: Metadata = {
  ...home,
  title: { absolute: "DECHIVE — AI creates. Humans verify." },
  alternates: {
    ...home.alternates,
    types: {
      "application/rss+xml": [
        { url: "/knowledge/rss.xml", title: "DECHIVE Knowledge" },
        { url: "/ai-update/rss.xml", title: "DECHIVE AI Update" },
      ],
    },
  },
};

function SectionHeading({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="text-sm font-bold tracking-[0.22em] text-[var(--navy)] sm:text-base">
      {children}
    </h2>
  );
}

function KnowledgeImage({
  post,
  priority = false,
  sizes,
}: {
  post: KnowledgeSummary;
  priority?: boolean;
  sizes: string;
}) {
  return (
    <Image
      src={knowledgeImageUrl(
        post.thumbnail,
        priority ? 1600 : 800,
        priority ? 900 : 450,
      )}
      alt={post.thumbnail.alt}
      fill
      loading={priority ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : "auto"}
      sizes={sizes}
      className="object-contain"
    />
  );
}

export default async function Home() {
  const [knowledgePosts, allAiUpdates] = await Promise.all([
    getKnowledgePosts(),
    getAiUpdates(),
  ]);
  const aiUpdates = allAiUpdates.slice(0, 4);
  // The hero shows the newest piece; the Knowledge column continues from the next one.
  const [featuredKnowledge, columnKnowledge, ...moreKnowledge] = knowledgePosts;
  const restKnowledge = moreKnowledge.slice(0, 2);
  const { headline, subheading } = splitKnowledgeTitle(
    featuredKnowledge?.title ?? "",
  );

  return (
    <main className="mx-auto w-full max-w-[1440px] px-5 pt-4 pb-8 text-[var(--navy)] sm:px-7 lg:px-10 xl:px-12">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdScript(website) }}
      />
      <section className="border-b border-[color:rgb(9_41_68_/_18%)] py-6 sm:py-8">
        <p className="text-[11px] font-bold tracking-[0.22em] text-[var(--terracotta)]">
          INDEPENDENT RESEARCH &amp; ENGINEERING
        </p>
        <p className="font-editorial mt-3 text-[1.9rem] leading-tight font-semibold tracking-[-0.03em] sm:text-[2.4rem]">
          AI creates. Humans verify.
        </p>
        <p className="mt-3 max-w-[44rem] text-[15px] leading-7 opacity-72 sm:text-base">
          DECHIVE records what changes in AI, how to use it, and the knowledge
          behind it — each piece checked by a person before it is published.
        </p>
      </section>

      <section className="grid gap-6 border-b border-[color:rgb(9_41_68_/_18%)] py-5 lg:grid-cols-[minmax(0,0.42fr)_minmax(0,0.58fr)] lg:items-stretch lg:gap-9">
        <div className="flex flex-col justify-center py-4 lg:pr-3">
          <div className="mb-4 flex items-center gap-4 text-xs tracking-[0.08em]">
            <span className="font-bold text-[var(--terracotta)]">
              {featuredKnowledge?.category?.toUpperCase() ?? "KNOWLEDGE"}
            </span>
            <span className="h-px w-5 bg-[var(--terracotta)]" />
            <time
              className="opacity-55"
              dateTime={featuredKnowledge?.publishedAt ?? "2026-09-06"}
            >
              {featuredKnowledge
                ? formatPublishedDate(featuredKnowledge.publishedAt)
                : "2026.09.06"}
            </time>
          </div>

          <h1
            className="font-editorial break-keep"
            lang={pieceLang(featuredKnowledge?.title ?? "")}
          >
            <span className="block text-[2rem] leading-[1.18] font-semibold tracking-[-0.035em] text-balance sm:text-[2.2rem] lg:text-[2.45rem]">
              {headline}
            </span>
            {subheading ? (
              <span className="mt-2.5 block text-xl leading-snug font-medium tracking-[-0.025em] opacity-68 sm:text-[1.3rem] lg:text-[1.45rem]">
                {subheading}
              </span>
            ) : null}
          </h1>
          <p
            className="mt-4 max-w-[35rem] text-[15px] leading-7 opacity-72 sm:text-base"
            lang={pieceLang(featuredKnowledge?.title ?? "")}
          >
            {featuredKnowledge?.summary}
          </p>
          <Link
            href={
              featuredKnowledge
                ? `/knowledge/${featuredKnowledge.slug}`
                : "/knowledge"
            }
            className="mt-5 w-fit bg-[var(--terracotta)] px-6 py-3 text-sm font-semibold text-[#fffaf2]"
          >
            Read <span aria-hidden="true">→</span>
          </Link>
        </div>

        {featuredKnowledge ? (
          <Link
            href={`/knowledge/${featuredKnowledge.slug}`}
            className="relative block aspect-[16/9] w-full self-center overflow-hidden border border-[color:rgb(9_41_68_/_14%)] bg-[var(--background)]"
            aria-label={`Read: ${featuredKnowledge.title}`}
          >
            <KnowledgeImage
              post={featuredKnowledge}
              priority
              sizes="(min-width: 1024px) 58vw, 100vw"
            />
          </Link>
        ) : (
          <div className="flex aspect-[16/9] w-full items-end self-center border border-[color:rgb(9_41_68_/_14%)] bg-[var(--navy)] p-6 text-[#fffaf2] sm:p-8">
            <div>
              <p className="text-[10px] font-bold tracking-[0.22em] text-[color:rgb(255_250_242_/_58%)]">
                DECHIVE KNOWLEDGE
              </p>
              <p className="font-editorial mt-3 max-w-sm text-2xl leading-snug font-semibold">
                The first piece is on its way.
              </p>
            </div>
          </div>
        )}
      </section>

      <section className="grid border-b border-[color:rgb(9_41_68_/_18%)] lg:grid-cols-2 lg:divide-x lg:divide-[color:rgb(9_41_68_/_14%)]">
        <div className="py-5 lg:pr-6">
          <div className="flex items-center justify-between">
            <SectionHeading>AI UPDATES</SectionHeading>
            <Link
              href="/ai-update"
              className="text-xs text-[var(--terracotta)] transition-opacity hover:opacity-60"
            >
              View all →
            </Link>
          </div>

          {aiUpdates.length > 0 ? (
            <div className="mt-3 divide-y divide-[color:rgb(9_41_68_/_12%)] border-t border-[color:rgb(9_41_68_/_12%)]">
              {aiUpdates.map((update) => (
                <article
                  key={update._id}
                  className="grid grid-cols-[80px_1fr] gap-3 py-3"
                >
                  <time
                    className="text-[11px] opacity-48"
                    dateTime={update.publishedAt}
                  >
                    {formatUpdateDate(update.publishedAt)}
                  </time>
                  <div lang={pieceLang(update.title)}>
                    <h3 className="font-editorial text-sm leading-snug font-semibold">
                      <Link
                        href={`/ai-update/${update.slug}`}
                        className="transition-opacity hover:opacity-60"
                      >
                        {update.title}
                      </Link>
                    </h3>
                    <p className="mt-0.5 text-[11px] leading-4 opacity-52">
                      {update.summary}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <p className="mt-3 border-y border-[color:rgb(9_41_68_/_12%)] py-8 text-xs leading-5 opacity-50">
              The first AI Update is on its way.
            </p>
          )}
        </div>
        <div className="border-t border-[color:rgb(9_41_68_/_14%)] py-5 lg:border-t-0 lg:pl-6">
          <div className="flex items-center justify-between">
            <SectionHeading>KNOWLEDGE</SectionHeading>
            <Link
              href="/knowledge"
              className="text-xs text-[var(--terracotta)] transition-opacity hover:opacity-60"
            >
              View all →
            </Link>
          </div>

          {columnKnowledge ? (
            <>
              <Link
                href={`/knowledge/${columnKnowledge.slug}`}
                className="relative mt-3 block aspect-[16/9] overflow-hidden border border-[color:rgb(9_41_68_/_14%)] bg-[var(--background)]"
                aria-label={`Read: ${columnKnowledge.title}`}
              >
                <KnowledgeImage
                  post={columnKnowledge}
                  sizes="(min-width: 1024px) 31vw, 100vw"
                />
              </Link>
              <h3
                className="font-editorial mt-3 text-lg font-semibold"
                lang={pieceLang(columnKnowledge.title)}
              >
                <Link
                  href={`/knowledge/${columnKnowledge.slug}`}
                  className="transition-opacity hover:opacity-60"
                >
                  {columnKnowledge.title}
                </Link>
              </h3>
              <p
                className="mt-1 text-xs leading-5 opacity-62"
                lang={pieceLang(columnKnowledge.title)}
              >
                {columnKnowledge.summary}
              </p>
              <p className="mt-1.5 text-xs opacity-48">
                {readingTime(columnKnowledge.bodyText)} min read
              </p>

              {restKnowledge.length > 0 ? (
                <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
                  {restKnowledge.map((post) => (
                    <article
                      key={post._id}
                      className="grid grid-cols-[72px_1fr] gap-3 border-t border-[color:rgb(9_41_68_/_12%)] pt-3"
                    >
                      <Link
                        href={`/knowledge/${post.slug}`}
                        className="relative block aspect-[16/9] overflow-hidden bg-[var(--background)]"
                        aria-label={`Read: ${post.title}`}
                      >
                        <KnowledgeImage post={post} sizes="72px" />
                      </Link>
                      <div>
                        <h4
                          className="font-editorial text-sm leading-snug font-semibold"
                          lang={pieceLang(post.title)}
                        >
                          <Link
                            href={`/knowledge/${post.slug}`}
                            className="transition-opacity hover:opacity-60"
                          >
                            {post.title}
                          </Link>
                        </h4>
                        <p className="mt-1 text-[11px] opacity-48">
                          {readingTime(post.bodyText)} min read
                        </p>
                      </div>
                    </article>
                  ))}
                </div>
              ) : (
                <p className="mt-4 border-t border-[color:rgb(9_41_68_/_12%)] pt-3 text-[11px] opacity-48">
                  More Knowledge is on its way.
                </p>
              )}
            </>
          ) : (
            <p className="mt-3 border-y border-[color:rgb(9_41_68_/_12%)] py-8 text-xs leading-5 opacity-50">
              The first Knowledge piece is on its way.
            </p>
          )}
        </div>
      </section>
    </main>
  );
}
